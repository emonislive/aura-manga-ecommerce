// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// ---- Apply saved theme before React mounts to avoid flash of wrong theme ----
try {
  const saved = localStorage.getItem('aura_theme') || 'dark'
  const root = document.documentElement
  if (saved === 'dark') {
    root.classList.add('dark')
    root.setAttribute('data-theme', 'dark')
  } else {
    root.classList.remove('dark')
    root.setAttribute('data-theme', 'light')
  }
} catch { /* ignore */ }
// -------------------------------------------------------------------------

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
