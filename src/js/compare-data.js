                                                                                                           
                                                                                                       

import products from '@data/products.json';
import specs from '@data/specs.json';
import cmpSpecs from '@data/compare-specs.json';
import phones from '@data/phones.json';
import kitchen from '@data/kitchen.json';
import household from '@data/household.json';
import tv from '@data/tv.json';
import audio from '@data/audio.json';
import gadgets from '@data/gadgets.json';
import gaming from '@data/gaming.json';
import energy from '@data/energy.json';
import beauty from '@data/beauty.json';
import dishes from '@data/dishes.json';
import chem from '@data/chem.json';
import { getCompare } from './compare-store.js';

export const EMPTY = '—';

                                                                                
const MAIN = 'Основні характеристики';

const PLATFORMS = [
  { list: phones, page: 'phones.html', dir: '', rows: (p) => [
    ['Клас', (p.cls || [])[0]], ['Бренд', p.brand], ['Діагональ екрану', (p.specs || [])[0]],
    ['Об\'єм ОЗП', (p.specs || [])[1]], ['Вбудована пам\'ять', (p.specs || [])[2]],
    ['Операційна система', (p.specs || [])[3]], ['Колір', p.color]] },
  { list: kitchen, page: 'kitchen.html', dir: 'kitchen', rows: (p) => [
    ['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Потужність', p.power ? `${p.power} Вт` : ''], ['Колір', p.color], ['Опис', p.desc]] },
  { list: household, page: 'household.html', dir: 'household', rows: (p) => [
    ['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Потужність', p.power ? `${p.power} Вт` : ''], ['Колір', p.color], ['Опис', p.desc]] },
  { list: tv, page: 'tv.html', dir: 'tv', rows: (p) => [
    ['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Діагональ екрану', p.diag], ['Роздільна здатність екрану', p.res], ['Колір', p.color], ['Опис', p.desc]] },
  { list: audio, page: 'audio.html', dir: 'audio', rows: featRows },
  { list: gadgets, page: 'gadgets.html', dir: 'gadgets', rows: featRows },
  { list: gaming, page: 'gaming.html', dir: 'gaming', rows: featRows },
  { list: energy, page: 'energy.html', dir: 'energy', rows: featRows },
  { list: beauty, page: 'beauty.html', dir: 'beauty', rows: featRows },
  { list: dishes, page: 'dishes.html', dir: 'dishes', rows: featRows },
  { list: chem, page: 'chem.html', dir: 'chem', rows: (p) => [
    ['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Особливість', (p.feat || [])[0]], ['Аромат', p.color], ['Опис', p.desc]] }
];

function featRows(p) {
  return [['Тип', (p.cls || [])[0]], ['Бренд', p.brand], ['Особливість', (p.feat || [])[0]], ['Колір', p.color], ['Опис', p.desc]];
}

const LAPTOPS = 'Ноутбуки';
const byKey = new Map();

                       
const brandOfLaptop = (name) => {
  const w = String(name).replace(/^Ноутбук\s+(ігровий\s+)?/i, '').split(/\s+/)[0] || '';
  return w.length > 3 && w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w;
};

products.forEach((p) => {
  const extra = cmpSpecs.items[p.img];
  const values = { ...(extra ? extra.values : null) };
  if (!extra) {
                                                                                     
    const s = p.specs || specs.defaults;
    values['Діагональ екрану'] = s[0];
    values['Модель центрального процесора'] = s[1];
    values['Об\'єм ОЗП'] = s[2];
    values['Об\'єм накопичувача'] = s[3];
    values['Модель графічного процесора'] = s[4];
    values['Бренд'] = brandOfLaptop(p.n);
    values['Стан'] = 'Новий';
  }
  byKey.set(p.img, {
    key: p.img, cat: LAPTOPS, page: 'laptops.html',
    name: (extra && extra.full) || p.n,
    img: `img/laptops/${p.img}.png`,
    old: p.old, price: p.price, bonus: p.bonus, rating: p.rating, dots: p.dots,
    values
  });
});

                            
PLATFORMS.forEach(({ list, page, dir, rows }) => {
  list.forEach((p) => {
    const isPhone = p.id.startsWith('phone-');
    const values = {};
    rows(p).forEach(([label, v]) => { if (v) values[label] = String(v); });
    byKey.set(p.id, {
      key: p.id,
      cat: isPhone ? 'Смартфони' : (p.cls || ['Інше'])[0],
      page,
      name: p.n,
      img: dir ? `img/${dir}/${p.id}.png` : '',
      old: p.old, price: p.price, bonus: p.bonus, rating: p.rating,
      values,
      generic: true
    });
  });
});

export const getItem = (key) => {
  const saved = getCompare().find((entry) => entry.k === key && entry.item);
  return saved?.item || byKey.get(key) || null;
};
export const categoryOf = (key) => (getItem(key) || {}).cat || null;

                                                            
export function buildTable(items) {
  let groups;
  if (items.length && !items[0].generic) {
    groups = cmpSpecs.groups.map((g) => ({ title: g.title, labels: g.rows }));
  } else {
    const seen = [];
    items.forEach((it) => Object.keys(it.values).forEach((l) => { if (!seen.includes(l)) seen.push(l); }));
    groups = [{ title: MAIN, labels: seen }];
  }
  return groups.map((g) => ({
    title: g.title,
    rows: g.labels.map((label) => {
      const cells = items.map((it) => it.values[label] || EMPTY);
      return { label, cells, same: cells.every((c) => c === cells[0]) };
    })
  }));
}
