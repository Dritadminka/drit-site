import products from '@data/products.json';
import cartItems from '@data/cart-items.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

(function () {
  const grid = document.getElementById('products');
  if (!grid) return;

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = (s) => s.replace(/\s+/g, ' ').trim();

  const I = {
    close: '<svg width="25" height="25" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m1 1 23 23M24 1 1 24"/></svg>',
    heart: '<svg viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    heartS: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    trash: '<svg viewBox="0 0 30 33" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6h28M8 6V4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2M4.5 6v21a5 5 0 0 0 5 5h11a5 5 0 0 0 5-5V6M11.5 12.5v13M18.5 12.5v13"/></svg>',
    compare: '<svg width="19" height="14" viewBox="0 0 45 34" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="M.8 4.8H18.1M23.9 4.8H44.2"/><circle cx="21" cy="4.8" r="2.7"/><path d="M9.3 12.7 3.34 22.92A6.9 6.9 0 1 0 15.26 22.92ZM2.6 24.8H16M33.5 12.7l-5.96 10.22A6.9 6.9 0 1 0 39.46 22.92ZM26.8 24.8h13.4"/></svg>',
    star: '<svg class="star" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg class="chat" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="24" height="23" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    prev: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7H1m6-6L1 7l6 6"/></svg>',
    next: '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 7h16m-6-6 6 6-6 6"/></svg>'
  };

  const cards = (items = []) => items.map((p) => `
          <li class="cm-card">
            <button class="cm-card__round cm-card__round--fav" type="button" data-fav-key="${esc(imageKey(p.image_url))}" data-product-id="${Number(p.productId)}" aria-label="В обране" aria-pressed="${isFav(imageKey(p.image_url))}">${I.heartS}</button>
            <button class="cm-card__round cm-card__round--cmp" type="button" aria-label="Порівняти" aria-pressed="false">${I.compare}</button>
            <a href="product.html?id=${Number(p.productId)}" class="cm-card__img" aria-label="${esc(p.n)}"><img src="${esc(imageSrc(p))}" alt="" loading="lazy" decoding="async"></a>
            <a href="product.html?id=${Number(p.productId)}" class="cm-card__name">${esc(p.n)}</a>
            <div class="cm-card__rating">${I.star}<em>${p.rating || '—'}</em></div>
            <div class="cm-card__price">${fmt(Number(p.price) || 0)}₴</div>
            <button class="cm-card__buy" type="button" data-product-id="${p.productId}" aria-label="До кошика">${I.cart}</button>
          </li>`).join('');

  const root = document.createElement('div');
  root.className = 'cmodal';
  root.id = 'cartModal';
  root.hidden = true;
  root.innerHTML = `
    <div class="cmodal__overlay" data-close></div>
    <section class="cmodal__panel cmodal__panel--item" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cmTitle">
      <h2 class="cmodal__title" id="cmTitle">Товар додано до кошика</h2>
      <button class="cmodal__close" type="button" data-close aria-label="Закрити">${I.close}</button>

      <div class="cm-item">
        <a href="#" class="cm-item__img"><img id="cmImg" src="" alt=""></a>
        <a href="#" class="cm-item__title" id="cmName"></a>
        <div class="cm-item__old" id="cmOld"></div>
        <div class="cm-item__price" id="cmPrice"></div>
        <span class="cm-item__sep" aria-hidden="true"></span>
        <button class="cm-qty__btn cm-qty__btn--minus" type="button" id="cmMinus" aria-label="Менше"></button>
        <input class="cm-qty__input" id="cmQty" type="text" inputmode="numeric" value="1" aria-label="Кількість">
        <button class="cm-qty__btn cm-qty__btn--plus" type="button" id="cmPlus" aria-label="Більше"></button>
        <button class="cm-item__act cm-item__fav" type="button" id="cmFav" aria-label="В обране" aria-pressed="false">${I.heart}</button>
        <button class="cm-item__act cm-item__del" type="button" id="cmDel" aria-label="Видалити з кошика">${I.trash}</button>
      </div>

      <div class="cm-actions">
        <a href="cart.html" class="cm-btn cm-btn--fill">Перейти до кошика</a>
        <a href="checkout.html" class="cm-btn cm-btn--line">Оформити замовлення</a>
      </div>
      <hr class="cm-hr">

      <h3 class="cm-recs__title">Вам може знадобитися</h3>
      <button class="cm-recs__arrow cm-recs__arrow--prev" id="cmPrev" type="button" aria-label="Назад">${I.prev}</button>
      <div class="cm-recs__viewport" id="cmView">
        <ul class="cm-recs__track" id="cmTrack"></ul>
      </div>
      <button class="cm-recs__arrow cm-recs__arrow--next" id="cmNext" type="button" aria-label="Далі">${I.next}</button>
    </section>
    <section class="cmodal__panel cmodal__panel--empty" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cmeTitle">
      <h2 class="cmodal__title" id="cmeTitle">Ваш кошик порожній</h2>
      <button class="cmodal__close" type="button" data-close aria-label="Закрити">${I.close}</button>
      <p class="cme__sub">Додайте в кошик товари, які хочете придбати</p>
      <img class="cme__img" src="img/cart/image2323.png" alt="" width="1712" height="1806">
      <a href="#" class="cme__promo">Дивитися акційні пропозиції</a>
      <hr class="cme__hr">
      <h3 class="cme__recs-title">Останні переглянуті товари</h3>
      <div class="cme__viewport" id="cmeView"><ul class="cme__track" id="cmeTrack"></ul></div>
      <button class="cme__next" id="cmeNext" type="button" aria-label="Далі">${I.next}</button>
    </section>`;
  document.body.appendChild(root);

  const $ = (id) => document.getElementById(id);
  const counter = document.getElementById('cartCount');
  const cart = new Map();                       
  let current = null;
  let lastFocus = null;
  const productIdsByImage = new Map();
  const productsById = new Map();
  let catalogProducts = [];

  const imageKey = (value) => String(value || '').split('/').pop().replace(/\.[^.]+$/, '');
  const imageSrc = (product) => {
    const image = product.image_url || '';
    return image.startsWith('http') || image.startsWith('/') ? image : `/${image}`;
  };
  const shuffled = (values) => {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  function renderRecommendations(excludedIds = []) {
    const excluded = new Set(excludedIds.map(Number));
    const selected = shuffled(catalogProducts.filter((p) => !excluded.has(p.productId))).slice(0, 8);
    $('cmTrack').innerHTML = cards(selected);
    $('cmeTrack').innerHTML = cards(selected);
  }
  const catalogReady = fetch('/api/products/')
    .then(async (response) => {
      const rows = await response.json().catch(() => []);
      if (!response.ok || !Array.isArray(rows)) return;
      rows.forEach((row) => {
        if (Number(row.stock_quantity) <= 0) return;
        const key = imageKey(row.image_url);
        if (row.id != null) {
          const id = Number(row.id);
          const product = {
            n: row.name,
            img: key || `product-${id}`,
            image_url: row.image_url || '',
            price: Number(row.price) || 0,
            old: Number(row.old_price) > 0 ? Number(row.old_price) : undefined,
            bonus: 0,
            productId: id,
            rating: '',
          };
          productsById.set(id, product);
          catalogProducts.push(product);
          if (key) productIdsByImage.set(key, id);
        }
      });
      if (rows.length === products.length) {
        products.forEach((product, index) => {
          if (!productIdsByImage.has(product.img) && rows[index]?.id != null) {
            productIdsByImage.set(product.img, Number(rows[index].id));
          }
        });
      }
    })
    .catch(() => {});

  async function apiRequest(url, options = {}) {
    const token = await window.getDritFirebaseIdToken?.();
    if (!token) throw new Error('Спочатку увійдіть в акаунт');
    const response = await fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);
    return data;
  }

  async function getCart() {
    return apiRequest('/api/cart/');
  }

  const total = () => [...cart.values()].reduce((s, i) => s + i.qty, 0);
  function syncCounter(serverCount = total()) {
    const n = Number(serverCount) || 0;
    if (counter) { counter.textContent = n; counter.hidden = n === 0; }
    try { localStorage.setItem('drit_cart', String(n)); } catch {}
  }

  function paint(serverCount) {
    const { p, qty } = current;
    const productHref = Number(p.productId)
      ? 'product.html?id=' + Number(p.productId)
      : 'product.html?image=' + encodeURIComponent(p.img || '') + '&name=' + encodeURIComponent(p.n || '');
    $('cmImg').closest('a').href = productHref;
    $('cmName').href = productHref;
    $('cmImg').src = p.image_url
      ? (p.image_url.startsWith('http') || p.image_url.startsWith('/') ? p.image_url : `/${p.image_url}`)
      : `img/laptops/${p.img}.png`;
    const stem = clean(p.n).replace(/(\.{3}|…)$/, '');
    const full = cartItems.find((c) => c.title.startsWith(stem));
    $('cmName').textContent = full ? full.title : clean(p.n);
    $('cmOld').textContent = p.old ? `${fmt(p.old * qty)}₴` : '';
    $('cmOld').hidden = !p.old;
    $('cmPrice').textContent = `${fmt(p.price * qty)}₴`;
    $('cmQty').value = qty;
    $('cmPrice').classList.toggle('is-sale', !!p.old);
    syncCounter(serverCount);
  }

  function open(p, quantity, serverCount) {
    const rec = { p, qty: Number(quantity) || 1, productId: Number(p.productId) };
    cart.set(String(rec.productId), rec);
    current = rec;
    root.classList.remove('is-empty');
    $('cmFav').setAttribute('aria-pressed', 'false');
    paint(serverCount);
    void catalogReady.then(() => renderRecommendations([rec.productId]));
    lastFocus = document.activeElement;
    window.scrollTo(0, 0);
    document.body.classList.add('is-cmodal');
    show('.cmodal__panel--item');
  }

  function show(sel) {
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-open'));
    root.querySelector(sel).focus({ preventScroll: true });
  }

  function openEmpty(serverCount = 0) {
    lastFocus = document.activeElement;
    window.scrollTo(0, 0);
    document.body.classList.add('is-cmodal');
    root.classList.add('is-empty');
    syncCounter(serverCount);
    void catalogReady.then(async () => {
      try {
        const cartData = await getCart();
        renderRecommendations((cartData.items || []).map((item) => item.product_id));
      } catch { renderRecommendations(); }
    });
    show('.cmodal__panel--empty');
  }

  function close() {
    root.classList.remove('is-open');
    document.body.classList.remove('is-cmodal');
    setTimeout(() => { if (!root.classList.contains('is-open')) root.hidden = true; }, 180);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  async function addRecommendedProduct(button) {
    const productId = Number(button.dataset.productId);
    const product = productsById.get(productId);
    if (!product) { alert('Не вдалося знайти товар у каталозі.'); return; }
    button.disabled = true;
    try {
      const data = await apiRequest('/api/cart/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      const cartData = await getCart();
      open(product, data.quantity, cartData.total_count);
    } catch (error) { alert(error.message); }
    finally { button.disabled = false; }
  }

  async function setQty(q) {
    if (!current?.productId) return;
    const quantity = Math.min(99, Math.max(1, Number(q) || 1));
    try {
      const data = await apiRequest(`/api/cart/items/${current.productId}/quantity/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      const cartData = await getCart();
      current.qty = Number(data.quantity) || quantity;
      paint(cartData.total_count);
    } catch (error) { alert(error.message); }
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) close(); });
  $('cmMinus').addEventListener('click', () => setQty(current.qty - 1));
  $('cmPlus').addEventListener('click', () => setQty(current.qty + 1));
  $('cmQty').addEventListener('change', (e) => setQty(parseInt(e.target.value, 10) || 1));
  $('cmFav').addEventListener('click', (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  $('cmDel').addEventListener('click', async () => {
    if (!current?.productId) return;
    try {
      await apiRequest(`/api/cart/items/${current.productId}/`, { method: 'DELETE' });
      cart.delete(String(current.productId));
      const cartData = await getCart();
      if (!cartData.total_count) { root.classList.add('is-empty'); syncCounter(0); root.querySelector('.cmodal__panel--empty').focus({ preventScroll: true }); }
      else { syncCounter(cartData.total_count); close(); }
    } catch (error) { alert(error.message); }
  });

                                                    
  const eView = $('cmeView');
  const eStep = () => eView.querySelector('.cm-card')?.getBoundingClientRect().width + parseFloat(getComputedStyle($('cmeTrack')).columnGap || 0);
  $('cmeNext').addEventListener('click', () => { const distance = eStep(); if (distance) eView.scrollBy({ left: distance }); });
  function handleRecommendationClick(e) {
    const fav = e.target.closest('.cm-card__round--fav');
    if (fav) {
      const key = fav.dataset.favKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key, Number(fav.dataset.productId) || null)));
      return;
    }
    const compare = e.target.closest('.cm-card__round--cmp');
    if (compare) compare.setAttribute('aria-pressed', String(compare.getAttribute('aria-pressed') !== 'true'));
    const b = e.target.closest('.cm-card__buy');
    if (b) addRecommendedProduct(b);
  }
  $('cmeTrack').addEventListener('click', handleRecommendationClick);
                                                     
  root.addEventListener('error', (ev) => {
    const img = ev.target;
    if (!img.matches || !img.matches('.cme__img')) return;
    const ph = document.createElement('div');
    ph.className = 'cme__img ph';
    ph.innerHTML = '<span>ФОТО: 3D-візок із монетами<br>img/cart/image2323.png</span>';
    img.replaceWith(ph);
  }, true);

                                                    
  const headCart = document.querySelector('.cart-btn');
  if (headCart) headCart.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      const cartData = await getCart();
      syncCounter(cartData.total_count);
      if (Number(cartData.total_count) > 0) window.location.assign(headCart.href);
      else openEmpty(0);
    } catch (error) {
      if (error.message.includes('увійдіть')) window.location.assign(headCart.href);
      else alert(error.message);
    }
  });

  const view = $('cmView');
  const step = () => view.querySelector('.cm-card')?.getBoundingClientRect().width + parseFloat(getComputedStyle($('cmTrack')).columnGap || 0);
  $('cmPrev').addEventListener('click', () => { const distance = step(); if (distance) view.scrollBy({ left: -distance }); });
  $('cmNext').addEventListener('click', () => { const distance = step(); if (distance) view.scrollBy({ left: distance }); });
  $('cmTrack').addEventListener('click', (e) => {
    const fav = e.target.closest('.cm-card__round--fav');
    if (fav) {
      const key = fav.dataset.favKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key, Number(fav.dataset.productId) || null)));
      return;
    }
    const compare = e.target.closest('.cm-card__round--cmp');
    if (compare) compare.setAttribute('aria-pressed', String(compare.getAttribute('aria-pressed') !== 'true'));
    const b = e.target.closest('.cm-card__buy');
    if (b) addRecommendedProduct(b);
  });
  onWishlistChange(() => {
    root.querySelectorAll('.cm-card__round--fav').forEach((button) => {
      button.setAttribute('aria-pressed', String(isFav(button.dataset.favKey)));
    });
  });

                                              
  grid.addEventListener('click', async (e) => {
    const btn = e.target.closest('.card__buy');
    if (!btn) return;
    e.preventDefault();
    btn.disabled = true;
    try {
      await catalogReady;
      const card = btn.closest('.product');
      const key = card?.dataset.productKey;
      const productId = Number(card?.dataset.productId) || productIdsByImage.get(key);
      const product = productsById.get(Number(productId)) || products.find((item) => item.img === key);
      if (!product || !productId) throw new Error('Не вдалося знайти ID товару в Django. Перевір, чи цей товар є в базі.');
      const data = await apiRequest('/api/cart/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      const cartData = await getCart();
      open({ ...product, productId }, data.quantity, cartData.total_count);
    } catch (error) { alert(error.message); }
    finally { btn.disabled = false; }
  });
})();
