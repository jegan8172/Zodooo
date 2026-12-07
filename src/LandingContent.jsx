import StepStack from './components/ui/step-stack.tsx'
import { LetsWorkTogether } from './components/ui/lets-work-section.jsx'
import { useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Mark, MarkerText } from './components/kokonutui/marker-text'
import ProductGallery from './components/ui/product-gallery.jsx'
import IndustryShowcase from './components/IndustryShowcase.jsx'
import ReflectiveCard from './components/ReflectiveCard.jsx'
import SplitPanelFaq from './components/SplitPanelFaq.jsx'
import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import Folder from './components/Folder.jsx'
import FluidGlass from './components/FluidGlass.jsx'
import copy from './landing-copy.json'
import './landing-content.css'


const partnerMenu = [
  { title: 'Services', path: 'M4 30h14l10-17 12 32 12-24 8 9h16', link: '#services' },
  { title: 'Products', path: 'M40 7 70 22 40 37 10 22Z M10 30l30 15 30-15 M10 38l30 15 30-15', link: '#products' },
  { title: 'Process', path: 'M5 39h17q7 0 7-7v-7q0-7 7-7h9q7 0 7 7v8q0 7 7 7h16', link: '#process' },
  { title: 'Contact', path: 'M6 14h68v36H6Z M6 14l34 23 34-23', link: '#contact' },
]

function Paragraphs({ items }) {
  return items.map(text => <p key={text}>{text}</p>)
}

function Enquiry({ demo, productPreview, service, invitation = false }) {
  const dialog = useRef(null)
  const [copied, setCopied] = useState(false)
  const title = demo ? 'Request a Product Demo' : 'Discuss Your Project Today'
  const titleId = useId()
  function openDialog() {
    setCopied(false)
    if (invitation) window.dispatchEvent(new Event('rocket-launch'))
    dialog.current.showModal()
  }
  function emailDraft(event) {
    event.preventDefault()
    const fields = [...new FormData(event.currentTarget)].filter(([, value]) => value.trim())
    const body = fields.map(([name, value]) => name + ': ' + value).join('\n')
    window.location.href = 'mailto:' + copy.email + '?subject=' + encodeURIComponent(service ? title + ' — ' + service.title : title) + '&body=' + encodeURIComponent(body)
  }
  return <>
    {invitation ? <LetsWorkTogether label={"Let’s work together — " + title} onClick={openDialog} /> :
      <button className={service ? "service-explore" : "action"} onClick={openDialog}>{service ? "Discuss this service" : title}</button>}
    <dialog ref={dialog} className={demo ? 'demo-sheet' : undefined} aria-labelledby={titleId}>
      <button className="dismiss" aria-label="Close form" onClick={() => dialog.current.close()}>×</button>
      {demo ? <header className="demo-stub">
        <img src="/favicon.svg" alt="Zodooo" width="48" height="48" />
        <h2 id={titleId}>Request a<br />product demo</h2>
        <span className="demo-perforations" aria-hidden="true" />
      </header> : <h2 id={titleId}>{service?.title ?? title}</h2>}
      {service && <p>{service.description}</p>}
      <form onSubmit={emailDraft}>
        <label>Name<input name="Name" autoComplete="name" required /></label>
        <label>Work email<input name="Work email" type="email" autoComplete="email" required /></label>
        {!demo && <label>Company (optional)<input name="Company" autoComplete="organization" /></label>}
        <label>{demo ? 'Which product or business requirement would you like to discuss?' : 'What would you like to build or improve?'}
          <textarea name={demo ? 'Demo requirement' : 'Project requirements'} defaultValue={productPreview ? "I would like to discuss the " + productPreview.toLowerCase() + " preview." : ""} required rows="3" /></label>
        {demo && <details className="demo-schedule"><summary>Preferred schedule (optional)</summary><fieldset aria-label="Preferred schedule">
          <label>Date<input name="Date" type="date" /></label><label>Time<input name="Time" type="time" /></label>
          <label>Time zone<input name="Time zone" placeholder="e.g. Asia/Dubai" /></label>
        </fieldset></details>}
        <p>This opens a draft in your email app. {demo && 'Our team will confirm your demo time by email.'}</p>
        <button className="action" type="submit">Continue to email</button>
        {productPreview && <input type="hidden" name="Product preview" value={productPreview} />}
      </form>
      <p><a href={'mailto:' + copy.email}>{copy.email}</a> <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(copy.email); setCopied(true) }
        catch { window.prompt('Copy email address', copy.email) }
      }}>{copied ? 'Copied' : 'Copy email'}</button></p>
    </dialog>
  </>
}

function Reasons() {
  const stage = useRef(null)
  const mobileRun = useRef(null)
  const [activeReason, setActiveReason] = useState(0)
  const [front, setFront] = useState(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add({ mobile: '(max-width: 760px) and (orientation: portrait)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
      if (!context.conditions.mobile) return
      const card = mobileRun.current.firstElementChild
      const total = copy.reasons.length
      const timeline = gsap.timeline({ scrollTrigger: {
        trigger: mobileRun.current, start: 'top 110px',
        end: () => '+=' + (mobileRun.current.offsetHeight - card.offsetHeight),
        invalidateOnRefresh: true,
        scrub: true,
        onUpdate: self => setActiveReason(Math.min(total - 1, Math.floor(self.progress * total))),
        onLeaveBack: () => setActiveReason(0),
        onLeave: () => setActiveReason(copy.reasons.length - 1)
      } })
      timeline.to({}, { duration: total })
      if (!context.conditions.reduced) {
        for (let index = 1; index < total; index++) {
          timeline.to(card, { xPercent: -7, scale: .96, opacity: 0, duration: .23, ease: 'power1.in' }, index - .23)
          timeline.set(card, { xPercent: 8 }, index)
          timeline.to(card, { xPercent: 0, scale: 1, opacity: 1, duration: .28, ease: 'power2.out' }, index)
        }
      }
    })
    media.add('(min-width: 761px) and (min-height: 560px) and (prefers-reduced-motion: no-preference), (orientation: landscape) and (min-width: 601px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = stage.current.querySelectorAll('button')
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage.current, start: 'top top', end: 'bottom bottom',
          scrub: true, invalidateOnRefresh: true,
          onUpdate: () => setFront(null)
        }
      })
      cards.forEach((card,i) => {
        if(i) timeline.fromTo(card,
          { x: () => innerWidth, yPercent: 10, autoAlpha:0 },
          { x:0, yPercent:0, autoAlpha:1, duration:.79, ease:'power2.out' }, i-.78)
      })
      timeline.to({}, {duration:.44})
    })
    return () => media.revert()
  }, [])
  return <section className="reason-cascade" aria-labelledby="why-title">
    <h2 id="why-title">{copy.why}</h2>
    <p>{copy.whyIntro}</p>
    <div ref={mobileRun} className="mobile-reasons">
      <article>
        <small>{String(activeReason + 1).padStart(2,'0')} / {String(copy.reasons.length).padStart(2,'0')}</small>
        <div key={activeReason}><h3>{copy.reasons[activeReason].title}</h3><p>{copy.reasons[activeReason].description}</p></div>
      </article>
    </div>
    <div ref={stage} className="cascade-run">
      <div className="cascade-stage">
        <div className="cascade-caption" aria-hidden="true">Why choose<br/><span>Zodooo?</span></div>
        {copy.reasons.map(({title,description},i)=>
          <button type="button" key={title} style={{'--slot':i,zIndex:front===i?10:i+1}}
            aria-label={title} aria-pressed={front===i}
            onClick={()=>setFront(front===i?null:i)}
            onKeyDown={e=>{if(e.key==='Escape')setFront(null)}}>
            <span className="cascade-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
            <strong>{title}</strong><span className="cascade-description">{description}</span>
          </button>)}
      </div>
    </div>
  </section>
}
function TechnologyPartner() {
  const reduce = useReducedMotion()

  return <section className="partner-feature" aria-labelledby="partner-heading">
    <header>
      <h2 id="partner-heading">{copy.partner}</h2>
      <p>{copy.partnerText[0]}</p>
    </header>
    <div className="partner-feature-body">
      <motion.nav className="partner-directory" aria-label="Explore Zodooo"
        initial={reduce ? false : 'hidden'} whileInView="shown"
        viewport={{ once: true, amount: 0.15 }}
        variants={{ shown: { transition: { staggerChildren: 0.09 } } }}>
        {partnerMenu.map(item => <motion.a key={item.link} href={item.link}
          variants={{ hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0 } }}>
          <svg viewBox="0 0 80 60" fill="none" aria-hidden="true">
            <motion.path d={item.path} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"
              variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1,
                transition: { duration: reduce ? 0 : 0.7 } } }} />
            <path className="directory-pulse" d={item.path} pathLength="100" />
          </svg>
          <span>{item.title}</span><i aria-hidden="true">↗</i>
        </motion.a>)}
      </motion.nav>
      <div className="partner-story">{copy.partnerText.slice(1).map((paragraph, index) =>
        <motion.p key={paragraph} initial={reduce ? false : { y: 12, opacity: 0.5 }}
          whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, delay: index * 0.06 }}>{paragraph}</motion.p>)}</div>
    </div>
  </section>
}

const glassShapes = ['lens', 'cube', 'torus', 'prism', 'diamond', 'pill', 'blob']

function UaeGlassLens() {
  const [index, setIndex] = useState(0)
  const shape = glassShapes[index]
  return <button type="button" className="uae-lens" aria-label={`Change glass shape (current: ${shape})`}
    onClick={() => setIndex(previous => (previous + 1) % glassShapes.length)}>
    <FluidGlass src="/images/towers.jpg" text="" shape={shape} size={135} idle={false}
      spin={0} morphOnClick={false} maxDevicePixelRatio={1.25} />
  </button>
}

const serviceCovers = ['industry-startups', 'towers', 'industry-services', 'industry-manufacturing', 'industry-construction', 'industry-distribution']

function ServiceCards() {
  const collection = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const slots = Array.from(collection.current.children)
      slots.forEach((slot, index) => {
        const cover = slot.querySelector('.service-cover')
        const image = cover.querySelector('img')
        const summary = slot.querySelector('.service-summary')
        const title = summary.querySelector('h3')
        const offset = index % 2 ? -1 : 1
        // The untransformed slot anchors both the entrance and the reversible photo movement.
        gsap.timeline({scrollTrigger: {
          trigger: slot, start: 'top 94%', once: true
        }, defaults: {ease: 'power3.out'}})
          .fromTo(cover, {clipPath:'inset(6% 10% 7% 10% round 32px)'},
            {clipPath:'inset(0% 0% 0% 0% round 12px)',duration:.9}, 0)
          .fromTo(title, {y:22}, {y:0,duration:.65}, .08)
          .fromTo(summary.querySelector('p'), {y:12,opacity:.7}, {y:0,opacity:1,duration:.6}, .16)
        gsap.fromTo(image, {yPercent:-5,scale:1.14,rotation:offset*.8},
          {yPercent:5,scale:1.14,rotation:0,ease:'none',scrollTrigger:{
            trigger:slot,start:'top bottom',end:'bottom top',scrub:.3
          }})
      })
    })
    return () => media.revert()
  }, [])
  return <>
    <header className="services-heading"><h2>{copy.servicesTitle}</h2><p>{copy.servicesIntro}</p></header>
    <div className="services-collection" ref={collection}>
      {copy.services.map((service, index) => <div className="service-slot" key={service.title}>
        <article>
          <div className="service-cover">
            <img src={'/images/'+serviceCovers[index]+'.jpg'} alt="" loading="lazy"/>
          </div>
          <div className="service-summary">
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <Enquiry service={service}/>
          </div>
        </article>
      </div>)}
    </div>
  </>
}
function ProcessSection({ isDark }) {
  const reduced = useReducedMotion()
  const mobileSteps = useRef(null)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useLayoutEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const sync = () => setMobile(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  useLayoutEffect(() => {
    if (!mobile || reduced) return
    const context = gsap.context(() => {
      for (const [index, card] of Array.from(mobileSteps.current.children).entries()) {
        gsap.from(card, {
          y: 32, rotation: index % 2 ? 2 : -2, scale: .94, opacity: .55,
          transformOrigin: 'center bottom', ease: 'power1.out',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'center 73%', scrub: true }
        })
      }
    }, mobileSteps)
    return () => context.revert()
  }, [mobile, reduced])
  const folder = <div className="process-folder"><Folder size={mobile ? 0.55 : 1} label="Process" items={copy.steps} color="#7138EF" theme={isDark ? 'dark' : 'light'} /></div>
  const steps = copy.steps.map((step, index) => ({
    label: step.title + '. ' + step.description,
    content: <div className="process-step-face">
      <span>{String(index + 1).padStart(2, '0')}</span>
      <strong>{step.title.replace(/^\d+\.\s*/, '')}</strong>
      <p>{step.description}</p>
    </div>
  }))
  return <section id="process"><h2>{copy.process}</h2>
    {mobile ? <div className="process-mobile">{folder}
      <ol ref={mobileSteps}>{copy.steps.map((step, index) => <li key={step.title}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3>{step.title.replace(/^\d+\.\s*/, '')}</h3>
        <p>{step.description}</p>
      </li>)}</ol>
    </div> : reduced ? <div className="process-layout">{folder}<ol>{steps.map(step => <li key={step.label}>{step.label}</li>)}</ol></div> :
      <StepStack steps={steps} className="process-step-stack" marquee="Process" tint="#7138EF" length={4} aspect={1.12} bounce={0.45}>
        {folder}
      </StepStack>}
  </section>
}

export default function LandingContent({ isDark }) {
  return <main className="landing-copy">
    <section className="editorial-section"><h2>{copy.introTitle}</h2><div><Paragraphs items={copy.introText} /></div></section>
    <TechnologyPartner />
    <section id="services"><ServiceCards /></section>
    <ProductGallery title={copy.products} details={<Paragraphs items={copy.productText.slice(2)} />} demo={productPreview => <Enquiry key={productPreview} demo productPreview={productPreview} />}><Paragraphs items={copy.productText.slice(0,2)} />
    </ProductGallery>
    <Reasons />
    <section><h2>{copy.industries}</h2><p>{copy.industryIntro}</p><IndustryShowcase sectors={copy.sectors} /><p>{copy.industryEnd}</p></section>
    <ProcessSection isDark={isDark} />
    <section className="editorial-section"><div><MarkerText as="h2"><Mark type="underline" color={isDark ? "#DBC7FF" : "#7138EF"}>{copy.uae.split(". ")[0]}.</Mark>{" "}{copy.uae.split(". ").slice(1).join(". ")}</MarkerText><UaeGlassLens /><svg className="flight-map" viewBox="0 0 400 112" style={{width:"100%",maxWidth:480,marginTop:16}} role="img" aria-label="Chennai to Dubai"><path d="M42 76 Q200 -34 358 40" fill="none" stroke="#9669ef" strokeDasharray="4 5"/><g fill="#ff821c"><circle cx="42" cy="76" r="5"/><circle cx="358" cy="40" r="5"/></g><g fill="currentColor" fontSize="15"><text x="42" y="102" textAnchor="middle">Chennai</text><text x="358" y="67" textAnchor="middle">Dubai</text></g></svg></div><div><Paragraphs items={copy.uaeText} /></div></section>
    <SplitPanelFaq title={copy.faqTitle} items={copy.faq} />
    <section id="contact" className="contact-layout">
      <div><h2>{copy.contact}</h2><Paragraphs items={copy.contactText} /><Enquiry demo={false} invitation /></div>
      <ReflectiveCard width="100%" height={'clamp(168px, 27vw, 250px)'} radius={22} webcam={false} videoSrc="" intro={false}
        tint="#ffffff" metalness={1} roughness={0.3} blurStrength={6} shine={1} glare={0.5} theme={isDark ? 'dark' : 'light'}>
        <address className="contact-business-card">
          <a className="contact-wordmark" href="https://zodooo.com/">Zodooo</a>
          <div>Based in: Chennai, Tamil Nadu, India<br />Serving: Dubai and the United Arab Emirates</div>
          <a href={'mailto:' + copy.email}>{copy.email}</a>
        </address>
      </ReflectiveCard>
    </section>
  </main>
}



