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

function pic(key, high=false, decorative=false) {
  const [w,h] = sizes[key]
  return `<img src="${url(key)}" width="${w}" height="${h}" alt="${decorative?'':images[key].title}"
    ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`
}
function crumbs(p) {
  return `<nav class="crumbs" aria-label="Навигационная цепочка">
    <a class="rule-link" href="index.html">Главная</a> /
    ${p?'<a class="rule-link" href="projects.html">Проекты</a> /':''}
    <span aria-current="page">${p?p.title:'Проекты'}</span>
  </nav>`
}
function legend(key) {
  const {legend=[],note} = images[key]
  return (legend.length ? `<ul class="legend">${legend.map(([color,name]) =>
    `<li><b style="--swatch:${color}"></b>${name}</li>`).join('')}</ul>` : '') +
    (note?`<p class="footnote">${note}</p>`:'')
}
function plate(key,high=false) {
  const {labels=[],title} = images[key]
  const [w,h] = sizes[key]
  const anchors = labels.filter(label => label.length>3)
  const lines = anchors.length ? `<svg aria-hidden="true" class="leaders" viewBox="0 0 ${w} ${h}">
    ${anchors.map(([,x,y,a,b])=>`<line x1="${x*w}" y1="${y*h}" x2="${a*w}" y2="${b*h}"/><circle cx="${a*w}" cy="${b*h}" r="3"/>`).join('')}</svg>`:''
  return `<button type="button" class="plate ${key.startsWith('p17')?'numbered':''}" data-zoom
     aria-label="Увеличить. ${title}">${pic(key,high)}${lines}
     ${labels.map(([s,x,y])=>`<span class="pin" style="left:${x*100}%;top:${y*100}%">${s}</span>`).join('')}
  </button>`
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
const bracket = value => `<span class="bracket"><span aria-hidden="true">[</span>${value}<span aria-hidden="true">]</span></span>`
function tile(p,i) {
  // A usable static link also works for the eight preview cards without JS.
  const path = p.layout ? destinations[i % destinations.length] : p
  return `<a class="tile" ${p.layout?'data-preview':''} ${p.n===12?'data-arch="'+url('p17-04')+'" data-arch-alt="'+url('p17-01')+'"':''}
      data-kind="${p.n===12?'block disk':p.mark}" href="${path.id}.html" data-rise>
    <div class="tile-shot">${pic(p.cover,i<2,true)}${pic(p.alt,false,true)}</div>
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
    <div class="argument"><h3 data-rise>${subject}</h3>${lead(p.intro)}</div>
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
  const icons=g.keys[0]==='p11-33'||g.keys[0]==='p09a-49'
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

function mapStory(id,title,keys,svg,notes=[],reverse=false) {
  const pins=(images[keys[0]].labels||[]).map(([text,x,y],i)=>
    `<span class="pin" data-layer="0 99 ${.15+.16*i}" style="left:${100*x}%;top:${100*y}%">${text}</span>`).join('')
  return `<section class="map-story ${reverse?'paper flipped':''}" data-map="${id}" aria-label="${title}">
    <div class="map-stage team-grid">
      <button type="button" class="map-window plate" aria-label="Увеличить схему" hidden>${svg}${pins}</button>
      <div class="map-copy">
        <h2>${title}</h2>
        <div class="map-controls step-controls" hidden>
          ${keys.map((key,i)=>`<button type="button" aria-label="${images[key].title}">${no(i+1)}</button>`).join('')}
        </div>
        <div class="map-notes">
          ${keys.map((key,i)=>`<figure class="map-step">
            ${plate(key)}
            <figcaption><h3>${images[key].title}</h3>
              ${notes[i]?`<p>${notes[i]}</p>`:''}${legend(key)}
            </figcaption>
          </figure>`).join('')}
          ${id==='transit'?`<div class="node-principle">
            <button type="button" hidden>${plus}Принцип работы пересадочных узлов</button>
            ${figure('p09b-09')}
          </div>`:''}
        </div>
      </div>
    </div>
  </section>`
}

function neighbourhood(groups) {
  const diagrams=['p09a-35','p09a-57','p09a-58','p09a-88']
  const tabs=['Методика исследования','Плотность застройки','Планировка квартала','Охрана наследия']
  const symbols=groups.find(g=>g.keys[0]==='p09a-49')
  const plates=groups.filter(g=>g!==symbols).flatMap(g=>g.keys)
  return `<section class="chapter decisions">
    <div class="team-grid">
      <h2 data-rise>Решения для кварталов</h2>
      <div class="logic-tabs" hidden>${tabs.map((text,i)=>
        `<button type="button"><span>${no(i+1)}</span>${text}</button>`).join('')}</div>
      <div class="logic-sheets">
        ${diagrams.map((key,i)=>`<figure class="logic-sheet">
          <figcaption>${images[key].title}</figcaption>
          <div class="logic-graph graph-${i}">
            <svg aria-hidden="true"></svg>
            ${images[key].labels.map(([text],j)=>`<span>${j===(i?0:4)?shape('diamond'):''}${text}</span>`).join('')}
          </div>${legend(key)}
        </figure>`).join('')}
      </div>
    </div>
    <details class="atlas study-deck"><summary>Чертежи и исследования кварталов<span aria-hidden="true"></span></summary>
      <div class="team-grid">
        <div class="study-nav" hidden>
          <label>Выбрать чертёж<select>${groups.filter(g=>g!==symbols).map(g=>
            `<optgroup label="${g.title}">${g.keys.map(k=>`<option value="${k}">${images[k].title}</option>`).join('')}</optgroup>`).join('')}</select></label>
          <div><button type="button">Назад</button><output></output><button type="button">Далее</button></div>
        </div>
        <div class="study-sheets">${plates.map(k=>figure(k)).join('')}${group(symbols)}</div>
      </div>
    </details>
  </section>`
}

function selenga(p,maps) {
  const ring=['p09b-04','p09b-01','p09b-02','p09b-03']
  const featured=new Set([...seq('p09a',1,4),...seq('p09a',19,35),'p09a-57','p09a-58','p09a-88'])
  const studies=p.groups.map(g=>({...g,keys:g.keys.filter(k=>k.startsWith('p09a') && !featured.has(k))}))
    .filter(g=>g.keys.length)
  return `<header class="river-open ink">
    <div class="river-picture">${pic('r09-01',true)}</div>
    ${crumbs(p)}${article(p)}
    ${jump('about','О проекте')}
  </header>
  ${facts(p,'Как связать два берега Селенги')}
  <div class="river-detail team-grid">
    <figure data-rise>${plate('r09-02')}</figure>
    <div data-rise><h3>${images['r09-02'].title}</h3>${legend('r09-01')}</div>
  </div>
  ${mapStory('bypass','В обход центра',ring,maps.bypass,[
    'У реки сходятся дороги из пригородов. Здесь транзит смешивается с короткими поездками между кварталами.',
    'Внутри городского контура выделяем историческое ядро. За его пределы можно вынести часть пересадок.',
    'Новая дуга соединит выезды из города. По ней можно будет попасть из одного пригорода в другой, минуя центр.',
    'Существующие дороги и новая дуга складываются во внешний обход.'
  ])}
  ${mapStory('transit','Маршруты и улицы',seq('p09b',5,8),maps.transit,[
    '', 'Ближнее кольцо огибает старые кварталы. Дальнее связывает районные центры.',
    'От магистралей к набережной идут короткие поперечные улицы.',
    'На кольце можно пересесть с пригородного автобуса на городской маршрут.'
  ],true)}
  <section class="chapter shore">
    ${sectionText('У самой воды','От проезда между домами путь идёт через площадь к набережной. Деревья отделяют прогулочную полосу от проезжей части, а разрывы между кронами открывают вид на реку.')}
    ${split(seq('p09a',1,2))}
    ${figure('p09a-03','bank',false)}${figure('p09a-04','bank',false)}
  </section>
  ${mapStory('context','Слои города',seq('p09a',19,24),maps.context,[],true)}
  ${mapStory('circles','Радиально-кольцевая сеть',seq('p09a',25,27),maps.circles,[
    'Проводим лучи от центра к окраинам. На пересечениях с кольцом намечаем места пересадок.',
    'Соединяем соседние узлы напрямую. Так между районами можно проехать, минуя центр.',
    'Внешний круг объединяет парки и зелёные участки вдоль дорог.'
  ])}
  ${mapStory('districts','От круга к кварталам',seq('p09a',28,34),maps.districts,[
    'У склонов прямые лучи меняют направление. Кольцо повторяет очертания долины.',
    'Ближайшие перекрёстки становятся точками пересадки.',
    'У воды направляем улицы к двум мостам через Селенгу.',
    'Вокруг исторического ядра намечаем зону, в которой важно сохранить силуэт улиц.',
    'Совмещаем новые связи с проездами между существующими домами.',
    'Продлеваем пешеходные пути от остановок до ближайших скверов.',
    'На одном плане видны пути от жилых кварталов к пересадкам, паркам и реке.'
  ],true)}
  ${neighbourhood(studies)}`
}
function olha(p) {
  return `<header class="garden-open team-grid">
    ${crumbs(p)}${article(p)}
    <div class="corner-image">${pic('r18-05',true)}</div>
    ${jump('about','О жилой группе')}
  </header>
  <div class="panorama">${figure('r18-01','',false)}</div>
  ${facts(p,'Четыре дома вокруг одного сада')}
  ${sequence('Как устроен двор',seq('p18',1,6),[
    'Каждая башня занимает свой угол участка. Строительство можно вести по очереди.',
    'Въезд оставляем снаружи. Внутри квартала проходит только пешеходная аллея.',
    'Со стороны проспекта силуэт поднимается ступенями. В сторону двора этажность снижается.',
    'Два прохода соединяют сад с бульваром. Между башнями остаётся виден противоположный край двора.',
    'Смещаем секции относительно друг друга, чтобы из угловых окон открывался вид вдоль аллеи.',
    'На пути солнца оставляем разрыв между домами. Свет попадает на прогулочную дорожку и площадку у павильона.'
  ],'axon')}
  <section class="chapter evening ink">
    ${sectionText('После заката','В сумерках путь к дому обозначают свет в окнах первых этажей и низкие фонари вдоль аллеи. У входа в сад дорожка расширяется перед открытым павильоном.')}
    ${split(['r18-02','r18-04'],'evening-pair')}
  </section>
  ${sequence('Угол дома',seq('p18',7,9),[
    'В угловых комнатах стекло переходит с одного фасада на другой. Выступающие рёбра обрамляют окна.',
    'По вертикали секции различаются высотой. По горизонтали их связывают линии перекрытий.',
    'Частые светлые простенки чередуются с более широкими вставками. На повороте этот рисунок прерывает остекление.'
  ],'axon reverse')}
  <section class="lobby team-grid chapter paper">
    <div>${heading('На уровне<br>улицы') }${lead('На первом этаже окна доходят до земли. Сквозь стеклянный угол видно, где заканчивается аллея и начинается вестибюль.')}</div>
    ${figure('r18-03','',false)}
  </section>`
}
function dunes(p) {
  const layers=images['r22-01'].legend
  return `<header class="network-open team-grid ink">
    ${crumbs(p)}${article(p)}
    <div class="pipe-hero">${pic('r22-03',true)}</div>
    <p class="network-kind">Вентиляция, водоснабжение и&nbsp;пожаротушение</p>
    ${jump('about','К инженерной модели')}
  </header>
  ${facts(p,'Пять башен над общей автостоянкой')}
  <section class="campus team-grid">
    ${figure('p17-01','buildings',false)}
    ${figure('p17-04','walkway',false)}
  </section>
  <section class="network chapter ink">
    ${sectionText('Под двором','Над проездом идут две магистрали вентиляции. Между ними и вдоль рядов машин проходят трубы. На сводном плане можно проследить каждую систему отдельно.')}
    <div class="system-board">
      <div class="systems" hidden role="group" aria-label="Выделить систему на плане">
        <button data-channel="all" aria-pressed="true">Все сети</button>
        ${layers.map(([hex,title],i)=>`<button data-channel="${i}" aria-pressed="false"><b style="--swatch:${hex}"></b>${title}</button>`).join('')}
      </div>
      <figure class="model" data-rise>
        ${plate('r22-01')}<figcaption>${legend('r22-01')}</figcaption>
      </figure>
    </div>
  </section>
  <section class="clearance chapter">
    ${sectionText('Над проездом','Широкие воздуховоды проходят между колоннами. Повороты и ответвления появляются там, где трасса уходит от основного проезда к парковочным местам.')}
    ${figure('r22-02','lane')}
    <div class="team-grid crossing">
      <div>${heading('На пересечении') }${lead('Под балкой трубопроводы меняют отметку и огибают воздуховод. На этом участке особенно хорошо виден порядок прокладки сетей.')}</div>
      ${figure('r22-03')}
    </div>
  </section>
  <section class="chapter winter paper">
    ${sectionText('Снова наверху','Над перекрытием паркинга тянется крытая галерея. Она связывает входы в дома и ведёт в зимний сад.')}
    ${split(['p17-02','p17-03'],'snow-pair')}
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
  const render = {olha, 'petlya-selengi':selenga, dunes}[p.id] || gallery
  return `${render(p,maps)}
    <div class="page-turn">
      <nav class="chapter following team-grid" aria-label="Другие проекты">
        <div><a class="rule-link" href="projects.html#all">Все проекты</a>
          <p>Проект вымышлен. Иллюстрации и параметры приведены для&nbsp;концепции.</p></div>
        <a class="next-work" href="${next.id}.html" data-rise>
          <span>Следующий проект</span><strong>${next.title}${plus}</strong>
          <span class="next-image">${pic(next.cover,false,true)}</span>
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
<link rel="icon" href="${require('../assets/favicon.svg')}" type="image/svg+xml">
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
    <a href="index.html#history">история</a>
  </nav>
  <a class="mast-cta" href="brief.html">Обсудить задачу</a>
</header>
<main id="main">${p?project(p,maps):directory()}</main>
<dialog class="viewer" aria-label="Просмотр иллюстрации">
  <button class="dismiss" aria-label="Закрыть просмотр" autofocus></button>
  <button type="button" class="magnify" aria-label="Увеличить вдвое" aria-pressed="false"></button>
  <div class="light-table"></div><p></p>
</dialog>
</body></html>`
}
