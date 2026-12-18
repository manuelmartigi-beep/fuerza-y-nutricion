// Alimentos: valores aproximados por 100 g (kcal, proteínas, hidratos, grasas).
// Cocinados donde se indica. Fuente orientativa: tablas de composición habituales (BEDCA, USDA).
export const CATS = ['Proteínas', 'Hidratos', 'Verduras', 'Frutas', 'Lácteos', 'Grasas y frutos secos'];

export const FOODS = {
  pollo: { n: 'Pechuga de pollo', c: 0, v: [120, 22.5, 0, 2.6] },
  pavo: { n: 'Pechuga de pavo', c: 0, v: [107, 22, 0, 1.5] },
  ternera: { n: 'Ternera magra', c: 0, v: [140, 21.5, 0, 6] },
  salmon: { n: 'Salmón', c: 0, v: [208, 20, 0, 13] },
  merluza: { n: 'Merluza', c: 0, v: [72, 15.9, 0, 1] },
  atun: { n: 'Atún al natural', c: 0, v: [116, 26, 0, 1] },
  huevo: { n: 'Huevo', c: 0, v: [143, 12.6, .7, 9.5], u: 60, un: 'ud.' },
  clara: { n: 'Clara de huevo', c: 0, v: [52, 10.9, .7, .2] },
  tofu: { n: 'Tofu firme', c: 0, v: [144, 15.7, 2.8, 8.7] },
  lentejas: { n: 'Lentejas cocidas', c: 0, v: [116, 9, 20, .4] },
  garbanzos: { n: 'Garbanzos cocidos', c: 0, v: [164, 8.9, 27.4, 2.6] },

  avena: { n: 'Copos de avena', c: 1, v: [372, 13.5, 58.7, 7] },
  pan: { n: 'Pan integral', c: 1, v: [247, 13, 41, 3.4] },
  arroz: { n: 'Arroz cocido', c: 1, v: [130, 2.7, 28, .3] },
  pasta: { n: 'Pasta integral cocida', c: 1, v: [124, 5.3, 25, 1.1] },
  patata: { n: 'Patata', c: 1, v: [77, 2, 17, .1] },
  boniato: { n: 'Boniato', c: 1, v: [86, 1.6, 20.1, .1] },
  quinoa: { n: 'Quinoa cocida', c: 1, v: [120, 4.4, 21.3, 1.9] },

  brocoli: { n: 'Brócoli', c: 2, v: [34, 2.8, 4, .4] },
  espinacas: { n: 'Espinacas', c: 2, v: [23, 2.9, 1.4, .4] },
  tomate: { n: 'Tomate', c: 2, v: [18, .9, 3.9, .2] },
  pimiento: { n: 'Pimiento', c: 2, v: [20, .9, 4.6, .2] },
  calabacin: { n: 'Calabacín', c: 2, v: [17, 1.2, 3.1, .3] },
  cebolla: { n: 'Cebolla', c: 2, v: [40, 1.1, 9.3, .1] },
  lechuga: { n: 'Lechuga', c: 2, v: [15, 1.4, 2.9, .2] },
  champinon: { n: 'Champiñones', c: 2, v: [22, 3.1, 3.3, .3] },

  platano: { n: 'Plátano', c: 3, v: [89, 1.1, 22.8, .3] },
  manzana: { n: 'Manzana', c: 3, v: [52, .3, 13.8, .2] },
  frutosrojos: { n: 'Frutos rojos', c: 3, v: [50, 1, 12, .3] },

  leche: { n: 'Leche semidesnatada', c: 4, v: [46, 3.3, 4.8, 1.6], liq: true },
  skyr: { n: 'Skyr natural', c: 4, v: [63, 11, 4, .2] },
  batido: { n: 'Queso fresco batido 0 %', c: 4, v: [46, 8, 3.5, .1] },

  aceite: { n: 'Aceite de oliva virgen extra', c: 5, v: [884, 0, 0, 100] },
  aguacate: { n: 'Aguacate', c: 5, v: [160, 2, 8.5, 14.7] },
  nueces: { n: 'Nueces', c: 5, v: [654, 15.2, 13.7, 65.2] },
  almendras: { n: 'Almendras', c: 5, v: [579, 21.2, 21.6, 49.9] },
  cacahuete: { n: 'Crema de cacahuete', c: 5, v: [588, 25, 20, 50] },
  miel: { n: 'Miel', c: 5, v: [304, .3, 82, 0] },
};

// Recetas: ingredientes en gramos para una ración base; se escalan a las calorías del usuario.
// Los condimentos (sal, especias, ajo) no cuentan.
export const MEALS = [
  { id: 'des', l: 'Desayuno', share: .25 },
  { id: 'com', l: 'Comida', share: .35 },
  { id: 'mer', l: 'Merienda', share: .1 },
  { id: 'cen', l: 'Cena', share: .3 },
];

export const RECIPES = [
  { n: 'Porridge de avena con plátano y nueces', m: ['des'], i: { avena: 50, leche: 250, platano: 100, nueces: 15 }, s: ['Calienta la leche con la avena 4–5 min removiendo.', 'Sirve con el plátano en rodajas y las nueces troceadas. Canela al gusto.'] },
  { n: 'Tostadas con huevos revueltos y tomate', m: ['des'], i: { pan: 70, huevo: 120, tomate: 80, aceite: 5 }, s: ['Tuesta el pan y úntalo con tomate rallado.', 'Bate los huevos y cuájalos a fuego suave con el aceite sin dejar de remover.'] },
  { n: 'Skyr con frutos rojos y avena', m: ['des', 'mer'], i: { skyr: 250, frutosrojos: 100, avena: 30, almendras: 10 }, s: ['Mezcla el skyr con la avena.', 'Añade los frutos rojos y las almendras picadas por encima.'] },
  { n: 'Tortitas de avena y plátano', m: ['des'], i: { avena: 50, clara: 150, platano: 100, frutosrojos: 60 }, s: ['Tritura la avena, las claras y medio plátano.', 'Haz tortitas en sartén antiadherente, 2 min por lado.', 'Sirve con el resto del plátano y los frutos rojos.'] },
  { n: 'Tostada de aguacate y pavo', m: ['des'], i: { pan: 70, aguacate: 50, pavo: 60, tomate: 50 }, s: ['Tuesta el pan y aplasta el aguacate encima.', 'Añade el pavo a la plancha y el tomate en rodajas.'] },

  { n: 'Pollo al curry con arroz', m: ['com'], i: { pollo: 150, arroz: 180, cebolla: 50, pimiento: 60, aceite: 10 }, s: ['Sofríe la cebolla y el pimiento en el aceite.', 'Añade el pollo en dados y una cucharadita de curry; dora 6–8 min.', 'Sirve con el arroz cocido.'] },
  { n: 'Lentejas estofadas con verduras', m: ['com'], i: { lentejas: 300, patata: 100, pimiento: 50, cebolla: 50, huevo: 60, aceite: 10 }, s: ['Sofríe cebolla y pimiento, añade la patata en dados y cubre de agua.', 'Cuando la patata esté tierna (15 min) añade las lentejas cocidas 5 min más.', 'Sirve con un huevo duro picado.'] },
  { n: 'Pasta integral con atún y tomate', m: ['com'], i: { pasta: 200, atun: 120, tomate: 150, aceite: 10 }, s: ['Haz una salsa rápida con el tomate triturado y el aceite, 10 min.', 'Añade el atún escurrido y mezcla con la pasta cocida.'] },
  { n: 'Ternera salteada con quinoa y brócoli', m: ['com', 'cen'], i: { ternera: 150, quinoa: 180, brocoli: 150, aceite: 10 }, s: ['Cuece el brócoli al vapor 5 min.', 'Saltea la ternera en tiras a fuego fuerte con el aceite.', 'Mezcla con la quinoa y el brócoli; un chorrito de soja si quieres.'] },
  { n: 'Garbanzos con espinacas y huevo', m: ['com'], i: { garbanzos: 250, espinacas: 150, huevo: 60, cebolla: 40, aceite: 10 }, s: ['Sofríe la cebolla con pimentón y comino.', 'Añade las espinacas hasta que reduzcan y luego los garbanzos.', 'Termina con un huevo escalfado o duro.'] },
  { n: 'Salmón al horno con boniato', m: ['com', 'cen'], i: { salmon: 150, boniato: 200, brocoli: 120, aceite: 5 }, s: ['Hornea el boniato en rodajas a 200 °C 20 min.', 'Añade el salmón y el brócoli a la bandeja y hornea 12 min más.'] },

  { n: 'Merluza a la plancha con patata y ensalada', m: ['cen', 'com'], i: { merluza: 200, patata: 200, lechuga: 80, tomate: 100, aceite: 10 }, s: ['Cuece o asa la patata.', 'Haz la merluza a la plancha 3 min por lado.', 'Acompaña con la ensalada aliñada con el aceite.'] },
  { n: 'Tortilla de espinacas y champiñones', m: ['cen'], i: { huevo: 120, clara: 100, espinacas: 100, champinon: 100, pan: 40, aceite: 5 }, s: ['Saltea los champiñones y las espinacas.', 'Añade los huevos y las claras batidos y cuaja a fuego medio.', 'Acompaña con el pan.'] },
  { n: 'Wok de tofu y verduras con arroz', m: ['cen', 'com'], i: { tofu: 150, arroz: 120, calabacin: 120, pimiento: 80, cebolla: 50, aceite: 10 }, s: ['Dora el tofu en dados con el aceite.', 'Añade las verduras en tiras y saltea a fuego fuerte 5 min.', 'Sirve con el arroz.'] },
  { n: 'Pavo con calabacín y quinoa', m: ['cen'], i: { pavo: 150, calabacin: 200, quinoa: 120, aceite: 10 }, s: ['Haz el pavo a la plancha.', 'Saltea el calabacín en dados y mézclalo con la quinoa.'] },
  { n: 'Ensalada de pollo con aguacate', m: ['cen', 'com'], i: { pollo: 130, lechuga: 100, tomate: 120, aguacate: 60, pan: 40, aceite: 5 }, s: ['Haz el pollo a la plancha y córtalo en tiras.', 'Monta la ensalada con lechuga, tomate y aguacate y aliña.'] },

  { n: 'Batido de plátano y crema de cacahuete', m: ['mer'], i: { leche: 300, platano: 100, cacahuete: 15 }, s: ['Tritura todo con unos cubitos de hielo.'] },
  { n: 'Queso batido con nueces y miel', m: ['mer', 'des'], i: { batido: 200, nueces: 15, miel: 10 }, s: ['Sirve el queso batido con las nueces y un hilo de miel.'] },
  { n: 'Manzana con almendras', m: ['mer'], i: { manzana: 180, almendras: 20 }, s: ['Lista para llevar.'] },
  { n: 'Tostada de atún y tomate', m: ['mer'], i: { pan: 50, atun: 60, tomate: 50 }, s: ['Tuesta el pan, añade tomate rallado y el atún escurrido.'] },
];

export function macros(ing) {
  const t = [0, 0, 0, 0];
  for (const [id, g] of Object.entries(ing)) FOODS[id].v.forEach((x, k) => t[k] += x * g / 100);
  return t;
}
