package tv.own.owntv.core.sports

import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
import tv.own.owntv.core.database.entity.matchName
import tv.own.owntv.core.sports.model.Match
import tv.own.owntv.core.sports.model.Sport
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Call
import okhttp3.Callback
import okhttp3.Response
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.suspendCancellableCoroutine
import java.net.URL
import java.net.URLEncoder
import java.time.Instant
import java.time.OffsetDateTime
import android.util.Log
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.time.ZoneId
import java.text.Normalizer
import java.util.concurrent.ConcurrentHashMap
import kotlin.coroutines.coroutineContext
import kotlin.math.abs

data class BsdHint(val name: String, val country: String)
enum class BsdStatus { NOT_REQUESTED, LOADING, READY, PARTIAL, NO_EVENT, ERROR, NOT_SUPPORTED }

internal object BsdSports {
    private const val BASE = "https://sports.bzzoiro.com/api/v2/"
    private const val TOKEN = "a4f621e1310b0648413b9a4426a14cb6bcdb70ac"
    private const val TTL = 3_600_000L
    private data class Cached(val at: Long, val rows: List<BsdHint>, val complete: Boolean = true)
    private val cache = ConcurrentHashMap<String, Cached>()
    private val statuses = ConcurrentHashMap<String, BsdStatus>()
    private val mutex = Mutex()
    private val http = OkHttpClient.Builder().connectTimeout(8, TimeUnit.SECONDS).readTimeout(10, TimeUnit.SECONDS).callTimeout(15, TimeUnit.SECONDS).followRedirects(false).build()
    fun status(m: Match): BsdStatus = statuses[m.key] ?: BsdStatus.NOT_REQUESTED
    fun cached(m: Match): List<BsdHint> = cache[m.key]?.takeIf { System.currentTimeMillis() - it.at < TTL }?.rows.orEmpty()
    private fun enc(s: String) = URLEncoder.encode(s, "UTF-8")
    private fun str(o: JSONObject, vararg keys: String): String {
        for (k in keys) {
            val x = o.opt(k)
            val s = when (x) {
                is JSONObject -> str(x, "name", "display_name", "short_name", "channel_name", "code", "country_code", "iso2")
                is String -> x
                else -> ""
            }
            if (s.isNotBlank()) return s
        }
        return ""
    }
    private suspend fun page(url: String): Any = suspendCancellableCoroutine { continuation ->
        require(url.startsWith(BASE))
        val call = http.newCall(Request.Builder().url(url).header("Authorization", "Token " + TOKEN).build())
        continuation.invokeOnCancellation { call.cancel() }
        call.enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) { continuation.resumeWith(Result.failure(e)) }
            override fun onResponse(call: Call, response: Response) {
                val result = runCatching {
                    response.use {
                        if (!it.isSuccessful) throw IOException("BSD HTTP " + it.code)
                        val raw = it.body?.string().orEmpty().trim()
                        if (raw.startsWith("[")) JSONArray(raw) else JSONObject(raw)
                    }
                }
                continuation.resumeWith(result)
            }
        })
    }
    private suspend fun rows(path: String, deadline: Long, onPartial: ((List<JSONObject>) -> Unit)? = null, stop: ((List<JSONObject>) -> Boolean)? = null): List<JSONObject> {
        val base = BASE + path + (if (path.contains('?')) "&" else "?") + "limit=200"
        var next = base + "&offset=0"
        val seen = HashSet<String>()
        val signatures = HashSet<String>()
        val out = ArrayList<JSONObject>()
        while (next.isNotBlank()) {
            coroutineContext.ensureActive()
            check(System.currentTimeMillis() < deadline && seen.add(next))
            val response = try { page(next) } catch (e: CancellationException) { throw e } catch (e: Exception) {
                if (Regex("HTTP (400|401|403|404|429)").containsMatchIn(e.message.orEmpty())) throw e
                delay(500); page(next)
            }
            val obj = response as? JSONObject
            val arr = response as? JSONArray ?: obj?.optJSONArray("results") ?: obj?.optJSONArray("events") ?: obj?.optJSONArray("broadcasts") ?: error("BSD response")
            check(arr.length() == 0 || signatures.add(arr.toString())) { "BSD repeated page" }
            for (i in 0 until arr.length()) arr.optJSONObject(i)?.let(out::add)
            onPartial?.invoke(out.toList())
            if (stop?.invoke(out) == true) break
            val n = obj?.optString("next").orEmpty().takeUnless { it == "null" }.orEmpty()
            val more = obj != null && obj.optInt("count", out.size) > out.size
            if (n.isBlank() && !more) break
            check(arr.length() > 0) { "BSD empty continuation" }
            next = if (n.isBlank()) base + "&offset=" + out.size else URL(URL(next), n).toString()
            check(next.substringBefore('?') == (BASE + path).substringBefore('?')) { "BSD invalid continuation" }
        }
        return out
    }
    fun country(s: String?): String = when (val c = s.orEmpty().trim().uppercase()) {
        "DEU", "GER", "GERMANY", "DEUTSCHLAND" -> "DE"
        "UK", "ENG", "GBR", "UNITED KINGDOM" -> "GB"
        "USA", "UNITED STATES" -> "US"
        "ESP", "SPAIN" -> "ES"
        "ITA", "ITALY" -> "IT"
        "FRA", "FRANCE" -> "FR"
        "BRA", "BRAZIL" -> "BR"
        "PRT", "PORTUGAL" -> "PT"
        "IRL", "IRELAND" -> "IE"
        else -> c
    }
    private fun hints(rows: List<JSONObject>, fallback: String = "") = rows.mapNotNull { r ->
        val name = str(r, "channel", "channel_name", "tv_channel", "name")
        val nested = r.optJSONObject("channel") ?: r.optJSONObject("tv_channel")
        val countryObj = r.optJSONObject("country") ?: nested?.optJSONObject("country")
        val cc = str(r, "country_code").ifBlank { countryObj?.let { str(it, "code", "country_code", "iso2", "name") }.orEmpty() }.ifBlank { str(r, "country") }.ifBlank { nested?.let { str(it, "country_code", "country") }.orEmpty() }.ifBlank { fallback }
        name.takeIf { it.isNotBlank() }?.let { BsdHint(it, country(cc)) }
    }
    private val teamNameMarks = Regex("""\p{M}+""")
    private val teamNameSeparators = Regex("""[^\p{L}\p{N}]+""")

    private fun fullTeamName(name: String): String {
        val normalized = Normalizer.normalize(name.lowercase(), Normalizer.Form.NFKD)
            .replace(teamNameMarks, "").replace(teamNameSeparators, " ").trim()
        return when (normalized) {
            "athletic bilbao", "athletic club bilbao", "athletic de bilbao", "ath club" -> "athletic club"
            else -> normalized
        }
    }

    private fun teamMatches(team: tv.own.owntv.core.sports.model.Team, name: String): Boolean {
        // Fixture names can be exact even when the stream-title matcher drops a word like "Club".
        val fullName = fullTeamName(name)
        if (' ' in fullName && fullName == fullTeamName(team.name)) return true
        val tokens = TeamNames.tokens(name).toSet()
        if (tokens.isEmpty()) return false
        if (TeamNames.keyOf(team).foundIn(tokens)) return true
        // Both directions are required: providers can use a short or a full club name.
        val variants = TeamNames.variantsOf(team)
        val generic = setOf("city", "united", "real", "sporting", "athletic", "team", "women", "club")
        return variants.any { v -> tokens.all { it in v } && tokens.any { it.length >= 4 && it !in generic } }
    }
    suspend fun fetch(m: Match): List<BsdHint>? = mutex.withLock { fetchLocked(m) }
    private suspend fun fetchLocked(m: Match): List<BsdHint>? {
        if (m.sport != Sport.SOCCER) {
            statuses[m.key] = BsdStatus.NOT_SUPPORTED
            return emptyList()
        }
        cache[m.key]?.takeIf { it.complete && System.currentTimeMillis() - it.at < TTL }?.let {
            statuses[m.key] = BsdStatus.READY
            return it.rows
        }
        statuses[m.key] = BsdStatus.LOADING
        val home = m.home?.team
        val away = m.away?.team
        if (home == null || away == null) {
            statuses[m.key] = BsdStatus.NO_EVENT
            return null
        }
        val deadline = System.currentTimeMillis() + 180_000
        var partial = emptyList<BsdHint>()
        return try {
            val date = Instant.ofEpochMilli(m.startMs).atZone(ZoneId.systemDefault()).toLocalDate()
            val query = "events/?date_from=" + date + "&date_to=" + date
            fun match(r: JSONObject): Boolean {
                val stamp = str(r, "event_date", "date", "start_time", "kickoff")
                val time = runCatching { Instant.parse(stamp).toEpochMilli() }.getOrNull()
                    ?: runCatching { OffsetDateTime.parse(stamp).toInstant().toEpochMilli() }.getOrNull()
                    ?: return false
                val h = str(r, "home_team", "home_team_name", "home_name")
                val a = str(r, "away_team", "away_team_name", "away_name")
                return abs(time - m.startMs) <= 90 * 60_000L &&
                    teamMatches(home, h) && teamMatches(away, a)
            }
            // Same early-stop lookup as webOS: do not download all fixtures once the match is found.
            val found = rows(query + "&team_name=" + enc(home.name), deadline) { list -> list.count(::match) == 1 }.filter(::match)
            val event = found.singleOrNull() ?: rows(query, deadline) { list -> list.count(::match) == 1 }.filter(::match).singleOrNull()
            if (event == null || event.optString("id").isBlank()) {
                statuses[m.key] = BsdStatus.NO_EVENT
                Log.w("ILLYRIAN-BSD", "No unique event for " + m.key)
                return null
            }
            val path = "events/" + enc(event.optString("id")) + "/broadcasts/"
            val result = hints(rows(path, deadline, onPartial = { pageRows ->
                partial = hints(pageRows).distinctBy { it.country + "|" + it.name.lowercase() }
                cache[m.key] = Cached(System.currentTimeMillis(), partial, false)
            })).distinctBy { it.country + "|" + it.name.lowercase() }
            if (cache.size >= 100) cache.entries.minByOrNull { it.value.at }?.key?.let { cache.remove(it); statuses.remove(it) }
            cache[m.key] = Cached(System.currentTimeMillis(), result)
            statuses[m.key] = BsdStatus.READY
            Log.d("ILLYRIAN-BSD", "Broadcast count=" + result.size + " match=" + m.key)
            result
        } catch (e: CancellationException) {
            statuses.remove(m.key)
            throw e
        } catch (e: Exception) {
            val usable = partial.ifEmpty { cached(m) }
            statuses[m.key] = if (usable.isEmpty()) BsdStatus.ERROR else BsdStatus.PARTIAL
            Log.w("ILLYRIAN-BSD", "Broadcast lookup failed for " + m.key, e)
            usable.takeIf { it.isNotEmpty() }
        }
    }

    private val family = Regex("""(?:^| )((?:laliga|liga de campeones|movistar vamos|dazn(?: sport| event| live)?|sky sport(?: bundesliga| news| mix| football)?|arena sport(?: premium)?|bein sport(?: max| premium)?|espn(?: plus)?|tnt sport|sport tv|premier sport|eurosport|canal sport|super sport|supersport|sportdigital(?: fussball)?|fox sport|eleven sport|polsat sport|nova sport|match sport|movistar deporte)) *(\d+)(?= |$)""")
    private val unnumberedFamilies = setOf("sky sport bundesliga", "movistar vamos", "liga de campeones")
    private val prefix = Regex("""^\s*(?:\[([A-Z]{2,3})]|\|([A-Z]{2,3})\||([A-Z]{2,3})\s*[|:\-])\s*""", RegexOption.IGNORE_CASE)
    private val suffix = Regex("""(?: |\(|\[|\|)([A-Z]{2,3})[)\]]?\s*$""")
    private val quality = Regex("""\b(?:full hd|fhd|uhd|hd|sd|4k|8k|1080p|720p|hevc|raw|backup|vip)\b""", RegexOption.IGNORE_CASE)
    private val decorations = Regex("""[\[|(]\s*(?:live[ -]?event|backup|vip)\s*[\])|]""", RegexOption.IGNORE_CASE)
    private val service = Regex("""\b(?:streaming|online platform|app)\b""", RegexOption.IGNORE_CASE)
    private val numberedService = Regex("""\b(?:sport|laliga|liga de campeones|espn) *\d+\b""", RegexOption.IGNORE_CASE)
    private val dazn = Regex("""^dazn(?: (?:[0-9]+|event|events|sport|live|extra|plus|ppv))+(?: [0-9]+)?$""")
    private val countryCodes = java.util.Locale.getISOCountries().toSet() - "TV"
    private val iso3Countries = countryCodes.mapNotNull { code ->
        runCatching { java.util.Locale.Builder().setRegion(code).build().getISO3Country() to code }.getOrNull()
    }.toMap()
    private fun knownCountry(raw: String?): String? {
        val cc = country(raw)
        return cc.takeIf { it in countryCodes } ?: iso3Countries[cc]
    }
    private fun taggedCountry(name: String): String? =
        knownCountry(prefix.find(name)?.groupValues?.drop(1)?.firstOrNull { it.isNotBlank() })
    private fun trailingCountry(name: String): String? {
        val tag = suffix.find(name)?.groupValues?.get(1) ?: return null
        return if (quality.matches(tag)) null else knownCountry(tag)
    }
    fun channelCountry(name: String, group: String? = null): String? =
        taggedCountry(name) ?: trailingCountry(name) ?: taggedCountry(group.orEmpty())

    private val accents = Regex("""\p{M}+""")
    private val availability = Regex("""\(nur während[^)]*\)""", RegexOption.IGNORE_CASE)
    private val brandedPlus = Regex("""\b(?:espn|sportdigital)\s*\+""")
    private val separators = Regex("""[^\p{L}\p{N}]+""")
    private val aliasRules = listOf(
        Regex("""\bsports\b""") to "sport",
        Regex("""\bsky bundesliga\b""") to "sky sport bundesliga",
        Regex("""^movistar (?:plus )?(?=vamos\b)|^(?=vamos\b)""") to "movistar ",
        Regex("""\bmovistar (?:plus )?(?=la ?liga(?:\b|\d)|liga de campeones\b)""") to "",
        Regex("""\bla liga(?= |[0-9]|$)""") to "laliga",
        Regex("""\bsport digital\b""") to "sportdigital",
        Regex("""(?<=[a-z])(?=[0-9])""") to " ",
    )
    private val movistarAbbreviation = Regex("""\bm\s*[+.]\s*""")

    private fun alias(raw: String, cc: String?): String {
        var text = raw.trim()
        if (taggedCountry(text) != null) text = text.replace(prefix, "")
        if (cc != null && cc == trailingCountry(text)) text = text.replace(suffix, "")
        text = tv.own.owntv.core.live.ProviderTags.parse(text).name
        val normalized = Normalizer.normalize(text.lowercase(), Normalizer.Form.NFKD).replace(accents, "")
            .replace(availability, "")
            .replace(decorations, "")
            .replace(quality, "")
            .replace(movistarAbbreviation, "movistar ")
            .replace(brandedPlus) { it.value.substringBefore('+').trim() + " plus " }
            .replace(separators, " ").trim()
        return aliasRules.fold(normalized) { name, (pattern, replacement) -> name.replace(pattern, replacement) }
    }
    private data class Named(val hint: BsdHint, val alias: String, val family: String?, val number: Int?)
    private fun families(name: String): List<Pair<String, Int?>> =
        if (name in unnumberedFamilies) listOf(name to null)
        else family.findAll(name).map { it.groupValues[1] to it.groupValues[2].toIntOrNull() }.toList()

    private fun named(h: BsdHint): Named {
        val name = alias(h.name, knownCountry(h.country))
        val f = families(name).firstOrNull()
        return Named(h, name, f?.first, f?.second)
    }
    private fun level(h: Named, n: String, families: List<Pair<String, Int?>>, cc: String?): Int {
        val bc = knownCountry(h.hint.country)
        if (bc != null && cc != null && bc != cc) return 0
        val confirmed = if (bc != null && cc == null) 1 else 2
        if (h.alias.isNotBlank() && h.alias == n) return confirmed
        if (h.alias == "dazn" && bc != null && bc == cc && dazn.matches(n)) return 1
        val related = families.filter { it.first == h.family }
        if (h.number != null && related.any { it.second == h.number }) return confirmed
        return if (related.isNotEmpty()) 1 else 0
    }

    // Same exact alias + numbered-family indexes as webOS: one pass over visible channels.
    suspend fun matchChannels(
        m: Match, hints: List<BsdHint>,
        channels: List<tv.own.owntv.core.database.entity.ChannelEntity>,
        groups: Map<Long, String>,
        onProgress: (suspend (List<WatchOption>) -> Unit)? = null,
    ): List<WatchOption> {
        val names = HashMap<String, MutableList<Named>>()
        val families = HashMap<String, MutableList<Named>>()
        for (h in hints) {
            if (service.containsMatchIn(h.name) && !numberedService.containsMatchIn(h.name)) continue
            val row = named(h)
            if (row.alias.isNotBlank()) names.getOrPut(row.alias) { mutableListOf() }.add(row)
            row.family?.let { families.getOrPut(it) { mutableListOf() }.add(row) }
        }
        val out = ArrayList<WatchOption>()
        var publishedSize = 0
        var lastPublishNanos = 0L
        suspend fun publishProgress() {
            if (onProgress == null || publishedSize == out.size) return
            val now = System.nanoTime()
            if (publishedSize > 0 && now - lastPublishNanos < 180_000_000L) return
            onProgress(out.toList())
            publishedSize = out.size
            lastPublishNanos = now
        }
        for ((i, ch) in channels.withIndex()) {
            if (i % 128 == 0) {
                coroutineContext.ensureActive()
                publishProgress()
            }
            val raw = ch.matchName
            if (WatchMatcher.isSeparator(raw) || wrongSport(m, raw)) continue
            val cc = taggedCountry(raw) ?: taggedCountry(ch.name) ?: channelCountry(raw, ch.categoryId?.let(groups::get))
            var best: Pair<Named, Int>? = null
            for (name in if (raw == ch.name) listOf(raw) else listOf(raw, ch.name)) {
                val n = alias(name, cc)
                if (n.isBlank()) continue
                val fs = families(n)
                val candidates = LinkedHashSet<Named>()
                candidates.addAll(names[n].orEmpty())
                if (dazn.matches(n)) candidates.addAll(names["dazn"].orEmpty())
                for (f in fs) candidates.addAll(families[f.first].orEmpty())
                for (candidate in candidates) {
                    val evidence = level(candidate, n, fs, cc)
                    val previous = best
                    if (evidence > 0 && (previous == null || evidence > previous.second ||
                            evidence == previous.second && priority(m, candidate.hint.country) < priority(m, previous.first.hint.country))) {
                        best = candidate to evidence
                    }
                }
            }
            val (hint, evidence) = best ?: continue
            val base = ChannelFacets.of(raw)
            val facets = if (cc == null) base else base.copy(country = cc, language = ChannelFacets.of(cc + "| " + base.name).language ?: base.language)
            out.add(WatchOption(ch, if (evidence == 2) WatchTier.BSD else WatchTier.LIKELY, facets = facets, bsdHint = hint.hint))
            if (out.size == 1) publishProgress()
        }
        return out
    }
    private val otherSport = Regex("""\b(basketball|nba|wnba|ncaa men's basketball|ncaa womens basketball|mma|ufc|boxing|ice hockey|nhl|baseball|mlb|nfl|american football)\b""", RegexOption.IGNORE_CASE)
    fun wrongSport(m: Match, name: String): Boolean = m.sport == Sport.SOCCER && otherSport.containsMatchIn(name)
    fun priority(m: Match, raw: String?): Int {
        val cc = country(raw)
        if (cc == "DE") return 0
        if (cc in setOf("GB", "US", "IE", "AU", "NZ", "CA")) return 1
        val leagueCountry = mapOf("aut" to "AT", "sui" to "CH", "den" to "DK", "swe" to "SE", "usa" to "US", "ger" to "DE", "ita" to "IT", "esp" to "ES", "eng" to "GB", "fra" to "FR", "por" to "PT", "ned" to "NL", "bel" to "BE", "tur" to "TR", "bra" to "BR", "arg" to "AR", "sco" to "GB", "cro" to "HR", "nor" to "NO", "alb" to "AL", "gre" to "GR", "pol" to "PL", "mex" to "MX")
        if (cc.isNotBlank() && (cc == leagueCountry[m.leagueSlug.substringBefore('.')] || m.competitors.any { country(it.team.country) == cc })) return 2
        return 3
    }
}
