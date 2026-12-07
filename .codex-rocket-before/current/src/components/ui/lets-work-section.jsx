import { ArrowUpRight } from 'lucide-react'

export function LetsWorkTogether({ onClick, label }) {
  return <button type="button" className="work-invite group" onClick={onClick} aria-label={label} aria-haspopup="dialog">
    <span className="work-invite-title">
      <span>Let’s work</span>
      <span>together</span>
    </span>
    <span className="work-invite-arrow" aria-hidden="true"><ArrowUpRight size={28} strokeWidth={1.5} /></span>
  </button>
}
