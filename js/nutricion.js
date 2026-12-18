// Menú semanal: tus alimentos (me gusta / no me gusta), generador de menús con esos alimentos,
// recetas, lista de la compra y paso al diario.
import * as S from './store.js';
import { FOODS, CATS, mealsFor, RECIPES, PANTRY, macros, qty, has, norm, search } from './foods.js';
import { dayTargets, evaluatePlan } from './nutri.js';
import { importFile, importText, defaultG, MEAL_L, MEAL_ORDER } from './importar.js';
import { optimizeDay, needs } from './ajuste.js';

{
  const root = document.getElementById('v-menu');
  const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const n0 = v => Math.round(v).toLocaleString('es-ES');
  const ui = { skip: {}, imp: null, rday: 0, addTo: null, day: (new Date().getDay() + 6) % 7, list: false, q: '', cat: -1, show: 'all', foods: false, msg: '' };

  function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const roundG = (id, g) => { const f = FOODS[id]; if (f.u && f.un) return Math.max(f.u, Math.round(g / f.u) * f.u); if (id === 'aceite') return cl(Math.round(g), 3, 20); return Math.max(5, Math.round(g / 5) * 5); };

  // Alimentos permitidos según tus gustos
  function allowedFn() {
    const d = S.get(), p = d.prefs;
    return id => p[id] === 1 || (PANTRY.includes(id) && p[id] !== -1) || (!d.onlyLiked && p[id] !== -1);
  }

  // Papeles que necesita cada comida
  const NEED = {
    des: [['prot', i => has(i, 'pb') || has(i, 'd'), 'algo de proteína (lácteo, huevo, pavo…)'], ['carb', i => has(i, 'cb'), 'un cereal o pan'], ['fruit', i => has(i, 'f'), 'una fruta']],
    com: [['prot', i => has(i, 'p'), 'una proteína (carne, pescado, huevo, legumbre…)'], ['carb', i => has(i, 'c'), 'un hidrato (arroz, pasta, patata, pan…)'], ['veg', i => has(i, 'v'), 'una verdura']],
    mer: [['prot', i => has(i, 'd') || has(i, 'pb'), 'un lácteo o proteína ligera'], ['extra', i => has(i, 'f') || has(i, 'n'), 'una fruta o frutos secos']],
  };
  NEED.cen = NEED.com; NEED.alm = NEED.mer;
  const DEFAULTS = { prot: ['huevo', 'pollo', 'yogur'], carb: ['pan', 'arroz', 'avena'], fruit: ['manzana', 'platano'], veg: ['lechuga', 'tomate', 'calabacin'], extra: ['manzana', 'almendras'] };

  function pick(cands, used, r) {
    let best = null, bs = -1e9;
    for (const id of cands) { const sc = r() * 2 - (used[id] || 0) * 1.3; if (sc > bs) { bs = sc; best = id; } }
    if (best) used[best] = (used[best] || 0) + 1;
    return best;
  }

  // Comida montada con tus alimentos y cantidades ajustadas a calorías y proteína de esa comida.
  function compose(meal, T, ok, used, r, warn) {
    const ids = Object.keys(FOODS);
    const got = {};
    for (const [role, test, label] of NEED[meal.id]) {
      let c = ids.filter(i => ok(i) && test(i) && !has(i, 'x'));
      if (meal.id === 'des' && role === 'carb') c = c.filter(i => i !== got.prot);
      if (!c.length) { warn.add(`${meal.l}: marca ${label}`); c = DEFAULTS[role].filter(i => S.get().prefs[i] !== -1); }
      got[role] = pick(c, used, r);
    }
    const K = T.kcal * meal.share, P = T.prot * meal.share, G = T.fat * meal.share;
    const ing = {};
    const v = id => FOODS[id].v;
    if (meal.id === 'com' || meal.id === 'cen') {
      const legume = has(got.prot, 'leg');
      ing[got.veg] = 180;
      const veg2 = ids.filter(i => ok(i) && has(i, 'v') && i !== got.veg && !PANTRY.includes(i));
      if (veg2.length && r() < .5) { const x = pick(veg2, used, r); ing[got.veg] = 120; ing[x] = 80; }
      ing[got.prot] = cl(P * (legume ? .75 : .85) / (v(got.prot)[1] / 100), legume ? 200 : 60, legume ? 400 : 260);
      const oil = ok('aceite') ? 'aceite' : ids.find(i => ok(i) && has(i, 'g'));
      if (oil) { const m = macros(ing); ing[oil] = cl((G - m[3]) / (v(oil)[3] / 100), 0, oil === 'aceite' ? 15 : 80); if (ing[oil] < 3) delete ing[oil]; }
      const m = macros(ing);
      if (!(legume && r() < .5)) ing[got.carb] = cl((K - m[0]) / (v(got.carb)[0] / 100), 30, 450);
    } else if (meal.id === 'des') {
      ing[got.fruit] = FOODS[got.fruit].u || 120;
      ing[got.prot] = FOODS[got.prot].liq ? 250 : has(got.prot, 'd') ? cl(P * .6 / (v(got.prot)[1] / 100), 125, 300) : cl(P * .6 / (v(got.prot)[1] / 100), 40, 180);
      const nuts = ids.filter(i => ok(i) && has(i, 'n'));
      if (nuts.length && r() < .5) ing[pick(nuts, used, r)] = 15;
      const m = macros(ing);
      ing[got.carb] = cl((K - m[0]) / (v(got.carb)[0] / 100), 25, 140);
    } else {
      ing[got.prot] = FOODS[got.prot].liq ? 250 : has(got.prot, 'd') ? 150 : 60;
      const m = macros(ing);
      const e = got.extra;
      ing[e] = cl((K - m[0]) / (v(e)[0] / 100), has(e, 'n') ? 10 : 80, has(e, 'n') ? 30 : 250);
    }
    for (const id in ing) ing[id] = roundG(id, ing[id]);
    const main = meal.id === 'des' ? got.carb : got.prot;
    const others = Object.keys(ing).filter(i => i !== main && i !== 'aceite').map(i => FOODS[i].n.toLowerCase());
    const name = FOODS[main].n + (others.length ? ' con ' + (others.length > 1 ? others.slice(0, -1).join(', ') + ' y ' : '') + others[others.length - 1] : '');
    return { name, ing, steps: steps(meal.id, got) };
  }

  function steps(meal, got) {
    if (meal === 'des') return ['Prepara el cereal o el pan (tostado, o con la leche o el yogur).', 'Acompaña con la proteína y la fruta.'];
    if (meal === 'mer') return ['Lista en un minuto.'];
    const p = FOODS[got.prot];
    const how = p.c === 0 ? 'Haz la carne a la plancha o al horno con un poco de aceite y especias.' : p.c === 1 ? 'Haz el pescado a la plancha, al horno o en papillote.' : has(got.prot, 'leg') ? 'Calienta las legumbres con un sofrito de las verduras.' : got.prot === 'huevo' ? 'Haz los huevos en tortilla, revueltos o a la plancha.' : 'Saltea la proteína a fuego fuerte.';
    return [how, 'Cuece, asa o saltea las verduras.', 'Sirve con el hidrato y aliña con el aceite.'];
  }

  function generate() {
    const d = S.get(), ok = allowedFn(), r = rng(d.seed || 1);
    const usedR = {}, usedF = {}, warn = new Set(), prev = {}, days = [];
    for (let i = 0; i < 7; i++) {
      const T0 = dayTargets(i); if (!T0) return null;
      // tus alimentos añadidos cuentan primero: el resto del menú se ajusta a lo que queda
      const EX = extrasFor(d, i), xm = macros(Object.fromEntries(EX.map(x => [x.f, x.g])));
      const T = { ...T0, kcal: Math.max(T0.kcal * .5, T0.kcal - xm[0]), prot: Math.max(T0.prot * .5, T0.prot - xm[1]), fat: Math.max(T0.fat * .5, T0.fat - xm[3]) };
      const meals = mealsFor(d.profile.meals).map(meal => {
        const cands = RECIPES.filter(x => (x.m.includes(meal.id) || (meal.id === 'alm' && x.m.includes('mer'))) && Object.keys(x.i).every(ok) && prev[meal.id] !== x.n && (usedR[x.n] || 0) < 2);
        let out;
        if (cands.length && r() < .45) {
          const rc = cands[Math.floor(r() * cands.length)];
          usedR[rc.n] = (usedR[rc.n] || 0) + 1; prev[meal.id] = rc.n;
          const k = cl(T.kcal * meal.share / macros(rc.i)[0], .6, 1.9);
          const ing = {}; for (const [id, g] of Object.entries(rc.i)) ing[id] = roundG(id, g * k);
          out = { name: rc.n, ing, steps: rc.s };
        } else out = compose(meal, T, ok, usedF, r, warn);
        return { meal, ...out, mac: macros(out.ing) };
      });
      addExtras(meals, EX);
      let tot = [0, 0, 0, 0, 0]; meals.forEach(m => m.mac.forEach((v, k) => tot[k] += v));
      // Día corto de proteína: cazo de proteína en polvo en la merienda (o en el desayuno)
      const gap = T0.prot - tot[1];
      if (gap > 12 && d.prefs.whey !== -1) {
        const n = Math.min(2, Math.max(1, Math.round(gap / 23))), host = meals.find(m => m.meal.id === 'mer') || meals.find(m => m.meal.id === 'alm') || meals[0];
        host.ing = { ...host.ing, whey: 30 * n };
        host.steps = [...host.steps, `${n === 1 ? 'Un cazo' : 'Dos cazos'} de proteína en polvo con agua o leche para llegar a tu proteína del día.`];
        host.scoop = n;
        // compensar sus calorías quitando hidrato en comida y cena
        let extra = FOODS.whey.v[0] * .3 * n;
        for (const m of meals.filter(m => m.meal.id === 'com' || m.meal.id === 'cen')) {
          const id = Object.keys(m.ing).filter(i => has(i, 'c') || has(i, 'cb')).sort((a, b) => FOODS[b].v[2] * m.ing[b] - FOODS[a].v[2] * m.ing[a])[0];
          if (!id) continue;
          const kc = FOODS[id].v[0] / 100, cut = Math.min(extra / 2, m.ing[id] * .4 * kc);
          m.ing = { ...m.ing, [id]: roundG(id, m.ing[id] - cut / kc) };
        }
        for (const m of meals) m.mac = macros(m.ing);
        tot = [0, 0, 0, 0, 0]; meals.forEach(m => m.mac.forEach((v, k) => tot[k] += v));
      }
      days.push({ T: T0, meals, tot });
    }
    return { days, warn: [...warn] };
  }

  function shopping(days) {
    const agg = {};
    days.forEach(dd => dd.meals.forEach(m => { for (const [id, g] of Object.entries(m.ing)) agg[id] = (agg[id] || 0) + g; }));
    return CATS.map((c, ci) => ({ c, items: Object.entries(agg).filter(([id]) => FOODS[id].c === ci).sort((a, b) => b[1] - a[1]) })).filter(x => x.items.length);
  }

  function foodRows() {
    const d = S.get(), q = norm(ui.q.trim());
    const rows = Object.entries(FOODS).filter(([id, f]) => (ui.cat < 0 || f.c === ui.cat) && (!q || norm(f.n).includes(q)) &&
      (ui.show === 'all' || (ui.show === 'yes' ? d.prefs[id] === 1 : d.prefs[id] === -1)));
    if (!rows.length) return '<p class="muted">Ningún alimento con ese filtro.</p>';
    return rows.map(([id, f]) => {
      const v = d.prefs[id] || 0;
      return `<div class="irow"><div class="a"><b>${esc(f.n)}</b><span>${n0(f.v[0])} kcal · P ${f.v[1]} · H ${f.v[2]} · G ${f.v[3]} por 100 ${f.liq ? 'ml' : 'g'}</span></div>
        <button class="seg yes" data-pref="${id}" data-v="1" aria-pressed="${v === 1}" aria-label="Me gusta: ${esc(f.n)}">Me gusta</button>
        <button class="seg no" data-pref="${id}" data-v="-1" aria-pressed="${v === -1}" aria-label="No me gusta: ${esc(f.n)}">No</button></div>`;
    }).join('');
  }

  const drawFoods = () => { const el = document.getElementById('flist'); if (el) el.innerHTML = foodRows(); };
  const drawCount = () => { const d = S.get(), el = document.getElementById('fcount'); if (el) el.textContent = `${Object.values(d.prefs).filter(v => v === 1).length} te gustan · ${Object.values(d.prefs).filter(v => v === -1).length} no`; };

  // Fecha de esta semana que corresponde a un día del menú (0 = lunes)
  function dateOf(day) { const now = new Date(), wd = (now.getDay() + 6) % 7, x = new Date(now); x.setDate(now.getDate() + (day - wd)); return S.iso(x); }
  const eaten = m => Object.entries(m.ing).filter(([f]) => !ui.skip[`${ui.day}:${m.meal.id}:${f}`]).map(([f, g]) => ({ f, g }));

  // Alimentos que añades tú a una comida: un día concreto o todos los días
  function extrasFor(d, day) { return (d.extras || []).map((x, i) => ({ ...x, i })).filter(x => x.days === 'all' || (x.days || []).includes(day)); }
  function addExtras(meals, EX) {
    for (const x of EX) {
      let m = meals.find(m => m.meal.id === x.meal);
      if (!m) {
        const order = ['des', 'alm', 'com', 'mer', 'cen'], idx = order.indexOf(x.meal);
        m = meals.filter(mm => order.indexOf(mm.meal.id) <= idx).pop() || meals[0];
        if (!m) continue;
      }
      m.ing = { ...m.ing, [x.f]: (m.ing[x.f] || 0) + x.g };
      (m.added ||= []).push(x);
    }
    for (const m of meals) m.mac = macros(m.ing);
  }
  const withExtras = (d, week) => week.map((day, i) => { const w = JSON.parse(JSON.stringify(day || {})); for (const x of extrasFor(d, i)) (w[x.meal] ||= []).push({ f: x.f, g: x.g }); return w; });

  // Menú importado (PDF o texto de un especialista) con la misma forma que el generado
  function importedDays(week) {
    return week.map((day, i) => {
      const T = dayTargets(i);
      const meals = MEAL_ORDER.filter(id => (day[id] || []).length).map(id => {
        const ing = {}; for (const it of day[id]) ing[it.f] = (ing[it.f] || 0) + it.g;
        return { meal: { id, l: MEAL_L[id] }, name: Object.keys(ing).map(f => FOODS[f].n).join(', '), ing, steps: [], mac: macros(ing) };
      });
      addExtras(meals, extrasFor(S.get(), i));
      const tot = [0, 0, 0, 0, 0]; meals.forEach(m => m.mac.forEach((v, k) => tot[k] += v));
      return { T, meals, tot };
    });
  }

  // Nota del menú importado: semana y cada día
  function planEval(week, compact) {
    const E = evaluatePlan(week);
    if (E.score == null) return '';
    const ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
    const cls = x => x >= 85 ? 'good' : x >= 65 ? 'mid' : 'low';
    return `<div class="peval">
      <div class="score ${cls(E.score)}"><b>${E.score}</b><div><h3>${E.verdict}</h3><p class="small">Valoración según tu objetivo, tu peso y criterios generales de nutrición. Orientativo: si te lo ha pautado un especialista, manda su criterio.</p></div></div>
      <div class="dscores">${E.days.map((e, i) => `<span class="${e ? cls(e.score) : ''}"><small>${DAYS[i].slice(0, 3)}</small><b>${e ? e.score : '–'}</b></span>`).join('')}</div>
      <ul class="checks">${E.checks.map(c => `<li class="s-${c.status}"><i>${ICON[c.status]}</i><div><b>${esc(c.title)}</b><p>${esc(c.detail)}</p></div></li>`).join('')}</ul>
      ${compact ? '' : (() => { const e = E.days[ui.day]; return e ? `<h2 style="margin-top:12px">El ${DAYS[ui.day].toLowerCase()}: ${e.score} · ${esc(e.verdict)}</h2><ul class="checks">${e.checks.filter(c => c.status !== 'ok').map(c => `<li class="s-${c.status}"><i>${ICON[c.status]}</i><div><b>${esc(c.title)}</b><p>${esc(c.detail)}</p></div></li>`).join('') || '<li class="s-ok"><i>✓</i><div><b>Todo en orden este día</b></div></li>'}</ul>` : ''; })()}
    </div>`;
  }

  function importCard(d) {
    const R = ui.imp?.review;
    if (ui.imp?.busy) return `<section class="card"><h2>Menú de un especialista</h2><p>Leyendo ${esc(ui.imp.busy)}…</p></section>`;
    if (R) {
      const day = R.week[ui.rday] || {};
      const n = R.week.reduce((a, w) => a + Object.values(w).reduce((b, l) => b + l.length, 0), 0);
      const opts = Object.entries(FOODS).sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')).map(([id, f]) => `<option value="${id}">${esc(f.n)}</option>`).join('');
      const unk = R.unknown.map((u, i) => [u, i]).filter(([u]) => u.day == null || u.day === ui.rday).slice(0, 40);
      return `<section class="card imp">
        <h2>Revisa el menú importado</h2>
        <p class="muted">${esc(R.name)} · ${R.mode === 'tabla' ? 'tabla con los días en columnas' : R.mode === 'tabla-filas' ? 'tabla con los días en filas' : R.mode === 'lista' ? 'lista por días' : 'el mismo menú todos los días'} · ${n} alimentos reconocidos${R.unknown.length ? ` · ${R.unknown.length} sin reconocer` : ''}. Corrige los gramos si hace falta: cuando el plan no dice cantidad se pone una ración normal, y el arroz, la pasta y las legumbres en crudo se pasan a cocido.</p>
        <div class="degs week">${DAYS.map((x, i) => `<button class="deg${i === ui.rday ? ' r' : ''}" data-rday="${i}" aria-pressed="${i === ui.rday}"><b>${x.slice(0, 3)}</b><span>${n0(Object.values(R.week[i]).flat().reduce((a, it) => a + FOODS[it.f].v[0] * it.g / 100, 0))} kcal</span></button>`).join('')}</div>
        ${MEAL_ORDER.filter(m => (day[m] || []).length).map(m => `<div class="rv"><h3>${MEAL_L[m]}</h3><ul class="ing">${day[m].map((it, k) => `<li><span class="nm">${esc(FOODS[it.f].n)}${it.raw ? `<small>${esc(it.raw)}</small>` : ''}</span><label class="gi"><input type="number" min="0" step="5" value="${Math.round(it.g)}" data-ig="${m}:${k}" aria-label="Gramos de ${esc(FOODS[it.f].n)}"> g</label><button class="x" data-idel="${m}:${k}" aria-label="Quitar ${esc(FOODS[it.f].n)}">✕</button></li>`).join('')}</ul></div>`).join('') || '<p class="small">Este día no tiene comidas reconocidas.</p>'}
        ${unk.length ? `<div class="warnbox unk"><b>Sin reconocer${R.mode !== 'igual todos los días' ? ' este día' : ''}</b><p class="muted small">Elige el alimento más parecido o déjalo (agua, café, infusiones y especias no cuentan).</p>${unk.map(([u, i]) => `<div class="ur"><span>${esc(MEAL_L[u.meal] || '')}: «${esc(u.raw)}»</span><select data-umap="${i}"><option value="">Elegir alimento…</option>${opts}</select></div>`).join('')}</div>` : ''}
        <h2 style="margin-top:14px">Valoración del menú</h2>
        ${planEval(R.week, true)}
        <div class="row" style="margin-top:12px"><button class="main" id="impok"${n ? '' : ' disabled'}>Usar este menú</button><button id="impcancel">Cancelar</button></div>
      </section>`;
    }
    const has = !!d.imported, use = has && d.useImported;
    return `<section class="card imp">
      <h2>Menú de un especialista</h2>
      ${has ? `<div class="row"><button class="seg" data-src="app" aria-pressed="${!use}">Menú de la app</button><button class="seg" data-src="imp" aria-pressed="${use}">Menú importado</button></div>
        <p class="muted small" style="margin-top:8px">${esc(d.imported.name)} · importado el ${new Date(d.imported.date).toLocaleDateString('es-ES')}. ${use ? 'Se compara con tu objetivo de calorías y proteína; si tu especialista te ha dado otras cifras, manda su criterio.' : ''}</p>` :
      `<p class="muted">Sube el menú semanal que te haya dado tu dietista-nutricionista (PDF o texto) y la app calcula las calorías y los macros de cada comida y de cada día, lo compara con tu objetivo y te deja apuntarlo en el diario. El archivo se lee en tu dispositivo: no se envía a ningún sitio.</p>`}
      <div class="row" style="margin-top:8px"><label class="filebtn"><input type="file" id="impfile" accept=".pdf,.txt,application/pdf,text/plain">${has ? 'Subir otro PDF' : 'Subir menú en PDF'}</label>${has ? '<button id="impdel">Quitar menú importado</button>' : ''}</div>
      <details class="paste"><summary>O pega el texto del menú</summary><textarea id="imptxt" rows="7" placeholder="Lunes\nDesayuno: café con leche y 2 tostadas con aceite\nComida: 150 g de pollo con 60 g de arroz y ensalada\n…"></textarea><button id="imptext">Leer texto</button></details>
      ${ui.imp?.err ? `<p class="fb bad">${esc(ui.imp.err)}</p>` : ''}
    </section>`;
  }

  function draw() {
    const d = S.get(), useImp = !!(d.imported && d.useImported);
    const G = useImp ? (dayTargets(0) ? { days: importedDays(d.imported.week), warn: [] } : null) : generate();
    if (!G) { root.innerHTML = `<div class="card"><p>Añade tu peso en <a href="#progreso">Progreso</a> para calcular tus calorías.</p></div>`; return; }
    // ajustes guardados por día (menú de la app según su semilla, o menú importado)
    const src = useImp ? 'imp' : 'app' + (d.seed || 1), fix = (d.dayFix || {})[src] || {};
    G.days.forEach((DD, i) => {
      const o = fix[i]; if (!o) return;
      for (const m of DD.meals) if (o[m.meal.id]) { m.ing = { ...o[m.meal.id] }; m.mac = macros(m.ing); }
      DD.tot = [0, 0, 0, 0, 0]; DD.meals.forEach(m => m.mac.forEach((v, k) => DD.tot[k] += v)); DD.fixed = true;
    });
    const dayMap = DD => Object.fromEntries(DD.meals.map(m => [m.meal.id, { ...m.ing }]));
    const { days, warn } = G, D = days[ui.day], T = D.T, TT = S.targets();
    root._fix = { src, days };
    const need = D.meals.length ? needs(dayMap(D), T) : [];
    const prop = need.length ? optimizeDay(dayMap(D), T, d.prefs) : null;
    const badDays = days.map((DD, i) => DD.meals.length && needs(dayMap(DD), DD.T).length ? i : -1).filter(i => i >= 0);
    const bar = (l, v, tg, cls) => `<div class="mb"><span>${l}</span><div class="prog"><i class="${cls}" style="width:${Math.min(100, v / tg * 100).toFixed(0)}%"></i></div><b>${n0(v)} / ${n0(tg)} g</b></div>`;
    const list = shopping(days);
    root._list = list; root._days = days;

    root.innerHTML = `
      <section class="card"${useImp ? ' hidden' : ''}>
        <h2>Mis alimentos</h2>
        <div class="row"><p class="big sp" id="fcount"></p><button class="${ui.foods ? '' : 'main'}" id="tfoods" aria-expanded="${ui.foods}">${ui.foods ? 'Cerrar lista' : 'Elegir alimentos'}</button></div>
        <p class="muted">${Object.keys(FOODS).length} alimentos. El menú usa los que te gustan; aceite, cebolla y tomate van siempre que no los descartes.</p>
        ${ui.foods ? `<div class="fpick">
          <input type="text" id="fq" placeholder="Buscar: pollo, yogur, arroz…" value="${esc(ui.q)}" aria-label="Buscar alimento">
          <div class="row"><select id="fcat" aria-label="Categoría"><option value="-1">Todas las categorías</option>${CATS.map((c, i) => `<option value="${i}"${ui.cat === i ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="row">${[['all', 'Todos'], ['yes', 'Me gustan'], ['no', 'No me gustan']].map(([k, l]) => `<button class="seg" data-show="${k}" aria-pressed="${ui.show === k}">${l}</button>`).join('')}</div>
          <div id="flist" class="flist">${foodRows()}</div></div>` : ''}
        <label class="chk"><input type="checkbox" id="only"${d.onlyLiked ? ' checked' : ''}> Usar solo los alimentos que me gustan</label>
      </section>

      ${importCard(d)}
      ${warn.length ? `<div class="card warnbox"><b>Para que el menú use solo tus alimentos:</b><ul>${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="muted">Mientras tanto se usa un alimento habitual que no has descartado (marcado como «sugerido»).</p></div>` : ''}

      <section class="card">
        <h2>${useImp ? 'Menú importado' : 'Menú de la semana'}</h2>
        <p class="muted">${useImp ? 'Tu objetivo: media' : 'Media'} ${n0(TT.kcal)} kcal al día · P ${n0(TT.prot)} g · H ${n0(TT.carb)} g · G ${n0(TT.fat)} g. Los días de entreno llevan más hidratos.</p>
        <div class="degs week">${days.map((x, i) => `<button class="deg${i === ui.day ? ' r' : ''}" data-d="${i}" aria-pressed="${i === ui.day}"><b>${DAYS[i].slice(0, 3)}</b><span>${n0(x.tot[0])} kcal</span><span>${x.T.training ? 'Entreno' : 'Descanso'}</span></button>`).join('')}</div>
        <div class="row" style="margin-top:10px">${useImp ? '' : '<button id="regen">Otra semana</button>'}<button id="shop" aria-expanded="${ui.list}">Lista de la compra</button><button class="main" id="todiary">Apuntar el ${DAYS[ui.day].toLowerCase()} en el diario</button></div>
        ${ui.msg ? `<p class="fb ok">${esc(ui.msg)}</p>` : ''}
        ${useImp ? `<h2 style="margin-top:14px">Valoración del menú</h2>${planEval(days.map(DD => Object.fromEntries(DD.meals.map(m => [m.meal.id, Object.entries(m.ing).map(([f, g]) => ({ f, g }))])))) }` : ''}
        ${ui.list ? `<div class="shop">
          <div class="row"><h3 class="sp">Lista de la compra · 7 días</h3><button id="copy">Copiar</button></div>
          <div class="shopc">${list.map(x => `<div><h4>${x.c}</h4><ul>${x.items.map(([id, g]) => `<li><span>${esc(FOODS[id].n)}</span><b>${qty(id, g)}</b></li>`).join('')}</ul></div>`).join('')}</div>
        </div>` : ''}
      </section>

      <section class="card">
        <h3>${DAYS[ui.day]} · ${T.training ? 'día de entreno' : 'día de descanso'}</h3>
        <p class="big">Total: ${n0(D.tot[0])} kcal · P ${n0(D.tot[1])} g · H ${n0(D.tot[2])} g · G ${n0(D.tot[3])} g</p>
        <p class="muted">Objetivo ${n0(T.kcal)} kcal · fibra ${n0(D.tot[4])} g</p>
        <div class="mbars">${bar('Proteínas', D.tot[1], T.prot, 'p')}${bar('Hidratos', D.tot[2], T.carb, 'c')}${bar('Grasas', D.tot[3], T.fat, 'g')}</div>
        ${prop ? `<div class="fixbox"><b>Para llevar el ${DAYS[ui.day].toLowerCase()} a tu objetivo</b> <span class="small">(${esc(need.join(', '))})</span>
          <ul>${prop.changes.map(c => `<li>${esc(MEAL_L[c.m] || c.m)}: ${esc(FOODS[c.f].n)} ${c.a ? `${n0(c.a)} → <b>${n0(c.b)} g</b>` : `<b>+ ${n0(c.b)} g</b>`}</li>`).join('')}</ul>
          <p class="small">Quedaría en ${n0(prop.tot[0])} kcal · P ${n0(prop.tot[1])} g · H ${n0(prop.tot[2])} g · G ${n0(prop.tot[3])} g.</p>
          <div class="row"><button class="main" data-fixday="${ui.day}">Aplicar</button>${badDays.length > 1 ? `<button data-fixall>Ajustar los ${badDays.length} días que lo necesitan</button>` : ''}</div></div>`
        : D.meals.length ? `<p class="fb ok">✓ Día en tu objetivo de calorías, proteína, grasas y fruta y verdura.</p>` : ''}
        ${D.fixed ? `<div class="row"><span class="small">Cantidades ajustadas por la app.</span><button class="seg sm" data-unfix="${ui.day}">Deshacer ajuste</button></div>` : ''}
      </section>
      ${!D.meals.length ? `<section class="card"><p>Tu menú importado no tiene comidas para el ${DAYS[ui.day].toLowerCase()}. Puedes subirlo de nuevo y añadirlas en la revisión.</p></section>` : ''}
      ${D.meals.map(m => `
        <details class="meal" open>
          <summary><span class="ml">${m.meal.l} · ${n0(m.mac[0])} kcal</span><b>${esc(m.name)}</b><span class="muted">P ${n0(m.mac[1])} g · H ${n0(m.mac[2])} g · G ${n0(m.mac[3])} g</span></summary>
          <ul class="ing">${Object.entries(m.ing).map(([id, g]) => { const k = `${ui.day}:${m.meal.id}:${id}`, on = !ui.skip[k]; return `<li class="${on ? '' : 'off'}"><label class="eat"><input type="checkbox" data-eat="${k}"${on ? ' checked' : ''} aria-label="He comido ${esc(FOODS[id].n)}"><span>${esc(FOODS[id].n)}${(m.added || []).some(x => x.f === id) ? ' <em class="tag add">añadido</em>' : ''}${useImp || (m.added || []).some(x => x.f === id) ? '' : id === 'whey' ? ' <em class="tag">cazo de proteína</em>' : d.prefs[id] === 1 ? '' : PANTRY.includes(id) ? ' <em class="tag">despensa</em>' : ' <em class="tag sug">sugerido</em>'}</span></label><span>${qty(id, g)}</span><span>${n0(FOODS[id].v[0] * g / 100)} kcal</span></li>`; }).join('')}</ul>
          ${(m.added || []).length ? `<p class="small addl">Añadido por ti: ${m.added.map(x => `${esc(FOODS[x.f].n)} ${n0(x.g)} g${x.days === 'all' ? ' (todos los días)' : ''} <button class="x" data-exdel="${x.i}" aria-label="Quitar ${esc(FOODS[x.f].n)}">✕</button>`).join(' · ')}</p>` : ''}
          ${ui.addTo === m.meal.id ? `<div class="addf"><input list="foodlist" id="axf" placeholder="Alimento: palomitas, pan, queso…" aria-label="Alimento a añadir"><label><input type="number" id="axg" min="1" step="5" value="100" aria-label="Gramos"> g</label><label class="chk"><input type="checkbox" id="axall"> Todos los días</label><div class="row"><button class="main" data-exadd="${m.meal.id}">Añadir</button><button data-addto="">Cancelar</button></div><p class="small" id="axmsg"></p></div>` : `<button class="addb" data-addto="${m.meal.id}">+ Añadir alimento a ${m.meal.l.toLowerCase()}</button>`}
          ${m.steps.length ? `<ol class="steps">${m.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
          ${(() => { const dd = d.diary[dateOf(ui.day)]?.[m.meal.id]; const done = dd && dd.length; return `<div class="row mlog"><button class="${done ? '' : 'main'}" data-logmeal="${m.meal.id}">${done ? '✓ En el diario · volver a apuntar' : 'Me lo he comido: apuntar en el diario'}</button><span class="muted small">Desmarca lo que no hayas comido.</span></div>`; })()}
        </details>`).join('')}
      <section class="card total"${D.meals.length ? '' : ' hidden'}>
        <h2>Total del ${DAYS[ui.day].toLowerCase()}</h2>
        <p class="big">${n0(D.tot[0])} kcal · P ${n0(D.tot[1])} g · H ${n0(D.tot[2])} g · G ${n0(D.tot[3])} g</p>
        <table><thead><tr><th></th><th>Total</th><th>Objetivo</th><th>Diferencia</th></tr></thead><tbody>
          ${[['Calorías', D.tot[0], T.kcal, 'kcal'], ['Proteínas', D.tot[1], T.prot, 'g'], ['Hidratos', D.tot[2], T.carb, 'g'], ['Grasas', D.tot[3], T.fat, 'g'], ['Fibra', D.tot[4], 25, 'g']].map(([l, v, tg, u]) => `<tr><td>${l}</td><td>${n0(v)} ${u}</td><td>${l === 'Fibra' ? 'mín. ' : ''}${n0(tg)} ${u}</td><td>${(v - tg >= 0 ? '+' : '') + n0(v - tg)}</td></tr>`).join('')}
        </tbody></table>
        <p class="muted">Por comidas: ${D.meals.map(m => `${m.meal.l.toLowerCase()} ${n0(m.mac[0])}`).join(' · ')} kcal.</p>
      </section>
      <datalist id="foodlist">${Object.values(FOODS).map(f => `<option value="${esc(f.n)}">`).join('')}</datalist>
      <p class="muted">Valores aproximados de tablas de composición de alimentos. Orientativo: no sustituye el consejo de un dietista-nutricionista.</p>`;
    drawCount();
  }

  root.addEventListener('input', ev => { if (ev.target.id === 'fq') { ui.q = ev.target.value; drawFoods(); } });
  root.addEventListener('change', ev => {
    if (ev.target.id === 'fcat') { ui.cat = +ev.target.value; drawFoods(); }
    if (ev.target.id === 'only') S.set(d => { d.onlyLiked = ev.target.checked; });
    if (ev.target.id === 'impfile' && ev.target.files[0]) {
      const file = ev.target.files[0];
      ui.imp = { busy: file.name }; draw();
      importFile(file).then(r => { ui.imp = { review: { ...r, name: file.name } }; ui.rday = 0; draw(); })
        .catch(e => { console.warn(e); ui.imp = { err: 'No se ha podido leer el archivo. Si es un PDF escaneado (una foto), copia el texto y pégalo abajo.' }; draw(); });
    }
    if (ev.target.dataset.ig) { const [m, k] = ev.target.dataset.ig.split(':'); ui.imp.review.week[ui.rday][m][+k].g = Math.max(0, +ev.target.value || 0); draw(); }
    if (ev.target.dataset.umap != null && ev.target.value) {
      const R = ui.imp.review, u = R.unknown[+ev.target.dataset.umap], f = ev.target.value;
      for (const dd of u.day == null ? [0, 1, 2, 3, 4, 5, 6] : [u.day]) (R.week[dd][u.meal] ||= []).push({ f, g: defaultG(f), raw: u.raw });
      R.unknown.splice(+ev.target.dataset.umap, 1); draw();
    }
    const k = ev.target.dataset.eat;
    if (k) { if (ev.target.checked) delete ui.skip[k]; else ui.skip[k] = 1; ev.target.closest('li').classList.toggle('off', !ev.target.checked); }
  });
  let pending = false;
  root.addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.pref) {
      // marcar gustos sin redibujar toda la página (se rehace el menú al cerrar la lista)
      const id = b.dataset.pref, v = +b.dataset.v, d = S.get();
      if (d.prefs[id] === v) delete d.prefs[id]; else d.prefs[id] = v;
      S.save(); pending = true; drawFoods(); drawCount();
      return;
    }
    if (b.dataset.show) { ui.show = b.dataset.show; root.querySelectorAll('[data-show]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawFoods(); return; }
    if (b.dataset.d) { ui.day = +b.dataset.d; ui.msg = ''; draw(); return; }
    if (b.dataset.addto != null) { ui.addTo = b.dataset.addto || null; draw(); if (ui.addTo) document.getElementById('axf')?.focus(); return; }
    if (b.dataset.exadd) {
      const name = document.getElementById('axf').value.trim(), g = +document.getElementById('axg').value, all = document.getElementById('axall').checked;
      const id = Object.keys(FOODS).find(k => norm(FOODS[k].n) === norm(name)) || (search(name, 1)[0] || [])[0];
      if (!id || !(g > 0)) { document.getElementById('axmsg').textContent = 'Elige un alimento de la lista y los gramos.'; return; }
      const meal = b.dataset.exadd, day = ui.day; ui.addTo = null;
      S.set(d => { (d.extras ||= []).push({ f: id, g, meal, days: all ? 'all' : [day] }); delete d.dayFix; });
      return;
    }
    if (b.dataset.exdel != null) { const i = +b.dataset.exdel; S.set(d => { d.extras.splice(i, 1); delete d.dayFix; }); return; }
    if (b.dataset.rday) { ui.rday = +b.dataset.rday; draw(); return; }
    if (b.dataset.idel) { const [m, k] = b.dataset.idel.split(':'); ui.imp.review.week[ui.rday][m].splice(+k, 1); draw(); return; }
    if (b.id === 'imptext') {
      const txt = document.getElementById('imptxt').value;
      if (!txt.trim()) return;
      ui.imp = { review: { ...importText(txt), name: 'Texto pegado' } }; ui.rday = 0; draw(); return;
    }
    if (b.id === 'impcancel') { ui.imp = null; draw(); return; }
    if (b.id === 'impok') { const R = ui.imp.review; ui.imp = null; ui.skip = {}; S.set(d => { if (d.dayFix) delete d.dayFix.imp; d.imported = { name: R.name, date: Date.now(), week: R.week.map(w => Object.fromEntries(Object.entries(w).map(([m, l]) => [m, l.map(({ f, g }) => ({ f, g: Math.round(g) }))]))) }; d.useImported = true; }); return; }
    if (b.id === 'impdel') { ui.skip = {}; S.set(d => { delete d.imported; d.useImported = false; }); return; }
    if (b.dataset.src) { ui.skip = {}; S.set(d => { d.useImported = b.dataset.src === 'imp'; }); return; }
    if (b.id === 'tfoods') { ui.foods = !ui.foods; if (pending) { pending = false; S.set(() => { }); } else draw(); if (ui.foods) document.getElementById('fq')?.focus(); return; }
    if (b.dataset.fixday != null || b.dataset.fixall != null) {
      const { src, days } = root._fix, d0 = S.get();
      const list = b.dataset.fixall != null ? days.map((_, i) => i) : [+b.dataset.fixday];
      const out = {};
      for (const i of list) {
        const DD = days[i]; if (!DD.meals.length) continue;
        const map = Object.fromEntries(DD.meals.map(m => [m.meal.id, { ...m.ing }]));
        if (!needs(map, DD.T).length) continue;
        const P = optimizeDay(map, DD.T, d0.prefs); if (P) out[i] = P.day;
      }
      ui.skip = {};
      S.set(d => { const F = ((d.dayFix ||= {})[src] ||= {}); Object.assign(F, out); });
      return;
    }
    if (b.dataset.unfix != null) { const { src } = root._fix, i = +b.dataset.unfix; S.set(d => { delete d.dayFix[src][i]; }); return; }
    if (b.id === 'regen') { ui.msg = ''; S.set(d => { d.seed = (d.seed || 1) + 1; }); return; }
    if (b.id === 'shop') { ui.list = !ui.list; draw(); return; }
    if (b.id === 'copy') {
      const txt = root._list.map(x => x.c + '\n' + x.items.map(([id, g]) => `- ${FOODS[id].n}: ${qty(id, g)}`).join('\n')).join('\n\n');
      try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiada'; } catch (e) { b.textContent = 'No se pudo copiar'; }
      return;
    }
    if (b.id === 'todiary') {
      const date = dateOf(ui.day), D = root._days[ui.day];
      ui.msg = `Apuntado en el diario del ${new Date(date + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}.`;
      S.set(d => { d.diary[date] = Object.fromEntries(D.meals.map(m => [m.meal.id, eaten(m)])); });
    }
    if (b.dataset.logmeal) {
      const date = dateOf(ui.day), m = root._days[ui.day].meals.find(x => x.meal.id === b.dataset.logmeal);
      S.set(d => { (d.diary[date] ||= {})[m.meal.id] = eaten(m); });
    }
  });

  S.onChange(draw);
  draw();
}
