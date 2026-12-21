// Check the built site under the same subdirectory as GitHub Pages.
const fs = require('node:fs')
const path = require('node:path')
const { parse } = require('parse5')
const { services } = require('../src/pages/catalogue.json')
const projects = require('../src/pages/project-list.json')

const root = path.resolve(__dirname, '../docs')
const base = new URL('https://krznlz.github.io/formfollowsfunction/')
const pages = ['index', 'team', 'architect', 'brief', 'services', 'projects',
  ...services.map(item => item.id), ...projects.map(item => item.id)]
const ids = new Map()
const references = []
const errors = new Set()
const files = new Set(fs.readdirSync(root, { recursive: true }))

for (const name of pages) {
  const file = name + '.html'
  if (!files.has(file)) {
    errors.add('Нет страницы ' + file)
    continue
  }
  const anchors = new Set()
  ids.set(file, anchors)
  function visit(node) {
    if (node.tagName === 'svg') return
    for (const attr of node.attrs || []) {
      if (attr.name === 'id') anchors.add(attr.value)
      if (['href', 'src', 'poster', 'data-arch', 'data-arch-alt'].includes(attr.name)) {
        references.push([file, attr.value])
      }
    }
    for (const child of node.childNodes || []) visit(child)
  }
  visit(parse(fs.readFileSync(path.join(root, file), 'utf8')))
}

for (const file of files) {
  if (!file.endsWith('.css')) continue
  const css = fs.readFileSync(path.join(root, file), 'utf8')
  for (const match of css.matchAll(/url\(["']?([^)"']+)["']?\)/g)) references.push([file, match[1]])
}

for (const [file, link] of references) {
  const url = new URL(link, new URL(file, base))
  if (url.origin !== base.origin) continue
  const target = decodeURIComponent(url.pathname.slice(base.pathname.length))
  if (!url.pathname.startsWith(base.pathname) || !files.has(target) ||
      (url.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(url.hash.slice(1))))) {
    errors.add(file + ' → ' + link)
  }
}

if (errors.size) {
  console.error([...errors].join('\n'))
  process.exitCode = 1
} else {
  console.log('Проверено страниц — %d, ссылок и путей в HTML и CSS — %d', ids.size, references.length)
}
