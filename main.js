(() => {
  // Each chapter is a room in its brand's colours. Fonts never change.
  const rooms = {
    base:       { bg: '#161615', fg: '#F2F0EC', mu: '#A6A39D', line: '#3A3A37' },
    masrawy:    { bg: '#F7F5F6', fg: '#1D1D1D', mu: '#5C5A55', line: '#DAD6D8' },
    yallakora:  { bg: '#000000', fg: '#FFFFFF', mu: '#A6A39D', line: '#2A2A2A' },
    rashapasha: { bg: '#12301F', fg: '#F3E7D7', mu: '#C9B48F', line: '#2D4A39' },
    phlog:      { bg: '#FAC717', fg: '#2B2B2B', mu: '#4F461C', line: '#D9AC0C' },
    cairoworks: { bg: '#FFFFFF', fg: '#000000', mu: '#5C5A55', line: '#DADADA' },
    gulf:       { bg: '#100E3C', fg: '#F2F0EC', mu: '#B4B2D6', line: '#2C2A66' },
    terraline:  { bg: '#F5F2EE', fg: '#624C5F', mu: '#6E6670', line: '#D9D5CF' },
    sync:       { bg: '#2A1D19', fg: '#EFE7E1', mu: '#BBA99E', line: '#4A3830' },
    more:       { bg: '#000000', fg: '#F2F0EC', mu: '#A6A39D', line: '#2A2A2A' },
    playground: { bg: '#F6AD0A', fg: '#161615', mu: '#40300C', line: '#D28E0C' }
  };
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let current = 'base';

  function paint(key) {
    const r = rooms[key] || rooms.base;
    root.style.setProperty('--bg', r.bg);
    root.style.setProperty('--fg', r.fg);
    root.style.setProperty('--mu', r.mu);
    root.style.setProperty('--line', r.line);
    if (meta) meta.setAttribute('content', r.bg);
  }

  const sections = [...document.querySelectorAll('.room')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      current = e.target.dataset.room;
      paint(current);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));

  // Index: hovering a project previews its room and a thumbnail that follows the pointer.
  const peek = document.getElementById('peek');
  if (matchMedia('(pointer:fine)').matches) { const warmThumbs = () => document.querySelectorAll('.index a').forEach((a) => { const i = new Image(); i.src = a.dataset.thumb; }); if (window.requestIdleCallback) window.requestIdleCallback(warmThumbs, { timeout: 3000 }); else setTimeout(warmThumbs, 1500); }
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll('.index a').forEach((a) => {
    const enter = () => {
      paint(a.dataset.room);
      if (fine) { peek.src = a.dataset.thumb; peek.classList.add('on'); }
    };
    const leave = () => { paint(current); peek.classList.remove('on'); };
    a.addEventListener('mouseenter', enter);
    a.addEventListener('mouseleave', leave);
    a.addEventListener('focus', () => paint(a.dataset.room));
    a.addEventListener('blur', leave);
  });
  if (fine) {
    window.addEventListener('pointermove', (e) => {
      peek.style.left = (e.clientX + 32) + 'px';
      peek.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  // Masrawy seasonal switcher
  document.querySelectorAll('[data-switcher]').forEach((box) => {
    const imgs = box.querySelectorAll('[data-sw]');
    const btns = box.querySelectorAll('[data-sw-btn]');
    btns.forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.swBtn;
      imgs.forEach((i) => { i.hidden = i.dataset.sw !== k; });
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  });

  // Rasha Pasha before/after
  document.querySelectorAll('[data-compare]').forEach((box) => {
    const frame = box.querySelector('.cmp-frame');
    const input = box.querySelector('input');
    const set = (v) => frame.style.setProperty('--split', v + '%');
    input.addEventListener('input', () => set(input.value));
    let drag = false;
    const fromPointer = (e) => {
      const r = frame.getBoundingClientRect();
      const v = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      input.value = v; set(v);
    };
    frame.addEventListener('pointerdown', (e) => { drag = true; frame.setPointerCapture(e.pointerId); fromPointer(e); });
    frame.addEventListener('pointermove', (e) => { if (drag) fromPointer(e); });
    frame.addEventListener('pointerup', () => { drag = false; });
    set(50);
  });

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('.lb-cap');
  document.querySelectorAll('figure img').forEach((img) => {
    img.addEventListener('click', () => {
      lbImg.src = img.getAttribute('src') || img.currentSrc;
      lbImg.alt = img.alt;
      const cap = img.closest('figure').querySelector('figcaption');
      lbCap.textContent = cap ? cap.textContent : '';
      lb.showModal();
    });
  });
  lb.addEventListener('click', (e) => { if (e.target !== lbCap) lb.close(); });
})();

// ---- Playful bits: light, all optional, all off for reduced motion where it matters ----
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Cairo clock in the bar
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  const tick = () => { clock.textContent = 'Cairo ' + fmt.format(new Date()); };
  tick(); setInterval(tick, 20000);

  // Bar shows chapter number, name and the room's background hex
  const no = document.getElementById('roomNo');
  const label = document.getElementById('roomLabel');
  const hex = document.getElementById('roomHex');
  const total = document.querySelectorAll('.chapter').length;
  const pad = (n) => String(n).padStart(2, '0');
  const readHex = () => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().toUpperCase();
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const s = e.target;
    no.textContent = (s.dataset.no || '00') + '/' + pad(total);
    label.textContent = s.dataset.name || '';
    requestAnimationFrame(() => { hex.textContent = readHex(); });
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.room').forEach((s) => obs.observe(s));

  // Chapter titles decode once when they first enter the screen
  if (!reduce) {
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/#%&*+=';
    const decode = (el) => {
      const final = el.textContent;
      el.setAttribute('aria-label', final);
      const start = performance.now(), dur = 700;
      const step = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const fixed = Math.floor(p * final.length);
        let out = final.slice(0, fixed);
        for (let i = fixed; i < final.length; i++) {
          out += final[i] === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(step); else el.textContent = final;
      };
      requestAnimationFrame(step);
    };
    const tio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { tio.unobserve(e.target); decode(e.target); }
    }), { threshold: 0.6 });
    document.querySelectorAll('.ch-title, .contact-title').forEach((t) => tio.observe(t));
  }

  // Grid overlay: press G or use the footer button
  const overlay = document.getElementById('gridOverlay');
  const btn = document.getElementById('gridBtn');
  const toggleGrid = () => {
    const on = overlay.classList.toggle('on');
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Hide the grid (G)' : 'Show the grid (G)';
  };
  btn.addEventListener('click', toggleGrid);
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'g' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea|select/i.test(document.activeElement.tagName)) return;
    toggleGrid();
  });

})();

// ---- Chapter tools: swatch copy, Sync line drawn by scroll, rhythm marks with the Cairo hour ----
(() => {
  document.querySelectorAll('.swatch').forEach((s) => s.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(s.dataset.hex); } catch (e) {}
    s.classList.add('copied'); setTimeout(() => s.classList.remove('copied'), 1200);
  }));

  const path = document.querySelector('.sync-line path');
  if (path) {
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const svg = path.ownerSVGElement;
    const draw = () => {
      if (reduce) { path.style.strokeDashoffset = 0; return; }
      const r = svg.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
      path.style.strokeDashoffset = len * (1 - p);
    };
    draw(); addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  }

  const rh = document.getElementById('rhythm');
  if (rh) {
    const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Africa/Cairo' }).format(new Date())) % 24;
    for (let i = 0; i < 24; i++) {
      const m = document.createElement('i');
      if (i % 6 === 0) m.className = 'six';
      if (i === hour) m.className += ' now';
      rh.appendChild(m);
    }
    document.getElementById('rhythmNow').textContent = String(hour).padStart(2, '0') + ':00';
  }

  // Images inside the new rows open in the lightbox too
})();

// ---- Playground pinboard: drag, bring forward, tidy, mess ----
(() => {
  const board = document.getElementById('board');
  if (!board || !matchMedia('(min-width: 761px)').matches) return;
  const pins = [...board.querySelectorAll('.pin')];
  const start = pins.map((p) => [p.style.getPropertyValue('--x'), p.style.getPropertyValue('--y'), p.style.getPropertyValue('--r')]);
  let z = 10;
  pins.forEach((p) => {
    let ox, oy, sx, sy, moved;
    p.addEventListener('pointerdown', (e) => {
      p.setPointerCapture(e.pointerId); p.classList.add('drag'); p.style.zIndex = ++z; moved = false;
      const br = board.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; sx = p.offsetLeft; sy = p.offsetTop;
      p._br = br;
    });
    p.addEventListener('pointermove', (e) => {
      if (!p.classList.contains('drag')) return;
      moved = true;
      const nx = Math.max(-p.offsetWidth / 2, Math.min(p._br.width - p.offsetWidth / 2, sx + e.clientX - ox));
      const ny = Math.max(-40, Math.min(p._br.height - 80, sy + e.clientY - oy));
      p.style.left = nx + 'px'; p.style.top = ny + 'px';
    });
    p.addEventListener('pointerup', () => p.classList.remove('drag'));
    p.addEventListener('dblclick', () => { p.style.zIndex = ++z; });
    p.addEventListener('click', (e) => { if (moved) e.stopImmediatePropagation(); }, true);
  });
  document.getElementById('tidy').addEventListener('click', () => {
    board.classList.add('tidy');
    const cols = 5, W = board.clientWidth / cols;
    pins.forEach((p, i) => { p.style.left = (i % cols) * W + 12 + 'px'; p.style.top = Math.floor(i / cols) * (board.clientHeight / 3) + 12 + 'px'; });
  });
  document.getElementById('mess').addEventListener('click', () => {
    board.classList.remove('tidy');
    pins.forEach((p) => {
      p.style.left = Math.random() * 82 + '%'; p.style.top = Math.random() * 78 + '%';
      p.style.setProperty('--r', (Math.random() * 14 - 7).toFixed(1) + 'deg');
    });
  });
})();

// tee graphics: wrap and zoom toward the pointer
document.querySelectorAll('.row.zoomable figure > img').forEach(img=>{
  const w=document.createElement('span');w.className='zoom';
  img.parentNode.insertBefore(w,img);w.appendChild(img);
  w.addEventListener('mousemove',e=>{const r=w.getBoundingClientRect();
    img.style.setProperty('--zx',((e.clientX-r.left)/r.width*100)+'%');
    img.style.setProperty('--zy',((e.clientY-r.top)/r.height*100)+'%');});
  // touch: tap to zoom in at that spot, tap again to zoom out
  w.addEventListener('click',e=>{ if(!matchMedia('(hover:none)').matches) return;
    const r=w.getBoundingClientRect();
    img.style.setProperty('--zx',((e.clientX-r.left)/r.width*100)+'%');
    img.style.setProperty('--zy',((e.clientY-r.top)/r.height*100)+'%');
    w.classList.toggle('zoomed');});
});

// ---- Image loading: nearest first, then the rest of the page in reading order ----
(() => {
  const imgs = [...document.querySelectorAll('img[loading="lazy"]')];
  if (!imgs.length) return;
  const conn = navigator.connection || {};
  if (conn.saveData || /2g/.test(conn.effectiveType || '')) return; // leave it to native lazy loading
  // Order: what sits just below the viewer first, then further down, then anything above
  const order = () => {
    const y = window.scrollY;
    const pos = imgs.filter(i => !i.dataset.q && !(i.complete && i.naturalWidth)).map(i => ({ i, top: i.getBoundingClientRect().top + y }));
    const below = pos.filter(p => p.top >= y).sort((a, b) => a.top - b.top);
    const above = pos.filter(p => p.top < y).sort((a, b) => b.top - a.top);
    return [...below, ...above].map(p => p.i);
  };
  const idle = window.requestIdleCallback ? (fn => window.requestIdleCallback(fn, { timeout: 1500 })) : (fn => setTimeout(fn, 200));
  let running = 0; const MAX = 2;
  const pump = () => {
    if (running >= MAX) return;
    const next = order()[0];
    if (!next) return;
    running++;
    let fin = false; const done = () => { if (fin) return; fin = true; running--; idle(pump); }; setTimeout(done, 10000);
    next.addEventListener('load', done, { once: true });
    next.addEventListener('error', done, { once: true });
    next.dataset.q = '1';
    next.loading = 'eager';
    if (next.complete && next.naturalWidth) { next.removeEventListener('load', done); next.removeEventListener('error', done); done(); }
    idle(pump);
  };
  const start = () => setTimeout(() => idle(pump), 1200);
  // Start on load, or after 3s at most if a slow third-party request holds the load event back
  let started = false; const go = () => { if (!started) { started = true; start(); } };
  if (document.readyState === 'complete') go(); else { window.addEventListener('load', go, { once: true }); setTimeout(go, 3000); }
})();

// ---- Videos: download early, play only while on screen ----
(() => {
  const vids = [...document.querySelectorAll('video[autoplay]')];
  if (!vids.length) return;
  vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  // Fetch all clips soon after the page settles, so they are ready before the viewer arrives
  // Wait until the first screen's images are in, then fetch the clips one after another
  const warm = async () => {
    for (const v of vids) {
      v.preload = 'auto'; v.load();
      await new Promise(r => { if (v.readyState >= 3) r(); else { v.addEventListener('canplaythrough', r, { once: true }); setTimeout(r, 8000); } });
    }
  };
  const afterFirstScreen = () => {
    const visible = [...document.images].filter(i => { const b = i.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; });
    Promise.all(visible.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })))
      .then(() => setTimeout(warm, 1500));
  };
  let vs = false; const vgo = () => { if (!vs) { vs = true; afterFirstScreen(); } };
  if (document.readyState === 'complete') vgo(); else { window.addEventListener('load', vgo, { once: true }); setTimeout(vgo, 3500); }
  if (!('IntersectionObserver' in window)) { vids.forEach(v => { const p = v.play(); if (p) p.catch(() => {}); }); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); }
    else v.pause();
  }), { threshold: 0.35 });
  vids.forEach(v => io.observe(v));
})();
