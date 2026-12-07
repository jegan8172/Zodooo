import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const images = ['industry-retail', 'towers', 'industry-manufacturing', 'industry-distribution', 'industry-construction', 'industry-services', 'industry-startups']

// Adapted from Aceternity UI's Animated Testimonials image stack.
export default function IndustryShowcase({ sectors }) {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const [title, description] = sectors[active].split(': ')
  function advance(step) {
    setActive(index => (index + step + sectors.length) % sectors.length)
  }
  return <div className="industry-showcase">
    <div className="industry-images" aria-hidden="true">
      {sectors.map((sector, index) => {
        const depth = (index - active + sectors.length) % sectors.length
        return <motion.img key={sector} src={'/images/' + images[index] + '.jpg'} alt="" loading="lazy"
          initial={false} style={{ zIndex: sectors.length - depth }}
          animate={{ opacity: depth < 3 ? 1 : 0, scale: depth === 0 ? 1 : .94,
            rotate: depth === 0 ? 0 : depth === 1 ? -5 : 5,
            y: depth === 0 && !reduced ? [0, -18, 0] : 0 }}
          transition={{ duration: reduced ? 0 : .4, ease: 'easeInOut' }} />
      })}
    </div>
    <div>
      <div aria-live="polite" aria-atomic="true">
        <motion.div key={title} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h3>{title}</h3><p>{description}</p>
        </motion.div>
      </div>
      <div className="industry-controls">
        <button type="button" aria-label="Previous industry" onClick={() => advance(-1)}><ArrowLeft size={18}/></button>
        <span>{active + 1} / {sectors.length}</span>
        <button type="button" aria-label="Next industry" onClick={() => advance(1)}><ArrowRight size={18}/></button>
      </div>
    </div>
  </div>
}
