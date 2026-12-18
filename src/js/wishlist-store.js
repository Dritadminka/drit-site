                                                                                            
const EVT = 'drit:wishlist';
let favorites = [];
let productIds = new Map();
let favoriteProducts = [];
const catalogProducts = new Map();
let catalogPromise = null;
let loadVersion = 0;
const mutationQueues = new Map();
try { localStorage.removeItem('drit_wishlist'); } catch {}

function read() {
  return [...favorites];
}

function write(list) {
  favorites = [...new Set(list.filter((key) => typeof key === 'string' && key))];
  window.dispatchEvent(new CustomEvent(EVT, { detail: read() }));
}

function productKey(imageUrl) {
  return decodeURIComponent(String(imageUrl || '').split(/[?#]/)[0].split('/').pop().replace(/\.[^.]+$/, ''));
}

function keyForProduct(product) {
  const id = Number(product.id || product.product_id);
  const categorySlug = product.category__slug || product.category_slug;
  if (id && categorySlug === 'smartphones') return `product-${id}`;
  return productKey(product.image_url) || (Number(product.id) ? `product-${product.id}` : '');
}

function reportError(error) {
  const message = error?.message || 'Не вдалося оновити обране';
  console.error('Помилка обраного:', message);
  window.alert(message);
}

async function getToken() {
  const token = await window.getDritFirebaseIdToken?.();
  if (!token) throw new Error('Увійдіть в акаунт, щоб користуватися обраним');
  return token;
}

async function request(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);
  return data;
}

function getCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch('/api/products/')
      .then(async (response) => {
        const rows = await response.json().catch(() => []);
        if (!response.ok || !Array.isArray(rows)) throw new Error('Не вдалося завантажити каталог');
        rows.forEach((product) => {
          const key = keyForProduct(product);
          if (key && Number(product.id)) {
            productIds.set(key, Number(product.id));
            catalogProducts.set(key, product);
          }
        });
        return rows;
      })
      .catch((error) => { catalogPromise = null; throw error; });
  }
  return catalogPromise;
}

async function getProductId(key) {
  if (productIds.has(key)) return productIds.get(key);
  let rows = await getCatalog();
  let product = rows.find((item) => keyForProduct(item) === key && Number(item.id));
  if (!product) {
    catalogPromise = null;
    rows = await getCatalog();
    product = rows.find((item) => keyForProduct(item) === key && Number(item.id));
  }
  if (!product) throw new Error('Не знайшов товар у каталозі Django');
  productIds.set(key, Number(product.id));
  return Number(product.id);
}

function applyFavoriteData(items) {
  productIds = new Map();
  favoriteProducts = (items || []).map((item) => {
    const key = keyForProduct({ image_url: item.image_url, product_id: item.product_id, category_slug: item.category_slug });
    if (key && Number(item.product_id)) productIds.set(key, Number(item.product_id));
    return { ...item, key };
  }).filter((item) => item.key);
  write(favoriteProducts.map((item) => item.key));
}

async function refreshFavorites(token, version) {
  const data = await request('/api/favorites/', token);
  if (version === loadVersion) applyFavoriteData(data.items || []);
}

async function sendFavoriteChange(key, shouldBeFavorite, version = loadVersion) {
  const previous = mutationQueues.get(key) || Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    if (version !== loadVersion) return;
    const token = await getToken();
    if (version !== loadVersion) return;
    const productId = await getProductId(key);
    if (version !== loadVersion) return;
    if (shouldBeFavorite) {
      await request('/api/favorites/add/', token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId }),
      });
      const product = catalogProducts.get(key);
      if (product) {
        favoriteProducts = [
          { ...product, product_id: productId, key },
          ...favoriteProducts.filter((item) => item.key !== key),
        ];
      }
    } else {
      await request(`/api/favorites/${productId}/`, token, { method: 'DELETE' });
    }
    await refreshFavorites(token, version);
  }).catch(async (error) => {
    if (version === loadVersion && favorites.includes(key) === shouldBeFavorite) {
      write(shouldBeFavorite ? favorites.filter((item) => item !== key) : [key, ...favorites]);
    }
    reportError(error);
  });
  mutationQueues.set(key, next);
  return next;
}

export async function loadWishlistFromApi() {
  const version = ++loadVersion;
  try {
    const token = await getToken();
    if (version !== loadVersion) return read();
    await refreshFavorites(token, version);
  } catch (error) {
    if (version === loadVersion) { favoriteProducts = []; write([]); }
    if (error.message !== 'Увійдіть в акаунт, щоб користуватися обраним') console.error('Не вдалося завантажити обране:', error);
  }
  return read();
}

export const getWishlist = read;
export const getWishlistProducts = () => favoriteProducts.map((item) => ({ ...item }));
export const isFav = (key) => favorites.includes(key);

export function addFav(key, index = 0, productId = null) {
  const alreadySaved = favorites.includes(key);
  const list = favorites.filter((item) => item !== key);
  list.splice(Math.max(0, Math.min(index, list.length)), 0, key);
  if (Number(productId)) productIds.set(key, Number(productId));
  write(list);
  if (!alreadySaved) void sendFavoriteChange(key, true, loadVersion);
}

export function removeFav(key) {
  if (!favorites.includes(key)) return;
  favoriteProducts = favoriteProducts.filter((item) => item.key !== key);
  write(favorites.filter((item) => item !== key));
  void sendFavoriteChange(key, false);
}

export function toggleFav(key, productId = null) {
  if (isFav(key)) { removeFav(key); return false; }
  addFav(key, 0, productId);
  return true;
}

export function setWishlist(list) {
  const next = [...new Set(list.filter((key) => typeof key === 'string' && key))];
  const previous = new Set(favorites);
  const target = new Set(next);
  favoriteProducts = favoriteProducts.filter((item) => target.has(item.key));
  write(next);
  previous.forEach((key) => { if (!target.has(key)) void sendFavoriteChange(key, false); });
  target.forEach((key) => { if (!previous.has(key)) void sendFavoriteChange(key, true); });
}

export function clearWishlist() {
  const oldKeys = read();
  if (!oldKeys.length) return;
  const version = loadVersion;
  favoriteProducts = [];
  write([]);
  const previous = Promise.all([...mutationQueues.values()]);
  const clearRequest = previous.then(async () => {
    if (version !== loadVersion) return;
    const token = await getToken();
    await request('/api/favorites/clear/', token, { method: 'DELETE' });
  }).catch(async (error) => {
    if (version === loadVersion) await loadWishlistFromApi();
    reportError(error);
  });
  oldKeys.forEach((key) => mutationQueues.set(key, clearRequest));
}

export function onWishlistChange(fn) {
  const onLocal = (event) => fn(event.detail || read());
  window.addEventListener(EVT, onLocal);
  return () => window.removeEventListener(EVT, onLocal);
}

                                                                                                     
window.addEventListener('drit:auth-user-changed', (event) => {
  loadVersion += 1;
  productIds = new Map();
  favoriteProducts = [];
  write([]);
  if (event.detail?.uid) void loadWishlistFromApi();
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) void loadWishlistFromApi();
});

function paintBadge() {
  const badge = document.getElementById('favCount');
  if (!badge) return;
  const count = favorites.length;
  badge.textContent = count > 99 ? '99+' : String(count);
  badge.hidden = count === 0;
  const button = document.getElementById('favBtn');
  if (button) button.setAttribute('aria-label', count ? `Обране (${count})` : 'Обране');
}

paintBadge();
onWishlistChange(paintBadge);
