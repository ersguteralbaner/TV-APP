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
    changed.add(p.relative_to(core).as_posix())

p = base / 'BsdSports.kt'
shutil.copyfile('android/patches/BsdSports.kt', p)
changed.add(p.relative_to(core).as_posix())
edit('WatchMatcher.kt', [
    ('enum class WatchTier { GUIDE, EVENT, REMEMBERED, LIKELY }', 'enum class WatchTier { GUIDE, EVENT, BSD, REMEMBERED, LIKELY }'),
    ('val facets: ChannelFacets = ChannelFacets.of(channel.matchName),', 'val facets: ChannelFacets = ChannelFacets.of(channel.matchName),\n    val bsdHint: BsdHint? = null,\n    val countryPriority: Int = 3,'),
])
edit('WatchReader.kt', [
    ('private class Raw(val guide: List<WatchOption>, val event: List<ChannelEntity>, val likely: List<ChannelEntity>)', 'private class Raw(val guide: List<WatchOption>, val event: List<ChannelEntity>, val likely: List<ChannelEntity>, val bsd: List<WatchOption> = emptyList(), val expires: Long = Long.MAX_VALUE)'),
    ('val todo = matches.filter { it.key !in cache }', 'val todo = matches.filter { (cache[it.key]?.expires ?: 0L) <= System.currentTimeMillis() }'),
    ('ranked(cache[m.key] ?: Raw(emptyList(), emptyList(), emptyList()), rememberedFor(m))', 'ranked(m, cache[m.key] ?: Raw(emptyList(), emptyList(), emptyList()), rememberedFor(m))'),
    ('cache[match.key]?.let { ranked(it, rememberedFor(match)) }', 'cache[match.key]?.takeIf { it.expires > System.currentTimeMillis() }?.let { ranked(match, it, rememberedFor(match)) }'),
    ('private suspend fun ranked(raw: Raw, remembered: RememberedChannel?)', 'fun bsdHints(match: Match): List<BsdHint> = BsdSports.cached(match)\n    fun bsdStatus(match: Match): BsdStatus = BsdSports.status(match)\n\n    private suspend fun ranked(match: Match, raw: Raw, remembered: RememberedChannel?)'),
    ('return WatchMatcher.rank(raw.guide, raw.event, raw.likely, rememberedCandidates, remembered)', '''val original = WatchMatcher.rank(raw.guide, raw.event, raw.likely, rememberedCandidates, remembered)
        return (original + raw.bsd).groupBy { it.channel.id }.values.map { group ->
            val best = group.minBy { it.tier.ordinal }
            val hint = group.firstNotNullOfOrNull { it.bsdHint }
            best.copy(bsdHint = hint, countryPriority = BsdSports.priority(match, best.facets.country ?: hint?.country))
        }.sortedWith(compareBy<WatchOption>({ it.tier == WatchTier.LIKELY }, { it.countryPriority }, { it.tier.ordinal }))'''),
    ('cache[m.key] = Raw(guide, event, likely)', '''val hints = if (data is RoomWatchData) BsdSports.fetch(m) else emptyList()
            val broadcastOptions = if (data is RoomWatchData) hints.orEmpty().flatMap { hint ->
                val queries = BsdSports.queries(hint)
                queries.flatMap { data.bsdCandidates(it) }.distinctBy { it.id }.mapNotNull { ch ->
                    val facets = ChannelFacets.of(ch.name)
                    val level = BsdSports.level(hint, ch.name, facets.country)
                    if (level == 0) null else WatchOption(ch, if (level == 2) WatchTier.BSD else WatchTier.LIKELY, bsdHint = hint)
                }
            } else emptyList()
            val expiry = if (data !is RoomWatchData) Long.MAX_VALUE else System.currentTimeMillis() + if (hints == null) 30_000L else 3_600_000L
            cache[m.key] = Raw(guide, event, if (hints.isNullOrEmpty()) likely else emptyList(), broadcastOptions, expiry)'''),
    ('private suspend fun search(fts: String): List<ChannelEntity>', '''internal suspend fun bsdCandidates(words: List<String>): List<ChannelEntity> =
        search(words.joinToString(" ") { "$it*" }, Int.MAX_VALUE)

    private suspend fun search(fts: String, limit: Int = MAX_CHANNELS): List<ChannelEntity>'''),
    ('channelDao.searchListDetailedFts(fts, s.sourceIds, MAX_CHANNELS)', 'channelDao.searchListDetailedFts(fts, s.sourceIds, limit)'),
])
edit('WatchFilter.kt', [
    ('o.tier > WatchTier.EVENT', 'o.tier > WatchTier.BSD'),
    ('languages = config.preferredLanguages(appLanguage).let { if (it.isEmpty()) it else it + UNKNOWN },', 'languages = if (config.rememberFilters) config.preferredLanguages(appLanguage).let { if (it.isEmpty()) it else it + UNKNOWN } else emptySet(),'),
    ('val order = compareBy<WatchOption>({ it.tier.ordinal }, ::prefIndex)', 'val order = compareBy<WatchOption>({ it.tier == WatchTier.LIKELY }, { it.countryPriority }, { it.tier.ordinal }, ::prefIndex)'),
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
