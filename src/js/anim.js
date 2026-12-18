                  
const DURATION = 300;
const EASING = 'cubic-bezier(.4, 0, .2, 1)';

export function animateHeight(el, mutate, duration = DURATION) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !el.animate) { mutate(); return Promise.resolve(); }

                               
                     
  const prevOverflow = el._heightAnim ? el._prevOverflow : el.style.overflow;
  el._prevOverflow = prevOverflow;
  el.style.overflow = 'hidden';

  const start = el.getBoundingClientRect().height;                                      
  if (el._heightAnim) el._heightAnim.cancel();

  mutate();

  el.style.maxHeight = '';                    
  const end = el.getBoundingClientRect().height;
  if (Math.abs(start - end) < 1) {
    el.style.overflow = prevOverflow;
    return Promise.resolve();
  }
  el.style.maxHeight = 'none';                              

  const anim = el.animate(
    [{ height: `${start}px` }, { height: `${end}px` }],
    { duration, easing: EASING }
  );
  el._heightAnim = anim;

  const done = () => {
    if (el._heightAnim === anim) {
      el._heightAnim = null;
      el.style.overflow = prevOverflow;
      el.style.maxHeight = '';
    }
  };
  anim.addEventListener('finish', done);
  anim.addEventListener('cancel', done);
  return anim.finished.then(() => {}, () => {});
}
