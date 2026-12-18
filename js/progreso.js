import * as S from './store.js';

{
  const root = document.getElementById('v-progreso');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const n1 = v => v == null || isNaN(v) ? '–' : v.toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const n0 = v => v == null || isNaN(v) ? '–' : Math.round(v).toLocaleString('es-ES');
  const fdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
  const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const MEAS = [['cintura', 'Cintura'], ['cadera', 'Cadera'], ['pecho', 'Pecho'], ['brazo', 'Brazo'], ['muslo', 'Muslo'], ['cuello', 'Cuello']];

  function bmiCat(b) {
    if (b < 18.5) return 'Bajo peso';
    if (b < 25) return 'Peso saludable';
    if (b < 30) return 'Sobrepeso';
    return 'Obesidad';
  }

  function draw() {
    const d = S.get(), p = d.profile, t = S.targets(), b = S.bmi(), bf = S.bodyFat();
    const w = d.weights, first = w[0], last = w[w.length - 1];
    const diff = first && last ? last.kg - first.kg : null;
    const bmiPos = b ? Math.min(100, Math.max(0, (b - 15) / 20 * 100)) : 0;
    const m0 = d.measures[0], m1 = d.measures[d.measures.length - 1];

    root.innerHTML = `
      ${d.sample ? `<div class="note"><span>Estás viendo <b>datos de ejemplo</b>. Cámbialos por los tuyos cuando quieras.</span><button id="clear">Empezar con mis datos</button></div>` : ''}
      <div class="kpis">
        <div class="kpi"><small>Peso actual</small><b>${n1(last?.kg)} <span>kg</span></b><em class="${diff < 0 ? 'down' : ''}">${diff == null ? 'Añade tu primer pesaje' : (diff > 0 ? '+' : '') + n1(diff) + ' kg desde ' + fdate(first.date)}</em></div>
        <div class="kpi"><small>IMC</small><b>${n1(b)}</b><em>${b ? bmiCat(b) : 'Falta el peso'}</em>
          <div class="scale" aria-hidden="true"><i style="left:${bmiPos}%"></i></div><div class="scl"><span>18,5</span><span>25</span><span>30</span></div></div>
        <div class="kpi"><small>Grasa corporal estimada</small><b>${n1(bf)} <span>%</span></b><em>${bf ? 'Fórmula de perímetros (Marina de EE. UU.)' : 'Añade cintura y cuello'}</em></div>
        <div class="kpi hl"><small>Calorías objetivo al día</small><b>${n0(t?.kcal)} <span>kcal</span></b><em>${t ? `P ${n0(t.prot)} g · H ${n0(t.carb)} g · G ${n0(t.fat)} g` : ''}</em></div>
      </div>

      <div class="two">
        <section class="card">
          <div class="ch"><h2>Evolución del peso</h2><span class="rate" id="rate"></span></div>
          <svg id="wchart" class="chart" role="img" aria-label="Gráfica de la evolución del peso"></svg>
          <form id="wform" class="row hot">
            <label>Fecha<input id="w-date" type="date" required value="${S.today()}"></label>
            <label>Peso (kg)<input id="w-kg" type="number" step="0.1" min="30" max="250" required placeholder="80,5"></label>
            <button class="main">Añadir pesaje</button>
          </form>
        </section>

        <section class="card">
          <h2>Mi perfil</h2>
          <div class="form">
            <label>Sexo<select data-p="sex"><option value="h"${p.sex === 'h' ? ' selected' : ''}>Hombre</option><option value="m"${p.sex === 'm' ? ' selected' : ''}>Mujer</option></select></label>
            <label>Edad<input data-p="age" type="number" min="14" max="99" value="${p.age}"></label>
            <label>Altura (cm)<input data-p="height" type="number" min="120" max="230" value="${p.height}"></label>
          </div>
          <p class="lbl">Objetivo</p>
          <div class="goals">${Object.entries(S.GOALS).map(([k, g]) => `<button class="seg goal" data-goal="${k}" aria-pressed="${k === p.goal}"><b>${g.l}</b><span>${g.d}</span></button>`).join('')}</div>
          <p class="lbl">Días de entreno <small>· ${p.days.length} ${p.days.length === 1 ? 'día' : 'días'} a la semana</small></p>
          <div class="days">${DAYS.map((x, i) => `<button data-day="${i}" aria-pressed="${p.days.includes(i)}" aria-label="${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][i]}">${x}</button>`).join('')}</div>
          <p class="small">El tiempo de cada sesión se elige en Rutina. Los días de entreno el menú lleva más hidratos.</p>
          <div class="form" style="margin-top:12px">
            <label class="full">Actividad fuera del entreno<select data-p="activity">${S.ACTIVITY.map(a => `<option value="${a.v}"${a.v === p.activity ? ' selected' : ''}>${a.l}</option>`).join('')}</select></label>
            <label class="full">Experiencia entrenando<select data-p="level">${Object.entries(S.LEVELS).map(([k, l]) => `<option value="${k}"${k === p.level ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
          </div>
          <p class="lbl">Material que tengo <small>(el peso corporal siempre cuenta)</small></p>
          <div class="row">${Object.entries(S.TOOLS).map(([k, l]) => `<button class="seg" data-tool="${k}" aria-pressed="${p.tools.includes(k)}">${l}</button>`).join('')}</div>
          <p class="lbl">Comidas al día</p>
          <div class="row">${[3, 4, 5].map(n => `<button class="seg" data-meals="${n}" aria-pressed="${p.meals === n}">${n}</button>`).join('')}</div>
          ${t ? `<p class="small">Metabolismo basal ${n0(t.bmr)} kcal × actividad + entreno (${n0(t.train)} kcal/día de media) = gasto ${n0(t.tdee)} kcal. Objetivo ${n0(t.kcal)} kcal con ${String((S.GOALS[p.goal] || S.GOALS.mantener).prot).replace('.', ',')} g de proteína por kg y 0,9 g de grasa por kg; el resto, hidratos.</p>` : ''}
        </section>
      </div>

      <section class="card">
        <h2>Perímetros (cm)</h2>
        ${m1 ? `<div class="scroll"><table><thead><tr><th>Medida</th><th>${fdate(m0.date)}</th><th>${fdate(m1.date)}</th><th>Cambio</th></tr></thead><tbody>
          ${MEAS.map(([k, l]) => { const dv = m1[k] - m0[k]; return `<tr><td>${l}</td><td>${n1(m0[k])}</td><td>${n1(m1[k])}</td><td class="${dv < 0 ? 'down' : dv > 0 ? 'up' : ''}">${isNaN(dv) ? '–' : (dv > 0 ? '+' : '') + n1(dv)}</td></tr>`; }).join('')}
        </tbody></table></div>` : '<p class="small">Aún no hay medidas.</p>'}
        <details class="add"><summary>Añadir medición</summary>
          <form id="mform" class="form hot">
            ${MEAS.map(([k, l]) => `<label>${l}<input id="m-${k}" type="number" step="0.5" min="15" max="200"></label>`).join('')}
            <button class="btn solid full">Guardar medición de hoy</button>
          </form>
        </details>
      </section>

      <section class="card bk">
        <h2>Copia de seguridad</h2>
        <p class="small">Guarda tu perfil, pesajes, medidas, rutina, registro de series, diario, gustos y menús en un archivo, y cárgalo en otro móvil u ordenador. Los datos solo están en este dispositivo: descarga una copia de vez en cuando.</p>
        <div class="row"><button class="main" id="bkfile">Descargar copia</button><label class="filebtn">Cargar copia<input type="file" id="bkin" accept=".json,.txt,application/json,text/plain" hidden></label></div>
        <p class="fb" id="bkmsg"></p>
        <details class="add"><summary>Sin archivos: copiar y pegar un código</summary>
          <div class="row"><button class="seg" id="bkcopy">Copiar mis datos</button></div>
          <textarea id="bkbox" hidden readonly rows="3" aria-label="Código con mis datos"></textarea>
          <textarea id="bkpaste" rows="2" placeholder="FYN1:…" aria-label="Pegar código de datos"></textarea>
          <div class="row"><button class="main" id="bkrest">Restaurar datos</button></div>
        </details>
      </section>

      <details class="card ver" id="appVer"><summary>${S.APP_NAME} V ${S.APP_VER}</summary><p class="small">Si no ves los últimos cambios, cierra la app del todo y vuelve a abrirla.</p></details>`;
    chart();
  }

  function chart() {
    const svg = document.getElementById('wchart');
    if (!svg) return;
    const w = S.get().weights, W = svg.clientWidth || 600, H = 220, P = { l: 44, r: 14, t: 14, b: 28 };
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (w.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="ax">Añade al menos dos pesajes para ver la gráfica</text>`; document.getElementById('rate').textContent = ''; return; }
    const ts = w.map(x => new Date(x.date).getTime()), kg = w.map(x => x.kg);
    const t0 = Math.min(...ts), t1 = Math.max(...ts) || t0 + 1;
    let lo = Math.floor(Math.min(...kg) - .5), hi = Math.ceil(Math.max(...kg) + .5);
    const X = t => P.l + (t - t0) / ((t1 - t0) || 1) * (W - P.l - P.r), Y = v => P.t + (hi - v) / (hi - lo) * (H - P.t - P.b);
    // tendencia lineal
    const n = w.length, mx = ts.reduce((a, b) => a + b) / n, my = kg.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0; ts.forEach((t, i) => { sxy += (t - mx) * (kg[i] - my); sxx += (t - mx) ** 2; });
    const slope = sxx ? sxy / sxx : 0, perWeek = slope * 7 * 864e5;
    document.getElementById('rate').textContent = `${perWeek > 0 ? '+' : ''}${perWeek.toLocaleString('es-ES', { maximumFractionDigits: 2 })} kg por semana`;
    let g = '';
    for (let v = lo; v <= hi; v++) g += `<line class="gl" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${P.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    const path = w.map((x, i) => `${i ? 'L' : 'M'}${X(ts[i]).toFixed(1)},${Y(x.kg).toFixed(1)}`).join('');
    const ty = t => my + slope * (t - mx);
    g += `<line class="trend" x1="${X(t0)}" y1="${Y(ty(t0))}" x2="${X(t1)}" y2="${Y(ty(t1))}"/>`;
    g += `<path class="wl" d="${path}"/>` + w.map((x, i) => `<circle class="wp" cx="${X(ts[i]).toFixed(1)}" cy="${Y(x.kg).toFixed(1)}" r="4"><title>${fdate(x.date)}: ${n1(x.kg)} kg</title></circle>`).join('');
    g += `<text class="ax" x="${P.l}" y="${H - 6}">${fdate(w[0].date)}</text><text class="ax" x="${W - P.r}" y="${H - 6}" text-anchor="end">${fdate(w[n - 1].date)}</text>`;
    const lx = X(ts[n - 1]), ly = Y(kg[n - 1]);
    g += `<text class="lab" x="${lx - 8}" y="${ly - 10}" text-anchor="end">${n1(kg[n - 1])} kg</text>`;
    svg.innerHTML = g;
  }

  const msg = (t, ok) => { const m = document.getElementById('bkmsg'); if (m) { m.className = 'fb ' + (ok ? 'ok' : 'no'); m.textContent = t; } };
  const doRestore = txt => { const e = S.restore(txt); msg(e || 'Copia cargada. Recargando…', !e); if (!e) setTimeout(() => location.reload(), 500); };
  root.addEventListener('change', ev => {
    if (ev.target.id === 'bkin') {
      const f = ev.target.files[0]; if (!f) return;
      const rd = new FileReader(); rd.onload = () => doRestore(rd.result); rd.onerror = () => msg('No he podido leer el archivo.'); rd.readAsText(f); ev.target.value = ''; return;
    }
    const el = ev.target.closest('[data-p]'); if (!el) return;
    const k = el.dataset.p, v = el.type === 'number' || k === 'activity' ? Number(el.value) : el.value;
    if (el.type === 'number' && !(v > 0)) return;
    S.set(d => { d.profile[k] = v; });
  });
  root.addEventListener('click', ev => {
    const day = ev.target.closest('[data-day]');
    if (day) { const i = +day.dataset.day; S.set(d => { const s = new Set(d.profile.days); s.has(i) ? s.delete(i) : s.add(i); d.profile.days = [...s].sort(); d.profile.minutes[i] ||= 45; }); }
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.goal) S.set(d => { d.profile.goal = b.dataset.goal; });
    if (b.dataset.tool) S.set(d => { const s = new Set(d.profile.tools); s.has(b.dataset.tool) ? s.delete(b.dataset.tool) : s.add(b.dataset.tool); d.profile.tools = [...s]; });
    if (b.dataset.meals) S.set(d => { d.profile.meals = +b.dataset.meals; });
    if (ev.target.id === 'clear') S.clearSample();
    if (b.id === 'bkfile') {
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(S.backupObj(), null, 1)], { type: 'application/json' }));
        a.download = `fuerza-nutricion-copia-${S.today()}.json`; document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
        msg('Copia creada. Si no se ha descargado, usa «Copiar mis datos».', true);
      } catch (e) { msg('No se pudo crear el archivo aquí. Usa «Copiar mis datos».'); }
    }
    if (b.id === 'bkcopy') {
      const box = document.getElementById('bkbox'); box.value = S.backupCode(); box.hidden = false; box.select();
      const ok = () => msg('Copiado. Pégalo en otro dispositivo, en «Restaurar datos».', true);
      try { navigator.clipboard.writeText(box.value).then(ok, () => msg('Selecciona el texto de la caja y cópialo.', true)); } catch (e) { msg('Selecciona el texto de la caja y cópialo.', true); }
    }
    if (b.id === 'bkrest') doRestore(document.getElementById('bkpaste').value);
  });
  root.addEventListener('submit', ev => {
    ev.preventDefault();
    if (ev.target.id === 'wform') {
      const date = document.getElementById('w-date').value, kg = parseFloat(document.getElementById('w-kg').value);
      if (!date || !(kg > 0)) return;
      S.set(d => { d.weights = d.weights.filter(x => x.date !== date).concat({ date, kg }).sort((a, b) => a.date < b.date ? -1 : 1); });
    }
    if (ev.target.id === 'mform') {
      const m = { date: S.today() };
      for (const [k] of MEAS) { const v = parseFloat(document.getElementById('m-' + k).value); if (v > 0) m[k] = v; }
      if (Object.keys(m).length < 2) return;
      S.set(d => { d.measures = d.measures.filter(x => x.date !== m.date).concat(m).sort((a, b) => a.date < b.date ? -1 : 1); });
    }
  });

  S.onChange(draw);
  const ro = new ResizeObserver(() => chart());
  draw();
  ro.observe(root);
}
