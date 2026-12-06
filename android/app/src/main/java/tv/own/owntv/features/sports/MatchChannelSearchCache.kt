package tv.own.owntv.features.sports

import android.os.SystemClock
import android.util.Log
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import tv.own.owntv.core.sports.BsdStatus
import tv.own.owntv.core.sports.RememberedChannel

internal data class MatchChannelSearchKey(
    val match: String,
    val playlist: String,
    val remembered: RememberedChannel?,
)

internal class MatchChannelSearchCache(
    private val scope: CoroutineScope,
    private val now: () -> Long = SystemClock::elapsedRealtime,
) {
    private class Entry {
        val state = MutableStateFlow<ChannelSearch>(ChannelSearch.Searching)
        var expiresAt = Long.MAX_VALUE
    }

    private val entries = LinkedHashMap<MatchChannelSearchKey, Entry>(16, 0.75f, true)

    fun getOrStart(
        key: MatchChannelSearchKey,
        search: () -> Flow<ChannelSearch>,
    ): StateFlow<ChannelSearch> = synchronized(entries) {
        val time = now()
        entries[key]?.takeIf { it.expiresAt > time }?.let { return@synchronized it.state }
        entries.entries.removeAll { it.value.expiresAt <= time }
        if (entries.size >= 24) {
            entries.entries.firstOrNull { it.value.expiresAt != Long.MAX_VALUE }?.let { entries.remove(it.key) }
        }
        val entry = Entry()
        entries[key] = entry
        // The ViewModel owns the scan. Closing the match page only stops collecting its updates.
        scope.launch(Dispatchers.Default) {
            try {
                search().collect { entry.state.value = it }
            } catch (cancelled: CancellationException) {
                synchronized(entries) { entries.remove(key, entry) }
                throw cancelled
            } catch (error: Exception) {
                Log.w("ILLYRIAN-BSD", "Match channel search failed", error)
                val partial = entry.state.value as? ChannelSearch.Found
                entry.state.value = partial?.copy(bsdStatus = BsdStatus.ERROR)
                    ?: ChannelSearch.Found(emptyList(), bsdStatus = BsdStatus.ERROR)
            } finally {
                val status = (entry.state.value as? ChannelSearch.Found)?.bsdStatus
                val ttl = if (status == BsdStatus.READY || status == BsdStatus.NOT_SUPPORTED) 3_600_000L else 30_000L
                synchronized(entries) { entry.expiresAt = now() + ttl }
            }
        }
        entry.state
    }
}
