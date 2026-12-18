// Cálculos de nutrición compartidos: objetivo del día, totales y valoración de lo que comes.
import * as S from './store.js';
import { FOODS } from './foods.js';
export const nMeals = () => S.get().profile.meals || 4;

export const weekday = date => { const [y, m, d] = date.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; };
export const isTraining = wd => S.get().profile.days.includes(wd);

// Los días de entreno llevan un 6 % más de calorías (sobre todo hidratos); los de descanso, un 4,5 % menos.
export function dayTargets(wd) {
  const t = S.targets(); if (!t) return null;
  const k = isTraining(wd) ? 1.06 : .955;
  const kcal = t.kcal * k;
  return { ...t, kcal, carb: Math.max(0, (kcal - t.prot * 4 - t.fat * 9) / 4), training: isTraining(wd) };
}

export function totals(day) {
  const t = { kcal: 0, p: 0, c: 0, g: 0, fib: 0, fv: 0, junk: 0, n: 0, meals: 0 };
  for (const k of Object.keys(day || {})) {
    const list = day[k] || [];
    if (list.length) t.meals++;
    for (const it of list) {
      const f = FOODS[it.f]; if (!f) continue;
      const k = it.g / 100;
      t.kcal += f.v[0] * k; t.p += f.v[1] * k; t.c += f.v[2] * k; t.g += f.v[3] * k; t.fib += f.v[4] * k; t.n++;
      if (f.c === 5 || f.c === 6) t.fv += it.g;
      if (['cerveza', 'vino', 'refresco', 'azucar', 'galletas', 'croissant', 'mermelada', 'miel', 'chocolate'].includes(it.f)) t.junk += f.v[0] * k;
    }
  }
  return t;
}

const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

// Valora un día frente a tu objetivo. Criterios generales: calorías ±10 %, proteína ≥ 1,6 g/kg,
// grasa 20–35 % de las calorías, fibra ≥ 25 g, ≥ 400 g de fruta y verdura, poco azúcar y alcohol.
export function evaluate(day, wd, opt = {}) {
  const T = dayTargets(wd), t = totals(day), kg = S.lastWeight(), goal = S.get().profile.goal;
  const checks = [];
  const add = (status, title, detail) => checks.push({ status, title, detail });
  if (!T || !t.n) return { t, T, checks, score: null, verdict: 'Aún no has apuntado nada' };
  const done = opt.plan || t.meals >= nMeals() - 1;
  if (!done) add('info', 'Día sin completar', `Llevas ${t.meals} de ${nMeals()} comidas apuntadas. La valoración es provisional.`);

  const diff = t.kcal - T.kcal, rel = diff / T.kcal;
  if (Math.abs(rel) <= .1) add('ok', 'Calorías en tu objetivo', `${Math.round(t.kcal)} de ${Math.round(T.kcal)} kcal.`);
  else if (rel > .1) add(rel > .25 ? 'bad' : 'warn', `Te pasas ${Math.round(diff)} kcal`, goal === 'perder' ? 'Con días así se frena la pérdida de grasa.' : goal === 'ganar' ? 'Un pequeño excedente está bien; tanto suma grasa de más.' : 'Por encima de lo que gastas: a la larga sube el peso.');
  else if (done) add(rel < -.25 ? 'bad' : 'warn', `Te faltan ${Math.round(-diff)} kcal`, goal === 'ganar' ? 'Así es difícil ganar músculo.' : 'Comer muy por debajo cuesta recuperarse del entreno y puede hacerte perder músculo.');

  const gkg = kg ? t.p / kg : 0;
  if (gkg >= 1.6) add('ok', 'Proteína suficiente', `${Math.round(t.p)} g (${gkg.toFixed(1).replace('.', ',')} g por kg). Clave para mantener y ganar músculo.`);
  else if (done || gkg >= 1.2) add(gkg >= 1.2 ? 'warn' : 'bad', 'Poca proteína', `${Math.round(t.p)} g (${gkg.toFixed(1).replace('.', ',')} g por kg). Apunta a ${Math.round(1.6 * kg)}–${Math.round(2 * kg)} g: añade huevo, lácteos, carne, pescado o legumbres, o un cazo de proteína en polvo (unos 23 g de proteína cada uno; te faltan ${Math.max(1, Math.round((1.6 * kg - t.p) / 23))}).`);

  const fatPct = pct(t.g * 9, t.kcal);
  if (fatPct >= 20 && fatPct <= 35) add('ok', 'Grasas equilibradas', `${fatPct} % de las calorías.`);
  else add('warn', fatPct > 35 ? 'Muchas grasas' : 'Pocas grasas', `${fatPct} % de las calorías (lo recomendable es 20–35 %).`);

  if (done) {
    if (t.fib >= 25) add('ok', 'Fibra suficiente', `${Math.round(t.fib)} g.`);
    else add(t.fib < 15 ? 'bad' : 'warn', 'Poca fibra', `${Math.round(t.fib)} g de 25 g. Más verdura, fruta, legumbres e integrales.`);
    if (t.fv >= 400) add('ok', 'Fruta y verdura', `${Math.round(t.fv)} g, al menos 5 raciones.`);
    else add(t.fv < 200 ? 'bad' : 'warn', 'Poca fruta y verdura', `${Math.round(t.fv)} g de 400 g recomendados.`);
  }
  if (t.junk > t.kcal * .1) add('warn', 'Mucho azúcar o alcohol', `${Math.round(t.junk)} kcal vienen de dulces, refrescos o alcohol (más del 10 %).`);
  else if (t.junk > 0) add('ok', 'Azúcar y alcohol con moderación', `${Math.round(t.junk)} kcal.`);

  const score = Math.max(0, 100 - checks.reduce((a, c) => a + (c.status === 'bad' ? 18 : c.status === 'warn' ? 8 : 0), 0));
  const verdict = opt.plan ? (score >= 85 ? 'Día adecuado' : score >= 65 ? 'Mejorable' : 'Poco adecuado') : !done ? 'Día en curso: valoración provisional' : score >= 85 ? 'Día válido para tu objetivo' : score >= 65 ? 'Casi: con algún ajuste' : 'No ayuda a tu objetivo';
  return { t, T, checks, score, verdict, done };
}

// Resumen de los últimos 7 días con algo apuntado y efecto previsto en el peso.
export function week(endDate) {
  const d = S.get(), t = S.targets(), out = [];
  const [y, m, dd] = endDate.split('-').map(Number);
  for (let i = 6; i >= 0; i--) {
    const x = new Date(y, m - 1, dd - i), k = S.iso(x);
    const tt = totals(d.diary[k]);
    out.push({ date: k, wd: (x.getDay() + 6) % 7, ...tt });
  }
  const logged = out.filter(x => x.meals >= nMeals() - 1);
  if (!t || !logged.length) return { days: out, logged: 0 };
  const avg = logged.reduce((a, x) => a + x.kcal, 0) / logged.length;
  const avgP = logged.reduce((a, x) => a + x.p, 0) / logged.length;
  const perWeek = (avg - t.tdee) * 7 / 7700; // kg por semana (7700 kcal ≈ 1 kg de grasa)
  const kg = S.lastWeight(), goal = d.profile.goal;
  let status, msg;
  if (goal === 'perder') {
    const ideal = [-.01 * kg, -.0025 * kg];
    if (perWeek > ideal[1]) { status = 'warn'; msg = 'A este ritmo apenas perderías grasa.'; }
    else if (perWeek < ideal[0]) { status = 'warn'; msg = 'Bajas demasiado deprisa: más de un 1 % del peso por semana cuesta músculo.'; }
    else { status = 'ok'; msg = 'Buen ritmo para perder grasa conservando músculo.'; }
  } else if (goal === 'ganar') {
    if (perWeek < .05) { status = 'warn'; msg = 'Te falta comer algo más para ganar músculo.'; }
    else if (perWeek > .4) { status = 'warn'; msg = 'Subes demasiado rápido: parte será grasa.'; }
    else { status = 'ok'; msg = 'Buen ritmo para ganar músculo.'; }
  } else {
    status = Math.abs(perWeek) <= .2 ? 'ok' : 'warn';
    msg = status === 'ok' ? 'Estás manteniendo el peso.' : perWeek > 0 ? 'Tiendes a subir de peso.' : 'Tiendes a bajar de peso.';
  }
  return { days: out, logged: logged.length, avg, avgP, perWeek, status, msg };
}

// Valora un menú semanal completo (por ejemplo, el de un especialista) frente a tu objetivo.
export function evaluatePlan(weekPlan) {
  const P = S.get().profile, goal = P.goal, kg = S.lastWeight(), TT = S.targets();
  const days = weekPlan.map((day, i) => Object.values(day || {}).some(l => l.length) ? evaluate(day, i, { plan: true }) : null);
  const filled = days.filter(Boolean);
  const checks = [];
  const add = (status, title, detail) => checks.push({ status, title, detail });
  if (!filled.length || !TT) return { score: null, verdict: 'Sin datos', days, checks };
  if (filled.length < 7) add('info', `${filled.length} de 7 días con menú`, 'La valoración semanal se hace con los días que tienen comidas.');

  const avg = k => filled.reduce((a, e) => a + e.t[k], 0) / filled.length;
  const kcal = avg('kcal'), prot = avg('p'), fib = avg('fib'), fv = avg('fv');
  const kgWeek = (kcal - TT.tdee) * 7 / 7700;
  const fmt = x => (x > 0 ? '+' : '') + x.toFixed(2).replace('.', ',');
  // ritmo esperado según el objetivo (kg por semana)
  const R = { perder: [-1, -.25], recomp: [-.5, 0], mantener: [-.2, .2], ganar: [.1, .4] }[goal] || [-.2, .2];
  const goalName = (S.GOALS[goal] || {}).l || goal;
  if (kgWeek >= R[0] && kgWeek <= R[1]) add('ok', 'Encaja con tu objetivo', `${goalName}: media de ${Math.round(kcal)} kcal al día, con un efecto previsto de ${fmt(kgWeek)} kg por semana.`);
  else if (kgWeek < R[0]) add(kgWeek < R[0] - .4 ? 'bad' : 'warn', 'Demasiado poca energía para tu objetivo', `Media de ${Math.round(kcal)} kcal frente a un gasto de ${Math.round(TT.tdee)}: unos ${fmt(kgWeek)} kg por semana. ${goal === 'ganar' ? 'Así no se gana músculo.' : 'Un déficit tan grande cuesta mantener el músculo y el rendimiento.'}`);
  else add(kgWeek > R[1] + .4 ? 'bad' : 'warn', 'Más energía de la que pide tu objetivo', `Media de ${Math.round(kcal)} kcal frente a un gasto de ${Math.round(TT.tdee)}: unos ${fmt(kgWeek)} kg por semana. ${goal === 'perder' || goal === 'recomp' ? 'Así es difícil perder grasa.' : ''}`);

  const gkg = kg ? prot / kg : 0, need = goal === 'recomp' ? 2 : 1.6;
  if (gkg >= need) add('ok', 'Proteína suficiente', `${Math.round(prot)} g al día de media (${gkg.toFixed(1).replace('.', ',')} g por kg).`);
  else add(gkg < 1.2 ? 'bad' : 'warn', 'Proteína algo baja', `${Math.round(prot)} g al día (${gkg.toFixed(1).replace('.', ',')} g por kg); para tu objetivo conviene ${need.toString().replace('.', ',')} g por kg o más.`);

  // reparto de la proteína: comidas principales con 20 g o más
  const mains = filled.flatMap((e, i) => Object.entries(weekPlan[i] || {}).filter(([m]) => m === 'com' || m === 'cen').map(([, l]) => l.reduce((a, it) => a + (FOODS[it.f]?.v[1] || 0) * it.g / 100, 0)));
  const lowMain = mains.filter(p => p < 20).length;
  if (mains.length && lowMain / mains.length > .3) add('warn', 'Proteína mal repartida', `${lowMain} de ${mains.length} comidas o cenas tienen menos de 20 g de proteína.`);

  if (fib < 25) add(fib < 18 ? 'bad' : 'warn', 'Poca fibra', `${Math.round(fib)} g al día de media (mínimo 25 g).`);
  if (fv < 400) add(fv < 250 ? 'bad' : 'warn', 'Poca fruta y verdura', `${Math.round(fv)} g al día de media (mínimo 400 g).`);
  if (fib >= 25 && fv >= 400) add('ok', 'Fibra, fruta y verdura', `${Math.round(fib)} g de fibra y ${Math.round(fv)} g de fruta y verdura al día.`);

  const distinct = new Set(weekPlan.flatMap(day => Object.values(day || {}).flat().map(it => it.f)));
  if (distinct.size < 15) add('warn', 'Poca variedad', `Solo ${distinct.size} alimentos distintos en la semana. Variar pescados, legumbres, verduras y frutas aporta más vitaminas y minerales.`);
  else add('ok', 'Variedad', `${distinct.size} alimentos distintos en la semana.`);
  const fish = weekPlan.flatMap(day => Object.values(day || {}).flat()).filter(it => FOODS[it.f]?.c === 1).length;
  const legume = weekPlan.flatMap(day => Object.values(day || {}).flat()).filter(it => FOODS[it.f]?.c === 3).length;
  if (filled.length >= 5 && fish < 2) add('info', 'Poco pescado', `Aparece ${fish} ${fish === 1 ? 'vez' : 'veces'}; se recomiendan 3–4 raciones a la semana.`);
  if (filled.length >= 5 && legume < 2) add('info', 'Pocas legumbres', `Aparecen ${legume} ${legume === 1 ? 'vez' : 'veces'}; se recomiendan 2–4 raciones a la semana.`);

  const daysScore = filled.reduce((a, e) => a + e.score, 0) / filled.length;
  const pen = checks.reduce((a, c) => a + (c.status === 'bad' ? 12 : c.status === 'warn' ? 5 : 0), 0);
  const score = Math.max(0, Math.round(daysScore * .5 + (100 - pen) * .5));
  const verdict = score >= 85 ? 'Menú adecuado para tu objetivo' : score >= 65 ? 'Buen menú, con algún ajuste' : 'Poco adecuado para tu objetivo';
  return { score, verdict, days, checks, kcal, prot, kgWeek };
}
