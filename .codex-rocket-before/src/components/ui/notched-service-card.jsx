import NotchedProjectCard from './notched-project-card'

const covers = ['industry-startups', 'towers', 'industry-services', 'industry-manufacturing', 'industry-construction', 'industry-distribution']

export function ServiceFace({ service, index }) {
  return <NotchedProjectCard className="service-project-face" title={service.title}
    description={service.description} image={'/images/' + covers[index] + '.jpg'}
    surface="var(--deal-bg,var(--brand-surface))" accent="var(--brand-link)"
    accentForeground="var(--brand-surface)" monochrome />
}

export default function NotchedServiceCard({ service, index, children }) {
  return <article className="service-portfolio-card">
    <ServiceFace service={service} index={index} />
    {children}
  </article>
}
