import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { X } from 'lucide-react'
import { imagePath } from './places'

const PocketCompass = lazy(() => import('./PocketCompass'))

export default function Panel({place,items,close,pick}) {
  const dialog = useRef(null)
  const [credits,showCredits] = useState(false)
  useLayoutEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog className="index-panel" ref={dialog} aria-labelledby="panel-title"
      onCancel={close} onClick={event => {
        if (event.target === dialog.current) close()
      }}>
      <section className="panel-content">
        <HStack as="header" vAlign="center" hAlign="between" gap={3}>
          <h2 id="panel-title">{credits ? 'Credits & sources' : 'Destination index'}</h2>
          <button className="round close" aria-label="Close" onClick={close}><X/></button>
        </HStack>
        <section className="directory">
          <VStack vAlign="center" className="compass-column">
            <Suspense fallback={<p>Loading compass…</p>}><PocketCompass/></Suspense>
          </VStack>
          <ol className={'locations'+(credits?' credits':'')} aria-label={credits ? 'Credits & sources' : 'Places'}>
            {items.map((entry,i) => (
              <li key={entry.id}>
                {credits ?
                  <HStack className="credit-line" vAlign="center" hAlign="between" gap={3}>
                    <VStack gap={0.5} hAlign="start">
                      <a href={entry.photo.source} rel="noreferrer" target="_blank">{entry.name} / {entry.photo.credit}</a>
                      <a className="fact-source" href={entry.source} rel="noreferrer" target="_blank">Fact from {entry.sourceName}</a>
                    </VStack>
                    <a href={entry.photo.url} rel="noreferrer" target="_blank">{entry.photo.license}</a>
                  </HStack> :
                  <button aria-current={entry === place ? 'true' : undefined} onClick={() => pick(i)}>
                    <img alt="" src={imagePath(entry)} width="64" height="40" style={{objectPosition:entry.focus}}/>
                    {entry.name}<small>{entry.country}</small>
                  </button>
                }
              </li>
            ))}
          </ol>
        </section>
        <footer data-credits>
          <button className="text-link" onClick={() => showCredits(value => !value)}>
            {credits ? 'Back to index' : 'Credits & sources'}
          </button>
          {credits ? <small>Wikimedia Commons photographs resized to WebP and cropped for display.</small> :
            <a className="text-link" href="/hairline-compass.html" target="_blank" rel="noreferrer">Open compass</a>}
        </footer>
      </section>
    </dialog>
  )
}
