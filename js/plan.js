// Crea rutinas automáticas y las ajusta al tiempo de cada día.
// Reglas: hasta 3 días, cuerpo completo; 4 días, torso / pierna; 5 o más, empuje / tirón / pierna.
// Los favoritos entran siempre al menos una vez por semana.
import { EXERCISES } from './exercises.js';
import { BY_ID, dayMinutes, volume, RANGE, GROUPS, ceil } from './analisis.js';

const ORDER = { potencia: 0, compuesto: 1, aislamiento: 2, core: 3 };
export const sortDay = list => list.slice().sort((a, b) => ORDER[BY_ID[a.id].kind] - ORDER[BY_ID[b.id].kind]);

const MAX_SETS = { principiante: 4, intermedio: 5, avanzado: 5 };

// Ajusta las series (y si hace falta, los ejercicios) para que el día quepa en `budget` minutos.
export function fitToTime(list, budget, level = 'principiante', favs = []) {
  let l = list.map(it => ({ ...it }));
  if (!l.length || !budget) return l;
  const kind = it => BY_ID[it.id]?.kind;
  const small = it => kind(it) === 'aislamiento' || kind(it) === 'core';
  const extra = it => kind(it) === 'aislamiento' && !favs.includes(it.id);
  let guard = 60;
  while (dayMinutes(l) > budget + 1 && guard--) {
    // 1) bajar a 2 series los ejercicios pequeños
    let i = l.map((it, k) => k).reverse().find(k => small(l[k]) && l[k].sets > 2);
    if (i != null) { l[i].sets--; continue; }
    // 2) bajar a 2 series los grandes, empezando por el que más tenga
    const big = l.map((it, k) => k).filter(k => !small(l[k]) && l[k].sets > 2).sort((a, b) => l[b].sets - l[a].sets);
    // 3) antes de bajar los grandes de 3 a 2, quitar los accesorios (brazo, hombro, gemelo) que no sean favoritos
    i = l.map((it, k) => k).reverse().find(k => extra(l[k]));
    if (big.length && l[big[0]].sets > 3) { l[big[0]].sets--; continue; }
    if (i != null && l.length > 2) { l.splice(i, 1); continue; }
    if (big.length) { l[big[0]].sets--; continue; }
    // 4) quitar el último que no sea favorito
    i = l.map((it, k) => k).reverse().find(k => !favs.includes(l[k].id));
    if (l.length > 1 && i != null) { l.splice(i, 1); continue; }
    break;
  }
  const max = MAX_SETS[level] || 4;
  guard = 40;
  while (guard--) {
    // con tiempo libre, una serie más al ejercicio grande con menos series (y luego a los pequeños)
    const cand = l.map((it, k) => k).filter(k => l[k].sets < (small(l[k]) ? 4 : max))
      .sort((a, b) => (small(l[a]) - small(l[b])) || (l[a].sets - l[b].sets) || (a - b))[0];
    if (cand == null) break;
    const t = l.map(it => ({ ...it })); t[cand].sets++;
    if (dayMinutes(t) > budget) break;
    l = t;
  }
  return l;
}

const has = (e, tools) => e.tools.includes('bw') || e.tools.some(t => tools.includes(t));

// Plantillas de cada tipo de día: patrón y, si hace falta, el músculo que debe trabajar.
const T = {
  fullA: ['rodilla', 'empuje-h', 'tiron-h', 'bisagra', 'core', 'hombro', 'brazos'],
  fullB: ['bisagra', 'empuje-v', 'tiron-h', 'rodilla', 'core', 'brazos', 'gemelo'],
  fullC: ['rodilla', 'empuje-h', 'tiron-h', 'bisagra', 'core', 'brazos', 'hombro'],
  upper: ['empuje-h', 'tiron-h', 'empuje-v', 'tiron-h', 'hombro', 'brazos:biceps', 'brazos:triceps', 'core'],
  lower: ['rodilla', 'bisagra', 'rodilla', 'bisagra', 'gemelo', 'core'],
  push: ['empuje-h', 'empuje-v', 'hombro', 'brazos:triceps', 'core'],
  pull: ['tiron-h', 'tiron-h', 'brazos:biceps', 'hombro', 'core'],
  legs: ['rodilla', 'bisagra', 'rodilla', 'gemelo', 'core'],
};
const splitFor = n => n <= 3 ? ['fullA', 'fullB', 'fullC'] : n === 4 ? ['upper', 'lower', 'upper', 'lower'] : ['push', 'pull', 'legs', 'upper', 'lower', 'push', 'pull'];

export function generate({ days, minutes = {}, level = 'principiante', tools = ['db', 'kb'], favs = [] }) {
  const pool = EXERCISES.filter(e => has(e, tools));
  const okLevel = e => level !== 'principiante' || e.level === 'Principiante' || favs.includes(e.id);
  const split = splitFor(days.length);
  const used = {};               // veces que se ha usado cada ejercicio en la semana, para variar
  const routine = {};
  days.forEach((day, n) => {
    const list = [];
    for (const slot of T[split[n % split.length]]) {
      const [pat, mus] = slot.split(':');
      const cands = pool.filter(e => e.pattern === pat && (!mus || e.work[mus] === 'p') && !list.some(it => it.id === e.id));
      if (!cands.length) {
        // sin otro ejercicio de ese patrón: una serie más al que ya está
        const same = list.find(it => BY_ID[it.id].pattern === pat); if (same) same.sets++;
        continue;
      }
      const score = e => (favs.includes(e.id) ? (used[e.id] ? -1 : -10) : 0) + (okLevel(e) ? 0 : 6) + (used[e.id] || 0) * 2;
      const e = cands.slice().sort((a, b) => score(a) - score(b))[0];
      used[e.id] = (used[e.id] || 0) + 1;
      list.push({ id: e.id, sets: e.sets + (level === 'avanzado' && e.kind !== 'core' ? 1 : 0), reps: e.reps });
    }
    routine[day] = list;
  });
  // favoritos que no hayan entrado: al día con menos tiempo ocupado
  for (const id of favs) {
    const e = BY_ID[id];
    if (!e || !has(e, tools) || days.some(d => routine[d].some(it => it.id === id))) continue;
    const d = days.slice().sort((a, b) => dayMinutes(routine[a]) / (minutes[a] || 45) - dayMinutes(routine[b]) / (minutes[b] || 45))[0];
    if (d == null) break;
    routine[d].push({ id, sets: e.sets, reps: e.reps });
  }
  for (const d of days) routine[d] = fitToTime(sortDay(routine[d]), minutes[d] || 45, level, favs);
  // sin pasarse de volumen semanal: quitar series donde sobran
  const [lo, hi] = RANGE[level] || RANGE.principiante, done = new Set();
  // no quitar series a un ejercicio si deja corto otro músculo que trabaja como principal
  const keep = (it, v) => Object.entries(BY_ID[it.id].work).some(([m, l]) => l === 'p' && GROUPS.includes(m) && v[m] - 1 < lo);
  for (let guard = 120; guard--;) {
    const { v } = volume(routine, days);
    const m = GROUPS.find(g => !done.has(g) && v[g] > ceil(g, hi) - 1); if (!m) break;
    const all = days.flatMap(d => routine[d]).filter(it => BY_ID[it.id].work[m] && it.sets > 2 && !keep(it, v))
      .sort((a, b) => (BY_ID[a.id].work[m] === 'p') - (BY_ID[b.id].work[m] === 'p') ? (BY_ID[b.id].work[m] === 'p') - (BY_ID[a.id].work[m] === 'p') : b.sets - a.sets);
    if (!all.length) { done.add(m); continue; }
    all[0].sets--;
  }
  // al menos tantas series de tirón como de empuje
  const pat = p => days.flatMap(d => routine[d]).filter(it => BY_ID[it.id].pattern === p);
  for (let guard = 20; guard--;) {
    const push = [...pat('empuje-h'), ...pat('empuje-v')], pull = pat('tiron-h');
    const np = push.reduce((a, x) => a + x.sets, 0), nl = pull.reduce((a, x) => a + x.sets, 0);
    if (!pull.length || nl >= np * .85) break;
    const up = pull.filter(x => x.sets < (MAX_SETS[level] || 4)).sort((a, b) => a.sets - b.sets)[0];
    if (up) { up.sets++; continue; }
    const vv = volume(routine, days).v;
    const down = push.filter(x => x.sets > 2 && !keep(x, vv)).sort((a, b) => b.sets - a.sets)[0];
    if (down) { down.sets--; continue; }
    break;
  }
  return routine;
}
