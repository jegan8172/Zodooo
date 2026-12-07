import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import PullCord from './components/PullCord.jsx'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, GitBranch, ShieldCheck, ClipboardCheck } from 'lucide-react'
import Navbar from './components/navbar.jsx'
import copy from './landing-copy.json'
import LandingContent from './LandingContent.jsx'
import './hero.css'
import './flight.css'
import './showcase.css'
import Rocket from './components/Rocket'

gsap.registerPlugin(ScrollTrigger)

const compactQuery = window.matchMedia('(max-width: 700px)')
function subscribeCompact(listener) {
  compactQuery.addEventListener('change', listener)
  return () => compactQuery.removeEventListener('change', listener)
}
const getCompact = () => compactQuery.matches

import { purchaseStages, requestId } from './purchase-demo'

const workflows = [
  { stage: purchaseStages[2], side: 'left', icon: GitBranch },
  { stage: purchaseStages[0], side: 'front', icon: ClipboardCheck },
  { stage: purchaseStages[4], side: 'right', icon: ShieldCheck },
]

function Device({ workflow: { stage, side, icon: Icon } }) {
  return <div className={'workflow-phone phone-' + side}>
    <div className="device-panel">
    {side === 'front' && <div className="laptop-cover" aria-hidden="true" />}
    <div className="device-screen">
      <div className="device-status"><b>9:41</b><i /><span>▰</span></div>
      <div className="device-brand"><img src="/favicon.svg" width="30" height="24" alt="Zodooo" /></div>
      <div className="device-visual" aria-hidden="true">
        <Icon strokeWidth={1.6} />
        <div className="workflow-chart">{[28,45,38,66,52,74,64,88,79,96].map((height,index) =>
          <i key={index} style={{height: height + '%'}} />)}</div>
      </div>
      <h2>{stage.title}</h2>
      <ul><li>Demo · {requestId}</li><li>{stage.status}</li></ul>
      <div className="device-home" />
    </div>
    </div>
    {side === "front" && <div className="laptop-deck" aria-hidden="true"><i /><b /></div>}
  </div>
}

export default function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') ? localStorage.getItem('theme') === 'dark' : true)
  const compact = useSyncExternalStore(subscribeCompact, getCompact)
  const hero = useRef(null)
  const showcase = useRef({ progress: 0, portalPass: 0, eyeX: .8, wordWidth: 0 })
  const charm = useRef(null)
  const transitioning = useRef(false)
  useLayoutEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const devices = hero.current.querySelector('.hero-devices')
      const journey = devices.closest('.device-journey')
      const stage = devices.closest('.device-stage')
      const words = stage.querySelector('.portal-wordmark')
      const preview = stage.querySelector('.portal-preview')
      const zoom = { progress: 0 }
      const portalDevice = devices.parentElement
      const laptop = devices.querySelector('.phone-front')
      // The last O is centered at pixel 209 of the 239px brand artwork.
      const eye = 209 / 239
      let width, height, logoWidth, maxScale
      function measurePortal() {
        width = stage.clientWidth
        height = stage.clientHeight
        logoWidth = parseFloat(getComputedStyle(words).width)
        showcase.current.eyeX = .5 + (eye - .5) * logoWidth / width
        showcase.current.wordWidth = logoWidth
        maxScale = Math.hypot(width, height) / (logoWidth * .048)
      }
      function drawPortal() {
        const t = zoom.progress
        const scale = maxScale ** t
        const pan = 1 - (1 - t) ** 4
        const offset = (eye - .5) * logoWidth
        const x = width / 2 + offset * (1 - pan)
        const radius = logoWidth * .043 * scale
        // Keep the folded chassis centered in the aperture until it reaches full size.
        const hinge = laptop.offsetTop + laptop.offsetHeight
        const initialScale = logoWidth * .07 / laptop.offsetWidth
        const deviceScale = Math.min(.87, initialScale * scale)
        const settle = gsap.utils.clamp(0, 1, (t - .62) / .38)
        const release = settle * settle * (3 - 2 * settle)
        const hingeOffset = portalDevice.offsetTop + hinge - height / 2
        portalDevice.style.transformOrigin = '50% ' + hinge + 'px'
        portalDevice.style.transform = 'translate(' + (x - width / 2) + 'px,' + (-hingeOffset * (1 - release)) + 'px) scale(' + (deviceScale + (1 - deviceScale) * release) + ')'
        const viewWidth = 239 / scale
        const viewHeight = 35 / scale
        const centerX = 209 - (eye - .5) * viewWidth * (1 - pan)
        words.setAttribute('viewBox', [centerX - viewWidth / 2, (35 - viewHeight) / 2, viewWidth, viewHeight].join(' '))
        preview.style.clipPath = t === 1 ? 'none' : 'ellipse(' + radius + 'px ' + radius * .62 + 'px at ' + x + 'px 50%)'
      }
      measurePortal()
      const story = gsap.timeline({
        scrollTrigger: {
          trigger: journey, start: 'top top', end: 'bottom bottom', scrub: .22,
          invalidateOnRefresh: true,
          onRefresh: () => { measurePortal(); drawPortal() },
        },
      })
      const statements = stage.querySelectorAll('.flight-statement span')
      const reading = { progress: 0 }
      function highlightStatement() {
        statements.forEach((line, index) => {
          const distance = reading.progress * 2 - index
          const t = Math.min(Math.abs(distance) / 1.24, 1)
          const emphasis = 1 - t * t * (3 - 2 * t)
          gsap.set(line, {
            opacity: .36 + .64 * emphasis,
            x: gsap.utils.clamp(-1, 1, distance) * (compactQuery.matches ? 2 : 3) + 'vw',
            scale: .94 + .06 * emphasis
          })
        })
      }
      highlightStatement()
      story.to(reading, { progress: 1, ease: 'none', duration: .52, onUpdate: highlightStatement }, 0)
        .to('.flight-statement', { opacity: 0, y: -16, duration: .32, ease: 'sine.inOut' }, .57)
        .fromTo('.portal-title', { autoAlpha: 0, y: 24, scale: .95 },
          { autoAlpha: 1, y: 0, scale: 1, duration: .50, ease: 'sine.inOut' }, .75)
        .set(words.children, { opacity: 0, y: 3 }, 0)
        .to(words.children, { opacity: 1, y: 0, duration: .11, stagger: .11, ease: 'power2.out' }, .83)
        .addLabel('wordmarkSettled', 1.68)
        .to(showcase.current, { portalPass: 1, duration: .85, ease: 'sine.inOut' }, 'wordmarkSettled')
        .addLabel('portalZoom')
        .to('.portal-enter', { opacity: 0, duration: .16 }, 'portalZoom')
        .to(zoom, { progress: 1, duration: 1.28, ease: 'sine.inOut', onUpdate: drawPortal }, 'portalZoom')
        .fromTo(preview, { autoAlpha: 0 }, { autoAlpha: 1, duration: .16 }, 'portalZoom')
        .to('.portal-title', { autoAlpha: 0, duration: .12 }, 'portalZoom+=1.16')

      const timeline = gsap.timeline({ defaults: { ease: 'sine.inOut' } })
      timeline.addLabel('lidOpen', .76)
        .to(showcase.current, { progress: 1, ease: 'none', duration: 1.38 }, 0)
        .fromTo('.phone-front .device-panel', { rotationX: -100 },
          { rotationX: 6, duration: .67, ease: 'power1.out' }, .09)
        .fromTo('.phone-front .device-screen', { autoAlpha: 0 },
          { autoAlpha: 1, duration: .17 }, 'lidOpen-=.17')
        .from('.phone-front .device-screen h2, .phone-front li', {
          opacity: 0, y: 9, stagger: .036, duration: .13
        }, 'lidOpen-=.10')
        .from('.phone-front .workflow-chart i', { scaleY: 0, stagger: .012, duration: .15 }, 'lidOpen-=.06')
        .from('.phone-left, .phone-right', { opacity: 0, duration: .045 }, 'lidOpen+=.05')
        .fromTo('.phone-left', { '--fan': 0 }, { '--fan': 1, duration: .32 }, 'lidOpen+=.06')
        .fromTo('.phone-right', { '--fan': 0 }, { '--fan': 1, duration: .32 }, 'lidOpen+=.11')
        .from('.phone-left .workflow-chart i, .phone-right .workflow-chart i',
          { scaleY: 0, duration: .15, stagger: .006 }, 'lidOpen+=.20')
        .fromTo(devices, { '--shine': '-45%' }, { '--shine': '145%', duration: .44 }, 'lidOpen')
        .to(devices, { scale: .94, duration: .12 }, 'lidOpen+=.50')

      story.add(timeline, 'portalZoom+=1.99')
      const tilt = gsap.quickTo(devices, 'rotationY', { duration: .55, ease: 'power2.out' })
      const pitch = gsap.quickTo(devices, 'rotationX', { duration: .55, ease: 'power2.out' })
      function follow(event) {
        if (event.pointerType !== 'mouse') return
        tilt(5 * (event.clientX / innerWidth - .5))
        pitch(4 * (.5 - event.clientY / innerHeight))
      }
      function reset() { tilt(0); pitch(0) }
      stage.addEventListener('pointermove', follow)
      stage.addEventListener('pointerleave', reset)
      return () => {
        statements.forEach(line => { line.style.removeProperty('opacity'); line.style.removeProperty('transform') })
        words.setAttribute('viewBox', '0 0 239 35')
        preview.style.removeProperty('clip-path')
        portalDevice.style.removeProperty('transform')
        portalDevice.style.removeProperty('transform-origin')
        showcase.current.progress = 0
        showcase.current.portalPass = 0
        stage.removeEventListener('pointermove', follow)
        stage.removeEventListener('pointerleave', reset)
      }
    }, hero.current)
    return () => media.revert()
  }, [])
  const entrance = useRef({ offset: 0, flare: 0, onFrame: null })
  useLayoutEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || (location.hash && location.hash !== '#home') || scrollY > 1) return

    const page = hero.current.parentElement
    const nav = page.querySelector('.zodooo-navbar')
    const brand = nav.querySelector('a[href="#home"]')
    const bounds = brand.getBoundingClientRect()
    const state = entrance.current
    state.offset = 1
    function finish() {
      state.offset = 0
      state.onFrame = null

    }
    let timeline
    const context = gsap.context(() => {
      const lines = hero.current.querySelectorAll('.launch-title span')
      const mark = brand.querySelector('img')
      const name = brand.querySelector('.nav-wordmark-name')
      const tagline = name.nextElementSibling
      const details = hero.current.querySelectorAll('.launch-label,.launch-copy>p,.hero-links')
      // The active tab overlay sets its own visibility, so hide its whole layer.
      const links = nav.querySelectorAll('[aria-label="Main navigation"]')
      gsap.set(links, { opacity: 0, pointerEvents: 'none' })
      gsap.set(nav, { visibility: 'hidden' })
      gsap.set([charm.current, brand, ...lines, ...details], { autoAlpha: 0 })
      gsap.set(brand, {
        x: innerWidth * (compactQuery.matches ? .5 : .39) - bounds.left - bounds.width / 2,
        y: innerHeight * .46 - bounds.top - bounds.height / 2,
        scale: Math.min(innerWidth * (compactQuery.matches ? .78 : .44), 640) / bounds.width
      })
      timeline = gsap.timeline({ paused: true, onComplete: finish })
        .to(state, { offset: 0, duration: 1.48, ease: 'sine.inOut' })
        .addLabel('settled')
        .set(brand, { opacity: 1, visibility: 'visible' })
        .fromTo(mark, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .3 }, 'settled')
        .to(state, { flare: 1.4, duration: .15, repeat: 1, yoyo: true }, 'settled')
        .fromTo(name, { clipPath: 'inset(0 100% 0 0)', backgroundPosition: '100% 50%' },
          { clipPath: 'inset(0 0% 0 0)', backgroundPosition: '0% 50%', duration: .52, ease: 'sine.inOut' })
        .fromTo(tagline, { opacity: 0 }, { opacity: 1, duration: .22 }, '-=.12')
        .addLabel('dock', '+=.36')
        .to(brand, { x: 0, scale: 1, duration: .72, ease: 'power2.inOut' }, 'dock')
        .to(brand, { y: 0, duration: .72, ease: 'sine.inOut' }, 'dock')
        .set(nav, { visibility: 'visible' })
        .set(links, { clearProps: 'opacity,pointerEvents' })
        .set(charm.current, { autoAlpha: 1 })
        .fromTo(lines, { y: 9 }, { y: 0, autoAlpha: 1, stagger: .20, duration: .38, ease: 'power2.out' }, '+=.09')
        .to(details, { autoAlpha: 1, duration: .22 })
    }, page)
    state.onFrame = () => { state.onFrame = null; timeline.play() }
    // Also finish the entrance if the canvas cannot start.
    const fallback = setTimeout(() => state.onFrame?.(), 1200)
    const skip = () => timeline.progress(1)
    const keydown = event => { if (event.key === 'Tab' || event.key === 'Escape') skip() }
    const events = ['wheel', 'touchmove', 'hashchange']
    events.forEach(type => window.addEventListener(type, skip, { passive: true }))
    window.addEventListener('keydown', keydown)
    motion.addEventListener('change', skip)
    return () => {
      events.forEach(type => window.removeEventListener(type, skip))
      window.removeEventListener('keydown', keydown)
      motion.removeEventListener('change', skip)
      clearTimeout(fallback)
      context.revert()
      state.offset = 0
      state.flare = 0
      state.onFrame = null

    }
  }, [])
  function toggleTheme() {
    if (transitioning.current) return
    const update = () => flushSync(() => setIsDark(value => !value))
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update()
      return
    }
    const bulb = charm.current.querySelector('circle').getBoundingClientRect()
    const x = bulb.left + bulb.width / 2, y = bulb.top + bulb.height / 2
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))
    const root = document.documentElement
    root.style.setProperty('--lamp-origin', x + 'px ' + y + 'px')
    root.style.setProperty('--lamp-radius', radius + 'px')
    root.dataset.lampTransition = isDark ? 'light' : 'dark'
    transitioning.current = true
    const transition = document.startViewTransition(update)
    transition.finished.finally(() => {
      delete root.dataset.lampTransition
      transitioning.current = false
    })
  }
  return <div id="home" className="relative z-20 overflow-x-clip bg-[#FCFAFF] font-sans text-[#19151F] dark:bg-black dark:text-[#F7F5F9]">
    <Rocket entrance={entrance} showcase={showcase} />
    <Navbar isDark={isDark} />
    <div className="theme-charm" ref={charm}><PullCord isDark={isDark} onToggleTheme={toggleTheme} /></div>
    <section className="launch-stage" ref={hero}>
      <div className="launch-copy">
        <div className="launch-label">Chennai, India &nbsp; → &nbsp; Dubai, UAE</div>
        <h1 className="hero-heading launch-title">{copy.tagline.match(/[^.]+\./g).map(line=><span key={line}>{line.trim()} </span>)}</h1>
        <p>{copy.heroLead}</p>
        <div className="hero-links"><a href="#contact">Get a Free Consultation <ArrowUpRight size={17}/></a><a href="#workflow-demo">See a workflow demo</a></div>
      </div>
      <div className="launch-showcase">
        <div id="workflow-demo" className="flight-sequence device-journey">
          <div className="device-stage">
            <p className="flight-statement">{copy.heroClosing.match(/[^.]+\./g).map(line =>
              <span key={line}>{line.trim()}</span>
            )}</p>
            <div className="portal-title" aria-hidden="true">
              <span className="portal-enter">Enter</span>
              <svg className="portal-wordmark" viewBox="0 0 239 35" overflow="visible">
                <use href="/zodooo-wordmark.svg#z" />
                <use href="/zodooo-wordmark.svg#o" x="46.5" />
                <use href="/zodooo-wordmark.svg#d" />
                <use href="/zodooo-wordmark.svg#o" x="118.5" />
                <use href="/zodooo-wordmark.svg#o" x="155.5" />
                <use href="/zodooo-wordmark.svg#o" x="193" />
              </svg>
            </div>
            <div className="portal-preview">
              <div className="portal-device"><div className="hero-devices">{workflows.map(workflow => <Device key={workflow.side} workflow={workflow} />)}</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <LandingContent isDark={isDark} compact={compact} />
  </div>
}

