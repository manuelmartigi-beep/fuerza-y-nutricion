// Datos del usuario en el dispositivo (localStorage). Se crean datos de ejemplo la primera vez.
const KEY = 'fyn-data';
export const APP_NAME = 'Fuerza y Nutrición';
export const APP_VER = '1.00.00'; // súbelo junto con CACHE de sw.js
const listeners = new Set();

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => iso(new Date());
export { iso };

function sample() {
  const weights = [], now = new Date();
  for (let w = 12; w >= 0; w--) {
    const d = new Date(now); d.setDate(d.getDate() - w * 7);
    const kg = 84.2 - (12 - w) * .26 + Math.sin(w * 1.7) * .35;
    weights.push({ date: iso(d), kg: Math.round(kg * 10) / 10 });
  }
  const md = n => { const d = new Date(now); d.setDate(d.getDate() - n); return iso(d); };
  return {
    sample: true,
    profile: { sex: 'h', age: 40, height: 178, activity: 1.35, goal: 'perder', days: [0, 2, 4], level: 'principiante', tools: ['db', 'kb', 'bench'], meals: 4, minutes: { 0: 45, 2: 45, 4: 45 } },
    favs: ['flexiones', 'swing-kettlebell'],
    weights,
    measures: [
      { date: md(84), cintura: 94, cadera: 103, pecho: 104, brazo: 34, muslo: 58, cuello: 39 },
      { date: md(42), cintura: 91.5, cadera: 101.5, pecho: 104.5, brazo: 34.5, muslo: 57.5, cuello: 38.5 },
      { date: md(0), cintura: 89, cadera: 100, pecho: 105, brazo: 35, muslo: 57, cuello: 38.5 },
    ],
    prefs: Object.fromEntries([
      ...'pollo pavo pavofiambre ternera salmon atun huevo lentejas garbanzos leche yogur skyr batido avena pan arroz pasta patata boniato quinoa brocoli espinacas pimiento calabacin zanahoria lechuga judias platano manzana fresas naranja kiwi frutosrojos nueces almendras aguacate'.split(' ').map(k => [k, 1]),
      ...'merluza tofu champinon coliflor higado'.split(' ').map(k => [k, -1])]),
    onlyLiked: true,
    diary: sampleDiary(),
    seed: 1,
    routine: sampleRoutine(),
    log: sampleLog(),
  };
}

function sampleDiary() {
  const t = today(), y = new Date(); y.setDate(y.getDate() - 1);
  return {
    [iso(y)]: { des: [{ f: 'leche', g: 250 }, { f: 'avena', g: 50 }, { f: 'platano', g: 120 }], com: [{ f: 'lentejas', g: 300 }, { f: 'panblanco', g: 60 }, { f: 'manzana', g: 180 }], mer: [{ f: 'yogur', g: 125 }, { f: 'nueces', g: 20 }], cen: [{ f: 'tortilla', g: 200 }, { f: 'lechuga', g: 80 }, { f: 'tomate', g: 100 }, { f: 'aceite', g: 10 }, { f: 'cerveza', g: 330 }] },
    [t]: { des: [{ f: 'pan', g: 70 }, { f: 'aceite', g: 8 }, { f: 'tomate', g: 60 }, { f: 'jamon', g: 30 }], com: [{ f: 'pollo', g: 160 }, { f: 'arroz', g: 200 }, { f: 'pimiento', g: 80 }, { f: 'aceite', g: 10 }], mer: [], cen: [] },
  };
}

function sampleLog() {
  const ago = n => { const x = new Date(); x.setDate(x.getDate() - n); return iso(x); };
  return {
    'sentadilla-goblet': [{ date: ago(16), sets: [{ kg: 12, reps: 10 }, { kg: 12, reps: 9 }, { kg: 12, reps: 8 }] }, { date: ago(9), sets: [{ kg: 12, reps: 10 }, { kg: 12, reps: 10 }, { kg: 12, reps: 9 }] }, { date: ago(2), sets: [{ kg: 12, reps: 12 }, { kg: 12, reps: 12 }, { kg: 12, reps: 12 }] }],
    'flexiones': [{ date: ago(9), sets: [{ kg: 0, reps: 9 }, { kg: 0, reps: 8 }, { kg: 0, reps: 7 }] }, { date: ago(2), sets: [{ kg: 0, reps: 10 }, { kg: 0, reps: 9 }, { kg: 0, reps: 8 }] }],
    'remo-inclinado': [{ date: ago(9), sets: [{ kg: 10, reps: 12 }, { kg: 10, reps: 11 }, { kg: 10, reps: 10 }] }, { date: ago(2), sets: [{ kg: 10, reps: 12 }, { kg: 10, reps: 12 }, { kg: 10, reps: 11 }] }],
  };
}

export function sampleRoutine() {
  return {
    0: [{ id: 'sentadilla-goblet', sets: 3, reps: '10' }, { id: 'flexiones', sets: 3, reps: '10' }, { id: 'remo-inclinado', sets: 3, reps: '12' }, { id: 'plancha', sets: 3, reps: '30 s' }],
    2: [{ id: 'peso-muerto-rumano', sets: 3, reps: '10' }, { id: 'press-hombro', sets: 3, reps: '10' }, { id: 'zancada-atras', sets: 3, reps: '10 por pierna' }],
    4: [{ id: 'swing-kettlebell', sets: 4, reps: '15' }, { id: 'flexiones', sets: 3, reps: '12' }, { id: 'curl-biceps', sets: 2, reps: '12' }, { id: 'elevaciones-laterales', sets: 3, reps: '15' }],
  };
}

let data;
try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
if (!data || !data.profile) data = sample();
if (!data.routine) data.routine = sampleRoutine();
if (!data.diary) data.diary = data.sample ? sampleDiary() : {};
if (data.onlyLiked == null) data.onlyLiked = true;
if (data.sample && Object.keys(data.prefs).length < 15) data.prefs = sample().prefs;
if (!data.profile.level) data.profile.level = 'principiante';
{
  const p = data.profile;
  if (![1.2, 1.35, 1.5, 1.65].includes(p.activity)) p.activity = 1.35;
  p.tools ||= ['db', 'kb'];
  if (!data.v6) { if (!p.tools.includes('bench')) p.tools.push('bench'); data.v6 = 1; }
  p.meals ||= 4;
  p.minutes ||= Object.fromEntries(p.days.map(d => [d, 45]));
  data.favs ||= [];
  data.log ||= {};
}

export const get = () => data;

// copia de seguridad: archivo .json o código FYN1:… para pegar
export function backupObj() { return { app: 'fuerza-y-nutricion', version: APP_VER, date: new Date().toISOString(), data }; }
export function backupCode() { return 'FYN1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))); }
export function restore(txt) {
  let o;
  try {
    txt = String(txt || '').trim();
    if (txt.startsWith('FYN1:')) o = JSON.parse(decodeURIComponent(escape(atob(txt.slice(5)))));
    else { o = JSON.parse(txt); if (o && o.app === 'fuerza-y-nutricion') o = o.data; }
  } catch (e) { return 'No es una copia válida de Fuerza y Nutrición.'; }
  if (!o || typeof o !== 'object' || !o.profile || !Array.isArray(o.weights)) return 'No es una copia válida de Fuerza y Nutrición.';
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { return 'No hay espacio para guardar la copia en este navegador.'; }
  return '';
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { } }
export function set(fn) {
  fn(data);
  save();
  listeners.forEach(l => l(data));
}
export const onChange = fn => listeners.add(fn);
export function clearSample() {
  set(d => { const p = d.profile; Object.assign(d, { sample: false, weights: [], measures: [], prefs: {}, seed: 1, profile: p, routine: {}, diary: {}, onlyLiked: true }); });
}

// --- cálculos
export const lastWeight = () => data.weights.length ? data.weights[data.weights.length - 1].kg : null;
export const lastMeasure = () => data.measures[data.measures.length - 1] || null;

export function bmi() {
  const kg = lastWeight(), m = data.profile.height / 100;
  return kg && m ? kg / (m * m) : null;
}

// Fórmula de la Marina de EE. UU. (estimación).
export function bodyFat() {
  const m = lastMeasure(), p = data.profile;
  if (!m || !m.cintura || !m.cuello) return null;
  const L = Math.log10;
  if (p.sex === 'h') return 495 / (1.0324 - .19077 * L(m.cintura - m.cuello) + .15456 * L(p.height)) - 450;
  if (!m.cadera) return null;
  return 495 / (1.29579 - .35004 * L(m.cintura + m.cadera - m.cuello) + .221 * L(p.height)) - 450;
}

// k: calorías respecto a tu gasto; prot: gramos de proteína por kg.
export const GOALS = {
  perder: { l: 'Perder grasa', k: .82, prot: 2, d: 'Déficit de ~18 %. Proteína alta para no perder músculo.' },
  recomp: { l: 'Perder grasa y ganar músculo a la vez', k: .9, prot: 2.2, d: 'Recomposición: déficit suave (~10 %), proteína muy alta y entreno de fuerza constante. Funciona mejor si empiezas o vuelves a entrenar.' },
  mantener: { l: 'Mantener el peso', k: 1, prot: 1.8, d: 'Comes lo que gastas.' },
  ganar: { l: 'Ganar músculo', k: 1.1, prot: 1.8, d: 'Superávit de ~10 % para ganar músculo con poca grasa.' },
};
// Actividad fuera del entreno (el entreno se suma aparte según días y minutos)
export const ACTIVITY = [
  { v: 1.2, l: 'Sedentaria: trabajo sentado, menos de 5.000 pasos' },
  { v: 1.35, l: 'Ligera: de pie a ratos, 5.000–8.000 pasos' },
  { v: 1.5, l: 'Activa: me muevo mucho, 8.000–12.000 pasos' },
  { v: 1.65, l: 'Muy activa: trabajo físico, más de 12.000 pasos' },
];
export const LEVELS = { principiante: 'Principiante (menos de 1 año)', intermedio: 'Intermedio (1–3 años)', avanzado: 'Avanzado (más de 3 años)' };
export const TOOLS = { db: 'Mancuernas', kb: 'Kettlebell', bench: 'Banco inclinable' };
export const minutesOf = d => (data.profile.minutes || {})[d] || 45;

// Mifflin-St Jeor × actividad diaria + gasto del entreno (≈0,075 kcal por kg y minuto de fuerza), según el objetivo.
export function targets() {
  const p = data.profile, kg = lastWeight();
  if (!kg) return null;
  const bmr = 10 * kg + 6.25 * p.height - 5 * p.age + (p.sex === 'h' ? 5 : -161);
  const train = p.days.reduce((a, d) => a + .075 * kg * minutesOf(d), 0) / 7;
  const tdee = bmr * p.activity + train;
  const G = GOALS[p.goal] || GOALS.mantener;
  const kcal = tdee * G.k;
  const prot = G.prot * kg, fat = .9 * kg, carb = Math.max(0, (kcal - prot * 4 - fat * 9) / 4);
  return { bmr, tdee, train, kcal, prot, fat, carb };
}
