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
import Rocket from './components/Rocket'

gsap.registerPlugin(ScrollTrigger)

const compactQuery = window.matchMedia('(max-width: 700px)')
function subscribeCompact(listener) {
  compactQuery.addEventListener('change', listener)
  return () => compactQuery.removeEventListener('change', listener)
}
const getCompact = () => compactQuery.matches

const workflows = [
  { title: copy.services[3].title, side: 'left', icon: GitBranch, rows: copy.steps.slice(0, 2) },
  { title: copy.services[0].title, side: 'front', icon: ClipboardCheck, rows: copy.steps.slice(2, 4) },
  { title: copy.services[4].title, side: 'right', icon: ShieldCheck, rows: copy.steps.slice(4) },
]


function Phone({ workflow: { title, side, icon: Icon, rows } }) {
  return <div className={'workflow-phone phone-' + side}>
    <div className="device-screen">
      <div className="device-status"><b>9:41</b><i /><span>▰</span></div>
      <div className="device-brand"><img src="/favicon.svg" width="30" height="24" alt="Zodooo" /></div>
      <div className="device-visual"><Icon size={38} strokeWidth={1.35} /></div>
      <h2>{title}</h2>
      <ul>{rows.map(step => <li key={step.title}>{step.title}</li>)}</ul>
      <div className="device-home" />
    </div>
    {side === "front" && <div className="laptop-deck" aria-hidden="true"><i /><b /></div>}
  </div>
}

export default function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') ? localStorage.getItem('theme') === 'dark' : true)
  const compact = useSyncExternalStore(subscribeCompact, getCompact)
  const hero = useRef(null)
  const charm = useRef(null)
  const transitioning = useRef(false)
  useLayoutEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: {
        trigger: hero.current, start: 'top top', end: 'bottom 76%', scrub: true, invalidateOnRefresh: true,
      } })
      const heading = hero.current.querySelector('.hero-heading')
      const fadeDistance = () => Math.round(heading.offsetHeight * 0.9)
      const reveal = gsap.timeline({
        defaults: { duration: 1, ease: 'none' },
        scrollTrigger: {
          trigger: hero.current, start: 'top top',
          end: () => '+=' + fadeDistance(),
          scrub: true, invalidateOnRefresh: true,
        },
      })
      reveal.fromTo('.phone-left, .phone-right',
        { opacity: 0.85, filter: 'brightness(0.78)' },
        { opacity: 1, filter: 'brightness(1)', ease: 'sine.inOut' }, 0)
      timeline.to('.hero-devices', { y: -28 }, 0)
      reveal.fromTo('.hero-devices', { '--fan': 0 }, { '--fan': 1 }, 0)
    }, hero.current)
    return () => media.revert()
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
    <Rocket />
    <Navbar isDark={isDark} />
    <div className="theme-charm" ref={charm}><PullCord isDark={isDark} onToggleTheme={toggleTheme} /></div>
    <section className="launch-stage" ref={hero}>
      <div className="launch-copy">
        <div className="launch-label">Chennai, India &nbsp; → &nbsp; Dubai, UAE</div>
        <h1 className="hero-heading launch-title">{copy.tagline.match(/[^.]+\./g).map(line=><span key={line}>{line.trim()} </span>)}</h1>
        <p>{copy.heroLead}</p>
        <div className="hero-links"><a href="#contact">Get a Free Consultation <ArrowUpRight size={17}/></a><a href="#services">Explore Our Solutions</a></div>
      </div>
      <div className="launch-showcase">
        <div className="flight-sequence"><p className="flight-statement">{copy.heroClosing.match(/[^.]+\./g).map(line=><span key={line}>{line.trim()} </span>)}</p></div>
        <div className="hero-devices">{workflows.map(workflow => <Phone key={workflow.side} workflow={workflow} />)}</div>
      </div>
    </section>

    <LandingContent isDark={isDark} compact={compact} />
  </div>
}

