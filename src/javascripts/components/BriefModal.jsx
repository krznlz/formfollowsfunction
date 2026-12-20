import React, { useLayoutEffect, useRef } from 'react'
import { ease, sweep } from '../sweep.js'
import BriefHeader, { Progress } from './BriefHeader.jsx'
import telegram from '../../assets/social-telegram.svg'
import vk from '../../assets/social-vk.svg'
import max from '../../assets/social-max.svg'

export default function BriefModal({ kind, covered, onClose, onSwitch }) {
  const panel = useRef(null)
  const line = useRef(null)
  const contacts = kind === 'contacts'

  useLayoutEffect(() => {
    const next = panel.current
    const edge = line.current
    const dialog = next.closest('dialog')
    const previous = next.parentElement.previousElementSibling
    const track = previous.querySelector('.br-track')
    const start = Math.max(0, track.getBoundingClientRect().top)
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1250
    const startTime = performance.now()
    let frame
    next.inert = true
    if (duration) track.style.visibility = 'hidden'

    function turn(now) {
      const t = duration ? Math.min(1, (now - startTime) / duration) : 1
      const w = dialog.clientWidth
      const h = dialog.clientHeight
      if (t <= .28) {
        const y = start + (h * .52 - start) * ease(t, 0, .28)
        edge.style.transform = 'translateY(' + y + 'px)'
        next.style.clipPath = 'inset(100% 0 0)'
      } else {
        const p = (t - .28) / .72
        sweep(next, edge, w, h, p, false, h * .52)
        next.style.opacity = ease(p, 0, .26)
      }
      if (t < 1) frame = requestAnimationFrame(turn)
      else {
        next.inert = false
        next.querySelector('h2').focus({ preventScroll: true })
      }
    }
    turn(startTime)
    return () => {
      cancelAnimationFrame(frame)
      track.style.visibility = ''
    }
  }, [])

  return (
    <div inert={covered}>
      <div ref={panel} className={'br-page br-final ' + (contacts ? 'br-dark br-contacts' : 'br-done')}>
        <BriefHeader contacts={contacts} onSwitch={onSwitch} onClose={onClose} />
        <Progress />
        <div className="br-grid br-body">
          <button type="button" className="br-button br-return" onClick={onClose}>Назад на сайт</button>
          {contacts ? (
            <section className="br-final-copy">
              <h2 tabIndex="-1">Контакты</h2>
              <p>Если не готовы заполнять бриф</p>
              <a className="br-address" href="mailto:hello@example.com">hello@example.com</a>
              <p className="br-address">+7(898)-287-77</p>
              <p>Или напишите в удобном мессенджере</p>
              <div className="br-socials">
                <img src={telegram} alt="Telegram" />
                <img src={vk} alt="ВКонтакте" />
                <img src={max} alt="MAX" />
              </div>
            </section>
          ) : (
            <section className="br-final-copy">
              <h2 tabIndex="-1">Готово!</h2>
              <h3>Задача отправлена на обсуждение</h3>
              <p>Мы свяжемся с вами в течение 2-х дней</p>
            </section>
          )}
        </div>
      </div>
      <div className="br-edge" ref={line} aria-hidden="true" />
    </div>
  )
}
