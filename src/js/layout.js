                         
                             
                 

const root = document.documentElement;
const header = document.querySelector('.header');

                           
const FIT = [
  ['.app-banner', 192],
  ['.city__box', 192],                                        
];

function update() {
  const remPx = parseFloat(getComputedStyle(root).fontSize) || 10;
  const vw = root.clientWidth;
  const desktop = (root.getAttribute('data-bp') || '').includes('desk');

  if (header) {
                            
    const h = Math.max(0, header.getBoundingClientRect().bottom);
    root.style.setProperty('--hdr-h', h / remPx + 'rem');
  }

  for (const [sel, natural] of FIT) {
    const z = desktop ? Math.min(1, vw / (natural * remPx)) : 1;
    document.querySelectorAll(sel).forEach((el) => {
      if (z < 0.999) el.style.zoom = z.toFixed(4);
      else el.style.removeProperty('zoom');
    });
  }
}

let raf = 0;
const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };

update();
window.addEventListener('resize', schedule);
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('load', update);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
if (window.ResizeObserver && header) new ResizeObserver(schedule).observe(header);
                 
if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
