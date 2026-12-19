// Rendered at build time. Each URL has its own complete, readable HTML.
const { overview, services } = require('./catalogue.json')
const { masterPlan, masterDate } = require('./master-plan.js')
const footer = require('../footer.html').default
const panorama = require('../assets/services/panorama.webp')
const plates = require.context('../assets/services', false, /\.webp$/)
const picture = name => plates('./' + name + '.webp')
const number = i => String(i + 1).padStart(2, '0')
const shape = i => `<i class="form form-${i % 4}" aria-hidden="true"></i>`

function tabs(current) {
  return `<nav class="sv-tabs" aria-label="Виды услуг">
    ${services.map(({ id, name }, i) => `
      <a id="tab-${id}" href="${current ? id + '.html' : '#stage-' + id}" ${current === id ? 'aria-current="page"' : ''}>
        <span>${number(i)}</span><span${current ? ' class="roll-text"' : ''}>${name}</span>
      </a>`).join('')}
  </nav>`
}

function comparison() {
  return `<section class="comparison" aria-label="Этапы проектирования">
    <div class="compare-screen">
      ${tabs()}
      <div class="compare-grid grid">
        <figure class="evolution" role="img" aria-label="Мастер-план жилого квартала">
          <canvas aria-hidden="true"></canvas>
        </figure>
        ${services.map(({ id, name, summary, link }, i) => `
          <article class="compare-copy" id="stage-${id}" data-step="${i}">
            <h2>${name}</h2>
            <div class="compare-description">
              <p>${summary}</p>
              <a class="rule-link more" href="${id}.html">${link}</a>
            </div>
          </article>`).join('')}
        <div class="compare-dots" hidden>
          ${services.map(({ name }, i) => `<button type="button" aria-label="${name}" tabindex="-1" data-to="${i}"></button>`).join('')}
        </div>
      </div>
    </div>
  </section>`
}

function focusRows(items) {
  return `<ol class="focus-list">${items.map(([name, text], i) => `
    <li>${shape([2,3,0,1][i])}<span>${number(i)}</span>
      <div><h3>${name}</h3><p>${text}</p></div>
    </li>`).join('')}</ol>`
}

function schedule() {
  return `<section class="schedule" aria-labelledby="schedule-title">
    <div class="schedule-screen night" data-night>
      <div class="grid schedule-heading">
        <h2 id="schedule-title">Сроки</h2>
        <p>${overview.note}</p>
      </div>
      <div class="periods">
        ${overview.periods.map(([amount, unit, label], i) => `
          <button type="button" aria-pressed="${i === 0}">
            <strong>${amount}</strong> <span>${unit}</span>
            <span class="period-label">${label}</span>
          </button>`).join('')}
      </div>
      <div class="months" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
    </div>
  </section>`
}

function questions() {
  return `<section class="questions turn-source" aria-labelledby="faq-title">
    <h2 id="faq-title">Возможные вопросы</h2>
    <div class="answers">
      ${overview.faq.map(([question, answer], i) => `
        <details ${i === 0 ? 'open' : ''}>
          <summary>${shape(i)}<span>${question}</span></summary>
          <div class="answer"><p>${answer}</p></div>
        </details>`).join('')}
    </div>
  </section>`
}

function breadcrumbs(service) {
  return `<nav class="crumbs" aria-label="Навигационная цепочка">
    <a class="rule-link" href="index.html">Главная</a> /
    ${service ? `<a class="rule-link" href="services.html">Услуги</a> / <span aria-current="page">${service.name}</span>` : '<span aria-current="page">Услуги</span>'}
  </nav>`
}

function catalogue() {
  return `<div class="sv-hero">
      <div class="sv-hero-frame">
        <img class="sv-hero-plan" src="${panorama}" width="1989" height="1769" alt="Аксонометрия территории" fetchpriority="high">
        <div class="sv-hero-band">
          ${breadcrumbs()}
          <div class="sv-intro grid">
            <h1><span>Услуги</span></h1>
            <div>
              <p><span>${overview.intro[0]}</span></p>
              <a class="rule-link" href="index.html#case-alfa">${overview.intro[1]}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
    ${comparison()}
    <section class="needs grid">
      <h2>Что подготовить для обсуждения</h2>${focusRows(overview.prepare)}
    </section>
    ${schedule()}`
}

function register(title, rows) {
  return `<section class="register">
    <h2 data-reveal>${title}</h2>
    <ol>${rows.map(([name, copy], i) => `
      <li class="grid" data-reveal>
        <span>${number(i)}</span><h3>${name}</h3><p>${copy}</p>
      </li>`).join('')}</ol>
  </section>`
}

function detail(s, index) {
  const title = s.title.split(': ')
  const asset = s.id
  return `<section class="detail-hero">
      <div class="grid title-grid">
        <h1><span>${shape(index)}${title[0]}:</span> ${title[1]}</h1>
        <span aria-hidden="true">${number(index)}</span>
      </div>
      <div class="grid hero-pair">
        <figure><img src="${picture(asset)}" alt="${s.name}" fetchpriority="high"></figure>
        <div><p>${s.when}</p><p>${s.what}</p></div>
      </div>
      ${tabs(s.id)}
    </section>
    <section class="needs grid warm">
      <h2>Когда нужен этот этап</h2>${focusRows(s.needs)}
    </section>
    ${register('Что входит в работу', s.scope)}
    <div class="plates grid">
      ${s.captions.map((caption, i) => `<figure data-reveal>
        <a href="${picture(asset + (i ? '-b' : '-a'))}" aria-label="Увеличить. ${caption}">
          <img loading="lazy" src="${picture(asset + (i ? '-b' : '-a'))}" alt="${caption}">
        </a><figcaption>${caption}</figcaption>
      </figure>`).join('')}
    </div>
    <section class="outputs night" data-night>
      <div class="grid">
        <h2 data-reveal>Что получает заказчик</h2><p data-reveal>${s.takeaway}</p>
      </div>
      <dl class="facts">${s.results.map(([value, name], i) => `
        <div data-reveal><dt>${shape(i)}${name}</dt><dd>${value}</dd></div>`).join('')}
      </dl>
    </section>
    ${register('Что нужно на входе', s.inputs)}
    <section class="limits warm">
      <h2 data-reveal>Граница этапа</h2>
      <div class="grid">${s.limits.map(([name, copy], i) => `
        <div data-reveal>
          <h3>${shape(index + i)}${name}</h3>
          <p>${copy}</p>
        </div>`).join('')}</div>
    </section>
    <dialog class="zoom" aria-label="Иллюстрация">
      <button type="button" aria-label="Закрыть"></button>
      <img alt=""><p></p>
    </dialog>`
}

function durationSection(s, index) {
  const next = services[index + 1]
  return `<section class="detail-date turn-source">
    <div class="grid">
      <h2>Сроки</h2>
      <p>${s.duration[0]}</p>
      <p>${s.duration[1]}</p>
    </div>
    <div class="next-stage">
      <a class="rule-link more" href="${next ? next.id : 'services'}.html">${next ? next.name : 'Услуги'}</a>
    </div>
  </section>`
}

module.exports = ({ htmlWebpackPlugin }) => {
  const index = services.findIndex(s => s.id === htmlWebpackPlugin.options.page)
  const service = services[index]
  const master = service?.id === 'master-plan'
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${service ? service.when : overview.intro[0]}">
  <title>${service ? service.name : 'Услуги'} — ФЗ</title>
  <link rel="icon" href="${require('../assets/favicon.svg')}" type="image/svg+xml">
  <link rel="preload" href="${require('../assets/fonts/onest-medium.woff')}" as="font" type="font/woff" crossorigin>
  <link rel="preload" href="${require('../assets/fonts/onest-semibold.woff')}" as="font" type="font/woff" crossorigin>
</head>
<body id="top" class="${master ? 'detail master-plan' : service ? 'detail' : 'catalogue'}">
<a class="skip" href="#main">К содержанию</a>
<header class="mast${master ? ' is-dark' : ''}">
  <a class="brand" href="index.html" aria-label="Форма следует за функцией — на главную"><span class="brand-sign" aria-hidden="true"></span></a>
  <nav class="mast-links" aria-label="Основная навигация">
    <a href="services.html" aria-current="${service ? 'location' : 'page'}">услуги</a>
    <a href="index.html#case-alfa">проекты</a>
    <a href="index.html#partners">команда</a>
    <a href="index.html#history">история</a>
  </nav>
  <a class="mast-cta" href="brief.html">Обсудить задачу</a>
</header>
<main id="main">
  ${master ? masterPlan(service, services) : service ? breadcrumbs(service) + detail(service, index) : catalogue()}
</main>
<div class="turn">
  ${master ? masterDate(service) : service ? durationSection(service, index) : questions()}
  <div class="turn-mask night">
    <div class="turn-line" aria-hidden="true"></div>
    ${footer}
  </div>
</div>
</body></html>`
}
