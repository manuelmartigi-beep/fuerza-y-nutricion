// ¿Se puede hacer con este material? needs = material imprescindible (p. ej. banco).
export const available = (e, tools) => (!e.needs || e.needs.every(t => tools.includes(t))) && (e.tools.includes('bw') || e.tools.some(t => tools.includes(t)));

// Biblioteca de ejercicios. Cada ejercicio define fotogramas clave (pose), fases con
// su nivel de esfuerzo, los músculos que trabaja (p = principal, s = secundario) y la técnica.
// Campos de la pose (grados): torso, thighP/thighA, shinP/shinA, uaP/uaA, faP/faA.

const stand = { torso: 3, thighP: 0, thighA: 8, shinP: 0, shinA: 6 };

const gobletTop = { ...stand, uaP: 22, uaA: -12, faP: 165, faA: -18 };
const gobletLow = { torso: 28, thighP: 95, thighA: 12, shinP: -38, shinA: 1.5, uaP: 32, uaA: -12, faP: 150, faA: -18 };

const swingTop = { torso: 0, thighP: 0, thighA: 9, shinP: 0, shinA: 5, uaP: 85, uaA: -17, faP: 88, faA: -15 };
const swingFloat = { ...swingTop, torso: -2, uaP: 78, faP: 80 };
const swingLow = { torso: 72, thighP: 38, thighA: 9, shinP: -8, shinA: 5, uaP: -25, uaA: -17, faP: -30, faA: -15 };
const swingLow2 = { ...swingLow, torso: 74, uaP: -32, faP: -38 };

const pressStand = { torso: 0, thighP: 0, thighA: 6, shinP: 0, shinA: 4 };
const pressRack = { ...pressStand, uaP: 15, uaA: 80, faP: 10, faA: 175 };
const pressTop = { ...pressStand, uaP: 8, uaA: 168, faP: 5, faA: 178 };

// Flexiones y plancha: manos colocadas en el suelo con cinemática inversa (ik).
const body = a => ({ torso: 90 - a, thighP: -(90 - a), thighA: 3, shinP: -(90 - a), shinA: 0, footP: -15, uaP: 0, uaA: 0, faP: 0, faA: 0, headUp: .1 });
const pushTop = { ...body(17), ik: 1, hx: .26, hy: .03, hz: 1.33, poleX: .3, poleY: .6, poleZ: -.7 };
const pushLow = { ...body(6), ik: 1, hx: .26, hy: .03, hz: 1.33, poleX: .3, poleY: .6, poleZ: -.7 };
const plank = { ...body(7), ik: 1, hx: .2, hy: .04, hz: 1.62, poleX: .1, poleY: -1, poleZ: 0 };
const plank2 = { ...plank, torso: 82.4, thighP: -82.4, shinP: -82.4 };

const lungeTop = { torso: 2, thighP: 0, thighA: 6, shinP: 0, shinA: 4, footP: 90, uaP: 0, uaA: 5, faP: 0, faA: 3 };
const lungeLow = { ...lungeTop, torso: 10, thighPL: 82, shinPL: -8, thighPR: -12, shinPR: -100, footPR: -30, footPL: 90 };
const lungeTop2 = { ...lungeTop, thighPL: 0, shinPL: 0, thighPR: 0, shinPR: 0, footPR: 90, footPL: 90 };

const rowLow = { torso: 52, thighP: 22, thighA: 7, shinP: -10, shinA: 4, uaP: 0, uaA: 6, faP: 0, faA: 2 };
const rowTop = { ...rowLow, uaP: -72, uaA: 14, faP: -4, faA: 4 };

const rdlTop = { torso: 2, thighP: 2, thighA: 7, shinP: -2, shinA: 4, uaP: 6, uaA: 4, faP: 6, faA: 2 };
const rdlLow = { torso: 74, thighP: 24, thighA: 7, shinP: -8, shinA: 4, uaP: 0, uaA: 6, faP: 0, faA: 2 };

const curlLow = { ...stand, torso: 0, uaP: 4, uaA: 6, faP: 6, faA: 6 };
const curlTop = { ...curlLow, uaP: 10, faP: 150, faA: 10 };

const latLow = { ...stand, torso: 1, uaP: 8, uaA: 6, faP: 10, faA: 8 };
const latTop = { ...latLow, uaA: 86, faA: 82 };

const airTop = { ...stand, uaP: 10, uaA: 4, faP: 10, faA: 4 };
const airLow = { torso: 30, thighP: 98, thighA: 12, shinP: -40, shinA: 1.5, uaP: 88, uaA: 6, faP: 88, faA: 4 };

const sumoTop = { torso: 2, thighP: 0, thighA: 22, shinP: 0, shinA: 16, uaP: 2, uaA: -6, faP: 2, faA: -4 };
const sumoLow = { torso: 18, thighP: 80, thighA: 34, shinP: -22, shinA: 14, uaP: 14, uaA: -4, faP: 14, faA: -2 };

const triLow = { ...stand, torso: 0, uaP: 172, uaA: 8, faP: 318, faA: 6 };
const triTop = { ...triLow, faP: 176 };

const calfLow = { ...stand, torso: 1, thighA: 6, shinA: 4, footP: 90, uaP: 4, uaA: 6, faP: 4, faA: 4 };
const calfTop = { ...calfLow, footP: 48 };

// Tumbado boca arriba (banco o suelo): manos con IK relativa al hombro.
const lie = (torso, extra) => ({ torso, thighP: 90, thighA: 14, shinP: 0, shinA: 8, footP: 90, headUp: 0, uaP: 0, uaA: 0, faP: 0, faA: 0, ik: 1, ikRel: 1, ...extra });
const benchTop = lie(-90, { hx: .03, hy: .53, hz: 0, poleX: 1, poleY: -.3, poleZ: 0 });
const benchLow = lie(-90, { hx: .1, hy: .1, hz: .02, poleX: 1, poleY: -.5, poleZ: 0 });
const inclTop = lie(-52, { hx: .03, hy: .5, hz: .14, poleX: 1, poleY: -.3, poleZ: 0 });
const inclLow = lie(-52, { hx: .1, hy: .12, hz: .06, poleX: 1, poleY: -.6, poleZ: 0 });
const flyTop = lie(-90, { hx: -.06, hy: .52, hz: 0, poleX: 1, poleY: -1, poleZ: 0 });
const flyLow = lie(-90, { hx: .42, hy: .06, hz: 0, poleX: 0, poleY: -1, poleZ: 0 });
const floorBase = { thighP: 140, shinP: 25, footP: 90 };
const floorTop = lie(-90, { ...floorBase, hx: .03, hy: .53, hz: 0, poleX: 1, poleY: -.3, poleZ: 0 });
const floorLow = lie(-90, { ...floorBase, hx: .14, hy: .14, hz: .02, poleX: 1, poleY: -1.2, poleZ: 0 });

export const EXERCISES = [
  {
    id: 'sentadilla-goblet',
    name: 'Sentadilla goblet',
    equipLabel: 'Kettlebell o mancuerna',
    level: 'Principiante',
    equip: 'kb-goblet',
    tools: ['kb', 'db'], pattern: 'rodilla', kind: 'compuesto', sets: 3, reps: '10',
    duration: 3.6,
    keys: [
      { t: 0, p: gobletTop }, { t: .42, p: gobletLow }, { t: .52, p: gobletLow },
      { t: .92, p: gobletTop }, { t: 1, p: gobletTop },
    ],
    phases: [
      { to: .42, label: 'Baja controlado · inspira', effort: .35 },
      { to: .52, label: 'Abajo · rodillas hacia fuera', effort: .6 },
      { to: .92, label: 'Empuja con todo el pie · espira', effort: 1 },
      { to: 1, label: 'Arriba · aprieta glúteos', effort: .25 },
    ],
    work: { cuadriceps: 'p', gluteos: 'p', aductores: 's', isquios: 's', abdominales: 's', erectores: 's' },
    dose: { sets: '3–4 series', reps: '8–12 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: [
      'Sujeta la pesa por los cuernos, pegada al pecho, con los codos hacia abajo.',
      'Pies a la anchura de los hombros y puntas ligeramente hacia fuera.',
      'Inspira, aprieta el abdomen y baja llevando la cadera atrás y abajo.',
      'Baja hasta que los muslos queden paralelos al suelo o algo más, con los codos por dentro de las rodillas.',
      'Empuja el suelo con todo el pie y sube soltando el aire.',
    ],
    mistakes: [
      'Rodillas que se van hacia dentro al subir.',
      'Talones que se despegan del suelo.',
      'Espalda redondeada o pesa que se separa del pecho.',
      'Rebotar abajo en lugar de controlar la bajada.',
    ],
  },
  {
    id: 'swing-kettlebell',
    name: 'Swing con kettlebell',
    equipLabel: 'Kettlebell',
    level: 'Intermedio',
    equip: 'kb-swing',
    tools: ['kb'], pattern: 'bisagra', kind: 'potencia', sets: 4, reps: '15',
    duration: 2.0,
    keys: [
      { t: 0, p: swingTop }, { t: .45, p: swingLow }, { t: .55, p: swingLow2 },
      { t: .82, p: swingFloat }, { t: 1, p: swingTop },
    ],
    phases: [
      { to: .45, label: 'Bisagra · cadera atrás', effort: .45 },
      { to: .55, label: 'Carga los isquios', effort: .7 },
      { to: .82, label: 'Extensión explosiva de cadera', effort: 1 },
      { to: 1, label: 'Arriba · la pesa flota', effort: .3 },
    ],
    work: { gluteos: 'p', isquios: 'p', erectores: 's', abdominales: 's', cuadriceps: 's', dorsales: 's', antebrazo: 's', deltoides: 's' },
    dose: { sets: '5 series', reps: '15 repeticiones o 30 s', rest: '60 s de descanso', tempo: 'Ritmo explosivo' },
    steps: [
      'Coloca la pesa un palmo por delante de los pies, haz una bisagra de cadera y agárrala con las dos manos.',
      'Lánzala hacia atrás entre las piernas, con los antebrazos pegados a los muslos.',
      'Extiende la cadera de forma explosiva: es un empuje de cadera, no una sentadilla ni un tirón de brazos.',
      'La pesa sube flotando hasta la altura del pecho con los brazos relajados.',
      'Déjala caer y vuelve a llevar la cadera atrás cuando los antebrazos toquen las ingles.',
    ],
    mistakes: [
      'Subir la pesa con los hombros en vez de con la cadera.',
      'Hacer una sentadilla en lugar de una bisagra.',
      'Redondear la espalda en la parte baja.',
      'Echar el cuerpo hacia atrás y arquear la zona lumbar arriba.',
    ],
  },
  {
    id: 'press-hombro',
    name: 'Press de hombro de pie',
    equipLabel: 'Mancuernas',
    level: 'Principiante',
    equip: 'db',
    tools: ['db'], pattern: 'empuje-v', kind: 'compuesto', sets: 3, reps: '10',
    duration: 3.2,
    keys: [
      { t: 0, p: pressRack }, { t: .08, p: pressRack }, { t: .45, p: pressTop },
      { t: .55, p: pressTop }, { t: 1, p: pressRack },
    ],
    phases: [
      { to: .08, label: 'Posición inicial · abdomen firme', effort: .3 },
      { to: .45, label: 'Empuja arriba · espira', effort: 1 },
      { to: .55, label: 'Brazos estirados sin arquear', effort: .6 },
      { to: 1, label: 'Baja controlado · inspira', effort: .45 },
    ],
    work: { deltoides: 'p', triceps: 'p', trapecio: 's', pectorales: 's', abdominales: 's', gluteos: 's' },
    dose: { sets: '3–4 series', reps: '8–10 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 1-0-2' },
    steps: [
      'De pie, con los pies a la anchura de la cadera y glúteos y abdomen apretados.',
      'Mancuernas a la altura de las orejas, con los codos algo por delante del cuerpo.',
      'Suelta el aire y empuja hacia arriba hasta estirar los brazos sobre la cabeza.',
      'Baja despacio a la posición inicial mientras inspiras.',
    ],
    mistakes: [
      'Arquear la zona lumbar para empujar.',
      'Abrir los codos del todo hacia atrás.',
      'Bajar solo a medias.',
      'Impulsarse con las piernas (eso ya sería un push press).',
    ],
  },
  {
    id: 'flexiones',
    name: 'Flexiones',
    equipLabel: 'Peso corporal',
    level: 'Principiante',
    equip: null,
    tools: ['bw'], pattern: 'empuje-h', cz: .7, kind: 'compuesto', sets: 3, reps: '8–15',
    duration: 2.6,
    keys: [{ t: 0, p: pushTop }, { t: .45, p: pushLow }, { t: .52, p: pushLow }, { t: .9, p: pushTop }, { t: 1, p: pushTop }],
    phases: [
      { to: .45, label: 'Baja con el cuerpo recto · inspira', effort: .5 },
      { to: .52, label: 'Pecho cerca del suelo', effort: .75 },
      { to: .9, label: 'Empuja el suelo · espira', effort: 1 },
      { to: 1, label: 'Arriba · abdomen firme', effort: .35 },
    ],
    work: { pectorales: 'p', triceps: 'p', deltoides: 's', abdominales: 's' },
    dose: { sets: '3 series', reps: '8–15 repeticiones', rest: '60–90 s de descanso', tempo: 'Tempo 2-1-1' },
    steps: [
      'Manos algo más abiertas que los hombros y el cuerpo en línea recta de la cabeza a los talones.',
      'Aprieta glúteos y abdomen para que la cadera no se hunda.',
      'Baja con los codos a unos 45° del cuerpo hasta que el pecho casi toque el suelo.',
      'Empuja el suelo hasta estirar los brazos sin bloquear de golpe.',
      'Si cuesta, apoya las rodillas o las manos en una superficie elevada.',
    ],
    mistakes: ['Cadera hundida o demasiado alta.', 'Codos abiertos a 90° (carga el hombro).', 'Recorrido corto.', 'Cabeza adelantada buscando el suelo.'],
  },
  {
    id: 'plancha',
    name: 'Plancha frontal',
    equipLabel: 'Peso corporal',
    level: 'Principiante',
    equip: null,
    tools: ['bw'], pattern: 'core', cz: .8, kind: 'core', sets: 3, reps: '30–45 s',
    duration: 4,
    keys: [{ t: 0, p: plank }, { t: .5, p: plank2 }, { t: 1, p: plank }],
    phases: [
      { to: .5, label: 'Mantén · respira normal', effort: .85 },
      { to: 1, label: 'Glúteos y abdomen apretados', effort: .9 },
    ],
    work: { abdominales: 'p', deltoides: 's', gluteos: 's', cuadriceps: 's' },
    dose: { sets: '3 series', reps: '30–45 s', rest: '45 s de descanso', tempo: 'Isométrico' },
    steps: [
      'Antebrazos en el suelo con los codos justo debajo de los hombros.',
      'Estira las piernas y apóyate en las puntas de los pies.',
      'Cuerpo en línea recta: aprieta glúteos y lleva el ombligo hacia dentro.',
      'Mantén la posición respirando sin contener el aire.',
    ],
    mistakes: ['Cadera hundida (carga la zona lumbar).', 'Glúteos muy arriba.', 'Hombros por delante de los codos.', 'Aguantar la respiración.'],
  },
  {
    id: 'zancada-atras',
    name: 'Zancada atrás',
    equipLabel: 'Mancuernas o peso corporal',
    level: 'Principiante',
    equip: 'dbn',
    tools: ['db', 'bw'], pattern: 'rodilla', kind: 'compuesto', unilateral: true, sets: 3, reps: '10 por pierna',
    duration: 3.4,
    keys: [{ t: 0, p: lungeTop }, { t: .42, p: lungeLow }, { t: .52, p: lungeLow }, { t: .92, p: lungeTop2 }, { t: 1, p: lungeTop2 }],
    phases: [
      { to: .42, label: 'Paso atrás y baja · inspira', effort: .45 },
      { to: .52, label: 'Rodilla trasera cerca del suelo', effort: .7 },
      { to: .92, label: 'Empuja con el pie delantero · espira', effort: 1 },
      { to: 1, label: 'De pie · cambia de pierna', effort: .25 },
    ],
    work: { cuadriceps: 'p', gluteos: 'p', aductores: 's', isquios: 's', abdominales: 's', antebrazo: 's' },
    dose: { sets: '3 series', reps: '8–12 por pierna', rest: '90 s de descanso', tempo: 'Tempo 2-1-1' },
    steps: [
      'De pie con una mancuerna en cada mano y los brazos relajados.',
      'Da un paso largo hacia atrás apoyando la punta del pie.',
      'Baja en vertical hasta que la rodilla trasera casi toque el suelo.',
      'Empuja con todo el pie delantero para volver a la posición inicial.',
    ],
    mistakes: ['Rodilla delantera que se va hacia dentro.', 'Paso demasiado corto.', 'Inclinar el tronco en exceso.', 'Impulsarse con el pie de atrás.'],
  },
  {
    id: 'remo-inclinado',
    name: 'Remo inclinado',
    equipLabel: 'Mancuernas',
    level: 'Principiante',
    equip: 'dbn',
    tools: ['db', 'kb'], pattern: 'tiron-h', kind: 'compuesto', sets: 3, reps: '10–12',
    duration: 2.8,
    keys: [{ t: 0, p: rowLow }, { t: .1, p: rowLow }, { t: .45, p: rowTop }, { t: .55, p: rowTop }, { t: 1, p: rowLow }],
    phases: [
      { to: .1, label: 'Bisagra · espalda neutra', effort: .4 },
      { to: .45, label: 'Tira de los codos hacia la cadera · espira', effort: 1 },
      { to: .55, label: 'Junta las escápulas', effort: .8 },
      { to: 1, label: 'Baja controlado · inspira', effort: .45 },
    ],
    work: { dorsales: 'p', trapecio: 'p', biceps: 's', deltoides: 's', erectores: 's', antebrazo: 's' },
    dose: { sets: '3–4 series', reps: '10–12 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 1-1-2' },
    steps: [
      'Rodillas algo flexionadas y tronco inclinado unos 45° con la espalda recta.',
      'Mancuernas colgando bajo los hombros, palmas mirándose.',
      'Tira de los codos hacia atrás, rozando el cuerpo, hasta la cadera.',
      'Junta las escápulas un instante y baja despacio.',
    ],
    mistakes: ['Redondear la espalda.', 'Tirar con impulso del tronco.', 'Subir los hombros hacia las orejas.', 'Codos muy abiertos.'],
  },
  {
    id: 'peso-muerto-rumano',
    name: 'Peso muerto rumano',
    equipLabel: 'Mancuernas o kettlebell',
    level: 'Intermedio',
    equip: 'db',
    tools: ['db', 'kb'], pattern: 'bisagra', kind: 'compuesto', sets: 3, reps: '10',
    duration: 3.6,
    keys: [{ t: 0, p: rdlTop }, { t: .45, p: rdlLow }, { t: .52, p: rdlLow }, { t: .9, p: rdlTop }, { t: 1, p: rdlTop }],
    phases: [
      { to: .45, label: 'Cadera atrás · pesas pegadas a las piernas', effort: .55 },
      { to: .52, label: 'Notas el estiramiento detrás del muslo', effort: .75 },
      { to: .9, label: 'Empuja la cadera adelante · espira', effort: 1 },
      { to: 1, label: 'Arriba · glúteos apretados', effort: .3 },
    ],
    work: { isquios: 'p', gluteos: 'p', erectores: 's', antebrazo: 's', trapecio: 's' },
    dose: { sets: '3 series', reps: '8–12 repeticiones', rest: '90–120 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: [
      'De pie, pies a la anchura de la cadera y mancuernas delante de los muslos.',
      'Rodillas un poco flexionadas y fijas durante todo el movimiento.',
      'Lleva la cadera hacia atrás deslizando las pesas por las piernas con la espalda recta.',
      'Baja hasta notar tensión en los isquios (a media tibia más o menos).',
      'Sube empujando la cadera hacia delante.',
    ],
    mistakes: ['Redondear la espalda.', 'Convertirlo en una sentadilla doblando mucho las rodillas.', 'Separar las pesas del cuerpo.', 'Hiperextender la lumbar arriba.'],
  },
  {
    id: 'curl-biceps',
    name: 'Curl de bíceps',
    equipLabel: 'Mancuernas',
    level: 'Principiante',
    equip: 'db',
    tools: ['db', 'kb'], pattern: 'brazos', kind: 'aislamiento', sets: 3, reps: '12',
    duration: 2.6,
    keys: [{ t: 0, p: curlLow }, { t: .4, p: curlTop }, { t: .5, p: curlTop }, { t: 1, p: curlLow }],
    phases: [
      { to: .4, label: 'Sube sin mover los codos · espira', effort: 1 },
      { to: .5, label: 'Aprieta arriba', effort: .8 },
      { to: 1, label: 'Baja despacio · inspira', effort: .5 },
    ],
    work: { biceps: 'p', antebrazo: 's' },
    dose: { sets: '2–3 series', reps: '10–15 repeticiones', rest: '60 s de descanso', tempo: 'Tempo 1-1-2' },
    steps: ['De pie con los codos pegados al cuerpo y las palmas hacia delante.', 'Flexiona los codos subiendo las mancuernas hacia los hombros.', 'Baja despacio hasta estirar los brazos.'],
    mistakes: ['Balancear el tronco.', 'Adelantar los codos.', 'Bajar a medias.'],
  },
  {
    id: 'elevaciones-laterales',
    name: 'Elevaciones laterales',
    equipLabel: 'Mancuernas',
    level: 'Principiante',
    equip: 'dbn',
    tools: ['db'], pattern: 'hombro', kind: 'aislamiento', sets: 3, reps: '12–15',
    duration: 2.8,
    keys: [{ t: 0, p: latLow }, { t: .4, p: latTop }, { t: .5, p: latTop }, { t: 1, p: latLow }],
    phases: [
      { to: .4, label: 'Sube los brazos en cruz · espira', effort: 1 },
      { to: .5, label: 'A la altura de los hombros', effort: .8 },
      { to: 1, label: 'Baja controlado · inspira', effort: .45 },
    ],
    work: { deltoides: 'p', trapecio: 's' },
    dose: { sets: '3 series', reps: '12–15 repeticiones', rest: '60 s de descanso', tempo: 'Tempo 1-1-2' },
    steps: ['De pie, mancuernas a los lados y codos ligeramente flexionados.', 'Eleva los brazos hacia los lados hasta la altura de los hombros.', 'Baja despacio sin dejar caer las pesas.'],
    mistakes: ['Subir con impulso.', 'Encoger los hombros.', 'Pasar de la altura de los hombros con mucho peso.'],
  },
  {
    id: 'sentadilla-libre',
    name: 'Sentadilla sin peso',
    equipLabel: 'Peso corporal',
    level: 'Principiante',
    equip: null,
    tools: ['bw'], pattern: 'rodilla', kind: 'compuesto', sets: 3, reps: '15–20',
    duration: 3,
    keys: [{ t: 0, p: airTop }, { t: .42, p: airLow }, { t: .5, p: airLow }, { t: .92, p: airTop }, { t: 1, p: airTop }],
    phases: [
      { to: .42, label: 'Baja con los brazos al frente · inspira', effort: .35 },
      { to: .5, label: 'Abajo · pecho alto', effort: .6 },
      { to: .92, label: 'Sube empujando el suelo · espira', effort: 1 },
      { to: 1, label: 'Arriba', effort: .25 },
    ],
    work: { cuadriceps: 'p', gluteos: 'p', aductores: 's', isquios: 's', abdominales: 's' },
    dose: { sets: '3 series', reps: '15–20 repeticiones', rest: '60 s de descanso', tempo: 'Tempo 2-1-1' },
    steps: ['Pies a la anchura de los hombros, puntas un poco hacia fuera.', 'Lleva la cadera atrás y abajo mientras subes los brazos al frente para equilibrarte.', 'Baja hasta que los muslos queden paralelos al suelo.', 'Sube empujando con todo el pie.'],
    mistakes: ['Rodillas hacia dentro.', 'Levantar los talones.', 'Inclinar mucho el pecho hacia delante.'],
  },
  {
    id: 'sentadilla-sumo',
    name: 'Sentadilla sumo con kettlebell',
    equipLabel: 'Kettlebell o mancuerna',
    level: 'Principiante',
    equip: 'kb-swing',
    tools: ['kb', 'db'], pattern: 'rodilla', kind: 'compuesto', sets: 3, reps: '12',
    duration: 3.4,
    keys: [{ t: 0, p: sumoTop }, { t: .42, p: sumoLow }, { t: .52, p: sumoLow }, { t: .92, p: sumoTop }, { t: 1, p: sumoTop }],
    phases: [
      { to: .42, label: 'Baja con el tronco recto · inspira', effort: .35 },
      { to: .52, label: 'Abajo · rodillas hacia fuera', effort: .6 },
      { to: .92, label: 'Sube apretando glúteos · espira', effort: 1 },
      { to: 1, label: 'Arriba', effort: .25 },
    ],
    work: { cuadriceps: 'p', gluteos: 'p', aductores: 'p', isquios: 's', antebrazo: 's' },
    dose: { sets: '3–4 series', reps: '10–15 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: ['Pies bastante más abiertos que los hombros y puntas hacia fuera.', 'Sujeta la pesa colgando con los brazos estirados entre las piernas.', 'Baja con el tronco recto llevando las rodillas en la dirección de las puntas.', 'Sube apretando glúteos y aductores.'],
    mistakes: ['Rodillas que se cierran.', 'Redondear la espalda al bajar.', 'Usar los brazos para subir la pesa.'],
  },
  {
    id: 'extension-triceps',
    name: 'Extensión de tríceps sobre la cabeza',
    equipLabel: 'Mancuerna',
    level: 'Principiante',
    equip: 'db',
    tools: ['db', 'kb'], pattern: 'brazos', kind: 'aislamiento', sets: 3, reps: '12',
    duration: 2.8,
    keys: [{ t: 0, p: triTop }, { t: .45, p: triLow }, { t: .55, p: triLow }, { t: 1, p: triTop }],
    phases: [
      { to: .45, label: 'Baja la pesa detrás de la cabeza · inspira', effort: .45 },
      { to: .55, label: 'Codos al techo', effort: .7 },
      { to: 1, label: 'Estira los brazos · espira', effort: 1 },
    ],
    work: { triceps: 'p', abdominales: 's', antebrazo: 's' },
    dose: { sets: '2–3 series', reps: '10–15 repeticiones', rest: '60 s de descanso', tempo: 'Tempo 2-1-1' },
    steps: ['De pie o sentado, sujeta una mancuerna en cada mano (o una sola con las dos manos) con los brazos estirados por encima de la cabeza.', 'Sin mover los codos, baja la pesa por detrás de la cabeza.', 'Estira los brazos de nuevo apretando el tríceps.'],
    mistakes: ['Abrir mucho los codos.', 'Arquear la zona lumbar.', 'Bajar a medias.'],
  },
  {
    id: 'elevacion-talones',
    name: 'Elevación de talones',
    equipLabel: 'Peso corporal o mancuernas',
    level: 'Principiante',
    equip: null,
    tools: ['bw', 'db'], pattern: 'gemelo', kind: 'aislamiento', sets: 3, reps: '15–20',
    duration: 2.4,
    keys: [{ t: 0, p: calfLow }, { t: .35, p: calfTop }, { t: .5, p: calfTop }, { t: 1, p: calfLow }],
    phases: [
      { to: .35, label: 'Sube de puntillas · espira', effort: 1 },
      { to: .5, label: 'Aguanta arriba', effort: .8 },
      { to: 1, label: 'Baja despacio · inspira', effort: .45 },
    ],
    work: { gemelos: 'p' },
    dose: { sets: '3 series', reps: '15–20 repeticiones', rest: '45 s de descanso', tempo: 'Tempo 1-1-2' },
    steps: ['De pie, con la punta de los pies en un escalón si puedes, y apoyado en la pared.', 'Sube los talones todo lo que puedas.', 'Baja despacio hasta notar estiramiento en el gemelo.'],
    mistakes: ['Rebotar abajo.', 'Doblar las rodillas.', 'Hacer el recorrido a medias.'],
  },
  {
    id: 'press-banca',
    name: 'Press de banca con mancuernas',
    equipLabel: 'Mancuernas y banco',
    level: 'Principiante',
    equip: 'db', bench: 'flat', elev: 22, lift: 80, cz: -.5,
    tools: ['db'], needs: ['bench'], pattern: 'empuje-h', kind: 'compuesto', sets: 3, reps: '8–12',
    duration: 3.2,
    keys: [{ t: 0, p: benchTop }, { t: .45, p: benchLow }, { t: .52, p: benchLow }, { t: .92, p: benchTop }, { t: 1, p: benchTop }],
    phases: [
      { to: .45, label: 'Baja controlado hasta el pecho · inspira', effort: .45 },
      { to: .52, label: 'Abajo · codos a 45°', effort: .7 },
      { to: .92, label: 'Empuja hacia arriba · espira', effort: 1 },
      { to: 1, label: 'Arriba sin chocar las pesas', effort: .3 },
    ],
    work: { pectorales: 'p', triceps: 's', deltoides: 's' },
    dose: { sets: '3–4 series', reps: '8–12 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: ['Túmbate en el banco plano con los pies apoyados en el suelo y una mancuerna en cada mano a la altura del pecho.', 'Junta un poco las escápulas y apóyalas en el banco.', 'Empuja las mancuernas hacia arriba hasta estirar los brazos, sin chocarlas.', 'Baja despacio con los codos a unos 45° del cuerpo hasta notar estiramiento en el pecho.'],
    mistakes: ['Abrir los codos a 90° (carga el hombro).', 'Despegar la cadera del banco.', 'Rebotar abajo.', 'Bajar las pesas sin control.'],
  },
  {
    id: 'press-inclinado',
    name: 'Press inclinado con mancuernas',
    equipLabel: 'Mancuernas y banco inclinable',
    level: 'Principiante',
    equip: 'db', bench: 'incline', elev: 12, lift: 40, cz: -.4,
    tools: ['db'], needs: ['bench'], pattern: 'empuje-h', kind: 'compuesto', sets: 3, reps: '8–12',
    duration: 3.2,
    keys: [{ t: 0, p: inclTop }, { t: .45, p: inclLow }, { t: .52, p: inclLow }, { t: .92, p: inclTop }, { t: 1, p: inclTop }],
    phases: [
      { to: .45, label: 'Baja hasta la parte alta del pecho · inspira', effort: .45 },
      { to: .52, label: 'Abajo · escápulas juntas', effort: .7 },
      { to: .92, label: 'Empuja hacia arriba · espira', effort: 1 },
      { to: 1, label: 'Arriba', effort: .3 },
    ],
    work: { pectorales: 'p', deltoides: 's', triceps: 's' },
    dose: { sets: '3 series', reps: '8–12 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: ['Inclina el respaldo a 30–45°.', 'Siéntate con la espalda apoyada y las mancuernas a la altura de la parte alta del pecho.', 'Empuja hacia arriba y un poco hacia dentro hasta estirar los brazos.', 'Baja despacio controlando el peso.'],
    mistakes: ['Inclinar demasiado el banco (pasa a ser press de hombro).', 'Arquear mucho la zona lumbar.', 'Bajar a medias.'],
  },
  {
    id: 'aperturas',
    name: 'Aperturas con mancuernas',
    equipLabel: 'Mancuernas y banco',
    level: 'Principiante',
    equip: 'dbn', bench: 'flat', elev: 22, lift: 80, cz: -.5,
    tools: ['db'], needs: ['bench'], pattern: 'pecho', kind: 'aislamiento', sets: 3, reps: '12–15',
    duration: 3.4,
    keys: [{ t: 0, p: flyTop }, { t: .45, p: flyLow }, { t: .52, p: flyLow }, { t: .92, p: flyTop }, { t: 1, p: flyTop }],
    phases: [
      { to: .45, label: 'Abre los brazos en arco · inspira', effort: .45 },
      { to: .52, label: 'Estira el pecho sin pasar del hombro', effort: .7 },
      { to: .92, label: 'Cierra como abrazando un árbol · espira', effort: 1 },
      { to: 1, label: 'Arriba', effort: .3 },
    ],
    work: { pectorales: 'p', deltoides: 's' },
    dose: { sets: '2–3 series', reps: '12–15 repeticiones', rest: '60 s de descanso', tempo: 'Tempo 3-1-1' },
    steps: ['Túmbate en el banco con las mancuernas arriba, palmas enfrentadas y codos un poco doblados.', 'Abre los brazos en arco hasta que las manos queden a la altura del pecho.', 'Vuelve a cerrarlos por el mismo camino, sin cambiar el ángulo del codo.'],
    mistakes: ['Estirar del todo los codos.', 'Bajar por debajo del banco.', 'Usar demasiado peso y convertirlo en un press.'],
  },
  {
    id: 'press-suelo',
    name: 'Press de suelo con mancuernas',
    equipLabel: 'Mancuernas (sin banco)',
    level: 'Principiante',
    equip: 'db', elev: 22, lift: 110, cz: -.45,
    tools: ['db', 'kb'], pattern: 'empuje-h', kind: 'compuesto', sets: 3, reps: '10–12',
    duration: 3,
    keys: [{ t: 0, p: floorTop }, { t: .45, p: floorLow }, { t: .52, p: floorLow }, { t: .92, p: floorTop }, { t: 1, p: floorTop }],
    phases: [
      { to: .45, label: 'Baja hasta apoyar los codos · inspira', effort: .45 },
      { to: .52, label: 'Codos en el suelo, sin rebotar', effort: .6 },
      { to: .92, label: 'Empuja hacia arriba · espira', effort: 1 },
      { to: 1, label: 'Arriba', effort: .3 },
    ],
    work: { pectorales: 'p', triceps: 'p', deltoides: 's' },
    dose: { sets: '3 series', reps: '10–12 repeticiones', rest: '90 s de descanso', tempo: 'Tempo 2-1-1' },
    steps: ['Túmbate boca arriba en el suelo con las rodillas dobladas y los pies apoyados.', 'Mancuernas sobre el pecho con los brazos estirados.', 'Baja hasta que la parte de atrás de los brazos toque el suelo.', 'Empuja de nuevo hacia arriba.'],
    mistakes: ['Dejar caer los codos de golpe.', 'Abrir los codos a 90°.', 'Arquear la espalda.'],
  },
];
