import points from '@data/pickup-points.json';

(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CAR = '<svg width="17" height="14" viewBox="0 0 17 14" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 11.500V4.200c0-1.200.9-2.200 2.100-2.200h7.800c1.200 0 2.100 1 2.100 2.200v7.300z"/><path d="M2.500 7.500h12M2.500 11.500v1.500M14.500 11.500v1.500"/><circle cx="5" cy="9.600" r=".5"/><circle cx="12" cy="9.600" r=".5"/></svg>';
  const BACK = '<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7H1m6-6L1 7l6 6"/></svg>';
  const CLOSE = '<svg width="25" height="25" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m1 1 23 23M24 1 1 24"/></svg>';

  const root = document.createElement('div');
  root.className = 'pm';
  root.hidden = true;
  root.innerHTML = `
    <div class="pm__overlay" data-pm-close></div>
    <section class="pm__panel" role="dialog" aria-modal="true" aria-labelledby="pmTitle" tabindex="-1">
      <h2 class="pm__title" id="pmTitle">Магазини та точки Drit</h2>
      <button class="pm__close" type="button" data-pm-close aria-label="Закрити">${CLOSE}</button>
      <div class="pm__map" id="pmMap"></div>
      <div class="pm__side" id="pmSide"></div>
    </section>`;
  document.body.appendChild(root);

  const panel = root.querySelector('.pm__panel');
  const side = root.querySelector('#pmSide');
  const mapBox = root.querySelector('#pmMap');
  let current = null;
  let lastFocus = null;

  function map(p) {
    mapBox.innerHTML = `<img class="pm__map-img" src="img/map/${p ? p.id : 'all'}.png" alt="Карта: ${p ? esc(p.address) : 'пункти Drit'}" width="860" height="515">`;
  }
  root.addEventListener('error', (e) => {
    if (!e.target.matches || !e.target.matches('.pm__map-img')) return;
    const ph = document.createElement('div');
    ph.className = 'pm__map-ph';
    ph.innerHTML = `<span>КАРТА (фото або Google Maps)<br>${esc(e.target.getAttribute('src'))}</span>`;
    e.target.replaceWith(ph);
  }, true);

  function detail(p) {
    current = p;
    map(p);
    side.innerHTML = `
      <button class="pm__back" type="button" data-pm-list>${BACK}<span>Назад до списку</span></button>
      <div class="pm__scroll">
        <h3 class="pm__addr">${esc(p.city)}, ${esc(p.address)}</h3>
        ${p.today ? `<p class="pm__today">${CAR}<span>Доставимо сьогодні</span></p>` : ''}
        <div class="pm__info">
          <p>Район: <b>${esc(p.district)}</b></p>
          ${p.blocks.map((b) => `<p>${b.map((l, i) => (i ? '<br>' : '') + (l.includes('<b>') ? l : esc(l))).join('')}</p>`).join('')}
          <div class="pm__more">${p.extra.map((b) => `<p>${b.map((l, i) => (i ? '<br>' : '') + esc(l)).join('')}</p>`).join('')}</div>
        </div>
      </div>
      <button class="pm__pick" type="button" data-pm-pick>Заберу звідси</button>`;
  }

  function list() {
    current = null;
    map(null);
    side.innerHTML = `
      <div class="pm__scroll pm__scroll--list">
        <h3 class="pm__addr pm__addr--list">Пункти видачі</h3>
        <ul class="pm__list">${points.map((p) => `
          <li><button type="button" data-pm-open="${p.id}">
            <b>${esc(p.city)}, ${esc(p.address)}</b>
            ${p.today ? `<span class="pm__today">${CAR}<span>Доставимо сьогодні</span></span>` : ''}
          </button></li>`).join('')}
        </ul>
      </div>`;
  }

  function open(id) {
    const p = id && points.find((x) => x.id === id);
    if (p) detail(p); else list();
    lastFocus = document.activeElement;
    window.scrollTo(0, 0);
    document.body.classList.add('is-pm');
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-open'));
    panel.focus({ preventScroll: true });
  }
  function close() {
    root.classList.remove('is-open');
    document.body.classList.remove('is-pm');
    setTimeout(() => { if (!root.classList.contains('is-open')) root.hidden = true; }, 180);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-pm-close]')) return close();
    if (e.target.closest('[data-pm-list]')) return list();
    const o = e.target.closest('[data-pm-open]');
    if (o) return detail(points.find((x) => x.id === o.dataset.pmOpen));
    if (e.target.closest('[data-pm-pick]')) {
      try { localStorage.setItem('drit_pickup', current.id); } catch {}
      document.dispatchEvent(new CustomEvent('pickup:selected', { detail: current }));
      close();
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) close(); });

                          
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-pickup]');
    if (t) { e.preventDefault(); open(t.dataset.pickup || null); return; }
    const a = e.target.closest('a');
    if (a && a.closest('.header') && a.textContent.trim() === 'Магазини') { e.preventDefault(); open(null); }
  });
  window.openPickupModal = open;
})();
