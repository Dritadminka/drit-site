         
                        
const TILE = 256;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class SlippyMap {
  constructor(el, opts = {}) {
    this.el = el;
    this.tileUrl = opts.tileUrl;
    this.minZoom = opts.minZoom ?? 3;
    this.maxZoom = opts.maxZoom ?? 19;
    this.z = opts.zoom ?? 13;
    this.markers = [];
    this.cache = new Map();
    this.pointers = new Map();

    el.classList.add('sm');
    el.innerHTML = '<div class="sm__tiles"></div><div class="sm__markers"></div>';
    this.tilesEl = el.querySelector('.sm__tiles');
    this.markersEl = el.querySelector('.sm__markers');

    if (opts.attribution) {
      const a = document.createElement('div');
      a.className = 'sm__attr'; a.innerHTML = opts.attribution; el.appendChild(a);
    }
    if (opts.controls !== false) {
      const c = document.createElement('div');
      c.className = 'sm__zoom';
      c.innerHTML = '<button type="button" data-z="1" aria-label="Збільшити">+</button><button type="button" data-z="-1" aria-label="Зменшити">−</button>';
      c.addEventListener('click', (e) => {
        const b = e.target.closest('[data-z]'); if (b) this.zoomBy(Number(b.dataset.z));
      });
      c.addEventListener('pointerdown', (e) => e.stopPropagation());
      c.addEventListener('dblclick', (e) => e.stopPropagation());
      el.appendChild(c);
    }

    const [lat, lng] = opts.center || [0, 0];
    const p = this.project(lat, lng, this.z);
    this.cx = p.x; this.cy = p.y;

    this.bind();
    this.ro = new ResizeObserver(() => this.render());
    this.ro.observe(el);
    this.render();
  }

                               
  project(lat, lng, z = this.z) {
    const s = TILE * 2 ** z;
    const sin = Math.sin((clamp(lat, -85.0511, 85.0511) * Math.PI) / 180);
    return { x: ((lng + 180) / 360) * s, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s };
  }
  unproject(x, y, z = this.z) {
    const s = TILE * 2 ** z;
    const n = Math.PI - (2 * Math.PI * y) / s;
    return { lat: (180 / Math.PI) * Math.atan(Math.sinh(n)), lng: (x / s) * 360 - 180 };
  }
  getCenter() { return this.unproject(this.cx, this.cy); }

                   
  setView(lat, lng, z = this.z) {
    this.z = clamp(Math.round(z), this.minZoom, this.maxZoom);
    const p = this.project(lat, lng);
    this.cx = p.x; this.cy = p.y;
    this.render();
  }
  panTo(lat, lng) {
    cancelAnimationFrame(this.anim);
    const to = this.project(lat, lng), fx = this.cx, fy = this.cy, t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / 350, 0, 1), e = 1 - (1 - k) ** 3;
      this.cx = fx + (to.x - fx) * e; this.cy = fy + (to.y - fy) * e;
      this.render();
      if (k < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  }
  zoomBy(dz, px, py) {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    px ??= w / 2; py ??= h / 2;
    const nz = clamp(this.z + dz, this.minZoom, this.maxZoom);
    if (nz === this.z) return;
    const k = 2 ** (nz - this.z);
    const wx = (this.cx + px - w / 2) * k, wy = (this.cy + py - h / 2) * k;
    this.z = nz; this.cx = wx - (px - w / 2); this.cy = wy - (py - h / 2);
    this.render();
  }
  fit(points, pad = 70) {
    if (!points.length) return;
    const w = Math.max(this.el.clientWidth - pad * 2, 50), h = Math.max(this.el.clientHeight - pad * 2, 50);
    for (let z = this.maxZoom; z >= this.minZoom; z--) {
      const ps = points.map((p) => this.project(p.lat, p.lng, z));
      const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
      if (Math.max(...xs) - Math.min(...xs) <= w && Math.max(...ys) - Math.min(...ys) <= h) {
        const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
        const c = this.unproject(mx, my, z); return this.setView(c.lat, c.lng, z);
      }
    }
  }

                    
  addMarker(lat, lng, node, onClick) {
    const wrap = document.createElement('div');
    wrap.className = 'sm__mk';
    wrap.appendChild(node);
    this.markersEl.appendChild(wrap);
    const m = { lat, lng, wrap, hidden: false };
    wrap.addEventListener('click', (e) => {
      if (this.moved) return;
      e.stopPropagation(); onClick?.(m);
    });
    wrap.addEventListener('dblclick', (e) => e.stopPropagation());
    this.markers.push(m);
    this.render();
    return m;
  }
  clearMarkers() { this.markers.forEach((m) => m.wrap.remove()); this.markers = []; }
  setMarkerVisible(m, v) { m.hidden = !v; m.wrap.style.display = v ? '' : 'none'; }

                   
  render() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    const left = this.cx - w / 2, top = this.cy - h / 2;
    const n = 2 ** this.z;
    const need = new Set();
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + w) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + h) / TILE); ty++) {
        if (ty < 0 || ty >= n) continue;
        const wx = ((tx % n) + n) % n;
        const key = `${this.z}/${tx}/${ty}`;
        need.add(key);
        let img = this.cache.get(key);
        if (!img) {
          img = new Image();
          img.className = 'sm__tile'; img.alt = ''; img.draggable = false; img.decoding = 'async';
          img.onerror = () => { img.style.visibility = 'hidden'; };
          img.src = this.tileUrl
            .replace('{s}', 'abcd'[(wx + ty) % 4]).replace('{z}', this.z).replace('{x}', wx).replace('{y}', ty)
            .replace('{r}', window.devicePixelRatio > 1 ? '@2x' : '');
          this.tilesEl.appendChild(img);
          this.cache.set(key, img);
        }
        img.style.transform = `translate(${Math.round(tx * TILE - left)}px, ${Math.round(ty * TILE - top)}px)`;
      }
    }
    for (const [key, img] of this.cache) if (!need.has(key)) { img.remove(); this.cache.delete(key); }
    for (const m of this.markers) {
      const p = this.project(m.lat, m.lng);
      m.wrap.style.transform = `translate(${p.x - left}px, ${p.y - top}px)`;
    }
  }

                             
  bind() {
    const el = this.el;
    let last = null, startDist = 0, down = null;
    const pos = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      cancelAnimationFrame(this.anim);
      this.pointers.set(e.pointerId, pos(e));
      this.moved = false; down = pos(e); last = pos(e);
      if (this.pointers.size === 2) { const [a, b] = [...this.pointers.values()]; startDist = Math.hypot(a.x - b.x, a.y - b.y); }
      el.classList.add('is-drag');
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const p = pos(e); this.pointers.set(e.pointerId, p);
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (startDist && (d / startDist > 1.5 || d / startDist < 0.67)) {
          this.zoomBy(d > startDist ? 1 : -1, (a.x + b.x) / 2, (a.y + b.y) / 2); startDist = d; this.moved = true;
        }
        return;
      }
      if (Math.hypot(p.x - down.x, p.y - down.y) > 4) this.moved = true;
      if (!this.moved) return;
      this.cx -= p.x - last.x; this.cy -= p.y - last.y; last = p;
      this.render();
    });
    const up = (e) => {
      if (!this.pointers.delete(e.pointerId)) return;
      if (this.pointers.size === 1) last = [...this.pointers.values()][0];
      if (!this.pointers.size) { el.classList.remove('is-drag'); setTimeout(() => { this.moved = false; }, 0); }
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    let wheelAt = 0;
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const now = performance.now();
      if (now - wheelAt < 220) return;
      wheelAt = now;
      const p = pos(e); this.zoomBy(e.deltaY < 0 ? 1 : -1, p.x, p.y);
    }, { passive: false });
    el.addEventListener('dblclick', (e) => { const p = pos(e); this.zoomBy(1, p.x, p.y); });
  }

  destroy() { this.ro.disconnect(); }
}
