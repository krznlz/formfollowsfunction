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
})()
