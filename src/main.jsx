import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/index.css'
import './app/glassmorphism.css'; // Experimental Theme
import './app/i18n';
import App from './app/App.jsx'

import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
