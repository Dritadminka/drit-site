                                                                                            
const $ = (s, r = document) => r.querySelector(s);
const fmt = (v) => Number(v).toLocaleString('uk-UA').replace(/\s/g, ' ');

const ICON = {
  pb: '<svg viewBox="0 0 30 30"><circle cx="17" cy="14" r="12" fill="#ffd400"/><path d="M3 11l8-2 3 8-7 3z" fill="#3aa935"/></svg>',
  pumb: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill="#e8283c"/><text x="15" y="18" text-anchor="middle" font-family="Inter,Arial" font-weight="800" font-size="7" fill="#fff">пумб</text></svg>',
  mono: '<svg viewBox="0 0 30 30" fill="#1b1c1f"><ellipse cx="15" cy="20" rx="7" ry="5.5"/><ellipse cx="7" cy="13" rx="2.6" ry="3.4"/><ellipse cx="12" cy="8" rx="2.6" ry="3.4"/><ellipse cx="19" cy="8" rx="2.6" ry="3.4"/><ellipse cx="24" cy="13" rx="2.6" ry="3.4"/></svg>'
};
const OFFERS = [
  { id: 'pb', icon: 'pb', name: 'Оплата частинами ПриватБанк', max: 8 },
  { id: 'pumb', icon: 'pumb', name: 'Плата частинами ПУМБ', max: 8 },
  { id: 'mono', icon: 'mono', name: 'Покупка частинами Монобанк', max: 4 }
];
const DELIVERY = ['Самовивіз з магазину', 'До відділення Нова пошта', 'До відділення Укрпошта', 'До відділення Meest ПОШТА', 'Кур\'єр Нова пошта'];
const PHONE = '+38(063)-567-23-34';
const X = '<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="m6.500 6.500 7 7m0-7-7 7" stroke="#f4f7f0" stroke-width="1.8" stroke-linecap="round"/></svg>';
const CHEV = '<svg width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1.500 6 6 6-6"/></svg>';
const CART = '<svg viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>';

const monthWord = (n) => (n < 5 ? 'місяці' : 'місяців');
let root; let state;

function build() {
  root = document.createElement('div');
  root.className = 'cr'; root.hidden = true;
  root.innerHTML = '<div class="cr__overlay" data-cr-close></div><div class="cr__panel" role="dialog" aria-modal="true" aria-label="Виберіть кредитну пропозицію" tabindex="-1"></div>';
  document.body.append(root);
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) { if (state.dropdown) { state.dropdown = false; render(); } else close(); } });
}

function productInfo() {
  const name = $('.pinfo__title')?.textContent.trim() || '';
  const total = parseInt(($('.pbuy__price')?.textContent || '40999').replace(/\D/g, ''), 10) || 40999;
  return { name, total, img: 'img/product/gallery/1.png' };
}

function render() {
  const { name, total, img } = productInfo();
  const panel = $('.cr__panel', root);
  const head = `<div class="cr__head"><button type="button" class="cr__x" data-cr-x aria-label="Закрити">${X}</button><h2 class="cr__title">Виберіть кредитну пропозицію</h2></div>`;

  if (state.offer) {
    const o = OFFERS.find((x) => x.id === state.offer);
    const n = state.months; const pay = Math.ceil(total / n);
    const months = []; for (let i = 3; i <= o.max; i++) months.push(i);
    panel.innerHTML = `<div class="cr__scroll">${head}
      <div class="cr__prov"><span class="cr__prov-ico">${ICON[o.icon]}</span>
        <div class="cr__prov-txt"><div class="cr__prov-name">${o.name}</div><div class="cr__prov-sub">від 3 до ${o.max} платежів</div></div>
        <div class="cr__prov-sum">${fmt(pay)}₴<small>x ${n} міс.</small></div></div>
      <div class="cr__months">${months.map((m) => `<button type="button" class="cr__month${m === n ? ' is-active' : ''}" data-m="${m}">${m} ${monthWord(m)}</button>`).join('')}</div>
      <dl class="cr__rows">
        <div><dt>Сума в кредит</dt><dd>${fmt(total)}₴</dd></div>
        <div><dt>Перший платіж</dt><dd>${fmt(pay)}₴</dd></div>
        <div><dt>Платежів до завершення</dt><dd>${n - 1}</dd></div>
        <div><dt>Щомісячний платіж</dt><dd>${fmt(pay)}₴</dd></div>
      </dl>
      <p class="cr__phone">Кредит буде оформлено на номер телефону: ${PHONE}</p>
      <button type="button" class="cr__btn cr__btn--solo" data-cr-order>Оформити замовлення</button>
      <p class="cr__agree">Натискаючи на кнопку, ви погоджуєтеся на передачу персональних даних</p></div>`;
    return;
  }

  panel.innerHTML = `<div class="cr__scroll">${head}
    <div class="cr__item"><img src="${img}" alt=""><div class="cr__item-name">${name}</div><div class="cr__item-price">${fmt(total)}₴</div></div>
    <h3 class="cr__lbl">Оберіть спосіб доставки <em>впливає на кредитні пропозиції</em></h3>
    <div class="cr__sel${state.dropdown ? ' is-open' : ''}">
      <button type="button" class="cr__sel-btn${state.delivery ? ' has-val' : ''}" data-cr-sel aria-expanded="${!!state.dropdown}"><span>${state.delivery || 'Вкажіть тип доставки'}</span>${CHEV}</button>
      <ul class="cr__list" ${state.dropdown ? '' : 'hidden'}>${DELIVERY.map((d) => `<li><button type="button" data-d="${d}"${d === state.delivery ? ' class="is-sel"' : ''}>${d}</button></li>`).join('')}</ul>
    </div>
    <h3 class="cr__lbl">Вибір кредитної пропозиції</h3>
    <div class="cr__offers">${OFFERS.map((o) => `<button type="button" class="cr__offer" data-o="${o.id}">
      <span class="cr__offer-sum">${fmt(Math.ceil(total / o.max))} ₴<small>x ${o.max} міс.</small></span>
      <span class="cr__offer-pay">від 3 до ${o.max} платежів</span>
      <span class="cr__offer-bank">${ICON[o.icon]}<span>${o.name.replace(/^(\S+ \S+) /, '$1<br>')}</span></span></button>`).join('')}</div></div>
    <div class="cr__foot"><button type="button" class="cr__btn" data-cr-add>${CART}Додати товар в кошик та продовжити покупки</button></div>`;
}

function onClick(e) {
  const t = e.target;
  if (t.closest('[data-cr-close]')) return close();
  if (t.closest('[data-cr-x]')) { if (state.offer) { state.offer = null; render(); } else close(); return; }
  if (t.closest('[data-cr-sel]')) { state.dropdown = !state.dropdown; render(); return; }
  const d = t.closest('[data-d]'); if (d) { state.delivery = d.dataset.d; state.dropdown = false; render(); return; }
  if (state.dropdown && !t.closest('.cr__sel')) { state.dropdown = false; render(); return; }
  const o = t.closest('[data-o]'); if (o) { state.offer = o.dataset.o; state.months = OFFERS.find((x) => x.id === state.offer).max; render(); return; }
  const m = t.closest('[data-m]'); if (m) { state.months = +m.dataset.m; render(); return; }
  if (t.closest('[data-cr-add]')) { document.dispatchEvent(new CustomEvent('drit:add-to-cart')); close(); return; }
  if (t.closest('[data-cr-order]')) { document.dispatchEvent(new CustomEvent('drit:add-to-cart')); location.href = 'checkout.html'; }
}

export function openCredit() {
  if (!root) build();
  state = { delivery: '', dropdown: false, offer: null, months: 0 };
  render(); root.hidden = false;
  document.body.classList.add('is-credit');
  requestAnimationFrame(() => { root.classList.add('is-open'); $('.cr__panel', root).focus(); });
}
export function close() {
  if (!root || root.hidden) return;
  root.classList.remove('is-open');
  document.body.classList.remove('is-credit');
  setTimeout(() => { root.hidden = true; }, 250);
}

document.addEventListener('click', (e) => { if (e.target.closest('[data-credit]')) openCredit(); });
