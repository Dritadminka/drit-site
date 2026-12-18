import products from '@data/tv.json';
import brands from '@data/tv-brands.json';
import filters from '@data/tv-filters.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

(function () {
  const list = document.getElementById('products');
  if (!list) return;

  const catalogProducts = products;

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/ /g, ' ');

  const ICON = {
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    compare: '<svg width="14" height="14" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h24"/><circle cx="13" cy="3.5" r="1.7"/><path d="M6.5 5 3.5 13h6zM19.5 5l-3 8h6z"/><circle cx="6.5" cy="17" r="3.2"/><circle cx="19.5" cy="17" r="3.2"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
  };

                                                                                   
  const PHOTO_DIR = 'img/tv';
  const PLACEHOLDER = '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="30" y="8" width="60" height="64" rx="6"/><rect x="38" y="16" width="44" height="22" rx="2" fill="currentColor" fill-opacity=".08"/><circle cx="60" cy="54" r="8"/></svg>';

  function card(p, i) {
    const productHref = Number(p.db_id || p.product_id) > 0
      ? `product.html?id=${Number(p.db_id || p.product_id)}`
      : `product.html?image=${encodeURIComponent(p.image_url || p.img || p.id || '')}&name=${encodeURIComponent(p.name || p.n || '')}`;
    const rating = p.rating
      ? `<span class="card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="card__reviews card__reviews--new">${ICON.chat}<em>Залишити відгук</em></span>`;
    const specLines = [['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Діагональ', p.diag], ['Роздільна здатність', p.res], ['Колір', p.color]]
      .filter(([, v]) => v)
      .map(([k, v]) => `<li><span>${k}:</span> ${v}</li>`).join('');
    return `<li class="product" data-price="${p.price}" data-index="${i}" data-product-key="${p.id}">
      <article class="card">
        <button class="card__round card__round--fav" aria-label="В обране" aria-pressed="${isFav(p.id)}">${ICON.heart}</button>
        <button class="card__round card__round--cmp" aria-label="Порівняти">${ICON.compare}</button>
        <a href="${productHref}" class="card__img" aria-label="${p.n}"><img src="${PHOTO_DIR}/${p.id}.png" alt="" loading="lazy" decoding="async"></a>
        <a href="${productHref}" class="card__name">${p.n}</a>
        <div class="card__rating">${rating}</div>
        <div class="card__prices">
          <div>
            <div class="card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
            <div class="card__price">${fmt(p.price)}₴</div>
          </div>
          <button class="card__buy" aria-label="До кошика">${ICON.cart}</button>
        </div>
        <div class="card__bonus">${ICON.coin}<b>+${p.bonus} ₴</b> на бонусний рахунок</div>
        <ul class="card__specs">${specLines}</ul>
        <p class="card__desc">${p.desc}</p>
        <div class="card__line"></div>
      </article>
    </li>`;
  }

                                                  
  list.addEventListener('error', (e) => {
    if (e.target.tagName !== 'IMG' || !e.target.closest('.card__img')) return;
    e.target.outerHTML = PLACEHOLDER;
  }, true);

  function render(items) {
    list.innerHTML = items.map(card).join('');
    const count = document.querySelector('.listing__count');
    if (count) count.textContent = `${items.length} товари`;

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
    product.diag, product.res,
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
  if (searchInput) searchInput.value = searchQuery;
  let sortMode = 'position';

  const parsePrice = (input, fallback) => {
    const digits = input?.value.replace(/\D/g, '') || '';
    return digits ? Number(digits) : fallback;
  };
  const formatPrice = (value) => Number(value).toLocaleString('uk-UA').replace(/\u00a0/g, ' ');

                                                           
  function matchesFilter(product, groupId, option) {
    const value = normalize(option);
    if (groupId === 'brand') return normalize(brandOf(product)) === value;
    if (groupId === 'type') return (product.cls || []).some((c) => normalize(c) === value);
    if (groupId === 'color') return normalize(product.color) === value;
    if (groupId === 'res') return normalize(product.res) === value;
    if (groupId === 'diag') {
      const nums = option.match(/\d+/g)?.map(Number) || [];
      const d = Number(String(product.diag || '').match(/\d+/)?.[0]) || 0;
      if (!d || !nums.length) return false;
      if (option.includes('більше')) return d >= nums[0];
      if (option.startsWith('до')) return d <= nums[0];
      return nums.length > 1 && d >= nums[0] && d <= nums[1];
    }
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
    if (rangeMin) rangeMin.value = Math.min(Number(rangeMax?.max || 84999), parsePrice(priceFrom, Number(rangeMin.min)));
    if (rangeMax) rangeMax.value = Math.max(Number(rangeMin?.min || 899), parsePrice(priceTo, Number(rangeMax.max)));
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

  list.addEventListener('click', (e) => {
    const fav = e.target.closest('.card__round--fav');
    if (fav) {
      const key = fav.closest('.product')?.dataset.productKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key)));
    }
    const cmp = e.target.closest('.card__round--cmp');
    if (cmp) cmp.classList.toggle('is-on');
  });

                               
  onWishlistChange((keys) => {
    list.querySelectorAll('.product').forEach((li) => {
      const btn = li.querySelector('.card__round--fav');
      if (btn) btn.setAttribute('aria-pressed', String(keys.includes(li.dataset.productKey)));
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
