// Registro de series (peso y repeticiones) y progresión de cargas.
// Doble progresión: dentro del rango de repeticiones se suben repeticiones; cuando todas las
// series llegan arriba del rango, se sube el peso y se vuelve a la parte baja del rango.
import * as S from './store.js';
import { BY_ID } from './analisis.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = x => (Math.round(x * 10) / 10).toLocaleString('es-ES');

// Rango de repeticiones (o segundos) a partir de "8–12", "10", "30–45 s", "10 por pierna"
export function range(e, txt) {
  const s = String(txt || e.reps), n = (s.match(/\d+/g) || []).map(Number), time = /\bs\b|seg/.test(s);
  if (n.length >= 2) return { lo: n[0], hi: n[1], time };
  if (n.length === 1) return time ? { lo: n[0], hi: n[0] + 15, time } : { lo: Math.max(1, n[0] - 2), hi: n[0], time };
  return { lo: 8, hi: 12, time };
}
// Repeticiones de la rutina (si el ejercicio está en ella) o las del ejercicio
function routineOf(id) {
  const r = S.get().routine;
  for (const d of Object.keys(r)) { const it = (r[d] || []).find(x => x.id === id); if (it) return it; }
  return null;
}
export const sessions = id => (S.get().log || {})[id] || [];

// Salto de peso según el material que tienes
function step(e, kg) {
  const tools = S.get().profile.tools || [];
  if (e.tools.includes('db') && tools.includes('db')) return kg < 8 ? 1 : 2;
  if (e.tools.includes('kb') && tools.includes('kb')) return 4;
  return 2;
}
const topKg = ses => Math.max(0, ...ses.sets.map(x => x.kg || 0));
const e1rm = ses => Math.max(...ses.sets.map(x => (x.kg || 0) * (1 + (x.reps || 0) / 30)));

// Qué hacer en la próxima sesión
export function advice(e) {
  const it = routineOf(e.id), R = range(e, it?.reps), nSets = it?.sets || e.sets;
  const L = sessions(e.id), last = L[L.length - 1], prev = L[L.length - 2];
  const u = R.time ? 's' : 'rep.';
  const bw = !e.tools.some(t => t === 'db' || t === 'kb') || (last && topKg(last) === 0);
  if (!last) return {
    kind: 'start', next: { kg: 0, reps: R.lo, sets: nSets }, R,
    short: `Empieza: ${nSets} × ${R.lo}–${R.hi} ${u}`,
    text: bw ? `Haz ${nSets} series de ${R.lo}–${R.hi} ${R.time ? 'segundos' : 'repeticiones'} con buena técnica y apunta lo que consigas.` : `Elige un peso con el que hagas ${nSets} series de ${R.lo} repeticiones dejando 2–3 en reserva (sin llegar al fallo) y apunta lo que consigas.`,
  };
  const kg = topKg(last), reps = last.sets.map(x => x.reps || 0);
  const allTop = reps.every(r => r >= R.hi), below = reps.some(r => r < R.lo);
  // estancado: 3 sesiones con el mismo peso sin más repeticiones totales
  const last3 = L.slice(-3), tot = s => s.sets.reduce((a, x) => a + (x.reps || 0), 0);
  const stalled = last3.length === 3 && last3.every(s => topKg(s) === kg) && tot(last3[2]) <= tot(last3[0]) && !allTop;
  if (allTop) {
    if (bw) return { kind: 'up', R, next: { kg: 0, reps: R.hi + (R.time ? 5 : 2), sets: nSets }, short: R.time ? `Sube a ${R.hi + 5} s` : `Más difícil o +2 rep.`, text: R.time ? `Has aguantado ${R.hi} s en todas las series: sube 5 s o pasa a una variante más difícil.` : `Has llegado a ${R.hi} repeticiones en todas las series: sube 1–2 repeticiones, baja más despacio (3 s) o pasa a una variante más difícil.` };
    const nk = kg + step(e, kg);
    return { kind: 'up', R, next: { kg: nk, reps: R.lo, sets: nSets }, short: `Sube a ${nf(nk)} kg × ${R.lo}`, text: `Has hecho ${R.hi} o más en todas las series con ${nf(kg)} kg. Sube a ${nf(nk)} kg y vuelve a ${R.lo} repeticiones; luego ve subiendo repeticiones otra vez.` };
  }
  if (stalled) {
    const dk = Math.max(0, Math.round(kg * .9));
    return { kind: 'down', R, next: { kg: dk, reps: R.hi, sets: nSets }, short: `Descarga: ${nf(dk)} kg`, text: `Llevas 3 sesiones con ${nf(kg)} kg sin mejorar. Haz una semana de descarga con ${nf(dk)} kg (unos −10 %) y repeticiones cómodas, duerme bien y revisa que comes suficiente proteína.` };
  }
  if (below) {
    const prevBelow = prev && topKg(prev) === kg && prev.sets.some(x => (x.reps || 0) < R.lo) && tot(last) <= tot(prev);
    if (prevBelow && !bw) {
      const dk = Math.max(0, kg - step(e, kg));
      return { kind: 'down', R, next: { kg: dk, reps: R.lo, sets: nSets }, short: `Baja a ${nf(dk)} kg`, text: `Dos sesiones seguidas sin llegar a ${R.lo} repeticiones con ${nf(kg)} kg. Baja a ${nf(dk)} kg y haz todas las series dentro del rango.` };
    }
    return { kind: 'same', R, next: { kg, reps: R.lo, sets: nSets }, short: bw ? `Repite: ${R.lo}+ ${u}` : `Repite ${nf(kg)} kg`, text: `Alguna serie se quedó por debajo de ${R.lo}. Repite ${bw ? 'el ejercicio' : `con ${nf(kg)} kg`} e intenta llegar a ${R.lo} en todas.` };
  }
  const target = Math.min(R.hi, Math.max(...reps) + 1);
  return { kind: 'reps', R, next: { kg, reps: target, sets: nSets }, short: bw ? `Sube a ${target} ${u}` : `${nf(kg)} kg × ${target}`, text: `Vas bien. ${bw ? '' : `Mantén ${nf(kg)} kg y `}intenta 1 repetición más por serie (hasta ${target}). Cuando hagas ${R.hi} en todas, ${bw ? 'pasa a una variante más difícil' : 'toca subir peso'}.` };
}

// Sección del panel de ejercicio
export function section(e, back = '') {
  const A = advice(e), L = sessions(e.id), today = S.today();
  const todays = L.find(s => s.date === today);
  const sets = todays ? todays.sets : Array.from({ length: A.next.sets }, () => ({ kg: A.next.kg, reps: A.next.reps }));
  const kgOn = e.tools.some(t => t === 'db' || t === 'kb');
  const first = L.find(s => topKg(s) > 0), lastS = L[L.length - 1];
  const trend = first && lastS && lastS !== first && topKg(lastS) > 0 ? `Fuerza estimada (1RM): ${nf(e1rm(first))} → ${nf(e1rm(lastS))} kg desde el ${new Date(first.date + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}.` : '';
  return `
    ${back ? `<div class="backbar">${back}</div>` : ''}
    <h2 id="reg">Registro y progresión</h2>
    <div class="adv k-${A.kind}"><b>${esc(A.short)}</b><p>${esc(A.text)}</p></div>
    <div class="logf" data-logf="${e.id}">
      <p class="small">${todays ? 'Sesión de hoy guardada; puedes corregirla.' : 'Hoy, con lo recomendado ya puesto: cambia lo que hayas hecho de verdad.'} Rango: ${A.R.lo}–${A.R.hi} ${A.R.time ? 'segundos' : 'repeticiones'}.</p>
      ${sets.map((x, i) => `<div class="lsr"><span>Serie ${i + 1}</span>${kgOn ? `<label><input type="number" inputmode="decimal" min="0" step="0.5" value="${x.kg || ''}" placeholder="0" data-lkg="${i}" aria-label="Kilos serie ${i + 1}"> kg</label><span>×</span>` : ''}<label><input type="number" inputmode="numeric" min="0" step="1" value="${x.reps ?? ''}" data-lreps="${i}" aria-label="${A.R.time ? 'Segundos' : 'Repeticiones'} serie ${i + 1}"> ${A.R.time ? 's' : 'rep.'}</label></div>`).join('')}
      <div class="row"><button class="seg sm" data-lset="-1" aria-label="Quitar una serie">− serie</button><button class="seg sm" data-lset="1" aria-label="Añadir una serie">+ serie</button><button class="main" data-lsave>${todays ? 'Guardar cambios' : 'Guardar sesión de hoy'}</button></div>
      ${back && todays ? `<div class="row">${back}</div>` : ''}
    </div>
    ${L.length ? `<table class="lhist"><thead><tr><th>Fecha</th><th>Series</th><th></th></tr></thead><tbody>${L.slice(-8).reverse().map(s => `<tr><td>${new Date(s.date + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>${s.sets.map(x => kgOn && x.kg ? `${nf(x.kg)}×${x.reps}` : `${x.reps}${A.R.time ? ' s' : ''}`).join(' · ')}</td><td><button class="x" data-ldel="${s.date}" aria-label="Borrar la sesión del ${s.date}">✕</button></td></tr>`).join('')}</tbody></table>` : ''}
    ${trend ? `<p class="small">${trend}</p>` : ''}`;
}

// Eventos dentro del panel (devuelve true si los ha gestionado)
export function handle(ev, e) {
  const b = ev.target.closest('button'); if (!b) return false;
  const f = b.closest('[data-logf]') || document.querySelector(`[data-logf="${e.id}"]`);
  const read = () => [...f.querySelectorAll('.lsr')].map(r => ({ kg: +(r.querySelector('[data-lkg]')?.value || 0), reps: +(r.querySelector('[data-lreps]')?.value || 0) }));
  if (b.dataset.lset) {
    const sets = read();
    if (+b.dataset.lset > 0) sets.push({ ...(sets[sets.length - 1] || { kg: 0, reps: range(e).lo }) }); else if (sets.length > 1) sets.pop();
    const rows = f.querySelectorAll('.lsr'), last = rows[rows.length - 1];
    if (+b.dataset.lset > 0) { const c = last.cloneNode(true); c.querySelector('span').textContent = `Serie ${rows.length + 1}`; c.querySelectorAll('input').forEach(i => { const k = i.dataset.lkg != null ? 'lkg' : 'lreps'; i.dataset[k] = rows.length; }); last.after(c); }
    else if (rows.length > 1) last.remove();
    return true;
  }
  if (b.dataset.lsave != null) {
    const sets = read().filter(x => x.reps > 0);
    if (!sets.length) return true;
    const date = S.today();
    S.set(d => { const l = ((d.log ||= {})[e.id] ||= []); const i = l.findIndex(s => s.date === date); if (i >= 0) l[i] = { date, sets }; else l.push({ date, sets }); l.sort((a, b) => a.date.localeCompare(b.date)); });
    return true;
  }
  if (b.dataset.ldel) { const date = b.dataset.ldel; S.set(d => { d.log[e.id] = (d.log[e.id] || []).filter(s => s.date !== date); }); return true; }
  return false;
}

export const shortAdvice = id => BY_ID[id] ? advice(BY_ID[id]).short : '';
