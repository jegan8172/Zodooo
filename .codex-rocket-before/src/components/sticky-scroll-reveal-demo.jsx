import { StickyScroll } from './ui/sticky-scroll-reveal.jsx'
import Folder from './Folder.jsx'

export default function ProcessReveal({ steps, isDark }) {
  return <StickyScroll content={steps}>
    <div className="process-folder"><Folder label="Process" items={steps} color="#7138EF" theme={isDark ? 'dark' : 'light'} /></div>
  </StickyScroll>
}
