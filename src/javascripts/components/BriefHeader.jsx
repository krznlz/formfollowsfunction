import React, { useLayoutEffect, useRef } from 'react'

const shapes = ['diamond', 'circle', 'pentagon', 'square', 'diamond', 'circle']

export function BriefButton({ className, onClick, children }) {
  return (
    <button type="button" className={'br-button ' + className} onClick={onClick}>
      <span className="nav-roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </button>
  )
}

export function Progress({ step }) {
  const track = useRef(null)
  const previousTop = useRef(null)
  useLayoutEffect(() => {
    // Only the rule travels between the two layouts. Keep the action row still.
    const top = track.current.offsetTop
    const from = previousTop.current
    previousTop.current = top
    if (from === null || top === from || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animation = track.current.animate([
      { transform: 'translateY(' + (from - top) + 'px)' },
      { transform: 'translateY(0)' },
    ], { duration: 680, easing: 'cubic-bezier(.22,.62,.22,1)' })
    return () => animation.cancel()
  }, [step])

  // The moving endpoint and fill share the same six stops, including on resize.
  return (
    <div ref={track} className="br-track" aria-hidden="true" style={{ '--stop': step || shapes.length }}>
      <div className="br-scale">
        {shapes.map((shape, index) => (
          <i className={index + 1 === step ? 'br-current' : index < step || !step ? 'br-passed' : ''} key={index} />
        ))}
        <div className="br-fill">
          {step && <span key={step} className={'br-marker br-' + shapes[step - 1]} />}
        </div>
      </div>
    </div>
  )
}

export default function BriefHeader({ contacts, onSwitch, onClose }) {
  return (
    <div className="br-header">
      <button type="button" className="br-logo" onClick={onClose} aria-label="Форма следует за функцией — назад на сайт">
        <span className="brand-sign" aria-hidden="true" />
      </button>
      <BriefButton className="br-switch" onClick={onSwitch}>
        {contacts ? 'Вернуться к брифу' : (
          <>
            <span className="br-switch-full">Связаться без брифа</span>
            <span className="br-switch-short">Без брифа</span>
          </>
        )}
      </BriefButton>
    </div>
  )
}
