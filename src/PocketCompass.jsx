import { useEffect, useRef } from 'react'
import { HL, figure } from 'virtual:pocket-compass'

export default function PocketCompass() {
  const stage = useRef(null)
  const read = useRef(null)
  useEffect(() => {
    const host = stage.current
    HL.inject(document)
    const svg = HL.mk('svg', {viewBox:'0 0 400 320','aria-hidden':'true'},host)
    const dial = figure.mount({stage:host,svg,read:read.current},figure.range[1])
    return () => dial.destroy()
  }, [])
  return (
    <figure className="instrument">
      <section data-hairline="compass" role="img" ref={stage} aria-label={figure.means}/>
      <figcaption>Pocket compass <output aria-live="off" ref={read}>rest</output></figcaption>
    </figure>
  )
}
