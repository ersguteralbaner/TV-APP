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
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.Instant
import java.time.ZoneId
import java.text.Normalizer
import java.util.concurrent.ConcurrentHashMap
import kotlin.coroutines.coroutineContext
import kotlin.math.abs

data class BsdHint(val name: String, val country: String)

internal object BsdSports {
    private const val BASE = "https://sports.bzzoiro.com/api/v2/"
    private const val TOKEN = "a4f621e1310b0648413b9a4426a14cb6bcdb70ac"
    private const val TTL = 3_600_000L
    private data class Cached(val at: Long, val rows: List<BsdHint>)
    private val cache = ConcurrentHashMap<String, Cached>()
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
    private suspend fun page(url: String): Any = withContext(Dispatchers.IO) {
        require(url.startsWith(BASE))
        val conn = URL(url).openConnection() as HttpURLConnection
        conn.connectTimeout = 8000
        conn.readTimeout = 10000
        conn.instanceFollowRedirects = false
        conn.setRequestProperty("Authorization", "Token " + TOKEN)
        try {
            val code = conn.responseCode
            if (code !in 200..299) throw IllegalStateException("BSD HTTP " + code)
            val raw = conn.inputStream.bufferedReader().use { it.readText() }.trim()
            if (raw.startsWith("[")) JSONArray(raw) else JSONObject(raw)
        } finally { conn.disconnect() }
    }
    private suspend fun rows(path: String, deadline: Long): List<JSONObject> {
        var next = BASE + path + (if (path.contains('?')) "&" else "?") + "limit=200&offset=0"
        val seen = HashSet<String>()
        val out = ArrayList<JSONObject>()
        while (next.isNotBlank()) {
            coroutineContext.ensureActive()
            check(System.currentTimeMillis() < deadline && seen.add(next))
            val response = try { page(next) } catch (e: CancellationException) { throw e } catch (e: Exception) {
                delay(500); page(next)
            }
            val obj = response as? JSONObject
            val arr = response as? JSONArray ?: obj?.optJSONArray("results") ?: obj?.optJSONArray("events") ?: obj?.optJSONArray("broadcasts") ?: error("BSD response")
            for (i in 0 until arr.length()) arr.optJSONObject(i)?.let(out::add)
            val n = obj?.optString("next").orEmpty().takeUnless { it == "null" }.orEmpty()
            if (n.isBlank()) {
                check(obj == null || !obj.has("count") || obj.optInt("count") <= out.size)
                break
            }
            next = URL(URL(next), n).toString()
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
        val cc = str(r, "country_code", "country").ifBlank { nested?.let { str(it, "country_code", "country") }.orEmpty() }.ifBlank { fallback }
        name.takeIf { it.isNotBlank() }?.let { BsdHint(it, country(cc)) }
    }
    suspend fun fetch(m: Match): List<BsdHint>? {
        if (m.sport != Sport.SOCCER) return emptyList()
        cache[m.key]?.takeIf { System.currentTimeMillis() - it.at < TTL }?.let { return it.rows }
        val home = m.home?.team ?: return emptyList()
        val away = m.away?.team ?: return emptyList()
        val deadline = System.currentTimeMillis() + 180_000
        return try {
            val date = Instant.ofEpochMilli(m.startMs).atZone(ZoneId.systemDefault()).toLocalDate()
            val query = "events/?date_from=" + date + "&date_to=" + date
            fun match(r: JSONObject): Boolean {
                val time = runCatching { Instant.parse(str(r, "event_date", "date", "start_time", "kickoff")).toEpochMilli() }.getOrNull() ?: return false
                val h = str(r, "home_team", "home_team_name", "home_name")
                val a = str(r, "away_team", "away_team_name", "away_name")
                return abs(time - m.startMs) <= 90 * 60_000L &&
                    TeamNames.keyOf(home).foundIn(TeamNames.tokens(h).toSet()) &&
                    TeamNames.keyOf(away).foundIn(TeamNames.tokens(a).toSet())
            }
            val filtered = rows(query + "&team_name=" + enc(home.name), deadline).filter(::match)
            val event = filtered.singleOrNull() ?: rows(query, deadline).filter(::match).singleOrNull() ?: return null
            val id = event.optString("id")
            if (id.isBlank()) return null
            val path = "events/" + enc(id) + "/broadcasts/"
            val de = try { hints(rows(path + "?country_code=DE", deadline), "DE") } catch (e: CancellationException) { throw e } catch (e: Exception) { emptyList() }
            val all = hints(rows(path, deadline))
            val result = (de + all).distinctBy { it.country + "|" + it.name.lowercase() }
            if (cache.size >= 100) cache.entries.minByOrNull { it.value.at }?.key?.let { cache.remove(it) }
            cache[m.key] = Cached(System.currentTimeMillis(), result)
            result
        } catch (e: CancellationException) { throw e } catch (e: Exception) { null }
    }

    private val family = Regex("""(?:^| )((?:laliga|liga de campeones|dazn(?: sport| event| live)?|sky sport(?: bundesliga| news| mix| football)?|arena sport(?: premium)?|bein sport(?: max| premium)?|espn(?: plus)?|tnt sport|sport tv|premier sport|eurosport|canal sport|super sport|supersport|sportdigital|fox sport|eleven sport|polsat sport|nova sport|match sport|movistar deporte))\s*([0-9]+)(?= |$)""")
    private val service = Regex("""\b(streaming|online platform|streaming service|app)\b""", RegexOption.IGNORE_CASE)
    private fun norm(s: String): String {
        val n = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFKD).replace(Regex("""\p{M}+"""), "")
            .replace(Regex("""\bespn\s*\+"""), "espn plus")
            .replace(Regex("""\bm\s*[+.]\s*"""), "movistar ")
            .replace(Regex("""\b(?:movistar\s+)?(?:la\s*liga|laliga)(?=\s|[0-9]|$)"""), "laliga")
            .replace(Regex("""\bmovistar\s+liga de campeones\b"""), "liga de campeones")
            .replace(Regex("""\bsports\b"""), "sport")
            .replace(Regex("""[^\p{L}\p{N}]+"""), " ").trim()
        return n.replace(Regex("""\s+"""), " ")
    }
    fun terms(b: BsdHint): List<String> {
        if (service.containsMatchIn(b.name)) return emptyList()
        val n = norm(b.name)
        val f = family.find(n)?.groupValues?.get(1)
        return (f ?: n).split(' ').filter { it.length >= 2 && it.none(Char::isDigit) }.take(3)
    }
    fun level(b: BsdHint, channel: String, channelCountry: String?): Int {
        if (WatchMatcher.isSeparator(channel) || service.containsMatchIn(b.name)) return 0
        val cc = country(channelCountry)
        if (b.country.isNotBlank() && cc.isNotBlank() && b.country != cc) return 0
        val a = norm(b.name)
        val n = norm(channel)
        val target = family.find(a)
        if (target != null) {
            val relatives = family.findAll(n).filter { it.groupValues[1] == target.groupValues[1] }.toList()
            if (relatives.any { it.groupValues[2].toIntOrNull() == target.groupValues[2].toIntOrNull() }) return if (cc.isBlank() && b.country.isNotBlank()) 1 else 2
            if (relatives.isNotEmpty()) return 1
            if (target.groupValues[1] == "laliga" && Regex("""(?:^| )laliga(?: |$)""").containsMatchIn(n) && !n.contains("hypermotion")) return 1
            return 0
        }
        if (a.isBlank()) return 0
        if (a in setOf("movistar", "movistar plus", "paramount", "disney", "apple tv", "prime video")) return 0
        if (Regex("(?:^| )" + Regex.escape(a) + "(?: |$)").containsMatchIn(n)) {
            if (a == "dazn" && family.containsMatchIn(n)) return 1
            return if (cc.isBlank() && b.country.isNotBlank()) 1 else 2
        }
        return 0
    }
    fun priority(m: Match, raw: String?): Int {
        val cc = country(raw)
        if (cc == "DE") return 0
        if (cc in setOf("GB", "US", "IE", "AU", "NZ", "CA")) return 1
        val leagueCountry = mapOf("ger" to "DE", "ita" to "IT", "esp" to "ES", "eng" to "GB", "fra" to "FR", "por" to "PT", "ned" to "NL", "bel" to "BE", "tur" to "TR", "bra" to "BR", "arg" to "AR", "sco" to "GB", "cro" to "HR", "nor" to "NO", "alb" to "AL", "gre" to "GR", "pol" to "PL", "mex" to "MX")
        if (cc.isNotBlank() && (cc == leagueCountry[m.leagueSlug.substringBefore('.')] || m.competitors.any { country(it.team.country) == cc })) return 2
        return 3
    }
}
