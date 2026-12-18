                                                                                                                      
                                                                                                        

import { isCompared, removeCompare, addCompare, onCompareChange, MAX_PER_CATEGORY } from './compare-store.js';

const SEL = '.product[data-product-key] .card__round--cmp';

function sync() {
  document.querySelectorAll(SEL).forEach((btn) => {
    const product = btn.closest('.product');
    const key = product.dataset.compareKey || product.dataset.productKey;
    const on = isCompared(key);
    btn.classList.toggle('is-on', on);
    const label = on ? 'Прибрати з порівняння' : 'Порівняти';
    if (btn.getAttribute('aria-label') !== label) btn.setAttribute('aria-label', label);
  });
}

let toastEl = null, toastTimer = 0;
function toast(text) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'cmp-toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 3500);
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest(SEL);
  if (!btn) return;
  e.preventDefault();
  const card = btn.closest('.product');
  const key = card.dataset.compareKey || card.dataset.productKey;
  if (isCompared(key)) { removeCompare(key); return; }
                                                                                           
  const { categoryOf } = await import('./compare-data.js');
  let item = null;
  try {
    if (card.dataset.compareItem) item = JSON.parse(decodeURIComponent(card.dataset.compareItem));
  } catch {}
  const cat = item?.cat || categoryOf(key);
  if (!cat) return;
  if (addCompare(key, cat, item) === 'full') toast(`Можна порівнювати не більше ${MAX_PER_CATEGORY} товарів однієї категорії`);
});

let raf = 0;
const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); };
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
onCompareChange(sync);
sync();
