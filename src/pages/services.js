// Rendered at build time. Each URL has its own complete, readable HTML.
const { overview, services } = require('./catalogue.json')
const { serviceDetail, serviceDate } = require('./service-detail.js')
const footer = require('../footer.html').default
const panorama = require('../assets/services/panorama.webp')
const number = i => String(i + 1).padStart(2, '0')
const shape = i => `<i class="form form-${i % 4}" aria-hidden="true"></i>`

function tabs() {
  return `<nav class="sv-tabs" aria-label="Виды услуг">
    ${services.map(({ id, name }, i) => `
      <a id="tab-${id}" href="#stage-${id}">
        <span>${number(i)}</span><span>${name}</span>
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

function breadcrumbs() {
  return `<nav class="crumbs" aria-label="Навигационная цепочка">
    <a class="rule-link" href="index.html">Главная</a> /
    <span aria-current="page">Услуги</span>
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
              <a class="rule-link" href="projects.html">${overview.intro[1]}</a>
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

module.exports = ({ htmlWebpackPlugin }) => {
  const service = services.find(s => s.id === htmlWebpackPlugin.options.page)
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${service ? service.when : overview.intro[0]}">
  <title>${service ? service.name : 'Услуги'} — ФЗ</title>
  <link rel="icon" href="${require('../assets/favicon.png')}" type="image/png" sizes="64x64">
  <link rel="icon" href="${require('../assets/favicon.svg?v=2')}" type="image/svg+xml" sizes="any">
  <link rel="preload" href="${require('../assets/fonts/onest-medium.woff')}" as="font" type="font/woff" crossorigin>
  <link rel="preload" href="${require('../assets/fonts/onest-semibold.woff')}" as="font" type="font/woff" crossorigin>
</head>
<body id="top" class="${service ? 'detail ' + service.id : 'catalogue'}">
<a class="skip" href="#main">К содержанию</a>
<header class="mast${service ? ' is-dark' : ''}">
  <a class="brand" href="index.html" aria-label="Форма следует за функцией — на главную"><span class="brand-sign" aria-hidden="true"></span></a>
  <nav class="mast-links" aria-label="Основная навигация">
    <a href="services.html" aria-current="${service ? 'location' : 'page'}">услуги</a>
    <a href="projects.html">проекты</a>
    <a href="team.html">команда</a>
  </nav>
  <a class="mast-cta" href="brief.html">Обсудить задачу</a>
</header>
<main id="main">
  ${service ? serviceDetail(service, services) : catalogue()}
</main>
<div class="turn">
  ${service ? serviceDate(service) : questions()}
  <div class="turn-mask night">
    <div class="turn-line" aria-hidden="true"></div>
    ${footer}
  </div>
</div>
</body></html>`
}
