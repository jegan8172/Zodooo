import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

export default function DashedFaq({ title, items }) {
  const id = useId()
  const [active, setActive] = useState(null)
  return <section id="faq" className="editorial-section dashed-faq" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <div className="faq-list">{items.map((item, index) => {
      const open = active === index
      const panel = id + '-answer-' + index
      return <article className="faq-row" key={item.title}>
        <h3><button type="button" aria-expanded={open} aria-controls={panel}
          onClick={() => setActive(open ? null : index)}>
          {item.title}<Plus size={19} aria-hidden="true" />
        </button></h3>
        <div id={panel} className="faq-answer" aria-hidden={!open}>
          <div><p>{item.description}</p></div>
        </div>
      </article>
    })}</div>
  </section>
}
