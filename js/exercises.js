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

export const EXERCISES = [
  {
    id: 'sentadilla-goblet',
    name: 'Sentadilla goblet',
    equipLabel: 'Kettlebell o mancuerna',
    level: 'Principiante',
    equip: 'kb-goblet',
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
];
