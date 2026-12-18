// Crea rutinas automáticas y las ajusta al tiempo de cada día.
// Reglas: hasta 3 días, cuerpo completo; 4 días, torso / pierna; 5 o más, empuje / tirón / pierna.
// Los favoritos entran siempre al menos una vez por semana.
import { EXERCISES, available } from './exercises.js';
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

const has = available;

// Plantillas de cada tipo de día: patrón y, si hace falta, el músculo que debe trabajar.
const T = {
  fullA: ['rodilla', 'empuje-h', 'tiron-h', 'bisagra', 'core', 'hombro', 'brazos'],
  fullB: ['bisagra', 'empuje-v', 'tiron-h', 'rodilla', 'core', 'brazos', 'gemelo'],
  fullC: ['rodilla', 'empuje-h', 'tiron-h', 'bisagra', 'core', 'brazos', 'hombro'],
  upper: ['empuje-h', 'tiron-h', 'empuje-v', 'tiron-h', 'pecho', 'brazos:biceps', 'brazos:triceps', 'core'],
  lower: ['rodilla', 'bisagra', 'rodilla', 'bisagra', 'gemelo', 'core'],
  push: ['empuje-h', 'empuje-h', 'empuje-v', 'pecho', 'brazos:triceps', 'core'],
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

// Optimiza la rutina que ya tienes: sube el volumen de los músculos que se quedan cortos
// (primero más series a lo que ya haces, luego un ejercicio nuevo donde quepa), baja el que
// sobra, equilibra empuje y tirón y respeta el tiempo de cada día. Devuelve la rutina y los cambios.
export function optimize(routine, { days, minutes = {}, level = 'principiante', tools = ['db', 'kb'], favs = [] }) {
  const R = JSON.parse(JSON.stringify(routine)), changes = [];
  const DN = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const [lo, hi] = RANGE[level] || RANGE.principiante, max = MAX_SETS[level] || 4;
  const budget = d => minutes[d] || 45;
  const fits = (d, list) => dayMinutes(list) <= budget(d) + 2;
  const okLevel = e => level !== 'principiante' || e.level === 'Principiante' || favs.includes(e.id);
  for (const d of days) R[d] ||= [];
  // 0) días que no caben: ajustar primero
  for (const d of days) if (!fits(d, R[d])) { R[d] = fitToTime(R[d], budget(d), level, favs); changes.push(`Ajustado el ${DN[d]} a ${budget(d)} min`); }

  const stuck = new Set();
  for (let guard = 80; guard--;) {
    const { v } = volume(R, days);
    const m = GROUPS.filter(g => !stuck.has(g) && v[g] < lo).sort((a, b) => (v[a] - lo) - (v[b] - lo))[0];
    if (!m) break;
    // a) una serie más a un ejercicio que ya lo trabaja como principal, en un día con tiempo
    const opts = days.flatMap(d => R[d].map((it, k) => ({ d, k, it }))).filter(({ d, k, it }) => BY_ID[it.id]?.work[m] === 'p' && it.sets < max && fits(d, R[d].map((x, j) => j === k ? { ...x, sets: x.sets + 1 } : x)))
      .sort((a, b) => a.it.sets - b.it.sets);
    if (opts.length) { const o = opts[0]; o.it.sets++; changes.push(`+1 serie de ${BY_ID[o.it.id].name} el ${DN[o.d]}`); continue; }
    // b) un ejercicio nuevo para ese músculo en el día con más tiempo libre
    const cands = EXERCISES.filter(e => e.work[m] === 'p' && available(e, tools) && okLevel(e)).sort((a, b) => (favs.includes(b.id) - favs.includes(a.id)) || (a.kind === 'compuesto' ? -1 : 1));
    let placed = false;
    const byFree = days.slice().sort((a, b) => (budget(b) - dayMinutes(R[b])) - (budget(a) - dayMinutes(R[a])));
    for (const e of cands) {
      for (const d of byFree) {
        if (R[d].some(it => it.id === e.id) || R[d].length >= 7) continue;
        for (const sets of [e.sets, 2]) {
          const trial = sortDay([...R[d], { id: e.id, sets, reps: e.reps }]);
          if (fits(d, trial)) { R[d] = trial; changes.push(`Añadido ${e.name} (${sets} series) el ${DN[d]}`); placed = true; break; }
        }
        if (placed) break;
      }
      if (placed) break;
    }
    if (!placed) stuck.add(m);
  }
  // c) quitar volumen donde sobra
  const done = new Set();
  for (let guard = 60; guard--;) {
    const { v } = volume(R, days);
    const m = GROUPS.find(g => !done.has(g) && v[g] > ceil(g, hi)); if (!m) break;
    const it = days.flatMap(d => R[d]).filter(x => BY_ID[x.id]?.work[m] === 'p' && x.sets > 2).sort((a, b) => b.sets - a.sets)[0];
    if (!it) { done.add(m); continue; }
    it.sets--; changes.push(`−1 serie de ${BY_ID[it.id].name}`);
  }
  // d) tirón al menos al nivel del empuje
  for (let guard = 12; guard--;) {
    const all = days.flatMap(d => R[d].map(it => ({ d, it })));
    const pat = p => all.filter(x => BY_ID[x.it.id]?.pattern === p);
    const push = [...pat('empuje-h'), ...pat('empuje-v')], pull = pat('tiron-h');
    const np = push.reduce((a, x) => a + x.it.sets, 0), nl = pull.reduce((a, x) => a + x.it.sets, 0);
    if (!np || nl >= np * .8) break;
    const up = pull.filter(x => x.it.sets < max && fits(x.d, R[x.d].map(y => y === x.it ? { ...y, sets: y.sets + 1 } : y))).sort((a, b) => a.it.sets - b.it.sets)[0];
    if (up) { up.it.sets++; changes.push(`+1 serie de ${BY_ID[up.it.id].name} el ${DN[up.d]}`); continue; }
    const row = EXERCISES.find(e => e.pattern === 'tiron-h' && available(e, tools));
    const d = days.find(dd => !R[dd].some(it => BY_ID[it.id]?.pattern === 'tiron-h') && fits(dd, [...R[dd], { id: row.id, sets: 3 }]));
    if (row && d != null) { R[d] = sortDay([...R[d], { id: row.id, sets: 3, reps: row.reps }]); changes.push(`Añadido ${row.name} el ${DN[d]}`); continue; }
    // sin tiempo para más tirón: una serie menos de empuje
    const vv = volume(R, days).v;
    const down = push.filter(x => x.it.sets > 2 && !Object.entries(BY_ID[x.it.id].work).some(([g, l]) => l === 'p' && GROUPS.includes(g) && vv[g] - 1 < lo)).sort((a, b) => b.it.sets - a.it.sets)[0];
    if (down) { down.it.sets--; changes.push(`−1 serie de ${BY_ID[down.it.id].name}`); continue; }
    break;
  }
  // e) orden: grandes primero
  for (const d of days) R[d] = sortDay(R[d]);
  // resumen de cambios (agrupa las series sueltas)
  const count = {};
  for (const c of changes) count[c] = (count[c] || 0) + 1;
  const summary = Object.entries(count).map(([c, n]) => n > 1 && c.startsWith('+1') ? c.replace('+1 serie', `+${n} series`) : n > 1 && c.startsWith('−1') ? c.replace('−1 serie', `−${n} series`) : c);
  const { v } = volume(R, days);
  const short = GROUPS.filter(g => v[g] < lo);
  return { routine: R, changes: summary, short };
}
