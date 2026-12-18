import MENU from '@data/menu.json';

(function () {
  const btn = document.getElementById('catalogBtn');
  const menu = document.getElementById('megaMenu');
  const cats = document.getElementById('megaCats');
  const panel = document.getElementById('megaPanel');
  const header = document.querySelector('.header');
                             
  if (header) {
    let hpRaf = 0;
    const updateHp = () => {
      hpRaf = 0;
      const crop = -parseFloat(getComputedStyle(header).top) || 0;                              
      const p = crop > 0 ? Math.min(1, Math.max(0, window.scrollY / crop)) : 0;
      header.style.setProperty('--hp', p.toFixed(3));
    };
    window.addEventListener('scroll', () => { if (!hpRaf) hpRaf = requestAnimationFrame(updateHp); }, { passive: true });
    window.addEventListener('resize', updateHp);
    updateHp();
  }

  if (!btn || !menu) return;

  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  const normalizeMenuText = (value) => String(value || '').trim().toLocaleLowerCase('uk-UA').replace(/\s+/g, ' ');
  const withQuery = (href, value) => {
    const [pathAndQuery, hash = ''] = String(href || '').split('#', 2);
    const [path, query = ''] = pathAndQuery.split('?', 2);
    const params = new URLSearchParams(query);
    params.set('q', value);
    return `${path}?${params.toString()}${hash ? `#${hash}` : ''}`;
  };
  const gamingLaptopsHref = 'laptops.html?category=laptops-computers&class=%D0%94%D0%BB%D1%8F+%D1%96%D0%B3%D0%BE%D1%80';

  function groupHref(cat, group) {
    const title = normalizeMenuText(group.title);
    if (title === 'ігрові ноутбуки') return gamingLaptopsHref;
    if (title === 'навушники та гарнітури') return 'audio.html?type=%D0%9D%D0%B0%D0%B2%D1%83%D1%88%D0%BD%D0%B8%D0%BA%D0%B8';
    if (title === 'ноутбуки') return 'laptops.html?category=laptops-computers';
    if (title.startsWith('смартфони ')) return withQuery('phones.html', group.title.replace(/^Смартфони\s+/i, ''));
    return group.href || cat.href || '#';
  }

  function itemHref(cat, item) {
    const title = normalizeMenuText(item.t);
    if (title === 'ігрові ноутбуки') return gamingLaptopsHref;
    if (title === 'ноутбуки для роботи та навчання') return 'laptops.html?category=laptops-computers&class=%D0%94%D0%BB%D1%8F+%D1%80%D0%BE%D0%B1%D0%BE%D1%82%D0%B8&class=%D0%94%D0%BB%D1%8F+%D0%BD%D0%B0%D0%B2%D1%87%D0%B0%D0%BD%D0%BD%D1%8F';
    if (title === 'усі ноутбуки') return 'laptops.html?category=laptops-computers';
    if (title === 'навушники') {
      return 'audio.html?type=%D0%9D%D0%B0%D0%B2%D1%83%D1%88%D0%BD%D0%B8%D0%BA%D0%B8';
    }

    let target = item.href && item.href !== '#' ? item.href : (cat.href || '#');
    if (/планшет|ipad|електронн/i.test(item.t)) target = 'laptops.html?category=tablets';
    if (target === '#') return target;
    if (normalizeMenuText(cat.title) === 'техніка для кухні' && target.endsWith('kitchen.html')) {
      const params = new URLSearchParams();
      params.set('type', item.t);
      params.set('q', item.t);
      return `${target}?${params.toString()}`;
    }
    return withQuery(target, item.t);
  }

  function renderPanel(cat) {
    panel.innerHTML = '';
    const columns = cat.columns || [[{ title: cat.title, more: true }]];
    columns.forEach((groups) => {
      const col = el('div', 'mega__col');
      groups.forEach((g) => {
        const box = el('section', 'mega__group' + (g.items ? '' : ' mega__group--head'));
        const headingHref = groupHref(cat, g);
        box.appendChild(el('h3', '', `<a href="${headingHref}">${g.title}</a>`));
        if (g.items) {
          const ul = el('ul');
          g.items.forEach((i) => ul.appendChild(el('li', '', `<a href="${itemHref(cat, i)}">${i.t}</a>`)));
          box.appendChild(ul);
        }
        if (g.more) box.appendChild(el('a', 'mega__more', 'Дивитися всі &gt;')).href = headingHref;
        col.appendChild(box);
      });
      panel.appendChild(col);
    });
  }

  function setActive(index) {
    cats.querySelectorAll('.mega__cat').forEach((li, i) => li.classList.toggle('is-active', i === index));
    renderPanel(MENU[index]);
  }

  MENU.forEach((c, i) => {
    const li = el('li', 'mega__cat');
    li.innerHTML = `<a href="${c.href || '#'}" class="mega__cat-link"><i class="fi ${c.icon}"></i>${c.title}</a><a href="${c.href || '#'}" class="mega__cat-all">Усі &gt;</a>`;
    li.style.setProperty('--i', i);
    li.addEventListener('mouseenter', () => setActive(i));
    li.addEventListener('focusin', () => setActive(i));
    cats.appendChild(li);
  });
  setActive(0);

                
  const backdrop = el('div', 'mega-backdrop');
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', () => toggle(false));

  const CLOSE_MS = 550;                   
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let closeTimer = null;

  function toggle(open) {
    clearTimeout(closeTimer);
    if (open) {
      window.scrollTo(0, 0);
      menu.style.setProperty('--mega-top', header.getBoundingClientRect().bottom + 'px');
      menu.hidden = false;
      void menu.offsetHeight;                  
      menu.classList.add('is-open');
      backdrop.classList.add('is-open');
    } else {
      menu.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      if (reduceMotion.matches) menu.hidden = true;
      else closeTimer = setTimeout(() => { menu.hidden = true; }, CLOSE_MS);
    }
    btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }

  btn.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  window.addEventListener('resize', () => {
    if (menu.classList.contains('is-open')) menu.style.setProperty('--mega-top', header.getBoundingClientRect().bottom + 'px');
  });
})();
