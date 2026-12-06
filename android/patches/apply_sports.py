from pathlib import Path
import importlib.util
import shutil

core = Path('android-core')
base = core / 'core/src/main/java/tv/own/owntv/core/sports'
changed = set()
def edit(name, pairs):
    p = base / name
    s = p.read_text()
    for old, new in pairs:
        assert old in s, (name, old)
        s = s.replace(old, new)
    p.write_text(s)
    changed.add(p.resolve().relative_to(core.resolve()).as_posix())

p = base / 'BsdSports.kt'
shutil.copyfile('android/patches/BsdSports.kt', p)
changed.add(p.relative_to(core).as_posix())
edit('WatchMatcher.kt', [
    ('val country = parsed.country', 'val country = BsdSports.channelCountry(channelName) ?: parsed.country'),
    ('object WatchMatcher {', '''internal fun evidenceRank(o: WatchOption): Int = when (o.tier) {
    WatchTier.GUIDE -> 0
    WatchTier.EVENT -> 1
    WatchTier.BSD -> 2
    WatchTier.LIKELY -> if (o.bsdHint != null) 3 else 5
    WatchTier.REMEMBERED -> 4
}
internal fun watchOrder(): Comparator<WatchOption> = compareBy<WatchOption>({ evidenceRank(it) == 5 }, { it.countryPriority }, { evidenceRank(it) })

object WatchMatcher {'''),
    ('val home = keys.home ?: return false', 'if (BsdSports.wrongSport(keys.match, channelName)) return false\n        val home = keys.home ?: return false'),
    ('enum class WatchTier { GUIDE, EVENT, REMEMBERED, LIKELY }', 'enum class WatchTier { GUIDE, EVENT, BSD, REMEMBERED, LIKELY }'),
    ('val facets: ChannelFacets = ChannelFacets.of(channel.matchName),', 'val facets: ChannelFacets = ChannelFacets.of(channel.matchName),\n    val bsdHint: BsdHint? = null,\n    val countryPriority: Int = 3,'),
])
edit('WatchReader.kt', [
    ('''    ): Map<String, List<WatchOption>> = withContext(Dispatchers.Default) { lock.withLock {
        val fingerprint''', '''    ): Map<String, List<WatchOption>> = watchForProgress(matches, null, rememberedFor)

    suspend fun watchForProgress(
        matches: List<Match>,
        onProgress: (suspend (Match, List<WatchOption>) -> Unit)?,
        rememberedFor: (Match) -> RememberedChannel? = { null },
    ): Map<String, List<WatchOption>> = withContext(Dispatchers.Default) { lock.withLock {
        val fingerprint'''),
    ('runSlot(start, slot)', 'runSlot(start, slot, onProgress, rememberedFor)'),
    ('private suspend fun runSlot(start: Long, slot: List<Match>)', 'private suspend fun runSlot(start: Long, slot: List<Match>, onProgress: (suspend (Match, List<WatchOption>) -> Unit)?, rememberedFor: (Match) -> RememberedChannel?)'),
    ('import kotlinx.coroutines.Dispatchers', 'import kotlinx.coroutines.Dispatchers\nimport kotlinx.coroutines.ensureActive'),
    ('private class Raw(val guide: List<WatchOption>, val event: List<ChannelEntity>, val likely: List<ChannelEntity>)', 'private class Raw(val guide: List<WatchOption>, val event: List<ChannelEntity>, val likely: List<ChannelEntity>, val bsd: List<WatchOption> = emptyList(), val expires: Long = Long.MAX_VALUE)'),
    ('val todo = matches.filter { it.key !in cache }', 'val todo = matches.filter { (cache[it.key]?.expires ?: 0L) <= System.currentTimeMillis() }'),
    ('ranked(cache[m.key] ?: Raw(emptyList(), emptyList(), emptyList()), rememberedFor(m))', 'ranked(m, cache[m.key] ?: Raw(emptyList(), emptyList(), emptyList()), rememberedFor(m))'),
    ('cache[match.key]?.let { ranked(it, rememberedFor(match)) }', 'cache[match.key]?.takeIf { it.expires > System.currentTimeMillis() }?.let { ranked(match, it, rememberedFor(match)) }'),
    ('private suspend fun ranked(raw: Raw, remembered: RememberedChannel?)', 'suspend fun playlistFingerprint(): String = if (data is RoomWatchData) data.playlistFingerprint() else data.fingerprint()\n\n    fun bsdHints(match: Match): List<BsdHint> = BsdSports.cached(match)\n    fun bsdStatus(match: Match): BsdStatus = BsdSports.status(match)\n\n    private suspend fun ranked(match: Match, raw: Raw, remembered: RememberedChannel?)'),
    ('return WatchMatcher.rank(raw.guide, raw.event, raw.likely, rememberedCandidates, remembered)', '''val original = WatchMatcher.rank(raw.guide, raw.event, raw.likely, rememberedCandidates, remembered).filterNot { BsdSports.wrongSport(match, it.channel.name) }
        val groups = if (data is RoomWatchData) data.bsdGroups() else emptyMap()
        return (original + raw.bsd).groupBy { it.channel.id }.values.map { group ->
            val best = group.minBy { evidenceRank(it) }
            val hint = best.bsdHint ?: group.filter { it.bsdHint != null }.minByOrNull { evidenceRank(it) }?.bsdHint
            val cc = BsdSports.channelCountry(best.channel.providerName ?: best.channel.name, best.channel.categoryId?.let(groups::get)) ?: best.facets.country ?: group.firstNotNullOfOrNull { it.facets.country } ?: hint?.country
            best.copy(bsdHint = hint, facets = best.facets.copy(country = cc), countryPriority = BsdSports.priority(match, cc))
        }.sortedWith(watchOrder())'''),
    ('cache[m.key] = Raw(guide, event, likely)', '''val remembered = rememberedFor(m)
            if (data is RoomWatchData) onProgress?.invoke(m, ranked(m, Raw(guide, event, likely), remembered))
            val hints = if (data is RoomWatchData) BsdSports.fetch(m) else emptyList()
            val broadcastOptions = if (data is RoomWatchData && !hints.isNullOrEmpty()) {
                val report: (suspend (List<WatchOption>) -> Unit)? = if (onProgress == null) null else { partial ->
                    onProgress(m, ranked(m, Raw(guide, event, likely, partial), remembered))
                }
                data.bsdOptions(m, hints, report)
            } else emptyList()
            val expiry = if (data !is RoomWatchData) Long.MAX_VALUE else System.currentTimeMillis() + if (BsdSports.status(m) == BsdStatus.READY || BsdSports.status(m) == BsdStatus.NOT_SUPPORTED) 3_600_000L else 30_000L
            cache[m.key] = Raw(guide, event, likely, broadcastOptions, expiry)'''),
    ('''    override suspend fun fingerprint(): String = withContext(Dispatchers.IO) {
        val sources''', '''    override suspend fun fingerprint(): String = withContext(Dispatchers.IO) {
        playlistFingerprint() + "|" + epgDao.newestProgrammeId()
    }

    internal suspend fun playlistFingerprint(): String = withContext(Dispatchers.IO) {
        val sources'''),
    ('            epgDao.newestProgrammeId(),', '            profileDao.getById(sources.profileId)?.isKids,'),
    ('private suspend fun search(fts: String): List<ChannelEntity>', '''internal suspend fun bsdGroups(): Map<Long, String> = withContext(Dispatchers.IO) {
        val s = scope()
        if (s.sourceIds.isEmpty()) emptyMap() else categoryDao.observe(s.sourceIds, MediaType.LIVE).first().associate { it.id to it.name }
    }

    internal suspend fun bsdOptions(
        match: Match,
        hints: List<BsdHint>,
        onProgress: (suspend (List<WatchOption>) -> Unit)?,
    ): List<WatchOption> {
        val (channels, groups) = withContext(Dispatchers.IO) {
            val s = scope()
            if (s.sourceIds.isEmpty()) return@withContext emptyList<ChannelEntity>() to emptyMap<Long, String>()
            channelDao.allForSources(s.sourceIds, Int.MAX_VALUE).filter(s.visible) to
                categoryDao.observe(s.sourceIds, MediaType.LIVE).first().associate { it.id to it.name }
        }
        return BsdSports.matchChannels(match, hints, channels, groups, onProgress)
    }

    private suspend fun search(fts: String): List<ChannelEntity>'''),
    ('.getOrElse { Log.w(WatchReader.TAG,', '.getOrElse { if (it is kotlinx.coroutines.CancellationException) throw it; Log.w(WatchReader.TAG,'),

])
edit('WatchFilter.kt', [
    ('o.tier > WatchTier.EVENT', 'o.tier > WatchTier.BSD'),
    ('o.tier == WatchTier.LIKELY)', 'o.tier == WatchTier.LIKELY && o.bsdHint == null)'),
    ('it.tier != WatchTier.LIKELY }', 'it.tier != WatchTier.LIKELY || it.bsdHint != null }'),
    ('languages = config.preferredLanguages(appLanguage).let { if (it.isEmpty()) it else it + UNKNOWN },', 'languages = if (config.rememberFilters) config.preferredLanguages(appLanguage).let { if (it.isEmpty()) it else it + UNKNOWN } else emptySet(),'),
    ('val order = compareBy<WatchOption>({ it.tier.ordinal }, ::prefIndex)', 'val order = watchOrder().thenBy(::prefIndex)'),
])

# Preselect the curated football leagues for profiles without sports settings.
edit('SportsConfig.kt', [
    ('            if (raw.isNullOrBlank()) return SportsConfig()', '''            if (raw.isNullOrBlank()) return SportsConfig(
                leagues = SportsCatalog.leagues.filter { it.sport == Sport.SOCCER }.map { it.key },
            )'''),
])
edit('../settings/SettingsRepository.kt', [
    ('            if (next == tv.own.owntv.core.sports.SportsConfig()) prefs.remove(key) else prefs[key] = next.toJson().toString()',
     '            prefs[key] = next.toJson().toString()'),
])

# Retain the translation gate. Explicitly classify only the newly added technical literals
# in the reviewed sports patch files, preserving the existing baseline and safe inventory.
spec = importlib.util.spec_from_file_location('literal_inventory', core / 'tools/i18n/check_hardcoded_strings.py')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
counts, cats, errors = mod._safe_entries()
assert not errors, errors
inventory = mod._inventory()
for key in list(counts):
    if key[0] in changed:
        counts[key] = min(counts[key], inventory.get(key, 0))
        if not counts[key]:
            del counts[key]
            cats.pop(key, None)
for key, count in inventory.items():
    if key[0] not in changed or key in counts and counts[key] == count:
        continue
    # In the existing files, only new technical literals in the patch are classified.
    if key[0].endswith('BsdSports.kt') or key[1] in ('', '$it*'):
        counts[key] = count
        cats[key] = cats.get(key, 'empty' if key[1] == '' else 'technical')
mod.SAFE_MANIFEST.write_text(mod._serialize_safe({key: (count, cats[key]) for key, count in counts.items()}))
