import * as S from './store.js';
import { EXERCISES } from './exercises.js';
import { MUSCLES } from './figure.js';
import { analyze, fit, dayMinutes, BY_ID, DAY_NAMES, GROUPS } from './analisis.js';

{
  const root = document.getElementById('v-rutina');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
  let openAdd = null;

  function draw() {
    const d = S.get(), days = d.profile.days.slice().sort((a, b) => a - b), level = d.profile.level || 'principiante';
    const A = analyze(d.routine, days, level);
    const maxV = Math.max(A.hi + 6, ...GROUPS.map(m => A.v[m]));
    const pct = x => (x / maxV * 100).toFixed(1);

    const dayCard = day => {
      const list = d.routine[day] || [];
      const rows = list.map((it, i) => {
        const e = BY_ID[it.id]; if (!e) return '';
        return `<li class="rx">
          <a class="rn" href="#ejercicios" data-open="${e.id}"><b>${esc(e.name)}</b><small>${esc(e.equipLabel)}</small></a>
          <div class="st" aria-label="Series"><button data-act="dec" data-day="${day}" data-i="${i}" aria-label="Quitar una serie">−</button><span>${it.sets} <small>series</small></span><button data-act="inc" data-day="${day}" data-i="${i}" aria-label="Añadir una serie">+</button></div>
          <label class="rp"><span class="sr">Repeticiones</span><input value="${esc(it.reps)}" data-reps="${day}:${i}" aria-label="Repeticiones de ${esc(e.name)}"></label>
          <div class="mv"><button data-act="up" data-day="${day}" data-i="${i}" aria-label="Subir"${i ? '' : ' disabled'}>↑</button><button data-act="down" data-day="${day}" data-i="${i}" aria-label="Bajar"${i < list.length - 1 ? '' : ' disabled'}>↓</button><button data-act="del" data-day="${day}" data-i="${i}" aria-label="Quitar ${esc(e.name)}">✕</button></div>
        </li>`;
      }).join('');
      const picker = openAdd === day ? `<div class="pick">${EXERCISES.map(e => { const f = fit(e.id, day, d.routine, days, level); return `<button data-add="${e.id}" data-day="${day}"><span>${esc(e.name)}</span><em class="${f.s}">${esc(f.t)}</em></button>`; }).join('')}</div>` : '';
      return `<section class="card day">
        <div class="ch"><h3>${DAY_NAMES[day]}</h3><span class="muted">${list.length} ejercicios · ~${Math.round(dayMinutes(list))} min</span></div>
        <ol class="rlist">${rows || '<li class="small">Sin ejercicios todavía.</li>'}</ol>
        <button class="addb" data-toggle="${day}" aria-expanded="${openAdd === day}">${openAdd === day ? 'Cerrar' : '+ Añadir ejercicio'}</button>
        ${picker}
      </section>`;
    };

    root.innerHTML = `
      <div class="rhead">
        <div class="sp"><h2>Mi rutina semanal</h2><p class="muted">Elige los ejercicios de cada día. La app revisa al momento si la rutina está equilibrada. Los días se cambian en <a href="#progreso">Mi progreso</a>.</p></div>
        <label class="lvl">Tu nivel<select id="level"><option value="principiante"${level === 'principiante' ? ' selected' : ''}>Principiante</option><option value="intermedio"${level === 'intermedio' ? ' selected' : ''}>Intermedio</option></select></label>
      </div>
      <div class="rgrid">
        <div class="rdays">${days.length ? days.map(dayCard).join('') : '<section class="card"><p>Marca tus días de entreno en <a href="#progreso">Mi progreso</a>.</p></section>'}</div>
        <section class="card ana">
          <div class="score ${A.score >= 85 ? 'good' : A.score >= 65 ? 'mid' : 'low'}"><b>${A.score}</b><div><h3>${A.verdict}</h3><p class="small">Revisión de la rutina según criterios generales de entrenamiento de fuerza.</p></div></div>
          <ul class="checks">${A.checks.map(c => `<li class="s-${c.status}"><i>${ICON[c.status]}</i><div><b>${esc(c.title)}</b><p>${esc(c.detail)}</p>${c.fix ? `<button class="main" data-add="${c.fix.id}" data-day="${c.fix.day}">${esc(c.fix.label)}</button>` : ''}</div></li>`).join('')}</ul>
          <h2 style="margin-top:14px">Series semanales por músculo</h2>
          <p class="small">Zona verde: ${A.lo}–${A.hi} series (nivel ${level}). Las secundarias cuentan como media serie.</p>
          <div class="vol">${GROUPS.map(m => `<div class="vr"><span>${esc(MUSCLES[m].name)}</span><div class="vt"><s style="left:${pct(A.lo)}%;width:${(pct(A.hi) - pct(A.lo)).toFixed(1)}%"></s><i class="${A.v[m] < A.lo ? 'lo' : A.v[m] > A.hi + 4 ? 'hi' : ''}" style="width:${pct(A.v[m])}%"></i></div><b>${A.v[m].toLocaleString('es-ES', { maximumFractionDigits: 1 })}</b></div>`).join('')}</div>
        </section>
      </div>`;
  }

  root.addEventListener('click', ev => {
    const b = ev.target.closest('button,[data-open]'); if (!b) return;
    if (b.dataset.open) { root.dispatchEvent(new CustomEvent('open-exercise', { bubbles: true, detail: b.dataset.open })); return; }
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
    const r = ev.target.dataset.reps;
    if (r) { const [day, i] = r.split(':').map(Number); S.set(d => { d.routine[day][i].reps = ev.target.value.slice(0, 20); }); }
  });

  S.onChange(draw);
  draw();
}
