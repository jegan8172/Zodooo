import { useEffect, useRef, useState } from 'react'
import './ParallaxTicket.css'

function spring(value, stiffness, damping) {
  return { value, target: value, speed: 0, stiffness, damping }
}

export default function ParallaxTicket({ email }) {
  const stage = useRef(null)
  const motion = useRef(null)
  const [back, setBack] = useState(false)
  useEffect(() => {
    const root = stage.current
    const ticket = root.querySelector('button')
    const x = spring(0, 220, 18), y = spring(0, 220, 18)
    const flip = spring(0, 170, 15), glare = spring(0, 300, 26), lift = spring(1, 300, 18)
    const axes = [x, y, flip, glare, lift]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let hovering = false, nx = 0, ny = 0, clock = 0, frame = 0, previous = 0, visible = false
    const move = event => {
      const rect = root.getBoundingClientRect()
      const normalize = n => Math.max(-1, Math.min(1, n * 2 - 1))
      nx = normalize((event.clientX - rect.left) / rect.width)
      ny = normalize((event.clientY - rect.top) / rect.height)
      hovering = true
    }
    const leave = () => { hovering = false }
    const press = () => { lift.target = .97 }
    const release = () => { lift.target = 1 }
    function draw(now) {
      const dt = Math.min((now - previous) / 1000, 1 / 30) / 4
      previous = now
      for (let i = 0; i < 4; i++) {
        clock += dt
        x.target = hovering ? -ny * 14 : Math.sin(clock * .9) * 4
        y.target = hovering ? nx * 14 : Math.cos(clock * .7) * 7
        glare.target = hovering ? 1 : .25
        for (const s of axes) {
          s.speed += ((s.target - s.value) * s.stiffness - s.speed * s.damping) * dt
          s.value += s.speed * dt
        }
      }
      ticket.style.transform = `rotateX(${x.value}deg) rotateY(${y.value + flip.value}deg) scale(${lift.value})`
      for (const [key,value] of Object.entries({
        '--dx': y.value / 14 * 12 + 'px', '--dy': -x.value / 14 * 12 + 'px',
        '--glare': Math.min(1,Math.max(0,glare.value)),
        '--gx': (hovering ? (nx+1)*50 : 50+y.value/14*30)+'%',
        '--gy': (hovering ? (ny+1)*50 : 30-x.value/14*30)+'%'
      })) ticket.style.setProperty(key,value)
      frame = requestAnimationFrame(draw)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (reduced.matches) {
        ticket.style.transform = `rotateY(${flip.target}deg)`
        for (const key of ['--dx','--dy','--glare']) ticket.style.removeProperty(key)
        flip.value = flip.target
        flip.speed = 0
      } else if (visible && !document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }
    motion.current = value => { flip.target = value ? 180 : 0; lift.speed += 1.5; if (reduced.matches) sync() }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(root)
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    root.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      motion.current = null
    }
  }, [])
  function turn() { motion.current?.(!back); setBack(!back) }
  return <div className="demo-ticket-stage" ref={stage}>
    <button type="button" className="demo-ticket" onClick={turn} aria-pressed={back}
      aria-label={back ? 'Zodooo demo details. Remote from Chennai for UAE businesses. '+email+'. Flip back' : 'Zodooo product demo. Flip for details'}>
      <span className="ticket-face ticket-front" aria-hidden="true"><span className="ticket-art" />
        <span className="ticket-ink"><small>Zodooo</small><strong>Product<br/>demo</strong><span>Flip for details ↗</span></span>
        <span className="ticket-glare" /></span>
      <span className="ticket-face ticket-reverse" aria-hidden="true"><small>Zodooo</small><strong>Remote<br/>product demo</strong>
        <span>Chennai, India<br/>For businesses across the UAE</span><span>{email}</span><small>Flip back ↶</small></span>
    </button>
  </div>
}
