package tv.own.owntv.core.sports

import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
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
    private fun teamMatches(team: tv.own.owntv.core.sports.model.Team, name: String): Boolean {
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

    private val family = Regex("""(?:^| )((?:laliga|liga de campeones|dazn(?: sport| event| live)?|sky sport(?: bundesliga| news| mix| football)?|arena sport(?: premium)?|bein sport(?: max| premium)?|espn(?: plus)?|tnt sport|sport tv|premier sport|eurosport|canal sport|super sport|supersport|sportdigital|fox sport|eleven sport|polsat sport|nova sport|match sport|movistar deporte))\s*([0-9]+)(?= |$)""")
    private val prefix = Regex("""^\s*(?:\[|\|)?([A-Z]{2,3})\s*(?:\]|\||[:\-])\s*""", RegexOption.IGNORE_CASE)
    private val quality = Regex("""\b(?:full hd|fhd|uhd|hd|sd|4k|1080p|720p|hevc|raw|backup|vip)\b""", RegexOption.IGNORE_CASE)
    private val service = Regex("""\b(?:streaming|streaming service|online platform|app)\b""", RegexOption.IGNORE_CASE)
    private val numberedService = Regex("""\b(?:sport|laliga|liga de campeones|espn)\s*\d+\b""", RegexOption.IGNORE_CASE)
    private val dazn = Regex("""^dazn(?: (?:[0-9]+|event|events|sport|live|extra|plus|ppv))+(?: [0-9]+)?$""")
    fun channelCountry(name: String, group: String? = null): String? =
        country(prefix.find(name)?.groupValues?.get(1)).ifBlank { country(prefix.find(group.orEmpty())?.groupValues?.get(1)) }.takeIf { it.isNotBlank() }
    private fun alias(raw: String): String {
        val text = tv.own.owntv.core.live.ProviderTags.parse(raw).name
        return Normalizer.normalize(text.lowercase(), Normalizer.Form.NFKD).replace(Regex("""\p{M}+"""), "")
            .replace(prefix, "")
            .replace(Regex("""\(nur während[^)]*\)"""), "")
            .replace(quality, "")
            .replace(Regex("""\bm\s*[+.]\s*"""), "movistar ")
            .replace(Regex("""\bm\s+(?=laliga|liga de campeones)"""), "movistar ")
            .replace(Regex("""\bsports\b"""), "sport")
            .replace(Regex("""[^\p{L}\p{N}]+"""), " ")
            .replace(Regex("""\bmovistar plus\b"""), "movistar")
            .replace(Regex("""\bstreaming\b"""), "")
            .replace(Regex("""\s+"""), " ").trim()
    }
    private fun familyText(raw: String): String = alias(raw.replace(Regex("""^\s*(?:4K|UHD|FHD|HD)\s*[|:]\s*""", RegexOption.IGNORE_CASE), "")
        .replace(Regex("""\bESPN\s*\+""", RegexOption.IGNORE_CASE), "ESPN PLUS"))
        .replace(Regex("""\b(?:movistar )?(?:la liga|laliga)(?= |[0-9]|$)"""), "laliga")
        .replace(Regex("""\bmovistar liga de campeones\b"""), "liga de campeones")
    private data class Named(val hint: BsdHint, val alias: String, val family: String?, val number: Int?)
    private fun named(h: BsdHint): Named {
        val f = family.find(familyText(h.name))
        return Named(h, alias(h.name), f?.groupValues?.get(1), f?.groupValues?.get(2)?.toIntOrNull())
    }
    private fun level(h: Named, n: String, families: List<Pair<String, Int?>>, cc: String): Int {
        val bc = country(h.hint.country)
        if (bc.isNotBlank() && cc.isNotBlank() && bc != cc) return 0
        val confirmed = if (bc.isNotBlank() && cc.isBlank()) 1 else 2
        if (h.alias.isNotBlank() && h.alias == n) return confirmed
        if (h.alias == "dazn" && bc.isNotBlank() && bc == cc && dazn.matches(n)) return 1
        val related = families.filter { it.first == h.family }
        if (related.any { it.second == h.number }) return confirmed
        return if (related.isNotEmpty()) 1 else 0
    }

    // Same exact alias + numbered-family indexes as webOS: one pass over visible channels.
    suspend fun matchChannels(
        m: Match, hints: List<BsdHint>,
        channels: List<tv.own.owntv.core.database.entity.ChannelEntity>,
        groups: Map<Long, String>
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
        for ((i, ch) in channels.withIndex()) {
            if (i % 128 == 0) coroutineContext.ensureActive()
            val raw = ch.providerName ?: ch.name
            if (WatchMatcher.isSeparator(raw) || wrongSport(m, raw)) continue
            val cc = channelCountry(raw, ch.categoryId?.let(groups::get)).orEmpty()
            val n = alias(raw)
            val fs = family.findAll(familyText(raw)).map { it.groupValues[1] to it.groupValues[2].toIntOrNull() }.toList()
            val candidates = LinkedHashSet<Named>()
            candidates.addAll(names[n].orEmpty())
            if (dazn.matches(n)) candidates.addAll(names["dazn"].orEmpty())
            for (f in fs) candidates.addAll(families[f.first].orEmpty())
            val best = candidates.map { it to level(it, n, fs, cc) }.filter { it.second > 0 }
                .sortedWith(compareByDescending<Pair<Named, Int>> { it.second }.thenBy { priority(m, it.first.hint.country) }).firstOrNull() ?: continue
            val base = ChannelFacets.of(raw)
            val facets = if (cc.isBlank()) base else base.copy(country = cc, language = ChannelFacets.of(cc + "| " + base.name).language ?: base.language)
            out.add(WatchOption(ch, if (best.second == 2) WatchTier.BSD else WatchTier.LIKELY, facets = facets, bsdHint = best.first.hint))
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
