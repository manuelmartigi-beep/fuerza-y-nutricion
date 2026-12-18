// Figura articulada en 3D muy simple, proyectada a SVG.
// Ejes: x = lateral (s=+1 lado izquierdo de la figura), y = arriba, z = delante.
// Los ángulos de cada segmento son absolutos (respecto al mundo):
//   pitch (P): giro hacia delante (+) o atrás (-) en el plano sagital, 0 = apunta abajo.
//   abd (A): separación lateral hacia fuera (+) o hacia dentro (-), 180 = apunta arriba.

const R = Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => mul(a, 1 / (len(a) || 1));
const lerp = (a, b, u) => a + (b - a) * u;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const DIM = { hw: .095, sw: .185, torso: .5, neck: .06, head: .105, thigh: .45, shin: .43, ua: .29, fa: .26, foot: .16 };
const WID = { thigh: .14, shin: .1, ua: .092, fa: .074, neck: .075, foot: .07 };

// Catálogo de músculos: dónde se dibuja cada uno sobre la figura.
// seg: segmento; t: tramo a lo largo del segmento; n: cara (ant, post, med, postlat, round);
// x: separación lateral en el tronco (dos masas simétricas); ry: grosor en metros.
export const MUSCLES = {
  cuadriceps: { name: 'Cuádriceps', parts: [{ seg: 'thigh', t: [.14, .86], n: 'ant', ry: .05 }] },
  isquios: { name: 'Isquiotibiales', parts: [{ seg: 'thigh', t: [.16, .84], n: 'post', ry: .045 }] },
  aductores: { name: 'Aductores', parts: [{ seg: 'thigh', t: [.08, .55], n: 'med', ry: .034 }] },
  gemelos: { name: 'Gemelos', parts: [{ seg: 'shin', t: [.1, .5], n: 'post', ry: .04 }] },
  gluteos: { name: 'Glúteos', parts: [{ seg: 'torso', t: [-.13, .08], n: 'post', x: .075, ry: .075, off: .085 }] },
  abdominales: { name: 'Abdominales y core', parts: [{ seg: 'torso', t: [.05, .36], n: 'ant', x: 0, ry: .075, off: .095 }] },
  pectorales: { name: 'Pectorales', parts: [{ seg: 'torso', t: [.34, .47], n: 'ant', x: .085, ry: .068, off: .1 }] },
  dorsales: { name: 'Dorsales', parts: [{ seg: 'torso', t: [.2, .44], n: 'postlat', x: .11, ry: .05, off: .07 }] },
  erectores: { name: 'Erectores de la columna', parts: [{ seg: 'torso', t: [.04, .34], n: 'post', x: .035, ry: .028, off: .095 }] },
  trapecio: { name: 'Trapecio', parts: [{ seg: 'torso', t: [.4, .56], n: 'post', x: 0, ry: .11, off: .08 }] },
  deltoides: { name: 'Deltoides (hombro)', parts: [{ seg: 'ua', t: [-.06, .3], n: 'round', ry: .058 }] },
  biceps: { name: 'Bíceps', parts: [{ seg: 'ua', t: [.28, .86], n: 'ant', ry: .036 }] },
  triceps: { name: 'Tríceps', parts: [{ seg: 'ua', t: [.22, .86], n: 'post', ry: .038 }] },
  antebrazo: { name: 'Antebrazo (agarre)', parts: [{ seg: 'fa', t: [.05, .6], n: 'round', ry: .033 }] },
};

function dir(p, a, s) {
  p *= R; a *= R;
  return [s * Math.sin(a), -Math.cos(a) * Math.cos(p), Math.cos(a) * Math.sin(p)];
}

// Interpola la pose en el instante u (0..1) a partir de fotogramas clave.
export function poseAt(keys, u) {
  let i = 0;
  while (i < keys.length - 2 && u >= keys[i + 1].t) i++;
  const A = keys[i], B = keys[i + 1];
  let k = clamp((u - A.t) / ((B.t - A.t) || 1), 0, 1);
  k = .5 - .5 * Math.cos(Math.PI * k);
  const p = {};
  for (const n in A.p) p[n] = lerp(A.p[n], B.p[n], k);
  return p;
}

// Calcula las articulaciones en 3D y apoya la figura en el suelo.
// Campos opcionales: sufijo L/R para un lado (p. ej. thighPL), footP (inclinación del pie, 90 = plano),
// ik = true con hx, hy, hz: posición de las manos en el mundo (flexiones, plancha), y pole* para el codo.
export function solve(q) {
  const t = q.torso * R;
  const up = [0, Math.cos(t), Math.sin(t)], fwd = [0, -Math.sin(t), Math.cos(t)];
  const S = mul(up, DIM.torso);
  const hu = unit(add(up, [0, q.headUp ?? .5, 0]));
  const J = { P: [0, 0, 0], S, head: add(S, mul(hu, DIM.neck + DIM.head)) };
  const D = {};
  const g = (n, k) => q[n + k] ?? q[n];
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const hip = [s * DIM.hw, 0, 0];
    const knee = add(hip, mul(dir(g('thighP', k), g('thighA', k), s), DIM.thigh));
    const ankle = add(knee, mul(dir(g('shinP', k), g('shinA', k), s), DIM.shin));
    const fd = dir(g('footP', k) ?? 90, 0, s);
    const toe = add(ankle, add(mul(fd, DIM.foot * .85), [s * .035, 0, 0]));
    const heel = add(ankle, mul(fd, -.05));
    const sh = add(S, [s * DIM.sw, 0, 0]);
    const dF = dir(g('faP', k), g('faA', k), s);
    const elbow = add(sh, mul(dir(g('uaP', k), g('uaA', k), s), DIM.ua));
    const wrist = add(elbow, mul(dF, DIM.fa));
    Object.assign(J, { ['hip' + k]: hip, ['knee' + k]: knee, ['ankle' + k]: ankle, ['toe' + k]: toe, ['heel' + k]: heel, ['sh' + k]: sh, ['elbow' + k]: elbow, ['wrist' + k]: wrist });
    D['fa' + k] = dF;
  }
  // suelo: el punto más bajo del pie toca el suelo; el tobillo izquierdo queda fijo en z = 0
  const low = Math.min(J.toeL[1], J.heelL[1], J.toeR[1], J.heelR[1]) - .035;
  const shift = [0, -low, -J.ankleL[2]];
  for (const n in J) J[n] = add(J[n], shift);
  if (q.ik) {
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R';
      const sh = J['sh' + k], T = q.ikRel ? add(sh, [s * q.hx, q.hy, q.hz]) : [s * q.hx, q.hy, q.hz];
      const v = sub(T, sh), dl = clamp(len(v), .05, DIM.ua + DIM.fa - .001), u = unit(v);
      const x = (DIM.ua ** 2 - DIM.fa ** 2 + dl ** 2) / (2 * dl), h = Math.sqrt(Math.max(0, DIM.ua ** 2 - x * x));
      const pole = [s * (q.poleX ?? .5), q.poleY ?? .6, q.poleZ ?? -.5];
      const pv = unit(sub(pole, mul(u, dot(pole, u))));
      J['elbow' + k] = add(add(sh, mul(u, x)), mul(pv, h));
      J['wrist' + k] = add(sh, mul(u, dl));
      D['fa' + k] = unit(sub(J['wrist' + k], J['elbow' + k]));
    }
  }
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    J['hand' + k] = add(J['wrist' + k], mul(D['fa' + k], .045));
  }
  J.up = up; J.fwd = fwd; J.D = D;
  return J;
}

function hull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

const SC = 280, CX = 300, GY = 612;
const f = n => n.toFixed(1);

// opt: { theta (grados), work: {id: 'p'|'s'}, effort 0..1, focus, equip: 'kb-goblet'|'kb-swing'|'db' }
export function render(svg, J, opt) {
  const th = opt.theta * R, ct = Math.cos(th), st = Math.sin(th);
  // elev: la cámara mira algo desde arriba (ejercicios tumbados)
  const el = (opt.elev || 0) * R, ce = Math.cos(el), se = Math.sin(el);
  const cam = [-st * ce, se, ct * ce], RT = [ct, 0, st], UP = [st * se, ce, -ct * se];
  const cz = opt.cz || 0, cy = opt.cy || 0;
  const pr = p => { const q = [p[0], p[1] - cy, p[2] - cz]; return [CX + dot(q, RT) * SC, GY - cy * SC - dot(q, UP) * SC - (opt.lift || 0)]; };
  const dp = p => dot(p, cam);
  const mid = (a, b) => mul(add(a, b), .5);
  const items = [];
  const torsoC = mul(add(J.P, J.S), .5);
  const torsoD = dp(torsoC) - .02;

  // --- músculos agrupados por segmento
  const bySeg = {};
  for (const id in MUSCLES) for (const part of MUSCLES[id].parts) (bySeg[part.seg] ||= []).push({ id, part });

  const capsule = (a, b, w, far) => {
    const A = pr(a), B = pr(b), W = w * SC;
    return `<line class="e" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke-width="${f(W + 3)}"/>` +
      `<line class="${far ? 'b2' : 'b'}" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke-width="${f(W)}"/>`;
  };

  const blob = (id, c3, axis, span, ry, n, soft) => {
    const level = opt.work[id];
    const v = n ? dot(n, cam) : 1;
    let alpha = soft ? clamp((v + .6) / .6, 0, 1) : clamp((v + .3) / .5, 0, 1);
    if (alpha <= .02) return '';
    const p0 = pr(sub(c3, mul(axis, span / 2))), p1 = pr(add(c3, mul(axis, span / 2)));
    const c = pr(c3);
    const rx = Math.max(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2, ry * SC * .8);
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) / R;
    let cls = 'm0', op = .5 * alpha;
    if (level) {
      cls = level === 'p' ? 'm1' : 'm2';
      op = alpha * (.4 + .6 * opt.effort);
      if (opt.focus) op = opt.focus === id ? alpha : alpha * .2;
    } else if (opt.focus) op *= .5;
    const glow = level === 'p' && opt.effort > .55 && (!opt.focus || opt.focus === id) ? ' filter="url(#glow)"' : '';
    return `<ellipse class="${cls}" data-m="${id}"${glow} cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry * SC)}" transform="rotate(${f(ang)} ${f(c[0])} ${f(c[1])})" opacity="${op.toFixed(2)}"/>`;
  };

  const limbMuscles = (seg, s, a, b, w) => {
    const d = unit(sub(b, a)), L = len(sub(b, a));
    let ant = cross(d, [1, 0, 0]);
    const al = len(ant);
    ant = unit(add(ant, mul([0, 0, 1], Math.max(0, .5 - al))));
    let out = '';
    for (const { id, part } of bySeg[seg] || []) {
      const tm = (part.t[0] + part.t[1]) / 2, span = (part.t[1] - part.t[0]) * L;
      let n, off = w * .3;
      if (part.n === 'ant') n = ant;
      else if (part.n === 'post') n = mul(ant, -1);
      else if (part.n === 'med') n = [-s, 0, 0];
      else { n = null; off = 0; }
      const c3 = add(add(a, mul(sub(b, a), tm)), n ? mul(n, off) : [0, 0, 0]);
      out += blob(id, c3, d, span, part.ry, n, true);
    }
    return out;
  };

  // --- piernas, brazos, pies, manos
  const limbs = [['thigh', 'hip', 'knee'], ['shin', 'knee', 'ankle'], ['ua', 'sh', 'elbow'], ['fa', 'elbow', 'wrist']];
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    for (const [seg, a, b] of limbs) {
      const A = J[a + k], B = J[b + k], dd = dp(mid(A, B));
      items.push({ d: dd, svg: () => capsule(A, B, WID[seg], dd < torsoD - .06) + limbMuscles(seg, s, A, B, WID[seg]) });
    }
    const he = J['heel' + k], to = J['toe' + k], fd = dp(mid(he, to));
    items.push({ d: fd, svg: () => capsule(he, to, WID.foot, fd < torsoD - .06) });
    const hd = J['hand' + k], hdd = dp(hd);
    items.push({ d: hdd + .01, svg: () => capsule(hd, hd, .085, hdd < torsoD - .06) });
  }

  // --- tronco (pelvis + tórax) con sus músculos
  items.push({
    d: torsoD, svg: () => {
      const X = [1, 0, 0];
      const ring = (u, hx, hz) => {
        const c = add(J.P, mul(J.up, u)), r = [];
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) r.push(pr(add(add(c, mul(X, sx * hx)), mul(J.fwd, sz * hz))));
        return r;
      };
      const poly = pts => `<polygon class="t" points="${hull(pts).map(p => f(p[0]) + ',' + f(p[1])).join(' ')}"/>`;
      let out = poly([...ring(.22, .145, .1), ...ring(.02, .165, .105), ...ring(-.1, .13, .09)]);
      out += poly([...ring(.53, .2, .09), ...ring(.4, .19, .115), ...ring(.22, .145, .1)]);
      for (const { id, part } of bySeg.torso) {
        const tm = (part.t[0] + part.t[1]) / 2, span = (part.t[1] - part.t[0]) * DIM.torso;
        const sides = part.x ? [1, -1] : [0];
        for (const s of sides) {
          let n = part.n === 'ant' ? J.fwd : part.n === 'post' ? mul(J.fwd, -1) : unit(add(mul(X, s * .8), mul(J.fwd, -.6)));
          const c3 = add(add(add(J.P, mul(J.up, tm)), mul(X, s * (part.x || 0))), mul(n, part.off));
          out += blob(id, c3, J.up, span, part.ry, n);
        }
      }
      return out;
    }
  });

  // --- cuello y cabeza
  const neckTop = add(J.S, mul(unit(sub(J.head, J.S)), DIM.neck + .02));
  items.push({ d: dp(J.S) - .01, svg: () => capsule(J.S, neckTop, WID.neck, false) });
  items.push({
    d: dp(J.head), svg: () => {
      const c = pr(J.head), hf = unit(add(J.fwd, [0, J.fwd[1] * -.6, 0]));
      const nose = add(J.head, mul(hf, DIM.head * .92));
      const np = pr(nose), front = dot(hf, cam) > -.2;
      const n = `<circle class="b" cx="${f(np[0])}" cy="${f(np[1])}" r="${f(.022 * SC)}"/>`;
      const head = `<circle class="t" cx="${f(c[0])}" cy="${f(c[1])}" r="${f(DIM.head * SC)}"/>`;
      return front ? head + (dot(hf, cam) < .9 ? n : '') : n + head;
    }
  });

  // --- banco (plano o inclinado): respaldo bajo la espalda y asiento bajo la cadera
  if (opt.bench) {
    const X = [1, 0, 0], back = mul(J.fwd, -.13), w = .15, th = .06;
    const box = (a, b) => { // a, b: centros de los extremos de la superficie
      const n = [0, -th, 0], pts = [];
      for (const p of [a, b]) for (const sx of [-1, 1]) { const c = add(p, mul(X, sx * w)); pts.push(pr(c), pr(add(c, n))); }
      return `<polygon class="bn" points="${hull(pts).map(p => f(p[0]) + ',' + f(p[1])).join(' ')}"/>`;
    };
    const seatY = J.P[1] - .12, sa = [0, seatY, J.P[2] + .2], sb = [0, seatY, J.P[2] - .08];
    const ba = add(add(J.P, back), mul(J.up, .05)), bb = add(add(J.S, back), mul(J.up, .16));
    const leg = (p) => { const A = pr([p[0], p[1] - th, p[2]]), B = pr([p[0], 0, p[2]]); return `<line class="bl" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke-width="${f(.035 * SC)}"/>`; };
    const bottom = bb[1] < seatY + .05 ? [0, Math.min(bb[1], seatY), bb[2]] : [0, seatY, ba[2] - .35];
    items.push({ d: -99, svg: () => leg([0, seatY, sa[2] - .03]) + leg(bottom) + box(sa, sb) + box(ba, bb) });
  }

  // --- material
  const hands = mul(add(J.handL, J.handR), .5);
  if (opt.equip === 'kb-goblet' || opt.equip === 'kb-swing') {
    const dv = opt.equip === 'kb-swing' ? unit(add(J.D.faL, J.D.faR)) : unit([0, -1, .25]);
    const hc = add(hands, mul(dv, .02)), bc = add(hands, mul(dv, .125));
    items.push({
      d: dp(bc) + (opt.equip === 'kb-goblet' ? .04 : 0), svg: () => {
        const h = pr(hc), b = pr(bc);
        return `<circle class="kh" cx="${f(h[0])}" cy="${f(h[1])}" r="${f(.05 * SC)}" stroke-width="${f(.02 * SC)}"/>` +
          `<circle class="k" cx="${f(b[0])}" cy="${f(b[1])}" r="${f(.085 * SC)}"/>` +
          `<circle class="kl" cx="${f(b[0] - .025 * SC)}" cy="${f(b[1] - .03 * SC)}" r="${f(.022 * SC)}"/>`;
      }
    });
  } else if (opt.equip === 'db' || opt.equip === 'dbn') {
    for (const k of ['L', 'R']) {
      const c = J['hand' + k], X = opt.equip === 'dbn' ? [0, 0, 1] : [1, 0, 0];
      items.push({
        d: dp(c) + .02, svg: () => {
          const seg = (a, b, w, cls) => {
            const A = pr(add(c, mul(X, a))), B = pr(add(c, mul(X, b)));
            return `<line class="${cls}" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke-width="${f(w * SC)}"/>`;
          };
          return seg(-.08, .08, .026, 'dh') + seg(-.1, -.065, .1, 'dp') + seg(.065, .1, .1, 'dp');
        }
      });
    }
  }

  items.sort((a, b) => a.d - b.d);
  const feet = mul(add(J.ankleL, J.ankleR), .5), sp = pr([feet[0], 0, feet[2]]);
  const shadow = `<ellipse class="sh" cx="${f(sp[0])}" cy="${f(GY + 4)}" rx="${f((.34 * Math.abs(ct) + .22 * Math.abs(st)) * SC)}" ry="${f(.035 * SC)}"/>`;
  svg.innerHTML = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    (opt.elev ? (() => { const fl = [[-.9, -1.3], [.9, -1.3], [.9, 1.1], [-.9, 1.1]].map(([x, z]) => pr([x, -.012, cz + z])); return `<polygon class="fl" points="${fl.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}"/>`; })() : `<line class="gr" x1="20" y1="${GY + 4}" x2="580" y2="${GY + 4}"/>` + shadow) + items.map(i => i.svg()).join('');
}
