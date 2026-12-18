import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

const list = document.getElementById('cartList');
if (list) {
  const panel = document.getElementById('cartPanel');
  const body = document.getElementById('cartBody');
  const sumTotal = document.getElementById('cartSumTotal');
  const checkout = document.getElementById('checkoutBtn');
  const countLabel = document.getElementById('cartTotalCount');
  const cartCount = document.getElementById('cartCount');

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const wishlistKey = (image) => String(image || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]+$/, '');

  const ICON = {
    car: '<svg width="18" height="15" viewBox="0 0 18 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.3 5.8 4.6 2.1Q5 .8 6.2.8h5.6q1.2 0 1.6 1.3l1.3 3.7M.8 5.8h16.4M2 5.8v5.4M16 5.8v5.4M2 11.2h14M2 11.2v1.6a1.6 1.6 0 0 0 1.6 1.5h.2a1.6 1.6 0 0 0 1.6-1.5v-1.6M12.6 11.2v1.6a1.6 1.6 0 0 0 1.6 1.5h.2a1.6 1.6 0 0 0 1.6-1.5v-1.6"/></svg>',
    coin: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="currentColor"/><path fill="#fff" fill-rule="evenodd" d="M5.6 5.6h7.3a1.9 1.9 0 0 1 1.9 1.9v.3a1.5 1.5 0 0 1-.9 1.4 1.8 1.8 0 0 1 1.1 1.7v.4a1.9 1.9 0 0 1-1.9 1.9H5.6q1.1-4.65 0-9.6ZM8.4 7.5v1.5h3.4V7.5ZM8.4 10.9v1.5h3.4v-1.5Z"/></svg>',
    heart: '<svg viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    heartS: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    trash: '<svg viewBox="0 0 30 33" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6h28M8 6V4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2M4.5 6v21a5 5 0 0 0 5 5h11a5 5 0 0 0 5-5V6M11.5 12.5v13M18.5 12.5v13"/></svg>',
    compare: '<svg width="19" height="14" viewBox="0 0 45 34" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="M.8 4.8H18.1M23.9 4.8H44.2"/><circle cx="21" cy="4.8" r="2.7"/><path d="M9.3 12.7L3.34 22.92A6.9 6.9 0 1 0 15.26 22.92ZM2.6000000000000005 24.8H16.0M33.5 12.7L27.54 22.92A6.9 6.9 0 1 0 39.46 22.92ZM26.8 24.8H40.2"/></svg>',
    star: '<svg class="star" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg class="chat" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>'
  };

  const useApi = true;
  let items = [];
  let cartLoadError = '';
                                                                                                          
  const isUnavailable = (it) => it.stock_quantity != null && Number(it.stock_quantity) <= 0;

  const plural = (n) => {
    const a = n % 10, b = n % 100;
    return n + ' ' + (a === 1 && b !== 11 ? 'товар' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'товари' : 'товарів');
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function row(it) {
    const wrap = it.title.length > 58;
    const unavailable = isUnavailable(it);
    const unavailableClass = unavailable ? ' cart-item--unavailable' : '';
    const old = it.old ? `<div class="cart-item__old">${fmt(it.old * it.qty)}₴</div>` : '<div class="cart-item__old"></div>';
    return `<li class="cart-item${wrap ? ' cart-item--wrap' : ''}${unavailableClass}" data-id="${it.id}">
      <label class="cart-check"><input type="checkbox" aria-label="Вибрати товар"${it.checked && !unavailable ? ' checked' : ''}${unavailable ? ' disabled' : ''}><span class="cart-check__box"></span></label>
      <a href="product.html?id=${it.id}" class="cart-item__img" aria-label="${esc(it.title)}"><img src="${it.img}" alt=""></a>
      <a href="product.html?id=${it.id}" class="cart-item__title">${esc(it.title)}</a>
      ${unavailable ? '<div class="cart-item__stock-status">Немає в наявності</div>' : `<div class="cart-item__pickup">Самовивіз сьогодні (~15 хв) ${ICON.car}</div>`}
      <div class="cart-item__bonus">${ICON.coin}<span><b>+${fmt(it.bonus * it.qty)} ₴</b> на бонусний рахунок</span></div>
      <div class="cart-item__prices">${old}<div class="cart-item__price${it.old ? ' cart-item__price--sale' : ''}">${fmt(it.price * it.qty)}₴</div></div>
      <div class="cart-qty">
        <button class="cart-qty__btn cart-qty__btn--minus" type="button" aria-label="Менше"${unavailable ? ' disabled' : ''}></button>
        <input class="cart-qty__input" type="text" inputmode="numeric" value="${it.qty}" aria-label="Кількість"${unavailable ? ' disabled' : ''}>
        <button class="cart-qty__btn cart-qty__btn--plus" type="button" aria-label="Більше"${unavailable ? ' disabled' : ''}></button>
      </div>
      <button class="cart-item__act cart-item__fav" type="button" aria-label="В обране" aria-pressed="${!!it.fav}">${ICON.heart}</button>
      <button class="cart-item__act cart-item__del" type="button" aria-label="Видалити">${ICON.trash}</button>
    </li>`;
  }

  function render() {
    list.innerHTML = items.map(row).join('');
    panel.classList.toggle('is-empty', items.length === 0);
    const empty = document.getElementById('cartEmpty');
    empty.hidden = items.length > 0 && !cartLoadError;
    empty.textContent = cartLoadError || 'У кошику поки порожньо';
    update();

    const first = list.firstElementChild, last = list.lastElementChild;
    if (first) {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      body.style.setProperty('--list-h', (last.getBoundingClientRect().bottom - first.getBoundingClientRect().top) / rem + 'rem');
    }
  }

  function update() {
    const total = items.filter((i) => i.checked).reduce((s, i) => s + i.price * i.qty, 0);
    sumTotal.textContent = fmt(total) + '₴';
    checkout.setAttribute('aria-disabled', String(total === 0 || items.some(isUnavailable)));
    countLabel.textContent = plural(items.length);
    const qty = items.reduce((s, i) => s + i.qty, 0);
    cartCount.textContent = qty;
    cartCount.hidden = qty === 0;
    try { localStorage.setItem('drit_cart', String(qty)); } catch {}
  }

  const find = (el) => items.find((i) => i.id === Number(el.closest('.cart-item').dataset.id));

  list.addEventListener('change', (e) => {
    if (e.target.matches('.cart-check input')) { find(e.target).checked = e.target.checked; update(); }
    if (e.target.matches('.cart-qty__input')) changeQty(find(e.target), parseInt(e.target.value, 10) || 1);
  });
  list.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const it = find(t);
    if (t.classList.contains('cart-qty__btn--minus') && !isUnavailable(it)) changeQty(it, it.qty - 1);
    if (t.classList.contains('cart-qty__btn--plus') && !isUnavailable(it)) {
      if (useApi) addOneToCart(it.id); else changeQty(it, it.qty + 1);
    }
    if (t.classList.contains('cart-item__fav')) {
      const key = wishlistKey(it.img);
      if (key) it.fav = toggleFav(key, it.id);
    }
    if (t.classList.contains('cart-item__del')) removeItem(it);
  });

  document.getElementById('clearAll').addEventListener('click', () => {
    if (useApi) clearCart(); else { items = []; render(); }
  });
  checkout.addEventListener('click', (e) => {
    if (checkout.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    if (items.some((i) => !i.checked)) {
      e.preventDefault();
      alert('Позначте всі товари, щоб оформити це замовлення.');
    }
  });

                                                                            
  function changeQty(it, q) {
    if (!it) return;
    if (useApi) updateCartItem(it, q);
    else { it.qty = Math.min(99, Math.max(1, q)); render(); }
  }
  function removeItem(it) {
    if (useApi) deleteCartItem(it.id);
    else { items = items.filter((i) => i !== it); render(); }
  }

  render();
  if (useApi) loadCartFromApi();

  async function requestCart(url, options = {}) {
    const token = await window.getDritFirebaseIdToken?.();
    if (!token) throw new Error('Увійдіть в акаунт, щоб переглянути кошик');
    const response = await fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);
    return data;
  }

  async function loadCartFromApi() {
    cartLoadError = '';
    try {
      const data = await requestCart('/api/cart/');
      items = (data.items || []).map((item) => ({
        id: Number(item.product_id),
        title: item.name,
        img: item.image_url || '',
        price: Number(item.price),
        old: item.old_price == null ? null : Number(item.old_price),
        bonus: 0,
        qty: Number(item.quantity),
        stock_quantity: Number(item.stock_quantity) || 0,
        checked: Number(item.stock_quantity) > 0,
        fav: isFav(wishlistKey(item.image_url || '')),
        favKey: wishlistKey(item.image_url || ''),
      }));
    } catch (error) {
      items = [];
      cartLoadError = error.message || 'Не вдалося завантажити кошик';
    }
    render();
    void loadRecommendations();
  }

  async function deleteCartItem(productId) {
    try {
      await requestCart(`/api/cart/items/${productId}/`, { method: 'DELETE' });
      await loadCartFromApi();
    } catch (error) { alert(error.message); }
  }

  async function addOneToCart(productId) {
    try {
      await requestCart('/api/cart/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: Number(productId), quantity: 1 }),
      });
      await loadCartFromApi();
    } catch (error) { alert(error.message); }
  }

  async function addRecommendedProduct(button) {
    const productId = Number(button.dataset.productId);
    if (!productId) return;
    button.disabled = true;
    try {
      await requestCart('/api/cart/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      await loadCartFromApi();
    } catch (error) { alert(error.message); }
    finally { button.disabled = false; }
  }

  async function updateCartItem(item, quantity) {
    if (!item) return;
    const nextQuantity = Math.min(99, Math.max(1, Number(quantity) || 1));
    try {
      await requestCart(`/api/cart/items/${item.id}/quantity/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: nextQuantity }),
      });
      await loadCartFromApi();
    } catch (error) { alert(error.message); await loadCartFromApi(); }
  }

  async function clearCart() {
    try {
      await requestCart('/api/cart/clear/', { method: 'DELETE' });
      await loadCartFromApi();
    } catch (error) { alert(error.message); }
  }

  const track = document.getElementById('recTrack');
  const imageSrc = (value) => {
    const image = String(value || '');
    return image.startsWith('http') || image.startsWith('/') ? image : `/${image}`;
  };
  const shuffle = (values) => {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  function renderRecommendations(products) {
    track.innerHTML = products.map((p) => `<li class="rcard">
        <button class="rcard__round rcard__round--fav" type="button" data-fav-key="${esc(wishlistKey(p.image_url))}" data-product-id="${Number(p.id)}" aria-label="В обране" aria-pressed="${isFav(wishlistKey(p.image_url))}">${ICON.heartS}</button>
        <button class="rcard__round rcard__round--cmp" type="button" aria-label="Порівняти" aria-pressed="false">${ICON.compare}</button>
        <a href="product.html?id=${Number(p.id)}" class="rcard__img" aria-label="${esc(p.name)}"><img src="${esc(imageSrc(p.image_url))}" alt="" loading="lazy" decoding="async"></a>
        <a href="product.html?id=${Number(p.id)}" class="rcard__name">${esc(p.name)}</a>
        <div class="rcard__rating">${ICON.star}<em>—</em></div>
        <div class="rcard__price">${fmt(Number(p.price) || 0)}₴</div>
        <button class="rcard__buy" type="button" data-product-id="${Number(p.id)}" aria-label="До кошика">${ICON.cart}</button>
        <div class="rcard__bonus">${ICON.coin}<span><b>+0 ₴</b> на бонусний рахунок</span></div>
      </li>`).join('');
  }
  async function loadRecommendations() {
    try {
      const response = await fetch('/api/products/');
      const products = await response.json().catch(() => []);
      if (!response.ok || !Array.isArray(products)) throw new Error('Не вдалося завантажити рекомендації');
      const inCart = new Set(items.map((item) => Number(item.id)));
      const available = products.filter((product) => Number(product.stock_quantity) > 0 && !inCart.has(Number(product.id)));
      renderRecommendations(shuffle(available).slice(0, 8));
    } catch (error) {
      console.error('Не вдалося завантажити рекомендовані товари:', error);
      renderRecommendations([]);
    }
  }

  track.addEventListener('click', (e) => {
    const fav = e.target.closest('.rcard__round--fav');
    if (fav) {
      const key = fav.dataset.favKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key, Number(fav.dataset.productId) || null)));
      return;
    }
    const compare = e.target.closest('.rcard__round--cmp');
    if (compare) compare.setAttribute('aria-pressed', String(compare.getAttribute('aria-pressed') !== 'true'));
    const buy = e.target.closest('.rcard__buy');
    if (buy) addRecommendedProduct(buy);
  });

  const vp = document.getElementById('recViewport');
  const step = () => vp.querySelector('.rcard')?.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  document.getElementById('recPrev').addEventListener('click', () => { const distance = step(); if (distance) vp.scrollBy({ left: -distance }); });
  document.getElementById('recNext').addEventListener('click', () => { const distance = step(); if (distance) vp.scrollBy({ left: distance }); });

  onWishlistChange(() => {
    items.forEach((item) => { item.fav = isFav(wishlistKey(item.img)); });
    render();
    track.querySelectorAll('.rcard__round--fav').forEach((button) => {
      button.setAttribute('aria-pressed', String(isFav(button.dataset.favKey)));
    });
  });
}
