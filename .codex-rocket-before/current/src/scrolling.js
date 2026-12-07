import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let scroll

export function navigateToSection(hash) {
  const target = document.getElementById(hash.slice(1))
  if (!target) return
  if (location.hash !== hash) history.pushState(null, '', hash)
  if (scroll) scroll.scrollTo(target)
  else target.scrollIntoView()
}

export function setupScrolling() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function syncDialogs() {
    if (!scroll) return
    if (document.querySelector('dialog[open]')) scroll.stop()
    else scroll.start()
  }
  function configure() {
    scroll?.destroy()
    scroll = motion.matches ? null : new Lenis({
      autoRaf: true,
      lerp: 0.12,
      syncTouch: false,
      prevent: node => node.closest?.('dialog') != null,
    })
    syncDialogs()
  }
  function followAnchor(event) {
    if (!scroll || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target.closest?.('a[href^="#"]')
    if (!link || link.target || !document.getElementById(link.hash.slice(1))) return
    event.preventDefault()
    navigateToSection(link.hash)
  }
  configure()
  const observer = new MutationObserver(syncDialogs)
  observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
  motion.addEventListener('change', configure)
  document.addEventListener('click', followAnchor)
  return () => {
    observer.disconnect()
    motion.removeEventListener('change', configure)
    document.removeEventListener('click', followAnchor)
    scroll?.destroy()
    scroll = null
  }
}
