import products from '@data/products.json';
import specs from '@data/specs.json';
import brands from '@data/brands.json';
import filters from '@data/filters.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';

(function () {
  const list = document.getElementById('products');
  if (!list) return;

  const PHOTO_DIR = 'img/laptops';
  const pageParams = new URLSearchParams(window.location.search);
  const globalSearchQuery = (pageParams.get('q') || '').trim();
  const categorySlug = globalSearchQuery ? '' : (pageParams.get('category') || 'laptops-computers');
  const classFilters = pageParams.getAll('class');
  const categoryNames = {
    'laptops-computers': 'Ноутбуки',
    smartphones: 'Смартфони та телефони',
    tablets: 'Планшети',
    'tv-multimedia': 'Телевізори та мультимедіа',
    'home-appliances': 'Побутова техніка',
    'audio-accessories': 'Аудіо та аксесуари',
    'computer-accessories': 'Аксесуари для ноутбуків',
  };
  const categoryName = globalSearchQuery ? 'Результати пошуку' : (categoryNames[categorySlug] || 'Каталог товарів');
  const normalizedClasses = classFilters.map((value) => value.trim().toLocaleLowerCase('uk-UA'));
  const pageCategoryName = globalSearchQuery
    ? 'Результати пошуку'
    : normalizedClasses.includes('для ігор')
      ? 'Ігрові ноутбуки'
      : normalizedClasses.includes('для роботи') && normalizedClasses.includes('для навчання')
        ? 'Ноутбуки для роботи та навчання'
        : categoryName;
  const isLaptopCategory = !globalSearchQuery && categorySlug === 'laptops-computers';
  let catalogProducts = isLaptopCategory ? products : [];
  const PAGE_SIZE = 40;
  const pager = document.querySelector('.pager__nav');
  const moreButton = document.getElementById('showMore');
  let currentPage = 1;
  let visibleCount = PAGE_SIZE;
  let filteredProducts = catalogProducts;

  const fmt = (v) => v.toLocaleString('uk-UA').replace(/ /g, ' ');
  const escHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  const ICON = {
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    compare: '<svg width="14" height="14" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h24"/><circle cx="13" cy="3.5" r="1.7"/><path d="M6.5 5 3.5 13h6zM19.5 5l-3 8h6z"/><circle cx="6.5" cy="17" r="3.2"/><circle cx="19.5" cy="17" r="3.2"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    coin: '<svg width="17" height="17" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="8.5" fill="currentColor"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6zm1.4 1.2v1.8h1.6a.9.9 0 0 0 0-1.8zm0 3v2h1.8a1 1 0 0 0 0-2z" fill="#fff"/></svg>',
    laptop: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="20" y="8" width="80" height="52" rx="4"/><rect x="26" y="14" width="68" height="40" rx="1.5" fill="currentColor" fill-opacity=".08"/><path d="M8 66h104l-6 6H14z" fill="currentColor" fill-opacity=".1"/></svg>'
  };

  function card(p, i) {
    const specList = (p.specs || specs.defaults).map((v, k) => `<li><span>${escHtml(specs.labels[k] || '')}:</span> ${escHtml(v)}</li>`).join('');
    const productHref = Number(p.db_id) > 0
      ? `product.html?id=${Number(p.db_id)}`
      : `product.html?image=${encodeURIComponent(p.img || '')}&name=${encodeURIComponent(p.n || '')}`;
    const imageSrc = p.image_url
      ? (/^(https?:)?\//i.test(p.image_url) ? p.image_url : `/${p.image_url}`)
      : `${PHOTO_DIR}/${p.img}.png`;
    const compareValues = { 'Бренд': p.brand, 'Модель': p.model, 'Артикул': p.article };
    (p.specs || []).forEach((value, index) => {
      const label = specs.labels[index];
      if (label && value && value !== '—') compareValues[label] = value;
    });
    Object.keys(compareValues).forEach((key) => { if (!compareValues[key]) delete compareValues[key]; });
    const compareKey = Number(p.db_id) > 0 ? `product-${Number(p.db_id)}` : p.img;
    const compareItem = encodeURIComponent(JSON.stringify({
      key: compareKey,
      cat: categoryNames[p.category_slug] || p.category_slug || categoryName,
      page: Number(p.db_id) > 0 ? `product.html?id=${Number(p.db_id)}` : productHref,
      name: p.n,
      img: imageSrc,
      old: p.old,
      price: p.price,
      bonus: p.bonus || 0,
      rating: p.rating,
      values: compareValues,
      generic: true,
    }));
    const rating = p.rating
      ? `<span class="card__stars">${ICON.star}<em>${p.rating[0]}</em></span><span class="card__reviews">${ICON.chat}<em>${p.rating[1]}</em></span>`
      : `<span class="card__reviews card__reviews--new">${ICON.chat}<em>Залишити відгук</em></span>`;
    const dots = p.dots ? `<div class="card__dots">${p.dots.map((c) => `<i style="background:${c}"></i>`).join('')}</div>` : '';
    return `<li class="product" data-price="${p.price}" data-index="${i}" data-product-id="${Number(p.db_id) || ''}" data-product-key="${escHtml(p.img)}" data-compare-key="${escHtml(compareKey)}" data-compare-item="${compareItem}">
      <article class="card">
        <button class="card__round card__round--fav" aria-label="В обране" aria-pressed="${isFav(p.img)}">${ICON.heart}</button>
        <button class="card__round card__round--cmp" aria-label="Порівняти">${ICON.compare}</button>
        <a href="${productHref}" class="card__img" aria-label="${escHtml(p.n)}"><img src="${escHtml(imageSrc)}" alt="" loading="lazy" decoding="async"></a>
        ${dots}
        <a href="${productHref}" class="card__name">${escHtml(p.n)}</a>
        <div class="card__rating">${rating}</div>
        <div class="card__prices">
          <div>
            <div class="card__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
            <div class="card__price">${fmt(p.price)}₴</div>
          </div>
          <button class="card__buy" aria-label="До кошика">${ICON.cart}</button>
        </div>
      <div class="card__bonus">${ICON.coin}<b>+${Number(p.bonus) || 0} ₴</b> на бонусний рахунок</div>
        <ul class="card__specs">${specList}</ul>
        <div class="card__line"></div>
      </article>
    </li>`;
  }

  list.addEventListener('error', (e) => {
    if (e.target.tagName !== 'IMG' || !e.target.closest('.card__img')) return;
    e.target.outerHTML = ICON.laptop;
  }, true);

  function render(items) {
    filteredProducts = items;
    currentPage = 1;
    visibleCount = PAGE_SIZE;
    renderCurrentPage();
  }

  function renderCurrentPage() {
    const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
    currentPage = Math.min(Math.max(1, currentPage), pageCount);
    const offset = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filteredProducts.slice(offset, Math.min(offset + visibleCount, filteredProducts.length));
    list.innerHTML = pageItems.map((product, index) => card(product, offset + index)).join('');
    const count = document.querySelector('.listing__count');
    if (count) count.textContent = `${filteredProducts.length} товари`;
    let emptyMessage = document.getElementById('categoryEmptyMessage');
    if (!emptyMessage) {
      emptyMessage = document.createElement('p');
      emptyMessage.id = 'categoryEmptyMessage';
      emptyMessage.textContent = globalSearchQuery
        ? 'За вашим запитом товарів не знайдено.'
        : 'У цій категорії поки немає товарів.';
      emptyMessage.style.cssText = 'padding:24px 0;color:#68706a';
      list.before(emptyMessage);
    }
    emptyMessage.hidden = filteredProducts.length > 0;
    updatePager(pageCount, offset);

    document.querySelectorAll('#filterGroups .filter[data-group="brand"] li').forEach((row) => {
      const name = row.querySelector('.brands__name')?.textContent.trim();
      const countNode = row.querySelector('.brands__count');
      if (name && countNode) {
        const available = catalogProducts.filter((product) => normalize(brandOf(product)) === normalize(name)).length;
        if (countNode.textContent !== String(available)) countNode.textContent = String(available);
      }
    });
  }

  function updatePager(pageCount, offset = (currentPage - 1) * PAGE_SIZE) {
    if (!pager) return;
    const pageLink = (page) => `<a href="#products" class="pager__cell${page === currentPage ? ' is-current' : ''}" data-page="${page}"${page === currentPage ? ' aria-current="page"' : ''}>${page}</a>`;
    let numberPages;
    let finalPage = '';
    if (pageCount <= 5) {
      numberPages = Array.from({ length: pageCount }, (_, index) => index + 1);
    } else {
      const first = Math.max(1, Math.min(currentPage - 2, pageCount - 5));
      numberPages = Array.from({ length: 5 }, (_, index) => first + index);
      finalPage = pageLink(pageCount);
    }

    const previous = `<a href="#products" class="pager__cell pager__cell--arrow" data-page="${Math.max(1, currentPage - 1)}"${currentPage === 1 ? ' aria-disabled="true"' : ''}><svg width="19" height="14" viewBox="0 0 19 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 7H1m6-6L1 7l6 6"/></svg>Назад</a>`;
    const next = `<a href="#products" class="pager__cell pager__cell--arrow" data-page="${Math.min(pageCount, currentPage + 1)}"${currentPage === pageCount ? ' aria-disabled="true"' : ''}>Далі<svg width="19" height="14" viewBox="0 0 19 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1 7h17m-6-6 6 6-6 6"/></svg></a>`;
    const gotoForm = '<form class="pager__cell pager__goto" id="gotoForm"><input type="text" inputmode="numeric" placeholder="Пошук сторінки" aria-label="Перейти на сторінку"><button type="submit" aria-label="Перейти"><svg width="9" height="11" viewBox="0 0 9 11" fill="currentColor"><path d="M1 1l7 4.5L1 10z"/></svg></button></form>';
    pager.innerHTML = `${previous}${numberPages.map(pageLink).join('')}${gotoForm}${finalPage}${next}`;
    pager.style.gridTemplateColumns = `repeat(${pager.children.length}, minmax(0, 1fr))`;
    if (moreButton) moreButton.hidden = offset + visibleCount >= filteredProducts.length;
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
    ...(product.specs || specs.defaults),
  ].join(' '));

  const priceFrom = document.getElementById('priceFrom');
  const priceTo = document.getElementById('priceTo');
  const rangeMin = document.getElementById('priceRangeMin');
  const rangeMax = document.getElementById('priceRangeMax');
  const searchInput = document.getElementById('searchInput');
  let searchQuery = globalSearchQuery;
  let sortMode = 'position';
  if (searchInput) searchInput.value = searchQuery;
  const pageTitle = document.querySelector('.listing__title');
  const crumbs = document.querySelectorAll('.crumbs a');
  if (pageTitle) pageTitle.textContent = searchQuery ? `Результати пошуку: ${searchQuery}` : pageCategoryName;
  if (crumbs.length) {
    crumbs[0].textContent = categoryName;
    crumbs[1].textContent = searchQuery || pageCategoryName;
    crumbs[0].href = searchQuery ? 'laptops.html' : `laptops.html?category=${encodeURIComponent(categorySlug)}`;
    crumbs[1].href = searchQuery
      ? `laptops.html?q=${encodeURIComponent(searchQuery)}`
      : crumbs[0].href;
  }
  document.title = `${searchQuery || pageCategoryName} — Drit`;
  if (!isLaptopCategory) {
    const laptopFilters = document.getElementById('filters');
    if (laptopFilters) laptopFilters.hidden = true;
  }

  const parsePrice = (input, fallback) => {
    const digits = input?.value.replace(/\D/g, '') || '';
    return digits ? Number(digits) : fallback;
  };
  const formatPrice = (value) => Number(value).toLocaleString('uk-UA').replace(/\u00a0/g, ' ');

  function matchesFilter(product, groupId, option) {
    const value = normalize(option);
    const text = productText(product);
    const itemSpecs = product.specs || specs.defaults;
    if (groupId === 'brand') return normalize(brandOf(product)) === value;
    if (groupId === 'class' && value.includes('для ігор')) return /ігров|gaming|nitro|tuf|legion|loq|rg\d/i.test(product.n || '');
    if (groupId === 'diagonal') {
      const numbers = option.match(/\d+(?:[,.]\d+)?/g)?.map((n) => Number(n.replace(',', '.'))) || [];
      const diagonal = Number(String(itemSpecs[0] || '').match(/\d+(?:[,.]\d+)?/)?.[0]?.replace(',', '.') || 0);
      if (!diagonal || !numbers.length) return false;
      return option.includes('більше') ? diagonal >= numbers[0] : numbers.length > 1 && diagonal >= numbers[0] && diagonal <= numbers[1];
    }
    if (groupId === 'cpuMaker') {
      const cpu = normalize(`${itemSpecs[1] || ''} ${product.n || ''}`);
      const makers = { intel: /intel|core i|core ultra|celeron|pentium|xeon/i, amd: /amd|ryzen|athlon/i, apple: /apple|m\d/i, mediatek: /mediatek/i, 'qualcomm snapdragon': /qualcomm|snapdragon/i, nvidia: /nvidia/i };
      return makers[option.toLowerCase()]?.test(cpu) || false;
    }
    if (groupId === 'cpuSeries') return normalize(`${itemSpecs[1] || ''} ${product.n || ''}`).includes(value);
    if (groupId === 'ram') return normalize(itemSpecs[2] || '').includes(value);
    if (groupId === 'storage') return normalize(itemSpecs[3] || '').includes(value);
    if (groupId === 'gpu') return normalize(itemSpecs[4] || '').includes(value) || text.includes(value);
    if (groupId === 'os') return normalize(`${product.os || ''} ${product.operating_system || ''} ${product.n || ''}`).includes(value);
    if (groupId === 'color') return normalize(`${product.color || ''} ${product.n || ''}`).includes(value);
    if (groupId === 'class' && value.includes('ai pc')) return /\bai\b|штучн/i.test(`${product.n || ''} ${text}`);
    return text.includes(value);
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
    if (rangeMin) rangeMin.value = Math.min(Number(rangeMax?.max || 455655), parsePrice(priceFrom, Number(rangeMin.min)));
    if (rangeMax) rangeMax.value = Math.max(Number(rangeMin?.min || 10599), parsePrice(priceTo, Number(rangeMax.max)));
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

  function mapDjangoProduct(row) {
    const imageUrl = row.image_url || '';
    const imageName = imageUrl.split('?')[0].split('/').pop() || '';
    const imageKey = imageName.replace(/\.[^.]+$/, '');
    const attributeValues = ['—', '—', '—', '—', '—'];
    (Array.isArray(row.attributes) ? row.attributes : []).forEach((attribute) => {
      const label = normalize(attribute.name);
      let index = -1;
      if (/діагон|екран|display/.test(label)) index = 0;
      else if (/процес|cpu|централь/.test(label)) index = 1;
      else if (/оператив|озп|ram/.test(label)) index = 2;
      else if (/накоп|ssd|диск|storage/.test(label)) index = 3;
      else if (/граф|gpu|відеокарт/.test(label)) index = 4;
      if (index >= 0) {
        const value = [attribute.value, attribute.unit].filter(Boolean).join(' ');
        if (value) attributeValues[index] = value;
      }
    });
    const price = Number(row.price) || 0;
    const oldPrice = row.old_price == null ? undefined : Number(row.old_price);
    return {
      n: row.name || '',
      img: imageKey || `product-${row.id}`,
      image_url: imageUrl,
      brand: row.brand || '',
      model: row.model || '',
      article: row.article || '',
      category_slug: row.category__slug || categorySlug,
      specs: attributeValues,
      price,
      old: Number.isFinite(oldPrice) && oldPrice > 0 ? oldPrice : undefined,
      bonus: Math.round(price * 0.01),
      db_id: Number(row.id),
      stock_quantity: Number(row.stock_quantity) || 0,
    };
  }

  function syncDynamicBrandOptions() {
    const list = document.querySelector('#filterGroups .filter[data-group="brand"] .brands');
    if (!list) return;
    const counts = new Map();
    catalogProducts.forEach((product) => {
      const name = brandOf(product);
      if (name) counts.set(name, (counts.get(name) || 0) + 1);
    });
    const existing = new Map([...list.querySelectorAll('.brands__name')].map((node) => [normalize(node.textContent), node.closest('li')]));
    counts.forEach((count, name) => {
      const key = normalize(name);
      let row = existing.get(key);
      if (!row) {
        row = document.createElement('li');
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        const check = document.createElement('span');
        check.className = 'check';
        const title = document.createElement('span');
        title.className = 'brands__name';
        title.textContent = name;
        const counter = document.createElement('span');
        counter.className = 'brands__count';
        label.append(checkbox, check, title, counter);
        row.append(label);
        list.append(row);
      }
      const counter = row.querySelector('.brands__count');
      if (counter) counter.textContent = String(count);
    });
  }

  function syncPriceBounds() {
    const prices = catalogProducts.map((product) => Number(product.price)).filter((price) => Number.isFinite(price) && price >= 0);
    if (!prices.length) return;
    const min = Math.floor(Math.min(...prices));
    const max = Math.ceil(Math.max(...prices));
    [rangeMin, rangeMax].forEach((range) => {
      if (!range) return;
      range.min = String(min);
      range.max = String(Math.max(min + 1, max));
    });
    if (rangeMin) rangeMin.value = String(min);
    if (rangeMax) rangeMax.value = String(Math.max(min + 1, max));
    if (priceFrom) priceFrom.value = formatPrice(min);
    if (priceTo) priceTo.value = formatPrice(max);
  }

  async function refreshAvailabilityFromDjango() {
    try {
      const params = new URLSearchParams();
      if (categorySlug) params.set('category', categorySlug);
      if (globalSearchQuery) params.set('q', globalSearchQuery);
      const response = await fetch(`/api/products/?${params.toString()}`);
      if (!response.ok) throw new Error(`Помилка Django API: ${response.status}`);
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error('Django API повернув невірний список товарів');
      catalogProducts = rows.map(mapDjangoProduct).filter((product) => product.n && product.db_id);
      syncDynamicBrandOptions();
      syncPriceBounds();
      applyProductFilters();
    } catch (error) {
      console.warn('Не вдалося завантажити товари з Django; показую локальний список:', error);
      catalogProducts = isLaptopCategory ? products : [];
      syncDynamicBrandOptions();
      syncPriceBounds();
      applyProductFilters();
    }
  }

  refreshAvailabilityFromDjango();

  list.addEventListener('click', (e) => {
    const fav = e.target.closest('.card__round--fav');
    if (fav) {
      const key = fav.closest('.product')?.dataset.productKey;
      if (key) fav.setAttribute('aria-pressed', String(toggleFav(key, Number(fav.closest('.product')?.dataset.productId) || null)));
    }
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

  pager?.addEventListener('click', (event) => {
    const pageLink = event.target.closest('a[data-page]');
    if (!pageLink) return;
    event.preventDefault();
    if (pageLink.getAttribute('aria-disabled') === 'true') return;
    currentPage = Number(pageLink.dataset.page) || 1;
    visibleCount = PAGE_SIZE;
    renderCurrentPage();
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  pager?.addEventListener('submit', (event) => {
    if (!event.target.matches('#gotoForm')) return;
    event.preventDefault();
    const input = event.target.querySelector('input');
    const page = Number(input?.value);
    const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
      input?.setCustomValidity(`Введіть сторінку від 1 до ${pageCount}`);
      input?.reportValidity();
      input?.addEventListener('input', () => input.setCustomValidity(''), { once: true });
      return;
    }
    currentPage = page;
    visibleCount = PAGE_SIZE;
    renderCurrentPage();
    list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  moreButton?.addEventListener('click', () => {
    visibleCount = Math.min(visibleCount + PAGE_SIZE, filteredProducts.length);
    renderCurrentPage();
  });
})();
