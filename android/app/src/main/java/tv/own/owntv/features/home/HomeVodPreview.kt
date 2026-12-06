package tv.own.owntv.features.home

import android.content.Context
import android.os.SystemClock
import android.util.LruCache
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import coil3.SingletonImageLoader
import coil3.request.ImageRequest
import coil3.request.SuccessResult
import coil3.request.allowHardware
import coil3.toBitmap
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import tv.own.owntv.core.database.entity.MetadataCacheEntity
import tv.own.owntv.core.database.entity.MovieEntity
import tv.own.owntv.core.database.entity.SeriesEntity
import tv.own.owntv.core.home.TrendingHomeItem
import tv.own.owntv.core.metadata.MetadataCast
import tv.own.owntv.core.metadata.MetadataImages
import tv.own.owntv.core.metadata.TitleNormalizer
import tv.own.owntv.ui.stage.prepareStageTitleArt

internal sealed interface HomeVodItem {
    val name: String
    val plot: String?
    val backdropUrl: String?
    val posterUrl: String?

    data class Movie(val entity: MovieEntity) : HomeVodItem {
        override val name get() = entity.name
        override val plot get() = entity.plot
        override val backdropUrl get() = entity.backdropUrl
        override val posterUrl get() = entity.posterUrl
    }

    data class Series(val entity: SeriesEntity) : HomeVodItem {
        override val name get() = entity.name
        override val plot get() = entity.plot
        override val backdropUrl get() = entity.backdropUrl
        override val posterUrl get() = entity.posterUrl
    }
}

internal val TrendingHomeItem.vodItem: HomeVodItem
    get() = when (this) {
        is TrendingHomeItem.Movie -> HomeVodItem.Movie(movie)
        is TrendingHomeItem.Series -> HomeVodItem.Series(series)
    }

internal data class HomeVodPreview(
    val item: HomeVodItem,
    val metadata: MetadataCacheEntity?,
    val title: String,
    val plot: String?,
    val searchTitle: String,
    val trailerKey: String?,
    val versions: Int,
    val backdrop: ImageBitmap?,
    val fallbackPoster: ImageBitmap?,
    val logo: ImageBitmap?,
    val cast: List<HomeVodActor>,
)

internal data class HomeVodActor(val name: String, val photo: ImageBitmap?)

internal data class HomeVodDetails(val metadata: MetadataCacheEntity?, val versions: Int)

internal class HomeVodPreviewCache(
    private val context: Context,
    private val vm: HomeViewModel,
    private val lightLogoInk: Int?,
) {
    private data class Entry(val preview: HomeVodPreview, val expiresAt: Long)
    private data class Request(val item: HomeVodItem, val tmdbId: Int?)
    // Coil retains artwork on disk. Keep only a small window of decoded, ready-to-paint previews.
    private val cache = LruCache<Request, Entry>(10)
    private val imageSlots = Semaphore(4)
    private val metadataSlots = Semaphore(1)

    fun ready(item: HomeVodItem, trending: TrendingHomeItem?): HomeVodPreview? =
        cache.get(Request(item, trending?.snapshot?.tmdbId))
            ?.takeIf { it.expiresAt > SystemClock.elapsedRealtime() }?.preview

    suspend fun prepare(item: HomeVodItem, trending: TrendingHomeItem?): HomeVodPreview {
        ready(item, trending)?.let { return it }
        val details = metadataSlots.withPermit {
            ready(item, trending)?.let { return it }
            withTimeoutOrNull(4_000L) { vm.homeVodDetails(item, trending) }
        }
        val metadata = details?.metadata
        val snapshot = trending?.snapshot
        val cleanTitle = TitleNormalizer.normalizeForSearch(item.name).query.ifBlank { item.name }
        val title = metadata?.title?.takeIf(String::isNotBlank)
            ?: snapshot?.localizedTitle?.takeIf(String::isNotBlank) ?: cleanTitle
        val searchTitle = snapshot?.canonicalTitle?.takeIf(String::isNotBlank)
            ?: cleanTitle
        val backdropUrls = listOfNotNull(
            MetadataImages.backdrop(metadata?.backdropPath, size = "w1280"),
            MetadataImages.backdrop(snapshot?.backdropPath, size = "w1280"),
            item.backdropUrl,
        ).distinct()
        val posterUrls = listOfNotNull(
            item.posterUrl,
            MetadataImages.poster(metadata?.posterPath),
            MetadataImages.poster(snapshot?.posterPath),
        ).distinct()
        val logoUrl = MetadataImages.logo(metadata?.logoPath)
        val actors = MetadataCast.parse(metadata?.castJson).take(6)
        val preview = coroutineScope {
            val backdrop = async { backdropUrls.firstNotNullOfOrNull { loadImage(it, 960, 540) } }
            val logo = async {
                val bitmap = loadImage(logoUrl, 800, 200) ?: return@async null
                val ink = lightLogoInk ?: return@async bitmap
                withContext(Dispatchers.Default) { prepareStageTitleArt(bitmap, ink) }
            }
            val cast = actors.map { actor ->
                async { HomeVodActor(actor.name, loadImage(MetadataImages.profile(actor.profilePath), 96, 96)) }
            }
            val wideArt = backdrop.await()
            val fallbackPoster = if (wideArt == null) {
                posterUrls.firstNotNullOfOrNull { loadImage(it, 480, 720) }
            } else null
            HomeVodPreview(
                item = item,
                metadata = metadata,
                title = title,
                plot = metadata?.overview?.takeIf(String::isNotBlank)
                    ?: snapshot?.overview?.takeIf(String::isNotBlank) ?: item.plot,
                searchTitle = searchTitle,
                trailerKey = metadata?.trailerKey?.takeIf(String::isNotBlank)
                    ?: snapshot?.trailerKey?.takeIf(String::isNotBlank),
                versions = details?.versions ?: 1,
                backdrop = wideArt,
                fallbackPoster = fallbackPoster,
                logo = logo.await(),
                cast = cast.map { it.await() },
            )
        }
        val incomplete = metadata == null || (logoUrl != null && preview.logo == null) ||
            (backdropUrls.isNotEmpty() && preview.backdrop == null) ||
            (preview.backdrop == null && posterUrls.isNotEmpty() && preview.fallbackPoster == null) ||
            actors.zip(preview.cast).any { (actor, art) -> actor.profilePath != null && art.photo == null }
        val ttl = if (incomplete) 30_000L else 10 * 60_000L
        cache.put(Request(item, snapshot?.tmdbId), Entry(preview, SystemClock.elapsedRealtime() + ttl))
        return preview
    }

    private suspend fun loadImage(url: String?, width: Int, height: Int): ImageBitmap? {
        if (url.isNullOrBlank()) return null
        return try {
            withTimeoutOrNull(1_500L) {
                imageSlots.withPermit {
                    val request = ImageRequest.Builder(context).data(url).size(width, height)
                        .allowHardware(false).build()
                    (SingletonImageLoader.get(context).execute(request) as? SuccessResult)
                        ?.image?.toBitmap()?.asImageBitmap()
                }
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            null
        }
    }
}

/** Warm the next cards in this row and the first cards in every other VOD row. */
internal fun homeVodPrefetch(rows: List<List<HomeVodItem>>, selected: HomeVodItem?): List<HomeVodItem> {
    val row = selected?.let { item -> rows.firstOrNull { item in it } }
    val index = if (row != null && selected != null) row.indexOf(selected) else -1
    val neighbours = if (row == null) emptyList() else
        (1..2).flatMap { offset -> listOfNotNull(row.getOrNull(index + offset), row.getOrNull(index - offset)) }
    val rowStarts = rows.filter { it !== row }
    return (neighbours + rowStarts.mapNotNull { it.firstOrNull() } + rowStarts.mapNotNull { it.getOrNull(1) })
        .distinct().filter { it != selected }.take(8)
}
