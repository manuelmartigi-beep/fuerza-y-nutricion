// Diario: apunta lo que comes en cada comida y la app lo valora frente a tu objetivo.
import * as S from './store.js';
import { FOODS, mealsFor, qty, search } from './foods.js';
import { evaluate, week, weekday } from './nutri.js';

{
  const root = document.getElementById('v-diario');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const n0 = v => Math.round(v).toLocaleString('es-ES');
  const ICON = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
  const ui = { date: S.today(), adding: null, q: '' };

  const shiftDate = (s, n) => { const [y, m, d] = s.split('-').map(Number); return S.iso(new Date(y, m - 1, d + n)); };
  const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); };

  function results() {
    const prefs = S.get().prefs;
    const list = search(ui.q, ui.q ? 30 : 400).sort((a, b) => ui.q ? 0 : (prefs[b[0]] === 1) - (prefs[a[0]] === 1)).slice(0, ui.q ? 30 : 12);
    return list.map(([id, f]) => `<button class="res" data-addf="${id}"><span>${esc(f.n)}</span><em>${f.u && f.un ? `1 ${f.un} · ${n0(f.v[0] * f.u / 100)} kcal` : `${n0(f.v[0])} kcal/100 ${f.liq ? 'ml' : 'g'}`}</em></button>`).join('') || '<p class="muted">Sin resultados.</p>';
  }

  function draw() {
    const d = S.get(), day = d.diary[ui.date] || {}, wd = weekday(ui.date);
    const E = evaluate(day, wd), t = E.t, T = E.T;
    const W = week(ui.date);
    const bar = (l, v, tg, cls, u = 'g') => `<div class="mb"><span>${l}</span><div class="prog"><i class="${cls}" style="width:${Math.min(100, tg ? v / tg * 100 : 0).toFixed(0)}%"></i></div><b>${n0(v)} / ${n0(tg)} ${u}</b></div>`;

    root.innerHTML = `
      <div class="card">
        <div class="row datebar"><button data-shift="-1" aria-label="Día anterior">‹</button><div class="sp ctr"><b class="big">${nice(ui.date)}</b><span class="muted">${T ? (T.training ? 'Día de entreno' : 'Día de descanso') : ''}</span></div><button data-shift="1" aria-label="Día siguiente">›</button></div>
        ${ui.date !== S.today() ? '<div class="row" style="justify-content:center;margin-top:6px"><button data-today>Ir a hoy</button></div>' : ''}
      </div>

      <section class="card">
        <h2>Resultado del día</h2>
        ${E.score == null ? `<p class="muted">Apunta lo que comes y aquí verás las calorías, los macros y si el día te ayuda con tu objetivo.</p>` : `
        <div class="score ${!E.done ? 'mid' : E.score >= 85 ? 'good' : E.score >= 65 ? 'mid' : 'low'}"><b>${E.done ? E.score : '…'}</b><div><h3>${E.verdict}</h3><p class="muted">${n0(t.kcal)} de ${n0(T.kcal)} kcal · fibra ${n0(t.fib)} g · fruta y verdura ${n0(t.fv)} g</p></div></div>`}
        ${T ? `<div class="mbars">${bar('Calorías', t.kcal, T.kcal, 'k', 'kcal')}${bar('Proteínas', t.p, T.prot, 'p')}${bar('Hidratos', t.c, T.carb, 'c')}${bar('Grasas', t.g, T.fat, 'g')}</div>` : ''}
        ${E.checks.length ? `<ul class="checks">${E.checks.map(c => `<li class="s-${c.status}"><i>${ICON[c.status]}</i><div><b>${esc(c.title)}</b><p>${esc(c.detail)}</p></div></li>`).join('')}</ul>` : ''}
      </section>

      ${(() => { const base = mealsFor(d.profile.meals), ids = base.map(m => m.id); const extra = mealsFor(5).filter(m => !ids.includes(m.id) && (day[m.id] || []).length); return mealsFor(5).filter(m => ids.includes(m.id) || extra.includes(m)); })().map(m => {
        const list = day[m.id] || [];
        const kc = list.reduce((a, it) => a + (FOODS[it.f]?.v[0] || 0) * it.g / 100, 0);
        return `<section class="card">
          <div class="row"><h3 class="sp">${m.l}</h3><span class="muted">${n0(kc)} kcal</span></div>
          ${list.length ? `<ul class="dlist">${list.map((it, i) => { const f = FOODS[it.f]; if (!f) return ''; return `<li><span class="a">${esc(f.n)}<small>${qty(it.f, it.g)}</small></span>
            <label><span class="sr">Cantidad de ${esc(f.n)} en ${f.liq ? 'ml' : 'gramos'}</span><input type="number" inputmode="decimal" min="1" max="3000" step="5" value="${Math.round(it.g)}" data-g="${m.id}:${i}"></label><span class="u">${f.liq ? 'ml' : 'g'}</span>
            <span class="k">${n0(f.v[0] * it.g / 100)} kcal</span><button data-del="${m.id}:${i}" aria-label="Quitar ${esc(f.n)}">✕</button></li>`; }).join('')}</ul>` : '<p class="muted">Nada apuntado.</p>'}
          ${ui.adding === m.id ? `<div class="adder">
            <input type="text" id="dq" placeholder="Busca un alimento…" value="${esc(ui.q)}" aria-label="Buscar alimento para ${m.l}">
            <div class="resl" id="dres">${results()}</div>
            <button data-close>Cerrar</button></div>` : `<button class="addb" data-adding="${m.id}">+ Añadir alimento</button>`}
        </section>`;
      }).join('')}

      <section class="card">
        <h2>Últimos 7 días</h2>
        <div class="wk">${W.days.map(x => `<div class="${x.date === ui.date ? 'on' : ''}"><span>${['L', 'M', 'X', 'J', 'V', 'S', 'D'][x.wd]}</span><i style="height:${Math.min(100, x.kcal / (S.targets()?.kcal || 2000) * 70).toFixed(0)}%"></i><b>${x.kcal ? n0(x.kcal) : '–'}</b></div>`).join('')}</div>
        ${W.logged ? `<ul class="checks"><li class="s-${W.status}"><i>${ICON[W.status]}</i><div><b>${W.msg}</b><p>Media de ${W.logged} día${W.logged > 1 ? 's' : ''} completo${W.logged > 1 ? 's' : ''}: ${n0(W.avg)} kcal y ${n0(W.avgP)} g de proteína. Con tu gasto estimado (${n0(S.targets().tdee)} kcal) supondría ${W.perWeek > 0 ? '+' : ''}${W.perWeek.toLocaleString('es-ES', { maximumFractionDigits: 2 })} kg por semana.</p></div></li></ul>`
        : '<p class="muted">Cuando tengas días completos verás aquí si vas al ritmo de tu objetivo.</p>'}
      </section>`;
  }

  root.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.shift) { ui.date = shiftDate(ui.date, +b.dataset.shift); ui.adding = null; draw(); return; }
    if (b.hasAttribute('data-today')) { ui.date = S.today(); draw(); return; }
    if (b.dataset.adding) { ui.adding = b.dataset.adding; ui.q = ''; draw(); document.getElementById('dq')?.focus(); return; }
    if (b.hasAttribute('data-close')) { ui.adding = null; draw(); return; }
    if (b.dataset.addf) {
      const f = FOODS[b.dataset.addf], m = ui.adding;
      const g = f.u && f.un ? f.u : f.liq ? 200 : 100;
      S.set(d => { const day = (d.diary[ui.date] ||= {}); (day[m] ||= []).push({ f: b.dataset.addf, g }); });
      document.getElementById('dq')?.focus();
      return;
    }
    if (b.dataset.del) { const [m, i] = b.dataset.del.split(':'); S.set(d => { d.diary[ui.date][m].splice(+i, 1); }); }
  });
  root.addEventListener('input', ev => { if (ev.target.id === 'dq') { ui.q = ev.target.value; document.getElementById('dres').innerHTML = results(); } });
  root.addEventListener('change', ev => {
    const k = ev.target.dataset.g; if (!k) return;
    const [m, i] = k.split(':'), g = parseFloat(ev.target.value);
    if (g > 0) S.set(d => { d.diary[ui.date][m][+i].g = g; });
  });

  S.onChange(() => {
    const q = document.getElementById('dq'), had = document.activeElement === q;
    draw();
    if (had) { const n = document.getElementById('dq'); n?.focus(); }
  });
  draw();
}
