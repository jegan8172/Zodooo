import { useId, useState } from 'react'
import './SplitPanelFaq.css'

const posters = ['towers', 'industry-services', 'industry-startups', 'topic-approvals', 'industry-manufacturing', 'topic-billing', 'topic-access']

export default function SplitPanelFaq({ title, items }) {
  const id = useId()
  const [active, setActive] = useState(0)
  const [poster, setPoster] = useState(0)
  return <section id="faq" aria-labelledby={id}>
    <div className="fa-stage">
      <div className="fa-panel-left"><h2 id={id}>{title}</h2>
        {items.map((item, index) => {
          const open = active === index
          const panel = id + '-answer-' + index
          return <div key={item.title} className={'fa-item' + (open ? ' open' : '')}>
            <h3><button type="button" className="fa-row" aria-expanded={open} aria-controls={panel}
              onClick={() => { setActive(open ? null : index); setPoster(index) }}>
              <span className="fa-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="fa-q">{item.title}</span><span className="fa-icon" aria-hidden="true"><i className="fa-v"/><i className="fa-h"/></span>
            </button></h3>
            <div className="fa-body" id={panel} aria-hidden={!open}><span/><div className="fa-content-wrap"><div className="fa-content"><p>{item.description}</p></div></div></div>
          </div>
        })}
      </div>
      <div className="fa-panel-right" aria-hidden="true">{posters.map((image,index) =>
        <img key={image} className={poster === index ? 'active' : ''} src={'/images/' + image + '.jpg'} alt="" loading="lazy" draggable={false} />)}</div>
    </div>
  </section>
}
