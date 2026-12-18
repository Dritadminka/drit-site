import P from '@data/product-macbook.json';
import laptops from '@data/products.json';
import laptopGalleries from '@data/laptop-galleries.json';
import { isFav, toggleFav, onWishlistChange } from './wishlist-store.js';
import { isCompared, addCompare, removeCompare, onCompareChange, MAX_PER_CATEGORY } from './compare-store.js';
import './credit-modal.js';

                                                          
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (v) => Number(v).toLocaleString('uk-UA').replace(/\s/g, ' ');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const I = {
    cart: '<svg width="22" height="21" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1h3l2.5 11h11L20 5H5"/><circle cx="8" cy="17" r="1.4"/><circle cx="16.5" cy="17" r="1.4"/></svg>',
    star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/></svg>',
    heart: '<svg width="14" height="13" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20S2 14 2 7.5A5 5 0 0 1 12 5a5 5 0 0 1 10 2.5C22 14 12 20 12 20Z"/></svg>',
    cmp: '<svg width="14" height="14" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h24"/><circle cx="13" cy="3.5" r="1.7"/><path d="M6.5 5 3.5 13h6zM19.5 5l-3 8h6z"/><circle cx="6.5" cy="17" r="3.2"/><circle cx="19.5" cy="17" r="3.2"/></svg>',
    coin: '<svg width="14" height="14" viewBox="0 0 17 17"><circle cx="8.5" cy="8.5" r="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 4.5h3.2a1.9 1.9 0 0 1 .9 3.5 2.1 2.1 0 0 1-.7 4H6z" fill="currentColor"/></svg>',
    laptop: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="20" y="8" width="80" height="52" rx="4"/><path d="M8 66h104l-6 6H14z"/></svg>',
    link: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 8.500a2.8 2.8 0 0 0 4 0l2-2a2.8 2.8 0 0 0-4-4l-.7.7M8.5 5.500a2.8 2.8 0 0 0-4 0l-2 2a2.8 2.8 0 0 0 4 4l.7-.7"/></svg>'
  };

                                  
  const stage = $('#galImg');
  const thumbs = $('#galThumbs');
  let cur = 0;
  const gallerySrc = (value) => {
    const image = String(value || '');
    if (/^(https?:)?\//i.test(image) || image.startsWith('img/')) return image;
    return `img/product/gallery/${image}.png`;
  };
  thumbs.innerHTML = P.gallery.map((g, i) => `<button type="button" class="gal__thumb${i ? '' : ' is-active'}" data-i="${i}" aria-label="Фото ${i + 1}"><img src="${esc(gallerySrc(g))}" alt="" loading="lazy"></button>`).join('');
  function show(i) {
    cur = (i + P.gallery.length) % P.gallery.length;
    const selectedImage = String(P.gallery[cur] || '');
    stage.src = gallerySrc(selectedImage);
    stage.closest('.gal__stage').dataset.slide = P.gallery[cur];
    $$('.gal__thumb', thumbs).forEach((b, k) => b.classList.toggle('is-active', k === cur));
    const t = $$('.gal__thumb', thumbs)[cur];
    if (t) thumbs.scrollTo({ left: t.offsetLeft - thumbs.offsetLeft - 20, behavior: 'smooth' });
  }
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('.gal__thumb'); if (b) show(+b.dataset.i); });
  $('#galPrev').addEventListener('click', () => show(cur - 1));
  $('#galNext').addEventListener('click', () => show(cur + 1));
  $('#galTNext').addEventListener('click', () => show(cur + 1));

                                       
  $('#shortSpecs').innerHTML = P.short.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#pColors').innerHTML = P.colors.map(([n], i) => `<button type="button" class="pcolor${i === 2 ? ' is-active' : ''}"><img src="img/product/color-${i + 1}.png" alt=""><span>${n}</span></button>`).join('');
  $('#pColors').addEventListener('click', (e) => { const b = e.target.closest('.pcolor'); if (!b) return; $$('.pcolor').forEach((x) => x.classList.toggle('is-active', x === b)); });

  const bankIcon = {
    pb: '<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="17" cy="14" r="12" fill="#ffd400"/><path d="M3 11l8-2 3 8-7 3z" fill="#3aa935"/></svg>',
    mono: '<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#e8283c"/><path d="M15 15V6a9 9 0 0 1 9 9z" fill="#fff"/></svg>',
    paw: '<svg width="30" height="30" viewBox="0 0 30 30" fill="#1b1c1f"><ellipse cx="15" cy="20" rx="7" ry="5.5"/><ellipse cx="7" cy="13" rx="2.6" ry="3.4"/><ellipse cx="12" cy="8" rx="2.6" ry="3.4"/><ellipse cx="19" cy="8" rx="2.6" ry="3.4"/><ellipse cx="24" cy="13" rx="2.6" ry="3.4"/></svg>'
  };
  $('#creditTiles').innerHTML = P.credit.map(([sum, m, b]) => `<li>${bankIcon[b]}<b>${sum} ₴</b><small>x ${m} міс.</small></li>`).join('');

                                         
  const cell = (v, kind) => Array.isArray(v)
    ? `<ul class="spec__list">${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    : (kind === 'link' ? `<a href="#">${esc(v)}</a>` : esc(v));
  $('#pSpecs').innerHTML = P.specs.map(([g, rows]) => `
    <div class="spec__group">
      <h3>${g}</h3>
      <div class="spec__rows">${rows.map(([k, v, kind]) => `<div class="spec__row"><span>${k}</span><b>${cell(v, kind)}</b></div>`).join('')}</div>
    </div>`).join('');

                                                      
  $('#pSpecsShort').innerHTML = `<div class="spec__group"><div class="spec__rows">${P.short.map(([k, v]) => `<div class="spec__row"><span>${k.replace(/:$/, '')}</span><b>${v}</b></div>`).join('')}</div></div>`;

                                  
  const stars = (n) => Array.from({ length: 5 }, (_, i) => `<svg class="${i < n ? 'on' : ''}" width="22" height="22" viewBox="0 0 24 24"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>`).join('');
  const total = P.ratingBars.reduce((a, b) => a + b, 0);
  $('#rSum').innerHTML = `
    <div class="rsum__avg"><b>${P.rating}</b><span>(${P.reviewsCount} відгуків)</span><div class="rsum__stars rsum__stars--half">${stars(4)}</div></div>
    <ul class="rsum__bars">${P.ratingBars.map((n, i) => `<li><span class="rsum__n">${stars(5 - i).replace(/width="22" height="22"/g, 'width="20" height="20"').split('</svg>').slice(0, 5 - i).join('</svg>')}</svg></span><i><u style="width:${total ? Math.round(n / total * 100) : 0}%"></u></i><em>${n}</em></li>`).join('')}</ul>`;
  $('#rStars').innerHTML = [5, 4, 3, 2, 1].map((n) => `<button type="button" class="${P.ratingBars[5 - n] ? '' : 'is-off'}"><svg width="18" height="18" viewBox="0 0 24 24"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.8l-6.4 3.6L7 14.3l-5.3-5 7.2-.9z"/></svg>${n}</button>`).join('');
  $('#rList').innerHTML = P.reviews.map((r) => `
    <li class="rev">
      <div class="rev__side"><div class="rev__stars">${stars(5)}</div><time>${r.date}</time>${r.bought ? `<span class="rev__bought">${I.cart.replace('width="22" height="21"', 'width="15" height="14"')}Куплено в Drit</span>` : ''}</div>
      <div class="rev__body">
        <div class="rev__top"><b>${esc(r.name)}</b>${r.badge ? `<em>${r.badge}</em>` : ''}<button type="button" class="rev__share"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V1M4 4l3-3 3 3M2 8v4h10V8"/></svg>Поділитись</button></div>
        <div class="rev__model">Відгук про модель: <span>Ноутбук Apple MacBook Neo A18 Pro 8GB 512GB Touch ID ${r.model}</span><i style="background:${r.dot}"></i></div>
        <p class="rev__text">${esc(r.text)}</p>
        ${r.pros ? `<p><b>Переваги:</b>${esc(r.pros)}</p>` : ''}${r.cons ? `<p><b>Недоліки:</b>${esc(r.cons)}</p>` : ''}
        <div class="rev__foot"><button type="button" class="rev__reply"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 4h18v13H9l-6 4z"/></svg>Відповісти</button>
          <span class="rev__votes"><button type="button" aria-label="Корисно"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M1.5 7h2.500v7H1.500zM4 7l3-5.500c1.5 0 2 1 1.7 2.500L8.3 6H13a1.3 1.3 0 0 1 1.3 1.600l-1 5A1.8 1.8 0 0 1 11.5 14H4"/></svg></button>${r.likes ? `<u>${r.likes}</u>` : ''}<s></s><button type="button" aria-label="Некорисно"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" style="transform:scaleY(-1)"><path d="M1.5 7h2.500v7H1.500zM4 7l3-5.500c1.5 0 2 1 1.7 2.500L8.3 6H13a1.3 1.3 0 0 1 1.3 1.600l-1 5A1.8 1.8 0 0 1 11.5 14H4"/></svg></button></span></div>
      </div>
    </li>`).join('');

                                    
  let accessoryProducts = [];
  let selectedAccessoryChip = 'Популярне';
  const chips = (arr) => arr.map((c, i) => `<button type="button" class="chip${i ? '' : ' is-active'}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
  $('#accChips').innerHTML = chips(P.accChips) + '<button type="button" class="chip chip--up" aria-label="Згорнути"><svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m1 6 4-4 4 4"/></svg></button>';
  $('#srvChips').innerHTML = chips(P.srvChips);
  $('#accChips').addEventListener('click', (event) => {
    const button = event.target.closest('.chip:not(.chip--up)');
    if (!button) return;
    selectedAccessoryChip = button.textContent.trim();
    $$('.chip:not(.chip--up)', $('#accChips')).forEach((chip) => {
      const active = chip === button;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderAccessories(accessoryProducts, selectedAccessoryChip);
  });
  $('#srvChips').addEventListener('click', (event) => {
    const button = event.target.closest('.chip:not(.chip--up)');
    if (!button) return;
    $$('.chip', $('#srvChips')).forEach((chip) => chip.classList.toggle('is-active', chip === button));
  });
  const shuffleProducts = (items) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };
  function matchesAccessoryChip(product, chip) {
    if (chip === 'Популярне') return true;
    const name = normalizeProductText(product.name);
    const brand = normalizeProductText(product.brand);
    const model = normalizeProductText(product.model);
    const text = `${name} ${brand} ${model}`;
    if (/apple/i.test(chip) && !brand.includes('apple')) return false;

    if (/миша/i.test(chip)) return /миша|mouse/.test(text);
    if (/хаб/i.test(chip)) return /хаб|hub|dock station/.test(text);
    if (/ssd|накопичувач/i.test(chip)) return /ssd|накопичувач/.test(text);
    if (/клавіатура/i.test(chip)) return /клавіатура|keyboard/.test(text);
    if (/перехідник|usb-c/i.test(chip)) return /кабель|перехідник|адаптер/.test(text) && /usb.?c|usb/.test(text);
    if (/підставка/i.test(chip)) return /підставка|охолоджувальна/.test(text);
    if (/смарт-годинник|фітнес-браслет/i.test(chip)) return /годинник|watch|браслет/.test(text);
    if (/зарядн/i.test(chip)) return /зарядний|зарядка|блок живлення/.test(text);
    if (/навушник/i.test(chip)) {
      if (!/навушник|airpods|onrun|tws|headphone/.test(text)) return false;
      if (/накладн/i.test(chip)) return /airpods max|накладн|over ear/.test(text);
      if (/вкладн|вкладиш|tws/i.test(chip)) return /airpods pro|onrun|вклад|tws|in ear/.test(text) && !/airpods max/.test(text);
      return true;
    }
    return text.includes(normalizeProductText(chip));
  }

  function renderAccessories(items, chip = selectedAccessoryChip) {
    const available = items.filter((product) => Number(product.stock_quantity) > 0);
    const filtered = available.filter((product) => matchesAccessoryChip(product, chip));
    const chosen = shuffleProducts(filtered).slice(0, 12);
    if (!chosen.length) {
      $('#accGrid').innerHTML = filtered.length || chip !== 'Популярне'
        ? '<li class="acc-empty">За цією категорією аксесуарів немає в наявності.</li>'
        : '<li class="acc-empty">Наразі аксесуарів немає в наявності.</li>';
      return;
    }
    $('#accGrid').innerHTML = chosen.map((product) => {
      const id = Number(product.id);
      const rawImage = String(product.image_url || '');
      const image = rawImage.startsWith('http') || rawImage.startsWith('/') ? rawImage : '/' + rawImage;
      const price = Number(product.price) || 0;
      return '<li class="acard" data-product-id="' + id + '">' +
        '<div class="acard__img"><img src="' + esc(image) + '" alt="' + esc(product.name) + '" loading="lazy"></div>' +
        '<a href="product.html?id=' + id + '" class="acard__name" title="' + esc(product.name) + '">' + esc(product.name) + '</a>' +
        '<div class="acard__row"><b>' + fmt(price) + ' ₴</b>' +
        '<button type="button" class="mini-buy" aria-label="До кошика" data-product-id="' + id + '" data-add="' + esc(product.name) + '">' + I.cart + '</button></div>' +
        '</li>';
    }).join('');
  }
  async function loadAccessories() {
    try {
      const response = await fetch('/api/products/?category=computer-accessories');
      const products = await response.json().catch(() => []);
      if (!response.ok || !Array.isArray(products)) throw new Error('Не вдалося завантажити аксесуари з Django');
      accessoryProducts = products;
      renderAccessories(accessoryProducts, selectedAccessoryChip);
    } catch (error) {
      console.error('Не вдалося завантажити аксесуари:', error);
      accessoryProducts = [];
      renderAccessories(accessoryProducts, selectedAccessoryChip);
    }
  }
  void loadAccessories();
  $('#srvGrid').innerHTML = P.services.map(([n, d, price, img]) => `
    <li class="srv">
      <img src="img/product/services/${img}.png" alt="" width="60" height="60">
      <div><h4>${esc(n)}</h4><p>${esc(d)}</p><div class="srv__row"><b>${fmt(price)} ₴</b><button type="button" class="mini-buy" aria-label="До кошика" data-add="${esc(n)}">${I.cart}</button></div></div>
    </li>`).join('');
  $('#shops').innerHTML = P.shops.map(([a, h]) => `
    <li class="shop"><div><h4>${esc(a)}</h4><small>${h}</small><a href="#" class="shop__map"><svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1 3l4-1.5 4 1.5 4-1.500v9L9 12.5 5 11l-4 1.500z"/></svg>Показати на мапі</a></div><button type="button" class="shop__btn" data-pick>Забрати завтра ${I.cart.replace('width="22" height="21"', 'width="14" height="13"')}</button></li>`).join('');

                     
  function rcard(p, i) {
    const rating = p.rating ? `<span class="rc__stars">${I.star}<em>${p.rating[0].replace('/5', '')}</em></span><span class="rc__rev">${I.chat}<em>${p.rating[1]}</em></span>` : '<span class="rc__avail">Закінчується</span>';
    return `<li class="rc" data-key="${p.img}">
      <button class="rc__round rc__round--fav" type="button" aria-label="В обране" aria-pressed="${isFav(p.img)}">${I.heart}</button>
      <button class="rc__round rc__round--cmp" type="button" aria-label="Порівняти">${I.cmp}</button>
      <a href="product.html?image=${encodeURIComponent(p.img)}" class="rc__img"><img src="img/laptops/${p.img}.png" alt="" loading="lazy"></a>
      <a href="product.html?image=${encodeURIComponent(p.img)}" class="rc__name">${esc(p.n)}</a>
      <div class="rc__rating">${rating}</div>
      <div class="rc__old">${p.old ? fmt(p.old) + '₴' : ''}</div>
      <div class="rc__row"><b class="${p.old ? 'is-sale' : ''}">${fmt(p.price)}₴</b><button type="button" class="mini-buy" aria-label="До кошика" data-add="${esc(p.n)}">${I.cart}</button></div>
      <div class="rc__bonus">${I.coin}<b>+${p.bonus} ₴</b> на бонусний рахунок</div>
      <div class="rc__line"></div>
    </li>`;
  }
  const lists = $$('[data-car]');
  const pool = laptops.filter((p) => p.img && !/MacBook Neo/i.test(p.n));
  const a = [pool[4], pool[7], pool[9], pool[11], pool[13], pool[2], pool[5], pool[8]].filter(Boolean);
  const b = [pool[0], pool[1], pool[3], pool[6], pool[10], pool[12], pool[14], pool[15]].filter(Boolean);
  lists[0].innerHTML = a.map(rcard).join('');
  lists[1].innerHTML = b.map(rcard).join('');
  $$('.pcar').forEach((sec) => {
    const track = $('.pcar__track', sec); let pos = 0;
    $('.pcar__next', sec).addEventListener('click', () => {
      const step = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 0;
      const max = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
      pos = pos >= max - 2 ? 0 : Math.min(max, pos + step);
      track.style.transform = `translateX(${-pos}px)`;
    });
  });

                                         
  const cartCount = $('#cartCount');
  let tt;
  function toast(t) {
    let el = $('.ptoast'); if (!el) { el = document.createElement('div'); el.className = 'ptoast'; document.body.append(el); }
    el.textContent = t; el.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('is-on'), 1800);
  }
  const KEY = '05-apple-macbook-neo-13';
  let selectedKey = KEY;
  let selectedFavoriteKey = KEY;
  let selectedProduct = null;
  let catalogPromise;
  const normalizeProductText = (value) => String(value || '').toLocaleLowerCase('uk-UA').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const imageKey = (value) => String(value || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();
  async function getCatalog() {
    if (!catalogPromise) {
      catalogPromise = fetch('/api/products/').then(async (response) => {
        const rows = await response.json().catch(() => []);
        if (!response.ok || !Array.isArray(rows)) throw new Error('Не вдалося завантажити каталог Django');
        return rows;
      }).catch((error) => { catalogPromise = null; throw error; });
    }
    return catalogPromise;
  }
  async function findDatabaseProduct(key, name) {
    const rows = await getCatalog();
    const keyLower = String(key || '').toLowerCase();
    if (keyLower) {
      const byImage = rows.find((row) => imageKey(row.image_url) === keyLower);
      if (byImage) return byImage;
    }
    const wanted = normalizeProductText(name);
    if (!wanted) return null;
    return rows.find((row) => {
      const actual = normalizeProductText(row.name);
      const shared = wanted.split(' ').filter(Boolean).slice(0, 5).join(' ');
      return actual === wanted || (shared.length >= 12 && actual.startsWith(shared));
    }) || null;
  }
  async function addDatabaseProduct(button) {
    const token = await window.getDritFirebaseIdToken?.();
    if (!token) throw new Error('Увійдіть через Google, щоб додати товар до кошика');
    const related = button.closest('.rc');
    const key = related?.dataset.key || (button.matches('.mini-buy') ? imageKey(button.closest('.acard, .srv')?.querySelector('img')?.src) : KEY);
    const name = button.dataset.add || related?.querySelector('.rc__name')?.textContent || P.title;
    const directId = Number(button.dataset.productId) || 0;
    const product = directId
      ? (await getCatalog()).find((row) => Number(row.id) === directId) || null
      : (related || button.matches('.mini-buy')
        ? await findDatabaseProduct(key, name)
        : selectedProduct);
    if (!product) {
      if (button.matches('.mini-buy')) {
        throw new Error('Цього товару немає в каталозі Django, тому його не можна додати до кошика');
      }
      throw new Error('Зачекайте, поки завантажиться сторінка товару');
    }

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
    if (cartCount) {
      cartCount.textContent = String(cartData?.total_count ?? 0);
      cartCount.hidden = !Number(cartData?.total_count);
    }
    toast('Товар додано до кошика');
  }
  document.addEventListener('click', async (e) => {
    const buy = e.target.closest('[data-buy], .mini-buy');
    if (buy) {
      e.preventDefault();
      if (buy.disabled) return;
      buy.disabled = true;
      try { await addDatabaseProduct(buy); }
      catch (error) { toast(error.message || 'Не вдалося додати товар до кошика'); }
      finally { buy.disabled = false; }
      return;
    }
    const fav = e.target.closest('[data-fav]');
    if (fav) { const on = toggleFav(selectedFavoriteKey, Number(selectedProduct?.id) || null); $$('[data-fav]').forEach((x) => x.setAttribute('aria-pressed', String(on))); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) {
      e.preventDefault();
      if (!selectedProduct) { toast('Зачекайте, поки завантажиться сторінка товару'); return; }
      if (isCompared(selectedKey)) {
        removeCompare(selectedKey);
      } else {
        const slug = String(selectedProduct.category__slug || '');
        const labels = {
          smartphones: 'Смартфони',
          'laptops-computers': 'Ноутбуки',
          tablets: 'Планшети',
          'tv-multimedia': 'Телевізори',
          'home-appliances': 'Побутова техніка',
          'audio-accessories': 'Аудіо та аксесуари',
        };
        const category = labels[slug] || slug.replace(/-/g, ' ').replace(/^./, (letter) => letter.toLocaleUpperCase('uk-UA')) || ('Категорія ' + (selectedProduct.category_id || ''));
        const attributes = Object.fromEntries((selectedProduct.attributes || [])
          .map((attribute) => [
            String(attribute.name || '').trim(),
            [attribute.value, attribute.unit].filter(Boolean).join(' ').trim(),
          ])
          .filter(([name, value]) => name && value));
        const values = {
          Бренд: selectedProduct.brand,
          Модель: selectedProduct.model,
          Артикул: selectedProduct.article,
          ...attributes,
        };
        const image = String(selectedProduct.image_url || '');
        const item = {
          key: selectedKey,
          cat: category,
          page: 'product.html?id=' + Number(selectedProduct.id),
          name: selectedProduct.name || 'Товар',
          img: image ? (image.startsWith('http') || image.startsWith('/') ? image : '/' + image) : '',
          old: Number(selectedProduct.old_price) || null,
          price: Number(selectedProduct.price) || 0,
          bonus: Math.round((Number(selectedProduct.price) || 0) * 0.01),
          rating: null,
          values: Object.fromEntries(Object.entries(values).filter(([, value]) => String(value || '').trim()).map(([name, value]) => [name, String(value)])),
          generic: true,
        };
        const result = addCompare(selectedKey, category, item);
        if (result === 'full') toast('Можна порівнювати не більше ' + MAX_PER_CATEGORY + ' товарів цієї категорії');
        else if (result === 'ok') toast('Товар додано до порівняння');
      }
      return;
    }
    const rf = e.target.closest('.rc__round--fav');
    if (rf) rf.setAttribute('aria-pressed', String(toggleFav(rf.closest('.rc').dataset.key)));
  });
  function syncProductActions() {
    $$('[data-fav]').forEach((button) => button.setAttribute('aria-pressed', String(isFav(selectedFavoriteKey))));
    $$('[data-cmp]').forEach((button) => {
      const on = isCompared(selectedKey);
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', on ? 'Прибрати з порівняння' : 'Порівняти');
    });
  }
  onCompareChange(syncProductActions);
  onWishlistChange(syncProductActions);
  syncProductActions();

                                             
  const tabs = $$('#ptabs a');
  const go = (id) => { const el = document.getElementById(id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' }); };
  tabs.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); go(t.dataset.tab); }));
  let currentProductIsMacbook = null;
  $$('[data-goto]').forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    const target = t.dataset.goto === 'description' && currentProductIsMacbook === false
      ? 'specs'
      : t.dataset.goto;
    unfold(target);
    go(target);
  }));
  $$('a[href^="#"]').forEach((t) => { if (['#reviews', '#availability'].includes(t.getAttribute('href'))) t.addEventListener('click', (e) => { e.preventDefault(); go(t.getAttribute('href').slice(1)); }); });
  const ids = ['specs', 'reviews', 'accessories', 'services', 'availability'];
  function spy() {
    let act = 'specs';
    ids.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.4) act = id; });
    tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.tab === act));
  }
  addEventListener('scroll', spy, { passive: true });

                                                                               
  $$('[data-fold]').forEach((btn) => {
    const sec = btn.closest('.psec'); const txt = btn.querySelector('.pfoldbtn__t');
    btn.addEventListener('click', () => {
      const folded = sec.classList.toggle('is-folded');
      txt.textContent = folded ? 'Показати ще' : 'Сховати';
      btn.classList.toggle('is-closed', folded);
      btn.setAttribute('aria-expanded', String(!folded));
      if (folded) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  });
                                                                  
  const unfold = (id) => { const sec = document.getElementById(id); if (sec?.classList.contains('is-folded')) sec.querySelector('[data-fold]')?.click(); };
  $('.chip--up')?.addEventListener('click', () => $('#accChips').classList.toggle('is-short'));
  $('#pickBtn').addEventListener('click', () => go('availability'));
  $$('[data-pick]').forEach((button) => button.addEventListener('click', async (event) => {
    event.preventDefault();
    button.disabled = true;
    try {
      await addDatabaseProduct(button);
    } catch (error) {
      toast(error.message || 'Не вдалося додати товар до кошика');
    } finally {
      button.disabled = false;
    }
  }));

                                                               
  document.addEventListener('error', (e) => {
    const im = e.target; if (im.tagName !== 'IMG') return;
    const box = im.closest('.acard__img, .rc__img, .srv, .pmini');
    if (!box) return;
    im.style.visibility = 'hidden'; box.classList.add('no-photo');
    if (box.classList.contains('rc__img') && !box.querySelector('svg')) box.insertAdjacentHTML('beforeend', I.laptop);
  }, true);

  async function loadProductFromDjango() {
    const params = new URLSearchParams(location.search);
    const requestedId = Number(params.get('id')) || 0;
      const requestedImage = params.get('image') || '';
      const requestedName = params.get('name') || '';
    try {
      let product;
      if (requestedId) {
        const response = await fetch(`/api/products/${requestedId}/`, { cache: 'no-store' });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(result?.error || `Не вдалося завантажити товар: ${response.status}`);
        }
        product = result;
      } else {
        product = requestedImage
          ? await findDatabaseProduct(requestedImage, requestedName)
          : await findDatabaseProduct(KEY, P.title);
      }

      if (!product) {
        if (!requestedId && !requestedImage && !requestedName) return;
        const grid = document.querySelector('.pgrid');
        if (grid) grid.hidden = true;
        const note = document.createElement('p');
        note.className = 'pinfo__avail';
        note.textContent = 'Цей товар зараз недоступний у каталозі.';
        document.querySelector('.pcrumbs')?.after(note);
        document.documentElement.classList.remove('product-request-loading');
        return;
      }

      selectedProduct = product;
      selectedKey = Number(product.id) > 0 ? `product-${Number(product.id)}` : imageKey(product.image_url);
      selectedFavoriteKey = product.category__slug === 'smartphones' && Number(product.id) > 0
        ? `product-${Number(product.id)}`
        : imageKey(product.image_url) || `product-${Number(product.id)}`;
      const title = product.name || 'Товар';
      const price = Number(product.price) || 0;
      const oldPrice = Number(product.old_price) || 0;
      const image = product.image_url ? (/^(https?:)?\//i.test(product.image_url) ? product.image_url : `/${product.image_url}`) : '';
      const money = (value) => `${Number(value || 0).toLocaleString('uk-UA')} ₴`;
      P.title = title;
      P.code = product.article || '';

      document.title = `${title} — Drit`;
      document.querySelector('.pinfo__title')?.replaceChildren(document.createTextNode(title));
      document.querySelector('.pcrumbs__cur')?.replaceChildren(document.createTextNode(title));
      document.querySelector('.pinfo__code b')?.replaceChildren(document.createTextNode(product.article || String(product.id)));
      document.querySelectorAll('.pinfo__meta .pinfo__star, .pinfo__meta .pinfo__rev').forEach((node) => { node.hidden = true; });
      const available = document.querySelector('.pinfo__avail');
      if (available) available.textContent = Number(product.stock_quantity) > 0
        ? `Є в наявності: ${Number(product.stock_quantity)} шт.`
        : 'Немає в наявності';

      const categoryHref = product.category__slug === 'smartphones'
        ? 'phones.html'
        : `laptops.html?category=${encodeURIComponent(product.category__slug || 'laptops-computers')}`;
      const crumbs = [...document.querySelectorAll('.pcrumbs a')];
      const categoryTitle = product.category__slug === 'smartphones'
        ? 'Смартфони та телефони'
        : product.category__slug === 'computer-accessories'
          ? 'Аксесуари для ноутбуків'
          : 'Каталог товарів';
      if (crumbs[1]) { crumbs[1].textContent = categoryTitle; crumbs[1].href = categoryHref; }
      crumbs.slice(2).forEach((crumb) => { crumb.hidden = true; });
      const brandLink = document.querySelector('.pbrand');
      if (brandLink) {
        brandLink.href = categoryHref;
        const brandName = brandLink.querySelector('b');
        if (brandName) brandName.textContent = product.brand || 'Бренд';
        else brandLink.querySelector('span').innerHTML = `<b>${esc(product.brand || 'Бренд')}</b><small>Всі товари</small>`;
      }

      document.querySelectorAll('.pbuy__price').forEach((node) => { node.textContent = money(price); });
      document.querySelectorAll('.pbuy__old').forEach((node) => {
        node.textContent = oldPrice > price ? money(oldPrice) : '';
        node.hidden = oldPrice <= price;
      });
      document.querySelectorAll('.pbuy__bonus b').forEach((node) => { node.textContent = `+${Math.round(price * 0.01)} ₴`; });
      document.querySelectorAll('.pmini__code').forEach((node) => { node.textContent = `Код: ${product.article || product.id}`; });
      document.querySelectorAll('.pmini__name').forEach((node) => { node.textContent = title; });
      document.querySelectorAll('.pmini__img').forEach((node) => { if (image) node.src = image; });
      document.querySelectorAll('.psec__h span').forEach((node) => { node.textContent = title; });

      const isMacbook = ['DEMO-LAP-05', 'DEMO-LAP-11', 'DEMO-LAP-13'].includes(product.article);
      currentProductIsMacbook = isMacbook;
      const isNeo = product.article === 'DEMO-LAP-05';
      let productGallery = laptopGalleries[product.article]
        || (isNeo ? P.gallery.map(gallerySrc)
          : (Array.isArray(product.gallery) && product.gallery.length
            ? product.gallery
            : (image ? [image] : [])));
      if (product.article === 'DEMO-LAP-13' && productGallery.length > 4) {
        productGallery = [...productGallery];
        [productGallery[2], productGallery[4]] = [productGallery[4], productGallery[2]];
      }
      const topGallery = isMacbook ? productGallery.slice(0, 3) : productGallery;
      if (topGallery.length) {
        P.gallery = topGallery;
        thumbs.innerHTML = topGallery.map((galleryImage, index) => `<button type="button" class="gal__thumb${index ? '' : ' is-active'}" data-i="${index}" aria-label="Фото ${index + 1}"><img src="${esc(gallerySrc(galleryImage))}" alt="${esc(title)}" loading="lazy"></button>`).join('');
        show(0);
        stage.alt = title;
      }

      const attributes = (product.attributes || []).map((item) => ({
        name: String(item.name || '').trim(),
        value: [item.value, item.unit].filter(Boolean).join(' ').trim(),
      })).filter((item) => item.name && item.value);
      const summary = [
        ['Бренд', product.brand], ['Модель', product.model], ['Артикул', product.article],
        ...attributes.map((item) => [item.name, item.value]),
      ].filter(([, value]) => String(value || '').trim()).slice(0, 5);
      $('#shortSpecs').innerHTML = summary.slice(0, 4).map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');
      $('#pSpecsShort').innerHTML = `<div class="spec__group"><div class="spec__rows">${summary.map(([label, value]) => `<div class="spec__row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div></div>`;
      $('#pSpecs').innerHTML = `<div class="spec__group"><h3>Характеристики</h3><div class="spec__rows">${summary.concat(attributes.map(({ name, value }) => [name, value])).map(([label, value]) => `<div class="spec__row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div></div>`;

      const descriptionHeading = [...document.querySelectorAll('.phead')]
        .find((node) => node.querySelector('h2')?.textContent.trim() === 'Опис');
      const descriptionSection = $('#description');
      const hasShortDescription = Boolean(String(product.description || '').trim());
      if (descriptionHeading) {
        descriptionHeading.hidden = !hasShortDescription;
        descriptionHeading.style.display = hasShortDescription ? '' : 'none';
      }
      if (descriptionSection) {
        descriptionSection.hidden = !isMacbook;
        descriptionSection.style.display = isMacbook ? '' : 'none';
      }

      const description = document.querySelector('.pclamp');
      if (description) {
        description.replaceChildren();
        if (hasShortDescription) {
          const intro = document.createElement('p');
          intro.textContent = product.description;
          description.append(intro);

          if (attributes.length) {
            const label = document.createElement('p');
            const strong = document.createElement('b');
            strong.textContent = 'Основні характеристики:';
            label.append(strong);
            description.append(label);

            const list = document.createElement('ul');
            attributes.slice(0, 5).forEach(({ name, value }) => {
              const item = document.createElement('li');
              item.textContent = `${name}: ${value}`;
              list.append(item);
            });
            description.append(list);
          }
        }
      }

      const descriptionContent = $('#pDesc');
      const legalDescription = document.querySelector('.plegal');
      if (isMacbook && descriptionContent) {
        const descriptionImages = productGallery.slice(3);
        const galleryMarkup = descriptionImages.map((imageUrl, index) =>
          `<img src="${esc(gallerySrc(imageUrl))}" alt="${esc(`${title} — фото ${index + 4}`)}" loading="lazy" decoding="async">`
        ).join('');
        if (isNeo) descriptionContent.insertAdjacentHTML('beforeend', galleryMarkup);
        else descriptionContent.innerHTML = galleryMarkup;
      }
      if (descriptionContent) descriptionContent.hidden = !isMacbook;
      if (legalDescription) legalDescription.hidden = !isNeo;

      document.querySelector('.pcolor__h')?.setAttribute('hidden', '');
      $('#pColors')?.setAttribute('hidden', '');
      $('#reviews')?.setAttribute('hidden', '');
      document.querySelector('#ptabs a[data-tab="reviews"]')?.setAttribute('hidden', '');
      syncProductActions();
      document.documentElement.classList.remove('product-request-loading');
    } catch (error) {
      console.error('Не вдалося завантажити товар із Django:', error);
      if (requestedId) {
        const grid = document.querySelector('.pgrid');
        if (grid) grid.hidden = true;
        const note = document.createElement('p');
        note.className = 'pinfo__avail';
        note.textContent = 'Не вдалося завантажити цей товар. Оновіть сторінку або спробуйте пізніше.';
        document.querySelector('.pcrumbs')?.after(note);
      }
      document.documentElement.classList.remove('product-request-loading');
    }
  }

  spy();
  void loadProductFromDjango();
})();
