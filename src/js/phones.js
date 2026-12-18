import brands from '@data/phone-brands.json';
import filters from '@data/phone-filters.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';
import { getCompare, rekeyCompare } from './compare-store.js';

(function () {
  const list = document.getElementById('products');
  if (!list) return;

  let catalogProducts = [];

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/ /g, ' ');

  const ICON = {
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    compare: '<svg width="14" height="14" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h24"/><circle cx="13" cy="3.5" r="1.7"/><path d="M6.5 5 3.5 13h6zM19.5 5l-3 8h6z"/><circle cx="6.5" cy="17" r="3.2"/><circle cx="19.5" cy="17" r="3.2"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
  };

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

                                                                      
  function card(p, i) {
    const rating = p.rating
      ? `<span class="card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="card__reviews card__reviews--new">${ICON.chat}<em>Залишити відгук</em></span>`;
    const productHref = Number(p.db_id) > 0
      ? `product.html?id=${Number(p.db_id)}`
      : `product.html?image=${encodeURIComponent(p.id || '')}&name=${encodeURIComponent(p.n || '')}`;
    const image = p.image_url
      ? `<a href="${productHref}" class="phone-card__image"><img src="${escapeHtml(p.image_url.startsWith('/') || p.image_url.startsWith('http') ? p.image_url : `/${p.image_url}`)}" alt="${escapeHtml(p.n)}" loading="lazy"></a>`
      : '';
    const compareImage = p.image_url && (p.image_url.startsWith('/') || p.image_url.startsWith('http')) ? p.image_url : p.image_url ? `/${p.image_url}` : '';
    const compareValues = {
      'Клас': p.cls?.[0] || 'Смартфони',
      'Бренд': p.brand,
      'Діагональ екрану': p.specs?.[0],
      'Об’єм ОЗП': p.specs?.[1],
      'Вбудована пам’ять': p.specs?.[2],
      'Операційна система': p.specs?.[3],
      'Колір': p.color,
    };
    Object.keys(compareValues).forEach((key) => { if (!compareValues[key]) delete compareValues[key]; });
    const compareKey = Number(p.db_id) > 0 ? `product-${Number(p.db_id)}` : p.id;
    const favoriteKey = Number(p.db_id) > 0 ? `product-${Number(p.db_id)}` : p.id;
    const compareItem = encodeURIComponent(JSON.stringify({
      key: compareKey,
      cat: 'Смартфони',
      page: Number(p.db_id) > 0 ? `product.html?id=${Number(p.db_id)}` : 'phones.html',
      name: p.n,
      img: compareImage,
      old: p.old,
      price: p.price,
      bonus: p.bonus || 0,
      rating: p.rating,
      values: compareValues,
      generic: true,
    }));
    return `<li class="product" data-price="${p.price}" data-index="${i}" data-product-key="${escapeHtml(p.id)}" data-product-id="${Number(p.db_id) || ''}" data-favorite-key="${escapeHtml(favoriteKey)}" data-compare-key="${escapeHtml(compareKey)}" data-compare-item="${compareItem}">
      <article class="card">
        <button class="card__round card__round--fav" aria-label="В обране" aria-pressed="${isFav(favoriteKey)}">${ICON.heart}</button>
        <button class="card__round card__round--cmp" aria-label="Порівняти">${ICON.compare}</button>
        ${image}
        <a href="${productHref}" class="card__name">${escapeHtml(p.n)}</a>
        <div class="card__rating">${rating}</div>
        <div class="card__prices">
          <div>
            <div class="card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
            <div class="card__price">${fmt(p.price)}₴</div>
          </div>
          <button class="card__buy" aria-label="До кошика">${ICON.cart}</button>
        </div>
        <div class="card__bonus">${ICON.coin}<b>+${p.bonus} ₴</b> на бонусний рахунок</div>
        <div class="card__line"></div>
      </article>
    </li>`;
  }

  function render(items) {
    list.innerHTML = items.map(card).join('');
    const count = document.querySelector('.listing__count');
    if (count) count.textContent = `${items.length} товари`;
    let emptyMessage = document.getElementById('categoryEmptyMessage');
    if (!emptyMessage) {
      emptyMessage = document.createElement('p');
      emptyMessage.id = 'categoryEmptyMessage';
      emptyMessage.textContent = 'У цій категорії поки немає товарів.';
      emptyMessage.style.cssText = 'padding:24px 0;color:#68706a';
      list.before(emptyMessage);
    }
    emptyMessage.hidden = items.length > 0;

    document.querySelectorAll('#filterGroups .filter[data-group="brand"] li').forEach((row) => {
      const name = row.querySelector('.brands__name')?.textContent.trim();
      const countNode = row.querySelector('.brands__count');
      if (name && countNode) {
        const available = catalogProducts.filter((product) => normalize(brandOf(product)) === normalize(name)).length;
        if (countNode.textContent !== String(available)) countNode.textContent = String(available);
      }
    });
  }

  const brandGroup = filters.find((group) => group.id === 'brand');
  const brandNames = [...brands, ...(brandGroup?.more || [])]
    .map(([name]) => name)
    .sort((a, b) => b.length - a.length);
  const normalize = (value) => String(value || '').toLocaleLowerCase('uk-UA').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const brandOf = (product) => {
    if (product.brand) return product.brand;
    const title = String(product.n || '');
    return brandNames.find((name) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(title);
    }) || '';
  };
  const productText = (product) => normalize([
    product.n,
    brandOf(product),
    product.model,
    product.article,
    ...(product.specs || []),
    ...(product.cls || []),
    product.color,
  ].join(' '));

  const priceFrom = document.getElementById('priceFrom');
  const priceTo = document.getElementById('priceTo');
  const rangeMin = document.getElementById('priceRangeMin');
  const rangeMax = document.getElementById('priceRangeMax');
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  let searchQuery = new URLSearchParams(window.location.search).get('q') || '';
  let sortMode = 'position';
  if (searchInput) searchInput.value = searchQuery;

  const parsePrice = (input, fallback) => {
    const digits = input?.value.replace(/\D/g, '') || '';
    return digits ? Number(digits) : fallback;
  };
  const formatPrice = (value) => Number(value).toLocaleString('uk-UA').replace(/\u00a0/g, ' ');

                                                              
  function matchesFilter(product, groupId, option) {
    const value = normalize(option);
    const [diag, ram, storage, os] = product.specs || [];
    if (groupId === 'brand') return normalize(brandOf(product)) === value;
    if (groupId === 'class') return (product.cls || []).some((c) => normalize(c) === value);
    if (groupId === 'diagonal') {
      const numbers = option.match(/\d+(?:[,.]\d+)?/g)?.map((n) => Number(n.replace(',', '.'))) || [];
      const d = Number(String(diag || '').match(/\d+(?:[,.]\d+)?/)?.[0]?.replace(',', '.') || 0);
      if (!d || !numbers.length) return false;
      if (option.includes('більше')) return d >= numbers[0];
      if (option.startsWith('до')) return d < numbers[0] + 0.1;
      return numbers.length > 1 && d >= numbers[0] && d <= numbers[1];
    }
    if (groupId === 'ram') return normalize(ram) === value;
    if (groupId === 'storage') return normalize(storage) === value;
    if (groupId === 'os') return normalize(os) === value;
    if (groupId === 'color') return normalize(product.color) === value;
    return productText(product).includes(value);
  }

  function getFilteredProducts() {
    const min = parsePrice(priceFrom, 0);
    const max = parsePrice(priceTo, Number.POSITIVE_INFINITY);
    const query = normalize(searchQuery);
    const selectedGroups = [...document.querySelectorAll('#filterGroups .filter[data-group]')]
      .map((section) => {
        const selected = [...section.querySelectorAll('input[type="checkbox"]')]
          .filter((input) => input.checked && (!input.dataset.initialChecked || input.dataset.userChanged === 'true'))
          .map((input) => input.closest('label')?.querySelector('.brands__name')?.textContent.trim())
          .filter(Boolean);
        return selected.length ? [section.dataset.group, selected] : null;
      })
      .filter(Boolean);

    let result = catalogProducts.filter((product) => {
      const price = Number(product.price) || 0;
      if (price < min || price > max) return false;
      if (query && !productText(product).includes(query)) return false;
      return selectedGroups.every(([groupId, options]) => options.some((option) => matchesFilter(product, groupId, option)));
    });

    if (sortMode === 'asc') result = result.slice().sort((a, b) => a.price - b.price);
    if (sortMode === 'desc') result = result.slice().sort((a, b) => b.price - a.price);
    return result;
  }

  function applyProductFilters() {
    render(getFilteredProducts());
  }

  function syncRangeFromFields() {
    if (rangeMin) rangeMin.value = Math.min(Number(rangeMax?.max || 72999), parsePrice(priceFrom, Number(rangeMin.min)));
    if (rangeMax) rangeMax.value = Math.max(Number(rangeMin?.min || 6499), parsePrice(priceTo, Number(rangeMax.max)));
  }

  [priceFrom, priceTo].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '');
      syncRangeFromFields();
      applyProductFilters();
    });
    input.addEventListener('blur', () => {
      const digits = input.value.replace(/\D/g, '');
      if (digits) input.value = formatPrice(digits);
    });
  });

  rangeMin?.addEventListener('input', () => {
    if (Number(rangeMin.value) > Number(rangeMax.value)) rangeMin.value = rangeMax.value;
    priceFrom.value = formatPrice(rangeMin.value);
    applyProductFilters();
  });
  rangeMax?.addEventListener('input', () => {
    if (Number(rangeMax.value) < Number(rangeMin.value)) rangeMax.value = rangeMin.value;
    priceTo.value = formatPrice(rangeMax.value);
    applyProductFilters();
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => { searchQuery = searchInput.value; applyProductFilters(); });
  }
  searchForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    searchQuery = searchInput?.value || '';
    applyProductFilters();
  });

  const filterHost = document.getElementById('filterGroups');
  filterHost?.addEventListener('change', (event) => {
    if (!event.target.matches('input[type="checkbox"]')) return;
    event.target.dataset.userChanged = 'true';
    applyProductFilters();
  });
  if (filterHost) {
    new MutationObserver(applyProductFilters).observe(filterHost, { childList: true, subtree: true });
  }

  applyProductFilters();

                                                                    
  fetch('/api/products/?category=smartphones')
    .then(async (response) => {
      const rows = await response.json().catch(() => []);
      if (!response.ok || !Array.isArray(rows)) return;

      if (!rows.length) {
        catalogProducts = [];
        applyProductFilters();
        return;
      }

      catalogProducts = rows.map((product) => {
        const imageKey = String(product.image_url || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]+$/, '');
        const attrs = product.attributes || [];
        const findAttr = (terms) => attrs.find((attr) => terms.some((term) => normalize(attr.name).includes(term)))?.value || '';
        return {
          id: imageKey || `product-${product.id}`,
          db_id: Number(product.id),
          n: product.name,
          brand: product.brand,
          model: product.model || '',
          article: product.article || '',
          image_url: product.image_url || '',
          price: Number(product.price) || 0,
          old: Number(product.old_price) || null,
          bonus: 0,
          rating: null,
          specs: [findAttr(['діагон', 'екран']), findAttr(['озп', 'ram']), findAttr(['накопич', 'пам']), findAttr(['операційн', 'ос'])],
          color: findAttr(['колір']),
          cls: attrs.filter((attr) => normalize(attr.name).includes('клас')).map((attr) => attr.value),
        };
      });
      getCompare().forEach((entry) => {
        if (entry.c !== 'Смартфони' || !entry.item?.name) return;
        const product = catalogProducts.find((item) => item.n === entry.item.name && Number(item.db_id) > 0);
        if (!product) return;
        const compareKey = `product-${Number(product.db_id)}`;
        if (entry.k !== compareKey) {
          rekeyCompare(entry.k, compareKey, 'Смартфони', { ...entry.item, key: compareKey });
        }
      });
      const prices = catalogProducts.map((product) => product.price).filter((price) => price > 0);
      if (prices.length) {
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        if (rangeMin && rangeMax) {
          rangeMin.min = String(min);
          rangeMax.min = String(min);
          rangeMin.max = String(max);
          rangeMax.max = String(max);
          rangeMin.value = String(min);
          rangeMax.value = String(max);
        }
        if (priceFrom) priceFrom.value = formatPrice(min);
        if (priceTo) priceTo.value = formatPrice(max);
      }
      applyProductFilters();
    })
    .catch((error) => console.error('Не вдалося зв’язати телефони з каталогом Django:', error));

  list.addEventListener('click', (e) => {
    const fav = e.target.closest('.card__round--fav');
    if (fav) {
      const product = fav.closest('.product');
      const key = product?.dataset.favoriteKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key, Number(product.dataset.productId) || null)));
    }
  });

                               
  onWishlistChange((keys) => {
    list.querySelectorAll('.product').forEach((li) => {
      const btn = li.querySelector('.card__round--fav');
      if (btn) btn.setAttribute('aria-pressed', String(keys.includes(li.dataset.favoriteKey || li.dataset.productKey)));
    });
  });

  document.querySelectorAll('.sort__btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.sort__btn').forEach((x) => x.classList.toggle('is-active', x === b));
    sortMode = b.dataset.sort;
    applyProductFilters();
  }));

  document.querySelectorAll('.view__btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.view__btn').forEach((x) => x.classList.toggle('is-active', x === b));
    list.classList.toggle('products--small', b.dataset.view === 'small');
  }));

  document.getElementById('gotoForm').addEventListener('submit', (e) => e.preventDefault());
})();
