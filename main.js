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
  const roomName = document.getElementById('roomName');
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
      roomName.textContent = e.target.dataset.name || '';
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));

  // Index: hovering a project previews its room and a thumbnail that follows the pointer.
  const peek = document.getElementById('peek');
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
      peek.style.left = (e.clientX + 180) + 'px';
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
