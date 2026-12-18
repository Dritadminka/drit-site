                  
                                       
                   
(function () {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const mq = window.matchMedia('(min-width: 1001px) and (hover: hover)');

  const track = document.createElement('div');
  track.className = 'vscroll';
  track.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'vscroll__thumb';
  track.appendChild(thumb);
  document.body.appendChild(track);

  const MIN_THUMB = 40;
  let raf = 0;
  let dragging = false, dragStartY = 0, dragStartScroll = 0;
  let m = { maxScroll: 0, maxThumbTop: 0, thumbH: 0, top: 0 };

  const scroller = () => document.scrollingElement || root;

  function update() {
    raf = 0;
    const enabled = mq.matches;
    root.classList.toggle('has-vscroll', enabled);
    if (!enabled) { track.classList.remove('is-visible'); return; }

    const se = scroller();
    const scrollH = se.scrollHeight, clientH = se.clientHeight;
                           
    const locked = getComputedStyle(document.body).overflowY === 'hidden' || getComputedStyle(root).overflowY === 'hidden';
    const scrollable = scrollH - clientH > 1 && !locked;
    track.classList.toggle('is-visible', scrollable || dragging);
    if (!scrollable) return;

    const top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    const trackH = Math.max(0, clientH - top);
    const thumbH = Math.min(trackH, Math.max(MIN_THUMB, trackH * clientH / scrollH));
    const maxScroll = scrollH - clientH;
    const maxThumbTop = Math.max(0, trackH - thumbH);
    const y = maxScroll ? (se.scrollTop / maxScroll) * maxThumbTop : 0;

    track.style.top = top + 'px';
    thumb.style.height = thumbH + 'px';
    thumb.style.transform = 'translateY(' + y + 'px)';
    m = { maxScroll, maxThumbTop, thumbH, top };
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

                   
  thumb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    dragging = true;
    dragStartY = e.clientY;
    dragStartScroll = scroller().scrollTop;
    thumb.setPointerCapture(e.pointerId);
    track.classList.add('is-dragging');
    document.body.classList.add('is-vscroll-dragging');
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!dragging || !m.maxThumbTop) return;
    scroller().scrollTop = dragStartScroll + (e.clientY - dragStartY) * (m.maxScroll / m.maxThumbTop);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');
    document.body.classList.remove('is-vscroll-dragging');
    schedule();
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);

                                   
  track.addEventListener('pointerdown', (e) => {
    if (e.target !== track || !m.maxThumbTop) return;
    const y = e.clientY - m.top - m.thumbH / 2;
    scroller().scrollTop = Math.min(1, Math.max(0, y / m.maxThumbTop)) * m.maxScroll;
  });

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  mq.addEventListener('change', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
  schedule();
})();
