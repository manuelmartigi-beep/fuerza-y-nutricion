import * as S from './store.js';
import { EXERCISES } from './exercises.js';
import { MUSCLES } from './figure.js';
import { analyze, fit, dayMinutes, BY_ID, DAY_NAMES, GROUPS, ceil } from './analisis.js';
import { generate, fitToTime, optimize } from './plan.js';
import { shortAdvice } from './registro.js';

{
  const root = document.getElementById('v-rutina');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
  let openAdd = null, optMsg = null;

  function draw() {
    const d = S.get(), p = d.profile, days = p.days.slice().sort((a, b) => a - b), level = p.level || 'principiante';
    const favs = d.favs || [], mins = p.minutes || {};
    const A = analyze(d.routine, days, level, { minutes: mins, favs, tools: p.tools });
    const maxV = Math.max(A.hi + 6, ...GROUPS.map(m => A.v[m]));
    const pct = x => (x / maxV * 100).toFixed(1);

    const dayCard = day => {
      const list = d.routine[day] || [];
      const rows = list.map((it, i) => {
        const e = BY_ID[it.id]; if (!e) return '';
        return `<li class="rx">
          <a class="rn" href="#ejercicios" data-open="${e.id}"><b>${favs.includes(e.id) ? '<span class="star" title="Favorito">★</span> ' : ''}${esc(e.name)}</b><small>${esc(e.equipLabel)}</small><small class="nx">Próxima: ${esc(shortAdvice(e.id))}</small></a>
          <div class="st" aria-label="Series"><button data-act="dec" data-day="${day}" data-i="${i}" aria-label="Quitar una serie">−</button><span>${it.sets} <small>series</small></span><button data-act="inc" data-day="${day}" data-i="${i}" aria-label="Añadir una serie">+</button></div>
          <label class="rp"><span class="sr">Repeticiones</span><input value="${esc(it.reps)}" data-reps="${day}:${i}" aria-label="Repeticiones de ${esc(e.name)}"></label>
          <div class="mv"><button data-act="up" data-day="${day}" data-i="${i}" aria-label="Subir"${i ? '' : ' disabled'}>↑</button><button data-act="down" data-day="${day}" data-i="${i}" aria-label="Bajar"${i < list.length - 1 ? '' : ' disabled'}>↓</button><button data-act="del" data-day="${day}" data-i="${i}" aria-label="Quitar ${esc(e.name)}">✕</button></div>
        </li>`;
      }).join('');
      const sorted = EXERCISES.slice().sort((a, b) => favs.includes(b.id) - favs.includes(a.id));
      const picker = openAdd === day ? `<div class="pick">${sorted.map(e => { const f = fit(e.id, day, d.routine, days, level, p.tools); const fv = favs.includes(e.id); return `<div class="pk"><button class="fav" data-fav="${e.id}" aria-pressed="${fv}" aria-label="${fv ? 'Quitar de favoritos' : 'Marcar como favorito'}">${fv ? '★' : '☆'}</button><button data-add="${e.id}" data-day="${day}"><span>${esc(e.name)}</span><em class="${f.s}">${esc(f.t)}</em></button></div>`; }).join('')}</div>` : '';
      const m = mins[day] || 45, dur = Math.round(dayMinutes(list));
      const off = list.length && (dur > m + 5 || dur < m - 12);
      return `<section class="card day">
        <div class="ch"><h3>${DAY_NAMES[day]}</h3><span class="muted ${dur > m + 5 ? 'over' : ''}">${list.length} ejercicios · ~${dur} min</span>
          <label class="tm">Tengo<select data-min="${day}">${[20, 30, 40, 45, 60, 75, 90].concat(m).filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b).map(x => `<option value="${x}"${x === m ? ' selected' : ''}>${x} min</option>`).join('')}</select></label>
          ${off ? `<button class="seg sm" data-fit="${day}">Ajustar a ${m} min</button>` : ''}</div>
        <ol class="rlist">${rows || '<li class="small">Sin ejercicios todavía.</li>'}</ol>
        <button class="addb" data-toggle="${day}" aria-expanded="${openAdd === day}">${openAdd === day ? 'Cerrar' : '+ Añadir ejercicio'}</button>
        ${picker}
      </section>`;
    };

    root.innerHTML = `
      <div class="rhead">
        <div class="sp"><h2>Mi rutina semanal</h2><p class="muted">Elige los ejercicios de cada día. La app revisa al momento si la rutina está equilibrada. Los días se cambian en <a href="#progreso">Mi progreso</a>.</p></div>
        <label class="lvl">Tu nivel<select id="level">${Object.keys(S.LEVELS).map(k => `<option value="${k}"${level === k ? ' selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select></label>
      </div>
      <section class="card auto">
        <div><h2>Rutina automática</h2><p class="small">Con tus ${days.length} días, el tiempo de cada día, tu material (${p.tools.map(t => S.TOOLS[t].toLowerCase()).concat('peso corporal').join(', ')}) y tus ${favs.length} favoritos${favs.length ? ` (${favs.map(id => BY_ID[id]?.name).filter(Boolean).map(esc).join(', ')})` : ''}. ${days.length <= 3 ? 'Cuerpo completo cada día.' : days.length === 4 ? 'Torso y pierna alternos.' : 'Empuje, tirón y pierna.'}</p></div>
        <div class="row"><button class="main" id="gen"${days.length ? '' : ' disabled'}>Crear rutina automática</button>${d.routinePrev ? '<button class="seg" id="undo">Deshacer</button>' : ''}</div>
      </section>
      <div class="rgrid">
        <div class="rdays">${days.length ? days.map(dayCard).join('') : '<section class="card"><p>Marca tus días de entreno en <a href="#progreso">Mi progreso</a>.</p></section>'}</div>
        <section class="card ana">
          <div class="score ${A.score >= 85 ? 'good' : A.score >= 65 ? 'mid' : 'low'}"><b>${A.score}</b><div><h3>${A.verdict}</h3><p class="small">Revisión de la rutina según criterios generales de entrenamiento de fuerza.</p></div></div>
          ${A.checks.some(c => c.status === 'warn' || c.status === 'bad') && days.length ? `<div class="optb"><button class="main" data-optim>Optimizar rutina</button><span class="small">Ajusta series y ejercicios para corregir los avisos, sin pasarse de tu tiempo. Se puede deshacer.</span></div>` : ''}
          ${optMsg ? `<div class="optmsg"><b>${optMsg.changes.length ? 'Cambios aplicados' : 'Tu rutina ya está lo más equilibrada posible en tu tiempo'}</b>${optMsg.changes.length ? `<ul>${optMsg.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}${optMsg.short.length ? `<p class="small">${optMsg.changes.length ? 'He repartido tus minutos para que todos los grupos queden parejos. ' : ''}Aun así, ${esc(optMsg.short.map(m => MUSCLES[m].name.toLowerCase()).join(', '))} ${optMsg.short.length > 1 ? 'quedan' : 'queda'} algo por debajo del mínimo: en ${esc(optMsg.mins)} no caben más series sin quitárselas a otro grupo que ya va justo. Para llegar, sube unos minutos o añade un día.</p>` : ''}${d.routinePrev ? '<button class="seg sm" id="undo">Deshacer</button>' : ''}</div>` : ''}
          <ul class="checks">${A.checks.map(c => `<li class="s-${c.status}"><i>${ICON[c.status]}</i><div><b>${esc(c.title)}</b><p>${esc(c.detail)}</p>${c.fix ? (c.fix.opt ? `<button class="main" data-optim>${esc(c.fix.label)}</button>` : c.fix.fit != null ? `<button class="main" data-fit="${c.fix.fit}">${esc(c.fix.label)}</button>` : `<button class="main" data-add="${c.fix.id}" data-day="${c.fix.day}">${esc(c.fix.label)}</button>`) : ''}</div></li>`).join('')}</ul>
          <h2 style="margin-top:14px">Series semanales por músculo</h2>
          <p class="small">Zona verde: ${A.lo}–${A.hi} series (nivel ${level}). Las secundarias cuentan como media serie.</p>
          <div class="vol">${GROUPS.map(m => `<div class="vr"><span>${esc(MUSCLES[m].name)}</span><div class="vt"><s style="left:${pct(A.lo)}%;width:${(pct(A.hi) - pct(A.lo)).toFixed(1)}%"></s><i class="${A.v[m] < A.lo ? 'lo' : A.v[m] > ceil(m, A.hi) ? 'hi' : ''}" style="width:${pct(A.v[m])}%"></i></div><b>${A.v[m].toLocaleString('es-ES', { maximumFractionDigits: 1 })}</b></div>`).join('')}</div>
        </section>
      </div>`;
  }

  root.addEventListener('click', ev => {
    const b = ev.target.closest('button,[data-open]'); if (!b) return;
    if (b.dataset.open) { root.dispatchEvent(new CustomEvent('open-exercise', { bubbles: true, detail: { id: b.dataset.open, back: { view: 'rutina', y: scrollY, label: 'Volver a la rutina' } } })); return; }
    if (b.dataset.optim != null) {
      const d0 = S.get(), p = d0.profile;
      const R = optimize(d0.routine, { days: p.days, minutes: p.minutes, level: p.level, tools: p.tools, favs: d0.favs || [] });
      const tot = Math.round(p.days.reduce((a, d) => a + ((p.minutes || {})[d] || 45), 0));
      optMsg = { changes: R.changes, short: R.short, mins: `${tot} min a la semana` };
      S.set(d => { if (R.changes.length) { d.routinePrev = JSON.parse(JSON.stringify(d.routine)); d.routine = R.routine; } });
      return;
    }
    if (b.id === 'gen') { optMsg = null; S.set(d => { d.routinePrev = JSON.parse(JSON.stringify(d.routine)); d.routine = generate({ days: d.profile.days, minutes: d.profile.minutes, level: d.profile.level, tools: d.profile.tools, favs: d.favs }); }); return; }
    if (b.id === 'undo') { optMsg = null; S.set(d => { d.routine = d.routinePrev; delete d.routinePrev; }); return; }
    if (b.dataset.fav) { const id = b.dataset.fav; S.set(d => { const f = new Set(d.favs); f.has(id) ? f.delete(id) : f.add(id); d.favs = [...f]; }); return; }
    if (b.dataset.fit != null) { const day = +b.dataset.fit; S.set(d => { d.routine[day] = fitToTime(d.routine[day] || [], d.profile.minutes[day] || 45, d.profile.level, d.favs); }); return; }
    if (b.dataset.toggle != null) { const day = +b.dataset.toggle; openAdd = openAdd === day ? null : day; draw(); return; }
    if (b.dataset.add) {
      const e = BY_ID[b.dataset.add], day = +b.dataset.day;
      S.set(d => { (d.routine[day] ||= []).push({ id: e.id, sets: e.sets, reps: e.reps }); });
      return;
    }
    const act = b.dataset.act; if (!act) return;
    const day = +b.dataset.day, i = +b.dataset.i;
    S.set(d => {
      const l = d.routine[day];
      if (act === 'inc') l[i].sets = Math.min(8, l[i].sets + 1);
      if (act === 'dec') l[i].sets = Math.max(1, l[i].sets - 1);
      if (act === 'del') l.splice(i, 1);
      if (act === 'up' && i) [l[i - 1], l[i]] = [l[i], l[i - 1]];
      if (act === 'down' && i < l.length - 1) [l[i + 1], l[i]] = [l[i], l[i + 1]];
    });
  });
  root.addEventListener('change', ev => {
    if (ev.target.id === 'level') S.set(d => { d.profile.level = ev.target.value; });
    if (ev.target.dataset.min) { const day = +ev.target.dataset.min; S.set(d => { d.profile.minutes[day] = +ev.target.value; }); }
    const r = ev.target.dataset.reps;
    if (r) { const [day, i] = r.split(':').map(Number); S.set(d => { d.routine[day][i].reps = ev.target.value.slice(0, 20); }); }
  });

  S.onChange(draw);
  draw();
}
