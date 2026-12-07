import { useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'

export function StickyScroll({ content, children }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] })
  useMotionValueEvent(scrollYProgress, 'change', progress => {
    setActive(Math.min(content.length - 1, Math.max(0, Math.floor(progress * content.length))))
  })
  return <div ref={ref} className="process-layout delivery-reveal">
    <div className="delivery-preview">{children}
      <div className="delivery-caption" aria-hidden="true" key={active}>
        <small>{String(active + 1).padStart(2, '0')} / {String(content.length).padStart(2, '0')}</small>
        <strong>{content[active].title}</strong>
      </div>
    </div>
    <ol>{content.map((step, index) => <li key={step.title} data-current={index === active}>
      <h3>{step.title}</h3><p>{step.description}</p>
    </li>)}</ol>
  </div>
}
