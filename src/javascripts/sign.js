// Exchange two silhouettes across a diagonal while keeping a fixed footprint.
export function makeSign(mark, duration) {
  const images = [...mark.children]
  let current = 0
  return function rotate() {
    const next = (current + 1) % images.length
    const incoming = images[next], outgoing = images[current]
    if (incoming.naturalWidth === 0) return
    const sweep = current % 2 === 0
    const from = sweep ? 'polygon(0 0,0 0,-50% 100%,0 100%)' : 'polygon(150% 0,100% 0,100% 100%,100% 100%)'
    const to = sweep ? 'polygon(0 0,150% 0,100% 100%,0 100%)' : 'polygon(0 0,100% 0,100% 100%,-50% 100%)'
    const options = {duration,easing:'cubic-bezier(.58,.04,.22,1)'}
    const opposite = sweep
      ? ['polygon(0 0,100% 0,100% 100%,-50% 100%)','polygon(150% 0,100% 0,100% 100%,100% 100%)']
      : ['polygon(0 0,150% 0,100% 100%,0 100%)','polygon(0 0,0 0,-50% 100%,0 100%)']
    outgoing.animate(opposite.map(clipPath => ({opacity:1,clipPath})),options)
    incoming.animate([{clipPath:from},{clipPath:to}],options)
    outgoing.style.opacity = 0
    incoming.style.opacity = 1
    current = next
  }
}
