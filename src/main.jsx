import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Meteors } from './components/ui/meteors'
import { LiquidGlass } from './components/ui/liquid-glass'
import App from './App.jsx'
import AnimatedTestimonialsDemo from './components/AnimatedTestimonialsDemo.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

createRoot(document.getElementById('testimonial-root')).render(<AnimatedTestimonialsDemo />)

createRoot(document.getElementById('booking-meteors')).render(<Meteors number={20} />)

const lens = document.getElementById('page-lens')
const lensBall = lens?.querySelector('.page-lens-handle')
if (lens && lensBall) createRoot(document.getElementById('page-glass-surface')).render(<LiquidGlass className="size-full" radius={999} bevelDepth={9} scale={18} aberration={4} frost={0.4} tint={0.12} />)
let lensX = innerWidth - 110, lensY = innerHeight - 110, lensVx = 34, lensVy = -26, lensDrag = false, lensExpanded = false, lensHover = false, lensFrame, lensLast, lensMoved = false, lensStart, lensTime
const lensPaint = () => { if (lensBall && !lensExpanded) { lensBall.style.left = lensX + 'px'; lensBall.style.top = lensY + 'px' } }
const lensTick = time => { const dt = Math.min((time - lensLast) / 1000, .05); lensLast = time; if (!lensDrag && !lensExpanded && !lensHover) { lensX += lensVx * dt; lensY += lensVy * dt; if (lensX < 0 || lensX > innerWidth - lensBall.offsetWidth) lensVx *= -1; if (lensY < 0 || lensY > innerHeight - lensBall.offsetHeight) lensVy *= -1; lensX = Math.max(0, Math.min(lensX, innerWidth - lensBall.offsetWidth)); lensY = Math.max(0, Math.min(lensY, innerHeight - lensBall.offsetHeight)); lensPaint(); } lensFrame = requestAnimationFrame(lensTick) }
if (lensBall) lensBall.addEventListener('pointerenter', () => { lensHover = true })
if (lensBall) lensBall.addEventListener('pointerleave', () => { lensHover = false })
if (lensBall) lensBall.addEventListener('pointerdown', event => { lensStart = [event.clientX, event.clientY]; lensMoved = false; lensDrag = true; lensBall.setPointerCapture(event.pointerId) })
if (lensBall) lensBall.addEventListener('pointermove', event => { if (!lensDrag) return; const now = performance.now(); const dt = Math.max(8, now - lensTime); lensMoved = lensMoved || Math.hypot(event.clientX - lensStart[0], event.clientY - lensStart[1]) > 6; const nextX = event.clientX - lensBall.offsetWidth / 2; const nextY = event.clientY - lensBall.offsetHeight / 2; lensVx = (nextX - lensX) * 1000 / dt; lensVy = (nextY - lensY) * 1000 / dt; lensX = nextX; lensY = nextY; lensTime = now; lensPaint() })
if (lensBall) lensBall.addEventListener('pointerup', () => {
  lensDrag = false
  if (lensMoved || lensExpanded) return
  lensExpanded = true
  lens.classList.add('is-expanded')
})
addEventListener('keydown', event => { if (lensExpanded && event.key === 'Escape') { lensExpanded = false; lens.classList.remove('is-expanded'); lensPaint() } })
lens.addEventListener('pointerdown', event => { if (lensExpanded && event.target === lens) { lensExpanded = false; lens.classList.remove('is-expanded'); lensPaint() } })
if (lensBall) { lensPaint(); lensLast = performance.now(); lensFrame = requestAnimationFrame(lensTick) }
