import React, { useState } from 'react'
import { mount, Modal, money } from './shared'
import './style.css'
const goods = [
  ['7710', 'Titanium Watch', 'ساعة تيتانيوم ذكية', 1849, 20],
  ['9842', 'Aether Pro ANC', 'سماعة إيثر برو', 1299, 25],
  ['3190', 'Nomad 140W', 'شاحن نوماد 140 واط', 289, 22],
  ['5421', 'Majlis 4K', 'جهاز عرض المجلس 4K', 3490, 17],
]
function Product({ i }) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden="true">
      <defs>
        <linearGradient id={'s' + i} x2="1" y2=".3">
          {['#505a58', '#faf7ed', '#939997', '#f7f3ea', '#717d79'].map((c, k) => (
            <stop key={k} offset={k / 4} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <g transform="rotate(-16 120 90)" fill={'url(#s' + i + ')'}>
        {
          [
            <g>
              <rect x="87" y="8" width="66" height="164" rx="17" fill="#293a39" />
              {[19, 26, 33, 147, 154, 161].map((y) => (
                <path key={y} stroke="#536260" d={'M90 ' + y + 'h60'} />
              ))}
              <rect x="168" y="66" width="9" height="19" rx="4" />
              <rect x="68" y="36" width="104" height="108" rx="28" />
              <rect x="73" y="41" width="94" height="98" rx="24" fill="#09292a" />
              <circle
                cx="120"
                cy="90"
                r="38"
                stroke="#8af4c7"
                strokeWidth="4"
                strokeDasharray="175 65"
                fill="none"
              />
              <circle
                cx="120"
                cy="90"
                r="29"
                stroke="#e7af6d"
                strokeWidth="3"
                strokeDasharray="112 74"
                fill="none"
              />
              <path fill="none" stroke="white" strokeWidth="3" d="M101 73L120 90L140 81" />
            </g>,
            <g>
              <path
                d="M56 114V85a64 64 0 0 1 128 0v29"
                stroke="#222d32"
                strokeWidth="16"
                fill="none"
              />
              {[46, 149].map((x) => (
                <g key={x}>
                  <rect x={x} y="70" width="45" height="80" rx="22" fill="#222d32" />
                  <rect x={x + 5} y="74" width="35" height="72" rx="18" />
                </g>
              ))}
            </g>,
            <g>
              <rect x="67" y="40" width="106" height="110" rx="18" />
              <rect x="72" y="44" width="91" height="100" rx="16" fill="#343d42" />
              {[70, 88, 106].map((y) => (
                <rect key={y} x="100" y={y} width="35" height="8" rx="4" fill="#e8a449" />
              ))}
            </g>,
            <g>
              <rect x="35" y="48" width="170" height="91" rx="23" />
              <rect x="40" y="56" width="160" height="77" rx="19" fill="#252732" />
              <circle cx="150" cy="94" r="32" fill="#636682" />
              <circle cx="150" cy="94" r="25" fill="#22243d" />
              <circle cx="141" cy="87" r="8" fill="#8283b2" />
            </g>,
          ][i]
        }
      </g>
    </svg>
  )
}
function Shop({ t, ar }) {
  const [cart, C] = useState([0, 1, 1, 0]),
    [liked, L] = useState([]),
    [show, S] = useState(''),
    [error, E] = useState(false)
  const count = cart.reduce((a, b) => a + b),
    total = cart.reduce((a, b, i) => a + b * goods[i][3], 0)
  function change(i, d) {
    C(cart.map((q, j) => (j === i ? Math.min(9, Math.max(0, q + d)) : q)))
  }
  const title = t('Your bag', 'سلة التسوق'),
    summary = show === 'review'
  return (
    <main>
      <header className="line">
        <strong dir="ltr">
          najd<span>tech.</span>
        </strong>
        <button id="bag" className="primary" onClick={() => S('bag')}>
          {title}　{count}
        </button>
      </header>
      <section>
        <small>
          <bdi dir="ltr">NAJD EDITIONS　 /　 01</bdi>
        </small>
        <h1>{t('Everyday essentials', 'تقنية لكل يوم')}</h1>
        <p>
          {t(
            'A collection of four. Free delivery in Riyadh.',
            'أربعة منتجات مختارة مع توصيل مجاني في الرياض.',
          )}
        </p>
      </section>
      <div className="grid">
        {goods.map(([id, en, arab, v, d], i) => (
          <article key={id}>
            <div className={'art art' + i}>
              <span className="off">
                <bdi dir="ltr">−{d}%</bdi>
              </span>
              <button
                aria-label={t('Favourite ' + en, 'المفضلة ' + arab)}
                aria-pressed={liked.includes(i)}
                className="heart"
                onClick={() =>
                  L(liked.includes(i) ? liked.filter((n) => n !== i) : [...liked, i])
                }
              >
                {liked.includes(i) ? '♥' : '♡'}
              </button>
              <Product i={i} />
            </div>
            <small>
              <bdi dir="ltr">
                SKU-{id}-{i === 3 ? 'AE' : 'SA'}
              </bdi>
            </small>
            <h3>{t(en, arab)}</h3>
            <p>{money(v)}</p>
            <button
              className="add"
              onClick={() => {
                E(i === 3)
                if (i !== 3) {
                  change(i, 1)
                  S('bag')
                }
              }}
              disabled={cart[i] >= 9}
            >
              {i === 3
                ? t('Out of stock', 'نفد المخزون')
                : cart[i] >= 9
                  ? t('Limit reached', 'الحد الأقصى')
                  : t('+ Add to bag', 'أضف إلى السلة +')}
            </button>
            {i === 3 && error && (
              <p role="alert">
                {t('Unavailable. Your bag is unchanged.', 'المنتج غير متوفر. لم تتغير السلة.')}
              </p>
            )}
          </article>
        ))}
      </div>
      {show && (
        <Modal
          close={() => S('')}
          title={summary ? t('Order preview', 'معاينة الطلب') : title + ' (' + count + ')'}
        >
          <div className="items">
            {cart.map((q, i) =>
              q ? (
                <div className="row" key={i}>
                  <Product i={i} />
                  <div>
                    <b>{t(goods[i][1], goods[i][2])}</b>
                    <small>
                      <bdi dir="ltr">
                        SKU-{goods[i][0]}-{i === 3 ? 'AE' : 'SA'}
                      </bdi>
                    </small>
                    {summary ? (
                      ' × ' + q
                    ) : (
                      <div className="qty">
                        <button aria-label={t('Decrease', 'تقليل')} onClick={() => change(i, -1)}>
                          −
                        </button>
                        {q}
                        <button
                          disabled={q >= 9}
                          aria-label={t('Increase', 'زيادة')}
                          onClick={() => change(i, 1)}
                        >
                          +
                        </button>
                        <button className="remove" onClick={() => change(i, -9)}>
                          {t('Remove', 'حذف')}
                        </button>
                      </div>
                    )}
                  </div>
                  <strong>{money(q * goods[i][3])}</strong>
                </div>
              ) : null,
            )}
            {!count && <p>{t('Your bag is empty', 'السلة فارغة')}</p>}
          </div>
          <div className="line total">
            <b>{t('Subtotal', 'المجموع')}</b>
            {money(total)}
          </div>
          {summary && (
            <p>
              {t('Demo only. No order or payment.', 'للعرض فقط. لن يتم إرسال الطلب أو الدفع.')}
            </p>
          )}
          <button
            className="primary full"
            onClick={() => S(!count ? '' : summary ? 'bag' : 'review')}
          >
            {!count
              ? t('Continue shopping', 'متابعة التسوق')
              : summary
                ? title
                : t('Review order', 'مراجعة الطلب')}
          </button>
        </Modal>
      )}
    </main>
  )
}
mount(Shop)
