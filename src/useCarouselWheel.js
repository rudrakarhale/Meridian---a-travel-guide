import { useEffect, useEffectEvent, useState } from 'react'

// Positions are in tiles, time in milliseconds. Sample the same trajectory
// at any display refresh rate, including between frames when input arrives.
const follow = 36
const release = 52
function positionAt({start, target, momentum, snap, time}, now) {
  const elapsed = Math.max(0, now - time)
  const lag = (target - start) * Math.exp(-Math.min(elapsed, release) / follow)
  if (elapsed <= release) return target - lag

  // Predict the end of a short coast, then brake directly into the closest
  // tile. Limit the added travel to less than one tile even on a hard flick.
  const speed = lag / follow
  const travel = Math.max(-.85, Math.min(.85, speed * 100 * momentum))
  const centre = Math.round(target + travel)
  const settling = elapsed - release
  if (settling >= 10 * snap) return centre

  // Critically damped return. Keep the release velocity unless it would
  // carry the strip through the chosen centre and back again.
  const gap = target - lag - centre
  const slope = speed + gap / snap
  return centre + (gap + (slope * gap > 0 ? slope : 0) * settling) * Math.exp(-settling / snap)
}

export default function useCarouselWheel({active, large, count, drag, onTurn}) {
  const [shift, setShift] = useState(null)
  const turn = useEffectEvent(onTurn)

  useEffect(() => {
    if (!active) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let motion = null
    let centre = 0
    let frame

    function stop() {
      if (!motion) return
      cancelAnimationFrame(frame)
      motion = null
      centre = 0
      setShift(null)
    }

    function draw(now) {
      const position = reduced.matches ? Math.round(motion.target) : positionAt(motion, now)
      const next = Math.round(position)
      const step = (next - centre) % count
      if (step) turn(step)
      centre = next
      const end = reduced.matches ? release : release + 10 * motion.snap
      if (now - motion.time >= end) return stop()
      if (!reduced.matches) setShift(centre - position)
      frame = requestAnimationFrame(draw)
    }

    function scroll(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || drag.current) return
      const sideways = event.shiftKey && !event.deltaX
      const x = sideways ? event.deltaY : event.deltaX
      if (!x || (!sideways && Math.abs(x) <= Math.abs(event.deltaY))) {
        if (motion && Math.abs(event.deltaY) > 4) stop()
        return
      }
      if (document.querySelector('dialog[open]')) return
      event.preventDefault()
      const pitch = large ? Math.max(200, Math.min(innerWidth * .24, 320)) : 180
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? pitch : 1
      const delta = Math.max(-2, Math.min(2, x * unit / pitch))
      const time = performance.now()
      const ongoing = motion && time - motion.time < release
      const start = motion && !reduced.matches ? positionAt(motion, time) : centre
      const target = (ongoing ? motion.target : start) + delta
      // A diminishing stream of OS momentum events already supplies the
      // glide. Only add carry for a swift, continuous swipe ending abruptly.
      const tilesPerSecond = ongoing && delta * motion.delta > 0 ? Math.abs(delta) * 1000 / Math.max(8, time - motion.time) : 0
      const momentum = Math.min(1, Math.max(0, (tilesPerSecond - 1.5) / 7))
      if (!motion) frame = requestAnimationFrame(draw)
      motion = {start, target, delta, momentum, snap:46 + 18 * momentum, time}
    }

    window.addEventListener('wheel', scroll, {passive:false})
    window.addEventListener('pointerdown', stop, true)
    window.addEventListener('keydown', stop, true)
    window.addEventListener('blur', stop)
    reduced.addEventListener('change', stop)
    return () => {
      stop()
      window.removeEventListener('wheel', scroll)
      window.removeEventListener('pointerdown', stop, true)
      window.removeEventListener('keydown', stop, true)
      window.removeEventListener('blur', stop)
      reduced.removeEventListener('change', stop)
    }
  }, [active, count, drag, large])

  return shift
}
