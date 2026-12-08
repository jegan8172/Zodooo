// Reuse one translucent flame texture across the visible cards. CSS supplies
// each card's colour behind the luminous ribbons.
export function animateReasonFlames(deck, reduced) {
  const texture = document.createElement('canvas')
  texture.width = 360
  texture.height = 120
  const brush = texture.getContext('2d')
  const cards = Array.from(deck.querySelectorAll('canvas'), canvas => canvas.getContext('2d'))
  const glow = brush.createLinearGradient(0, 120, 0, 0)
  glow.addColorStop(0, 'rgba(255,255,255,.95)')
  glow.addColorStop(.48, 'rgba(255,235,210,.43)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')

  function paint(time) {
    brush.clearRect(0, 0, 360, 120)
    for (let i = 0; i < 15; i++) {
      const phase = i * 2.4
      const base = 180 + Math.sin(phase) * 76
      const tip = base + 34 * Math.sin(time + phase)
      const height = 16 + 48 * Math.abs(Math.sin(phase * 2 + time * .42))
      const bend = 40 * Math.cos(phase + time * 1.2)
      brush.beginPath()
      brush.moveTo(base - 36, 120)
      brush.bezierCurveTo(base + bend, 94, tip - bend, height + 32, tip, height)
      brush.bezierCurveTo(tip - bend * .6, height + 38, base + bend + 25, 95, base + 18, 120)
      brush.fillStyle = glow
      brush.globalAlpha = .34
      brush.fill()
      brush.globalAlpha = .52
      brush.strokeStyle = glow
      brush.stroke()
    }
  }

  let frame = 0
  let last = -Infinity
  const visible = new Set()
  function draw(now) {
    if (now - last >= 40) {
      paint(reduced ? 0 : now / 1000)
      for (const context of visible) {
        context.clearRect(0, 0, 360, 120)
        context.drawImage(texture, 0, 0)
      }
      last = now
    }
    frame = reduced ? 0 : requestAnimationFrame(draw)
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const context = entry.target.getContext('2d')
      if (entry.isIntersecting) visible.add(context)
      else visible.delete(context)
    }
    cancelAnimationFrame(frame)
    last = -Infinity
    if (visible.size) frame = requestAnimationFrame(draw)
  })
  for (const context of cards) observer.observe(context.canvas)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}
