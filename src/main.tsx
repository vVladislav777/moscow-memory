import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/golos-text'
import '@fontsource/ibm-plex-mono/400.css'
import './styles.css'
import './museum.css'
import './edition.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
