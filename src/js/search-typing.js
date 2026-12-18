                   
                                       
const WORDS = ['Посуд', 'Техніка', 'Ноутбуки', 'ПК', 'Телевізори', 'Смартфони', 'Планшети', 'Побутова техніка'];

const TYPE_DELAY = 130;                                     
const ERASE_DELAY = 45;                                           
const HOLD_FULL = 1300;                                 
const HOLD_EMPTY = 350;                                           

function initSearchTyping() {
  const input = document.getElementById('searchInput');
  if (!input) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) { input.placeholder = 'Пошук: ' + WORDS[0].toLowerCase(); return; }

  let wordIdx = 0, charIdx = 0, erasing = false, timer = null, active = true;

  const setText = (t) => { input.placeholder = t; };

  function tick() {
    if (!active) return;
    const word = WORDS[wordIdx];
    let delay;

    if (!erasing) {
      charIdx++;
      setText(word.slice(0, charIdx));
      if (charIdx === word.length) { erasing = true; delay = HOLD_FULL; }
      else delay = TYPE_DELAY;
    } else {
      charIdx--;
      setText(word.slice(0, charIdx));
      if (charIdx === 0) {
        erasing = false;
        wordIdx = (wordIdx + 1) % WORDS.length;
        delay = HOLD_EMPTY;
      } else delay = ERASE_DELAY;
    }
    timer = setTimeout(tick, delay);
  }

  function start() {
    if (timer) clearTimeout(timer);
    active = true;
    timer = setTimeout(tick, 300);
  }
  function stop() {
    active = false;
    clearTimeout(timer);
    setText('');
  }

                                   
  input.addEventListener('focus', stop);
  input.addEventListener('blur', () => {
    if (!input.value) { charIdx = 0; erasing = false; start(); }
  });
                     
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); }
    else if (active && document.activeElement !== input) start();
  });

  start();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSearchTyping);
else initSearchTyping();
