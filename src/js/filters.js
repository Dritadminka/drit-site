import brands from '@data/brands.json';
import groups from '@data/filters.json';
import { animateHeight } from './anim.js';

(function () {
  const host = document.getElementById('filterGroups');
  const scroller = document.getElementById('filtersScroll');
  const wrap = document.getElementById('filters');
  const tip = document.getElementById('filtersTip');
  if (!host || !scroller || !wrap || !tip) return;

  const fmt = (v) => String(v);
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const CHEV_UP = '<svg width="11" height="7" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m1 6.5 5-5 5 5"/></svg>';
  const CHEV_DOWN = '<svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1.5 5 5 5-5"/></svg>';
  const SEARCH = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="6.2"/><path d="m13.2 13.2 4.6 4.6"/></svg>';

  const normalizeRouteValue = (value) => String(value || '').toLocaleLowerCase('uk-UA').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const routeParams = new URLSearchParams(window.location.search);
  const routeValues = new Set(['q', 'type', 'class'].flatMap((key) => routeParams.getAll(key)).map(normalizeRouteValue));
  const row = ([n, c, on], extra, routeSelected = false) => {
    const selected = routeSelected || on;
    return `<li${extra ? ' class="is-extra" hidden' : ''}><label><input type="checkbox"${selected ? ' checked' : ''}${on && !routeSelected ? ' data-initial-checked="true"' : ''}${routeSelected ? ' data-user-changed="true"' : ''} data-count="${c}"><span class="check"></span><span class="brands__name">${esc(n)}</span><span class="brands__count">${fmt(c)}</span></label></li>`;
  };

  function group(g) {
    const items = g.items === 'brands' ? brands : g.items;
    const more = g.more || [];
    return `<section class="filter" data-group="${g.id}">
      <div class="filter__head">
        <h2 class="filter__title">${esc(g.title)}</h2>
        <button type="button" class="filter__toggle" aria-expanded="true" aria-label="Згорнути «${esc(g.title)}»">${CHEV_UP}</button>
      </div>
      <div class="filter__body">
        ${g.search ? `<label class="brand-search">${SEARCH}<input type="search" placeholder="Пошук" autocomplete="off"></label>` : ''}
        <ul class="brands">${items.map((i) => row(i, false, routeValues.has(normalizeRouteValue(i[0])))).join('')}${more.map((i) => row(i, true, routeValues.has(normalizeRouteValue(i[0])))).join('')}</ul>
        ${more.length ? `<button type="button" class="brands__more" data-n="${more.length}" aria-expanded="false"><span>Показати ще ${more.length}</span>${CHEV_DOWN}</button>` : ''}
      </div>
    </section>`;
  }

  host.innerHTML = groups.map(group).join('');

  const requestedClasses = new URLSearchParams(window.location.search).getAll('class');
  if (requestedClasses.length) {
    const wantedClasses = new Set(requestedClasses.map((value) => value.trim().toLocaleLowerCase('uk-UA')));
    const classGroup = host.querySelector('.filter[data-group="class"]');
    const checkboxes = [...(classGroup?.querySelectorAll('input[type="checkbox"]') || [])]
      .filter((input) => wantedClasses.has(input.closest('label')?.querySelector('.brands__name')?.textContent.trim().toLocaleLowerCase('uk-UA')));
    checkboxes.forEach((checkbox) => {
      checkbox.checked = true;
      checkbox.dataset.userChanged = 'true';
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

                                   
  host.addEventListener('click', (e) => {
    const t = e.target.closest('.filter__toggle');
    if (t) {
      const sec = t.closest('.filter');
      animateHeight(sec.querySelector('.filter__body'), () => {
        const collapsed = sec.classList.toggle('is-collapsed');
        t.setAttribute('aria-expanded', String(!collapsed));
      }).then(placeTip);
      placeTip();
      return;
    }
    const m = e.target.closest('.brands__more');
    if (m) {
      const sec = m.closest('.filter');
      const open = m.getAttribute('aria-expanded') !== 'true';
      animateHeight(sec.querySelector('.filter__body'), () => {
        m.setAttribute('aria-expanded', String(open));
        m.querySelector('span').textContent = open ? 'Сховати' : `Показати ще ${m.dataset.n}`;
        sec.classList.toggle('is-open', open);
        sec.querySelectorAll('.is-extra').forEach((li) => { li.hidden = !open; });
        applySearch(sec);
      }).then(placeTip);
      placeTip();
    }
  });

                     
  function applySearch(sec) {
    const input = sec.querySelector('.brand-search input');
    const q = input ? input.value.trim().toLowerCase() : '';
    const open = sec.classList.contains('is-open');
    sec.querySelectorAll('.brands li').forEach((li) => {
      const match = !q || li.textContent.toLowerCase().includes(q);
      const extra = li.classList.contains('is-extra');
      li.hidden = !match || (extra && !open && !q);
    });
    const more = sec.querySelector('.brands__more');
    if (more) more.hidden = !!q;
  }
  host.addEventListener('input', (e) => {
    if (e.target.matches('.brand-search input')) applySearch(e.target.closest('.filter'));
  });

                                         
  let anchor = null;
  function placeTip() {
    if (!anchor || !anchor.isConnected || anchor.closest('[hidden]') || anchor.closest('.is-collapsed')) { tip.hidden = true; return; }
    const w = wrap.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    const r = anchor.getBoundingClientRect();
    if (r.bottom < s.top + 4 || r.top > s.bottom - 4) { tip.hidden = true; return; }
    tip.style.top = `${r.top - w.top + r.height / 2}px`;
    tip.hidden = false;
  }
  function showTip(input) {
    anchor = input.closest('li');
    tip.textContent = `Показати ${fmt(input.dataset.count)} товарів`;
    placeTip();
  }
  host.addEventListener('change', (e) => { if (e.target.matches('input[type="checkbox"]')) showTip(e.target); });
  scroller.addEventListener('scroll', placeTip, { passive: true });
  window.addEventListener('resize', placeTip);
  document.addEventListener('click', (e) => { if (!e.target.closest('#filters')) { tip.hidden = true; } });
  tip.addEventListener('click', () => { tip.hidden = true; });

  const pre = host.querySelector('input:checked');
  if (pre) showTip(pre);
})();
