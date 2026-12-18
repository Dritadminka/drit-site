                                              
                                                                                                                                   
                                                                                                         

import recommended from '@data/recommended.json';
import { getItem, buildTable } from './compare-data.js';
import { getCompare, removeCompare, clearCategory, addCompare, isCompared, onCompareChange, MAX_PER_CATEGORY } from './compare-store.js';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

(function () {
  const panel = document.getElementById('cmpPanel');
  if (!panel) return;

  const $ = (id) => document.getElementById(id);
  const mainEl = document.querySelector('main.cmp');
  const emptyBox = $('cmpEmpty');
  const countEl = $('cmpCount');
  const tabsEl = $('cmpTabs');
  const topEl = $('cmpTop');
  const bodyEl = $('cmpBody');
  const miniEl = $('cmpMini');
  const stickyEl = $('cmpSticky');
  const diffInput = $('cmpDiff');
  const clearBtn = $('cmpClear');
  const recsEl = $('cmpRecs');

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  const goods = (n) => `${n} ${plural(n, 'товар', 'товари', 'товарів')}`;

  const ICON = {
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    scales: '<svg width="19" height="14" viewBox="0 0 45 34" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="M.8 4.8H18.1M23.9 4.8H44.2"/><circle cx="21" cy="4.8" r="2.7"/><path d="M9.3 12.7 3.34 22.92A6.9 6.9 0 1 0 15.26 22.92ZM2.6 24.8H16M33.5 12.7l-5.96 10.22A6.9 6.9 0 1 0 39.46 22.92ZM26.8 24.8h13.4"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m3 3 14 14M17 3 3 17"/></svg>',
    plus: '<svg viewBox="0 0 66 66" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M33 1v64M1 33h64"/></svg>',
    chevron: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10.5 5-5 5 5"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="currentColor"/><path d="M9 4.6v5.2" stroke="#f3f7ef" stroke-width="1.9" stroke-linecap="round"/><circle cx="9" cy="13" r="1.1" fill="#f3f7ef"/></svg>',
    laptop: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="20" y="8" width="80" height="52" rx="4"/><rect x="26" y="14" width="68" height="40" rx="1.5" fill="currentColor" fill-opacity=".08"/><path d="M8 66h104l-6 6H14z" fill="currentColor" fill-opacity=".1"/></svg>',
    scalesBig: '<svg viewBox="0 1 26 20" fill="none" stroke="currentColor" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 4h24"/><circle cx="13" cy="3.5" r="1.7" fill="#f3f7ef"/><path d="M6.5 5.4 3.4 13.7a3.6 3.6 0 1 0 6.2 0ZM19.5 5.4l-3.1 8.3a3.6 3.6 0 1 0 6.2 0Z"/></svg>'
  };

                               
  const TAB_KEY = 'drit_cmp_tab';
  let activeCat = '';
  try { activeCat = sessionStorage.getItem(TAB_KEY) || ''; } catch {}
  let diffOnly = false;
  const collapsed = new Set();                                                                  

  function entries() {
    return getCompare().map((x) => ({ ...x, item: getItem(x.k) })).filter((x) => x.item);
  }

                                 
  function ratingHTML(p) {
    return p.rating
      ? `<span class="cmp-card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="cmp-card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="cmp-card__reviews">${ICON.chat}<em>Залишити відгук</em></span>`;
  }

  function photo(p, cls) {
    return p.img ? `<img class="${cls}" src="${p.img}" alt="" loading="lazy" decoding="async">` : ICON.laptop;
  }

  function cardHTML(p) {
    return `<article class="cmp-card" data-key="${esc(p.key)}">
      <button class="cmp-card__rm" type="button" aria-label="Прибрати з порівняння" title="Прибрати з порівняння">${ICON.close}</button>
      <a href="${p.page}" class="cmp-card__img" aria-label="${esc(p.name)}">${photo(p, '')}</a>
      <a href="${p.page}" class="cmp-card__name" title="${esc(p.name)}">${esc(p.name)}</a>
      <div class="cmp-card__rating">${ratingHTML(p)}</div>
      <div class="cmp-card__prices">
        <div>
          <div class="cmp-card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
          <div class="cmp-card__price">${fmt(p.price)}₴</div>
        </div>
        <button class="cmp-card__buy" type="button" aria-label="До кошика">${ICON.cart}</button>
      </div>
      <div class="cmp-card__bonus">${ICON.coin}<span><b>+${p.bonus} ₴</b> на бонусний рахунок</span></div>
    </article>`;
  }

  const addCardHTML = (href, mini) => `<a href="${href}" class="cmp-add${mini ? ' cmp-add--mini' : ''}">
      <span class="cmp-add__plus">${ICON.plus}</span>
      <span class="cmp-add__text">Додати товар до порівняння</span>
    </a>`;

  function introHTML(n) {
    if (n < 2) {
      return `<p class="cmp-intro__lead">${ICON.info}Додайте ще один товар.</p>
        <p>Для порівняння характеристик необхідно щонайменше 2 товари.</p>
        <p>Додайте до порівняння ще 1 товар, щоб зробити вибір між ними.</p>`;
    }
    return `<p>Порівняйте характеристики<br>та оберіть підходящий товар.</p>
      <p>Ви можете переглянути лише відмінності між товарами, увімкнувши фільтр <b>«Тільки відмінності»</b>.</p>`;
  }

  function miniHTML(items, page) {
    const cells = items.map((p) => `<div class="cmp-mini__cell" data-key="${esc(p.key)}">
        <button class="cmp-mini__rm" type="button" aria-label="Прибрати з порівняння" title="Прибрати з порівняння">${ICON.close}</button>
        <a href="${p.page}" class="cmp-mini__img" aria-label="${esc(p.name)}">${photo(p, '')}</a>
        <a href="${p.page}" class="cmp-mini__name" title="${esc(p.name)}">${esc(p.name)}</a>
        <div class="cmp-mini__price">${fmt(p.price)}₴</div>
        <button class="cmp-card__buy cmp-mini__buy" type="button" aria-label="До кошика">${ICON.cart}</button>
      </div>`).join('');
    const add = items.length < MAX_PER_CATEGORY ? `<div class="cmp-mini__cell cmp-mini__cell--add">${addCardHTML(page, true)}</div>` : '';
    return `<div class="cmp-mini__lead"><b>Характеристики</b><span>Порівняння ${goods(items.length)}</span></div>${cells}${add}`;
  }

                                  
  function tableHTML(items) {
    const groups = buildTable(items);
    return groups.map((g, gi) => {
      const rows = g.rows.map((r) => `<div class="cmp-row${r.same ? ' is-same' : ''}">
          <div class="cmp-row__label">${esc(r.label)}</div>
          ${r.cells.map((c) => `<div class="cmp-row__cell">${esc(c)}</div>`).join('')}
        </div>`).join('');
      return `<section class="cmp-group${collapsed.has(g.title) ? ' is-collapsed' : ''}" data-group="${esc(g.title)}" data-index="${gi}">
        <button class="cmp-group__head" type="button" aria-expanded="${!collapsed.has(g.title)}">
          <span class="cmp-group__title">${esc(g.title)}</span>
          <span class="cmp-group__chev" aria-hidden="true">${ICON.chevron}</span>
        </button>
        <div class="cmp-group__rows">${rows}</div>
      </section>`;
    }).join('') + '<p class="cmp-nodiff" hidden>Відмінностей між товарами не знайдено.</p>';
  }

  function applyDiff() {
    const on = diffOnly && !diffInput.disabled;
    bodyEl.classList.toggle('is-diff', on);
    let visibleGroups = 0;
    bodyEl.querySelectorAll('.cmp-group').forEach((g) => {
      const has = g.querySelector('.cmp-row:not(.is-same)');
      g.hidden = on && !has;
      if (!g.hidden) visibleGroups++;
    });
    const nd = bodyEl.querySelector('.cmp-nodiff');
    if (nd) nd.hidden = !(on && visibleGroups === 0);
  }

                                          
  function render() {
    const all = entries();
    const cats = [];
    all.forEach((x) => { if (!cats.includes(x.c)) cats.push(x.c); });

    if (!cats.length) {
      emptyBox.hidden = false;
      mainEl.classList.remove('has-list');
      panel.hidden = true;
      recsEl.hidden = true;
      countEl.textContent = goods(0);
      return;
    }
    emptyBox.hidden = true;
    mainEl.classList.add('has-list');
    panel.hidden = false;
    recsEl.hidden = false;

    if (!cats.includes(activeCat)) activeCat = cats[0];
    try { sessionStorage.setItem(TAB_KEY, activeCat); } catch {}

    const items = all.filter((x) => x.c === activeCat).map((x) => x.item);
    const n = items.length;
    const page = items[0].page;
    countEl.textContent = goods(n);

    tabsEl.innerHTML = cats.map((c) => {
      const k = all.filter((x) => x.c === c).length;
      return `<button class="cmp-tab${c === activeCat ? ' is-active' : ''}" type="button" role="tab" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)} <span>(${k})</span></button>`;
    }).join('');

    diffInput.disabled = n < 2;
    diffInput.closest('.cmp-switch').classList.toggle('is-disabled', n < 2);
    if (n < 2) { diffOnly = false; diffInput.checked = false; }

    topEl.innerHTML = `<div class="cmp-top__intro">${introHTML(n)}</div>
      <div class="cmp-top__cards">${items.map(cardHTML).join('')}${n < MAX_PER_CATEGORY ? addCardHTML(page, false) : ''}</div>`;

    if (n < 2) {
      bodyEl.innerHTML = `<div class="cmp-wait">
        <div class="cmp-wait__icon">${ICON.scalesBig}</div>
        <p>Таблиця характеристик з’явиться після додавання другого товару.</p>
      </div>`;
      miniEl.innerHTML = '';
    } else {
      bodyEl.innerHTML = tableHTML(items);
      miniEl.innerHTML = miniHTML(items, page);
      applyDiff();
    }
    bodyEl.classList.toggle('is-table', n >= 2);
    panel.classList.toggle('is-single', n < 2);
    updateStuck();
  }

                                                                                                  
  let raf = 0;
  function updateStuck() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const hasTable = bodyEl.classList.contains('is-table');
      let stuck = false;
      if (hasTable) {
        const bar = stickyEl.querySelector('.cmp-bar').getBoundingClientRect();
        const mini = miniEl.getBoundingClientRect();
                                                             
        stuck = topEl.getBoundingClientRect().bottom <= bar.bottom + (mini.height || 150);
      }
      stickyEl.classList.toggle('is-stuck', stuck);
      miniEl.setAttribute('aria-hidden', String(!stuck));
    });
  }
  window.addEventListener('scroll', updateStuck, { passive: true });
  window.addEventListener('resize', updateStuck);

                                                          
  function addToCart(btn) {
    if (btn.classList.contains('is-added')) return;
    btn.classList.add('is-added');
    const badge = $('cartCount');
    let cur = 0;
    try { cur = parseInt(localStorage.getItem('drit_cart'), 10); } catch {}
    if (!Number.isFinite(cur)) cur = parseInt(badge?.textContent, 10) || 0;
    const next = cur + 1;
    try { localStorage.setItem('drit_cart', String(next)); } catch {}
    if (badge) { badge.textContent = next; badge.hidden = false; }
  }

                                
  panel.addEventListener('click', (e) => {
    const tab = e.target.closest('.cmp-tab');
    if (tab) { activeCat = tab.dataset.cat; render(); return; }

    const rm = e.target.closest('.cmp-card__rm, .cmp-mini__rm');
    if (rm) { removeCompare(rm.closest('[data-key]').dataset.key); return; }

    const buy = e.target.closest('.cmp-card__buy');
    if (buy) { addToCart(buy); return; }

    const head = e.target.closest('.cmp-group__head');
    if (head) {
      const g = head.closest('.cmp-group');
      const off = g.classList.toggle('is-collapsed');
      head.setAttribute('aria-expanded', String(!off));
      if (off) collapsed.add(g.dataset.group); else collapsed.delete(g.dataset.group);
    }
  });

  diffInput.addEventListener('change', () => { diffOnly = diffInput.checked; applyDiff(); updateStuck(); });
  clearBtn.addEventListener('click', () => clearCategory(activeCat));

                                                  
  panel.addEventListener('error', (e) => {
    if (e.target.tagName !== 'IMG') return;
    e.target.outerHTML = ICON.laptop;
  }, true);

  onCompareChange(render);

                                                  
                                                                                                    
  const laptop = (key) => { const p = getItem(key); return p && { ...p, k: key, src: p.img, cmp: true }; };
  const acc = (img) => { const p = recommended.find((r) => r.img === img); return p && { k: img, name: p.n, src: `img/recs/${img}.png`, price: p.price, bonus: p.bonus, rating: [p.rating, p.reviews], cmp: false }; };
  const recs = [
    laptop('07-hp-omnibook-3-16'), laptop('05-apple-macbook-neo-13'), acc('jbl-t450bt'),
    acc('logitech-g502'), acc('case-logic-bag'), laptop('06-asus-vivobook-15'),
    laptop('03-asus-vivobook-go-15'), acc('picard-bag'), acc('logitech-m185')
  ].filter(Boolean);

  const track = $('recTrack');
  function recHTML(p) {
    const productHref = Number(p.id || p.product_id) > 0
      ? `product.html?id=${Number(p.id || p.product_id)}`
      : `product.html?image=${encodeURIComponent(p.src || p.k || '')}&name=${encodeURIComponent(p.name || '')}`;
    const fav = isFav(p.k), cmp = p.cmp && isCompared(p.k);
    const rating = p.rating
      ? `<span class="rcard__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="rcard__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="rcard__reviews">${ICON.chat}<em>Залишити відгук</em></span>`;
    const dots = p.dots ? `<div class="rcard__dots">${p.dots.map((c) => `<i style="background:${esc(c)}"></i>`).join('')}</div>` : '';
    return `<li class="rcard" data-key="${esc(p.k)}" data-cmp="${p.cmp ? 1 : 0}">
      <button class="rcard__round rcard__round--fav${fav ? ' is-on' : ''}" type="button" aria-label="В обране" aria-pressed="${fav}">${ICON.heart}</button>
      <button class="rcard__round rcard__round--cmp${cmp ? ' is-on' : ''}" type="button" aria-label="Порівняти">${ICON.scales}</button>
      <a href="${productHref}" class="rcard__img" aria-label="${esc(p.name)}"><img src="${p.src}" alt="" loading="lazy" decoding="async"></a>
      ${dots}
      <a href="${productHref}" class="rcard__name" title="${esc(p.name)}">${esc(p.name)}</a>
      <div class="rcard__rating">${rating}</div>
      ${p.old ? `<div class="rcard__old">${fmt(p.old)}₴</div>` : ''}
      <div class="rcard__price${p.old ? ' rcard__price--sale' : ''}">${fmt(p.price)}₴</div>
      <button class="rcard__buy" type="button" aria-label="До кошика">${ICON.cart}</button>
      <div class="rcard__bonus">${ICON.coin}<span><b>+${p.bonus} ₴</b> на бонусний рахунок</span></div>
    </li>`;
  }
  track.innerHTML = recs.map(recHTML).join('');

  function syncRecs() {
    track.querySelectorAll('.rcard').forEach((li) => {
      const k = li.dataset.key;
      const f = li.querySelector('.rcard__round--fav');
      const on = isFav(k);
      f.classList.toggle('is-on', on); f.setAttribute('aria-pressed', String(on));
      if (li.dataset.cmp === '1') li.querySelector('.rcard__round--cmp').classList.toggle('is-on', isCompared(k));
    });
  }
  onWishlistChange(syncRecs);
  onCompareChange(syncRecs);

  track.addEventListener('click', async (e) => {
    const li = e.target.closest('.rcard');
    if (!li) return;
    const k = li.dataset.key;
    const buy = e.target.closest('.rcard__buy');
    if (buy) { addToCart(buy); return; }
    const fav = e.target.closest('.rcard__round--fav');
    if (fav) { toggleFav(k); return; }
    const cmp = e.target.closest('.rcard__round--cmp');
    if (cmp) {
      if (li.dataset.cmp !== '1') { cmp.classList.toggle('is-on'); return; }                                                       
      if (isCompared(k)) removeCompare(k);
      else addCompare(k, getItem(k).cat);
    }
  });

  track.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.outerHTML = ICON.laptop;
  }, true);

  const vp = $('recViewport');
  const step = () => (vp.querySelector('.rcard')?.getBoundingClientRect().width || 0) + parseFloat(getComputedStyle(track).columnGap || 0);
  $('recPrev').addEventListener('click', () => vp.scrollBy({ left: -step() }));
  $('recNext').addEventListener('click', () => vp.scrollBy({ left: step() }));

  render();
})();
