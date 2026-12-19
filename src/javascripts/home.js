import {createGlobe} from './globe.js'

// Only text links roll. The second line is decorative, so assistive
// technology reads a single label and the link's hit area stays fixed.
for (const link of document.querySelectorAll('.mast-links a, .mast-cta, .rule-link, .fx-stage-copy a, .fz-method-link, .fw-contact-link')) {
  const roll = document.createElement('span');
  const label = document.createElement('span');
  label.textContent = link.textContent.trim();
  const next = label.cloneNode(true);
  next.setAttribute('aria-hidden', 'true');
  roll.className = 'nav-roll';
  roll.append(label, next);
  link.replaceChildren(roll);
}

/* Each chapter follows the document scroll. On short viewports all entries flow normally. */
const setupScrollSteps = (() => {
  const chapters = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const services = document.getElementById('services');
  let scheduled = false;
  let resizing = false;

  function viewport() {
    return document.documentElement.clientHeight || window.innerHeight;
  }

  function measure(chapter) {
    const {section, stage, count} = chapter;
    chapter.top = 0;
    section.style.setProperty('--fz-pin-top', chapter.top + 'px');
    section.classList.remove('is-scroll-story', 'is-reading-story', 'is-linked', 'before-intro');
    section.classList.add('is-measuring-story');
    const compactHeight = Math.ceil(stage.getBoundingClientRect().height);
    const available = viewport() - chapter.top;
    // On short screens let the intro pass before pinning the globe and its controls.
    chapter.pinned = !reduced.matches && (Boolean(chapter.scrollFocus) || compactHeight <= available + 1);
    const focusMap = chapter.pinned && chapter.scrollFocus && compactHeight > available;
    if (focusMap) {
      chapter.top -= Math.ceil(compactHeight - available);
      section.style.setProperty('--fz-pin-top', chapter.top + 'px');
    }
    chapter.stride = Math.min(472, Math.max(220, 4 * Math.round(available * .57 / 4)));
    const linked = !chapter.scrollFocus && chapter.pinned && services.classList.contains('scrub');
    chapter.lead = linked ? Math.round(available * 1.48) : 0;
    section.classList.toggle('is-linked', linked);
    section.style.setProperty('--fz-travel', chapter.lead + (count - 1) * chapter.stride + 'px');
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

  // The stages share the last viewport of services. Start with the same full
  // rule, rotate it, then move it above the heading before revealing the list.
  function introduce({section, lead}, top) {
    section.classList.toggle('before-intro', top > 0);
    if (top > 0) return;
    const p = Math.min(1, -top / lead);
    const ease = (a,b) => {
      const t = Math.max(0, Math.min(1, (p-a)/(b-a)));
      return t*t*(3-2*t);
    };
    section.style.setProperty('--rotation', (180*ease(0,.42)) + 'deg');
    section.style.setProperty('--lift', ease(.34,.59));
    section.style.setProperty('--paper-fade', 1-ease(.03,.52));
    section.style.setProperty('--heading-in', ease(.5,.645));
    section.style.setProperty('--list-in', ease(.645,.765));
    section.style.setProperty('--number-in', ease(.765,.88));
    section.style.setProperty('--photo-in', ease(.88,1));
  }

  function refresh(chapter, motion) {
    const position = chapter.section.getBoundingClientRect();
    const progress = (chapter.top - position.top - chapter.lead) / chapter.stride;
    if (chapter.scrub && position.top < viewport() * 1.4 && position.bottom > -viewport() * .4) {
      const current = chapter.pinned ? progress : chapter.index;
      chapter.scrub(Math.max(0, Math.min(chapter.count - 1, current)));
    }
    if (!chapter.pinned && chapter.scrollFocus) {
      if (chapter.index === -1) setIndex(chapter, 0, false);
      return;
    }
    if (chapter.lead) introduce(chapter, position.top);
    let index = 0;
    if (position.bottom <= chapter.top) {
      index = chapter.count - 1;
    } else if (position.top <= viewport()) {
      if (chapter.pinned) {
        index = Math.round(progress);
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

  return function ({section, stage, count, activate, scrub, scrollFocus = null}) {
    const chapter = {section, stage, count, activate, scrub, scrollFocus, index: -1,
      markers: Array.from(section.querySelectorAll('[data-story-step]'))};
    chapters.push(chapter);
    measure(chapter);
    refresh(chapter, false);
    return {
      go(index) {
        if (!Number.isInteger(index) || index < 0 || index >= count) return;
        if (!chapter.pinned && chapter.scrollFocus) {
          setIndex(chapter, index, true);
          chapter.scrub?.(index);
          return;
        }
        const offset = chapter.pinned
          ? section.getBoundingClientRect().top - chapter.top + chapter.lead + index * chapter.stride
          : chapter.markers[index].getBoundingClientRect().top - readingLine(chapter);
        setIndex(chapter, index, true);
        window.scrollTo({top: window.scrollY + offset, behavior: 'instant'});
        schedule(false);
      }
    };
  };
})();

(() => {
  const mast = document.querySelector('.mast');
  const clients = document.getElementById('clients');
  const navLinks = [...mast.querySelectorAll('.mast-links a')];
  const navigationSections = ['services','stages','history','partners'].map(id => ({
    element: document.getElementById(id),
    link: navLinks.find(link => link.hash === '#' + (id === 'stages' ? 'services' : id))
  }));
  let pending = false;
  let previousY = window.scrollY;
  const flight = document.querySelector('.flight-stage');
  const darkSections = [clients, document.getElementById('history'), flight];
  function renderScroll() {
    pending = false;
    const top = mast.offsetHeight;
    const height = document.documentElement.clientHeight;
    const y = Math.max(0, window.scrollY);
    if (y === 0 || y !== previousY) mast.classList.toggle('is-rising', y > 0 && y < previousY);
    previousY = y;
    mast.classList.toggle('is-dark', darkSections.some(section => {
      if (section === flight && !flight.classList.contains('dark')) return false;
      const area = section.getBoundingClientRect();
      return area.top <= top / 2 && area.bottom > top / 2;
    }));
    const line = top + Math.min(height * .2, 130);
    const active = navigationSections.find(({element}) => {
      const area = element.getBoundingClientRect();
      return area.top <= line && area.bottom > line;
    });
    const current = document.querySelector('.fw-dialog[open]') ? navLinks[1] : active?.link;
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function queueScroll() { if (!pending) {pending=true;requestAnimationFrame(renderScroll);} }
  new MutationObserver(queueScroll).observe(document.querySelector('.fw-dialog'), {attributes:true, attributeFilter:['open']});
  window.addEventListener('scroll',queueScroll,{passive:true});
  window.addEventListener('resize',queueScroll,{passive:true});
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

    const vertical = nav.classList.contains('fx-stages-index');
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
    else if (location.hash === '#' + section.id) requestAnimationFrame(() => story.go(0));
    document.querySelectorAll('a[href="#stages"]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
        event.preventDefault();
        story.go(0);
        tabs[0].focus({preventScroll:true});
      });
    });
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
    scrub: createGlobe(atlas),
    activate(index) {
      cities[index].checked = true;
    }
  });

  cities.forEach((radio, index) => {
    radio.addEventListener('change', () => {
      if (radio.checked) cityScroll.go(index);
    });
  });
})();
