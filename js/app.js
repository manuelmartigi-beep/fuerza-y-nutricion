import { EXERCISES } from './exercises.js';
import { MUSCLES, poseAt, solve, render } from './figure.js';

{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VIEWS = [{ l: 'Frontal', a: 0 }, { l: '¾', a: 38 }, { l: 'Lateral', a: 90 }, { l: 'Espalda', a: 180 }];
  const SPEEDS = [{ l: '0,25×', v: .25 }, { l: '0,5×', v: .5 }, { l: '1×', v: 1 }];

  const st = {
    ex: 0, playing: !reduce, speed: 1, theta: 38, target: 38, time: 0,
    effort: .4, focus: null, drag: null, phase: -1, rep: 0,
  };
  try { const s = JSON.parse(localStorage.getItem('fyn-demo') || '{}'); if (s.ex >= 0 && s.ex < EXERCISES.length) st.ex = s.ex; if (s.speed) st.speed = s.speed; if (typeof s.view === 'number') st.theta = st.target = s.view; } catch (e) { }
  const save = () => { try { localStorage.setItem('fyn-demo', JSON.stringify({ ex: st.ex, speed: st.speed, view: st.target })); } catch (e) { } };

  const svg = $('fig');

  function drawTabs() {
    $('tabs').innerHTML = EXERCISES.map((e, i) =>
      `<button role="tab" aria-selected="${i === st.ex}" data-i="${i}"><b>${esc(e.name)}</b><small>${esc(e.equipLabel)} · ${esc(e.level)}</small></button>`).join('');
  }

  function drawSeg(el, list, isOn, attr) {
    el.innerHTML = list.map((o, i) => `<button data-${attr}="${i}" aria-pressed="${isOn(o)}">${esc(o.l)}</button>`).join('');
  }
  const drawViews = () => drawSeg($('views'), VIEWS, o => Math.abs(((st.target - o.a) % 360 + 540) % 360 - 180) < 1, 'v');
  const drawSpeeds = () => drawSeg($('speed'), SPEEDS, o => o.v === st.speed, 's');

  function drawInfo() {
    const e = EXERCISES[st.ex];
    const chips = lvl => Object.entries(e.work).filter(([, l]) => l === lvl)
      .map(([id]) => `<button class="chip ${lvl}" data-m="${id}" aria-pressed="${st.focus === id}">${esc(MUSCLES[id].name)}</button>`).join('');
    $('info').innerHTML = `
      <h2>${esc(e.name)}</h2>
      <p class="meta">${esc(e.equipLabel)} · ${esc(e.level)}</p>
      <div class="dose">${Object.values(e.dose).map(d => `<span>${esc(d)}</span>`).join('')}</div>
      <h3>Músculos que trabaja</h3>
      <p class="lg"><i class="p"></i>Principales <i class="s"></i>Secundarios <em>Toca uno para resaltarlo</em></p>
      <div class="chips">${chips('p')}${chips('s')}</div>
      <h3>Cómo se hace</h3>
      <ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <h3>Errores típicos</h3>
      <ul class="bad">${e.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  }

  function drawPlay() {
    $('play').innerHTML = st.playing
      ? '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    $('play').setAttribute('aria-label', st.playing ? 'Pausar' : 'Reproducir');
  }

  function selectEx(i) {
    st.ex = i; st.time = 0; st.phase = -1; st.focus = null;
    drawTabs(); drawInfo(); save();
  }

  $('tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectEx(+b.dataset.i); });
  $('views').addEventListener('click', ev => { const b = ev.target.closest('[data-v]'); if (!b) return; const a = VIEWS[+b.dataset.v].a; let d = ((a - st.theta) % 360 + 540) % 360 - 180; st.target = st.theta + d; drawViews(); save(); });
  $('speed').addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (!b) return; st.speed = SPEEDS[+b.dataset.s].v; drawSpeeds(); save(); });
  $('play').addEventListener('click', () => { st.playing = !st.playing; drawPlay(); });
  $('info').addEventListener('click', ev => { const b = ev.target.closest('[data-m]'); if (!b) return; st.focus = st.focus === b.dataset.m ? null : b.dataset.m; drawInfo(); });
  $('info').addEventListener('pointerover', ev => { const b = ev.target.closest('[data-m]'); if (b && ev.pointerType === 'mouse') st.hover = b.dataset.m; });
  $('info').addEventListener('pointerout', ev => { if (ev.target.closest('[data-m]')) st.hover = null; });

  svg.addEventListener('pointerdown', ev => { st.drag = { x: ev.clientX, t: st.theta }; svg.setPointerCapture(ev.pointerId); });
  svg.addEventListener('pointermove', ev => {
    if (!st.drag) return;
    const k = 360 / svg.clientWidth;
    st.theta = st.target = st.drag.t + (ev.clientX - st.drag.x) * k;
    drawViews();
  });
  const endDrag = () => { if (st.drag) { st.drag = null; save(); } };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  addEventListener('keydown', ev => {
    if (!st.visible || ev.target.closest('input,textarea,select')) return;
    if (ev.key === ' ' && !ev.target.closest('button')) { ev.preventDefault(); st.playing = !st.playing; drawPlay(); }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { st.target += ev.key === 'ArrowLeft' ? -15 : 15; drawViews(); }
  });

  const views = ['ejercicios', 'progreso', 'nutricion'];
  function route() {
    const v = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'ejercicios';
    views.forEach(x => { $('v-' + x).hidden = x !== v; });
    document.querySelectorAll('#nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
    st.visible = v === 'ejercicios';
  }
  addEventListener('hashchange', route);
  route();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!st.visible) { requestAnimationFrame(frame); return; }
    const e = EXERCISES[st.ex];
    if (st.playing) st.time += dt * st.speed;
    else if (reduce && st.time === 0) st.time = e.duration * .45;
    const u = (st.time / e.duration) % 1;
    const rep = Math.floor(st.time / e.duration) + 1;

    let pi = e.phases.findIndex(p => u < p.to); if (pi < 0) pi = e.phases.length - 1;
    st.effort += (e.phases[pi].effort - st.effort) * Math.min(1, dt * 6);
    if (pi !== st.phase) { st.phase = pi; $('phase').textContent = e.phases[pi].label; }
    if (rep !== st.rep) { st.rep = rep; $('reps').textContent = 'Rep ' + rep; }
    $('prog').style.width = (u * 100).toFixed(1) + '%';

    if (!st.drag) st.theta += (st.target - st.theta) * Math.min(1, dt * 7);
    render(svg, solve(poseAt(e.keys, u)), { theta: st.theta, work: e.work, effort: st.effort, focus: st.hover || st.focus, equip: e.equip });
    requestAnimationFrame(frame);
  }

  drawTabs(); drawInfo(); drawViews(); drawSpeeds(); drawPlay();
  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
}
