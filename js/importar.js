// Importa un menú semanal (PDF o texto pegado), por ejemplo el de un dietista-nutricionista.
// Reconoce días, comidas, alimentos y cantidades. Funciona en lista ("Lunes / Desayuno: …")
// y en tabla (días en columnas y comidas en filas). Todo se hace en el propio dispositivo.
import { FOODS, norm } from './foods.js';

export const MEAL_L = { des: 'Desayuno', alm: 'Media mañana', com: 'Comida', mer: 'Merienda', cen: 'Cena' };
export const MEAL_ORDER = ['des', 'alm', 'com', 'mer', 'cen'];
const DAYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

// Palabras del texto → alimento de la base. Se prueban de la más larga a la más corta.
const ALIAS = `pechuga de pollo|pollo|contramuslo=pollo; muslo=muslo; pavo en lonchas|fiambre de pavo|lonchas de pavo|pechuga de pavo en lonchas=pavofiambre;
pechuga de pavo|pavo=pavo; ternera|filete|carne magra|entrecot|vacuno=ternera; carne picada|albondiga=picada; lomo|cerdo|cinta de lomo=lomo; solomillo=solomillo;
conejo=conejo; cordero=cordero; hamburguesa=hamburguesa; higado=higado; jamon serrano|jamon iberico|jamon=jamon; jamon cocido|jamon york|york=jamoncocido;
salmon ahumado=salmonahum; salmon=salmon; merluza|pescado blanco|pescadilla|rape|lenguado|gallo=merluza; bacalao=bacalao; dorada=dorada; lubina=lubina;
bonito|atun fresco=atunfresco; pescado|pescado a la plancha=merluza; atun|atun al natural=atun; atun en aceite=atunaceite; sardina=sardina; caballa|pescado azul|boqueron=caballa;
gamba|langostino|marisco=gambas; mejillon|almeja=mejillones; calamar|sepia|chipiron=calamar; pulpo=pulpo;
clara|claras de huevo=clara; huevo|tortilla francesa|revuelto|huevos revueltos=huevo;
leche desnatada=lechedesn; leche entera=lecheentera; leche|leche semidesnatada|cafe con leche=leche; bebida de avena=bebavena; bebida de soja|leche de soja=bebsoja;
yogur griego=griego; yogur desnatado|yogur 0|yogur natural desnatado=yogurdesn; yogur|yogur natural=yogur; skyr=skyr; kefir=kefir;
queso fresco batido|queso batido=batido; queso fresco|queso de burgos=quesofresco; requeson|cottage=requeson; mozzarella=mozzarella; queso curado=quesocurado; queso|queso semicurado=quesosemi;
proteina en polvo|whey|batido de proteina|batido de proteinas|cazo de proteina=whey;
lentejas=lentejas; garbanzos|hummus de garbanzos=garbanzos; alubias|judias blancas|judion|frijoles=alubias; edamame=edamame; tofu=tofu; tempeh=tempeh; seitan=seitan; hummus=hummus;
avena|copos de avena|porridge|gachas de avena=avena; pan integral|tostada integral|tostadas integrales|pan|tostada|tostadas|bocadillo=pan; pan blanco|barra de pan|baguette=panblanco; pan de centeno=pancenteno;
biscote|pan tostado=biscotes; tortitas de arroz|tortita de arroz|tortitas=tortitas; cereales|copos de maiz=copos; muesli|granola=muesli;
arroz integral=arrozint; arroz|risotto=arroz; pasta integral=pasta; pasta|macarrones|espaguetis|fideos|tallarines|lasana=pastacoc; cuscus=cuscus; quinoa=quinoa;
patata|patatas|pure de patata=patata; boniato|batata=boniato; palomitas|palomitas de maiz|palomitas de microondas=palomitas; maiz=maiz; wrap|tortilla de trigo|fajita=wrap;
brocoli=brocoli; coliflor=coliflor; espinaca|espinacas=espinacas; acelga|acelgas=acelgas; judias verdes|judia verde=judias; calabacin=calabacin; berenjena=berenjena;
pimiento|pimientos=pimiento; tomate|tomates=tomate; cebolla=cebolla; zanahoria=zanahoria; lechuga|ensalada|ensalada verde|canonigos|brotes=lechuga; rucula=rucula; pepino=pepino;
champinon|champinones|setas|seta=champinon; esparrago|esparragos=esparragos; alcachofa=alcachofa; calabaza|crema de calabaza=calabaza; guisante|guisantes=guisantes; puerro=puerro;
col|repollo|lombarda=col; remolacha=remolacha; verdura|verduras|menestra|parrillada de verduras|verduras salteadas|wok de verduras|crema de verduras|pure de verduras|gazpacho=calabacin;
platano=platano; manzana=manzana; pera=pera; naranja|zumo de naranja=naranja; mandarina=mandarina; fresa|fresas=fresas; arandanos|frutos rojos|frambuesas=frutosrojos;
kiwi=kiwi; uva|uvas=uva; pina=pina; melon=melon; sandia=sandia; melocoton=melocoton; mango=mango; datil|datiles=datiles; fruta|pieza de fruta|fruta de temporada=manzana;
nuez|nueces=nueces; almendra|almendras=almendras; avellana|avellanas=avellanas; anacardo|anacardos=anacardos; pistacho|pistachos=pistachos; crema de cacahuete=cacahuete; cacahuete|cacahuetes=cacahuetes;
frutos secos=nueces; chia=chia; lino=lino; pipas|semillas=pipas; aceite|aove|aceite de oliva=aceite; aguacate=aguacate; mantequilla=mantequilla; aceitunas|aceituna=aceitunas;
tortilla de patata|tortilla de patatas|tortilla espanola=tortilla; paella=paella; pizza=pizza; croqueta|croquetas=croquetas; galleta|galletas=galletas; cruasan|croissant|bolleria=croissant;
chocolate|chocolate negro=chocolate; miel=miel; mermelada=mermelada; azucar=azucar; tomate frito=tomatefrito; mayonesa=mayonesa; cerveza=cerveza; vino=vino; refresco=refresco`
  .split(';').flatMap(e => { const [ks, id] = e.trim().split('='); return ks.split('|').map(k => [k.trim(), id.trim()]); })
  .filter(([k, id]) => k && FOODS[id]).sort((a, b) => b[0].length - a[0].length);

const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, medio: .5, media: .5 };
// Ración por defecto si el menú no dice cantidad (por categoría)
const DEF_CAT = [150, 150, 125, 200, 60, 150, 150, 25, 10, 200];
const DEF_ID = { jamon: 40, jamoncocido: 50, pavofiambre: 50, salmonahum: 50, atun: 80, atunaceite: 80, tomatefrito: 50, quesocurado: 30, quesosemi: 30, mozzarella: 60, quesofresco: 60,
  aceitunas: 30, mayonesa: 15, miel: 15, mermelada: 15, azucar: 8, chocolate: 20, cacahuete: 15, chia: 10, lino: 10, pipas: 20, mantequilla: 10, frutosrojos: 100,
  lechuga: 80, tomate: 100, pepino: 80, cebolla: 50, pimiento: 80, rucula: 40, hummus: 50, croquetas: 120, paella: 300, pizza: 300, tortilla: 200 };
export function defaultG(id) {
  const f = FOODS[id];
  if (DEF_ID[id]) return DEF_ID[id];
  if (f.u) return f.u;
  if (f.liq) return 200;
  if (f.c === 3 && f.v[0] < 200) return 200;
  if (/cocid|arroz|pasta|quinoa|cuscus/.test(norm(f.n))) return 150;
  if (id === 'avena' || id === 'muesli' || id === 'copos') return 40;
  if (id === 'aguacate') return 70;
  if (id === 'patata' || id === 'boniato') return 200;
  return DEF_CAT[f.c] ?? 100;
}
// Cantidad en gramos a partir de número y unidad
function grams(id, n, unit) {
  const f = FOODS[id];
  unit = unit || '';
  if (/^(g|gr|grs|gramos?)$/.test(unit)) return n;
  if (/^(kg|kilos?)$/.test(unit)) return n * 1000;
  if (/^(ml|mililitros?)$/.test(unit)) return n;
  if (/^cl$/.test(unit)) return n * 10;
  if (/^(l|litros?)$/.test(unit)) return n * 1000;
  if (/^(vasos?|tazas?|tazon(es)?)$/.test(unit)) return n * (f.liq ? 250 : 200);
  if (/^c\.?p\.?$/.test(unit)) return n * (id === 'aceite' ? 5 : 10);
  if (/^(cucharadas?|cdas?|c\.?s\.?)$/.test(unit)) return n * (id === 'aceite' ? 10 : 15);
  if (/^(cucharaditas?|cdtas?|cditas?)$/.test(unit)) return n * 5;
  if (/^(rebanadas?)$/.test(unit)) return n * 30;
  if (/^(lonchas?|lonchitas?)$/.test(unit)) return n * (f.c === 2 ? 20 : 15);
  if (/^(punados?)$/.test(unit)) return n * 25;
  if (/^(cazos?|scoops?|cacitos?)$/.test(unit)) return n * 30;
  if (/^(platos?)$/.test(unit)) return n * 250;
  if (/^(latas?)$/.test(unit)) return n * 80;
  if (/^(raciones?|racion)$/.test(unit)) return n * defaultG(id);
  // número sin unidad o "pieza", "unidad": unidades si el alimento las tiene; si no, gramos cuando el número es grande
  if (id === 'clara') return n * 33;
  if (f.u) return n * f.u;
  return n >= 10 ? n : n * defaultG(id);
}

const QTY = /(\d+(?:[.,]\d+)?|\b(?:un|una|uno|dos|tres|cuatro|cinco|medio|media)\b)\s*(g|gr|grs|gramos?|kg|kilos?|ml|mililitros?|cl|l|litros?|vasos?|tazas?|tazon(?:es)?|cucharadas?|cdas?|c\.?s\.?|c\.?p\.?|cucharaditas?|cdtas?|cditas?|rebanadas?|lonchas?|lonchitas?|punados?|cazos?|scoops?|cacitos?|platos?|raciones?|racion|latas?|piezas?|pzas?|unidades?|uds?)?\b\.?/;

// Alimentos de un trozo de texto. Devuelve [{ f, g, raw }] y lo que no se ha reconocido.
export function matchLine(text) {
  const out = [], unknown = [];
  let t = norm(text)
    .replace(/\bopcion\s*b\b[\s\S]*$/, ' ').replace(/\bopcion\s*a\b\s*:?/g, ' ')          // opciones: se queda la A
    .replace(/\d+(?:[.,]\d+)?\s*kcal\b/g, ' ')                                                  // calorías ya calculadas
    .replace(/\d+(?:[.,]\d+)?\s*g\s*(?:de\s+)?(?:prot\w*|p|hc|hidratos|grasas?|g)\b\.?/g, ' ')  // "61 g prot", "(24g P)"
    .replace(/\b[ab]\s*:/g, ' ').replace(/~/g, ' ').replace(/\|/g, ' ')
    .replace(/\b(\d{1,2})[:.](\d{2})\s*h?\b/g, ' ')                                           // horas
    .replace(/(\D)\s*\/\s*(\D)/g, '$1 o $2')                                                 // pina/manzana → la primera
    .replace(/[()]/g, ' ').replace(/[•·*–—_]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return { out, unknown };
  // alternativas: "pollo o pavo" → la primera
  const parts = t.split(/\s*(?:,|;|\+|\by\b|\bcon\b|\bde postre\b|\bacompanado de\b|\.\s)\s*/).filter(Boolean);
  for (let p of parts) {
    p = p.split(/\s+(?:o|u)\s+/)[0].replace(/^[\s\-:.]+|[\s\-:.]+$/g, '');
    if (!p) continue;
    const q = p.match(QTY);
    let n = null, unit = '';
    if (q) { n = NUM[q[1]] ?? parseFloat(q[1].replace(',', '.')); unit = q[2] || ''; }
    let s = ` ${p} `, hit = null;
    for (const [k, id] of ALIAS) {
      const i = s.indexOf(` ${k} `) >= 0 ? s.indexOf(` ${k} `) : s.indexOf(` ${k}s `);
      if (i >= 0) { hit = id; break; }
    }
    const clean = p.replace(QTY, '').replace(/\b(de|del|la|el|los|las|al|a|en|sin|natural|plancha|horno|vapor|cocido|cocida|asado|asada)\b/g, ' ').trim();
    let g = n != null ? grams(hit || 'pan', n, unit) : hit && defaultG(hit);
    // arroz, pasta y legumbres: los planes suelen dar el peso en crudo (unos 2,5–2,8 veces menos que cocido)
    if (hit === 'huevo' && n == null && /tortilla|revuelto/.test(p)) g = 120;
    if (hit && n != null && n < 10 && !unit && /tostada|rebanada/.test(p) && FOODS[hit].c === 4) g = n * 35;
    if (hit && n != null && /cocid/.test(norm(FOODS[hit].n)) && /^(g|gr|grs|gramos?)$/.test(unit) && (/crudo|seco/.test(p) || g <= 90)) g *= FOODS[hit].c === 3 ? 2.5 : 2.7;
    if (hit) out.push({ f: hit, g: Math.round(g), raw: p.trim() });
    else if (clean.length > 2 && !/^(opcion|o|cafe|te|infusion|agua|sal|especias|al gusto|libre)\b/.test(clean)) unknown.push(p.trim());
  }
  // el mismo alimento dos veces en la línea: se suman
  const merged = [];
  for (const it of out) { const m = merged.find(x => x.f === it.f); if (m) m.g += it.g; else merged.push({ ...it }); }
  return { out: merged, unknown };
}

const DAY_RE = /\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/;
const dayOf = s => { const m = norm(s).match(DAY_RE); return m ? DAYS.indexOf(m[1]) : -1; };
// Etiquetas de comida, también con hora delante ("10:30 (ALMUERZO)") o numeradas ("Comida 1", "1ª comida")
const MEAL_RE = /\b(desayuno|a media manana|media manana|tentempie|snack|almuerzo|merienda|pre[ -]?entreno|post[ -]?entreno|recena|cena|comida(?:\s*[1-6]\b)?|[1-6]\s*(?:a|ª|º)?\s*comida)\b/;
const NUMBERED = { 3: ['des', 'com', 'cen'], 4: ['des', 'com', 'mer', 'cen'], 5: ['des', 'alm', 'com', 'mer', 'cen'], 6: ['des', 'alm', 'com', 'mer', 'cen', 'cen'] };
function mealCtx(text) {
  const t = norm(text);
  const nums = [...t.matchAll(/\bcomida\s*([1-6])\b|\b([1-6])\s*(?:a|ª|º)?\s*comida\b/g)].map(m => +(m[1] || m[2]));
  return { lunchWord: /\bcomida\b(?!\s*[1-6])/.test(t.replace(/\b[1-6]\s*(?:a|ª|º)?\s*comida\b/g, '')), maxN: nums.length ? Math.max(...nums) : 0 };
}
function mealOf(s, ctx) {
  const m = norm(s).match(MEAL_RE); if (!m) return null;
  const w = m[1], num = w.match(/[1-6]/);
  if (num && ctx.maxN) return (NUMBERED[Math.max(3, Math.min(6, ctx.maxN))] || NUMBERED[5])[+num[0] - 1] || 'cen';
  if (w === 'desayuno') return 'des';
  if (/media manana|tentempie|snack/.test(w)) return 'alm';
  if (w === 'almuerzo') return ctx.lunchWord ? 'alm' : 'com';
  if (/comida/.test(w)) return 'com';
  if (/merienda|entreno/.test(w)) return 'mer';
  return 'cen';
}

function emptyWeek() { return Array.from({ length: 7 }, () => ({})); }
function push(week, d, meal, text, unknown) {
  const days = d == null ? [0, 1, 2, 3, 4, 5, 6] : [d];
  const r = matchLine(text);
  for (const dd of days) {
    const m = (week[dd][meal] ||= []);
    for (const it of r.out) { const e = m.find(x => x.f === it.f); if (e) e.g += it.g; else m.push({ ...it }); }
  }
  for (const u of r.unknown) unknown.push({ day: d, meal, raw: u });
}

// Texto suelto: cada día y cada comida puede ir en su línea o todo seguido en una.
export function parseLines(lines) {
  const ctx = mealCtx(lines.join('\n'));
  // separa en trozos antes de cada día o comida
  const G = new RegExp(`(${DAY_RE.source}|${MEAL_RE.source})`, 'g');
  const tokens = [];
  for (const raw of lines) {
    const t = norm(raw).replace(/\b(\d{1,2})[:.](\d{2})\s*h?\b/g, ' ');
    let last = 0, m; G.lastIndex = 0;
    const cuts = [];
    while ((m = G.exec(t))) cuts.push(m.index);
    if (!cuts.length) { tokens.push(t); continue; }
    if (cuts[0] > 0) tokens.push(t.slice(0, cuts[0]));
    cuts.forEach((c, i) => tokens.push(t.slice(c, cuts[i + 1] ?? t.length)));
    last = 0;
  }
  const week = emptyWeek(), unknown = [];
  let day = null, meal = null, anyDay = false, found = 0;
  for (let tk of tokens) {
    tk = tk.trim(); if (!tk) continue;
    const dm = tk.match(new RegExp('^' + DAY_RE.source));
    if (dm) { day = DAYS.indexOf(dm[1]); anyDay = true; tk = tk.slice(dm[0].length); }
    const mm = tk.match(new RegExp('^\\W*' + MEAL_RE.source));
    if (mm) { meal = mealOf(mm[0], ctx); tk = tk.slice(mm[0].length); found++; }
    tk = tk.replace(/^[\s:\-–.)(]+/, '').trim();
    if (!tk) continue;
    if (!meal && !matchLine(tk).out.length) continue;   // títulos y notas antes del menú
    push(week, anyDay ? day : null, meal || 'com', tk, unknown);
  }
  return { week, unknown, mode: anyDay ? 'lista' : 'igual todos los días' };
}

// Texto con posición (de un PDF): tablas con los días en columnas o en filas.
export function parseItems(rows) {
  // rows: [{ y, items: [{ x, w, s }] }] ordenadas de arriba abajo
  const lineText = r => r.items.map(i => i.s).join(' ').replace(/\s+/g, ' ').trim();
  const allText = rows.map(lineText).join('\n'), ctx = mealCtx(allText);
  const isMealLabel = s => s.length < 45 && mealOf(s, ctx);
  // cabecera: una fila con 3 o más días, o con 2 o más comidas
  let head = rows.findIndex(r => r.items.filter(i => i.s.length < 25 && dayOf(i.s) >= 0).length >= 3), across = 'day';
  if (head < 0) { head = rows.findIndex(r => r.items.filter(i => isMealLabel(i.s)).length >= 2); across = 'meal'; }
  if (head < 0) return parseLines(rows.map(lineText));
  const keyOf = s => across === 'day' ? (s.length < 25 && dayOf(s) >= 0 ? dayOf(s) : null) : (isMealLabel(s) || null);
  const cols = rows[head].items.filter(i => keyOf(i.s) != null).map(i => ({ k: keyOf(i.s), x: i.x + i.w / 2, x0: i.x })).sort((a, b) => a.x - b.x);
  const left = Math.min(cols[0].x0 - 4, cols[0].x - (cols.length > 1 ? (cols[1].x - cols[0].x) / 2 : 60));
  const colOf = x => cols.reduce((best, c) => Math.abs(c.x - x) < Math.abs(best.x - x) ? c : best).k;
  const week = emptyWeek(), unknown = [];
  const body = rows.slice(head + 1);
  // etiquetas de fila en la primera columna (comidas si los días van arriba, días si las comidas van arriba)
  const labels = [];
  for (const r of body) {
    const lab = r.items.filter(i => i.x + i.w / 2 < left).map(i => i.s).join(' ');
    if (!lab) continue;
    const k = across === 'day' ? mealOf(lab, ctx) : (dayOf(lab) >= 0 ? dayOf(lab) : null);
    if (k != null && k !== false) labels.push({ y: r.y, k });
  }
  if (!labels.length) return parseLines(rows.map(lineText));
  const firstContent = body.find(r => r.items.some(i => i.x + i.w / 2 >= left));
  const centred = firstContent && firstContent.y < labels[0].y - 2;
  const band = labels.length > 1 ? (labels[labels.length - 1].y - labels[0].y) / (labels.length - 1) : 80;
  const endY = labels[labels.length - 1].y + band * 1.05;
  const rowAt = y => {
    let k = null;
    for (let i = 0; i < labels.length; i++) {
      const start = i === 0 ? -Infinity : centred ? (labels[i - 1].y + labels[i].y) / 2 : labels[i].y - 2;
      if (y >= start) k = labels[i].k;
    }
    return k;
  };
  const cell = {};
  for (const r of body) {
    if (r.y > endY) break;                       // notas al pie
    const spacing = cols.length > 1 ? (cols[cols.length - 1].x - cols[0].x) / (cols.length - 1) : 200;
    if (r.items.some(i => /^\W*\s*(nota|notas|observacion|importante)\b/.test(norm(i.s)) || i.w > spacing * 1.8)) break;
    const rk = rowAt(r.y); if (rk == null) continue;
    for (const it of r.items.filter(i => i.x + i.w / 2 >= left)) {
      const ck = colOf(it.x + it.w / 2);
      const [day, meal] = across === 'day' ? [ck, rk] : [rk, ck];
      const k = `${meal}:${day}`;
      cell[k] = (cell[k] ? cell[k] + ' ' : '') + it.s;
    }
  }
  for (const [k, txt] of Object.entries(cell)) { const [m, d] = k.split(':'); push(week, +d, m, txt, unknown); }
  return { week, unknown, mode: across === 'day' ? 'tabla' : 'tabla-filas' };
}

// Lee un PDF con pdf.js (incluido en la app) y devuelve filas de texto con su posición.
export async function readPdf(file) {
  const pdfjs = await import('../vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const rows = [];
  let off = 0;
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p), tc = await page.getTextContent(), h = page.getViewport({ scale: 1 }).height;
    const its = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ x: i.transform[4], y: off + (h - i.transform[5]), w: i.width, s: i.str }));
    its.sort((a, b) => a.y - b.y || a.x - b.x);
    for (const it of its) {
      const r = rows.find(r => Math.abs(r.y - it.y) < 3);
      if (r) r.items.push(it); else rows.push({ y: it.y, items: [it] });
    }
    off += h;
  }
  rows.sort((a, b) => a.y - b.y);
  // une trozos de la misma frase muy juntos en x
  for (const r of rows) {
    r.items.sort((a, b) => a.x - b.x);
    const m = [];
    for (const it of r.items) { const l = m[m.length - 1]; if (l && it.x - (l.x + l.w) < 6) { l.s += (it.x - (l.x + l.w) > 1.5 ? ' ' : '') + it.s; l.w = it.x + it.w - l.x; } else m.push({ ...it }); }
    r.items = m;
  }
  return { rows, pages: doc.numPages };
}

export async function importFile(file) {
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') { const { rows } = await readPdf(file); return parseItems(rows); }
  return parseLines((await file.text()).split(/\r?\n/));
}
export const importText = txt => parseLines(txt.split(/\r?\n/));
