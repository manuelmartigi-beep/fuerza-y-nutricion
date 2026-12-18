// Datos del usuario en el dispositivo (localStorage). Se crean datos de ejemplo la primera vez.
const KEY = 'fyn-data';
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
    profile: { sex: 'h', age: 40, height: 178, activity: 1.55, goal: 'perder', days: [0, 2, 4], level: 'principiante' },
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
  };
}

function sampleDiary() {
  const t = today(), y = new Date(); y.setDate(y.getDate() - 1);
  return {
    [iso(y)]: { des: [{ f: 'leche', g: 250 }, { f: 'avena', g: 50 }, { f: 'platano', g: 120 }], com: [{ f: 'lentejas', g: 300 }, { f: 'panblanco', g: 60 }, { f: 'manzana', g: 180 }], mer: [{ f: 'yogur', g: 125 }, { f: 'nueces', g: 20 }], cen: [{ f: 'tortilla', g: 200 }, { f: 'lechuga', g: 80 }, { f: 'tomate', g: 100 }, { f: 'aceite', g: 10 }, { f: 'cerveza', g: 330 }] },
    [t]: { des: [{ f: 'pan', g: 70 }, { f: 'aceite', g: 8 }, { f: 'tomate', g: 60 }, { f: 'jamon', g: 30 }], com: [{ f: 'pollo', g: 160 }, { f: 'arroz', g: 200 }, { f: 'pimiento', g: 80 }, { f: 'aceite', g: 10 }], mer: [], cen: [] },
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

export const get = () => data;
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

export const GOALS = { perder: { l: 'Perder grasa', k: .85 }, mantener: { l: 'Mantener', k: 1 }, ganar: { l: 'Ganar músculo', k: 1.1 } };
export const ACTIVITY = [{ v: 1.2, l: 'Sedentaria' }, { v: 1.375, l: 'Ligera (1–3 días)' }, { v: 1.55, l: 'Moderada (3–5 días)' }, { v: 1.725, l: 'Alta (6–7 días)' }];

// Mifflin-St Jeor + factor de actividad + objetivo. Proteína 1,8 g/kg, grasa 0,9 g/kg, resto hidratos.
export function targets() {
  const p = data.profile, kg = lastWeight();
  if (!kg) return null;
  const bmr = 10 * kg + 6.25 * p.height - 5 * p.age + (p.sex === 'h' ? 5 : -161);
  const tdee = bmr * p.activity;
  const kcal = tdee * GOALS[p.goal].k;
  const prot = 1.8 * kg, fat = .9 * kg, carb = Math.max(0, (kcal - prot * 4 - fat * 9) / 4);
  return { bmr, tdee, kcal, prot, fat, carb };
}
