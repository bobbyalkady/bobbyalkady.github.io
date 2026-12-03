(() => {
  // Each chapter is a room in its brand's colours. Fonts never change.
  const rooms = {
    base:       { bg: '#161615', fg: '#F2F0EC', mu: '#A6A39D', line: '#3A3A37' },
    masrawy:    { bg: '#F7F5F5', fg: '#1D1D1D', mu: '#5C5A55', line: '#D9D6D6' },
    yallakora:  { bg: '#000000', fg: '#FFFFFF', mu: '#A6A39D', line: '#2E2E2E' },
    rashapasha: { bg: '#13301F', fg: '#F3E7D7', mu: '#C9B48F', line: '#2F4C3A' },
    phlog:      { bg: '#F9C716', fg: '#2B2B2B', mu: '#4F461C', line: '#D9AC0C' },
    cairoworks: { bg: '#FFFFFF', fg: '#000000', mu: '#5C5A55', line: '#DADADA' },
    gulf:       { bg: '#1C1F63', fg: '#F2F0EC', mu: '#BEBCDD', line: '#363A8C' },
    terraline:  { bg: '#F5F2EE', fg: '#624C5F', mu: '#6E6670', line: '#D9D5CF' },
    sync:       { bg: '#2B1E19', fg: '#EFE7E1', mu: '#BBA99E', line: '#4A3830' },
    more:       { bg: '#FFFFFF', fg: '#161615', mu: '#5C5A55', line: '#DADADA' },
    playground: { bg: '#F4A81D', fg: '#161615', mu: '#40300C', line: '#D28E0C' }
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
  document.querySelectorAll('.index a').forEach((a) => { const i = new Image(); i.src = a.dataset.thumb; });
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
      lbImg.src = img.currentSrc || img.src;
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

  // Crosshair cursor with live coordinates
  if (fine) {
    const xh = document.querySelector('.xhair');
    const hx = xh.querySelector('.xh-x'), hy = xh.querySelector('.xh-y'), rd = xh.querySelector('.xh-read');
    let x = 0, y = 0, queued = false;
    const draw = () => {
      queued = false;
      hx.style.transform = `translateY(${y}px)`;
      hy.style.transform = `translateX(${x}px)`;
      rd.style.transform = `translate(${x + 10}px, ${y + 10}px)`;
      rd.textContent = `x ${pad(Math.round(x)).padStart(4, '0')}  y ${String(Math.round(y + window.scrollY)).padStart(5, '0')}`;
    };
    window.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!xh.classList.contains('on')) { xh.classList.add('on'); document.body.classList.add('xh-active'); }
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { xh.classList.remove('on'); document.body.classList.remove('xh-active'); });
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  }
})();
