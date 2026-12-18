                         
                           
                             
import { SlippyMap } from './slippy-map.js';

const API = '/api';

                                     
const DELIVERY = { store: 0, nova: 1, ukr: 1, meest: 1, courier: 405, courier_nova: 539 };
const isCourier = (id) => id === 'courier' || id === 'courier_nova';

const $ = (id) => document.getElementById(id);
const ICON = {
  car: '<svg width="34" height="28" viewBox="0 0 18 15" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"><path d="M3.3 5.8 4.6 2.1Q5 .8 6.2.8h5.6q1.2 0 1.6 1.3l1.3 3.7M.8 5.8h16.4M2 5.8v5.4M16 5.8v5.4M2 11.2h14M2 11.2v1.6a1.6 1.6 0 0 0 1.6 1.5h.2a1.6 1.6 0 0 0 1.6-1.5v-1.6M12.6 11.2v1.6a1.6 1.6 0 0 0 1.6 1.5h.2a1.6 1.6 0 0 0 1.6-1.5v-1.6"/></svg>',
  nova: '<svg width="42" height="42" viewBox="0 0 42 42" fill="#E30613"><path d="M21 0l8.5 8.5h-4.7v8H17.2v-8h-4.7zM21 42l-8.5-8.5h4.7v-8h7.6v8h4.7zM0 21l8.5-8.5v17zM42 21l-8.5 8.5v-17z"/></svg>',
  ukr: '<svg width="41" height="41" viewBox="0 0 41 41" fill="#FFC20E"><path d="M10.5 0H41L33.5 29C31 37 25 41 17.5 41 7.5 41 0 35 0 27c0-8 5-12.600 10.300-15.300l3.400 6.900C10 20 8.500 22.500 8.500 26c0 4 3.500 7 7 7 4 0 7-3 7-7 0-2.300-.6-4.800-1.500-7.500z"/></svg>',
  meest: '<svg width="28" height="38" viewBox="-7 0 28 38"><path fill="#E4002B" d="M0 .5h10L20 18.700 10 37.500H0l9.500-19z"/><rect x="-6" y="14" width="9" height="9.800" rx=".8" fill="#0057A8"/></svg>',
  pin: '<svg viewBox="0 0 11 14" fill="none" stroke="#fff" stroke-width="1.5"><path d="M5.500 12.500S1.200 8.600 1.200 5.400a4.300 4.300 0 0 1 8.600 0c0 3.200-4.300 7.100-4.300 7.100Z"/><circle cx="5.500" cy="5.300" r="1.500" fill="#fff" stroke="none"/></svg>',
  home: '<svg width="27" height="26" viewBox="0 0 27 26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.500 11.600 11.800 2.300a2.200 2.200 0 0 1 3.400 0L25.500 11.600V22.500a2 2 0 0 1-2 2H16.500v-6a3.500 3.500 0 0 0-7 0v6H3.500a2 2 0 0 1-2-2Z"/></svg>',
  cash: '<svg width="34" height="28" viewBox="0 0 34 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="1" y="4" width="32" height="20" rx="3"/><circle cx="17" cy="14" r="4.500"/></svg>',
  card: '<svg width="34" height="28" viewBox="0 0 34 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="1" y="4" width="32" height="20" rx="3"/><path d="M1 10h32M6 18h8"/></svg>',
};

const state = {
  mode: 'pickup',                                         
  option: 'store',                         
  place: { store: '', nova: '', ukr: '', meest: '', courier: '', courier_nova: '' },
  city: 'Івано-Франківськ',
  region: 'Івано-Франківська область',
  name: '',
  surname: '',
  phone: '',
  email: '',
  who: 'self',                                            
  me: { name: '', surname: '', phone: '', email: '' },
  other: { name: '', surname: '', phone: '', email: '' },
  payment: '',
  cart: null,
  step: 1,
};

const money = (v) => Number(v || 0).toLocaleString('uk-UA').replace(/\s/g, ' ') + '₴';
const moneySp = (v) => Number(v || 0).toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n) => {
  const a = n % 10, b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? 'товар' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'товари' : 'товарів'}`;
};
const dateIn = (days) => {
  const d = new Date(); d.setDate(d.getDate() + days);
  return d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
};
function formatPhone(p) {
  const d = String(p || '').replace(/\D/g, '');
  const m = d.match(/^380(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+38(0${m[1]})-${m[2]}-${m[3]}-${m[4]}` : String(p || '');
}

function normalizePhone(p) {
  const d = String(p || '').replace(/\D/g, '');
  if (/^0\d{9}$/.test(d)) return '+38' + d;
  if (/^380\d{9}$/.test(d)) return '+' + d;
  return String(p || '').trim();
}
const fullName = () => `${state.name} ${state.surname}`.trim();

const OPTIONS = {
  pickup: [
    { id: 'store', icon: ICON.car, title: 'Самовивіз з магазину Drit', sub: () => 'Сьогодні', moreTitle: 'Обрати магазин', morePh: 'Вкажіть адресу бажаного магазину', moreBtn: 'Обрати', pin: true },
    { id: 'nova', icon: ICON.nova, title: 'До відділення Нова пошта', sub: () => dateIn(1), moreTitle: 'Обрати відділення', morePh: 'Вкажіть номер відділення', moreBtn: 'Обрати', pin: true },
    { id: 'ukr', icon: ICON.ukr, title: 'До відділення Укрпошта', sub: () => dateIn(2), moreTitle: 'Обрати відділення', morePh: 'Вкажіть номер відділення', moreBtn: 'Обрати', pin: true },
    { id: 'meest', icon: ICON.meest, title: 'До відділення Meest Пошта', sub: () => dateIn(2), moreTitle: 'Обрати відділення', morePh: 'Вкажіть номер відділення', moreBtn: 'Обрати', pin: true },
  ],
  courier: [
    { id: 'courier', icon: ICON.home, title: 'Кур’єр Drit', sub: () => 'Сьогодні', moreTitle: 'Обрати адресу доставки', morePh: 'Вкажіть адресу бажаної точки видачі', moreBtn: 'Обрати', pin: true },
    { id: 'courier_nova', icon: ICON.nova, title: 'Кур’єр Нова пошта', sub: () => dateIn(1), moreTitle: 'Обрати адресу доставки', morePh: 'Вкажіть адресу бажаної точки видачі', moreBtn: 'Обрати', pin: true },
  ],
};
const optionById = (id) => [...OPTIONS.pickup, ...OPTIONS.courier].find((o) => o.id === id);
const priceText = (id) => (DELIVERY[id] === 0 ? 'Безкоштовно' : `${DELIVERY[id]}₴`);

                                       
function renderOptions() {
  $('optsLabel').textContent = state.mode === 'courier' ? '03. Вибір кур’єра' : '03. Місце отримання';
  $('opts').innerHTML = OPTIONS[state.mode].map((o) => {
    const active = state.option === o.id;
    const val = state.place[o.id];
    return `<div class="opt${active ? ' is-active' : ''}" data-opt="${o.id}" role="radio" aria-checked="${active}" tabindex="0">
      <div class="opt__row">
        <span class="opt__ico">${o.icon}</span>
        <div class="opt__text"><div class="opt__title">${o.title}</div><div class="opt__sub">${o.sub()}</div></div>
        <span class="opt__price${DELIVERY[o.id] === 0 ? ' is-free' : ''}">${priceText(o.id)}</span>
      </div>
      <div class="opt__more" data-more="${o.id}">
        <div class="more__view">
          <div><div class="more__title">${o.moreTitle}</div><div class="more__sub${val ? ' is-set' : ''}">${esc(val || o.morePh)}</div></div>
          <button class="link" type="button" data-pick="${o.id}">${isCourier(o.id) && val ? 'Змінити' : o.moreBtn} ${o.pin && !(isCourier(o.id) && val) ? `<i class="go go--pin">${ICON.pin}</i>` : '<i class="go"></i>'}</button>
        </div>
      </div>
    </div>`;
  }).join('');
  updateSummary();
}

$('opts').addEventListener('click', (e) => {
  const pick = e.target.closest('[data-pick]');
  const card = e.target.closest('[data-opt]');
  if (!card) return;
  if (pick) {
    return isCourier(pick.dataset.pick) ? openCourier(pick.dataset.pick) : openStores(pick.dataset.pick);
  }
  if (state.option !== card.dataset.opt) { state.option = card.dataset.opt; renderOptions(); }
});
$('opts').addEventListener('keydown', (e) => {
  const card = e.target.closest?.('[data-opt]');
  if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); card.click(); }
});

document.querySelector('.seg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mode]');
  if (!b || b.dataset.mode === state.mode) return;
  state.mode = b.dataset.mode;
  state.option = state.mode === 'courier' ? 'courier' : 'store';
  document.querySelectorAll('.seg__btn').forEach((x) => {
    const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', String(on));
  });
  renderOptions();
});

                                     
function renderContacts() {
  $('cityName').textContent = state.city;
  $('cityRegion').textContent = state.region;
  $('cityRegion').hidden = !state.region;
  $('recName').textContent = fullName() || 'Вкажіть ім’я';
  $('recPhone').textContent = state.phone ? formatPhone(state.phone) : 'Вкажіть номер телефону';
}
document.querySelector('.co__left').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-edit]');
  if (!btn) return;
  if (btn.dataset.edit === 'city') openCity(); else openEdit('recipient');
});

                 
const recModal = $('recModal'), recForm = $('recForm'), recErr = $('recErr');
const REC_FIELDS = ['phone', 'name', 'surname', 'email'];
let recWho = 'self';
let recDraft = { self: null, other: null };

function setFieldEditing(row, on) {
  const inp = row.querySelector('.rf__inp');
  inp.readOnly = !on;
  row.classList.toggle('is-editing', on);
  if (on) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
function fillRecForm() {
  const data = recDraft[recWho];
  REC_FIELDS.forEach((k) => {
    const row = recForm.querySelector(`[data-field="${k}"]`);
    const inp = row.querySelector('.rf__inp');
    inp.value = k === 'phone' ? formatPhone(data[k]) : data[k];
    row.classList.remove('is-error');
                             
    setFieldEditing(row, false);
    if (!inp.value) { inp.readOnly = false; row.classList.add('is-editing'); }
  });
  recErr.textContent = '';
}
function readRecForm() {
  const data = {};
  REC_FIELDS.forEach((k) => { data[k] = recForm.querySelector(`[name="${k}"]`).value.trim(); });
  return data;
}
function setRecTab(who) {
  recDraft[recWho] = readRecForm();
  recWho = who;
  recModal.querySelectorAll('.rec__tab').forEach((t) => {
    const on = t.dataset.who === who;
    t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on));
  });
  fillRecForm();
}
function openEdit() {
  recWho = state.who;
  recDraft = { self: { ...state.me }, other: { ...state.other } };
  recModal.querySelectorAll('.rec__tab').forEach((t) => {
    const on = t.dataset.who === recWho;
    t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on));
  });
  fillRecForm();
  recModal.hidden = false;
  recModal.querySelector('.rec__tab.is-active').focus();
}
function closeRec() { recModal.hidden = true; $('recipientBox').querySelector('[data-edit]').focus(); }
function saveRec() {
  const data = readRecForm();
  let ok = true;
  const bad = (k, msg) => {
    recForm.querySelector(`[data-field="${k}"]`).classList.add('is-error');
    if (ok) { recErr.textContent = msg; recForm.querySelector(`[name="${k}"]`).focus(); }
    ok = false;
  };
  REC_FIELDS.forEach((k) => recForm.querySelector(`[data-field="${k}"]`).classList.remove('is-error'));
  recErr.textContent = '';
  if (!data.phone || data.phone.replace(/\D/g, '').length < 10) bad('phone', 'Вкажіть коректний номер телефону.');
  if (!data.name) bad('name', 'Вкажіть ім’я.');
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) bad('email', 'Перевірте адресу електронної пошти.');
  if (!ok) return;
  data.phone = normalizePhone(data.phone);
  recDraft[recWho] = data;
  state.me = { ...recDraft.self }; state.other = { ...recDraft.other };
  state.who = recWho;
  Object.assign(state, { name: data.name, surname: data.surname, phone: data.phone, email: data.email });
  renderContacts(); closeRec();
}
recModal.querySelectorAll('.rec__tab').forEach((t) => t.addEventListener('click', () => { if (t.dataset.who !== recWho) setRecTab(t.dataset.who); }));
recForm.addEventListener('click', (e) => {
  const btn = e.target.closest('.rf__edit'); if (!btn) return;
  setFieldEditing(btn.closest('.rf'), true);
});
recForm.addEventListener('input', (e) => e.target.closest('.rf')?.classList.remove('is-error'));
recForm.addEventListener('focusout', (e) => {
  const inp = e.target; if (!inp.classList?.contains('rf__inp') || !inp.value.trim()) return;
  if (inp.name === 'phone') inp.value = formatPhone(normalizePhone(inp.value));
  if (inp.name !== 'phone' || inp.value) { inp.readOnly = true; inp.closest('.rf').classList.remove('is-editing'); }
});
recForm.addEventListener('submit', (e) => { e.preventDefault(); saveRec(); });
recForm.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveRec(); } });
$('recSave').addEventListener('click', saveRec);
recModal.addEventListener('click', (e) => { if (e.target.closest('[data-rec-close]')) closeRec(); });

                           
const dmModal = $('courierModal'), dmErr = $('dmErr'), dmNative = $('dmNative');
const dm = { for: 'courier', date: '', lift: true, info: { street: '', house: '', flat: '', floor: '' } };
const DM_FIELDS = ['street', 'house', 'flat', 'floor'];
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(0, 0, 0, 0); return d; };
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayLabel = (d) => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
const weekday = (d) => { const w = d.toLocaleDateString('uk-UA', { weekday: 'long' }); return w.charAt(0).toUpperCase() + w.slice(1); };
const DM_TILES = [1, 2, 3, 4, 5, 6];

function renderDmDates() {
  const iso = DM_TILES.map((n) => isoDate(addDays(n)));
  $('dmDates').innerHTML = DM_TILES.map((n, i) => {
    const d = addDays(n);
    return `<button type="button" class="dm__date${dm.date === iso[i] ? ' is-active' : ''}" data-date="${iso[i]}"><span class="dm__dt">${n === 1 ? 'Завтра' : dayLabel(d)}</span><span class="dm__dw">${weekday(d)}</span></button>`;
  }).join('');
  const custom = dm.date && !iso.includes(dm.date);
  const btn = $('dmOther');
  btn.classList.toggle('is-active', !!custom);
  $('dmOtherText').textContent = custom ? `${dayLabel(parseIso(dm.date))}, ${weekday(parseIso(dm.date)).toLowerCase()}` : 'Обрати іншу дату';
}
function dmSyncLift() {
  const on = $('dmLift').checked;
  dm.lift = on;
  $('dmFloorWrap').hidden = !on;
}
function openCourier(id) {
  dm.for = id;
  if (!dm.date || parseIso(dm.date) < addDays(1)) dm.date = isoDate(addDays(1));
  DM_FIELDS.forEach((k) => { const el = $('dm_' + k); el.value = dm.info[k]; el.classList.remove('is-error'); });
  $('dmLift').checked = dm.lift; dmSyncLift();
  dmNative.min = isoDate(addDays(1));
  dmErr.textContent = '';
  renderDmDates();
  dmModal.hidden = false;
  $('dm_street').focus();
}
function closeCourier() { dmModal.hidden = true; document.querySelector(`[data-opt="${dm.for}"] [data-pick]`)?.focus(); }
function saveCourier() {
  const v = {};
  DM_FIELDS.forEach((k) => { v[k] = $('dm_' + k).value.trim(); $('dm_' + k).classList.remove('is-error'); });
  const bad = (k, msg) => { $('dm_' + k).classList.add('is-error'); dmErr.textContent = msg; $('dm_' + k).focus(); };
  dmErr.textContent = '';
  if (!v.street) return bad('street', 'Вкажіть назву вулиці.');
  if (!v.house) return bad('house', 'Вкажіть номер будинку.');
  dm.info = v;
  const when = dayLabel(parseIso(dm.date));
  state.place[dm.for] = `${v.street}, ${v.house}${v.flat ? `, кв. ${v.flat}` : ''}${dm.lift && v.floor ? `, поверх ${v.floor}` : ''} (доставка ${when})`;
  state.option = dm.for;
  closeCourier(); renderOptions();
}
$('dmDates').addEventListener('click', (e) => {
  const b = e.target.closest('[data-date]'); if (!b) return;
  dm.date = b.dataset.date; renderDmDates();
});
$('dmOther').addEventListener('click', () => {
  dmNative.value = dm.date;
  try { dmNative.showPicker(); } catch { dmNative.click(); }
});
dmNative.addEventListener('change', () => {
  if (!dmNative.value || parseIso(dmNative.value) < addDays(1)) return;
  dm.date = dmNative.value; renderDmDates();
});
$('dmLift').addEventListener('change', dmSyncLift);
dmModal.addEventListener('input', (e) => { e.target.classList?.remove('is-error'); });
dmModal.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.dm__inp')) { e.preventDefault(); saveCourier(); } });
$('dmSave').addEventListener('click', saveCourier);
dmModal.addEventListener('click', (e) => { if (e.target.closest('[data-dm-close]')) closeCourier(); });

                                     
const CITIES = [
  ['Київ', 'м. Київ', 8.9], ['Дніпро', 'Дніпропетровська область', 10.2], ['Одеса', 'Одеська область', 10.2], ['Харків', 'Харківська область', 10.2],
  ['Львів', 'Львівська область', 9.3], ['Івано-Франківськ', 'Івано-Франківська область', 0], ['Миколаїв', 'Миколаївська область', 11.7], ['Кривий Ріг', 'Дніпропетровська область', 13.2],
  ['Вінниця', 'Вінницька область'], ['Житомир', 'Житомирська область'], ['Запоріжжя', 'Запорізька область'], ['Ужгород', 'Закарпатська область'],
  ['Луцьк', 'Волинська область'], ['Полтава', 'Полтавська область'], ['Рівне', 'Рівненська область'], ['Суми', 'Сумська область'],
  ['Тернопіль', 'Тернопільська область'], ['Херсон', 'Херсонська область'], ['Хмельницький', 'Хмельницька область'], ['Черкаси', 'Черкаська область'],
  ['Чернігів', 'Чернігівська область'], ['Чернівці', 'Чернівецька область'], ['Кропивницький', 'Кіровоградська область'], ['Біла Церква', 'Київська область'],
  ['Кременчук', 'Полтавська область'], ['Коломия', 'Івано-Франківська область'], ['Калуш', 'Івано-Франківська область'], ['Мукачево', 'Закарпатська область'],
  ['Дрогобич', 'Львівська область'], ['Мелітополь', 'Запорізька область'], ['Умань', 'Черкаська область'], ['Буча', 'Київська область'],
];
const cityModal = $('cityModal'), cityInp = $('cityInp'), cityRes = $('cityRes'), cityChips = $('cityChips');
let draft = { city: '', region: '' };

function renderChips() {
  cityChips.innerHTML = CITIES.slice(0, 8).map((c) => {
    const on = draft.city === c[0];
    return `<button type="button" class="city__chip${on ? ' is-active' : ''}" data-chip="${esc(c[0])}" style="${c[2] ? `width:${c[2]}rem;padding:0` : 'width:19.5rem;padding:0'}">${esc(c[0])}</button>`;
  }).join('');
}
function pickCity(name) {
  const known = CITIES.find((c) => c[0].toLowerCase() === name.toLowerCase());
  draft = known ? { city: known[0], region: known[1] } : { city: name.trim(), region: '' };
  renderChips();
}
function openCity() {
  draft = { city: state.city, region: state.region };
  cityInp.value = ''; cityRes.hidden = true;
  renderChips();
  cityModal.hidden = false;
  cityInp.focus();
}
function closeCity() { cityModal.hidden = true; $('cityBox').querySelector('[data-edit]').focus(); }
function saveCity() {
  const typed = cityInp.value.trim();
  if (typed) pickCity(typed);
  if (!draft.city) { cityInp.focus(); return; }
  state.city = draft.city; state.region = draft.region;
  renderContacts(); closeCity();
}
cityInp.addEventListener('input', () => {
  const q = cityInp.value.trim().toLowerCase();
  if (!q) { cityRes.hidden = true; return; }
  const found = CITIES.filter((c) => c[0].toLowerCase().includes(q)).slice(0, 8);
  cityRes.innerHTML = found.map((c) => `<li data-city="${esc(c[0])}">${esc(c[0])}<small>${esc(c[1])}</small></li>`).join('')
    || `<li data-city="${esc(cityInp.value.trim())}">${esc(cityInp.value.trim())}<small>Вказати свій варіант</small></li>`;
  cityRes.hidden = false;
});
cityRes.addEventListener('click', (e) => {
  const li = e.target.closest('[data-city]'); if (!li) return;
  pickCity(li.dataset.city); cityInp.value = li.dataset.city; cityRes.hidden = true;
});
$('citySearch').addEventListener('submit', (e) => { e.preventDefault(); saveCity(); });
cityChips.addEventListener('click', (e) => {
  const b = e.target.closest('[data-chip]'); if (!b) return;
  pickCity(b.dataset.chip); cityInp.value = ''; cityRes.hidden = true;
});
$('citySave').addEventListener('click', saveCity);
cityModal.addEventListener('click', (e) => { if (e.target.closest('[data-city-close]')) closeCity(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!dmModal.hidden) closeCourier(); else if (!recModal.hidden) closeRec(); else if (!cityModal.hidden) closeCity(); else if (!storeModal.hidden) closeStores();
});


                                       
                  
const MAP_CENTER = [48.9209, 24.7131];
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';                                  
const CARRIER = {
  store: { name: 'Drit', short: 'Drit', icon: 'plug' },
  nova: { name: 'Нова Пошта', icon: 'nova' },
  ukr: { name: 'Укрпошта', icon: 'ukr' },
  meest: { name: 'Meest Пошта', icon: 'meest' },
};
const POINTS = [
  { id: 's1', type: 'store', name: 'вул. Гетьмана Мазепи, 171А', hours: 'з 09:00 до 21:00', lat: 48.9218, lng: 24.7148 },
  { id: 's2', type: 'store', name: 'ТРЦ “Велес”, вул. Вовчинецька, 225А', hours: 'з 10:00 до 21:00', lat: 48.9206, lng: 24.7100 },
  { id: 's3', type: 'store', name: 'ТЦ “Каскад”, вул. Галицька, 201', hours: 'з 10:00 до 20:00', lat: 48.9249, lng: 24.7213 },
  { id: 's4', type: 'store', name: 'вул. Незалежності, 42', hours: 'з 09:00 до 20:00', lat: 48.9181, lng: 24.7058 },
  { id: 'n1', type: 'nova', name: 'Відділення №1', addr: 'вул. Незалежності, 20', hours: 'з 09:00 до 19:00', lat: 48.9223, lng: 24.7108 },
  { id: 'n2', type: 'nova', name: 'Відділення №5', addr: 'вул. Галицька, 18', hours: 'з 08:00 до 20:00', lat: 48.9239, lng: 24.7160 },
  { id: 'u1', type: 'ukr', name: 'Івано-Франківськ 1', addr: 'вул. Мазепи, 8', hours: 'з 08:00 до 19:00', lat: 48.9212, lng: 24.7125 },
  { id: 'm1', type: 'meest', name: 'Відділення №3', addr: 'вул. Січових Стрільців, 14', hours: 'з 09:00 до 20:00', lat: 48.9201, lng: 24.7089 },
];
const DEFAULT_INFO = (p) => [[`Графік роботи: **${p.hours.replace('з ', '')}**`], ['Пункт видачі працює щодня.']];
const POINT_INFO = {
  s1: [
    ['Район: **БАМ**'],
    ['Великий відкритий паркінг', 'З центрального входу, попереду буде COMFY, ліворуч від магазину – ЛеоКераміка'],
    ['Зупинка: **"Автостанція №3"**', 'Автобус: 28, 37, 38, 48, 55, 60', 'Тролейбус: 5, 8'],
    ['Опції:', 'Є місця для людей на кріслі колісному', 'Немає туалету з доступом для людей на кріслі колісному'],
  ],
};
const infoHtml = (p) => (POINT_INFO[p.id] || DEFAULT_INFO(p)).map((par) =>
  `<p>${par.map((l) => esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('<br>')}</p>`).join('');
const pointTitle = (p) => (p.addr ? `${p.name}, ${p.addr}` : p.name);
const PLUG = '<svg viewBox="0 0 14 16" fill="#75D322"><rect x="3" y="0" width="2" height="4.500" rx="1"/><rect x="9" y="0" width="2" height="4.500" rx="1"/><path d="M1 4.500h12v3a6 6 0 0 1-12 0z" transform="translate(0 1)"/><rect x="6" y="12" width="2" height="4" rx="1"/></svg>';
const PIN_DRIT = '<img class="pin" src="img/pin-drit.png" alt="" draggable="false">';
const carIcon = (type) => (type === 'store' ? PLUG : ICON[CARRIER[type].icon]);
const CAR_SM = '<svg viewBox="0 0 18 15" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.300 5.800 4.600 2.100Q5 .8 6.200.8h5.600q1.200 0 1.600 1.300l1.300 3.700M.8 5.800h16.400M2 5.800v5.400M16 5.800v5.400M2 11.200h14M2 11.200v1.600a1.600 1.600 0 0 0 1.600 1.500h.2a1.600 1.600 0 0 0 1.600-1.500v-1.600M12.600 11.200v1.600a1.600 1.600 0 0 0 1.600 1.500h.2a1.600 1.600 0 0 0 1.600-1.500v-1.600"/></svg>';

const storeModal = $('storeModal'), stList = $('stList'), stSearch = $('stSearch'), stChips = $('stChips');
let stMap = null, stFor = 'store', stActive = null, stOn = new Set(['store']);
const stMarkers = new Map();

function stFiltered() {
  const q = stSearch.value.trim().toLowerCase();
  return POINTS.filter((p) => stOn.has(p.type) && (!q || pointTitle(p).toLowerCase().includes(q)));
}
function stRenderChips() {
  stChips.innerHTML = Object.entries(CARRIER).map(([t, c]) =>
    `<button type="button" class="st__chip${stOn.has(t) ? ' is-on' : ''}" data-t="${t}" aria-pressed="${stOn.has(t)}">${carIcon(t)}${c.name}</button>`).join('');
}
function stRender() {
  const list = stFiltered(), ids = new Set(list.map((p) => p.id));
  for (const [id, m] of stMarkers) stMap.setMarkerVisible(m, ids.has(id));
  if (stActive && !ids.has(stActive)) stActive = null;
  stList.innerHTML = list.length ? list.map((p) => `<li class="st__it${stActive === p.id ? ' is-active' : ''}" data-id="${p.id}">
      <div class="st__t">${esc(pointTitle(p))}</div>
      <div class="st__time">${p.hours}</div>
      <div class="st__tag">${CAR_SM}${p.type === 'store' ? 'Самовивіз сьогодні' : `Отримання ${dateIn(p.type === 'nova' ? 1 : 2)}`}</div>
      <button class="st__go" type="button" aria-label="Докладніше про точку" tabindex="-1"></button>
    </li>`).join('') : '<li class="st__none">Нічого не знайдено</li>';
  stMarkers.forEach((m, id) => m.wrap.firstElementChild.classList.toggle('is-active', id === stActive));
}
function stSelect(id, pan = true) {
  stActive = id;
  const m = stMarkers.get(id);
  stMarkers.forEach((mm, k) => { mm.wrap.style.zIndex = k === id ? 5 : ''; });
  stRender();
  const p = POINTS.find((x) => x.id === id);
  if (pan && p) stMap.panTo(p.lat, p.lng);
  stList.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function initStoreMap() {
  stMap = new SlippyMap($('stMap'), {
    center: MAP_CENTER, zoom: 17, minZoom: 5, maxZoom: 19, tileUrl: TILE_URL,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  });
  for (const p of POINTS) {
    const el = document.createElement('div');
    if (p.type === 'store') el.innerHTML = PIN_DRIT;
    else { el.className = 'pin pin--post'; el.innerHTML = carIcon(p.type); }
    el.title = pointTitle(p);
    stMarkers.set(p.id, stMap.addMarker(p.lat, p.lng, el, () => openDetail(p.id)));
  }
}
function openStores(optionId) {
  stFor = optionId;
  stOn = new Set([optionId]);
  stSearch.value = ''; stActive = null;
  stDetailId = null; stDetail.hidden = true; stListView.hidden = false; $('stMap').classList.remove('is-detail');
  storeModal.hidden = false;
  if (!stMap) initStoreMap();
  stMap.render();
  stRenderChips(); stRender();
  const pts = stFiltered();
  if (pts.length) stMap.setView(MAP_CENTER[0], MAP_CENTER[1], 17);
  stSearch.focus();
}
function closeStores() { storeModal.hidden = true; document.querySelector(`[data-opt="${state.option}"] [data-pick]`)?.focus(); }
stChips.addEventListener('click', (e) => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  stOn.has(b.dataset.t) ? stOn.delete(b.dataset.t) : stOn.add(b.dataset.t);
  stRenderChips(); stRender();
  const pts = stFiltered(); if (pts.length) stMap.fit(pts);
});
stSearch.addEventListener('input', () => { stRender(); const pts = stFiltered(); if (pts.length && stSearch.value.trim()) stMap.fit(pts); });
stList.addEventListener('click', (e) => {
  const it = e.target.closest('[data-id]');
  if (it) openDetail(it.dataset.id);
});
stList.addEventListener('keydown', (e) => {
  const it = e.target.closest('[data-id]');
  if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDetail(it.dataset.id); }
});

              
let stDetailId = null, stSaved = null;
const stListView = $('stListView'), stDetail = $('stDetail');
function openDetail(id) {
  const p = POINTS.find((x) => x.id === id); if (!p) return;
  if (!stDetailId) { const c = stMap.getCenter(); stSaved = { lat: c.lat, lng: c.lng, z: stMap.z }; }
  stDetailId = id; stActive = id;
  $('stdAddr').textContent = `${state.city}, ${pointTitle(p)}`;
  $('stdTag').innerHTML = `${CAR_SM}Доставимо ${p.type === 'store' ? 'сьогодні' : dateIn(p.type === 'nova' ? 1 : 2)}`;
  $('stdInfo').innerHTML = infoHtml(p);
  document.querySelector('.st__scroll').scrollTop = 0;
  stListView.hidden = true; stDetail.hidden = false; $('stMap').classList.add('is-detail');
  stMarkers.forEach((m, k) => { m.wrap.style.zIndex = k === id ? 5 : ''; m.wrap.querySelector('.sm__lbl')?.remove(); });
  stRender();
  stMap.setView(p.lat, p.lng, 19);
  stMap.cx -= 113; stMap.cy += 21; stMap.render();
  if (p.type === 'store') stMarkers.get(id).wrap.insertAdjacentHTML('beforeend', '<span class="sm__lbl">Drit</span>');
  $('stBack').focus();
}
function closeDetail() {
  if (!stDetailId) return;
  stMarkers.get(stDetailId)?.wrap.querySelector('.sm__lbl')?.remove();
  stDetailId = null;
  stDetail.hidden = true; stListView.hidden = false; $('stMap').classList.remove('is-detail');
  if (stSaved) stMap.setView(stSaved.lat, stSaved.lng, stSaved.z);
  stRender();
  stList.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
}
$('stBack').addEventListener('click', closeDetail);
$('stTake').addEventListener('click', () => {
  const p = POINTS.find((x) => x.id === stDetailId); if (!p) return;
  state.option = p.type;
  state.place[p.type] = pointTitle(p);
  closeStores(); renderOptions();
});

storeModal.addEventListener('click', (e) => { if (e.target.closest('[data-st-close]')) closeStores(); });

function prefillContact() {
  try {
    const user = JSON.parse(localStorage.getItem('drit_user') || 'null');
    const [first = '', ...rest] = String(user?.name || '').trim().split(/\s+/);
    state.me = { name: first, surname: rest.join(' '), phone: user?.phone || '', email: user?.email || '' };
    Object.assign(state, { name: state.me.name, surname: state.me.surname, phone: state.me.phone, email: state.me.email });
  } catch {}
}

                         
function currentDelivery() { return DELIVERY[state.option] ?? 0; }

function updateSummary() {
  const c = state.cart;
  const count = c ? (c.total_count || c.items.length) : 0;
  const items = c ? Number(c.total_amount) || 0 : 0;
  const disc = c ? c.items.reduce((s, i) => s + Math.max(0, (Number(i.old_price) || 0) - Number(i.price)) * Number(i.quantity), 0) : 0;
  const dl = currentDelivery();
  $('sumCountLabel').textContent = `${plural(count)} на суму`;
  $('sumItems').textContent = money(items);
  $('sumDiscRow').hidden = disc <= 0;
  $('sumDisc').textContent = money(disc);
  const d = $('sumDelivery');
  d.textContent = dl === 0 ? 'Безкоштовно' : money(dl);
  d.classList.toggle('sum__free', dl === 0);
  $('sumTotal').textContent = money(items + dl);
  $('goBtn').disabled = !(c && c.items.length);
}

async function token() {
  const t = await window.getDritFirebaseIdToken?.();
  if (!t) throw new Error('Увійдіть в акаунт, щоб оформити замовлення');
  return t;
}

const itemsMsg = (t) => `<div class="oi"><p class="oi__msg">${esc(t)}</p></div>`;

async function loadCart() {
  const box = $('items');
  try {
    const response = await fetch(`${API}/cart/`, { cache: 'no-store', headers: { Authorization: `Bearer ${await token()}` } });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);
    state.cart = { ...data, items: data.items || [] };
  } catch (error) {
    box.innerHTML = itemsMsg(error.message || 'Не вдалося завантажити кошик');
    updateSummary();
    return;
  }
  const items = state.cart.items;
  const count = state.cart.total_count || items.length;
  $('itemsLabel').textContent = `04. Товари в замовленні (${count})`;
  const badge = $('cartCount');
  if (badge) { badge.textContent = count; badge.hidden = !count; }
  if (!items.length) { box.innerHTML = itemsMsg('Кошик порожній'); updateSummary(); return; }
  box.innerHTML = items.map((it) => {
    const url = String(it.image_url || '');
    const src = url.startsWith('/') || url.startsWith('http') ? url : `/${url}`;
    return `<div class="oi">
      <div class="oi__row"><img class="oi__img" src="${esc(src)}" alt="" onerror="this.style.visibility='hidden'">
      <div class="oi__name">${esc(it.name)}</div></div>
      <span class="oi__sep"></span>
      <div class="oi__price">${moneySp(Number(it.price) * Number(it.quantity))}<small>× ${Number(it.quantity)} од.</small></div>
      <a class="link" href="cart.html">Редагувати товари <i class="go"></i></a>
    </div>`;
  }).join('');
  updateSummary();
}

         
$('promoForm').addEventListener('submit', (e) => {
  e.preventDefault();
  $('promoMsg').textContent = $('promoInp').value.trim() ? 'Промокоди поки не підтримуються.' : '';
});

                 
function setStep(n) {
  state.step = n;
  $('stepDelivery').hidden = n !== 1;
  $('stepPayment').hidden = n !== 2;
  $('stepDone').hidden = n !== 3;
  document.querySelectorAll('#steps .steps__i').forEach((li) => {
    const s = Number(li.dataset.s);
    li.classList.toggle('is-active', s === n);
    li.classList.toggle('is-done', s < n);
  });
  $('coTitle').textContent = n === 1 ? 'Заповніть інформацію по доставці' : n === 2 ? 'Оберіть спосіб оплати' : 'Дякуємо за замовлення';
  $('goBtn').textContent = n === 1 ? 'Перейти до оплати' : 'Підтвердити замовлення';
  $('goBtn').hidden = n === 3;
  $('coMsg').textContent = '';
  window.scrollTo({ top: 0 });
}

const PAYMENTS = [
  { v: 'Під час отримання', t: 'Під час отримання', s: 'Оплата у відділенні або кур’єру', icon: ICON.cash },
  { v: 'Демонстраційна онлайн-оплата', t: 'Демонстраційна онлайн-оплата', s: 'Тестовий варіант, гроші не списуються', icon: ICON.card },
];
function renderPayments() {
  $('payOpts').innerHTML = PAYMENTS.map((p) => `<div class="opt${state.payment === p.v ? ' is-active' : ''}" data-pay="${esc(p.v)}" role="radio" aria-checked="${state.payment === p.v}" tabindex="0">
    <div class="opt__row"><span class="opt__ico">${p.icon}</span><div class="opt__text"><div class="opt__title">${p.t}</div><div class="opt__sub">${p.s}</div></div></div></div>`).join('');
}
$('payOpts').addEventListener('click', (e) => {
  const c = e.target.closest('[data-pay]'); if (!c) return;
  state.payment = c.dataset.pay; renderPayments();
});
$('payOpts').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.pay) { e.preventDefault(); e.target.click(); }
});

function deliveryAddress() {
  const o = optionById(state.option);
  const place = state.place[state.option];
  const city = state.city;
  if (state.option === 'store') return `${city}, магазин Drit: ${place}`;
  if (isCourier(state.option)) return `${city}, ${o.title}: ${place}`;
  return `${city}, ${o.title.replace('До відділення ', '')}: ${place}`;
}
const METHOD = { store: 'Самовивіз', nova: 'Відділення', ukr: 'Відділення', meest: 'Відділення', courier: 'Кур’єр', courier_nova: 'Кур’єр' };

function validateDelivery() {
  if (!state.name || !state.phone) { openEdit('recipient'); return false; }
  if (!state.city) { openCity(); return false; }
  if (!state.place[state.option]) {
    const card = document.querySelector(`[data-opt="${state.option}"]`);
    card.querySelector('[data-pick]').click();
    return false;
  }
  return true;
}

async function submitOrder() {
  const msg = $('coMsg'); msg.textContent = '';
  if (!state.payment) { msg.textContent = 'Оберіть спосіб оплати.'; return; }
  const btn = $('goBtn'); btn.disabled = true;
  try {
    const payload = {
      recipient_name: fullName(),
      recipient_phone: state.phone,
      delivery_method: METHOD[state.option],
      delivery_address: deliveryAddress(),
      payment_method: state.payment,
      customer_note: '',
    };
    const response = await fetch(`${API}/orders/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await token()}` },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || `Помилка Django API: ${response.status}`);
    $('orderNumber').textContent = data.order_number || String(data.order_id);
    try { localStorage.setItem('drit_cart', '0'); } catch {}
    const badge = $('cartCount'); if (badge) { badge.textContent = '0'; badge.hidden = true; }
    setStep(3);
  } catch (error) {
    msg.textContent = error.message || 'Не вдалося оформити замовлення. Спробуйте ще раз.';
  } finally { btn.disabled = false; }
}

$('goBtn').addEventListener('click', () => {
  if (state.step === 1) { if (validateDelivery()) setStep(2); }
  else if (state.step === 2) submitOrder();
});
$('coBack').addEventListener('click', (e) => {
  if (state.step === 2) { e.preventDefault(); setStep(1); }
});

prefillContact();
renderContacts();
renderOptions();
renderPayments();
loadCart();
