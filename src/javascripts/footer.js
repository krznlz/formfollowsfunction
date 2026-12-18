import {makeSign} from './sign.js'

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

  const mark = footer.querySelector('.fc-mark')
  const rotate = makeSign(mark, 620)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false, timer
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
