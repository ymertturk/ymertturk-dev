import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '../index.css'
import './wa.css'
import { WaApp } from './WaApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WaApp />
  </StrictMode>,
)
