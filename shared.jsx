import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import './shared.css'
// Opt-in reconstruction of the old remount bug, used by the comparison test.
const baseline = new URLSearchParams(location.search).get('baseline') === '1'
export function mount(App) {
  function Root() {
    const [lang, L] = useState(
        new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ar',
      ),
      [rev, R] = useState(0)
    const ar = lang === 'ar',
      t = (en, arabic) => (ar ? arabic : en)
    useEffect(() => {
      document.documentElement.lang = lang
      document.documentElement.dir = ar ? 'rtl' : 'ltr'
    }, [lang])
    return (
      <>
        <div className="lab">
          <span>VM　 /　 {t('Interactive demo', 'عرض تجريبي')}</span>
          <button id="reset" onClick={() => R(rev + 1)}>
            {t('Reset', 'إعادة ضبط')}
          </button>
          <button id="lang" onClick={() => L(ar ? 'en' : 'ar')}>
            {t('العربية', 'English')}
          </button>
        </div>
        {baseline && (
          <p className="demo-note">
            {t(
              'Before · Language changes reset the workspace',
              'قبل الإصلاح · تغيير اللغة يعيد ضبط البيانات',
            )}
          </p>
        )}
        <App key={baseline ? lang + rev : rev} ar={ar} t={t} />
        <footer>
          <nav className="case-notes" aria-label={t('Project links', 'روابط المشروع')}>
            <a
              data-study
              href={
                ar
                  ? 'https://ethanchen7vm.github.io/ethanchen7vm/ar/rtl-shopping-cart/'
                  : 'https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/'
              }
            >
              {t('Walkthrough', 'شرح الخطوات')} ↗
            </a>
            <a data-repo href="https://github.com/ethanchen7vm/rtl-shopping-cart">
              {t('Code and tests', 'الشيفرة والاختبارات')} ↗
            </a>
          </nav>
        </footer>
      </>
    )
  }
  createRoot(document.querySelector('#root')).render(<Root />)
}
export function Modal({ close, title, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    let d = ref.current,
      prev = document.activeElement
    d.showModal()
    d.querySelector('input,button').focus()
    return () => {
      d.close()
      prev?.focus()
    }
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return
        let items = [...ref.current.querySelectorAll('button:not(:disabled),input')],
          a = items[0],
          b = items.at(-1)
        if (e.shiftKey && e.target === a) {
          e.preventDefault()
          b.focus()
        }
        if (!e.shiftKey && e.target === b) {
          e.preventDefault()
          a.focus()
        }
      }}
    >
      <div className="line">
        <h2>{title}</h2>
        <button
          aria-label={document.documentElement.lang === 'ar' ? 'إغلاق' : 'Close'}
          className="close"
          onClick={close}
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  )
}
export const money = (n) => (
  <bdi dir="ltr">
    SAR {n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
  </bdi>
)
