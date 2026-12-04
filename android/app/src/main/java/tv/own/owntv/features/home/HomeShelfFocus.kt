package tv.own.owntv.features.home

import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import kotlin.math.abs

internal val LocalHomeShelfNavigation = compositionLocalOf<HomeShelfNavigation?> { null }

internal class HomeShelfNavigation {
    val shelves = mutableSetOf<HomeShelfFocus>()
    var anchorX: Float? = null
    var focusedShelf: HomeShelfFocus? = null
}

@Composable
internal fun rememberHomeShelfFocus(): HomeShelfFocus {
    val navigation = LocalHomeShelfNavigation.current
    val state = rememberLazyListState()
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val shelf = remember(navigation, state, rtl) { HomeShelfFocus(navigation, state, rtl) }
    DisposableEffect(shelf) {
        navigation?.shelves?.add(shelf)
        onDispose {
            navigation?.let { home ->
                home.shelves.remove(shelf)
                if (home.focusedShelf === shelf) home.focusedShelf = null
            }
        }
    }
    return shelf
}

internal class HomeShelfFocus(
    private val navigation: HomeShelfNavigation?,
    val state: LazyListState,
    private val rtl: Boolean,
) {
    private var coordinates: LayoutCoordinates? = null
    private var focusedIndex: Int? = null
    private val requesters = mutableMapOf<Int, FocusRequester>()

    private fun position() = coordinates?.takeIf { it.isAttached }?.positionInRoot()

    private fun centerX(offset: Int, size: Int): Float? {
        val placed = coordinates?.takeIf { it.isAttached } ?: return null
        // LazyRow item offsets are relative to the start of its padded content.
        val center = offset + size / 2f - state.layoutInfo.viewportStartOffset
        return placed.positionInRoot().x + if (rtl) placed.size.width - center else center
    }

    private fun focusClosest(x: Float): Boolean {
        val layout = state.layoutInfo
        val target = layout.visibleItemsInfo.asSequence()
            .filter { it.index in requesters && it.offset < layout.viewportEndOffset &&
                it.offset + it.size > layout.viewportStartOffset }
            .minByOrNull { abs((centerX(it.offset, it.size) ?: x) - x) }
            ?: return false
        return requesters[target.index]?.requestFocus() == true
    }

    val modifier: Modifier = Modifier
        .onGloballyPositioned { coordinates = it }
        .onPreviewKeyEvent { event ->
            val home = navigation ?: return@onPreviewKeyEvent false
            if (event.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
            val down = when (event.key) {
                Key.DirectionDown -> true
                Key.DirectionUp -> false
                else -> return@onPreviewKeyEvent false
            }
            // Keep the starting column through short or offset shelves until the next horizontal move.
            val x = home.anchorX ?: focusedCenterX() ?: return@onPreviewKeyEvent false
            home.anchorX = x
            val y = position()?.y ?: return@onPreviewKeyEvent false
            val next = home.shelves.asSequence()
                .filter { it !== this }
                .mapNotNull { shelf -> shelf.position()?.y?.let { shelf to (it - y) } }
                .filter { (_, difference) -> if (down) difference > 0 else difference < 0 }
                .minByOrNull { (_, difference) -> abs(difference) }
            next?.first?.focusClosest(x) == true
        }
        .focusProperties {
            onEnter = {
                // A lazy shelf may only be composed by Compose's own vertical focus search.
                if (requestedFocusDirection == FocusDirection.Up || requestedFocusDirection == FocusDirection.Down) {
                    navigation?.anchorX?.let { focusClosest(it) }
                }
            }
        }
        .onFocusChanged { focus ->
            navigation?.let { home ->
                if (focus.hasFocus) home.focusedShelf = this
                else if (home.focusedShelf === this) home.focusedShelf = null
            }
        }
        .focusGroup()

    private fun focusedCenterX(): Float? {
        val item = state.layoutInfo.visibleItemsInfo.firstOrNull { it.index == focusedIndex } ?: return null
        return centerX(item.offset, item.size)
    }

    @Composable
    fun card(index: Int): Modifier {
        val requester = remember { FocusRequester() }
        DisposableEffect(index, requester) {
            requesters[index] = requester
            onDispose { requesters.remove(index, requester) }
        }
        return Modifier.focusRequester(requester).onFocusChanged { focus ->
            if (focus.isFocused) focusedIndex = index
            else if (focusedIndex == index) focusedIndex = null
        }
    }
}
