import { useEffect, useRef } from 'react'

// Each point in the ribbon follows the point in front of it. The dial itself
// stays centred on the native hit point, even during fast changes of direction.
export default function CompassCursor({paused}) {
  const surface = useRef(null)
  const tip = useRef(null)
  const wake = useRef(null)
  useEffect(() => {
    if (paused) return
    const media = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
    const root = document.documentElement
    const points = Array.from({length:18}, () => ({x:0,y:0}))
    let frame = 0, lastTime = 0, active = false, heading = 30, target = 30
    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      active = false
      delete root.dataset.tracing
    }

    function trace(time) {
      const dt = Math.min(32,Math.max(4,time-lastTime))
      lastTime = time
      const blend = 1-Math.exp(-dt/15)
      let length = 0
      const left = [], right = []
      for (let i = 1; i < points.length; i++) {
        const p = points[i], prev = points[i-1]
        const dx = prev.x-p.x, dy = prev.y-p.y
        p.x += dx*blend
        p.y += dy*blend
        const gap = Math.hypot(dx,dy)
        length += gap*(1-blend)
        if (gap < .01) continue
        const radius = Math.min(5,gap*.16) * (1-i/points.length)**1.4
        const nx = dy/gap*radius, ny = -dx/gap*radius
        left.push((p.x+nx)+','+(p.y+ny))
        right.unshift((p.x-nx)+','+(p.y-ny))
      }
      wake.current.setAttribute('points',length > 1 ? left.concat(right).join(' ') : '')
      const turn = ((target-heading)%360 + 540)%360-180
      heading += turn*(1-Math.exp(-dt/58))
      tip.current.setAttribute('transform','rotate('+heading+')')
      frame = length > .1 || Math.abs(turn) > .2 ? requestAnimationFrame(trace) : 0
    }

    function move(event) {
      if (!media.matches || event.pointerType !== 'mouse') return clear()
      const x = event.clientX, y = event.clientY
      const dx = x-points[0].x, dy = y-points[0].y
      if (!active || Math.hypot(dx,dy)>260) {
        for (const p of points) { p.x=x; p.y=y }
        active = true
        root.dataset.tracing = ''
      } else if (Math.hypot(dx,dy) > 1.5) {
        target = Math.atan2(dx,-dy)*180/Math.PI
      }
      points[0].x = x
      points[0].y = y
      surface.current.setAttribute('transform','translate('+x+' '+y+')')
      surface.current.classList.toggle('over', Boolean(event.target.closest('button,a,summary')))
      if (!frame) frame = requestAnimationFrame(trace)
    }
    window.addEventListener('pointermove',move,{passive:true})
    window.addEventListener('blur',clear)
    root.addEventListener('pointerleave',clear)
    media.addEventListener('change',clear)
    return () => {
      clear()
      window.removeEventListener('pointermove',move)
      window.removeEventListener('blur',clear)
      root.removeEventListener('pointerleave',clear)
      media.removeEventListener('change',clear)
    }
  },[paused])
  return (
    <svg aria-hidden="true" className="compass-cursor">
      <polygon className="wake" ref={wake}/>
      <g ref={surface}>
        <circle className="rim" r="15.5"/>
        <path d="M0-15v3M0 12v3M-15 0h3M12 0h3" />
        <g ref={tip}>
          <path className="south" d="M0 11.5 -3.5 0 0 -11.5 3.5 0Z"/>
          <path className="north" d="M0 -11.5 3.5 0h-7Z"/>
          <circle className="pin" r="1.75"/>
        </g>
      </g>
    </svg>
  )
}
