import './catalog.js';
import './snake.js';
import './wishlist-store.js';
import './compare-buttons.js';

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const cartCount = document.getElementById('cartCount');

function submitGlobalSearch(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const query = searchInput?.value.trim();
  if (!query) return;
  window.location.href = `laptops.html?q=${encodeURIComponent(query)}`;
}

searchForm?.addEventListener('submit', submitGlobalSearch, true);
searchForm?.querySelector('.search__btn')?.addEventListener('click', submitGlobalSearch, true);
searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') submitGlobalSearch(event);
}, true);

if (searchInput && document.getElementById('products')) {
  searchInput.addEventListener('input', (event) => event.stopImmediatePropagation(), true);
}

try {
  const savedCount = localStorage.getItem('drit_cart');
  if (savedCount !== null) cartCount.textContent = savedCount;
} catch {}

                       
const compareBtn = document.querySelector('.icon-btn--compare');
if (compareBtn && compareBtn.getAttribute('aria-current') !== 'page') {
  compareBtn.addEventListener('click', () => { location.href = 'compare.html'; });
}
