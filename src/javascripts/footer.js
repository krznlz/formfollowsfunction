(() => {
  const footer = document.querySelector('.services-contact');
  const mast = document.querySelector('.mast');
  if (!footer || !mast || !('IntersectionObserver' in window)) return;

  const headerObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && mast.contains(document.activeElement)) {
      footer.querySelector('#contact-details').focus({preventScroll: true});
    }
    mast.inert = entry.isIntersecting;
    mast.classList.toggle('at-footer', entry.isIntersecting);
  });
  headerObserver.observe(footer);

  // Exchange silhouettes across a moving diagonal without changing the box.
  const mark = footer.querySelector('.fc-mark')
  const images = [...mark.children]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false, timer, current = 0
  function rotate() {
    const next = (current + 1) % images.length
    const incoming = images[next], outgoing = images[current]
    if (incoming.naturalWidth === 0) return
    const sweep = current % 2 === 0
    const from = sweep ? 'polygon(0 0,0 0,-50% 100%,0 100%)' : 'polygon(150% 0,100% 0,100% 100%,100% 100%)'
    const to = sweep ? 'polygon(0 0,150% 0,100% 100%,0 100%)' : 'polygon(0 0,100% 0,100% 100%,-50% 100%)'
    const options = {duration:620,easing:'cubic-bezier(.58,.04,.22,1)'}
    const opposite = sweep
      ? ['polygon(0 0,100% 0,100% 100%,-50% 100%)','polygon(150% 0,100% 0,100% 100%,100% 100%)']
      : ['polygon(0 0,150% 0,100% 100%,0 100%)','polygon(0 0,0 0,-50% 100%,0 100%)']
    outgoing.animate(opposite.map(clipPath => ({opacity:1,clipPath})),options)
    incoming.animate([{clipPath:from},{clipPath:to}],options)
    outgoing.style.opacity = 0
    incoming.style.opacity = 1
    current = next
  }
  function sync() {
    clearInterval(timer)
    if (visible && !document.hidden && !reduced.matches && mark.animate) {
      timer = setInterval(rotate, 1500)
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(mark)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
})()
