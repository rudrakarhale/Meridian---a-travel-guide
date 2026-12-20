import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { places, coordinates, imagePath } from './src/places.js'

// The same unmodified Hairline kernel and figure also run in the standalone
// demonstration. Export their original mounting API for the React index.
const pocketCompass = {
  name: 'pocket-compass',
  resolveId(id) {
    return id === 'virtual:pocket-compass' ? '\0'+id : undefined
  },
  load(id) {
    if (id !== '\0virtual:pocket-compass') return
    const html = readFileSync('public/hairline-compass.html', 'utf8')
    const script = name => html.split('id="hl-'+name+'">')[1].split('</script>')[0]
    return script('kernel') + '\nlet figure; function hairline(f) { figure = f }\n' +
      script('figure') + '\nexport { HL, figure }'
  },
}

// Keep the complete collection readable when scripting is turned off.
const fallback = {
  name: 'static-atlas',
  transformIndexHtml() {
    const entries = places.map((p,i) => `
      <article>
        <img src="${imagePath(p,1600)}" loading="${i ? 'lazy' : 'eager'}" alt="${p.alt}" width="${p.photo.width}" height="${p.photo.height}" />
        <h2>${p.name}</h2>
        <p>${p.country} / ${coordinates(p)}</p>
        <p>${p.fact} <a href="${p.source}">${p.sourceName}</a></p>
        <small>Photo by <a href="${p.photo.source}">${p.photo.credit}</a> (<a href="${p.photo.url}">${p.photo.license}</a>, resized)</small>
      </article>`).join('')
    return [{tag:'noscript',children:'<h1>Meridian</h1>'+entries,injectTo:'body'}]
  },
}
export default defineConfig({ plugins:[react(),pocketCompass,fallback] })
