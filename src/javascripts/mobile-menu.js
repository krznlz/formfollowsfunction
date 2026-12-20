import '../stylesheets/mobile-menu.css'

export function mountMobileMenu(mast) {
  if (!mast || !window.HTMLDialogElement?.prototype.showModal) return
  const mobile = matchMedia('(max-width: 760px)')
  const links = mast.querySelector('.mast-links')
  const brief = mast.querySelector('.mast-cta')
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'menu-toggle'
  toggle.setAttribute('aria-label', 'Открыть меню')
  toggle.setAttribute('aria-haspopup', 'dialog')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.setAttribute('aria-controls', 'mobile-menu')

  const menu = document.createElement('dialog')
  menu.id = 'mobile-menu'
  menu.className = 'mobile-menu'
  menu.setAttribute('aria-label', 'Меню сайта')
  const top = document.createElement('div')
  top.className = 'menu-top'
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'menu-close'
  close.autofocus = true
  close.setAttribute('aria-label', 'Закрыть меню')
  top.append(mast.querySelector('.brand').cloneNode(true), close)
  menu.append(top)
  document.body.append(menu)
  mast.append(toggle)
  mast.classList.add('has-mobile-menu')

  // Keep the original links, including their active section and brief handler.
  toggle.addEventListener('click', () => {
    menu.append(links, brief)
    // Some browsers do not focus buttons on a tap. Give the dialog a return target.
    toggle.focus({ preventScroll: true })
    toggle.setAttribute('aria-expanded', 'true')
    menu.showModal()
    document.documentElement.classList.add('mobile-menu-open')
  })
  menu.addEventListener('close', () => {
    if (menu.open) return
    document.documentElement.classList.remove('mobile-menu-open')
    toggle.setAttribute('aria-expanded', 'false')
    toggle.before(links, brief)
  })
  menu.addEventListener('click', event => {
    if (event.target.closest('a, .menu-close') && !event.defaultPrevented) menu.close()
  })
  mobile.addEventListener('change', () => {
    if (!mobile.matches && menu.open) menu.close()
  })
}
