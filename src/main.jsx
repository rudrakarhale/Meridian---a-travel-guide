import { createRoot } from 'react-dom/client'
import { Theme } from '@astryxdesign/core/theme'
import { themes, defaultThemeSlug } from './astryx-themes'
import Atlas from './Atlas'

createRoot(document.getElementById('root')).render(
  <Theme theme={themes[defaultThemeSlug]}>
    <Atlas />
  </Theme>
)
