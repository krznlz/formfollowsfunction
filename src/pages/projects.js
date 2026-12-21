// Compiled to independent HTML documents, including their captions and legends.
const { projects, images } = require('./portfolio.json')
const sizes = require('./image-sizes.json')
const list = require('./project-list.json').map(record => ({ ...projects[record.n - 1], ...record }))
const footer = require('../footer.html').default
const files = require.context('../assets/projects', false, /\.(svg|jpg)$/)
const url = key => files('./FZ-' + key + '.' + sizes[key][2])
const paper = require('../assets/FZ-portfolio.pdf')
const no = n => String(n).padStart(2, '0')
const seq = (prefix,a,b) => Array.from({length:b-a+1},(_,i) => prefix+'-'+no(a+i))
const shape = mark => `<i class="symbol ${mark}" aria-hidden="true"></i>`
const plus = '<i class="go" aria-hidden="true"></i>'
const heading = (s, id='') => `<h2 ${id ? 'id="'+id+'"' : ''} data-rise>${s}</h2>`
const lead = s => `<p class="lead" data-rise>${s}</p>`
const jump = (id,label) => `<a class="jump" href="#${id}" aria-label="${label}"><span></span></a>`

function pic(key, high=false, decorative=false, source=key) {
  const [w,h] = sizes[source]
  return `<img src="${url(source)}" width="${w}" height="${h}" alt="${decorative?'':images[key].title}"
    ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`
}
function crumbs(p) {
  return `<nav class="crumbs" aria-label="Навигационная цепочка">
    <a class="rule-link" href="index.html">Главная</a> /
    ${p?'<a class="rule-link" href="projects.html">Проекты</a> /':''}
    <span aria-current="page">${p?p.title:'Проекты'}</span>
  </nav>`
}
function legend(key,showNote=true) {
  const {legend=[],note} = images[key]
  return (legend.length ? `<ul class="legend">${legend.map(([color,name]) =>
    `<li><b style="--swatch:${color}"></b>${name}</li>`).join('')}</ul>` : '') +
    (showNote&&note?`<p class="footnote">${note}</p>`:'')
}
function plate(key,high=false,source=key) {
  const {labels=[]} = images[key]
  const [w,h] = sizes[key]
  const anchors = labels.filter(label => label.length>3)
  const lines = anchors.length ? `<svg aria-hidden="true" class="leaders" viewBox="0 0 ${w} ${h}">
    ${anchors.map(([,x,y,a,b])=>`<line x1="${x*w}" y1="${y*h}" x2="${a*w}" y2="${b*h}"/><circle cx="${a*w}" cy="${b*h}" r="3"/>`).join('')}</svg>`:''
  return `<div class="plate ${key.startsWith('p17')?'numbered':''}">${pic(key,high,false,source)}${lines}
    ${labels.map(([s,x,y])=>`<span class="pin" style="left:${x*100}%;top:${y*100}%">${s}</span>`).join('')}
  </div>`
}
function figure(key,style='',caption=true) {
  return `<figure class="image ${style}" data-rise>
    ${plate(key)}<figcaption>${caption?`<strong>${images[key].title}</strong>`:''}${legend(key)}</figcaption>
  </figure>`
}
// The three moving parts share the 40 × 40 viewBox of the original Figma icon.
const folder = `<svg class="folder" viewBox="0 0 40 40" width="40" height="40" fill="currentColor" aria-hidden="true">
  <path d="M5 29.375V13.125H13.125L15.625 15.625H35V29.375Z"/>
  <g class="folder-sheets">
    <g class="folder-back">
      <path d="M18.125 9.375H27.5L31.875 13.75V23.75H18.125Z" fill="var(--cover)" stroke="currentColor" stroke-width="1.625"/>
      <path d="M26.6875 9.375V14.5625H31.875V13.75L27.5 9.375Z"/>
    </g>
    <path d="M18.125 9.375H27.5L31.875 13.75V23.75H18.125Z" fill="var(--cover)" stroke="currentColor" stroke-width="1.625"/>
    <path d="M26.6875 9.375V14.5625H31.875V13.75L27.5 9.375ZM20.625 12.1875H24.8125V13.75H20.625ZM20.625 17.1875H29.375V18.75H20.625Z"/>
  </g>
  <path class="folder-front" d="M5 29.375V15.625H35V29.375H5Z"/>
</svg>`
const destinations = list.filter(p => !p.layout)
// Use the full-size view for both layers of the card, including the architecture filter.
const cardSource = key => sizes[key + '-hd'] ? key + '-hd' : key
const bracket = value => `<span class="bracket"><span aria-hidden="true">[</span>${value}<span aria-hidden="true">]</span></span>`
function tile(p,i) {
  // A usable static link also works for the eight preview cards without JS.
  const path = p.layout ? destinations[i % destinations.length] : p
  return `<a class="tile" ${p.layout?'data-preview':''} ${p.n===12?'data-arch="'+url(cardSource('p17-04'))+'" data-arch-alt="'+url(cardSource('p17-01'))+'"':''}
      data-kind="${p.n===12?'block disk':p.mark}" href="${path.id}.html" data-rise>
    <div class="tile-shot">${pic(p.cover,i<2,true,cardSource(p.cover))}${pic(p.alt,false,true,cardSource(p.alt))}</div>
    <div class="tile-info">
      <span class="serial">${no(i+1)}</span>
      <h2>${p.title}</h2>
      <span class="discipline">${shape(p.mark)}${p.n===12?'Архитектура и сети':p.type}</span>
      <span class="place">${p.city}</span>
      <time datetime="${p.year}">${bracket(p.year)}</time>${plus}
    </div>
  </a>`
}
function directory() {
  return `<section class="collection" id="all" aria-labelledby="all-title">
    ${crumbs()}<h1 id="all-title" class="visually-hidden">Проекты</h1>
    <div class="tools" hidden>
      <div class="filters" role="group" aria-label="Направление">
        ${[['all','Все'],['diamond','Градостроительство'],['disk','Архитектура'],['block','Инженерные сети']].map(([key,title],i)=>
          `<button data-filter="${key}" aria-pressed="${!i}">${i?shape(key):''}<span>${title}</span></button>`).join('')}
        <i class="index-rule" aria-hidden="true"></i>
      </div>
      <button class="view" aria-pressed="false" aria-label="Показывать списком"><i aria-hidden="true"></i><span>Списком</span></button>
    </div>
    <div class="shelf">${list.map(tile).join('')}</div>
  </section>
  <div class="page-turn portfolio-end">
    <section class="chapter folio paper" id="portfolio" aria-labelledby="folio-title">
      <div class="folio-heading team-grid">
        <h2 id="folio-title">Все проекты<br>в одном файле</h2>
        <p class="folio-copy">Собрали проектные материалы, схемы и&nbsp;визуализации в&nbsp;PDF. Скачайте портфолио, чтобы подробнее изучить работы, поделиться ими с&nbsp;коллегами или распечатать для&nbsp;обсуждения.</p>
      </div>
      <div class="folio-tray">
        <div class="folio-strip" aria-hidden="true">
          ${list.map((p,i)=>`<div class="folio-leaf">
            <div class="folio-art">${pic(p.cover,false,true)}</div>
            <span class="folio-index">${shape(p.mark)}${no(i+1)}</span>
          </div>`).join('')}
          <span class="folio-count">[<span>00</span> / ${no(list.length)}]</span>
          <i class="folio-needle"></i>
        </div>
        <div class="folio-action">
          <span class="folio-meta">${list.length} проектов ${bracket('4,4 МБ')}</span>
          <a class="download" href="${paper}" download="FZ-portfolio.pdf">
            ${folder}<span class="roll-text">Скачать PDF</span>
          </a>
        </div>
      </div>
    </section>
    ${turn()}
  </div>`
}
function turn() {
  return `<div class="turn-panel ink"><span class="edge" aria-hidden="true"></span>${footer}</div>`
}
function facts(p,subject=p.sub) {
  return `<section class="chapter facts team-grid" id="about">
    <div class="project-data" data-rise>
      <h2>${shape(p.mark)}${p.type}</h2>
      <dl><div><dt>Город</dt><dd>${p.city}</dd></div><div><dt>Год</dt><dd>${p.year}</dd></div><div><dt>Стадия</dt><dd>Концепция</dd></div></dl>
    </div>
    <div class="argument">${subject?`<h3 data-rise>${subject}</h3>`:''}${lead(p.intro)}</div>
  </section>`
}
function sequence(title,keys,copy=[],mode='') {
  // All plates remain in the document for printing and for readers without motion.
  return `<section class="sequence ${mode}" data-series>
    <div class="sequence-inner team-grid">
      <div class="step-copy">
        <h2>${title}</h2>
        <div class="step-controls" role="group" aria-label="Этапы" hidden>
          ${keys.map((k,i)=>`<button aria-label="${images[k].title}" aria-pressed="${i===0}" data-frame="${i}">${no(i+1)}</button>`).join('')}
        </div>
      </div>
      ${keys.map((key,i)=>`<figure class="step ${i?'':'active'}">
        <div class="step-visual">${plate(key)}</div>
        <figcaption><h3>${images[key].title}</h3>${copy[i]?`<p>${copy[i]}</p>`:''}${legend(key)}</figcaption>
      </figure>`).join('')}
    </div>
  </section>`
}
function article(p) {
  return `<div class="article-title"><h1>${p.title}</h1>
    <p>${shape(p.mark)}${p.city} ${bracket(p.year)}</p>
  </div>`
}
function sectionText(title,description) {
  return `<div class="team-grid story-heading">${heading(title)}${lead(description)}</div>`
}
function group(g) {
  const icons=g.keys[0]==='p11-33'
  return `<section class="atlas-group ${icons?'icon-key':''}">
    <h3>${g.title}</h3>
    <div class="atlas-spread plate-count-${g.keys.length}">${g.keys.map(k=>figure(k)).join('')}</div>
  </section>`
}
function archive(title,groups) {
  return `<details class="atlas"><summary>${title}<span aria-hidden="true"></span></summary>
    ${groups.map(group).join('')}</details>`
}
function split(keys,style='') {
  return `<div class="spread team-grid ${style}">${keys.map(k=>figure(k,'',false)).join('')}</div>`
}

function mapStory(id,title,keys,svg,notes=[]) {
  const ruled=['bypass','circles','transit'].includes(id)
  const labels={transit:['Узлы','Кольца','Улицы','Транспорт'],circles:['Радиусы','Связи центров','Зелёный пояс']}
  const marks=['disk','diamond','block','pentagon','triangle','hexagon','trapezoid']
  const pins=(images[keys[0]].labels||[]).map(([text,x,y],i)=>
    `<span class="pin" data-layer="0 99 ${.15+.16*i}" style="left:${100*x}%;top:${100*y}%">${text}</span>`).join('')
  function control(i){
    if(!ruled)return shape(marks[i])+no(i+1)
    return labels[id]?.[i]||no(i+1)
  }
  return `<section class="map-story ${['transit','context','districts'].includes(id)?'paper':''}" data-map="${id}"
            aria-label="${title||images[keys[0]].title}">
    <div class="map-stage team-grid">
      ${title?`<h2>${title}</h2>`:''}
      <div class="map-window" role="img" aria-label="${images[keys[0]].title}" hidden>${svg}${pins}</div>
      <div class="map-controls${ruled?' rule-tabs':''}" role="group" aria-label="Этапы" hidden>
        ${keys.map((key,i)=>`<button type="button" aria-label="${images[key].title}">${control(i)}</button>`).join('')}
      </div>
      <div class="map-notes">
        ${keys.map((key,i)=>`<figure class="map-step">
          ${plate(key)}
          <figcaption>
            ${id==='bypass'?'':`<h3>${images[key].title}</h3>`}
            ${notes[i]?`<p>${notes[i]}</p>`:''}${legend(key)}
          </figcaption>
        </figure>`).join('')}
      </div>
    </div>
  </section>`
}

function neighbourhood() {
  const diagrams=['p09a-35','p09a-57','p09a-58','p09a-88']
  const tabs=['Методика исследования','Плотность застройки','Планировка квартала','Охрана наследия']
  return `<section class="decisions cover-next">
    <div class="decision-stage">
      <h2>Решения для кварталов</h2>
      <div class="logic-tabs rule-tabs" role="tablist" aria-label="Решения для кварталов" hidden>${tabs.map((text,i)=>
        `<button type="button" role="tab" id="decision-${i}" aria-controls="graph-${i}">${text}</button>`).join('')}</div>
      <div class="logic-sheets">
        ${diagrams.map((key,i)=>`<figure class="logic-sheet" role="tabpanel" aria-labelledby="decision-${i}" id="graph-${i}">
          <figcaption>${images[key].title}</figcaption>
          <div class="logic-graph graph-${i}">
            <svg aria-hidden="true"></svg>
            ${images[key].labels.map(([text],j)=>`<span>${j===(i?0:4)?shape('diamond'):''}${text}</span>`).join('')}
          </div>${legend(key)}
        </figure>`).join('')}
      </div>
    </div>
  </section>`
}

// The contour and the six links share their registration points.
function studies(p,drawingSvg){
  const first=n=>'p09a-'+no(n)
  const find=n=>p.groups.find(group=>group.keys[0]===first(n))
  const topics=[
    [5],[11],[36],[42],[59],[68,76,84]
  ].map((ids,index)=>{
    const groups=ids.map(find)
    return {
      id:'study-'+index,
      title:ids.length===1?groups[0].title:'Реновация жилой застройки',
      groups:groups.map(g=>({...g,keys:g.keys.filter(k=>!/^p09a-6[3-6]$/.test(k))}))
    }
  })
  const corners=[[50,0],[100,40],[80,100],[50,100],[20,100],[0,40]]
  const drawing=k=>`<figure>${plate(k)}<figcaption>${images[k].title}${legend(k)}</figcaption></figure>`
  function panel(id,title,content){
    return `<dialog id="${id}" class="study-panel" aria-labelledby="${id}-title">
      <header><h2 id="${id}-title">${title}</h2>
        <form method="dialog"><button type="submit" autofocus>Закрыть<i aria-hidden="true"></i></button></form>
      </header>
      <div class="study-content">${content}</div>
    </dialog>`
  }
  return `<section class="study-index paper cover-next" aria-labelledby="study-title">
    <div class="index-stage">
      ${drawingSvg}
      <h2 id="study-title">Чертежи и исследования кварталов</h2>
      <div class="study-outline">
        <svg aria-hidden="true"><path pathLength="1"/></svg>
        ${topics.map(({id,title},i)=>`<button type="button" data-open="${id}" aria-haspopup="dialog"
          style="left:${corners[i][0]}%;top:${corners[i][1]}%">${shape('block')}<span>${plus}<span>${title}</span></span></button>`).join('')}
      </div>
    </div>
  </section>
  ${topics.map(({id,title,groups})=>panel(id,title,groups.map(g=>`
    ${groups.length>1?`<h3>${g.title}</h3>`:''}
    <div class="drawing-set">${g.keys.map(drawing).join('')}</div>`).join(''))).join('')}
`
}

function ruledFacts(p) {
  return `<section class="river-facts team-grid" id="about">
    <p data-rise>${p.intro}</p>
    <h2 data-rise>${shape(p.mark)}${p.type}</h2>
    <dl>
      <div><dt>Город</dt><dd>${p.city}</dd></div>
      <div><dt>Год</dt><dd>${p.year}</dd></div>
      <div><dt>Стадия</dt><dd>Концепция</dd></div>
    </dl>
  </section>`
}

function selenga(p,maps) {
  const ring=['p09b-04','p09b-01','p09b-02','p09b-03']
  const title=p.title.split(/ (?=Улан|между)/).map(line=>`<span>${line}</span>`).join(' ')
  return `<div class="river-intro">
  <header class="river-open ink">
    <div class="river-picture">${pic('r09-01',true)}</div>
    ${crumbs(p)}
    <div class="article-title">
      <div class="river-heading"><h1>${title}</h1>${jump('about','О проекте')}</div>
      <p>${shape(p.mark)}${p.city} ${bracket(p.year)}</p>
    </div>
  </header>
  ${ruledFacts(p)}
  <div class="river-detail team-grid">
    <figure data-rise>${plate('r09-02')}</figure>
    <div><h4 data-rise>${images['r09-02'].title}</h4>${legend('r09-01')}</div>
  </div>
  </div>
  <div class="route-turn"><div class="route-stage">
  ${mapStory('bypass','',ring,maps.bypass,[
    'У реки сходятся дороги из пригородов. Здесь транзит смешивается с короткими поездками между кварталами',
    'Внутри городского контура выделяем историческое ядро. За его пределы можно вынести часть пересадок',
    'Новая дуга соединит выезды из города. По ней можно будет попасть из одного пригорода в другой, минуя центр',
    'Существующие дороги и новая дуга складываются во внешний обход'
  ])}
  ${mapStory('transit','Маршруты и улицы',seq('p09b',5,8),maps.transit,[
    '', 'Ближнее кольцо огибает старые кварталы. Дальнее связывает районные центры',
    'От магистралей к набережной идут короткие поперечные улицы',
    'На кольце можно пересесть с пригородного автобуса на городской маршрут'
  ])}
  <i class="plan-axis" aria-hidden="true"></i>
  </div></div>
  <section class="shore">
    <div class="shore-stage team-grid">
      <p>От проезда между домами путь идёт через площадь к набережной. Деревья отделяют прогулочную полосу от проезжей части, а разрывы между кронами открывают вид на реку</p>
      ${['p09a-01','p09a-02'].map(k=>`<figure>${plate(k)}<figcaption>${images[k].title}${legend(k)}</figcaption></figure>`).join('')}
    </div>
  </section>
  <div class="bank-zone">
    <div class="bank-pan" role="region" aria-label="Поперечный профиль и план набережной">
      ${['p09a-03','p09a-04'].map((key,i)=>`<figure class="bank" role="img" aria-label="${images[key].title}">
        ${maps.bank[i]}
        ${(images[key].labels||[]).map(([text,x,y])=>`<span class="pin" style="left:${100*x}%;top:${100*y}%">${text}</span>`).join('')}
      </figure>`).join('')}
    </div>
  </div>
  <div class="plan-turn paper"><div class="plan-stage">
  ${mapStory('context','',seq('p09a',19,24),maps.context)}
  ${mapStory('districts','От круга к кварталам',seq('p09a',28,34),maps.districts,[
    'У склонов прямые лучи меняют направление. Кольцо повторяет очертания долины',
    'Ближайшие перекрёстки становятся точками пересадки',
    'У воды направляем улицы к двум мостам через Селенгу',
    'Вокруг исторического ядра намечаем зону, в которой важно сохранить силуэт улиц',
    'Совмещаем новые связи с проездами между существующими домами',
    'Продлеваем пешеходные пути от остановок до ближайших скверов',
    'На одном плане видны пути от жилых кварталов к пересадкам, паркам и реке'
  ])}
  <i class="plan-axis" aria-hidden="true"></i>
  </div></div>
  ${mapStory('circles','Радиально-кольцевая сеть',seq('p09a',25,27),maps.circles,[
    'Проводим лучи от центра к окраинам. На пересечениях с кольцом намечаем места пересадок',
    'Соединяем соседние узлы напрямую. Так между районами можно проехать, минуя центр',
    'Внешний круг объединяет парки и зелёные участки вдоль дорог'
  ])}
  ${neighbourhood()}
  ${studies(p,maps.drawing)}`
}

const hdPic = (key,high=false) => pic(key,high,false,key+'-hd')

function gardenStudy(kind,keys,copy) {
  const court=kind==='court'
  const label=court?'Как устроен двор':'Фасады и остекление'
  return `<section class="garden-study ${kind} cover-next" aria-label="${label}">
    <div class="garden-stage team-grid">
      ${court?heading(label):''}
      ${keys.map((key,i)=>`<figure class="garden-sheet" id="${key}">
        ${plate(key)}
        <figcaption>
          <h3>${images[key].title}</h3>
          <p>${copy[i]}</p>
          ${legend(key)}
        </figcaption>
      </figure>`).join('')}
      <div class="${court?'rule-tabs':'facade-steps'}" role="group" aria-label="${label}" hidden>
        ${keys.map((key,i)=>`<button type="button" aria-controls="${key}" aria-label="${images[key].title}" aria-pressed="${i===0}">
          ${no(i+1)}${court?'':shape(['disk','diamond','square'][i])}
        </button>`).join('')}
      </div>
    </div>
  </section>`
}

function olha(p) {
  return `<header class="garden-open team-grid">
    ${crumbs(p)}${article(p)}
    <div class="corner-image">${hdPic('r18-05',true)}</div>
    ${jump('about','О жилой группе')}
  </header>
  <div class="river-intro garden-intro">
    <figure class="garden-panorama">${hdPic('r18-01',true)}</figure>
    ${ruledFacts(p)}
  </div>
  ${gardenStudy('court',seq('p18',1,6),[
    'Каждая башня занимает свой угол участка. Строительство можно вести по очереди',
    'Въезд оставляем снаружи. Внутри квартала проходит только пешеходная аллея',
    'Со стороны проспекта силуэт поднимается ступенями. В сторону двора этажность снижается',
    'Два прохода соединяют сад с бульваром. Между башнями остаётся виден противоположный край двора',
    'Смещаем секции относительно друг друга, чтобы из угловых окон открывался вид вдоль аллеи',
    'На пути солнца оставляем разрыв между домами. Свет попадает на прогулочную дорожку и площадку у павильона'
  ])}
  <section class="evening" id="evening" aria-labelledby="evening-title">
    <div class="evening-stage ink">
      <header class="team-grid">
        ${heading('После заката','evening-title')}
        <div class="evening-copy" data-rise>
          <p>В сумерках путь к дому обозначают свет в окнах первых этажей и низкие фонари вдоль аллеи. У входа в сад дорожка расширяется перед открытым павильоном</p>
          <p>На первом этаже окна доходят до земли. Сквозь стеклянный угол видно, где заканчивается аллея и начинается вестибюль</p>
        </div>
        <div class="evening-stops" role="group" aria-label="Ракурс" hidden>
          ${['Павильон','Аллея','Вестибюль'].map((name,i)=>`<button type="button" aria-label="${name}">${no(i+1)}</button>`).join('')}
        </div>
      </header>
      <div class="evening-frame">
        ${hdPic('r18-04')}${hdPic('r18-02')}${hdPic('r18-03')}
        <canvas aria-hidden="true"></canvas>
      </div>
    </div>
  </section>
  ${gardenStudy('facade',seq('p18',7,9),[
    'В угловых комнатах стекло переходит с одного фасада на другой. Выступающие рёбра обрамляют окна',
    'По вертикали секции различаются высотой. По горизонтали их связывают линии перекрытий',
    'Частые светлые простенки чередуются с более широкими вставками. На повороте этот рисунок прерывает остекление'
  ])}`
}

function dunes(p) {
  const title=p.title.replace('Инженерные сети','<span>Инженерные сети</span>')
  const layers=images['r22-01'].legend
  const views=[
    ['r22-02','Широкие воздуховоды проходят между колоннами. Повороты и ответвления появляются там, где трасса уходит от основного проезда к парковочным местам'],
    ['r22-03','Под балкой трубопроводы меняют отметку и огибают воздуховод. На этом участке особенно хорошо виден порядок прокладки сетей'],
    ['p17-02','Над перекрытием паркинга тянется крытая галерея. Она связывает входы в дома и ведёт в зимний сад']
  ]
  return `<div class="river-intro network-intro">
    <header class="network-open team-grid ink">
      ${crumbs(p)}
      <div class="article-title">
        <div class="network-heading"><h1>${title}</h1>${jump('about','К инженерной модели')}</div>
        <p>${shape(p.mark)}${p.city} ${bracket(p.year)}</p>
      </div>
      <p class="network-kind">Вентиляция, водоснабжение и&nbsp;пожаротушение</p>
      <div class="pipe-hero">${hdPic('r22-03',true)}</div>
    </header>
    ${ruledFacts(p)}
  </div>
  <section class="campus cover-next" aria-label="Жилые корпуса и галерея">
    <div class="campus-stage">
      <figure class="buildings">
        ${plate('p17-01',false,'p17-01-hd')}
        <figcaption>${images['p17-01'].note}</figcaption>
      </figure>
      <div class="walkway">${hdPic('p17-04')}</div>
    </div>
  </section>
  <section class="network cover-next" aria-labelledby="networks-title">
    <div class="network-stage">
      <div class="system-board ink">
        <header class="team-grid">
          ${heading('Под двором','networks-title')}
          ${lead('Над проездом идут две магистрали вентиляции. Между ними и вдоль рядов машин проходят трубы. На сводном плане можно проследить каждую систему отдельно')}
        </header>
        <figure class="model" id="parking-plan">
          ${plate('r22-01')}
          <figcaption>${legend('r22-01',false)}</figcaption>
        </figure>
        <div class="systems rule-tabs" hidden role="group" aria-label="Выделить систему на плане">
          <button type="button" aria-controls="parking-plan" aria-pressed="true">Все сети</button>
          ${layers.map(([hex,title])=>`<button type="button" aria-controls="parking-plan" aria-pressed="false">
            <b style="--swatch:${hex}"></b><span>${title}</span>
          </button>`).join('')}
        </div>
      </div>
      <div class="levels paper" aria-label="От автостоянки до зимнего сада" role="group">
        ${views.map(([key,copy],i)=>`<figure class="level">
          <figcaption class="team-grid">${legend(key)}<p>${copy}</p></figcaption>
          <div class="level-frame">${hdPic(key)}</div>
          ${i===2?`<div class="level-frame">${hdPic('p17-03')}</div>`:''}
        </figure>`).join('')}
      </div>
      <i class="plan-radius" aria-hidden="true"></i>
    </div>
  </section>`
}

// Each of the shorter projects has its own sequence of plates and image proportions.
function gallery(p) {
  const g=p.groups
  const spread=(keys,style)=>split(keys,style)
  const sections={
    tower:()=>spread(['r11-03','r11-02'],'offset')+
      sequence('Связи района',g[2].keys,[],'maps')+
      spread(g[1].keys,'pair')+figure('r11-01','wide-shot',false)+
      sequence('Силуэт',g[5].keys,[],'axon reverse')+
      archive('Планы и&nbsp;экспликация',g.slice(3).filter(a=>a!==g[5])),
    terrace:()=>spread(['p16-01','p16-02','p16-03'],'windows'),
    field:()=>sequence('Через лётное поле',['p10-02','p10-03'],[],'maps')+figure('p10-01','wide-shot'),
    brick:()=>spread(['p15-02','p15-03'],'threshold')+spread(['p15-04','p15-05'],'offset'),
    corner:()=>sequence('Поворот секций',g[2].keys,[],'axon')+spread(['r12-02','r12-03'],'pair')+
      spread(g[1].keys,'offset')+group(g[3]),
    retail:()=>figure('r19-01','wide-shot',false)+spread(['r19-04','r19-03','r19-02'],'shopfront'),
    district:()=>figure('p13-01','district-plan')+spread(['r13-01','r13-02','r13-03'],'courtyards'),
    grove:()=>spread(['r20-01','r20-02','r20-03'],'trees')
  }
  return `<header class="folio-open team-grid">
    ${crumbs(p)}${article(p)}<div class="album-main">${pic(p.cover,true)}</div>
    ${jump('about','О проекте')}
  </header>${facts(p,p.id==='vershina'?'Деловой центр с пешеходным бульваром':p.sub)}<div class="album">${sections[p.layout]()}</div>`
}
function project(p,maps) {
  const next=destinations[(destinations.indexOf(p)+1)%destinations.length]
  const nextCover=p.id==='dunes' && sizes[next.cover+'-hd'] ? next.cover+'-hd' : next.cover
  const render = {olha, 'petlya-selengi':selenga, dunes}[p.id] || gallery
  const rise=['petlya-selengi','olha','dunes'].includes(p.id)?' data-rise':''
  return `${render(p,maps)}
    <div class="page-turn">
      <nav class="chapter following team-grid" aria-label="Другие проекты">
        <div${rise}><a class="rule-link" href="projects.html#all">Все проекты</a></div>
        <a class="next-work" href="${next.id}.html"${rise?'':' data-rise'}>
          <span class="next-label"${rise}>${plus}Следующий проект</span>
          <span class="next-image"${rise}>${pic(next.cover,false,true,nextCover)}</span>
          <span class="tile-info">
            <strong${rise}>${next.title}</strong>
            <span class="discipline"${rise}>${shape(next.mark)}${next.n===12?'Архитектура и сети':next.type}</span>
            <span class="place"${rise}>${next.city}</span>
            <time datetime="${next.year}"${rise}>${bracket(next.year)}</time>
          </span>
        </a>
      </nav>${turn()}
    </div>`
}
module.exports = ({htmlWebpackPlugin}) => {
  const {page,sitePages,maps}=htmlWebpackPlugin.options
  const p=list.find(item=>item.id===page)
  const dark=p && [1,12].includes(p.n)
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${dark?'#181916':'#ffffff'}">
<meta name="description" content="${p?p.title+' · '+p.city:'Градостроительство, архитектура и инженерные сети. Портфолио проектного бюро ФЗ.'}">
<title>${p?p.title+' — '+p.city+' — ':''}Проекты — ФЗ</title>
<link rel="icon" href="${require('../assets/favicon.png')}" type="image/png" sizes="64x64">
<link rel="icon" href="${require('../assets/favicon.svg?v=2')}" type="image/svg+xml" sizes="any">
<link rel="preload" href="${require('../assets/fonts/onest-medium.woff')}" as="font" type="font/woff" crossorigin>
<link rel="preload" href="${require('../assets/fonts/onest-semibold.woff')}" as="font" type="font/woff" crossorigin>
</head>
<body id="top" class="${p?p.layout||p.id:'directory'}">
<a class="skip" href="#main">К содержанию</a>
<header class="mast ${dark?'is-dark':''}">
  <a class="brand" href="index.html" aria-label="Форма следует за функцией — на главную"><span class="brand-sign" aria-hidden="true"></span></a>
  <nav class="mast-links" aria-label="Основная навигация">
    <a href="${sitePages?'services.html':'index.html#services'}">услуги</a>
    <a href="projects.html" aria-current="${p?'location':'page'}">проекты</a>
    <a href="${sitePages?'team.html':'index.html#partners'}">команда</a>
  </nav>
  <a class="mast-cta" href="brief.html">Обсудить задачу</a>
</header>
<main id="main">${p?project(p,maps):directory()}</main>
</body></html>`
}
