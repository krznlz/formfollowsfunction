import '../stylesheets/brief-shell.css'
import { mountMobileMenu } from './mobile-menu.js'

mountMobileMenu(document.querySelector('.mast'))

// Load React and the form only when the visitor opens the brief.
export function openBrief(trigger) {
  if (document.querySelector('.brief-shell[open]')) return
  const box = trigger?.getBoundingClientRect()
  // Measure the visible CTA before dismissing the menu so the reveal starts there.
  trigger?.closest('.mobile-menu')?.close()
  const dialog = document.createElement('dialog')
  dialog.className = 'brief-shell'
  dialog.setAttribute('aria-label', 'Обсудить задачу')
  document.body.append(dialog)
  let unmount
  dialog.addEventListener('close', () => {
    unmount?.()
    dialog.remove()
    if (!trigger) return location.replace('index.html')
    const target = trigger.getClientRects().length ? trigger : document.querySelector('.menu-toggle')
    target?.focus({ preventScroll: true })
  }, { once: true })
  dialog.showModal()

  if (box && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const right = Math.max(0, innerWidth - box.right)
    const bottom = Math.max(0, innerHeight - box.bottom)
    const start = 'inset(' + [box.top, right, bottom, box.left].join('px ') + 'px)'
    dialog.animate([{ clipPath: start }, { clipPath: 'inset(0px)' }], {
      duration: 730, easing: 'cubic-bezier(.68,0,.18,1)'
    })
  }
  import(/* webpackChunkName: "brief-form" */ './components/BriefApp.jsx').then(({ mountBrief }) => {
    if (dialog.open) unmount = mountBrief(dialog)
  }).catch(() => {
    if (!dialog.open) return
    const back = document.createElement('button')
    back.textContent = 'Не удалось загрузить бриф. Назад на сайт'
    back.onclick = () => dialog.close()
    dialog.append(back)
    back.focus()
  })
}

for (const trigger of document.querySelectorAll('a[href="brief.html"]')) {
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    openBrief(trigger)
  })
}
