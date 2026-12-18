import { EXERCISES } from './exercises.js';
import { MUSCLES, poseAt, solve, render } from './figure.js';
import * as Reg from './registro.js';
import * as Store from './store.js';
import { DAY_NAMES, fit } from './analisis.js';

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

  const TOOLS = [{ v: '', l: 'Todos' }, { v: 'bw', l: 'Peso corporal' }, { v: 'db', l: 'Mancuernas' }, { v: 'kb', l: 'Kettlebell' }, { v: 'bench', l: 'Banco' }];
  st.tool = ''; st.muscle = '';
  function drawFilters() {
    const used = [...new Set(EXERCISES.flatMap(e => Object.keys(e.work)))];
    $('filters').innerHTML = `${TOOLS.map(t => `<button class="seg" data-tool="${t.v}" aria-pressed="${st.tool === t.v}">${t.l}</button>`).join('')}
      <select id="fmuscle" aria-label="Músculo"><option value="">Todos los músculos</option>${used.map(m => `<option value="${m}"${st.muscle === m ? ' selected' : ''}>${esc(MUSCLES[m].name)}</option>`).join('')}</select>`;
  }
  const visibleEx = () => EXERCISES.map((e, i) => [e, i]).filter(([e]) => (!st.tool || e.tools.includes(st.tool) || (e.needs || []).includes(st.tool)) && (!st.muscle || e.work[st.muscle]));
  function drawTabs() {
    const list = visibleEx();
    $('tabs').innerHTML = list.length ? list.map(([e, i]) =>
      `<button class="deg${i === st.ex ? ' r' : ''}" aria-pressed="${i === st.ex}" data-i="${i}"><b>${esc(e.name)}</b><span>${esc(e.equipLabel)}</span></button>`).join('') : '<p class="muted">Ningún ejercicio con ese filtro.</p>';
    const sel = $('tabs').querySelector('[aria-pressed=true]'); if (sel) $('tabs').scrollLeft = sel.offsetLeft - $('tabs').offsetLeft - 8;
    setSub();
  }
  $('filters').addEventListener('click', ev => { const b = ev.target.closest('[data-tool]'); if (!b) return; st.tool = b.dataset.tool; drawFilters(); drawTabs(); const l = visibleEx(); if (l.length && !l.some(([, i]) => i === st.ex)) selectEx(l[0][1]); });
  $('filters').addEventListener('change', ev => { if (ev.target.id !== 'fmuscle') return; st.muscle = ev.target.value; drawTabs(); const l = visibleEx(); if (l.length && !l.some(([, i]) => i === st.ex)) selectEx(l[0][1]); if (st.muscle) { st.focus = st.muscle; drawInfo(); } });

  function drawSeg(el, list, isOn, attr) {
    el.innerHTML = list.map((o, i) => `<button class="seg" data-${attr}="${i}" aria-pressed="${isOn(o)}">${esc(o.l)}</button>`).join('');
  }
  const drawViews = () => drawSeg($('views'), VIEWS, o => Math.abs(((st.target - o.a) % 360 + 540) % 360 - 180) < 1, 'v');
  const drawSpeeds = () => drawSeg($('speed'), SPEEDS, o => o.v === st.speed, 's');

  function drawInfo() {
    const e = EXERCISES[st.ex];
    const chips = lvl => Object.entries(e.work).filter(([, l]) => l === lvl)
      .map(([id]) => `<button class="chip ${lvl}" data-m="${id}" aria-pressed="${st.focus === id}"><span class="sw"></span>${esc(MUSCLES[id].name)}</button>`).join('');
    $('info').innerHTML = `
      <div class="xth"><h3 class="xt">${esc(e.name)}</h3>${(() => { const fv = (Store.get().favs || []).includes(e.id); return `<button class="seg favb" data-fav aria-pressed="${fv}">${fv ? '★ Favorito' : '☆ Marcar favorito'}</button>`; })()}</div>
      <p class="sub">${esc(e.equipLabel)} · ${esc(e.level)}</p>
      <div class="dose">${Object.values(e.dose).map(d => `<span>${esc(d)}</span>`).join('')}</div>
      <h2>Músculos que trabaja</h2>
      <p class="lg"><span class="sw" style="--c:var(--m1)"></span>Principales <span class="sw" style="--c:var(--m2)"></span>Secundarios · toca uno para resaltarlo</p>
      <div class="chips">${chips('p')}${chips('s')}</div>
      <div class="toR"><span>Añadir a mi rutina:</span>${Store.get().profile.days.slice().sort((a, b) => a - b).map(d => { const r = Store.get(); const has = (r.routine[d] || []).some(x => x.id === e.id); const f = fit(e.id, d, r.routine, r.profile.days, r.profile.level, r.profile.tools); return `<button class="seg" data-addday="${d}" title="${esc(f.t)}" aria-pressed="${has}">${DAY_NAMES[d].slice(0, 3)}${has ? ' ✓' : ''}</button>`; }).join('')}<a href="#rutina">Ver rutina</a></div>
      ${Reg.section(e, st.back ? `<button class="seg back" data-back>← ${esc(st.back.label)}</button>` : '')}
      <h2>Cómo se hace</h2>
      <ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <h2>Errores típicos</h2>
      <ul class="bad">${e.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  }

  function drawPlay() {
    $('play').innerHTML = st.playing
      ? '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
    $('play').setAttribute('aria-label', st.playing ? 'Pausar' : 'Reproducir');
  }

  function selectEx(i, keepBack) {
    if (!keepBack) st.back = null;
    st.ex = i; st.time = 0; st.phase = -1; st.focus = null;
    drawTabs(); drawInfo(); save();
  }

  $('tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectEx(+b.dataset.i); });
  $('views').addEventListener('click', ev => { const b = ev.target.closest('[data-v]'); if (!b) return; const a = VIEWS[+b.dataset.v].a; let d = ((a - st.theta) % 360 + 540) % 360 - 180; st.target = st.theta + d; drawViews(); save(); });
  $('speed').addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (!b) return; st.speed = SPEEDS[+b.dataset.s].v; drawSpeeds(); save(); });
  $('play').addEventListener('click', () => { st.playing = !st.playing; drawPlay(); });
  $('info').addEventListener('click', ev => {
    if (ev.target.closest('[data-back]')) { goBack(); return; }
    if (Reg.handle(ev, EXERCISES[st.ex])) return;
    if (ev.target.closest('[data-fav]')) { const id = EXERCISES[st.ex].id; Store.set(x => { const f = new Set(x.favs); f.has(id) ? f.delete(id) : f.add(id); x.favs = [...f]; }); return; }
    const a = ev.target.closest('[data-addday]'); if (!a) return;
    const e = EXERCISES[st.ex], d = +a.dataset.addday;
    Store.set(x => { const l = (x.routine[d] ||= []); const j = l.findIndex(it => it.id === e.id); if (j >= 0) l.splice(j, 1); else l.push({ id: e.id, sets: e.sets, reps: e.reps }); });
  });
  Store.onChange(() => drawInfo());
  // Abrir un ejercicio desde otra pantalla (p. ej. la Rutina): recuerda de dónde vienes para volver al mismo sitio
  document.addEventListener('open-exercise', ev => {
    const det = typeof ev.detail === 'string' ? { id: ev.detail } : ev.detail;
    const i = EXERCISES.findIndex(e => e.id === det.id);
    if (i < 0) return;
    st.back = det.back || null; st.tool = ''; st.muscle = ''; drawFilters(); selectEx(i, true);
    if (st.back) requestAnimationFrame(() => setTimeout(() => document.getElementById('reg')?.scrollIntoView({ block: 'start' }), 30));
  });
  function goBack() {
    const b = st.back; if (!b) return;
    st.back = null; drawInfo();
    location.hash = b.view;
    requestAnimationFrame(() => setTimeout(() => scrollTo(0, b.y), 30));
  }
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
    if (!st.visible || !$('hlp').hidden || ev.target.closest('input,textarea,select')) return;
    if (ev.key === ' ' && !ev.target.closest('button')) { ev.preventDefault(); st.playing = !st.playing; drawPlay(); }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { st.target += ev.key === 'ArrowLeft' ? -15 : 15; drawViews(); }
  });

  // Navegación inferior como en Taller de Guitarra
  const ICONS = {
    ejercicios: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
    rutina: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8 14h3M8 17h6"/></svg>',
    diario: '<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 3-3 6s1 4 3 4v8"/></svg>',
    progreso: '<svg viewBox="0 0 24 24"><path d="M4 19h16M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/></svg>',
  };
  const VIEW_L = { ejercicios: 'Ejercicios', rutina: 'Rutina', diario: 'Diario', menu: 'Menú', progreso: 'Progreso' };
  const views = Object.keys(VIEW_L);
  $('nav').innerHTML = views.map(v => `<button data-nav="${v}">${ICONS[v]}<span>${VIEW_L[v]}</span></button>`).join('');
  $('nav').addEventListener('click', ev => { const b = ev.target.closest('[data-nav]'); if (b) { if (st.back && b.dataset.nav === st.back.view) { goBack(); return; } st.back = null; location.hash = b.dataset.nav; scrollTo(0, 0); } });
  let cur = 'ejercicios';
  function setSub() {
    const d = Store.get(), t = Store.targets();
    const sub = {
      ejercicios: `${EXERCISES[st.ex].name} · ${EXERCISES.length} ejercicios`,
      rutina: `${d.profile.days.length} días de entreno a la semana`,
      diario: 'Lo que comes, valorado según tu objetivo',
      menu: t ? `Menú semanal · ${Math.round(t.kcal)} kcal al día` : 'Menú semanal',
      progreso: 'Peso, medidas y calorías',
    }[cur];
    $('sub').textContent = sub;
  }
  Store.onChange(setSub);
  function route() {
    let v = location.hash.slice(1); if (v === 'nutricion') v = 'menu';
    if (!views.includes(v)) v = 'ejercicios';
    cur = v;
    views.forEach(x => { $('v-' + x).hidden = x !== v; });
    document.querySelectorAll('#nav [data-nav]').forEach(b => b.setAttribute('aria-current', b.dataset.nav === v ? 'true' : 'false'));
    st.visible = v === 'ejercicios';
    setSub();
  }

  // Ayuda (hoja inferior)
  const HELP = {
    ejercicios: ['Ejercicios', ['Elige un ejercicio arriba o fíltralos por material y músculo.', 'La figura repite el movimiento: los músculos principales se encienden en rojo y los secundarios en naranja durante el esfuerzo.', 'Pausa, cambia la velocidad o gira la figura (botones o arrastrando).', 'Toca un músculo para resaltarlo solo a él.', 'Con los botones de los días lo añades a tu rutina.', 'Marca con ★ tus favoritos: la rutina automática los incluye siempre.', 'En «Registro y progresión» apunta el peso y las repeticiones de cada serie: la app te dice si toca subir peso, subir repeticiones, repetir o bajar (doble progresión).']],
    rutina: ['Rutina', ['«Crear rutina automática» monta la semana con tus días, el tiempo de cada día, tu material, tu nivel y tus favoritos. «Deshacer» recupera la anterior.', 'En cada día eliges los minutos que tienes; «Ajustar» quita o añade series para que quepa.', 'Cada tarjeta es un día de entreno (los días se eligen en Progreso).', 'Añade ejercicios, cambia series y repeticiones y ordénalos.', 'Arriba ves la nota de la rutina y qué conviene cambiar: movimientos básicos, empuje y tirón, volumen por músculo, frecuencia, descanso, duración y orden.', 'Cuando falta algo, un botón lo añade por ti; «Optimizar rutina» corrige el volumen, el equilibrio empuje/tirón y el tiempo de una vez (con «Deshacer»).']],
    diario: ['Diario', ['Lo más rápido: en Menú, pulsa «Me lo he comido» en cada comida. Aquí también puedes añadir alimentos con el buscador y ajustar los gramos.', 'Verás calorías, proteínas, hidratos, grasas, fibra y fruta y verdura frente a tu objetivo, con una nota del día.', 'Abajo, la media de los últimos 7 días y el efecto previsto en tu peso.', 'Desde Menú puedes apuntar un día entero del menú generado.']],
    menu: ['Menú', ['Pulsa «Elegir alimentos» y marca los que te gustan y los que no (hay buscador y categorías).', 'Con «Usar solo los alimentos que me gustan», el menú solo usa esos (más aceite, cebolla y tomate).', 'Si falta algún tipo de alimento para una comida, te lo dice.', 'Las cantidades se ajustan a tus calorías y proteína; si un día se queda corto de proteína, añade un cazo de proteína en polvo en la merienda.', 'En cada comida desmarca lo que no hayas comido y pulsa «Me lo he comido» para apuntarlo en el diario.', 'Con «+ Añadir alimento» metes algo tuyo en una comida (un día o todos los días); el resto del menú se ajusta y los totales se recalculan.', 'Incluye recetas y lista de la compra.', '«Subir menú en PDF» lee el menú de tu dietista-nutricionista (en lista o en tabla), lo revisas y la app calcula calorías y macros de cada día y lo compara con tu objetivo. Antes de usarlo verás su nota de cada día y de la semana.', 'Si un día se queda bajo o alto de calorías, corto de proteína, con mucha grasa o poca fruta y verdura, verás qué cambiar (gramos que subir o bajar, alimentos que añadir) y cómo quedaría. Pulsa «Aplicar» para ese día o «Ajustar los días que lo necesitan» para todos; «Deshacer ajuste» lo vuelve a dejar como estaba.']],
    progreso: ['Progreso', ['Rellena tu perfil: objetivo (también perder grasa y ganar músculo a la vez), días exactos de entreno, actividad, nivel, material y comidas al día.', 'Apunta tu peso y tus medidas: verás IMC, grasa estimada y la tendencia.', 'Las calorías y macros objetivo salen de aquí y las usan el Menú y el Diario.', 'Los datos se guardan solo en este dispositivo. Al final tienes «Copia de seguridad»: descarga una copia en un archivo y cárgala en otro móvil (o copia y pega un código).', 'Abajo del todo ves la versión de la app.']],
  };
  function openHelp() {
    const [t, items] = HELP[cur];
    $('hlp').innerHTML = `<div class="hb" data-close></div><div class="hs" role="dialog" aria-modal="true" aria-label="Ayuda: ${t}"><h3>${t}</h3><h4>Cómo funciona</h4><ol>${items.map(x => `<li>${x}</li>`).join('')}</ol>
      <h4>Tus datos</h4><p class="muted">Todo se guarda en este dispositivo, sin cuentas ni anuncios. Los datos de ejemplo se borran desde Progreso.</p>
      <div class="row"><button class="main sp" data-close>Entendido</button></div></div>`;
    $('hlp').hidden = false; $('hlp').querySelector('button').focus();
  }
  $('hlpBtn').addEventListener('click', openHelp);
  $('hlp').addEventListener('click', ev => { if (ev.target.closest('[data-close]')) { $('hlp').hidden = true; $('hlpBtn').focus(); } });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('hlp').hidden) { $('hlp').hidden = true; $('hlpBtn').focus(); } });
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
    render(svg, solve(poseAt(e.keys, u)), { theta: st.theta, work: e.work, effort: st.effort, focus: st.hover || st.focus, equip: e.equip, cz: e.cz, elev: e.elev, lift: e.lift, bench: e.bench });
    requestAnimationFrame(frame);
  }

  drawFilters(); drawTabs(); drawInfo(); drawViews(); drawSpeeds(); drawPlay();
  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
}
