import * as S from './store.js';
import { FOODS, CATS, MEALS, RECIPES, macros } from './foods.js';

{
  const root = document.getElementById('v-nutricion');
  const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const n0 = v => Math.round(v).toLocaleString('es-ES');
  let day = (new Date().getDay() + 6) % 7, showList = false;

  function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function roundG(id, g) {
    const f = FOODS[id];
    if (f.u) return Math.max(f.u, Math.round(g / f.u) * f.u);
    if (id === 'aceite' || id === 'miel') return Math.max(3, Math.round(g));
    return Math.max(5, Math.round(g / 5) * 5);
  }

  // Genera la semana: evita lo que no gusta, prioriza lo que gusta, no repite seguido y ajusta raciones a las calorías.
  function generate() {
    const d = S.get(), t = S.targets(), prefs = d.prefs, r = rng(d.seed || 1);
    if (!t) return null;
    const used = {}, prev = {};
    const days = [];
    for (let i = 0; i < 7; i++) {
      const training = d.profile.days.includes(i);
      const dayK = t.kcal * (training ? 1.06 : .955);
      const meals = MEALS.map(meal => {
        let cands = RECIPES.filter(x => x.m.includes(meal.id) && !Object.keys(x.i).some(id => prefs[id] === -1));
        if (!cands.length) cands = RECIPES.filter(x => x.m.includes(meal.id));
        let best = null, bs = -1e9;
        for (const rc of cands) {
          const liked = Object.keys(rc.i).filter(id => prefs[id] === 1).length;
          const sc = liked * 1.4 + r() * 2 - (used[rc.n] || 0) * 1.8 - (prev[meal.id] === rc.n ? 5 : 0);
          if (sc > bs) { bs = sc; best = rc; }
        }
        used[best.n] = (used[best.n] || 0) + 1; prev[meal.id] = best.n;
        // Primero se ajustan las fuentes de proteína a la proteína de esa comida; luego el resto a las calorías.
        const isP = id => FOODS[id].c === 0 || id === 'skyr' || id === 'batido';
        const pPart = {}, oPart = {};
        for (const [id, g] of Object.entries(best.i)) (isP(id) ? pPart : oPart)[id] = g;
        const cl = (v, a, b) => Math.min(b, Math.max(a, v));
        const mP = macros(pPart), mO = macros(oPart);
        const kp = mP[1] ? cl((t.prot * meal.share - mO[1]) / mP[1], .5, 1.6) : 1;
        const ko = mO[0] ? cl((dayK * meal.share - mP[0] * kp) / mO[0], .5, 2.4) : 1;
        const ing = {};
        for (const [id, g] of Object.entries(best.i)) ing[id] = roundG(id, g * (isP(id) ? kp : ko));
        return { meal, recipe: best, ing, mac: macros(ing) };
      });
      const tot = [0, 0, 0, 0]; meals.forEach(m => m.mac.forEach((v, k) => tot[k] += v));
      days.push({ training, target: dayK, meals, tot });
    }
    return days;
  }

  function shopping(days) {
    const agg = {};
    days.forEach(dd => dd.meals.forEach(m => { for (const [id, g] of Object.entries(m.ing)) agg[id] = (agg[id] || 0) + g; }));
    return CATS.map((c, ci) => ({ c, items: Object.entries(agg).filter(([id]) => FOODS[id].c === ci).sort((a, b) => b[1] - a[1]) })).filter(x => x.items.length);
  }

  const qty = (id, g) => {
    const f = FOODS[id];
    if (f.u) return `${g / f.u} ${f.un}`;
    if (f.liq) return g >= 1000 ? (g / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' l' : g + ' ml';
    return g >= 1000 ? (g / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' kg' : g + ' g';
  };

  function draw() {
    const d = S.get(), t = S.targets(), days = generate();
    const nLike = Object.values(d.prefs).filter(v => v === 1).length, nNo = Object.values(d.prefs).filter(v => v === -1).length;
    const prefsHtml = CATS.map((c, ci) => `<div class="fc"><h4>${c}</h4><div class="chips">${Object.entries(FOODS).filter(([, f]) => f.c === ci).map(([id, f]) => {
      const v = d.prefs[id] || 0; return `<button class="food ${v === 1 ? 'yes' : v === -1 ? 'no' : ''}" data-f="${id}" aria-label="${f.n}: ${v === 1 ? 'me gusta' : v === -1 ? 'no me gusta' : 'sin marcar'}">${v === 1 ? '✓ ' : v === -1 ? '✕ ' : ''}${f.n}</button>`;
    }).join('')}</div></div>`).join('');

    if (!days) { root.innerHTML = `<section class="card"><p>Añade tu peso en <a href="#progreso">Mi progreso</a> para calcular tus calorías.</p></section>`; return; }
    const D = days[day];
    const bar = (l, v, tg, cls) => `<div class="mb"><span>${l}</span><div class="mt"><i class="${cls}" style="width:${Math.min(100, v / tg * 100).toFixed(0)}%"></i></div><b>${n0(v)} / ${n0(tg)} g</b></div>`;
    const carbT = (D.target - t.prot * 4 - t.fat * 9) / 4;
    const list = shopping(days);

    root.innerHTML = `
      ${d.sample ? `<div class="note"><span>Gustos y peso de <b>ejemplo</b>. Marca los tuyos y el menú se rehace al momento.</span></div>` : ''}
      <section class="card">
        <div class="ch"><h3>Tus gustos</h3><span class="small">${nLike} te gustan · ${nNo} no te gustan · toca para cambiar</span></div>
        <div class="fgrid">${prefsHtml}</div>
      </section>

      <section class="card">
        <div class="ch wrapr">
          <div><h3>Menú de la semana</h3><p class="small">Objetivo medio ${n0(t.kcal)} kcal/día · P ${n0(t.prot)} g · H ${n0(t.carb)} g · G ${n0(t.fat)} g. Los días de entreno llevan un 6 % más, sobre todo en hidratos.</p></div>
          <div class="acts"><button class="btn" id="regen">Generar otra semana</button><button class="btn solid" id="shop" aria-expanded="${showList}">Lista de la compra</button></div>
        </div>
        ${showList ? `<div class="shop">
          <div class="ch"><h4>Lista de la compra · 7 días</h4><button class="btn" id="copy">Copiar lista</button></div>
          <div class="shopc">${list.map(x => `<div><h5>${x.c}</h5><ul>${x.items.map(([id, g]) => `<li><span>${FOODS[id].n}</span><b>${qty(id, g)}</b></li>`).join('')}</ul></div>`).join('')}</div>
        </div>` : ''}
        <div class="week" role="tablist">${days.map((x, i) => `<button role="tab" data-d="${i}" aria-selected="${i === day}">
          <b>${DAYS[i].slice(0, 3)}</b><span>${n0(x.tot[0])} kcal</span>${x.training ? '<em>Entreno</em>' : '<em class="rest">Descanso</em>'}</button>`).join('')}</div>

        <div class="dayh">
          <div><h3>${DAYS[day]}</h3><p class="small">${D.training ? 'Día de entreno' : 'Día de descanso'} · ${n0(D.tot[0])} de ${n0(D.target)} kcal</p></div>
          <div class="mbars">${bar('Proteínas', D.tot[1], t.prot, 'p')}${bar('Hidratos', D.tot[2], carbT, 'c')}${bar('Grasas', D.tot[3], t.fat, 'g')}</div>
        </div>
        <div class="meals">${D.meals.map(m => `
          <article class="meal">
            <small>${m.meal.l}</small>
            <h4>${m.recipe.n}</h4>
            <p class="mac"><b>${n0(m.mac[0])} kcal</b> · P ${n0(m.mac[1])} g · H ${n0(m.mac[2])} g · G ${n0(m.mac[3])} g</p>
            <ul class="ing">${Object.entries(m.ing).map(([id, g]) => { const v = FOODS[id].v; return `<li class="${d.prefs[id] === 1 ? 'liked' : ''}"><span>${FOODS[id].n}</span><span>${qty(id, g)}</span><span>${n0(v[0] * g / 100)} kcal</span></li>`; }).join('')}</ul>
            <details><summary>Receta</summary><ol>${m.recipe.s.map(s => `<li>${s}</li>`).join('')}</ol></details>
          </article>`).join('')}</div>
        <p class="small">Valores aproximados de tablas de composición de alimentos. Orientativo: no sustituye el consejo de un dietista-nutricionista.</p>
      </section>`;
    root._list = list;
  }

  root.addEventListener('click', async ev => {
    const f = ev.target.closest('[data-f]');
    if (f) { const id = f.dataset.f; S.set(d => { const v = d.prefs[id] || 0; const nv = v === 0 ? 1 : v === 1 ? -1 : 0; if (nv) d.prefs[id] = nv; else delete d.prefs[id]; }); return; }
    const dd = ev.target.closest('[data-d]');
    if (dd) { day = +dd.dataset.d; draw(); return; }
    if (ev.target.id === 'regen') S.set(d => { d.seed = (d.seed || 1) + 1; });
    if (ev.target.id === 'shop') { showList = !showList; draw(); }
    if (ev.target.id === 'copy') {
      const txt = root._list.map(x => x.c + '\n' + x.items.map(([id, g]) => `- ${FOODS[id].n}: ${qty(id, g)}`).join('\n')).join('\n\n');
      try { await navigator.clipboard.writeText(txt); ev.target.textContent = 'Copiada'; } catch (e) { ev.target.textContent = 'No se pudo copiar'; }
    }
  });

  S.onChange(draw);
  draw();
}
