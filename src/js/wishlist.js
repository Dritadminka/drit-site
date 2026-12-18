import products from '@data/products.json';
import specs from '@data/specs.json';
import { getWishlist, getWishlistProducts, addFav, removeFav, setWishlist, clearWishlist, onWishlistChange } from './wishlist-store.js';

(function () {
  const grid = document.getElementById('wlGrid');
  if (!grid) return;

  const PHOTO_DIR = 'img/laptops';
  const byKey = new Map(products.map((p) => [p.img, p]));

  const $ = (id) => document.getElementById(id);
  const count = $('wlCount');
  const tabN = $('wlTabN');
  const empty = $('wlEmpty');
  const bar = $('wlBar');
  const addAllBtn = $('wlAddAll');
  const clearBtn = $('wlClear');

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };
  const goods = (n) => `${n} ${plural(n, 'товар', 'товари', 'товарів')}`;

  const ICON = {
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 10.5 4.2 4.2L16.5 5.5"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
    laptop: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="20" y="8" width="80" height="52" rx="4"/><rect x="26" y="14" width="68" height="40" rx="1.5" fill="currentColor" fill-opacity=".08"/><path d="M8 66h104l-6 6H14z" fill="currentColor" fill-opacity=".1"/></svg>'
  };

  function cardHTML(p) {
    const productHref = Number(p.product_id) > 0
      ? `product.html?id=${Number(p.product_id)}`
      : `product.html?image=${encodeURIComponent(p.image_url || p.img || '')}&name=${encodeURIComponent(p.name || p.n || '')}`;
    const specList = (p.specs || specs.defaults).map((v, k) => `<li><span>${specs.labels[k]}:</span> ${esc(v)}</li>`).join('');
    const imageSrc = p.image_url
      ? (/^(https?:)?\//i.test(p.image_url) ? p.image_url : `/${p.image_url}`)
      : `${PHOTO_DIR}/${p.img}.png`;
    const rating = p.rating
      ? `<span class="wl-card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="wl-card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="wl-card__reviews">${ICON.chat}<em>Залишити відгук</em></span>`;
    const dots = p.dots ? `<div class="wl-card__dots">${p.dots.map((c) => `<i style="background:${esc(c)}"></i>`).join('')}</div>` : '';
    return `<article class="wl-card">
        <button class="wl-card__rm" type="button" aria-label="Видалити з обраного" title="Видалити з обраного">${ICON.heart}</button>
        <a href="${productHref}" class="wl-card__img" aria-label="${esc(p.n)}"><img src="${esc(imageSrc)}" alt="" loading="lazy" decoding="async"></a>
        ${dots}
        <a href="${productHref}" class="wl-card__name" title="${esc(p.n)}">${esc(p.n)}</a>
        <div class="wl-card__rating">${rating}</div>
        <div class="wl-card__prices">
          <div>
            <div class="wl-card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
            <div class="wl-card__price">${fmt(p.price)}₴</div>
          </div>
          <button class="wl-card__buy" type="button" aria-label="До кошика">${ICON.cart}</button>
        </div>
        <div class="wl-card__bonus">${ICON.coin}<b>+${p.bonus} ₴</b> на бонусний рахунок</div>
        <ul class="wl-card__specs">${specList}</ul>
      </article>`;
  }

  function makeItem(p) {
    const li = document.createElement('li');
    li.className = 'wl-item is-new';
    li.dataset.key = p.img;
    li.innerHTML = cardHTML(p);
    li.addEventListener('animationend', () => li.classList.remove('is-new'), { once: true });
    return li;
  }

  function getDisplayProduct(key) {
    const saved = getWishlistProducts().find((item) => item.key === key);
    const local = byKey.get(key);
    if (!saved) return local || null;
    const price = Number(saved.price) || local?.price || 0;
    return {
      ...local,
      n: saved.name || local?.n || 'Товар',
      img: key,
      image_url: saved.image_url || local?.image_url || '',
      product_id: Number(saved.product_id) || null,
      price,
      old: saved.old_price == null ? local?.old : Number(saved.old_price) || undefined,
      bonus: local?.bonus ?? Math.round(price * 0.01),
      specs: local?.specs || specs.defaults,
    };
  }

  const currentKeys = () => getWishlist();

                                                                         
  function render() {
    const keys = currentKeys();
    const have = new Map([...grid.children].map((li) => [li.dataset.key, li]));
    const cards = keys.map((key) => {
      const existing = have.get(key);
      const product = getDisplayProduct(key);
      return existing || (product ? makeItem(product) : null);
    }).filter(Boolean);
    grid.replaceChildren(...cards);

    const n = keys.length;
    count.textContent = goods(n);
    tabN.textContent = n;
    empty.hidden = n > 0;
    grid.hidden = n === 0;
    bar.hidden = n === 0;
  }

                                                                         
  const productKey = (value) => decodeURIComponent(String(value || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]+$/, ''));
  let dbProductsPromise;
  function getDatabaseProducts() {
    if (!dbProductsPromise) {
      dbProductsPromise = fetch('/api/products/')
        .then(async (response) => {
          const data = await response.json().catch(() => []);
          if (!response.ok || !Array.isArray(data)) throw new Error('Не вдалося завантажити товари з Django');
          return data;
        })
        .catch((error) => { dbProductsPromise = null; throw error; });
    }
    return dbProductsPromise;
  }
  async function findDatabaseProduct(key) {
    const data = await getDatabaseProducts();
    const productId = Number(String(key).match(/^product-(\d+)$/)?.[1]);
    return data.find((item) => (productId ? Number(item.id) === productId : productKey(item.image_url) === key) && Number(item.id)) || null;
  }
  async function addDatabaseProduct(key) {
    const token = await window.getDritFirebaseIdToken?.();
    if (!token) throw new Error('Спочатку увійдіть в акаунт');
    const product = await findDatabaseProduct(key);
    if (!product) throw new Error('Не знайшов цей товар у базі Django');

    const response = await fetch('/api/cart/items/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ product_id: Number(product.id), quantity: 1 }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.error || `Помилка Django API: ${response.status}`);

    const cartResponse = await fetch('/api/cart/', { headers: { Authorization: `Bearer ${token}` } });
    const cartData = await cartResponse.json().catch(() => null);
    if (!cartResponse.ok) throw new Error(cartData?.error || `Помилка Django API: ${cartResponse.status}`);
    const badge = document.getElementById('cartCount');
    const count = Number(cartData.total_count) || 0;
    try { localStorage.setItem('drit_cart', String(count)); } catch {}
    if (badge) { badge.textContent = count; badge.hidden = count === 0; }
    return product;
  }

                                                 
  const toastEl = $('wlToast');
  const toastText = $('wlToastText');
  const toastAct = $('wlToastAct');
  let toastTimer = 0, toastHide = 0, toastFn = null;

  function toast(text, actLabel, onAct) {
    clearTimeout(toastTimer); clearTimeout(toastHide);
    toastText.textContent = text;
    toastFn = onAct || null;
    toastAct.textContent = actLabel || '';
    toastAct.hidden = !actLabel;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-on'));
    toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() {
    toastEl.classList.remove('is-on');
    toastHide = setTimeout(() => { toastEl.hidden = true; }, 220);
  }
  toastAct.addEventListener('click', () => {
    const fn = toastFn;
    hideToast();
    if (fn) fn();
  });

                    
  function removeItem(li) {
    const key = li.dataset.key;
    const index = currentKeys().indexOf(key);
    li.classList.add('is-removing');
    setTimeout(() => {
      removeFav(key);
      toast('Товар видалено з обраного', 'Повернути', () => addFav(key, index));
    }, 220);
  }

  grid.addEventListener('click', (e) => {
    if (e.target.closest('a[href="#"]')) e.preventDefault();

    const rm = e.target.closest('.wl-card__rm');
    if (rm) { removeItem(rm.closest('.wl-item')); return; }

    const buy = e.target.closest('.wl-card__buy');
    if (!buy || buy.classList.contains('is-added') || buy.disabled) return;
    const key = buy.closest('.wl-item')?.dataset.key;
    if (!key) return;
    buy.disabled = true;
    addDatabaseProduct(key).then(() => {
      buy.classList.add('is-added');
      buy.innerHTML = ICON.check;
      toast('Товар додано до кошика', 'Перейти до кошика', () => { location.href = 'cart.html'; });
      setTimeout(() => { buy.classList.remove('is-added'); buy.innerHTML = ICON.cart; }, 1600);
    }).catch((error) => {
      toast(error.message, 'Перейти до кошика', () => { location.href = 'cart.html'; });
    }).finally(() => { buy.disabled = false; });
  });

  addAllBtn.addEventListener('click', async () => {
    const keys = currentKeys();
    if (!keys.length || addAllBtn.disabled) return;
    addAllBtn.disabled = true;
    let added = 0;
    let failed = 0;
    for (const key of keys) {
      try { await addDatabaseProduct(key); added += 1; }
      catch (error) { failed += 1; console.warn(`Не вдалося додати ${key}:`, error.message); }
    }
    addAllBtn.disabled = false;
    if (added) {
      const message = failed ? `${goods(added)} додано, ${failed} не вдалося додати` : `${goods(added)} додано до кошика`;
      toast(message, 'Перейти до кошика', () => { location.href = 'cart.html'; });
    } else {
      toast('Не вдалося додати товари. Перевірте вхід і наявність товарів у базі.');
    }
  });

  clearBtn.addEventListener('click', () => {
    const snapshot = getWishlist();
    if (!snapshot.length) return;
    clearWishlist();
    toast('Список обраного очищено', 'Повернути', () => setWishlist(snapshot));
  });

                                                                         
  onWishlistChange(render);

                                                               
  grid.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG' && e.target.closest('.wl-card__img')) e.target.outerHTML = ICON.laptop;
  }, true);

  render();
})();
