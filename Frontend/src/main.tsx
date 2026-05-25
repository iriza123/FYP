import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// ── Inject full-screen background image with semi-transparent filter ──
const bg = document.createElement('div')
bg.id = 'global-bg'
bg.style.cssText = `
  position: fixed;
  inset: 0;
  z-index: -1;
  background-image: url('/laboratory.png'), url('/lab.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  filter: brightness(0.50) saturate(0.75) opacity(0.85);
`
document.body.insertBefore(bg, document.body.firstChild)

// ── Inject fixed footer on every page ──
const footer = document.createElement('div')
footer.id = 'portal-footer'
footer.textContent = '© 2026 LABLINK · LABORATORY RESULTS SYSTEM · ALL RIGHTS RESERVED'
document.body.appendChild(footer)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
