import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const images = [
  "https://cdn.21st.dev/assets/localized/00ad555cdd94c8cdcce8558857434508346d2e807ea22db9c573ee0533fd9bcb.png",
  "https://cdn.21st.dev/assets/localized/5b9e0be902c29dbefd1eaadef64c0907435cf9f4cea6e4f4c4828ca8e42cfaac.png",
  "https://cdn.21st.dev/assets/localized/dc5be92201b71edfd7c14d2124cebdfd336a80689ecb8d6214b7a8ff82c981dd.png",
  "https://cdn.21st.dev/assets/localized/6e4084d05660904ec864b6ce7afc9e85db381436ab17bf6a4229d9e597660562.png",
  "https://cdn.21st.dev/assets/localized/1fe0339b2e40ea835864cd0276299ed179bc8cc6b95df71ed0a2b4b47058aecb.png",
  "https://cdn.21st.dev/assets/localized/762a7c3201262ac057f5ac7bb3f79d7f056df2c208c587d1eab07ccd85812938.png"
]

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
  const [catalogueOpen, setCatalogueOpen] = useState(false)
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
    panel.showModal()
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
        setCatalogueOpen(true)
      }}>Explore Our Products</button>
      {demo}
    </div>
    <div className="product-gallery-images" data-paused={catalogueOpen || selected !== null}>
      {[images.slice(0,3), images.slice(3)].map((column, i) =>
        <div className="product-gallery-track" key={i}>
          {[0, 1].map(copy => <div className="product-gallery-loop" key={copy}>
            {column.map((url, row) => {
              const index = i * 3 + row
              return <button type="button" key={url} tabIndex={copy ? -1 : 0}
                aria-label={'Enlarge ' + previews[index][0]} aria-haspopup="dialog"
                onClick={event => { origin.current = event.currentTarget; setSelected(index) }}>
                <img src={url} alt="" loading="lazy" decoding="async" />
              </button>
            })}
          </div>)}
        </div>)}
    </div>
    <dialog ref={catalogue} className="product-catalogue" aria-labelledby="product-list-title" onClose={() => setCatalogueOpen(false)}>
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
      onCancel={event => { event.preventDefault(); closePreview() }}
      onClose={() => { closing.current = false; setSelected(null) }} onClick={event => {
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
        <p>{previews[selected][1]}</p>
        </div>
      </>}
    </dialog>
  </section>
}
