import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HStack } from '@astryxdesign/core/Layout'
import { ArrowLeft, ArrowRight, Grid2X2, MapPin, Maximize, Minimize } from 'lucide-react'
import Panel from './Panel'
import CompassCursor from './CompassCursor'
import useCarouselWheel from './useCarouselWheel'
import { categories, coordinates, imagePath, places } from './places'

const wrap = (number, count) => ((number % count) + count) % count
const number = n => String(n).padStart(2, '0')

function Header({category, filter, home, openIndex}) {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const update = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  async function toggleFull() {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  return (
    <header className="masthead">
      <nav className="container" aria-label="Atlas">
        <button className="brand" onClick={home} aria-label="Meridian home">
          <img src="/meridian.svg" alt="" width="36" height="36" />
          Meridian
        </button>
        <HStack className="filters" vAlign="center">
          {categories.map(label => (
            <button key={label} aria-pressed={label === category} onClick={() => filter(label)}>{label}</button>
          ))}
        </HStack>
        <HStack className="tools" vAlign="center">
          <button className="index-link" onClick={openIndex} aria-haspopup="dialog"><Grid2X2/>Index</button>
          {document.fullscreenEnabled && (
            <button className="fullscreen" aria-label={full ? 'Exit full screen' : 'Enter full screen'} onClick={toggleFull}>
              {full ? <Minimize/> : <Maximize/>}
            </button>
          )}
        </HStack>
      </nav>
    </header>
  )
}

function Photo({place, priority, previous, frosted = false}) {
  const incoming = useRef(null)
  const outgoing = useRef(null)

  // Keep the last photograph visible until the next file is decoded. Reveal
  // under the same scrim so labels and controls never participate in the wipe.
  useLayoutEffect(() => {
    const cover = outgoing.current
    if (!previous || !cover) return
    let disposed = false
    incoming.current.decode().catch(() => {}).then(() => {
      if (!disposed) cover.classList.add('peel')
    })
    return () => { disposed = true }
  }, [previous])
  const {width,height} = place.photo
  const srcSet = frosted ? undefined : [960,1600,width].map(size => imagePath(place,size)+' '+size+'w').join(', ')
  return (
    <figure className={frosted ? 'frost' : 'landscape'} data-slot={place.id} data-alt={place.alt} aria-hidden={frosted}>
      <img ref={incoming} key={place.id} alt={frosted ? '' : place.alt} width={width} height={height} style={{objectPosition:place.focus}}
        src={imagePath(place,frosted ? 960 : 1600)} srcSet={srcSet} sizes={frosted ? undefined : '(orientation: portrait) 160vh, 100vw'}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}
        onError={e => {
          const image = e.currentTarget
          if (image.srcset) {
            image.removeAttribute('srcset')
            image.src = imagePath(place)
          }
        }}/>
      {previous && <img ref={outgoing} key={previous.src} className="outgoing" alt="" aria-hidden="true"
        width={width} height={height} style={{objectPosition:previous.focus}} src={previous.src}
        onAnimationEnd={e => { e.currentTarget.hidden = true }}/>}
    </figure>
  )
}

function Location({place}) {
  return (
    <a className="location" href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=11/${place.lat}/${place.lon}`}
      target="_blank" rel="noreferrer" title={'Locate '+place.name+' on OpenStreetMap'}>
      <MapPin/>{place.country}
      <small>{coordinates(place)}</small>
    </a>
  )
}

function Story({place, first, previous}) {
  const Title = first ? 'h1' : 'h2'
  return (
    <section className="story" aria-label={place.name}>
      <Photo place={place} priority={first} previous={previous}/>
      <article className="container feature">
        <Location place={place}/>
        <Title className={place.name.length > 9 ? 'long-name' : undefined}>{place.name}</Title>
        <p className="fact">{place.fact}</p>
      </article>
    </section>
  )
}

// Draw only the front arc. One step around the vertical axis moves the
// chosen photograph to the centre without mirroring the back of the strip.
function Cylinder({items, current, select, large = false, active = true}) {
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const [dragShift, setDragShift] = useState(0)
  const count = items.length
  const wheelShift = useCarouselWheel({
    active, large, count, drag,
    onTurn: step => select(wrap(current + step, count)),
  })
  const shift = wheelShift ?? dragShift

  function start(event) {
    if (event.button !== 0 || !event.isPrimary) return
    suppressClick.current = false
    drag.current = {x:event.clientX, pitch:event.currentTarget.querySelector('button').offsetWidth * 1.2}
  }
  function move(event) {
    if (!drag.current || !event.isPrimary) return
    const delta = event.clientX - drag.current.x
    if (Math.abs(delta) < 6 && !suppressClick.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    suppressClick.current = true
    setDragShift(Math.max(-2,Math.min(2,delta/drag.current.pitch)))
  }
  function finish(event) {
    if (!drag.current) return
    drag.current = null
    if (event.type === 'pointerup' && Math.abs(dragShift) > .25) {
      select(wrap(current - Math.sign(dragShift)*Math.max(1,Math.round(Math.abs(dragShift))),count))
    }
    setDragShift(0)
  }
  return (
    <ol aria-label="Destination carousel" className={'cylinder'+(large?' large':'')+(wheelShift !== null || dragShift ? ' dragging' : '')}
      onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
      onLostPointerCapture={finish} onPointerLeave={() => {if (!suppressClick.current) drag.current = null}}>
      {items.map((place,i) => {
        const offset = wrap(i-current+Math.floor(count/2),count)-Math.floor(count/2)
        const pos = wrap(offset + shift + count/2,count) - count/2
        const distance = Math.abs(pos)
        const angle = pos * (large ? 23 : 14)
        const near = Math.min(1, distance)
        const edge = Math.min(large ? 2.5 : 3.5, count/2)
        const hidden = distance >= edge
        const fade = Math.max(0, Math.min(1, (edge - distance)*2))
        const style = {
          '--angle': angle+'deg', '--dip': (pos*pos*(large ? 1.3 : 2.3))+'%', '--turn': (large ? 0 : pos*3.5)+'deg',
          '--scale': 1 - near*.14, '--alpha': fade * (1 - distance*.125),
          '--pan': Math.sign(pos)*near*4+'%', '--zoom': 1 + near*.1,
          zIndex: Math.round((count-distance)*100),
        }
        return (
          <li key={place.id} style={style} data-step={Math.abs(offset)} aria-hidden={hidden}>
            <button aria-label={i === current ? (large ? 'View photo of ' : 'Browse cards from ')+place.name : place.name} aria-current={i === current ? 'true' : undefined}
              tabIndex={i === current ? 0 : -1} onClick={event => {
                if (!suppressClick.current || event.detail === 0) select(i)
              }}>
              <img draggable="false" loading="lazy" alt={large && i === current ? place.alt : ''} width="320" height="240" src={imagePath(place,large && !hidden ? 960 : 320)} style={{objectPosition:place.focus}}/>
            </button>
            {large && i === current && <p className="fact">{place.fact}</p>}
          </li>
        )
      })}
    </ol>
  )
}

function Dock({items,current,select,deck}) {
  return (
    <footer className={deck ? "dock container in-deck" : "dock container"}>
      <output className="counter" aria-label="Destination number">
        {number(current+1)}
        <i aria-hidden="true" style={{'--progress': (current+1)/items.length}}/>
        <small>{number(items.length)}</small>
      </output>
      {!deck && <Cylinder items={items} current={current} select={select}/>}
      <HStack gap={3} className="arrows">
        <button className="round" aria-label="Previous destination" onClick={() => select(wrap(current-1,items.length))}><ArrowLeft/></button>
        <button className="round" aria-label="Next destination" onClick={() => select(wrap(current+1,items.length))}><ArrowRight/></button>
      </HStack>
    </footer>
  )
}

function CardScene({items,index,select,previous,active}) {
  const place = items[index]
  return (
    <section className="cards" inert={!active} aria-label={place.name}>
      <Photo place={place} priority={active} previous={previous} frosted/>
      <Cylinder items={items} current={index} select={select} large active={active}/>
      <article>
        <h2 key={place.id}>{place.name}</h2>
        <Location place={place}/>
        <button className="view-photo" onClick={() => select(index)}>View photo</button>
      </article>
    </section>
  )
}

export default function Atlas() {
  const [category,setCategory] = useState('All')
  const [current,setCurrent] = useState(0)
  const [override,setOverride] = useState(null)
  const [indexOpen,setIndexOpen] = useState(false)
  const chapters = useRef(null)
  const previousCategory = useRef(category)
  const items = category === 'All' ? places : places.filter(p => p.category === category)
  const place = items[current]
  const isDeck = i => override?.at === i ? override.deck : i % 2 === 1
  const deck = isDeck(current)

  // The page has one native snap position per place. Vertical scrolling
  // alternates spreads. Horizontal browsing retains the view the reader chose.
  useLayoutEffect(() => {
    const root = chapters.current
    // Scroll anchoring can otherwise follow an old first item into its new
    // position in the unfiltered list when the matching DOM nodes are reused.
    if (previousCategory.current !== category) {
      root.firstElementChild.scrollIntoView({behavior:'instant',block:'start'})
      previousCategory.current = category
    }
    const readPosition = () => {
      const height = root.firstElementChild.getBoundingClientRect().height
      const i = Math.max(0, Math.min(items.length-1, Math.round(window.scrollY / height)))
      setCurrent(i)
      setOverride(prev => prev && prev.at !== i ? null : prev)
    }
    readPosition()
    window.addEventListener('scroll', readPosition, {passive:true})
    window.addEventListener('resize', readPosition)
    return () => {
      window.removeEventListener('scroll', readPosition)
      window.removeEventListener('resize', readPosition)
    }
  },[category,items.length])

  function go(index, asDeck = false) {
    const image = chapters.current.children[current].querySelector('[data-slot] img')
    const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches
    const previous = motion && asDeck === deck && current !== index && image?.naturalWidth ?
      {id:place.id,src:image.currentSrc, focus:place.focus} : null
    setOverride({at:index,deck:asDeck,previous})
    setCurrent(index)
    chapters.current.children[index].scrollIntoView({behavior:'instant',block:'start'})
  }
  function select(index) {
    go(index, index === current ? !deck : deck)
  }
  function filter(label) {
    setCategory(label)
    go(0)
  }
  useEffect(() => {
    function key(event) {
      if (indexOpen || event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        select(wrap(current+(event.key === 'ArrowRight' ? 1 : -1),items.length))
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const chapter = chapters.current.children[current+(event.key === 'ArrowDown' ? 1 : -1)]
        chapter?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
      }
    }
    window.addEventListener('keydown',key)
    return () => window.removeEventListener('keydown',key)
  })

  return (
    <>
      <CompassCursor paused={indexOpen}/>
      <Header category={category} filter={filter} home={() => filter('All')} openIndex={() => setIndexOpen(true)}/>
      <section key={category} aria-label="Destinations" ref={chapters} className="chapters">
        {items.map((entry,i) => (
          <section className="chapter" key={current === i && deck ? "active-deck" : entry.id} aria-label={entry.name} aria-hidden={current !== i} inert={current !== i}>
            {isDeck(i)
              ? <CardScene items={items} index={i} active={current === i} select={select} previous={override?.at === i ? override.previous : null}/>
              : <Story place={entry} first={i === 0} previous={override?.at === i && override.previous?.id !== entry.id ? override.previous : null}/>}
          </section>
        ))}
      </section>
      <Dock items={items} current={current} select={select} deck={deck}/>
      <p className="visually-hidden" aria-live="polite">{place.name}, {place.country}, {current+1} of {items.length}. {place.fact}</p>
      {indexOpen && <Panel place={place} items={items} close={() => setIndexOpen(false)}
        pick={index => { setIndexOpen(false); go(index) }}/>}
    </>
  )
}
