// Analiza una rutina semanal y dice si está equilibrada, con propuestas para arreglarla.
// Criterios generales de programación de fuerza (volumen semanal por músculo, frecuencia 2×,
// equilibrio empuje/tirón, patrones básicos de movimiento, recuperación, duración y orden).
import { EXERCISES } from './exercises.js';
import { MUSCLES } from './figure.js';

export const BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const PATTERNS = {
  rodilla: 'Dominante de rodilla (sentadilla, zancada)',
  bisagra: 'Bisagra de cadera (peso muerto, swing)',
  'empuje-h': 'Empuje horizontal (flexiones)',
  'empuje-v': 'Empuje vertical (press de hombro)',
  'tiron-h': 'Tirón (remo)',
  core: 'Core (plancha)',
};
const PUSH = ['empuje-h', 'empuje-v'], PULL = ['tiron-h'];
// Grupos que se vigilan en el volumen semanal
export const GROUPS = ['pectorales', 'dorsales', 'deltoides', 'cuadriceps', 'gluteos', 'isquios', 'abdominales', 'biceps', 'triceps'];
export const RANGE = { principiante: [6, 14], intermedio: [10, 20], avanzado: [12, 22] };
// Glúteos y core reciben mucho trabajo indirecto de los ejercicios grandes: toleran más volumen.
export const ceil = (m, hi) => (m === 'gluteos' || m === 'abdominales' ? Math.round(hi * 1.5) : hi + 4);
const REST = { compuesto: 90, potencia: 75, aislamiento: 60, core: 45 };

const exMinutes = it => { const e = BY_ID[it.id]; return it.sets * (40 + REST[e.kind]) / 60; };
export const dayMinutes = list => list.length ? 6 + list.reduce((a, it) => a + exMinutes(it), 0) : 0;

export function volume(routine, days) {
  const v = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, 0]));
  const freq = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, new Set()]));
  for (const d of days) for (const it of routine[d] || []) {
    const e = BY_ID[it.id]; if (!e) continue;
    for (const [m, l] of Object.entries(e.work)) { v[m] += it.sets * (l === 'p' ? 1 : .5); if (l === 'p' || it.sets >= 3) freq[m].add(d); }
  }
  return { v, freq };
}

export function analyze(routine, days, level, opt = {}) {
  const budget = d => (opt.minutes || {})[d] || 0, favs = opt.favs || [];
  const checks = [];
  const add = (status, title, detail, fix) => checks.push({ status, title, detail, fix });
  const items = days.flatMap(d => (routine[d] || []).map(it => ({ ...it, day: d, e: BY_ID[it.id] }))).filter(x => x.e);
  const [lo, hi] = RANGE[level] || RANGE.principiante;
  const { v, freq } = volume(routine, days);
  const lightest = () => days.slice().sort((a, b) => dayMinutes(routine[a] || []) - dayMinutes(routine[b] || []))[0];

  // 1. días
  if (days.length < 2) add('bad', 'Pocos días de entreno', 'Con 1 día a la semana se progresa muy poco. Marca al menos 2 días en Mi progreso.');
  else add('ok', `${days.length} días de entreno`, days.length >= 3 ? 'Frecuencia ideal para trabajar todo el cuerpo 2–3 veces por semana.' : 'Suficiente si cada sesión es de cuerpo completo.');
  const empty = days.filter(d => !(routine[d] || []).length);
  if (empty.length) add('warn', 'Días sin ejercicios', `${empty.map(d => DAY_NAMES[d]).join(', ')} no tiene ejercicios.`);

  // 2. patrones básicos
  const have = new Set(items.map(x => x.e.pattern));
  const missing = Object.keys(PATTERNS).filter(p => !have.has(p));
  for (const p of missing) {
    const own = EXERCISES.filter(e => !opt.tools || e.tools.includes('bw') || e.tools.some(t => opt.tools.includes(t)));
    const sug = own.find(e => e.pattern === p && (level !== 'principiante' || e.level === 'Principiante')) || own.find(e => e.pattern === p);
    const isPush = PUSH.includes(p), otherPush = isPush && PUSH.some(x => x !== p && have.has(x));
    add(p === 'core' || otherPush ? 'warn' : 'bad', `Falta: ${PATTERNS[p]}`,
      otherPush ? 'Ya tienes otro empuje; añadirlo completa el trabajo de hombro y pecho.' : 'Es uno de los movimientos básicos de una rutina completa.',
      sug && { id: sug.id, day: lightest(), label: `Añadir ${sug.name}` });
  }
  if (!missing.length) add('ok', 'Todos los movimientos básicos', 'Pierna, bisagra de cadera, empujes, tirón y core.');

  // 3. empuje / tirón
  const push = items.filter(x => PUSH.includes(x.e.pattern)).reduce((a, x) => a + x.sets, 0);
  const pull = items.filter(x => PULL.includes(x.e.pattern)).reduce((a, x) => a + x.sets, 0);
  if (push) {
    const r = pull / push;
    const noPullDay = days.find(d => (routine[d] || []).some(it => PUSH.includes(BY_ID[it.id]?.pattern)) && !(routine[d] || []).some(it => PULL.includes(BY_ID[it.id]?.pattern)));
    const fix = { id: 'remo-inclinado', day: noPullDay ?? lightest(), label: `Añadir remo el ${DAY_NAMES[noPullDay ?? lightest()].toLowerCase()}` };
    if (r >= .8) add('ok', 'Empuje y tirón equilibrados', `${pull} series de tirón por ${push} de empuje.`);
    else add(r < .5 ? 'bad' : 'warn', 'Más empuje que tirón', `${push} series de empuje y solo ${pull} de tirón. A la larga adelanta los hombros; lo ideal es al menos 1 de tirón por cada 1 de empuje.`, fix);
  }

  // 4. volumen semanal por músculo
  const low = GROUPS.filter(m => v[m] < lo), high = GROUPS.filter(m => v[m] > ceil(m, hi));
  if (low.length) add('warn', 'Poco volumen en algunos músculos', `${low.map(m => MUSCLES[m].name).join(', ')}: menos de ${lo} series a la semana (contando las secundarias como media serie).`);
  if (high.length) add('warn', 'Demasiado volumen', `${high.map(m => `${MUSCLES[m].name} (${Math.round(v[m])})`).join(', ')}: por encima de ${hi + 4} series a la semana. Más no siempre es mejor; cuesta recuperarse.`);
  if (!low.length && !high.length) add('ok', 'Volumen adecuado', `Todos los grupos principales entre ${lo} y ${hi} series semanales.`);

  // 5. frecuencia
  if (days.length >= 2) {
    const once = GROUPS.filter(m => freq[m].size === 1 && v[m] >= 3);
    if (once.length) add('warn', 'Músculos entrenados un solo día', `${once.map(m => MUSCLES[m].name).join(', ')}: repartirlos en 2 días suele dar mejores resultados.`);
    else add('ok', 'Buena frecuencia', 'Los grupos principales se trabajan al menos 2 días a la semana.');
  }

  // 6. recuperación
  const sorted = days.slice().sort((a, b) => a - b);
  const clash = [];
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i], b = sorted[(i + 1) % sorted.length];
    if ((b - a + 7) % 7 !== 1) continue;
    const prim = d => { const o = {}; for (const it of routine[d] || []) { const e = BY_ID[it.id]; if (!e) continue; for (const [m, l] of Object.entries(e.work)) if (l === 'p') o[m] = (o[m] || 0) + it.sets; } return o; };
    const pa = prim(a), pb = prim(b);
    for (const m in pa) if (pa[m] >= 4 && (pb[m] || 0) >= 4 && m !== 'abdominales') clash.push(`${MUSCLES[m].name} (${DAY_NAMES[a].toLowerCase()} y ${DAY_NAMES[b].toLowerCase()})`);
  }
  if (clash.length) add('warn', 'Poco descanso entre sesiones', `Trabajas fuerte el mismo músculo dos días seguidos: ${clash.join(', ')}. Deja 48 h o alterna músculos.`);
  else add('ok', 'Descanso suficiente', 'Ningún músculo se trabaja fuerte dos días seguidos.');

  // 7. duración (frente al tiempo que tienes cada día)
  const over = days.filter(d => budget(d) && dayMinutes(routine[d] || []) > budget(d) + 5);
  const under = days.filter(d => budget(d) && (routine[d] || []).length && dayMinutes(routine[d]) < budget(d) - 12);
  for (const d of over) add('warn', `${DAY_NAMES[d]}: no cabe en ${budget(d)} min`, `Ahora dura unos ${Math.round(dayMinutes(routine[d]))} min. Ajustarlo quita series de los ejercicios pequeños primero.`, { fit: d, label: `Ajustar el ${DAY_NAMES[d].toLowerCase()} a ${budget(d)} min` });
  if (under.length) add('info', 'Te sobra tiempo', `${under.map(d => `${DAY_NAMES[d]} (~${Math.round(dayMinutes(routine[d]))} de ${budget(d)} min)`).join(', ')}. Con «Ajustar» en cada día se suben series hasta llenar el tiempo.`);
  const long = days.filter(d => !budget(d) && dayMinutes(routine[d] || []) > 70), short = days.filter(d => (routine[d] || []).length && dayMinutes(routine[d]) < 15);
  if (long.length) add('warn', 'Sesiones largas', `${long.map(d => `${DAY_NAMES[d]} (~${Math.round(dayMinutes(routine[d]))} min)`).join(', ')}. Por encima de 60–70 min baja la calidad; quita series o reparte.`);
  if (short.length) add('warn', 'Sesiones muy cortas', `${short.map(d => DAY_NAMES[d]).join(', ')}: menos de 15 min. Puedes añadir algún ejercicio.`);
  if (!over.length && !long.length && !short.length && items.length) add('ok', 'Cabe en tu tiempo', days.some(budget) ? 'Cada sesión entra en los minutos que tienes ese día, con calentamiento y descansos.' : 'Todas las sesiones entre 15 y 70 minutos.');

  // favoritos
  const out = favs.filter(id => BY_ID[id] && !items.some(x => x.id === id));
  for (const id of out) add('info', `Favorito fuera: ${BY_ID[id].name}`, 'Lo tienes marcado como favorito pero no está en ninguna sesión.', days.length && { id, day: lightest(), label: `Añadirlo el ${DAY_NAMES[lightest()].toLowerCase()}` });

  // 8. orden
  const badOrder = days.filter(d => { const l = (routine[d] || []).map(it => BY_ID[it.id]?.kind); const firstSmall = l.findIndex(k => k === 'aislamiento' || k === 'core'); return firstSmall >= 0 && l.slice(firstSmall).some(k => k === 'compuesto' || k === 'potencia'); });
  if (badOrder.length) add('warn', 'Orden mejorable', `${badOrder.map(d => DAY_NAMES[d]).join(', ')}: haz primero los ejercicios grandes y deja los de brazo, hombro aislado y core para el final.`);

  // 9. nivel
  if (level === 'principiante') {
    const hard = [...new Set(items.filter(x => x.e.level === 'Intermedio').map(x => x.e.name))];
    if (hard.length) add('info', 'Técnica primero', `${hard.join(' y ')} ${hard.length > 1 ? 'piden' : 'pide'} buena técnica: empieza con poco peso y mira la animación a 0,25×.`);
  }
  const tooMany = days.filter(d => (routine[d] || []).length > 7);
  if (tooMany.length) add('warn', 'Demasiados ejercicios en un día', `${tooMany.map(d => DAY_NAMES[d]).join(', ')}: más de 7. Mejor menos ejercicios con más calidad.`);

  const score = Math.max(0, 100 - checks.reduce((a, c) => a + (c.status === 'bad' ? 15 : c.status === 'warn' ? 6 : 0), 0));
  const verdict = score >= 85 ? 'Rutina bien equilibrada' : score >= 65 ? 'Buena base, con ajustes' : 'Necesita cambios';
  return { score, verdict, checks, v, lo, hi };
}

// ¿Encaja este ejercicio en este día? Devuelve una etiqueta corta.
export function fit(id, day, routine, days, level, tools) {
  const e = BY_ID[id], list = routine[day] || [];
  if (list.some(it => it.id === id)) return { s: 'warn', t: 'Ya está este día' };
  if (level === 'principiante' && e.level === 'Intermedio') return { s: 'info', t: 'Requiere técnica' };
  if (tools && !e.tools.includes('bw') && !e.tools.some(t => tools.includes(t))) return { s: 'info', t: 'No tienes el material' };
  const pats = new Set(days.flatMap(d => (routine[d] || []).map(it => BY_ID[it.id]?.pattern)));
  if (!pats.has(e.pattern) && PATTERNS[e.pattern]) return { s: 'ok', t: 'Completa tu rutina' };
  if (list.some(it => BY_ID[it.id]?.pattern === e.pattern)) return { s: 'warn', t: 'Repite movimiento del día' };
  const { v } = volume(routine, days);
  const [, hi] = RANGE[level] || RANGE.principiante;
  const over = Object.entries(e.work).filter(([m, l]) => l === 'p' && v[m] >= hi);
  if (over.length) return { s: 'warn', t: `Ya tienes mucho ${MUSCLES[over[0][0]].name.toLowerCase()}` };
  const under = Object.entries(e.work).filter(([m, l]) => l === 'p' && GROUPS.includes(m) && v[m] < (RANGE[level] || RANGE.principiante)[0]);
  if (under.length) return { s: 'ok', t: `Sube ${MUSCLES[under[0][0]].name.toLowerCase()}` };
  return { s: 'neutral', t: 'Encaja' };
}
