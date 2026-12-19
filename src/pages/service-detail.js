const plates = require.context('../assets/services', false, /\.webp$/)
const picture = name => plates('./' + name + '.webp')
const covers = {
  'master-plan': ['master', 1144, 845, 'Мастер-план жилого квартала с двором, проездами и пешеходными связями'],
  sketch: ['sketch', 1098, 779, 'Аксонометрический эскиз квартала с жилыми корпусами'],
  project: ['project', 1800, 687, 'План здания с цветной схемой инженерных сетей'],
  working: ['working', 1800, 687, 'Рабочие чертежи с планами и разрезами здания']
}
const number = i => String(i + 1).padStart(2, '0')
const mark = i => `<i class="form form-${i}" aria-hidden="true"></i>`
const workShape = i => mark((i+3)%4)

function hero(service, services) {
  const [asset, width, height, alt] = covers[service.id]
  const requirement = service.id === 'master-plan'
    ? 'Необходимо оценить возможности участка, сравнить варианты застройки и выбрать направление дальнейшего проектирования'
    : service.when
  return `<section class="mp-hero">
    <div class="mp-hero-pin">
      <div class="mp-lead night" data-night>
        <div class="mp-lead-copy">
          <nav class="crumbs" aria-label="Навигационная цепочка">
            <a class="rule-link" href="index.html">Главная</a> /
            <a class="rule-link" href="services.html">Услуги</a> /
          </nav>
          <div class="mp-intro">
            <nav class="mp-services" aria-label="Виды услуг">
              ${services.map(({id,name}, i) => `<a href="${id}.html" ${id===service.id ? 'aria-current="page"' : ''}>
                <span>${number(i)}</span><span class="roll-text">${name}</span></a>`).join('')}
            </nav>
            <h1>${service.name}</h1>
          </div>
          <dl class="mp-summary">
            <div><dt>Что нужно</dt><dd>${requirement}</dd></div>
            <div><dt>Что делаем</dt><dd>${service.what}</dd></div>
          </dl>
        </div>
      </div>
      <figure class="mp-plan">
        <img src="${picture(asset)}" width="${width}" height="${height}" fetchpriority="high" alt="${alt}">
      </figure>
    </div>
  </section>`
}

function conditions(s) {
  const [asset] = covers[s.id]
  const order = s.id === 'master-plan' ? [0,2,1] : [0,1,2]
  const view = (src, i) => `<figure class="mp-photo">
    <a href="${src}" aria-label="Увеличить. ${s.captions[i]}">
      <img src="${src}" alt="${s.captions[i]}" loading="lazy">
    </a>
    <figcaption data-reveal>${s.captions[i]}</figcaption>
  </figure>`
  const note = (idx, n) => `<div class="mp-condition mp-condition-${n}">
    <div><h3>${s.needs[idx][0]}</h3><p>${s.needs[idx][1]}</p></div>
    <span aria-hidden="true">${number(n-1)}</span>
  </div>`
  return `<section class="mp-conditions grid">
    <h2 class="mp-title" data-reveal>Условия для этапа</h2>
    ${view(picture(asset+'-a'),0)}
    ${note(order[0],1)}
    ${note(order[1],2)}
    ${view(picture(asset+'-b'),1)}
    ${note(order[2],3)}
  </section>`
}

// Outgoing content remains pinned underneath the incoming paper.
function chapter(previous, name, content) {
  return `<div class="mp-chapter mp-${name}">
    ${previous}
    <section class="mp-scroll">
      <div class="mp-stage">
        <div class="mp-paper">${content}</div>
        <div class="mp-axis" aria-hidden="true"></div>
      </div>
    </section>
  </div>`
}

function work(s) {
  return `<div class="mp-work-inner">
    <h2 class="mp-label"><span class="mp-emblem">${s.scope.map((_,i) => workShape(i)).join('')}</span>Что входит в работу</h2>
    <ol class="mp-rows">
      ${s.scope.map(([name, text], i) => `<li>
        <button type="button" class="mp-choose" aria-label="${number(i)}. ${name}" aria-controls="mp-step-${i}"></button>
        <span class="mp-small" aria-hidden="true"><span>${number(i)}</span>${name}</span>
        <div class="mp-expanded" id="mp-step-${i}">
          <h3><span>${number(i)}</span>${workShape(i)}<span>${name}</span></h3>
          <p>${text}</p>
        </div>
      </li>`).join('')}
    </ol>
    <div class="mp-guide" aria-hidden="true"><i></i><i></i></div>
  </div>`
}

function results(s) {
  const metrics = s.id === 'master-plan' ? [
    ['до 4','Вариантов<br> планировочной схемы'],
    ['ТЭП','Для сравнения<br> вариантов'],
    ['1','Схема предварительных<br> инженерных сетей']
  ] : s.results
  return `<section class="mp-results">
    <div class="mp-result-pin">
      <div class="mp-result-content grid">
        <h2 class="mp-label" data-reveal>${mark(2)}Что получает заказчик</h2>
        <p data-reveal>${s.takeaway.replace('варианта застройки','варианта<br> застройки')}</p>
        <dl class="mp-stats">
          ${metrics.map(([value, name]) => `<div data-reveal>
            <dt>${name}</dt><dd>${value}</dd>
            <dd class="mp-sight" aria-hidden="true"></dd>
          </div>`).join('')}
        </dl>
      </div>
    </div>
  </section>`
}

function inputs(s) {
  return `<section class="mp-stack night" data-night>
    <h2 class="mp-label" data-reveal>${mark(2)}Что нужно на входе</h2>
    ${s.inputs.map(([name,text], i) => `<article>
      <div>${mark([0,3,1,2][i])}
        <h3${name.length > 32 ? ' class="mp-long"' : ''}>${name.replace(/^(\S+) (\S+)$/,'$1<br>$2')}</h3>
        <p>${text}</p>
      </div>
    </article>`).join('')}
  </section>`
}

function limits(s) {
  return `<div class="mp-limits grid">
    <h2 class="mp-title">Границы этапа</h2>
    ${s.limits.map(([label, text],i) => `<div>
      <h3>${mark(0)}${i ? label : 'Что этап не заменяет'}</h3>
      <p>${text}</p>
    </div>`).join('')}
  </div>`
}

exports.serviceDetail = (s, services) => `
  ${hero(s, services)}
  ${chapter(conditions(s), 'work', work(s))}
  ${results(s)}
  ${chapter(inputs(s), 'boundary', limits(s))}
  <dialog class="zoom" aria-label="Иллюстрация">
    <button type="button" aria-label="Закрыть"></button>
    <img alt=""><p></p>
  </dialog>`

exports.serviceDate = s => `<section class="mp-date turn-source grid">
  <h2 class="mp-title" data-reveal>Срок</h2>
  <p data-reveal>${s.duration[0].replace(' / ', ' /<br> ')}</p>
  <p data-reveal>${s.duration[1]}</p>
</section>`
