// Crea rutinas automáticas y las ajusta al tiempo de cada día.
// Reglas: hasta 3 días, cuerpo completo; 4 días, torso / pierna; 5 o más, empuje / tirón / pierna.
// Los favoritos entran siempre al menos una vez por semana.
import { EXERCISES, available } from './exercises.js';
import { BY_ID, dayMinutes, volume, RANGE, GROUPS, ceil, analyze } from './analisis.js';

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

  function fill() {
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
      if (!placed) {
        // c) sin minutos libres: quitar series a lo que va sobrado y dárselas a lo que va corto
        const t = rebalance(R, m);
        if (t) { R[t.d] = t.list; changes.push(...t.log); } else stuck.add(m);
      }
    }
  }
  fill();
  // equilibrio: lista ordenada de volumen relativo de cada grupo (se compara de menor a mayor)
  function balance(Rx) { const { v } = volume(Rx, days); return GROUPS.map(g => v[g] / lo).sort((a, b) => a - b); }
  function better(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] > b[i] + 1e-9) return true; if (a[i] < b[i] - 1e-9) return false; } return false; }
  function rebalance(Rx, m) {
    const base = balance(Rx); let best = null;
    for (const d of days) {
      let list = Rx[d].map(x => ({ ...x })); const log = [];
      for (let step = 0; step < 4; step++) {
        const vNow = volume({ ...Rx, [d]: list }, days).v;
        // donante: la serie cuyo músculo principal va más sobrado (y no es el que falta)
        const donors = list.map((it, k) => ({ it, k, e: BY_ID[it.id] })).filter(({ it, e }) => e && e.work[m] !== 'p' && (it.sets > 2 || (it.sets === 2 && !favs.includes(it.id))))
          .map(o => ({ ...o, room: Math.min(...Object.entries(o.e.work).filter(([g, l]) => l === 'p' && GROUPS.includes(g)).map(([g]) => vNow[g] - vNow[m])) }))
          .filter(o => o.room >= 2).sort((a, b) => b.room - a.room);
        if (!donors.length) break;
        const o = donors[0];
        if (o.it.sets > 2) { o.it.sets--; log.push(`−1 serie de ${o.e.name} el ${DN[d]}`); }
        else { list.splice(o.k, 1); log.push(`Quitado ${o.e.name} el ${DN[d]}`); }
        // intentar meter volumen para m en el hueco liberado
        const up = list.map((it, k) => ({ it, k })).filter(({ it }) => BY_ID[it.id]?.work[m] === 'p' && it.sets < max).sort((a, b) => a.it.sets - b.it.sets)[0];
        let trial = null, msg = '';
        if (up) { const l2 = list.map((x, j) => j === up.k ? { ...x, sets: x.sets + 1 } : x); if (fits(d, l2)) { trial = l2; msg = `+1 serie de ${BY_ID[up.it.id].name} el ${DN[d]}`; } }
        if (!trial) {
          const e = EXERCISES.filter(x => x.work[m] === 'p' && available(x, tools) && okLevel(x) && !list.some(it => it.id === x.id)).sort((a, b) => (favs.includes(b.id) - favs.includes(a.id)) || (a.kind === 'compuesto' ? -1 : 1))[0];
          if (e && list.length < 7) { const l2 = sortDay([...list, { id: e.id, sets: 2, reps: e.reps }]); if (fits(d, l2)) { trial = l2; msg = `Añadido ${e.name} (2 series) el ${DN[d]}`; } }
        }
        if (trial) {
          const bal = balance({ ...Rx, [d]: trial });
          if (better(bal, base) && (!best || better(bal, best.bal))) best = { d, list: trial, log: [...log, msg], bal };
          break;
        }
      }
    }
    return best;
  }
  // d) quitar volumen donde sobra
  function trim() {
    const done = new Set();
    for (let guard = 60; guard--;) {
      const { v } = volume(R, days);
      const m = GROUPS.find(g => !done.has(g) && v[g] > ceil(g, hi)); if (!m) break;
      // la serie que menos daño hace: la de un ejercicio cuyos otros músculos van más sobrados
      const room = x => Math.min(99, ...Object.entries(BY_ID[x.id].work).filter(([g, l]) => l === 'p' && GROUPS.includes(g) && g !== m).map(([g]) => v[g] - lo));
      const pool = days.flatMap(d => R[d].map((x, k) => ({ d, k, x }))).filter(({ x }) => BY_ID[x.id]?.work[m] && room(x) >= 1);
      const prim = pool.filter(({ x }) => BY_ID[x.id].work[m] === 'p');
      const it = prim.filter(({ x }) => x.sets > 2).sort((a, b) => room(b.x) - room(a.x) || b.x.sets - a.x.sets)[0];
      if (it) { it.x.sets--; changes.push(`−1 serie de ${BY_ID[it.x.id].name}`); continue; }
      const rm = prim.filter(({ d, x }) => !favs.includes(x.id) && R[d].length > 3).sort((a, b) => room(b.x) - room(a.x))[0];
      if (rm) { R[rm.d].splice(rm.k, 1); changes.push(`Quitado ${BY_ID[rm.x.id].name} el ${DN[rm.d]}`); continue; }
      const sec = pool.filter(({ x }) => x.sets > 2 && BY_ID[x.id].pattern !== 'tiron-h').sort((a, b) => room(b.x) - room(a.x))[0];
      if (sec) { sec.x.sets--; changes.push(`−1 serie de ${BY_ID[sec.x.id].name}`); continue; }
      done.add(m);
    }
  }
  trim();
  // e) tirón al menos al nivel del empuje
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
    // sin tiempo: quitar series a lo que vaya sobrado un día y dárselas al tirón ese día
    {
      let done2 = null;
      const rowE = EXERCISES.filter(e => e.pattern === 'tiron-h' && available(e, tools) && okLevel(e));
      for (const d of days) {
        let list = R[d].map(y => ({ ...y })); const log = [];
        for (let step = 0; step < 3 && !done2; step++) {
          const vv = volume({ ...R, [d]: list }, days).v;
          const k = list.findIndex(y => !['empuje-h', 'empuje-v', 'tiron-h'].includes(BY_ID[y.id]?.pattern) && (y.sets > 2 || (y.sets === 2 && !favs.includes(y.id) && list.length > 3)) && Object.entries(BY_ID[y.id].work).every(([g, l]) => l !== 'p' || !GROUPS.includes(g) || vv[g] - (y.sets > 2 ? 1 : 2) >= lo));
          if (k < 0) break;
          if (list[k].sets > 2) { log.push(`−1 serie de ${BY_ID[list[k].id].name} el ${DN[d]}`); list[k].sets--; }
          else { log.push(`Quitado ${BY_ID[list[k].id].name} el ${DN[d]}`); list.splice(k, 1); }
          const pk = list.findIndex(y => BY_ID[y.id]?.pattern === 'tiron-h' && y.sets < max);
          if (pk >= 0) { const t = list.map((y, j) => j === pk ? { ...y, sets: y.sets + 1 } : y); if (fits(d, t)) { done2 = { d, t, log: [...log, `+1 serie de ${BY_ID[list[pk].id].name} el ${DN[d]}`] }; break; } }
          const ne = rowE.find(e => !list.some(y => y.id === e.id));
          if (ne && pk < 0) { const t = sortDay([...list, { id: ne.id, sets: 2, reps: ne.reps }]); if (fits(d, t)) { done2 = { d, t, log: [...log, `Añadido ${ne.name} (2 series) el ${DN[d]}`] }; break; } }
        }
        if (done2) break;
      }
      if (done2) { R[done2.d] = done2.t; changes.push(...done2.log); continue; }
    }
    // sin tiempo para más tirón: una serie menos de empuje
    const vv = volume(R, days).v;
    const down = push.filter(x => x.it.sets > 2 && !Object.entries(BY_ID[x.it.id].work).some(([g, l]) => l === 'p' && GROUPS.includes(g) && vv[g] - 1 < lo)).sort((a, b) => b.it.sets - a.it.sets)[0];
    if (down) { down.it.sets--; changes.push(`−1 serie de ${BY_ID[down.it.id].name}`); continue; }
    break;
  }
  fill();
  trim();
  // f) orden: grandes primero
  for (const d of days) R[d] = sortDay(R[d]);
  // resumen de cambios (agrupa las series sueltas)
  const count = {};
  for (const c of changes) count[c] = (count[c] || 0) + 1;
  const summary = Object.entries(count).map(([c, n]) => n > 1 && c.startsWith('+1') ? c.replace('+1 serie', `+${n} series`) : n > 1 && c.startsWith('−1') ? c.replace('−1 serie', `−${n} series`) : c);
  // nunca empeorar la nota: si el resultado puntúa menos, se queda como estaba
  const sc = r => analyze(r, days, level, { minutes, favs, tools }).score;
  const keepOld = sc(R) < sc(routine);
  const { v } = volume(keepOld ? routine : R, days);
  const short = GROUPS.filter(g => v[g] < lo);
  return keepOld ? { routine, changes: [], short } : { routine: R, changes: summary, short };
}
