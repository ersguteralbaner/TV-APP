package tv.own.owntv.features.home

import org.junit.Assert.assertEquals
import org.junit.Test
import tv.own.owntv.core.database.entity.MovieEntity
import tv.own.owntv.core.database.entity.SeriesEntity
import tv.own.owntv.core.metadata.TitleNormalizer

class HomeVodPreviewTest {
    @Test
    fun wrappedPlaylistTagsAreRemovedFromMovieAndSeriesQueries() {
        assertEquals(
            TitleNormalizer.Normalized("Shang-Chi and the Legend of the Ten Rings", 2021),
            TitleNormalizer.normalize("|EN| Shang-Chi and the Legend of the Ten Rings (2021)"),
        )
        assertEquals(
            "The Lord of the Rings: The Rings of Power",
            TitleNormalizer.normalize("|DE| |4K| The Lord of the Rings: The Rings of Power").query,
        )
        assertEquals("The Batman", TitleNormalizer.normalize("EN| The Batman").query)
        assertEquals("Mission: Impossible", TitleNormalizer.normalize("Mission: Impossible").query)
    }

    @Test
    fun preloadIncludesNeighboursAndNewRowsWithoutWarmingTheSelectedCardTwice() {
        val movies = (1L..8L).map { id ->
            HomeVodItem.Movie(MovieEntity(id = id, sourceId = 1, name = "Movie $id", streamUrl = ""))
        }
        val newMovie = HomeVodItem.Movie(MovieEntity(id = 9, sourceId = 1, name = "New film", streamUrl = ""))
        val newSeries = HomeVodItem.Series(SeriesEntity(id = 9, sourceId = 1, name = "New series"))
        val rows = listOf(movies, listOf(newMovie, movies[3]), listOf(newSeries))

        assertEquals(
            listOf(movies[4], movies[2], movies[5], movies[1], newMovie, newSeries),
            homeVodPrefetch(rows, selected = movies[3]),
        )
        assertEquals(listOf(movies[0], newMovie, newSeries, movies[1], movies[3]), homeVodPrefetch(rows, selected = null))
    }
}
