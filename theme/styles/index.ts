import '@fontsource/jost/latin-400.css'
import '@fontsource/jost/latin-600.css'
import '@fontsource/jost/latin-700.css'
import '@fontsource/archivo/latin-400.css'
import '@fontsource/archivo/latin-600.css'
import '@fontsource/archivo/latin-700.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'

import './vars.css'
import './base.scss'
import './grid-crt.scss'
import './markdown.scss'

// Pre-sync Valaxy's VueUse color-scheme key BEFORE createSSRApp() / useValaxyApp() mounts,
// preventing OS dark-mode from overriding our Archival Daylight default on a fresh visit.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const savedLt = window.localStorage.getItem('lt-color-mode')
  const effective = savedLt === 'dark' ? 'dark' : 'light'
  window.localStorage.setItem('vueuse-color-scheme', effective)
  document.documentElement.classList.toggle('dark', effective === 'dark')
}
