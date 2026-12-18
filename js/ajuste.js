// Ajusta un día de menú a tu objetivo: proteína, fruta y verdura, grasas y calorías.
// Toca primero las cantidades de lo que ya hay y solo añade algo cuando hace falta.
import { FOODS, macros, has } from './foods.js';

const isProt = id => { const v = FOODS[id].v; return v[1] >= 9 && v[1] * 4 >= v[0] * .3; };        // ≥30 % de kcal de proteína
const isFat = id => { const v = FOODS[id].v; return v[3] * 9 >= v[0] * .6; };                        // ≥60 % de kcal de grasa
const isCarb = id => { const v = FOODS[id].v; return v[2] * 4 >= v[0] * .5 && !isProt(id); };        // hidrato dominante
const isFV = id => FOODS[id].c === 5 || FOODS[id].c === 6;
const round = (id, g) => { const f = FOODS[id]; if (f.u && f.un) return Math.max(f.u, Math.round(g / f.u) * f.u); if (id === 'aceite') return Math.max(3, Math.round(g)); return Math.max(5, Math.round(g / 5) * 5); };

function sum(day) { const all = {}; for (const m in day) for (const f in day[m]) all[f] = (all[f] || 0) + day[m][f]; return macros(all); }
const fvOf = day => Object.values(day).reduce((a, m) => a + Object.entries(m).filter(([f]) => isFV(f)).reduce((b, [, g]) => b + g, 0), 0);

// day: { mealId: { foodId: g } }; T: { kcal, prot, fat }; prefs: { id: 1|-1 }
// Devuelve { day, changes } o null si el día ya está bien.
export function needs(day, T, kg) {
  const t = sum(day), fat = t[0] ? t[3] * 9 / t[0] * 100 : 0, fv = fvOf(day);
  const out = [];
  if (Math.abs(t[0] - T.kcal) / T.kcal > .06) out.push(t[0] > T.kcal ? 'calorías altas' : 'calorías bajas');
  if (t[1] < T.prot - 10) out.push('poca proteína');
  if (fat > 35) out.push('muchas grasas');
  if (fv < 400) out.push('poca fruta y verdura');
  return out;
}

export function optimizeDay(day0, T, prefs = {}) {
  const day = JSON.parse(JSON.stringify(day0)), meals = Object.keys(day);
  if (!meals.length) return null;
  const before = JSON.parse(JSON.stringify(day0));
  const liked = id => prefs[id] !== -1;
  const each = fn => { for (const m of meals) for (const f of Object.keys(day[m])) fn(m, f); };
  const scale = (test, k, min = .5, max = 1.8) => each((m, f) => { if (test(f)) day[m][f] = day[m][f] * Math.max(min, Math.min(max, k)); });

  // 1) grasas por encima del 35 %: menos aceite, frutos secos, quesos grasos…
  let t = sum(day);
  if (t[3] * 9 / t[0] > .35) scale(isFat, .65);

  // 2) proteína: más cantidad de lo que ya hay; si no basta, un cazo de proteína
  t = sum(day);
  if (t[1] < T.prot - 10) {
    const pk = (() => { let pp = 0; each((m, f) => { if (isProt(f)) pp += FOODS[f].v[1] * day[m][f] / 100; }); return pp; })();
    if (pk > 0) scale(isProt, 1 + (T.prot - t[1]) / pk, 1, 1.4);
    t = sum(day);
    const gap = T.prot - t[1];
    if (gap > 12 && liked('whey')) {
      const host = ['mer', 'alm', 'des'].find(m => day[m]) || meals[0], n = Math.min(2, Math.max(1, Math.round(gap / 23)));
      day[host].whey = (day[host].whey || 0) + 30 * n;
    }
  }

  // 3) fruta y verdura hasta 400 g: más verdura en comida y cena, fruta en desayuno o merienda
  let fv = fvOf(day);
  if (fv < 400) {
    const veg = ['lechuga', 'tomate', 'brocoli', 'calabacin', 'judias', 'espinacas', 'pimiento'].find(id => prefs[id] === 1) || ['lechuga', 'tomate', 'brocoli'].find(liked) || 'lechuga';
    const fruit = ['manzana', 'naranja', 'platano', 'pera', 'kiwi', 'fresas', 'mandarina'].find(id => prefs[id] === 1) || ['manzana', 'naranja'].find(liked) || 'manzana';
    for (const m of ['com', 'cen']) {
      if (!day[m] || fv >= 400) continue;
      const have = Object.keys(day[m]).find(f => FOODS[f].c === 5);
      const add = Math.min(150, 400 - fv);
      if (have) day[m][have] += add; else day[m][veg] = (day[m][veg] || 0) + add;
      fv += add;
    }
    if (fv < 400) { const m = ['mer', 'des', 'alm'].find(x => day[x]) || meals[0]; day[m][fruit] = (day[m][fruit] || 0) + (FOODS[fruit].u || 150); }
  }

  // 4) calorías: se ajustan con los hidratos (y si no hay, con las grasas)
  for (let i = 0; i < 3; i++) {
    t = sum(day);
    const diff = T.kcal - t[0];
    if (Math.abs(diff) / T.kcal <= .04) break;
    let ck = 0; each((m, f) => { if (isCarb(f) && !isFV(f)) ck += FOODS[f].v[0] * day[m][f] / 100; });
    if (ck > 50) { scale(f => isCarb(f) && !isFV(f), 1 + diff / ck, .4, 2); continue; }
    let fk = 0; each((m, f) => { if (isFat(f)) fk += FOODS[f].v[0] * day[m][f] / 100; });
    if (fk > 30) { scale(isFat, 1 + diff / fk, .4, 1.6); continue; }
    break;
  }

  // redondeo y lista de cambios
  const changes = [];
  for (const m of meals) for (const f of Object.keys(day[m])) {
    day[m][f] = round(f, day[m][f]);
    const a = before[m]?.[f] || 0, b = day[m][f];
    if (Math.abs(b - a) >= 5) changes.push({ m, f, a, b });
  }
  if (!changes.length) return null;
  return { day, changes, tot: sum(day) };
}
