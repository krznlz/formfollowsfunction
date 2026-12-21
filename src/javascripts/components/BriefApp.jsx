import React, { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import BriefHeader, { BriefButton, Progress } from './BriefHeader.jsx'
import BriefModal from './BriefModal.jsx'
import '../../stylesheets/brief.css'

const otherTask = 'Другая задача'
const tasks = [
  'Спроектировать новое здание',
  'Разработать концепцию застройки территории',
  'Оценить возможности участка',
  'Реконструировать или расширить здание',
  'Доработать существующий проект',
  otherTask,
]

const questions = [
  { title: 'Что вы планируете?' },
  {
    title: 'Что известно об объекте или участке?',
    name: 'object',
    hint: 'Назначение, расположение и примерная площадь.\nЕсли каких-то данных пока нет, оставьте их без ответа',
  },
  {
    title: 'Какие требования нужно учесть?',
    name: 'requirements',
    hint: 'Расскажите, что уже определено: площадь, этажность, состав помещений, бюджет, ограничения участка или требования инвестора',
  },
  {
    title: 'К какому сроку нужен результат?',
    name: 'deadline',
    hint: 'Укажите дату или событие, к которому нужно подготовить проект: презентация инвестору, согласование концепции, начало строительства',
  },
  { title: 'Материалы для первого обсуждения' },
  { title: 'Оставьте контакты для связи' },
]

function Materials({ field, files, setFiles }) {
  const picker = useRef(null)
  const links = useRef(null)
  const [expanded, setExpanded] = useState(Boolean(field.value))

  function selectFiles(event) {
    // The prototype only needs the names. No file contents or URLs are read.
    const names = Array.from(event.target.files, file => file.name)
    setFiles(previous => [...previous, ...names])
    event.target.value = ''
  }

  return (
    <div className="br-materials">
      <input ref={picker} type="file" multiple hidden onChange={selectFiles} />
      <button type="button" className="br-button br-files" onClick={() => picker.current.click()}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M7 17.5H3.5V3.5H16.5V6.5" />
          <g><path d="M7 6.5H17L20.5 10V20.5H7V6.5Z M17 6.5V10H20.5 M10 14H16" /></g>
        </svg>
        Прикрепить файлы
      </button>
      {files.length > 0 && (
        <ul className="br-names">
          {files.map((name, i) => (
            <li key={i}>
              <span>{name}</span>
              <button type="button" aria-label={'Удалить файл ' + name}
                onClick={() => setFiles(files.filter((_, n) => n !== i))} />
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="br-button br-links" aria-expanded={expanded}
        aria-controls="br-links-field" onClick={() => {
          setExpanded(!expanded)
          if (!expanded) requestAnimationFrame(() => links.current?.focus())
        }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
          <path d="M11 8L16 3L21 8L16 13" />
          <path d="M8 11L3 16L8 21L13 16" />
          <path d="M9 15L15 9" />
        </svg>
        Или прикрепите ссылки на материалы
      </button>
      <textarea id="br-links-field" className="br-input" hidden={!expanded} ref={links} {...field}
        rows="3" aria-label="Ссылки на материалы" placeholder="По одной ссылке на строку" />
      <p>Техническое задание, план участка, эскизы, чертежи или существующая проектная документация</p>
      <p>Если материалов нет, пропустите этот шаг</p>
    </div>
  )
}

function Contacts({ field }) {
  return (
    <div className="br-fields">
      <div className="br-pair">
        <label>Имя
          <input className="br-input" placeholder="Как к вам обращаться" {...field('name')} />
        </label>
        <label>Компания и роль в проекте
          <input className="br-input" placeholder="Название компании, должность" {...field('company')} />
        </label>
      </div>
      <div role="group" aria-labelledby="br-reply">
        <p id="br-reply">Телефон или почта для связи</p>
        <div className="br-pair">
          <input className="br-input" type="tel" aria-label="Телефон" placeholder="+7" {...field('phone')} />
          <input className="br-input" type="email" aria-label="Почта" placeholder="name@company.ru" {...field('email')} />
        </div>
      </div>
      <label>Или оставьте ссылку на соцсеть/мессенджер
        <input className="br-input" placeholder="tg: @krznlii" {...field('messenger')} />
      </label>
      <label className="br-consent">
        <input type="checkbox" {...field('consent', true)} />
        Даю согласие на обработку персональных данных
      </label>
    </div>
  )
}

export default function BriefApp({ onClose }) {
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState({})
  const [files, setFiles] = useState([])
  const [done, setDone] = useState(false)
  const [contacts, setContacts] = useState(false)
  const page = useRef(null)
  const first = step === 1
  const last = step === questions.length
  const question = questions[step - 1]

  useLayoutEffect(() => {
    if (done || contacts) return
    page.current.scrollTop = 0
    page.current.querySelector('h2').focus({ preventScroll: true })
  }, [step, done, contacts])

  function field(name, checkbox = false) {
    const key = checkbox ? 'checked' : 'value'
    return {
      name, autoComplete: 'off',
      [key]: answers[name] ?? (checkbox ? false : ''),
      onChange: event => {
        const value = event.target[key]
        setAnswers(current => ({ ...current, [name]: value }))
      },
    }
  }

  function next() {
    if (last) setDone(true)
    else setStep(step + 1)
  }

  const close = <button className="br-close" type="button" onClick={onClose} aria-label="Закрыть бриф" />
  return (
    <>
      <div className={'br-page' + (first ? ' br-first br-dark' : '')} ref={page} inert={done || contacts}>
        <BriefHeader onClose={onClose} onSwitch={() => setContacts(true)} />
        {first && <div className="br-intro br-grid">
          {close}
          <div className="br-content">
            <h1>Расскажите нам о вашей задаче</h1>
            <p>Укажите то, что уже известно. Остальные детали обсудим при первом разговоре</p>
          </div>
        </div>}
        <Progress step={step} />
        <div className="br-grid br-body">
          {!first && close}
          <div className="br-content">
            <section key={step} className="br-question" aria-labelledby="br-title">
              <h2 id="br-title" tabIndex="-1">{question.title}</h2>
              {first && (
                <div role="radiogroup" aria-labelledby="br-title" className="br-options">
                  {tasks.map(task => {
                    const selected = answers.task === task
                    const custom = selected && task === otherTask
                    return (
                      <div className="br-option" key={task}>
                        <label>
                          <input type="radio" name="task" checked={selected} aria-label={task}
                            value={task} onChange={field('task').onChange} />
                          {!custom && task}
                        </label>
                        {custom && (
                          <input type="text" autoFocus className="br-input br-custom-task"
                            aria-label="Своя задача" placeholder="Опишите задачу" {...field('customTask')} />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              {question.name && (
                <textarea className="br-input br-answer" {...field(question.name)}
                  aria-labelledby="br-title" placeholder={question.hint} />
              )}
              {step === 5 && <Materials field={field('links')} files={files} setFiles={setFiles} />}
              {last && <Contacts field={field} />}
            </section>
            <div className="br-actions">
              {!first && <button type="button" className="br-back" onClick={() => setStep(step - 1)}>Назад</button>}
              <span role="status">шаг {step} из {questions.length}</span>
              <BriefButton className="br-next" onClick={next}>
                {last ? 'Отправить бриф' : 'Далее'}
              </BriefButton>
            </div>
          </div>
        </div>
      </div>
      {done && <BriefModal kind="done" covered={contacts} onClose={onClose} onSwitch={() => setContacts(true)} />}
      {contacts && <BriefModal kind="contacts" onClose={onClose} onSwitch={() => {
        setContacts(false)
        setDone(false)
      }} />}
    </>
  )
}

export function mountBrief(dialog) {
  const root = createRoot(dialog)
  root.render(<BriefApp onClose={() => dialog.close()} />)
  return () => root.unmount()
}
