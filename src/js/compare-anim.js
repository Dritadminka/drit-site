                                     
         
                             
                                     
                 
                                       
              

const DIR = 'img/drit-man/drit-man';

const TRANSFORM_FRAME_MS = 150;                              
const TRANSFORM_FRAMES = 4;
const EAT_FRAME_MS = 120;                                              
const ORB_PULSE_MS = 350;                                 
const ORB_GAP_BASE = 5;                    
const ORB_POP_STAGGER_MS = 25;                                     
const ORB_POP_MS = 150;                                   
const SLIDE_MS = 450;                                              
const HOLD_AFTER_TRANSFORM_MS = 250;
const HOLD_AFTER_EXIT_MS = 500;
const GHOST_FRAME_MS = 350;                                    
const GHOST_POP_MS = 150;                                              
const GHOST_BLINK_STEP_MS = 90;                                
const GHOST_BLINK_MS = 720;                
const COLLAPSE_MS = 500;                                                 
const STORAGE_KEY = 'drit_cmp_anim_off';

              
const SCALE = 0.75;
const SPRITE = 12 * SCALE;                 
const ORB_SIZE = 3 * SCALE;                                    
const MOUTH = 3 * SCALE;                                    
const ORB_GAP = ORB_GAP_BASE * SCALE;
const SPEED = 40 * SCALE;                          
const GHOST_SCALE = 0.6;                              
const GHOST_SIZE = SPRITE * 1272 / 1280 * GHOST_SCALE;                         
const GHOST_HALF = GHOST_SIZE * 0.29;                                        
const PAC_NOSE = SPRITE * 0.27;                                   
const GHOST_MARGIN = 1.5;                        
const GHOST_SPEED = 45 * SCALE;                                          
const PLUG_REACH = 880 / 1280;                                 

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не вдалося завантажити ' + src));
    img.src = src;
  });
}

async function loadFrames(name, count) {
  return Promise.all(Array.from({ length: count }, (_, i) => loadImage(`${DIR}/${name}/pixil-frame-${i}.png`)));
}

async function init() {
  const slot = document.getElementById('cmpAnim');
  const stage = document.getElementById('cmpAnimStage');
  if (!slot || !stage) return;
  const toggle = document.getElementById('cmpAnimToggle');
  let startOff = false;                          
  try { startOff = !!sessionStorage.getItem(STORAGE_KEY); } catch {}
  if (startOff) slot.classList.add('is-collapsed', 'is-gone');

  let transform, eating, orbsImg, ghostImg;
  try {
    [transform, eating, orbsImg] = await Promise.all([
      loadFrames('transformation', TRANSFORM_FRAMES),
      loadFrames('eating-anim', 2),
      loadFrames('orbs', 2),
    ]);
    ghostImg = await loadFrames('ghost', 2).catch(() => null);          
  } catch (err) {
    console.warn(err.message);                    
    if (toggle) toggle.hidden = true;                            
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  slot.classList.add('is-ready');

  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let remPx = 10, cssW = 0, cssH = 0, dpr = 1;
  let gone = startOff;                                       
  let ghost = null;                       
  function resize() {
    if (gone) return;
    remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
    dpr = window.devicePixelRatio || 1;
    cssW = stage.clientWidth;
    cssH = stage.clientHeight;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    layoutOrbs();
  }

  const widthRem = () => cssW / remPx;
  const midY = () => cssH / 2;

                   
  function drawSprite(img, xRem, size, scale = 1) {
    const s = size * remPx * scale * dpr;
    ctx.drawImage(img, xRem * remPx * dpr - s / 2, midY() * dpr - s / 2, s, s);
  }

                                       
  const START_X = SPRITE / 2;                    
  let orbs = [];
  function layoutOrbs() {
    const pitch = ORB_SIZE + ORB_GAP;
    const first = START_X + MOUTH + ORB_GAP + ORB_SIZE / 2;
    orbs = [];
    for (let x = first; x < widthRem() + ORB_SIZE; x += pitch) orbs.push({ x, eaten: false });
  }

  ctx.imageSmoothingEnabled = false;
  window.addEventListener('resize', () => { resize(); ctx.imageSmoothingEnabled = false; });
  resize();

  function clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); }

                         
  function endIndex() {
    for (let i = orbs.length - 1; i >= 0; i--) if (orbs[i].x + GHOST_HALF <= widthRem() - GHOST_MARGIN) return i;
    return 0;
  }
  const ghostIndex = () => (ghost ? ghost.gi : Infinity);
  const ghostX = () => ghost.x;
  function drawGhost(now) {
    if (!ghost || !ghostImg) return;
    if (ghost.hitStart && Math.floor(Math.max(0, now - ghost.hitStart) / GHOST_BLINK_STEP_MS) % 2 === 1) return;                                        
    const age = Math.max(0, now - ghost.t0);                        
    drawSprite(ghostImg[Math.floor(age / GHOST_FRAME_MS) % 2], ghostX(), GHOST_SIZE, Math.min(1, age / GHOST_POP_MS));
  }

  function collapse() {
    if (gone) return;
    gone = true;
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch {}
    slot.classList.add('is-collapsed');
    const done = () => slot.classList.add('is-gone');
    slot.addEventListener('transitionend', (e) => { if (e.target === slot) done(); }, { once: true });
    setTimeout(done, COLLAPSE_MS + 100);                            
  }

  slot.addEventListener('click', () => {
    if (gone || ghost) return;
    if (reduceMotion) { collapse(); return; }
    if (!ghostImg) return;
    const gi = endIndex();
    const x = orbs[gi] ? orbs[gi].x : widthRem() - GHOST_HALF - GHOST_MARGIN;
    ghost = { t0: performance.now(), hitStart: 0, wait: false, gi, x };
                  
    ghost.wait = phase === 'run' && pacX + PAC_NOSE >= x - GHOST_HALF;
  });

  function drawOrbs(t, popT) {
    const img = orbsImg[Math.floor(t / ORB_PULSE_MS) % 2];
    const gi = ghostIndex();
    orbs.forEach((o, i) => {
      if (o.eaten || i >= gi) return;
      const k = popT === Infinity ? 1 : Math.min(1, Math.max(0, (popT - i * ORB_POP_STAGGER_MS) / ORB_POP_MS));
      if (k > 0) drawSprite(img, o.x, SPRITE, k);
    });
  }

                    
  const T_TRANSFORM = TRANSFORM_FRAMES * TRANSFORM_FRAME_MS + HOLD_AFTER_TRANSFORM_MS;
  let phase = 'slidein', phaseStart = performance.now(), pacX = START_X, last = phaseStart;

                           
  function paintStatic() {
    clear();
    drawOrbs(0, Infinity);
    drawSprite(eating[1], START_X, SPRITE);
  }

                     
  function restart() {
    ghost = null;
    pacX = START_X;
    layoutOrbs();
    if (reduceMotion) { paintStatic(); return; }
    const now = performance.now();
    phase = 'slidein'; phaseStart = now; last = now;
    requestAnimationFrame(frame);
  }

                    
  let expanding = false;
  function expand() {
    if (!gone || expanding) return;
    expanding = true;
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    document.documentElement.classList.remove('no-cmp-anim');
    slot.classList.remove('is-gone');
    void slot.offsetHeight;                           
    slot.classList.remove('is-collapsed');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true; expanding = false; gone = false;
      resize();            
      restart();
    };
    if (reduceMotion) { finish(); return; }
    slot.addEventListener('transitionend', (e) => { if (e.target === slot) finish(); }, { once: true });
    setTimeout(finish, COLLAPSE_MS + 100);
  }
  if (toggle) toggle.addEventListener('click', expand);

  function setPhase(p, now) { phase = p; phaseStart = now; }

  function frame(now) {
    if (gone) return;
    const dt = Math.max(0, Math.min(64, now - last)) / 1000;                   
    last = now;
    const el = Math.max(0, now - phaseStart);                              
    clear();

                              
    if (ghost && !ghost.wait && !ghost.hitStart && (phase === 'appear' || phase === 'run')) ghost.x -= GHOST_SPEED * dt;

    if (phase === 'slidein') {
                                             
      const k = Math.min(1, el / SLIDE_MS), e = 1 - Math.pow(1 - k, 3);
      const from = START_X - SPRITE * PLUG_REACH;
      drawSprite(transform[0], from + (START_X - from) * e, SPRITE);
      if (k >= 1) setPhase('transform', now);
    } else if (phase === 'transform') {
      const i = Math.min(TRANSFORM_FRAMES - 1, Math.floor(el / TRANSFORM_FRAME_MS));
      drawSprite(transform[i], START_X, SPRITE);
      if (el >= T_TRANSFORM) { layoutOrbs(); if (ghost) ghost.wait = false; setPhase('appear', now); }
    } else if (phase === 'appear') {
      drawOrbs(el, el);
      drawSprite(transform[TRANSFORM_FRAMES - 1], START_X, SPRITE);
      if (el >= orbs.length * ORB_POP_STAGGER_MS + ORB_POP_MS) { pacX = START_X; if (ghost) ghost.wait = false; setPhase('run', now); }
    } else if (phase === 'run') {
      pacX += SPEED * dt;
      const gi = ghostIndex();
      orbs.forEach((o, i) => { if (i < gi && !o.eaten && pacX + MOUTH >= o.x) o.eaten = true; });
      drawOrbs(el, Infinity);
      drawSprite(eating[Math.floor(el / EAT_FRAME_MS) % 2], pacX, SPRITE);
      if (ghost && !ghost.wait && pacX + PAC_NOSE >= ghostX() - GHOST_HALF) { ghost.hitStart = now; setPhase('ghosthit', now); }
      else if (pacX - SPRITE / 2 > widthRem()) setPhase('gap', now);
    } else if (phase === 'ghosthit') {                        
      drawOrbs(el, Infinity);
      drawSprite(eating[Math.floor(el / EAT_FRAME_MS) % 2], pacX, SPRITE);
      if (now - ghost.hitStart >= GHOST_BLINK_MS) { ghost = null; collapse(); return; }
    } else {                                      
      if (el >= HOLD_AFTER_EXIT_MS) { pacX = START_X; setPhase('slidein', now); }
    }
    drawGhost(now);
    requestAnimationFrame(frame);
  }
  if (!gone) { if (reduceMotion) paintStatic(); else requestAnimationFrame(frame); }
}

init();
