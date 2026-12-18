                 
              
                          

const DIR = 'img/drit-snake';

const UNIT = 1;                                 
const CELL = 1.3;                                     
const SPEED = 7.5;                
const STEP_MS = (CELL / SPEED) * 1000;                           
const PAD = 0.9;                                              
const START_LEN = 2;                                            
const MAX_LEN = 5;                               
const APPLE_MIN_REM = 25;                                
const APPLE_MAX_REM = 150;
const APPLE_DELAY_MS = 800;               
const SNAKE_ALPHA = 0.75;                                

                             
const SPRITE_UNITS = 1080 / 450;
                         
const HEAD_BULB = 495, BODY_ART = 450;
const BODY_SCALE = (0.8 * HEAD_BULB) / BODY_ART;                              

const load = (name) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('snake: не вдалося завантажити ' + name));
  img.src = `${DIR}/${name}.png`;
});

async function init() {
  const header = document.querySelector('.header');
  if (!header) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let body, head, apple;
  try {
    [body, head, apple] = await Promise.all([load('pixil-frame-0'), load('pixil-frame-1'), load('pixil-frame-2')]);
  } catch (err) {
    console.warn(err.message);
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'header-snake';
  canvas.setAttribute('aria-hidden', 'true');
  header.insertBefore(canvas, header.firstChild);
  const ctx = canvas.getContext('2d');

  let cell = 13, unit = 10, offX = 0, offY = 0, appleMin = 25, appleMax = 150;
  let ring = [];                                   
  let snake = [];                                        
  let appleIdx = null;
  let appleTimer = 0;                                            

  function layout() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
    const dpr = window.devicePixelRatio || 1;
    const W = Math.round(header.clientWidth * dpr), H = Math.round(header.clientHeight * dpr);
    canvas.width = W; canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    cell = Math.max(2, Math.round(CELL * rem * dpr));
    unit = UNIT * rem * dpr;
    appleMin = Math.max(3, Math.round(APPLE_MIN_REM / CELL));
    appleMax = Math.max(appleMin + 1, Math.round(APPLE_MAX_REM / CELL));
    const pad = Math.round(PAD * rem * dpr);
    const cols = Math.max(3, Math.floor((W - 2 * pad) / cell));
    const rows = Math.max(3, Math.floor((H - 2 * pad) / cell));
    offX = (W - cols * cell) / 2;
    offY = (H - rows * cell) / 2;

    const prevFrac = ring.length && snake.length ? snake[0] / ring.length : 0;
    ring = [];
    for (let c = 0; c < cols; c++) ring.push([c, 0]);                                            
    for (let r = 1; r < rows; r++) ring.push([cols - 1, r]);                               
    for (let c = cols - 2; c >= 0; c--) ring.push([c, rows - 1]);                    
    for (let r = rows - 2; r >= 1; r--) ring.push([0, r]);                                       

                              
    const len = snake.length || START_LEN;
    const headIdx = snake.length ? Math.floor(prevFrac * ring.length) : len - 1;
    snake = Array.from({ length: len }, (_, i) => (headIdx - i + ring.length) % ring.length);
    appleIdx = null;
    appleTimer = APPLE_DELAY_MS;
    draw();
  }

  const mod = (i) => (i + ring.length) % ring.length;

  function spawnApple() {
    const hi = Math.min(appleMax, ring.length - snake.length - 2);
    const lo = Math.min(appleMin, hi);
    appleIdx = mod(snake[0] + lo + Math.floor(Math.random() * (hi - lo + 1)));
  }

  function step() {
    const next = mod(snake[0] + 1);
    snake.unshift(next);
    if (next === appleIdx) {
      appleIdx = null;
      appleTimer = APPLE_DELAY_MS;
      if (snake.length > MAX_LEN) snake.pop();                         
    } else {
      snake.pop();
    }
  }

  function sprite(img, idx, angle = 0, k = 1) {
    const [c, r] = ring[idx];
    const s = unit * SPRITE_UNITS * k;
    const x = offX + (c + 0.5) * cell, y = offY + (r + 0.5) * cell;
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.drawImage(img, -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (appleIdx !== null) sprite(apple, appleIdx);
    ctx.globalAlpha = SNAKE_ALPHA;
    for (let i = snake.length - 1; i >= 1; i--) sprite(body, snake[i], 0, BODY_SCALE);
                     
    const [c0, r0] = ring[snake[0]], [c1, r1] = ring[mod(snake[0] + 1)];
    const angle = Math.atan2(r1 - r0, c1 - c0);
    sprite(head, snake[0], angle);
    ctx.globalAlpha = 1;
  }

  layout();
  if (window.ResizeObserver) new ResizeObserver(layout).observe(header);
  else window.addEventListener('resize', layout);

  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(250, Math.max(0, now - last));                         
    last = now;
    let moved = false;
    while (acc >= STEP_MS) {
      acc -= STEP_MS;
      if (appleIdx === null) {
        appleTimer -= STEP_MS;
        if (appleTimer <= 0) spawnApple();
      }
      step();
      moved = true;
    }
    if (moved) draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

init();
