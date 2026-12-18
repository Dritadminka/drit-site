import home from '@data/home.json';
import specs from '@data/specs.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

(function () {
  const recentList = document.getElementById('recentList');
  if (!recentList) return;

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/\s/g, ' ');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ICON = {
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    compare: '<svg width="19" height="14" viewBox="0 0 45 34" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="M.8 4.8H18.1M23.9 4.8H44.2"/><circle cx="21" cy="4.8" r="2.7"/><path d="M9.3 12.7 3.34 22.92A6.9 6.9 0 1 0 15.26 22.92ZM2.6 24.8H16M33.5 12.7l-5.96 10.22A6.9 6.9 0 1 0 39.46 22.92ZM26.8 24.8h13.4"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
    arrow: '<svg width="18" height="14" viewBox="0 0 19 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 7h17m-6-6 6 6-6 6"/></svg>'
  };

  function card(p) {
    const isLaptop = p.category_slug ? p.category_slug === 'laptops-computers' : p.src.includes('/laptops/');
    const productHref = Number(p.productId) > 0
      ? `product.html?id=${Number(p.productId)}`
      : `product.html?image=${encodeURIComponent(p.key || '')}&name=${encodeURIComponent(p.n || '')}`;
    const specList = isLaptop ? specs.defaults.map((v, k) => `<li><span>${specs.labels[k]}:</span> ${esc(v)}</li>`).join('') : '';
    const rating = p.rating
      ? `<span class="card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="card__reviews card__reviews--new">${ICON.chat}<em>Залишити відгук</em></span>`;
    const dots = p.dots ? `<div class="card__dots">${p.dots.map((c) => `<i style="background:${esc(c)}"></i>`).join('')}</div>` : '';
    return `<li class="product" data-product-key="${esc(p.key)}" data-product-id="${Number(p.productId) || ''}" data-category-slug="${esc(p.category_slug || '')}">
      <article class="card">
        <button class="card__round card__round--fav" type="button" aria-label="В обране" aria-pressed="${isFav(p.key)}">${ICON.heart}</button>
        <button class="card__round card__round--cmp" type="button" aria-label="Порівняти">${ICON.compare}</button>
        <a href="${productHref}" class="card__img${isLaptop ? '' : ' card__img--big'}" aria-label="${esc(p.n)}"><img src="${esc(p.src)}" alt="" loading="lazy" decoding="async"${p.zoom ? ` style="--z:${p.zoom};--dy:${p.dy || 0}rem"` : ''}></a>
        ${dots}
        <a href="${productHref}" class="card__name">${esc(p.n)}</a>
        <div class="card__rating">${rating}</div>
        <div class="card__prices">
          <div>
            <div class="card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
            <div class="card__price">${fmt(p.price)}₴</div>
          </div>
          <button class="card__buy" type="button" aria-label="До кошика">${ICON.cart}</button>
        </div>
        <div class="card__bonus">${ICON.coin}<b>+${p.bonus} ₴</b> на бонусний рахунок</div>
        ${specList ? `<ul class="card__specs">${specList}</ul>` : ''}
        <div class="card__line"></div>
      </article>
    </li>`;
  }

  const moreLink = (section) => `<li class="hgrid__more"><a href="#${section}Title" data-home-more="${section}">Показати більше ${ICON.arrow}</a></li>`;

  recentList.innerHTML = home.recent.map(card).join('');
  document.getElementById('saleList').innerHTML = home.sale.map(card).join('') + moreLink('sale');
  document.getElementById('newsList').innerHTML = home.news.map(card).join('') + moreLink('news');

                                                         
  const byKey = (key) => document.querySelectorAll(`.home .product[data-product-key="${CSS.escape(key)}"]`);
  let catalogPromise;
  let homeDbRows = [];
  const imagePath = (value) => String(value || '').split(/[?#]/)[0].replace(/^\/+/, '');
  const imageSource = (value) => {
    const path = String(value || '').trim();
    return /^(https?:)?\//i.test(path) ? path : `/${path}`;
  };
  const imageKey = (value) => imagePath(value).split('/').pop().replace(/\.[^.]+$/, '');
  const normalizeName = (value) => String(value || '').replace(/\.\.\.$/, '').toLocaleLowerCase('uk-UA').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const namePrefixMatches = (first, second) => {
    const a = normalizeName(first).split(' ').filter(Boolean);
    const b = normalizeName(second).split(' ').filter(Boolean);
    const shared = Math.min(5, a.length, b.length);
    return shared >= 4 && a.slice(0, shared).join(' ') === b.slice(0, shared).join(' ');
  };
  const listingUrl = (slug) => slug === 'smartphones'
    ? 'phones.html'
    : `laptops.html?category=${encodeURIComponent(slug || 'laptops-computers')}`;

  function matchDatabaseProduct(homeCard, rows) {
    const homeImage = imagePath(homeCard.querySelector('.card__img img')?.getAttribute('src'));
    const homeTitle = homeCard.querySelector('.card__name')?.textContent;
    return rows.find((row) =>
      imagePath(row.image_url) === homeImage
      || imageKey(row.image_url) === homeCard.dataset.productKey
      || namePrefixMatches(homeTitle, row.name)
    );
  }

  function updateHomeCardFromDatabase(homeCard, product) {
    const key = imageKey(product.image_url) || `product-${product.id}`;
    homeCard.dataset.productKey = key;
    homeCard.dataset.productId = String(product.id);
    homeCard.dataset.categorySlug = product.category__slug || '';
    const name = homeCard.querySelector('.card__name');
    const imageLink = homeCard.querySelector('.card__img');
    const image = imageLink?.querySelector('img');
    const productHref = `product.html?id=${Number(product.id)}`;
    if (name) { name.textContent = product.name; name.href = productHref; }
    if (imageLink) imageLink.href = productHref;
    if (image && product.image_url) image.src = imageSource(product.image_url);
    const price = Number(product.price) || 0;
    const oldPrice = product.old_price == null ? 0 : Number(product.old_price);
    const oldNode = homeCard.querySelector('.card__old');
    const priceNode = homeCard.querySelector('.card__price');
    const bonusNode = homeCard.querySelector('.card__bonus b');
    if (oldNode) oldNode.textContent = oldPrice > price ? `${fmt(oldPrice)}₴` : '';
    if (priceNode) priceNode.textContent = `${fmt(price)}₴`;
    if (bonusNode) bonusNode.textContent = `+${Math.round(price * 0.01)} ₴`;
    homeCard.querySelectorAll('.card__round--fav, .card__buy').forEach((button) => {
      button.disabled = false;
      button.removeAttribute('title');
    });
  }

  function productFromDatabase(row) {
    const price = Number(row.price) || 0;
    return {
      key: imageKey(row.image_url) || `product-${row.id}`,
      productId: Number(row.id),
      category_slug: row.category__slug || '',
      n: row.name,
      src: row.image_url ? imageSource(row.image_url) : '',
      image_url: row.image_url || '',
      old: row.old_price == null ? 0 : Number(row.old_price),
      price,
      bonus: Math.round(price * 0.01),
    };
  }

  async function linkHomeCardsToDatabase() {
    try {
      if (!catalogPromise) {
        catalogPromise = fetch('/api/products/').then(async (response) => {
          const rows = await response.json().catch(() => []);
          if (!response.ok || !Array.isArray(rows)) throw new Error('Не вдалося завантажити каталог Django');
          return rows;
        }).catch((error) => { catalogPromise = null; throw error; });
      }
      const rows = await catalogPromise;
      homeDbRows = rows;
      document.querySelectorAll('.home .product').forEach((card) => {
        const product = matchDatabaseProduct(card, rows);
        if (product) {
          updateHomeCardFromDatabase(card, product);
          return;
        }
        card.querySelectorAll('.card__round--fav, .card__buy').forEach((button) => {
          button.disabled = true;
          button.title = 'Спочатку додайте цей товар у базу Django через адмінку';
        });
      });
    } catch (error) {
      console.error('Не вдалося зв’язати товари головної сторінки з Django:', error);
    }
  }
  void linkHomeCardsToDatabase();

  function syncFavs() {
    document.querySelectorAll('.home .product').forEach((li) => {
      const btn = li.querySelector('.card__round--fav');
      btn.setAttribute('aria-pressed', String(isFav(li.dataset.productKey)));
    });
  }
  onWishlistChange(syncFavs);

  async function addToCart(button, card) {
    button.disabled = true;
    try {
      const token = await window.getDritFirebaseIdToken?.();
      if (!token) throw new Error('Увійдіть через Google, щоб додати товар до кошика');

      if (!catalogPromise) {
        catalogPromise = fetch('/api/products/').then(async (response) => {
          const rows = await response.json().catch(() => []);
          if (!response.ok || !Array.isArray(rows)) throw new Error('Не вдалося завантажити каталог Django');
          return rows;
        }).catch((error) => { catalogPromise = null; throw error; });
      }

      const key = card.dataset.productKey;
      const rows = await catalogPromise;
      const product = rows.find((row) => Number(row.id) === Number(card.dataset.productId)) || matchDatabaseProduct(card, rows);
      if (!product) throw new Error('Цього товару поки немає в базі Django, тому його не можна додати до кошика.');

      const response = await fetch('/api/cart/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ product_id: product.id, quantity: 1 }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);

      const cartResponse = await fetch('/api/cart/', { headers: { Authorization: `Bearer ${token}` } });
      const cartData = await cartResponse.json().catch(() => null);
      const badge = document.getElementById('cartCount');
      if (cartResponse.ok && badge) {
        badge.textContent = String(cartData?.total_count ?? '');
        badge.hidden = false;
      }
      alert('Товар додано до кошика');
    } catch (error) {
      alert(error.message || 'Не вдалося додати товар до кошика');
    } finally {
      button.disabled = false;
    }
  }

  async function showMoreProducts(section, link) {
    if (link.dataset.loading === 'true') return;
    const moreItem = link.closest('.hgrid__more');
    link.dataset.loading = 'true';
    link.textContent = 'Завантаження…';
    try {
      if (!catalogPromise) {
        catalogPromise = fetch('/api/products/').then(async (response) => {
          const rows = await response.json().catch(() => []);
          if (!response.ok || !Array.isArray(rows)) throw new Error('Не вдалося завантажити каталог Django');
          return rows;
        }).catch((error) => { catalogPromise = null; throw error; });
      }
      const rows = homeDbRows.length ? homeDbRows : await catalogPromise;
      homeDbRows = rows;
      const list = document.getElementById(section === 'sale' ? 'saleList' : 'newsList');
      const existingKeys = new Set([...list.querySelectorAll('.product')].map((item) => item.dataset.productKey));
      const candidates = section === 'sale'
        ? rows.filter((row) => Number(row.old_price) > Number(row.price))
        : rows.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
      const remaining = candidates.filter((row) => !existingKeys.has(imageKey(row.image_url) || `product-${row.id}`));
      const batch = remaining.slice(0, 5);
      batch.forEach((row) => {
        const template = document.createElement('template');
        template.innerHTML = card(productFromDatabase(row));
        const productCard = template.content.firstElementChild;
        updateHomeCardFromDatabase(productCard, row);
        list.insertBefore(productCard, moreItem);
      });
      syncFavs();
      if (remaining.length <= batch.length) moreItem.remove();
      else link.innerHTML = `Показати більше ${ICON.arrow}`;
    } catch (error) {
      link.innerHTML = `Показати більше ${ICON.arrow}`;
      console.error('Не вдалося завантажити товари головної сторінки:', error);
    } finally {
      link.dataset.loading = 'false';
    }
  }

  document.querySelector('.home').addEventListener('click', (e) => {
    const more = e.target.closest('[data-home-more]');
    if (more) {
      e.preventDefault();
      showMoreProducts(more.dataset.homeMore, more);
      return;
    }
    const fav = e.target.closest('.card__round--fav');
    const cmp = e.target.closest('.card__round--cmp');
    const buy = e.target.closest('.card__buy');
    if (!fav && !cmp && !buy) return;
    const li = e.target.closest('.product');
    if (fav) { toggleFav(li.dataset.productKey, Number(li.dataset.productId) || null); syncFavs(); }
    if (cmp) {
      const on = !cmp.classList.contains('is-on');
      byKey(li.dataset.productKey).forEach((x) => x.querySelector('.card__round--cmp').classList.toggle('is-on', on));
    }
    if (buy && li) addToCart(buy, li);
  });

                                                                                  
  function carousel(root, view, btn, step) {
    if (!root || !view || !btn) return;
    const atEnd = () => view.scrollLeft + view.clientWidth >= view.scrollWidth - 2;
    const sync = () => root.classList.toggle('is-end', atEnd());
    btn.addEventListener('click', () => {
      if (atEnd()) view.scrollTo({ left: 0, behavior: 'smooth' });
      else view.scrollBy({ left: step(), behavior: 'smooth' });
    });
    view.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  carousel(document.getElementById('recentCar'), document.getElementById('recentView'), document.getElementById('recentNext'), () => remPx() * 70);

  const quickTargets = {
    'Товари зі знижками': '#saleTitle',
    'Новинки': '#newsTitle',
    'Акції': '#promoTitle',
  };
  document.querySelectorAll('.quick__item').forEach((item) => {
    const title = item.querySelector('.quick__title')?.textContent.trim();
    if (quickTargets[title]) item.href = quickTargets[title];
  });
  const allPromosLink = document.querySelector('.promo__all');
  if (allPromosLink) allPromosLink.href = '#saleTitle';
  document.querySelectorAll('.promo .pbanner').forEach((banner) => { banner.href = '#saleTitle'; });

                                                                                              
  (function promoSlider() {
    const root = document.querySelector('.promo');
    const view = document.getElementById('promoView');
    if (!root || !view) return;
    const DELAY = 10000;
    const SHIFT = 0;                                                                                  
    let idx = 0, timer = null;

                                                                                                        
    const endPos = () => Math.max(0, view.scrollWidth - view.clientWidth - SHIFT);
    const go = (i) => {
      idx = i;
      view.scrollTo({ left: idx ? endPos() : 0, behavior: 'smooth' });
      root.classList.toggle('is-end', idx === 1);
    };
    const toggle = () => go(idx ? 0 : 1);
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    const start = () => { stop(); timer = setInterval(toggle, DELAY); };

    ['promoNext', 'promoPrev'].forEach((id) => document.getElementById(id).addEventListener('click', () => { toggle(); start(); }));
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    window.addEventListener('resize', () => { if (idx) view.scrollTo({ left: endPos(), behavior: 'auto' }); });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  })();
})();
