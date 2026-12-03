package tv.own.owntv

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import kotlin.math.roundToInt

private data class GlowFrame(val time: Float, val x: Float, val y: Float, val angle: Float) {
    fun interpolate(next: GlowFrame, progress: Float): GlowFrame {
        val fraction = (progress - time) / (next.time - time)
        return GlowFrame(
            progress,
            x + (next.x - x) * fraction,
            y + (next.y - y) * fraction,
            angle + (next.angle - angle) * fraction,
        )
    }
}

@Composable
internal fun IllyrianLaunchOverlay(animate: Boolean) {
    val resources = LocalContext.current.resources
    val logo = ImageBitmap.imageResource(R.drawable.illyrian_start_logo)
    val glow = if (animate) ImageBitmap.imageResource(R.drawable.illyrian_start_glow) else null
    val frames = remember(resources) {
        resources.openRawResource(R.raw.illyrian_start_motion).bufferedReader().useLines { lines ->
            lines.map { line ->
                val (time, x, y, angle) = line.split(' ').map(String::toFloat)
                GlowFrame(time, x, y, angle)
            }.toList()
        }
    }
    val progress = if (animate) {
        rememberInfiniteTransition().animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(tween(durationMillis = 2200, easing = LinearEasing)),
        )
    } else null

    Canvas(Modifier.fillMaxSize()) {
        drawRect(Color.Black)
        val edge = (size.minDimension * 0.54f).roundToInt()
        if (edge <= 0) return@Canvas
        val left = ((size.width - edge) / 2f).roundToInt()
        val top = ((size.height - edge) / 2f).roundToInt()
        drawImage(
            logo,
            dstOffset = IntOffset(left, top),
            dstSize = IntSize(edge, edge),
            filterQuality = FilterQuality.High,
        )
        if (glow != null && progress != null) {
            val current = progress.value
            val index = (frames.indexOfFirst { it.time > current } - 1).let {
                if (it < 0) frames.lastIndex - 1 else it
            }
            val frame = frames[index].interpolate(frames[index + 1], current)
            val center = Offset(left + edge * (0.5f + frame.x), top + edge * (0.5f + frame.y))
            val width = (edge * 0.32f).roundToInt().coerceAtLeast(1)
            val height = (edge * 0.08f).roundToInt().coerceAtLeast(1)
            clipRect(left.toFloat(), top.toFloat(), (left + edge).toFloat(), (top + edge).toFloat()) {
                rotate(frame.angle, pivot = center) {
                    drawImage(
                        glow,
                        dstOffset = IntOffset((center.x - width / 2f).roundToInt(), (center.y - height / 2f).roundToInt()),
                        dstSize = IntSize(width, height),
                        filterQuality = FilterQuality.High,
                    )
                }
            }
        }
    }
}
