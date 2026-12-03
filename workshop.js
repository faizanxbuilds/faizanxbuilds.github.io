const catalog = document.querySelector('#catalog');
const cinema = document.querySelector('#cinema');
const film = cinema.querySelector('video');
document.querySelectorAll('.index-toggle').forEach(button => {
  button.addEventListener('click', () => catalog.showModal());
});
catalog.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => catalog.close());
});
document.querySelector('#watch').addEventListener('click', () => {
  cinema.showModal();
  film.play().catch(() => {});
});
cinema.addEventListener('close', () => film.pause());
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

const entrance = document.querySelector('.entrance');
const stage = entrance.querySelector('.desk-stage');
const bench = entrance.querySelector('.bench');
const welcome = entrance.querySelector('.welcome');
const product = document.querySelector('.product');
const folder = product.querySelector('.folder');
const receipt = product.querySelector('.receipt');
const records = [...document.querySelectorAll('.record')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const artwork = bench.querySelector('.bench-img');
const wash = stage.querySelector('.screen-wash');
const dock = product.querySelector('.sheet-dock');
const screen = dock.querySelector('.sheet');
const foot = stage.querySelector('.desk-foot');
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

// Bounds of the CRT glass in the 1254px workshop illustration.
const glass = { left: 495 / 1254, top: 158 / 1254, width: 407 / 1254, height: 352 / 1254 };

function paintHandoff(view, moving) {
  const desk = entrance.getBoundingClientRect();
  const landing = dock.getBoundingClientRect();
  if (landing.bottom < -view || desk.top > view * 2) return;
  const frame = stage.getBoundingClientRect();
  const benchBox = bench.getBoundingClientRect();
  const glassWidth = benchBox.width * glass.width;
  const glassHeight = benchBox.height * glass.height;
  const cx = benchBox.left + benchBox.width * glass.left + glassWidth / 2;
  const cy = benchBox.top + benchBox.height * glass.top + glassHeight / 2;
  const pinTop = Math.min(0, view - frame.height);
  const pinnedTravel = Math.max(1, desk.height - frame.height);
  const travelled = pinTop - desk.top;
  const camera = moving ? smooth(travelled / (pinnedTravel * .73)) : 0;
  const targetWidth = Math.min(frame.width * .76, view * .64);
  const zoom = 1 + camera * (Math.max(1.35, targetWidth / glassWidth) - 1);
  const centerX = frame.left + frame.width / 2;
  const centerY = frame.top - pinTop + Math.min(view, frame.height) * .49;
  const dx = (centerX - cx) * camera;
  const dy = (centerY - cy) * camera;
  stage.style.setProperty('--pin-top', pinTop + 'px');
  artwork.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + zoom + ')';
  welcome.style.opacity = 1 - smooth(camera * 1.8);
  foot.style.opacity = 1 - camera;
  bench.style.setProperty('--hotspot-opacity', 1 - smooth(camera * 3));

  // The actual project window leaves its layout slot visually, then settles back into it.
  // Its untransformed dock is the destination at every viewport size.
  const start = scrollY + desk.top - pinTop + pinnedTravel * .82;
  const end = Math.max(start + 1, scrollY + landing.top + landing.height / 2 - view * .54);
  const travel = moving ? clamp((scrollY - start) / (end - start)) : 1;
  const t = smooth(travel);
  const pop = Math.sin(Math.PI * t);
  const sourceX = cx + dx, sourceY = cy + dy;
  const x = (sourceX - landing.left - landing.width / 2) * (1 - t);
  const y = (sourceY - landing.top - landing.height / 2) * (1 - t) - pop * view * .075;
  const sx = (glassWidth * zoom / landing.width) * (1 - t) + t + pop * .09;
  const sy = (glassHeight * zoom / landing.height) * (1 - t) + t + pop * .09;
  screen.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (3*t - 5*pop) + 'deg) scale(' + sx + ',' + sy + ')';
  screen.style.opacity = moving ? smooth(travel / .06) : 1;
  screen.style.borderRadius = (3 + 7 * (1 - t)) + '% / ' + (2 + 9 * (1 - t)) + '%';
  screen.style.setProperty('--crt-opacity', 1 - smooth((travel - .18) / .52));
  const inset = (1-t);
  screen.style.clipPath = 'polygon(' + (6*inset) + '% 0%,100% ' + (5*inset) + '%,'
    + (100-3*inset) + '% 100%,0% ' + (100-8*inset) + '%)';
  wash.style.setProperty('--cx', sourceX - frame.left + 'px');
  wash.style.setProperty('--cy', sourceY - frame.top + 'px');
  wash.style.setProperty('--iris', (glassWidth * zoom * .56 + Math.hypot(frame.width,frame.height) * t) + 'px');
  wash.style.setProperty('--blend-height', view * .35 * t + 'px');
  wash.style.setProperty('--feather', (16 + 50 * pop) + 'px');
  wash.style.opacity = moving ? smooth(travel / .23) : 0;
  folder.style.opacity = smooth((travel - .67) / .33);
  const published = smooth((travel - .84) / .16);
  receipt.style.opacity = published;
  receipt.style.transform = 'translateY(' + (1 - published) * 20 + 'px) rotate(-5deg)';
  folder.style.setProperty('--label-opacity', 1);
}
document.documentElement.classList.add('enhanced');
let scheduled = false;

function paint() {
  scheduled = false;
  const view = innerHeight;
  const moving = !reduce.matches;
  if (artwork.naturalWidth) paintHandoff(view, moving);
  for (const row of records) {
    const box = row.getBoundingClientRect();
    if (box.top > view || box.bottom < 0) continue;
    const t = moving ? clamp((view - box.top) / (view + box.height)) : .5;
    row.querySelector('.disk').style.transform = 'perspective(900px) translateY(' + ((.5-t)*38) + 'px) rotate(' + (-14 + t*21) + 'deg) rotateY(' + (9 - t*18) + 'deg)';
  }
}
function queuePaint() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(paint);
}
addEventListener('scroll', queuePaint, {passive:true});
addEventListener('resize', queuePaint);
reduce.addEventListener('change', queuePaint);
document.documentElement.classList.add('folder-handoff');
artwork.addEventListener('load', queuePaint, {once:true});
document.fonts.ready.then(queuePaint);
addEventListener('pageshow', queuePaint);
paint();
const failures = document.querySelector('#failures');
const cells = document.querySelectorAll('.gate-meter i');
function evaluateGate() {
  const count = Number(failures.value);
  cells.forEach((cell, i) => cell.classList.toggle('failed', i >= 20-count));
  document.querySelector('#verdict').textContent =
    count + '/20 failed (' + count*5 + '%). ' + (count >= 2 ? 'Abort to stable.' : 'Promote candidate.');
}
failures.addEventListener('input', evaluateGate);
evaluateGate();
const inspect = document.querySelector('#inspect');
inspect.addEventListener('click', () => {
  const show = inspect.getAttribute('aria-pressed') === 'false';
  inspect.setAttribute('aria-pressed', String(show));
  inspect.textContent = show ? 'Show status' : 'Inspect latency';
  document.querySelector('.trace').classList.toggle('inspected',show);
  document.querySelector('.trace ul').hidden = !show;
  document.querySelector('#finding').textContent = show
    ? 'Four island orders missed the 200 ms target.' : 'All 100 returned HTTP 200.';
});
