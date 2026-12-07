import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const motion = gsap.matchMedia()
motion.add('(min-width: 640px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
  const cards = gsap.utils.toArray('[data-service-track] > article')
  cards.slice(1).forEach((card, index) => {
    gsap.to(cards[index], { scale: 0.965, transformOrigin: 'center top', ease: 'none',
      scrollTrigger: { trigger: card, start: 'top 68%', end: 'top 24%', scrub: true } })
  })
})

const scene = document.querySelector('#blueprint-prism')
const caption = scene.querySelector('figcaption')
const label = document.querySelector('#selected-template-label')
const stages = {
  software: 'Request intake → Approval chain → Audit log',
  automation: 'Closed deal → Billing sync → Reconciliation',
  security: 'Identity provider → Role check → Access grant',
}
let model
function updateBlueprint() {
  const card = document.querySelector('[data-template-card][aria-pressed="true"]')
  if (!card) return
  const category = card.dataset.templateCategory
  caption.firstElementChild.textContent = card.dataset.templateName
  caption.lastElementChild.textContent = stages[category]
  model?.select(category)
}
new MutationObserver(updateBlueprint).observe(label, { childList: true, subtree: true, characterData: true })
updateBlueprint()
const observer = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return
  observer.disconnect()
  try {
    const { createModel } = await import('./blueprint-model.js')
    model = createModel(scene.querySelector('.blueprint-model'))
    updateBlueprint()
  } catch (error) {
    console.warn('Using the text blueprint preview.', error)
  }
}, { rootMargin: '200px' })
observer.observe(scene)
