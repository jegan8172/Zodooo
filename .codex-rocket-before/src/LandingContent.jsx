import StepStack from './components/ui/step-stack.tsx'
import CardDeal from './components/ui/card-deal.tsx'
import { useSyncExternalStore } from 'react'
import { LetsWorkTogether } from './components/ui/lets-work-section.jsx'
import { useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Mark, MarkerText } from './components/kokonutui/marker-text'
import ProductGallery from './components/ui/product-gallery.jsx'
import IndustryShowcase from './components/IndustryShowcase.jsx'
import ReflectiveCard from './components/ReflectiveCard.jsx'
import SplitPanelFaq from './components/SplitPanelFaq.jsx'
import NotchedServiceCard, { ServiceFace } from './components/ui/notched-service-card.jsx'
import InfiniteMenu from './components/InfiniteMenu.jsx'
import CardSwap, { Card } from './components/CardSwap.jsx'
import Folder from './components/Folder.jsx'
import FluidGlass from './components/FluidGlass.jsx'
import copy from './landing-copy.json'
import './landing-content.css'


const partnerMenu = [
  { title: 'Services', image: '/images/industry-services.jpg', link: '#services' },
  { title: 'Products', image: '/images/topic-audit.jpg', link: '#products' },
  { title: 'Process', image: '/images/topic-approvals.jpg', link: '#process' },
  { title: 'Contact', image: '/images/industry-startups.jpg', link: '#contact' },
]

function Paragraphs({ items }) {
  return items.map(text => <p key={text}>{text}</p>)
}

function Enquiry({ demo, service, invitation = false }) {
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
      <button className={service ? "service-explore" : "action"} onClick={openDialog}>{service?.cta ?? title}</button>}
    <dialog ref={dialog} aria-labelledby={titleId}>
      <button className="dismiss" aria-label="Close form" onClick={() => dialog.current.close()}>×</button>
      <h2 id={titleId}>{service?.title ?? title}</h2>
      {service && <p>{service.description}</p>}
      <form onSubmit={emailDraft}>
        <label>Name<input name="Name" autoComplete="name" required /></label>
        <label>Work email<input name="Work email" type="email" autoComplete="email" required /></label>
        {!demo && <label>Company (optional)<input name="Company" autoComplete="organization" /></label>}
        <label>{demo ? 'Which product or business requirement would you like to discuss?' : 'What would you like to build or improve?'}
          <textarea name={demo ? 'Demo requirement' : 'Project requirements'} required rows="3" /></label>
        {demo && <fieldset><legend>Preferred schedule (optional)</legend>
          <label>Date<input name="Date" type="date" /></label><label>Time<input name="Time" type="time" /></label>
          <label>Time zone<input name="Time zone" placeholder="e.g. Asia/Dubai" /></label>
        </fieldset>}
        <p>This opens a draft in your email app. {demo && 'Our team will confirm your demo time by email.'}</p>
        <button className="action" type="submit">Continue to email</button>
      </form>
      <p><a href={'mailto:' + copy.email}>{copy.email}</a> <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(copy.email); setCopied(true) }
        catch { window.prompt('Copy email address', copy.email) }
      }}>{copied ? 'Copied' : 'Copy email'}</button></p>
    </dialog>
  </>
}

const reasonPaths = [
  'M5 32H18L30 20H43L58 5M47 5H58V16',
  'M5 34H19V25H32V16H45V6H59M5 27L25 7M16 7H25V16',
  'M6 8H55V30H6ZM6 14H55M27 20L36 24L32 25L30 30Z',
  'M5 5H40V23H21L13 30V23H5ZM44 13H58V31H53V36L45 31H30',
  'M7 20L20 7H44L57 20L32 36ZM7 20H57M20 7L32 36L44 7',
  'M4 20H60M32 3C14 12 14 28 32 37C50 28 50 12 32 3ZM32 3A17 17 0 1 1 31.9 3Z'
]

function Reasons({ isDark }) {
  const reduce = useReducedMotion()
  const deck = useRef(null)
  const [active, setActive] = useState(0)
  return <section className="reason-showcase">
    <div><motion.h2 initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.48 }}>{copy.why}</motion.h2><p>{copy.whyIntro}</p>
      <div className="industry-controls">
        <button type="button" aria-label="Previous reason" onClick={() => deck.current?.prev()}>←</button>
        <span aria-live="polite" aria-label={copy.reasons[active].title}>{active + 1} / {copy.reasons.length}</span>
        <button type="button" aria-label="Next reason" onClick={() => deck.current?.next()}>→</button>
        <span className="reason-track" aria-hidden="true"><motion.i style={{ width: (100 / copy.reasons.length) + "%" }} animate={{ x: (active * 100) + "%" }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 250, damping: 30 }} /></span>
      </div>
    </div>
    <CardSwap ref={deck} width={388} height={280} visibleCards={3} liftOnSwap depth={165} cardDistance={54} verticalDistance={41}
      skewAmount={2} autoplay={false} theme={isDark ? 'dark' : 'light'} onChange={setActive}>
      {copy.reasons.map((reason,index) => <Card key={reason.title} className="reason-slide" aria-hidden={index !== active}>
        <svg className="reason-diagram" viewBox="0 0 64 40" aria-hidden="true"><motion.path d={reasonPaths[index]} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: reduce || index === active ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.65 }} /></svg>
        <h3>{reason.title}</h3><p>{reason.description}</p>
      </Card>)}
    </CardSwap>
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
      <motion.div className="partner-gallery" initial={reduce ? false : { clipPath: 'inset(0 9% 9% 0 round 22px)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 22px)' }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.75 }}>
        <InfiniteMenu className="partner-menu" items={partnerMenu} count={48} tileSize={0.52} zoom={1.4}
          autoplay={0} intro={false} grayscale={false} dim={0.24} theme="dark" backgroundColor="#20182c" accentColor="#dbc7ff"
          renderInfo={(item, index) => <div className="partner-caption">
            <span className="partner-index" aria-hidden="true">{String(index + 1).padStart(2, '0')} / 04</span>
            <a key={item.link} href={item.link}>{item.title}<span aria-hidden="true">↗</span></a>
          </div>} />
      </motion.div>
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

const dealViewport = window.matchMedia('(min-width: 1000px) and (min-height: 730px) and (prefers-reduced-motion: no-preference)')
const subscribeDeal = notify => {
  dealViewport.addEventListener('change', notify)
  return () => dealViewport.removeEventListener('change', notify)
}

function ServiceCards() {
  const animated = useSyncExternalStore(subscribeDeal, () => dealViewport.matches)
  if (animated) return <CardDeal length={2.35} columns={3} aspect={0.85} tint="#7138ef" cards={copy.services.map((service, index) => ({
    label: service.title,
    content: <ServiceFace service={service} index={index} />,
    action: <Enquiry service={service} />
  }))}><div className="deal-services-intro"><h2>{copy.servicesTitle}</h2><p>{copy.servicesIntro}</p></div></CardDeal>
  return <><h2>{copy.servicesTitle}</h2><p>{copy.servicesIntro}</p><div className="service-grid notched-services">{copy.services.map((service, index) =>
    <NotchedServiceCard key={service.title} service={service} index={index}><Enquiry service={service} /></NotchedServiceCard>
  )}</div></>
}

function ProcessSection({ isDark }) {
  const reduced = useReducedMotion()
  const folder = <div className="process-folder"><Folder label="Process" items={copy.steps} color="#7138EF" theme={isDark ? 'dark' : 'light'} /></div>
  const steps = copy.steps.map((step, index) => ({
    label: step.title + '. ' + step.description,
    content: <div className="process-step-face">
      <span>{String(index + 1).padStart(2, '0')}</span>
      <strong>{step.title.replace(/^\d+\.\s*/, '')}</strong>
      <p>{step.description}</p>
    </div>
  }))
  return <section id="process"><h2>{copy.process}</h2>
    {reduced ? <div className="process-layout">{folder}<ol>{steps.map(step => <li key={step.label}>{step.label}</li>)}</ol></div> :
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
    <ProductGallery title={copy.products} details={<Paragraphs items={copy.productText.slice(2)} />} demo={<Enquiry demo />}><Paragraphs items={copy.productText.slice(0,2)} />
    </ProductGallery>
    <Reasons isDark={isDark} />
    <section><h2>{copy.industries}</h2><p>{copy.industryIntro}</p><IndustryShowcase sectors={copy.sectors} /><p>{copy.industryEnd}</p></section>
    <ProcessSection isDark={isDark} />
    <section className="editorial-section"><div><MarkerText as="h2"><Mark type="underline" color={isDark ? "#DBC7FF" : "#7138EF"}>{copy.uae.split(". ")[0]}.</Mark>{" "}{copy.uae.split(". ").slice(1).join(". ")}</MarkerText><UaeGlassLens /><svg className="flight-map" viewBox="0 0 400 112" style={{width:"100%",maxWidth:480,marginTop:16}} role="img" aria-label="Chennai to Dubai"><path d="M42 76 Q200 -34 358 40" fill="none" stroke="#9669ef" strokeDasharray="4 5"/><g fill="#ff821c"><circle cx="42" cy="76" r="5"/><circle cx="358" cy="40" r="5"/></g><g fill="currentColor" fontSize="15"><text x="42" y="102" textAnchor="middle">Chennai</text><text x="358" y="67" textAnchor="middle">Dubai</text></g></svg></div><div><Paragraphs items={copy.uaeText} /></div></section>
    <SplitPanelFaq title={copy.faqTitle} items={copy.faq} />
    <section id="contact" className="contact-layout">
      <div><h2>{copy.contact}</h2><Paragraphs items={copy.contactText} /><Enquiry demo={false} invitation /></div>
      <ReflectiveCard width="100%" height={250} radius={22} webcam={false} videoSrc="" intro={false}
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



