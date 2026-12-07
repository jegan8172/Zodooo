import Rocket from './components/Rocket'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { setupScrolling } from './scrolling'

const disposeScrolling = setupScrolling()
if (import.meta.hot) import.meta.hot.dispose(disposeScrolling)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App /><Rocket />
  </StrictMode>,
)
