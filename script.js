const root = document.documentElement;
const themeButton = document.querySelector('#themeToggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

function setTheme(theme) {
  root.dataset.theme = theme;
  if (!themeButton) return;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  themeButton.setAttribute('title', 'Switch to ' + next + ' theme');
}

try {
  const saved = localStorage.getItem('fp-theme');
  setTheme(saved === 'light' ? 'light' : 'dark');
} catch {
  setTheme('dark');
}

if (themeButton) {
  themeButton.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('fp-theme', next); } catch {}
  });
}

// Highlight current page in primary navigation
const currentPath = location.pathname.endsWith('/') ? location.pathname + 'index.html' : location.pathname;
for (const link of document.querySelectorAll('.site-nav a')) {
  if (link.pathname === currentPath && !link.hash) {
    link.setAttribute('aria-current', 'page');
  }
}

// One-click Copy Email buttons
for (const btn of document.querySelectorAll('[data-copy-email]')) {
  const initialLabel = btn.textContent;
  let resetTimer = 0;
  btn.addEventListener('click', async () => {
    const email = btn.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = email;
      tmp.setAttribute('readonly', '');
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
    }
    btn.textContent = 'Copied faizanparvez30@gmail.com';
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.textContent = initialLabel;
    }, 2000);
  });
}

// Slip 025 Interactive Order Explorer (Hero)
const orderControl = document.querySelector('#trace-order');
if (orderControl) {
  const chart = orderControl.closest('.chart');
  const samples = [...chart.querySelectorAll('.samples i')];
  const output = document.querySelector('#trace-value');
  const replay = document.querySelector('#replay-trace');
  let activeBar = null;
  let playback = 0;

  for (const bar of samples) {
    if (Number(bar.dataset.ms) > 200) bar.dataset.slow = 'true';
  }

  function showOrder(value) {
    const clamped = Math.min(100, Math.max(1, value));
    const index = clamped - 1;
    const order = String(clamped).padStart(3, '0');
    const bar = samples[index];
    const duration = Number(bar.dataset.ms);
    if (activeBar) activeBar.classList.remove('is-active');
    bar.classList.add('is-active');
    activeBar = bar;
    chart.style.setProperty('--sample', index);
    orderControl.value = String(clamped);
    orderControl.setAttribute('aria-valuetext', 'Order ' + order + ', ' + duration + ' milliseconds');
    output.textContent = 'Order ' + order + ' / ' + duration + ' ms';
    output.dataset.slow = String(duration > 200);
  }

  function stopReplay() {
    if (!playback) return;
    cancelAnimationFrame(playback);
    playback = 0;
    replay.textContent = 'Replay 100 orders';
  }

  function playTrace() {
    const start = performance.now();
    let lastOrder = 0;
    replay.textContent = 'Pause replay';
    function step(now) {
      const order = Math.min(100, 1 + Math.floor((now - start) / 42));
      if (order !== lastOrder) {
        lastOrder = order;
        showOrder(order);
      }
      if (order < 100) {
        playback = requestAnimationFrame(step);
      } else {
        stopReplay();
      }
    }
    playback = requestAnimationFrame(step);
  }

  showOrder(25);
  replay.hidden = false;
  replay.addEventListener('click', () => (playback ? stopReplay() : playTrace()));
  orderControl.addEventListener('focus', stopReplay);
  orderControl.addEventListener('pointerdown', stopReplay);
  orderControl.addEventListener('input', () => {
    stopReplay();
    showOrder(Number(orderControl.value));
  });
  orderControl.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    stopReplay();
    const box = orderControl.getBoundingClientRect();
    const pos = 1 + Math.floor(100 * (event.clientX - box.left) / box.width);
    showOrder(pos);
  });

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stopReplay();
  }, { threshold: 0.25 }).observe(chart);

  reducedMotion.addEventListener('change', stopReplay);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopReplay();
  });
}

// Projects Page Category Filter
const projectFilters = document.querySelector('.filter-tabs');
const projectCards = [...document.querySelectorAll('.projects-grid .project-card')];
if (projectFilters && projectCards.length) {
  const buttons = [...projectFilters.querySelectorAll('button[data-filter]')];
  const leadCard = document.querySelector('#slip-025');
  projectFilters.hidden = false;

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === btn));
      for (const card of projectCards) {
        const match = cat === 'all' || card.dataset.category === cat;
        card.hidden = !match;
      }
      if (leadCard) {
        leadCard.classList.toggle('is-featured-wide', cat === 'all');
      }
    });
  }
}

// Kestra Blueprint Atlas (23 Merged Workflows)
const atlas = document.querySelector('.atlas');
if (atlas) {
  const nodes = [...atlas.querySelectorAll('.specimen')];
  const tabs = [...atlas.querySelectorAll('.group-tabs button')];
  const galleryToggle = atlas.querySelector('#gallery-filter');
  const inspector = atlas.querySelector('#atlas-inspector');
  const desktopHint = atlas.querySelector('.desktop-hint');
  const initialHint = desktopHint ? desktopHint.textContent : '';
  const wide = matchMedia('(min-width: 761px)');
  let intentTimer = 0;
  let pinned = null;
  let currentGroup = '0';
  let galleryOnly = false;

  function renderInspector(node) {
    if (!inspector || !node) return;
    const note = node.querySelector('.blueprint-note');
    if (note) inspector.innerHTML = note.outerHTML;
  }

  function pin(node) {
    pinned?.removeAttribute('data-pinned');
    pinned = node;
    if (node) node.setAttribute('data-pinned', '');
    if (desktopHint) {
      desktopHint.textContent = node
        ? node.querySelector('summary').dataset.title + ' is pinned. Click again or press Escape to release.'
        : initialHint;
    }
  }

  function inspect(node) {
    clearTimeout(intentTimer);
    for (const item of nodes) item.open = item === node;
    if (node) renderInspector(node);
  }

  function applyVisibility() {
    pin(null);
    let firstVisible = null;
    for (const node of nodes) {
      const groupMatch = galleryOnly || node.dataset.group === currentGroup;
      const galleryMatch = !galleryOnly || node.dataset.gallery === 'true';
      const show = groupMatch && galleryMatch;
      node.hidden = !show;
      if (show && !firstVisible) firstVisible = node;
    }
    const preferred = nodes.find(n => !n.hidden && n.dataset.default === 'true') || firstVisible;
    inspect(wide.matches ? preferred : null);
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      galleryOnly = false;
      if (galleryToggle) galleryToggle.setAttribute('aria-pressed', 'false');
      currentGroup = tab.dataset.group;
      for (const t of tabs) t.setAttribute('aria-pressed', String(t === tab));
      applyVisibility();
    });
  }

  if (galleryToggle) {
    galleryToggle.addEventListener('click', () => {
      galleryOnly = !galleryOnly;
      galleryToggle.setAttribute('aria-pressed', String(galleryOnly));
      if (galleryOnly) {
        for (const t of tabs) t.setAttribute('aria-pressed', 'false');
      } else {
        for (const t of tabs) t.setAttribute('aria-pressed', String(t.dataset.group === currentGroup));
      }
      applyVisibility();
    });
  }

  for (const node of nodes) {
    const handle = node.querySelector('summary');
    handle.addEventListener('pointerenter', event => {
      if (wide.matches && event.pointerType === 'mouse' && !pinned) {
        clearTimeout(intentTimer);
        intentTimer = setTimeout(() => inspect(node), 170);
      }
    });
    handle.addEventListener('pointerleave', () => clearTimeout(intentTimer));
    handle.addEventListener('focus', () => {
      clearTimeout(intentTimer);
      if (wide.matches && !pinned) inspect(node);
    });
    handle.addEventListener('keydown', event => {
      if (!wide.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const visible = nodes.filter(item => !item.hidden);
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const next = visible[(visible.indexOf(node) + step + visible.length) % visible.length];
      next.querySelector('summary').focus();
      if (!pinned) inspect(next);
    });
    handle.addEventListener('click', event => {
      event.preventDefault();
      if (wide.matches) {
        pin(pinned !== node ? node : null);
        inspect(node);
      } else {
        inspect(node.open ? null : node);
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (pinned && event.key === 'Escape') pin(null);
  });

  atlas.classList.add('interactive');
  atlas.querySelector('.group-tabs').hidden = false;
  applyVisibility();
  wide.addEventListener('change', applyVisibility);
}

// Slip 025 Case Study Incident / Recovery Comparison
const traceOptions = document.querySelector('.trace-options');
if (traceOptions) {
  const rows = [...document.querySelectorAll('.span-row')];
  const fullScale = Number(rows[0].dataset.incident);
  const resultEl = document.querySelector('.trace-result');
  const footEl = document.querySelector('.receipt-foot');

  for (const button of traceOptions.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      const phase = button.dataset.phase;
      for (const option of traceOptions.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      for (const row of rows) {
        const duration = Number(row.dataset[phase]);
        row.querySelector('strong').textContent = duration + ' ms';
        row.querySelector('i').style.setProperty('--length', (duration / fullScale).toFixed(4));
      }
      if (phase === 'recovery') {
        resultEl.textContent = 'Order 025 took 30 ms. Shipping accounted for 14 ms. Across all 100 recovery orders, 0 exceeded 200 ms (slowest was 31.6 ms).';
        if (footEl) footEl.textContent = 'HTTP 200 · Recovery run · 12 ms shipping timer';
      } else {
        resultEl.textContent = 'Order 025 took 639 ms. Shipping accounted for 624 ms. Four of 100 incident orders missed the 200 ms target while p95 stayed at 31.4 ms.';
        if (footEl) footEl.textContent = 'HTTP 200 · Incident run · 620 ms island shipping delay';
      }
    });
  }
  traceOptions.hidden = false;
}

// Buoyant scroll-velocity spring lag on showcase frames (.buoy)
// Keeps headings completely steady while giving project/trace frames a subtle water-like float.
const buoys = [...document.querySelectorAll('.buoy')];
if (buoys.length && !reducedMotion.matches) {
  let lastY = window.scrollY;
  let velocity = 0;
  let offset = 0;
  let rafId = 0;

  function stepBuoy() {
    const spring = -0.14 * offset;
    const damping = -0.22 * velocity;
    velocity += spring + damping;
    offset += velocity;
    if (Math.abs(offset) < 0.04 && Math.abs(velocity) < 0.04) {
      offset = 0;
      velocity = 0;
      for (const el of buoys) el.style.setProperty('--buoy-y', '0px');
      rafId = 0;
      return;
    }
    for (let i = 0; i < buoys.length; i++) {
      const factor = 0.75 + (i % 3) * 0.22;
      buoys[i].style.setProperty('--buoy-y', (offset * factor).toFixed(2) + 'px');
    }
    rafId = requestAnimationFrame(stepBuoy);
  }

  window.addEventListener('scroll', () => {
    if (reducedMotion.matches) return;
    const nowY = window.scrollY;
    const delta = Math.max(-28, Math.min(28, nowY - lastY));
    lastY = nowY;
    velocity -= delta * 0.16;
    offset = Math.max(-10, Math.min(10, offset));
    if (!rafId) rafId = requestAnimationFrame(stepBuoy);
  }, { passive: true });
}
