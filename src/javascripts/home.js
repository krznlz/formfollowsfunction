/* Each chapter follows the document scroll. On short viewports all entries flow normally. */
const setupScrollSteps = (() => {
  const chapters = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mast = document.querySelector('.mast');
  let scheduled = false;
  let resizing = false;

  function viewport() {
    return document.documentElement.clientHeight || window.innerHeight;
  }

  function measure(chapter) {
    const {section, stage, count} = chapter;
    chapter.top = 4 * Math.ceil(mast.getBoundingClientRect().height / 4);
    section.style.setProperty('--fz-pin-top', chapter.top + 'px');
    section.classList.remove('is-scroll-story', 'is-reading-story');
    section.classList.add('is-measuring-story');
    const compactHeight = Math.ceil(stage.getBoundingClientRect().height);
    const available = viewport() - chapter.top;
    // With controls in a single row, let the introduction scroll past on short screens.
    // Once the map and its caption are in view, the usual four scroll stops take over.
    chapter.pinned = !reduced.matches && (Boolean(chapter.scrollFocus) || compactHeight <= available + 1);
    const focusMap = chapter.pinned && chapter.scrollFocus && compactHeight > available;
    if (chapter.scrollFocus) section.classList.toggle('is-map-focused', Boolean(focusMap));
    if (focusMap) {
      const introHeight = chapter.scrollFocus.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      chapter.top -= 4 * Math.ceil(Math.max(compactHeight - available, introHeight) / 4);
      section.style.setProperty('--fz-pin-top', chapter.top + 'px');
    }
    chapter.stride = Math.min(472, Math.max(220, 4 * Math.round(available * .57 / 4)));
    section.style.setProperty('--fz-travel', (count - 1) * chapter.stride + 'px');
    section.classList.remove('is-measuring-story');
    section.classList.add(chapter.pinned ? 'is-scroll-story' : 'is-reading-story');
  }

  function setIndex(chapter, index, motion) {
    if (chapter.index === index) return;
    chapter.index = index;
    chapter.activate(index, motion && !reduced.matches);
  }

  function readingLine(chapter) {
    return chapter.top + (viewport() - chapter.top) * .46;
  }

  function refresh(chapter, motion) {
    if (!chapter.pinned && chapter.scrollFocus) {
      if (chapter.index === -1) setIndex(chapter, 0, false);
      return;
    }
    const position = chapter.section.getBoundingClientRect();
    let index = 0;
    if (position.bottom <= chapter.top) {
      index = chapter.count - 1;
    } else if (position.top <= viewport()) {
      if (chapter.pinned) {
        index = Math.round((chapter.top - position.top) / chapter.stride);
      } else {
        const line = readingLine(chapter);
        chapter.markers.forEach((marker, i) => {
          if (marker.getBoundingClientRect().top <= line + 1) index = i;
        });
      }
    }
    const inView = position.top < viewport() && position.bottom > chapter.top;
    setIndex(chapter, Math.max(0, Math.min(chapter.count - 1, index)), motion && inView);
  }

  function schedule(shouldMeasure) {
    resizing = resizing || shouldMeasure === true;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const measuring = resizing;
      resizing = false;
      if (measuring) chapters.forEach(measure);
      chapters.forEach(chapter => refresh(chapter, !measuring));
    });
  }

  window.addEventListener('scroll', () => schedule(false), {passive: true});
  window.addEventListener('resize', () => schedule(true), {passive: true});
  window.addEventListener('pageshow', () => schedule(true));
  window.addEventListener('load', () => schedule(true), {once: true});
  reduced.addEventListener('change', () => schedule(true));
  if (document.fonts) document.fonts.ready.then(() => schedule(true));

  return function ({section, stage, count, activate, scrollFocus = null}) {
    const chapter = {section, stage, count, activate, scrollFocus, index: -1,
      markers: Array.from(section.querySelectorAll('[data-story-step]'))};
    chapters.push(chapter);
    measure(chapter);
    refresh(chapter, false);
    return {
      go(index) {
        if (!Number.isInteger(index) || index < 0 || index >= count) return;
        if (!chapter.pinned && chapter.scrollFocus) {
          setIndex(chapter, index, true);
          return;
        }
        const offset = chapter.pinned
          ? section.getBoundingClientRect().top - chapter.top + index * chapter.stride
          : chapter.markers[index].getBoundingClientRect().top - readingLine(chapter);
        setIndex(chapter, index, true);
        window.scrollTo({top: window.scrollY + offset, behavior: 'instant'});
        schedule(false);
      }
    };
  };
})();

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mast = document.querySelector('.mast');
  const clients = document.getElementById('clients');
  const navLinks = [...mast.querySelectorAll('.mast-links a')];
  const navigationSections = ['services','stages','history','partners'].map(id => ({
    element: document.getElementById(id),
    link: navLinks.find(link => link.hash === '#' + (id === 'stages' ? 'services' : id))
  }));
  const facade = document.getElementById('facade');
  const spread = facade.querySelector('.facade-stage');
  const bounded = value => Math.max(0, Math.min(1, value));
  facade.classList.add('is-drawing');

  function renderClosing(mastHeight) {
    if (reduced.matches) return;
    const rect = facade.getBoundingClientRect();
    const travel = rect.height - spread.offsetHeight;
    if (travel > 1) {
      const pin = (mastHeight - rect.top) / travel;
      const progress = bounded((pin + .015) / .95);
      facade.style.setProperty('--roof-remaining', (1 - progress).toFixed(4));
    }
  }

  let pending = false;
  let wasVisible = false;
  function renderScroll() {
    pending = false;
    const top = mast.offsetHeight;
    const height = document.documentElement.clientHeight;
    renderClosing(top);
    const rect = clients.getBoundingClientRect();
    if (rect.top < height && rect.bottom > 0) {
      const t = reduced.matches ? 1 : Math.max(0, Math.min(1,(height*.99-rect.top)/(height*.48)));
      const eased = t*t*(3-2*t);
      clients.style.setProperty('--clients-progress', eased);
      clients.style.setProperty('--clients-ink', eased >= .55 ? 'var(--white)' : 'var(--ink)');
      wasVisible = true;
    } else if (wasVisible) {
      clients.style.removeProperty('--clients-progress');clients.style.removeProperty('--clients-ink');wasVisible=false;
    }
    const line = top + Math.min(height * .2, 130);
    const active = navigationSections.find(({element}) => {
      const area = element.getBoundingClientRect();
      return area.top <= line && area.bottom > line;
    });
    for (const link of navLinks) {
      if (link === active?.link) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function queueScroll() { if (!pending) {pending=true;requestAnimationFrame(renderScroll);} }
  window.addEventListener('scroll',queueScroll,{passive:true});
  window.addEventListener('resize',queueScroll,{passive:true});
  reduced.addEventListener('change',() => {queueScroll()});
  renderScroll();

})();

(() => {
  const records = document.getElementById('case-records');
  const dialog = document.getElementById('fz-case-viewer');
  if (!records || !dialog || typeof dialog.showModal !== 'function') return;

  records.hidden = true;
  const articles = [...records.querySelectorAll('article[data-case]')];
  const title = dialog.querySelector('#fw-dialog-title');
  const indexLabel = dialog.querySelector('.fw-dialog-index');
  const content = dialog.querySelector('.fw-dialog-content');
  let activeIndex = 0;
  let lastOpener = null;

  function present(index) {
    const article = articles[index];
    activeIndex = index;
    title.textContent = article.querySelector('h3').textContent.replace(/\s+/g, ' ').trim();
    indexLabel.textContent = 'Проект ' + String(index + 1).padStart(2, '0') + ' / ' + String(articles.length).padStart(2, '0');
    const parts = [...article.querySelector('.fw-case-file').children].map(node => node.cloneNode(true));
    content.replaceChildren(...parts);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  function openLinkedCase() {
    const index = articles.findIndex(article => location.hash === '#' + article.id ||
      location.hash === '#case-file-' + article.dataset.case);
    if (index >= 0) present(index);
  }
  window.addEventListener('hashchange', openLinkedCase);
  openLinkedCase();

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-case]');
    if (!trigger || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
    const index = articles.findIndex(article => article.dataset.case === trigger.dataset.openCase);
    if (index < 0) return;
    event.preventDefault();
    lastOpener = trigger;
    present(index);
  });

  dialog.querySelector('.fw-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.fw-next').addEventListener('click', () => present((activeIndex + 1) % articles.length));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const area = dialog.getBoundingClientRect();
    if (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (lastOpener?.isConnected) lastOpener.focus({ preventScroll: true });
    lastOpener = null;
  });
})();

(() => {
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 680px)');
  const keyOffsets = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1};

  for (const section of document.querySelectorAll('.fx-story')) {
    const stage = section.querySelector('[data-story-stage]');
    const nav = section.querySelector('[data-step-nav]');
    if (!stage || !nav) continue;
    const tabs = Array.from(nav.querySelectorAll('a'));
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    if (!panels.length || panels.some(panel => !panel)) continue;

    const vertical = !nav.classList.contains('fx-stages-index');
    let active = 0;
    let animation;
    let lastReading;
    function updateAccess() {
      const reading = section.classList.contains('is-reading-story');
      lastReading = reading;
      if (reading) {
        nav.removeAttribute('role');
        nav.removeAttribute('aria-orientation');
      } else {
        nav.setAttribute('role', 'tablist');
        nav.setAttribute('aria-orientation', vertical || !mobile.matches ? 'vertical' : 'horizontal');
      }
      tabs.forEach((tab, i) => {
        const panel = panels[i];
        const selected = i === active;
        tab.dataset.active = panel.dataset.active = String(selected);
        panel.inert = !reading && !selected;
        if (reading) {
          tab.removeAttribute('role');
          tab.removeAttribute('aria-selected');
          tab.removeAttribute('aria-controls');
          tab.removeAttribute('tabindex');
          if (selected) tab.setAttribute('aria-current', 'location');
          else tab.removeAttribute('aria-current');
          panel.removeAttribute('role');
          panel.removeAttribute('aria-hidden');
        } else {
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-selected', String(selected));
          tab.setAttribute('aria-controls', panel.id);
          tab.removeAttribute('aria-current');
          tab.tabIndex = selected ? 0 : -1;
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-hidden', String(!selected));
        }
      });
    }
    function activate(index, animate) {
      const changed = index !== active;
      const reading = section.classList.contains('is-reading-story');
      if (!changed && reading === lastReading) return;
      const focusHidden = !reading && changed && panels[active].contains(document.activeElement);
      active = index;
      updateAccess();
      if (focusHidden) tabs[index].focus({preventScroll: true});
      if (animation) animation.cancel();
      const image = panels[index].querySelector('img');
      if (changed && animate && !reading && !lessMotion.matches && image.animate) {
        animation = image.animate(
          [{opacity: .48, transform: 'scale(1.035)'}, {opacity: 1, transform: 'scale(1)'}],
          {duration: 380, easing: 'ease-out'}
        );
      }
    }

    mobile.addEventListener('change', updateAccess);
    section.classList.add('fx-story-ready');
    updateAccess();
    const story = setupScrollSteps({section, stage, count: tabs.length, activate});
    const syncMode = () => {
      if (section.classList.contains('is-reading-story') !== lastReading) updateAccess();
    };
    syncMode();
    new MutationObserver(syncMode).observe(section, {attributes: true, attributeFilter: ['class']});
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
        event.preventDefault();
        story.go(index);
      });
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else if (event.key in keyOffsets) next = (index + keyOffsets[event.key] + tabs.length) % tabs.length;
        else return;
        event.preventDefault();
        story.go(next);
        tabs[next].focus({preventScroll: true});
      });
    });
    const target = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (target >= 0) requestAnimationFrame(() => story.go(target));
  }
})();

(() => {
  const section = document.getElementById('history');
  const stage = section.querySelector('[data-story-stage]');
  const atlas = stage.querySelector('.fz-geo-atlas');
  const cities = Array.from(atlas.querySelectorAll('input[name="fz-geo-location"]'));

  const cityScroll = setupScrollSteps({
    section,
    stage,
    count: cities.length,
    scrollFocus: atlas,
    activate(index, animate) {
      atlas.classList.toggle('is-instant', !animate);
      cities[index].checked = true;
    }
  });

  cities.forEach((radio, index) => {
    radio.addEventListener('change', () => {
      if (radio.checked) cityScroll.go(index);
    });
  });
})();

/* Each service keeps its own text and image in normal reading order. */
(() => {
  const section = document.querySelector('.capabilities');
  const gallery = section.querySelector('.cap-gallery');
  const guide = section.querySelector('.cap-rule');
  const links = Array.from(section.querySelectorAll('.cap-index a'));
  const entries = Array.from(gallery.querySelectorAll('.cap-entry'));
  const windows = entries.map(entry => entry.querySelector('.cap-window'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let frame = 0;
  let visible = true;

  function clamp(value) {return Math.max(0, Math.min(1, value))}

  function paint() {
    frame = 0;
    const rect = gallery.getBoundingClientRect();
    const height = document.documentElement.clientHeight;
    const guideStyle = getComputedStyle(guide);
    const axis = guideStyle.position === 'sticky' ? parseFloat(guideStyle.top) : height * .52;
    const amount = clamp((axis - rect.top) / Math.max(1, rect.height));
    guide.style.setProperty('--cap-progress', amount.toFixed(4));
    let active = 0;
    entries.forEach((entry, index) => {
      if (entry.getBoundingClientRect().top <= axis) active = index;
      if (reduced.matches) return;
      const image = windows[index];
      const box = image.getBoundingClientRect();
      if (box.bottom < -height * .2 || box.top > height * 1.2) return;
      const position = clamp((height - box.top) / (height + box.height));
      image.style.setProperty('--cap-shift', ((position - .5) * 7).toFixed(2) + '%');
    });
    if (active !== current) {
      if (current >= 0) links[current].removeAttribute('aria-current');
      links[active].setAttribute('aria-current', 'location');
      current = active;
    }
  }
  function requestPaint() {
    if (visible && !frame) frame = requestAnimationFrame(paint);
  }
  section.classList.add('cap-motion');
  paint();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      requestPaint();
    }, {rootMargin:'15% 0px'}).observe(section);
  }
  window.addEventListener('scroll', requestPaint, {passive:true});
  window.addEventListener('resize', requestPaint, {passive:true});
  window.addEventListener('pageshow', requestPaint);
  reduced.addEventListener('change', requestPaint);
  document.fonts?.ready.then(requestPaint);
})();
