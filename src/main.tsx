import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/500.css'
import '@fontsource-variable/jetbrains-mono'
import './styles/global.css'
import './styles/hero.css'
import './styles/projects.css'
import './styles/overlays.css'
import './styles/profile.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
