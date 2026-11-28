const root = document.documentElement;
const themeButton = document.querySelector('#themeToggle');
function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
}
try { setTheme(localStorage.getItem('fp-theme') === 'dark' ? 'dark' : 'light'); } catch { setTheme('light'); }
themeButton.onclick = () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('fp-theme', root.dataset.theme); } catch {}
};
const clock = document.querySelector('time');
function tick() {
  clock.textContent = 'Noida / ' + new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date()) + ' IST';
}
tick();
setInterval(tick, 30000);
for (const link of document.querySelectorAll('nav a')) {
  if (link.pathname === (location.pathname.endsWith('/') ? location.pathname+'index.html' : location.pathname) && !link.hash) link.setAttribute('aria-current','page');
}
const orderControl = document.querySelector('#trace-order');
if (orderControl) {
  const chart = orderControl.closest('.chart');
  const samples = chart.querySelectorAll('.samples i');
  const output = document.querySelector('#trace-value');
  function showOrder(value) {
    const index = value - 1;
    const order = String(value).padStart(3, '0');
    const duration = samples[index].dataset.ms;
    chart.style.setProperty('--sample', index);
    orderControl.value = value;
    orderControl.setAttribute('aria-valuetext', 'Order ' + order + ', ' + duration + ' milliseconds');
    output.textContent = order + ' / ' + duration + ' ms';
  }
  const replay = document.querySelector('#replay-trace');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let playback = 0;
  function stopReplay() {
    cancelAnimationFrame(playback);
    playback = 0;
    replay.textContent = 'Replay 100 orders';
  }
  function playTrace() {
    const start = performance.now();
    function step(now) {
      const order = Math.min(100, 1 + Math.floor((now-start)/45));
      showOrder(order);
      if (order < 100) playback = requestAnimationFrame(step);
      else stopReplay();
    }
    replay.textContent = 'Pause replay';
    playback = requestAnimationFrame(step);
  }
  replay.hidden = false;
  replay.onclick = () => playback ? stopReplay() : playTrace();
  orderControl.onfocus = stopReplay;
  orderControl.onpointerdown = stopReplay;
  orderControl.oninput = () => { stopReplay(); showOrder(Number(orderControl.value)); };
  let introduced = false;
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) { stopReplay(); return; }
    if (!introduced && !preference.matches && !document.hidden) playTrace();
    introduced = true;
  }, { threshold:.5 }).observe(chart);
  preference.onchange = stopReplay;
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReplay(); });
  orderControl.onpointermove = event => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    stopReplay();
    const box = orderControl.getBoundingClientRect();
    showOrder(Math.min(100, Math.max(1, 1 + Math.floor(100 * (event.clientX - box.left) / box.width))));
  };
}
const gallery=document.querySelector('.projects-grid');
if(gallery){
  const jump = document.querySelector('#project-jump');
  jump.hidden = false;
  jump.addEventListener('change', () => {
    const card = document.getElementById(jump.value);
    if (!card) return;
    card.querySelector('a').focus({preventScroll:true});
    card.scrollIntoView({block:'nearest', inline:'start', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    jump.value = '';
  });

}

const atlas = document.querySelector('.atlas');
if (atlas) {
  const nodes = [...atlas.querySelectorAll('.specimen')];
  const tabs = [...atlas.querySelectorAll('.group-tabs button')];
  const wide = matchMedia('(min-width: 821px)');
  let intentTimer, pinned = null;
  const hint = atlas.querySelector('.desktop-hint');
  const initialHint = hint.textContent;
  function pin(node) {
    pinned?.removeAttribute('data-pinned');
    pinned = node;
    if (node) node.setAttribute('data-pinned', '');
    hint.textContent = node
      ? node.querySelector('h3').textContent + ' is held. Select it again or press Escape to release.'
      : initialHint;
  }
  function inspect(node) {
    clearTimeout(intentTimer);
    for (const item of nodes) item.open = item === node;
  }
  function selectGroup(group) {
    pin(null);
    for (const node of nodes) node.hidden = node.dataset.group !== group;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.group === group));
    inspect(wide.matches ? nodes.find(node => !node.hidden) : null);
  }
  for (const tab of tabs) tab.onclick = () => selectGroup(tab.dataset.group);
  for (const node of nodes) {
    const handle = node.querySelector('summary');
    handle.addEventListener('pointerenter', event => {
      if (wide.matches && event.pointerType === 'mouse' && !pinned && !atlas.querySelector('.blueprint-note :focus')) {
        clearTimeout(intentTimer);
        intentTimer = setTimeout(() => inspect(node), 230);
      }
    });
    handle.addEventListener('pointerleave', () => clearTimeout(intentTimer));
    handle.addEventListener('focus', () => clearTimeout(intentTimer));
    handle.addEventListener('keydown', event => {
      if (!wide.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const group = nodes.filter(item => !item.hidden);
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const next = (group.indexOf(node) + step + group.length) % group.length;
      group[next].querySelector('summary').focus();
      if (!pinned) inspect(group[next]);
    });
    handle.addEventListener('click', event => {
      event.preventDefault();
      pin(wide.matches && pinned !== node ? node : null);
      inspect(node.open && !wide.matches ? null : node);
    });
  }
  document.addEventListener('keydown', event => { if (pinned && event.key === 'Escape') pin(null); });
  const layout = atlas.querySelector('.atlas-layout');
  const sizePanel = new ResizeObserver(() => {
    if (!wide.matches) return;
    const panel = atlas.querySelector('[open] .blueprint-note');
    if (panel) layout.style.setProperty('--detail-height', panel.scrollHeight + 2 + 'px');
  });
  for (const node of nodes) sizePanel.observe(node.querySelector('.blueprint-note'));
  atlas.classList.add('interactive');
  atlas.querySelector('.group-tabs').hidden = false;
  selectGroup('0');
  wide.addEventListener('change', () => selectGroup(tabs.find(tab => tab.getAttribute('aria-pressed') === 'true').dataset.group));
}


const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
for (const tile of document.querySelectorAll('.preview-tile:has(img)')) {
  tile.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
    const box = tile.getBoundingClientRect();
    tile.style.setProperty('--aim-x', ((event.clientX - box.left) / box.width - .5) * 6 + 'px');
    tile.style.setProperty('--aim-y', ((event.clientY - box.top) / box.height - .5) * 4 + 'px');
  });
  tile.addEventListener('pointerleave', () => {
    tile.style.removeProperty('--aim-x');
    tile.style.removeProperty('--aim-y');
  });
}

const traceOptions = document.querySelector('.trace-options');
if (traceOptions) {
  const rows = [...document.querySelectorAll('.span-row')];
  const fullScale = Number(rows[0].dataset.incident);
  for (const button of traceOptions.querySelectorAll('button')) {
    button.onclick = () => {
      const phase = button.textContent.toLowerCase();
      for (const option of traceOptions.children) option.setAttribute('aria-pressed', String(option === button));
      for (const row of rows) {
        const duration = Number(row.dataset[phase]);
        row.querySelector('strong').textContent = duration + ' ms';
        row.querySelector('i').style.setProperty('--length', duration / fullScale);
      }
      document.querySelector('.trace-result').textContent =
        'The checkout took ' + rows[0].dataset[phase] + ' ms. Shipping accounted for ' + rows[1].dataset[phase] + ' ms.';
    };
  }
  traceOptions.hidden = false;
}
