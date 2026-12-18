              
import MENU from '@data/menu.json';

const mq = window.matchMedia('(max-width: 700px)');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

                  
function initMega() {
  const cats = document.getElementById('megaCats');
  if (!cats) return;
  const lis = cats.querySelectorAll('.mega__cat');
  lis.forEach((li, i) => {
    const c = MENU[i];
    const link = li.querySelector('.mega__cat-link');
    if (!c || !link) return;
    let html = `<a class="mega__sub-all" href="${esc(c.href || '#')}">Дивитися все в «${esc(c.title)}»</a>`;
    (c.columns || []).forEach((col) => col.forEach((g) => {
      html += `<div class="mega__sub-group"><a class="mega__sub-h" href="${esc(g.href || '#')}">${esc(g.title)}</a>`;
      if (g.items && g.items.length) {
        html += '<ul>' + g.items.map((it) => `<li><a href="${esc(it.href || '#')}">${esc(it.t)}</a></li>`).join('') + '</ul>';
      }
      html += '</div>';
    }));
    const sub = document.createElement('div');
    sub.className = 'mega__sub';
    sub.innerHTML = html;
    li.appendChild(sub);

    link.addEventListener('click', (e) => {
      if (!mq.matches) return;
      e.preventDefault();
      const open = !li.classList.contains('is-expanded');
      lis.forEach((x) => x.classList.remove('is-expanded'));
      li.classList.toggle('is-expanded', open);
      if (open) setTimeout(() => li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
    });
  });
}

                       
function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

function initFilters() {
  const filters = document.getElementById('filters');
  const sort = document.querySelector('.sort');
  const list = document.getElementById('products');
  if (!filters || !sort) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'm-filter-btn';
  btn.setAttribute('aria-controls', 'filters');
  btn.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1.5 4h13M4 8h8M6.5 12h3"/></svg>Фільтри';
  sort.insertBefore(btn, sort.firstChild);

  const bar = document.createElement('div');
  bar.className = 'm-filters__bar';
  bar.innerHTML = '<span>Фільтри</span><button type="button" class="m-filters__close" aria-label="Закрити фільтри"><svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l14 14M18 4 4 18"/></svg></button>';
  filters.insertBefore(bar, filters.firstChild);

  const foot = document.createElement('div');
  foot.className = 'm-filters__foot';
  foot.innerHTML = '<button type="button" class="m-filters__apply">Показати товари</button>';
  filters.appendChild(foot);
  const apply = foot.querySelector('.m-filters__apply');

  const countShown = () => {
    if (!list) return 0;
    return [...list.querySelectorAll('.product')].filter((li) => !li.hidden && li.style.display !== 'none').length;
  };
  const updateLabel = () => {
    const n = countShown();
    apply.textContent = n ? `Показати ${n} ${plural(n, 'товар', 'товари', 'товарів')}` : 'Товарів не знайдено';
  };

  const setOpen = (open) => {
    document.body.classList.toggle('m-filters-open', open);
    filters.setAttribute('aria-hidden', String(!open));
    if (open) updateLabel();
  };
  filters.setAttribute('aria-hidden', 'true');

  btn.addEventListener('click', () => setOpen(true));
  bar.querySelector('.m-filters__close').addEventListener('click', () => setOpen(false));
  apply.addEventListener('click', () => { setOpen(false); window.scrollTo({ top: 0 }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  mq.addEventListener('change', (e) => { if (!e.matches) setOpen(false); });

  if (list) {
    new MutationObserver(() => { if (document.body.classList.contains('m-filters-open')) updateLabel(); })
      .observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style'] });
  }
}

initMega();
initFilters();
