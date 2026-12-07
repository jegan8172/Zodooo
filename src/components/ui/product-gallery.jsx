import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const images = Array.from({ length: 6 }, (_, index) => '/product-art/' + index + '.png')
const previews = [
  ['Landing page hero', 'A headline-led introduction with layered visuals and a prominent call to action.'],
  ['Website footer', 'A compact footer that groups navigation links and contact information.'],
  ['Feature grid', 'A modular grid that brings several features together in one overview.'],
  ['Pricing comparison', 'Side-by-side plan cards make prices and included features easy to compare.'],
  ['Contact form', 'A contact layout that pairs an enquiry form with a globe illustration.'],
  ['Customer logos', 'A logo collection that presents customer brands beneath a shared heading.'],
]

export default function ProductGallery({title, children, details, demo}) {
  const reduced = useReducedMotion()
  const [selected, setSelected] = useState(null)
  const catalogue = useRef(null)
  const reel = useRef(null)
  useLayoutEffect(() => {
    const root = reel.current
    const rail = root.querySelector('.film-rail')
    const cards = [...rail.children]
    const desktop = matchMedia('(min-width:800px) and (min-height:600px) and (prefers-reduced-motion:no-preference)')
    let start, distance, travel
    function paint() {
      if (!desktop.matches) return
      rail.scrollLeft = Math.max(0,Math.min(1,(scrollY-start)/distance))*travel
      const index = rail.scrollLeft / Math.max(1,travel) * (cards.length-1)
      cards.forEach((card,i)=>{
        const d=Math.max(-1,Math.min(1,i-index))
        card.style.setProperty('--distance', Math.abs(d))
        card.style.setProperty('--angle', -d*9+'deg')
      })
    }
    function measure(){
      start=root.getBoundingClientRect().top+scrollY
      distance=Math.max(1,root.offsetHeight-root.firstElementChild.offsetHeight)
      travel=rail.scrollWidth-rail.clientWidth
      paint()
    }
    function focus(e){
      const i=cards.indexOf(e.target)
      if(desktop.matches && i>=0 && e.target.matches(':focus-visible'))
        window.scrollTo({top:start+distance*i/(cards.length-1),behavior:'instant'})
    }
    const observer=new ResizeObserver(measure)
    observer.observe(document.body)
    observer.observe(root)
    function configure() {
      window.removeEventListener('scroll',paint)
      if (desktop.matches) window.addEventListener('scroll',paint,{passive:true})
      measure()
    }
    desktop.addEventListener('change',configure)
    rail.addEventListener('focusin',focus)
    configure()
    return ()=>{
      observer.disconnect()
      desktop.removeEventListener('change',configure)
      window.removeEventListener('scroll',paint)
      rail.removeEventListener('focusin',focus)
    }
  },[])
  const dialog = useRef(null)
  const origin = useRef(null)
  const animation = useRef(null)
  const closing = useRef(false)
  function flightFrames() {
    const thumb = origin.current.getBoundingClientRect()
    const panel = dialog.current.getBoundingClientRect()
    const x = thumb.left - panel.left
    const y = thumb.top - panel.top
    const side = thumb.left + thumb.width / 2 < panel.left + panel.width / 2 ? -1 : 1
    return [
      { transform: `translate(${x}px, ${y}px) scale(${thumb.width / panel.width}, ${thumb.height / panel.height})`, opacity: .65 },
      { offset: .52, transform: `translate(${x * .28}px, ${y * .28 - 14}px) perspective(1200px) rotateY(${side * 9}deg) rotateX(4deg) scale(.84)`, opacity: 1 },
      { transform: 'none', opacity: 1 }
    ]
  }
  useLayoutEffect(() => {
    if (selected === null) return
    const panel = dialog.current
    if (!panel.open) panel.showModal()
    if (reduced) return
    const flight = panel.animate(flightFrames(), {
      duration: 740, easing: 'cubic-bezier(.22,.68,.24,1)', fill: 'both'
    })
    animation.current = flight
    return () => {
      flight.cancel()
      animation.current = null
    }
  }, [selected, reduced])

  function closePreview() {
    const panel = dialog.current
    if (!panel.open || closing.current) return
    closing.current = true
    const flight = animation.current
    if (reduced || !flight || flight.currentTime === 0) {
      panel.close()
      return
    }
    // Re-measure the parked thumbnail if the viewport changed while reading.
    if (flight.playState === 'finished') flight.effect.setKeyframes(flightFrames())
    flight.onfinish = () => panel.close()
    flight.reverse()
  }
  return <section id="products" className="product-gallery-section">
    <div><h2>{title.split(' ').map((word,index) => <span key={index}><motion.span
      className="inline-block" initial={reduced ? false : {opacity:0,y:12,filter:'blur(6px)'}}
      whileInView={{opacity:1,y:0,filter:'blur(0px)'}} viewport={{once:true}}
      transition={{duration:.4,delay:index*.08}}>{word}</motion.span>{' '}</span>)}</h2>{children}
      <button className="product-list-trigger" type="button" aria-haspopup="dialog" onClick={() => {
        catalogue.current.showModal()

      }}>Explore Our Products</button>
      {demo()}
    </div>
    <div className="film-sequence" ref={reel}>
      <div className="film-stage">
        <div className="film-rail" role="group" aria-label="Product previews">
          {previews.map(([name],i)=><button key={name} type="button" aria-haspopup="dialog"
            aria-label={'Enlarge '+name} onClick={e=>{origin.current=e.currentTarget.querySelector('img');setSelected(i)}}>
            <img src={images[i]} alt="" loading="lazy" />
            <span><small>0{i+1} / 06</small>{name}<b aria-hidden="true">↗</b></span>
          </button>)}
        </div>
      </div>
    </div>
    <dialog ref={catalogue} className="product-catalogue" aria-labelledby="product-list-title">
      <button type="button" className="dismiss" aria-label="Close product list" onClick={() => catalogue.current.close()}>×</button>
      <h2 id="product-list-title">Explore Our Products</h2>
      {details}
      <ul>{previews.map(([name, description], index) => <li key={name}>
        <button type="button" aria-haspopup="dialog" onClick={event => {
          origin.current = event.currentTarget.querySelector('img')
          setSelected(index)
        }}>
          <img src={images[index]} alt="" loading="lazy" />
          <span><strong>{name}</strong><small>{description}</small></span>
        </button>
      </li>)}</ul>
    </dialog>
    <dialog ref={dialog} className="product-preview-dialog" aria-labelledby="product-preview-heading"
      style={{ transformOrigin: 'top left' }}
      onCancel={event => { if(event.target === event.currentTarget){ event.preventDefault(); closePreview() } }}
      onClose={event => { if(event.target === event.currentTarget){ closing.current = false; setSelected(null) } }} onClick={event => {
        if (event.target === dialog.current) {
          const box = dialog.current.getBoundingClientRect()
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closePreview()
        }
      }}>
      {selected !== null && <>
        <button className="preview-close" type="button" aria-label="Close preview" onClick={closePreview}>×</button>
        <div className="preview-art"><img src={images[selected]} alt={previews[selected][0]} /></div>
        <div className="preview-caption">
        <h3 id="product-preview-heading">{previews[selected][0]}</h3>
        <p>{previews[selected][1]}</p>{demo(previews[selected][0])}
        </div>
      </>}
    </dialog>
  </section>
}
