                                                                                   
                                                                                                               

const KEY = 'drit_compare';
const EVT = 'drit:compare';

                                                                                     
export const MAX_PER_CATEGORY = 3;

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(v)) return [];
    return v.filter((x) => x && typeof x.k === 'string' && typeof x.c === 'string');
  } catch {
    return [];
  }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  window.dispatchEvent(new CustomEvent(EVT));
}

export const getCompare = read;
export const isCompared = (key) => read().some((x) => x.k === key);
export const countIn = (cat) => read().filter((x) => x.c === cat).length;

                                                                      
export function addCompare(key, cat, item = null) {
  const list = read();
  if (list.some((x) => x.k === key)) return 'dup';
  if (list.filter((x) => x.c === cat).length >= MAX_PER_CATEGORY) return 'full';
  list.push(item ? { k: key, c: cat, item } : { k: key, c: cat });
  write(list);
  return 'ok';
}

export function removeCompare(key) {
  write(read().filter((x) => x.k !== key));
}

export function rekeyCompare(oldKey, newKey, cat, item = null) {
  if (!oldKey || !newKey || oldKey === newKey) return;
  const list = read();
  const index = list.findIndex((entry) => entry.k === oldKey);
  if (index < 0) return;
  if (list.some((entry) => entry.k === newKey)) {
    write(list.filter((entry) => entry.k !== oldKey));
    return;
  }
  list[index] = { ...list[index], k: newKey, c: cat || list[index].c, ...(item ? { item } : {}) };
  write(list);
}

                                                                            
export function clearCategory(cat) {
  write(read().filter((x) => x.c !== cat));
}

export function clearCompare() {
  write([]);
}

export function onCompareChange(fn) {
  const onStorage = (e) => { if (e.key === KEY || e.key === null) fn(read()); };
  const onLocal = () => fn(read());
  window.addEventListener('storage', onStorage);
  window.addEventListener(EVT, onLocal);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(EVT, onLocal);
  };
}
