import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { StudioShell } from '../studio/react'
import './app.css'
import './routes'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StudioShell app="calendar">
      <App />
    </StudioShell>
  </StrictMode>,
)
