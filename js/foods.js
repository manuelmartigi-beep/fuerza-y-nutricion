// Base de alimentos: valores aproximados por 100 g (o 100 ml) de porción comestible.
// [kcal, proteínas, hidratos, grasas, fibra]. Fuente orientativa: tablas de composición habituales
// (BEDCA, USDA). Cocinados donde se indica. u = gramos por unidad.
export const CATS = ['Carnes y aves', 'Pescados y mariscos', 'Huevos, lácteos y bebidas', 'Legumbres y proteína vegetal', 'Cereales, pan y tubérculos', 'Verduras y hortalizas', 'Frutas', 'Frutos secos y semillas', 'Aceites y grasas', 'Platos, dulces y otros'];

const F = {};
// r: papeles en el menú. p = proteína principal, pb = proteína de desayuno o merienda, c = hidrato principal,
// cb = hidrato de desayuno, v = verdura, f = fruta, g = grasa, d = lácteo o yogur, x = no se usa al generar menús.
function add(c, rows) {
  for (const [id, n, kcal, p, h, g, fib, o = {}] of rows) F[id] = { n, c, v: [kcal, p, h, g, fib], ...o };
}

add(0, [
  ['pollo', 'Pechuga de pollo', 120, 22.5, 0, 2.6, 0, { r: 'p' }],
  ['muslo', 'Muslo de pollo sin piel', 150, 19, 0, 8, 0, { r: 'p' }],
  ['pavo', 'Pechuga de pavo', 107, 22, 0, 1.5, 0, { r: 'p' }],
  ['pavofiambre', 'Pavo en lonchas', 105, 19, 2, 2, 0, { r: 'pb' }],
  ['ternera', 'Ternera magra (filete)', 140, 21.5, 0, 6, 0, { r: 'p' }],
  ['picada', 'Carne picada de ternera', 176, 20, 0, 10, 0, { r: 'p' }],
  ['lomo', 'Lomo de cerdo', 143, 21.5, 0, 6, 0, { r: 'p' }],
  ['solomillo', 'Solomillo de cerdo', 120, 21, 0, 4, 0, { r: 'p' }],
  ['conejo', 'Conejo', 133, 21, 0, 5, 0, { r: 'p' }],
  ['cordero', 'Cordero (pierna)', 230, 18, 0, 17, 0, { r: 'p' }],
  ['hamburguesa', 'Hamburguesa de ternera', 250, 17, 1, 20, 0, { r: 'p', u: 120, un: 'ud.' }],
  ['higado', 'Hígado de ternera', 135, 20, 4, 4, 0, { r: 'p' }],
  ['jamon', 'Jamón serrano', 241, 31, 0, 13, 0, { r: 'pb' }],
  ['jamoncocido', 'Jamón cocido extra', 110, 19, 1, 3.5, 0, { r: 'pb' }],
]);
add(1, [
  ['salmon', 'Salmón', 208, 20, 0, 13, 0, { r: 'p' }],
  ['merluza', 'Merluza', 72, 15.9, 0, 1, 0, { r: 'p' }],
  ['bacalao', 'Bacalao fresco', 82, 18, 0, .7, 0, { r: 'p' }],
  ['dorada', 'Dorada', 100, 19, 0, 2.5, 0, { r: 'p' }],
  ['lubina', 'Lubina', 97, 18, 0, 2.5, 0, { r: 'p' }],
  ['atunfresco', 'Atún o bonito fresco', 140, 23, 0, 5, 0, { r: 'p' }],
  ['atun', 'Atún en lata al natural', 116, 26, 0, 1, 0, { r: 'p pb' }],
  ['atunaceite', 'Atún en aceite (escurrido)', 198, 29, 0, 9, 0, { r: 'p' }],
  ['sardina', 'Sardinas frescas', 150, 21, 0, 7, 0, { r: 'p' }],
  ['caballa', 'Caballa', 205, 19, 0, 14, 0, { r: 'p' }],
  ['gambas', 'Gambas o langostinos', 85, 18, 1, 1, 0, { r: 'p' }],
  ['mejillones', 'Mejillones', 86, 12, 4, 2.2, 0, { r: 'p' }],
  ['calamar', 'Calamar', 92, 15.6, 3, 1.4, 0, { r: 'p' }],
  ['pulpo', 'Pulpo', 82, 15, 2, 1, 0, { r: 'p' }],
  ['salmonahum', 'Salmón ahumado', 117, 18, 0, 4.3, 0, { r: 'pb' }],
]);
add(2, [
  ['huevo', 'Huevo', 143, 12.6, .7, 9.5, 0, { r: 'p pb', u: 60, un: 'ud.' }],
  ['clara', 'Claras de huevo', 52, 10.9, .7, .2, 0, { r: 'pb' }],
  ['leche', 'Leche semidesnatada', 46, 3.3, 4.8, 1.6, 0, { r: 'd', liq: 1 }],
  ['lecheentera', 'Leche entera', 65, 3.2, 4.7, 3.6, 0, { r: 'd', liq: 1 }],
  ['lechedesn', 'Leche desnatada', 35, 3.4, 5, .1, 0, { r: 'd', liq: 1 }],
  ['bebavena', 'Bebida de avena', 45, 1, 7, 1.5, .8, { r: 'd', liq: 1 }],
  ['bebsoja', 'Bebida de soja', 40, 3.3, 2.5, 1.8, .6, { r: 'd', liq: 1 }],
  ['yogur', 'Yogur natural', 61, 3.5, 4.7, 3.3, 0, { r: 'd', u: 125, un: 'ud.' }],
  ['yogurdesn', 'Yogur desnatado', 45, 4.3, 6, .2, 0, { r: 'd', u: 125, un: 'ud.' }],
  ['griego', 'Yogur griego', 115, 6, 4, 9, 0, { r: 'd', u: 125, un: 'ud.' }],
  ['skyr', 'Skyr natural', 63, 11, 4, .2, 0, { r: 'd pb' }],
  ['kefir', 'Kéfir', 52, 3.4, 4.5, 2.3, 0, { r: 'd', liq: 1 }],
  ['batido', 'Queso fresco batido 0 %', 46, 8, 3.5, .1, 0, { r: 'd pb' }],
  ['quesofresco', 'Queso fresco tipo Burgos', 175, 12.4, 3, 12.8, 0, { r: 'pb' }],
  ['requeson', 'Requesón o queso cottage', 98, 11, 3.4, 4.3, 0, { r: 'pb d' }],
  ['mozzarella', 'Mozzarella fresca', 240, 18, 2, 18, 0, { r: 'pb' }],
  ['quesosemi', 'Queso semicurado', 357, 25, 0, 28, 0, { r: 'x' }],
  ['quesocurado', 'Queso curado', 400, 26, 0, 33, 0, { r: 'x' }],
  ['whey', 'Proteína en polvo (whey)', 380, 78, 7, 5, 0, { r: 'x', u: 30, un: 'cacitos' }],
]);
add(3, [
  ['lentejas', 'Lentejas cocidas', 116, 9, 20, .4, 7.9, { r: 'p leg' }],
  ['garbanzos', 'Garbanzos cocidos', 164, 8.9, 27.4, 2.6, 7.6, { r: 'p leg' }],
  ['alubias', 'Alubias cocidas', 139, 9.7, 25, .5, 6.3, { r: 'p leg' }],
  ['edamame', 'Edamame', 121, 12, 9, 5, 5, { r: 'p' }],
  ['tofu', 'Tofu firme', 144, 15.7, 2.8, 8.7, 2.3, { r: 'p' }],
  ['tempeh', 'Tempeh', 192, 20, 7.6, 10.8, 6, { r: 'p' }],
  ['seitan', 'Seitán', 145, 25, 6, 2, 1, { r: 'p' }],
  ['hummus', 'Hummus', 166, 8, 14, 9.6, 6, { r: 'x' }],
]);
add(4, [
  ['avena', 'Copos de avena', 372, 13.5, 58.7, 7, 10, { r: 'cb' }],
  ['pan', 'Pan integral', 247, 13, 41, 3.4, 7, { r: 'cb c' }],
  ['panblanco', 'Pan blanco (barra)', 270, 9, 53, 1.5, 3, { r: 'cb c' }],
  ['pancenteno', 'Pan de centeno', 259, 8.5, 48, 3.3, 6, { r: 'cb' }],
  ['biscotes', 'Pan tostado (biscotes)', 400, 12, 72, 6, 4, { r: 'cb' }],
  ['tortitas', 'Tortitas de arroz', 387, 8, 80, 3, 3, { r: 'cb' }],
  ['palomitas', 'Palomitas de maíz sin aceite', 387, 12.9, 62, 4.5, 14.5, { r: 'x' }],
  ['copos', 'Copos de maíz', 375, 7, 84, 1, 3, { r: 'cb' }],
  ['muesli', 'Muesli sin azúcar', 360, 10, 62, 6, 8, { r: 'cb' }],
  ['arroz', 'Arroz cocido', 130, 2.7, 28, .3, .4, { r: 'c' }],
  ['arrozint', 'Arroz integral cocido', 123, 2.7, 25.6, 1, 1.6, { r: 'c' }],
  ['pastacoc', 'Pasta cocida', 157, 5.8, 30.9, .9, 1.8, { r: 'c' }],
  ['pasta', 'Pasta integral cocida', 124, 5.3, 25, 1.1, 3.9, { r: 'c' }],
  ['cuscus', 'Cuscús cocido', 112, 3.8, 23, .2, 1.4, { r: 'c' }],
  ['quinoa', 'Quinoa cocida', 120, 4.4, 21.3, 1.9, 2.8, { r: 'c' }],
  ['patata', 'Patata', 77, 2, 17, .1, 2.2, { r: 'c' }],
  ['boniato', 'Boniato', 86, 1.6, 20.1, .1, 3, { r: 'c' }],
  ['maiz', 'Maíz dulce', 86, 3.3, 19, 1.4, 2, { r: 'c' }],
  ['wrap', 'Tortilla de trigo (wrap)', 310, 8, 52, 7, 3, { r: 'c', u: 40, un: 'ud.' }],
]);
add(5, [
  ['brocoli', 'Brócoli', 34, 2.8, 4, .4, 2.6], ['coliflor', 'Coliflor', 25, 1.9, 3, .3, 2],
  ['espinacas', 'Espinacas', 23, 2.9, 1.4, .4, 2.2], ['acelgas', 'Acelgas', 19, 1.8, 2.1, .2, 1.6],
  ['judias', 'Judías verdes', 31, 1.8, 4.5, .1, 3], ['calabacin', 'Calabacín', 17, 1.2, 3.1, .3, 1],
  ['berenjena', 'Berenjena', 25, 1, 3.6, .2, 3], ['pimiento', 'Pimiento', 20, .9, 4.6, .2, 1.7],
  ['tomate', 'Tomate', 18, .9, 3.9, .2, 1.2], ['cebolla', 'Cebolla', 40, 1.1, 9.3, .1, 1.7],
  ['zanahoria', 'Zanahoria', 41, .9, 9.6, .2, 2.8], ['lechuga', 'Lechuga', 15, 1.4, 2.9, .2, 1.3],
  ['rucula', 'Rúcula', 25, 2.6, 3.7, .7, 1.6], ['pepino', 'Pepino', 15, .7, 3.6, .1, .5],
  ['champinon', 'Champiñones', 22, 3.1, 3.3, .3, 1], ['esparragos', 'Espárragos verdes', 20, 2.2, 3.9, .1, 2.1],
  ['alcachofa', 'Alcachofa', 47, 3.3, 5, .2, 5.4], ['calabaza', 'Calabaza', 26, 1, 6.5, .1, .5],
  ['guisantes', 'Guisantes', 81, 5.4, 14.5, .4, 5.7], ['puerro', 'Puerro', 31, 1.5, 6, .3, 2],
  ['col', 'Col o repollo', 25, 1.3, 5.8, .1, 2.5], ['remolacha', 'Remolacha', 43, 1.6, 9.6, .2, 2.8],
].map(r => [...r, { r: 'v' }]));
add(6, [
  ['platano', 'Plátano', 89, 1.1, 22.8, .3, 2.6, { u: 120 }], ['manzana', 'Manzana', 52, .3, 13.8, .2, 2.4, { u: 180 }],
  ['pera', 'Pera', 57, .4, 15, .1, 3.1, { u: 170 }], ['naranja', 'Naranja', 47, .9, 11.8, .1, 2.4, { u: 200 }],
  ['mandarina', 'Mandarina', 53, .8, 13, .3, 1.8, { u: 80 }], ['fresas', 'Fresas', 32, .7, 7.7, .3, 2],
  ['frutosrojos', 'Frutos rojos (arándanos, frambuesas)', 50, 1, 12, .3, 4], ['kiwi', 'Kiwi', 61, 1.1, 14.7, .5, 3, { u: 75 }],
  ['uva', 'Uvas', 69, .7, 18, .2, .9], ['pina', 'Piña', 50, .5, 13, .1, 1.4],
  ['melon', 'Melón', 34, .8, 8, .2, .9], ['sandia', 'Sandía', 30, .6, 7.6, .2, .4],
  ['melocoton', 'Melocotón', 39, .9, 9.5, .3, 1.5, { u: 150 }], ['mango', 'Mango', 60, .8, 15, .4, 1.6],
  ['datiles', 'Dátiles', 282, 2.5, 75, .4, 8, { u: 8 }],
].map(r => { const o = r[7] || {}; return [...r.slice(0, 7), { r: 'f', ...o, ...(o.u ? { un: 'ud.' } : {}) }]; }));
add(7, [
  ['nueces', 'Nueces', 654, 15.2, 13.7, 65.2, 6.7], ['almendras', 'Almendras', 579, 21.2, 21.6, 49.9, 12.5],
  ['avellanas', 'Avellanas', 628, 15, 17, 61, 10], ['anacardos', 'Anacardos', 553, 18, 30, 44, 3.3],
  ['pistachos', 'Pistachos', 560, 20, 28, 45, 10], ['cacahuetes', 'Cacahuetes', 567, 26, 16, 49, 8.5],
  ['cacahuete', 'Crema de cacahuete', 588, 25, 20, 50, 6], ['chia', 'Semillas de chía', 486, 17, 42, 31, 34],
  ['lino', 'Semillas de lino', 534, 18, 29, 42, 27], ['pipas', 'Pipas de calabaza', 559, 30, 11, 49, 6],
].map(r => [...r, { r: 'g n' }]));
add(8, [
  ['aceite', 'Aceite de oliva virgen extra', 884, 0, 0, 100, 0, { r: 'g', liq: 0 }],
  ['aguacate', 'Aguacate', 160, 2, 8.5, 14.7, 6.7, { r: 'g' }],
  ['mantequilla', 'Mantequilla', 717, .9, .1, 81, 0, { r: 'x' }],
  ['aceitunas', 'Aceitunas', 145, 1, 3.8, 15, 3.3, { r: 'x' }],
]);
add(9, [
  ['tortilla', 'Tortilla de patatas', 190, 6, 14, 12, 1.2, { r: 'x' }],
  ['paella', 'Paella mixta', 160, 8, 20, 5, 1, { r: 'x' }],
  ['pizza', 'Pizza margarita', 266, 11, 33, 10, 2.3, { r: 'x' }],
  ['croquetas', 'Croquetas', 230, 6, 22, 13, 1, { r: 'x', u: 30, un: 'ud.' }],
  ['lentejaschorizo', 'Lentejas guisadas con chorizo', 140, 8, 14, 6, 4, { r: 'x' }],
  ['galletas', 'Galletas tipo María', 440, 7, 74, 12, 2.5, { r: 'x', u: 6, un: 'ud.' }],
  ['croissant', 'Cruasán', 406, 8, 45, 21, 2.6, { r: 'x', u: 60, un: 'ud.' }],
  ['chocolate', 'Chocolate negro 85 %', 600, 10, 20, 50, 12, { r: 'x' }],
  ['miel', 'Miel', 304, .3, 82, 0, 0, { r: 'x' }],
  ['mermelada', 'Mermelada', 250, .4, 60, .1, 1, { r: 'x' }],
  ['azucar', 'Azúcar', 400, 0, 100, 0, 0, { r: 'x' }],
  ['tomatefrito', 'Tomate frito', 74, 1.5, 10, 3, 1.5, { r: 'x' }],
  ['mayonesa', 'Mayonesa', 680, 1, 1, 75, 0, { r: 'x' }],
  ['cerveza', 'Cerveza', 43, .5, 3.6, 0, 0, { r: 'x', liq: 1 }],
  ['vino', 'Vino tinto', 85, 0, 2.6, 0, 0, { r: 'x', liq: 1 }],
  ['refresco', 'Refresco azucarado', 42, 0, 10.6, 0, 0, { r: 'x', liq: 1 }],
]);

export const FOODS = F;
export const has = (id, role) => (F[id].r || '').split(' ').includes(role);

// Despensa básica: se usa aunque no la marques (salvo que digas que no te gusta).
export const PANTRY = ['aceite', 'cebolla', 'tomate'];

const M = { des: 'Desayuno', alm: 'Media mañana', com: 'Comida', mer: 'Merienda', cen: 'Cena' };
const SPLITS = {
  3: { des: .3, com: .4, cen: .3 },
  4: { des: .25, com: .35, mer: .1, cen: .3 },
  5: { des: .2, alm: .1, com: .3, mer: .1, cen: .3 },
};
// Comidas según cuántas hagas al día (3, 4 o 5) y su parte de las calorías.
export const mealsFor = n => Object.entries(SPLITS[n] || SPLITS[4]).map(([id, share]) => ({ id, l: M[id], share }));
export const MEALS = mealsFor(4);

// Recetas con pasos. Se usan cuando todos sus ingredientes te gustan (o son de despensa).
export const RECIPES = [
  { n: 'Porridge de avena con plátano y nueces', m: ['des'], i: { avena: 50, leche: 250, platano: 100, nueces: 15 }, s: ['Calienta la leche con la avena 4–5 min removiendo.', 'Sirve con el plátano en rodajas y las nueces troceadas. Canela al gusto.'] },
  { n: 'Tostadas con huevos revueltos y tomate', m: ['des'], i: { pan: 70, huevo: 120, tomate: 80, aceite: 5 }, s: ['Tuesta el pan y úntalo con tomate rallado.', 'Bate los huevos y cuájalos a fuego suave con el aceite sin dejar de remover.'] },
  { n: 'Skyr con frutos rojos y avena', m: ['des', 'mer'], i: { skyr: 250, frutosrojos: 100, avena: 30, almendras: 10 }, s: ['Mezcla el skyr con la avena.', 'Añade los frutos rojos y las almendras picadas por encima.'] },
  { n: 'Tortitas de avena y plátano', m: ['des'], i: { avena: 50, clara: 150, platano: 100, frutosrojos: 60 }, s: ['Tritura la avena, las claras y medio plátano.', 'Haz tortitas en sartén antiadherente, 2 min por lado.', 'Sirve con el resto del plátano y los frutos rojos.'] },
  { n: 'Tostada de aguacate y pavo', m: ['des'], i: { pan: 70, aguacate: 50, pavofiambre: 60, tomate: 50 }, s: ['Tuesta el pan y aplasta el aguacate encima.', 'Añade el pavo y el tomate en rodajas.'] },
  { n: 'Pollo al curry con arroz', m: ['com'], i: { pollo: 150, arroz: 180, cebolla: 50, pimiento: 60, aceite: 10 }, s: ['Sofríe la cebolla y el pimiento en el aceite.', 'Añade el pollo en dados y una cucharadita de curry; dora 6–8 min.', 'Sirve con el arroz cocido.'] },
  { n: 'Lentejas estofadas con verduras', m: ['com'], i: { lentejas: 300, patata: 100, pimiento: 50, cebolla: 50, zanahoria: 60, aceite: 10 }, s: ['Sofríe cebolla, pimiento y zanahoria; añade la patata en dados y cubre de agua.', 'Cuando la patata esté tierna (15 min) añade las lentejas cocidas 5 min más.'] },
  { n: 'Pasta integral con atún y tomate', m: ['com'], i: { pasta: 200, atun: 120, tomate: 150, aceite: 10 }, s: ['Haz una salsa rápida con el tomate triturado y el aceite, 10 min.', 'Añade el atún escurrido y mezcla con la pasta cocida.'] },
  { n: 'Ternera salteada con quinoa y brócoli', m: ['com', 'cen'], i: { ternera: 150, quinoa: 180, brocoli: 150, aceite: 10 }, s: ['Cuece el brócoli al vapor 5 min.', 'Saltea la ternera en tiras a fuego fuerte con el aceite.', 'Mezcla con la quinoa y el brócoli.'] },
  { n: 'Garbanzos con espinacas y huevo', m: ['com'], i: { garbanzos: 250, espinacas: 150, huevo: 60, cebolla: 40, aceite: 10 }, s: ['Sofríe la cebolla con pimentón y comino.', 'Añade las espinacas hasta que reduzcan y luego los garbanzos.', 'Termina con un huevo escalfado o duro.'] },
  { n: 'Salmón al horno con boniato', m: ['com', 'cen'], i: { salmon: 150, boniato: 200, brocoli: 120, aceite: 5 }, s: ['Hornea el boniato en rodajas a 200 °C 20 min.', 'Añade el salmón y el brócoli a la bandeja y hornea 12 min más.'] },
  { n: 'Merluza a la plancha con patata y ensalada', m: ['cen', 'com'], i: { merluza: 200, patata: 200, lechuga: 80, tomate: 100, aceite: 10 }, s: ['Cuece o asa la patata.', 'Haz la merluza a la plancha 3 min por lado.', 'Acompaña con la ensalada aliñada.'] },
  { n: 'Tortilla de espinacas y champiñones', m: ['cen'], i: { huevo: 120, clara: 100, espinacas: 100, champinon: 100, pan: 40, aceite: 5 }, s: ['Saltea los champiñones y las espinacas.', 'Añade los huevos y las claras batidos y cuaja a fuego medio.', 'Acompaña con el pan.'] },
  { n: 'Wok de tofu y verduras con arroz', m: ['cen', 'com'], i: { tofu: 150, arroz: 120, calabacin: 120, pimiento: 80, cebolla: 50, aceite: 10 }, s: ['Dora el tofu en dados con el aceite.', 'Añade las verduras en tiras y saltea a fuego fuerte 5 min.', 'Sirve con el arroz.'] },
  { n: 'Ensalada de pollo con aguacate', m: ['cen', 'com'], i: { pollo: 130, lechuga: 100, tomate: 120, aguacate: 60, pan: 40, aceite: 5 }, s: ['Haz el pollo a la plancha y córtalo en tiras.', 'Monta la ensalada con lechuga, tomate y aguacate y aliña.'] },
  { n: 'Batido de plátano y crema de cacahuete', m: ['mer'], i: { leche: 300, platano: 100, cacahuete: 15 }, s: ['Tritura todo con unos cubitos de hielo.'] },
  { n: 'Queso batido con nueces y fresas', m: ['mer', 'des'], i: { batido: 200, nueces: 15, fresas: 100 }, s: ['Sirve el queso batido con las fresas troceadas y las nueces.'] },
  { n: 'Manzana con almendras', m: ['mer'], i: { manzana: 180, almendras: 20 }, s: ['Lista para llevar.'] },
];

export function macros(ing) {
  const t = [0, 0, 0, 0, 0];
  for (const [id, g] of Object.entries(ing)) if (F[id]) F[id].v.forEach((x, k) => t[k] += x * g / 100);
  return t;
}

export function qty(id, g) {
  const f = F[id];
  if (f.u && f.un) { const n = g / f.u; const un = n === 1 ? f.un.replace(/es$/, '').replace(/s$/, '') : f.un; return `${Number.isInteger(n) ? n : n.toLocaleString('es-ES', { maximumFractionDigits: 1 })} ${un} (${Math.round(g)} g)`; }
  const unit = f.liq ? 'ml' : 'g';
  return g >= 1000 ? (g / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + (f.liq ? ' l' : ' kg') : Math.round(g) + ' ' + unit;
}

// Búsqueda sin tildes
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function search(q, limit = 40) {
  const t = norm(q.trim());
  const all = Object.entries(F);
  if (!t) return all.slice(0, limit);
  return all.filter(([, f]) => norm(f.n).includes(t)).sort((a, b) => norm(a[1].n).indexOf(t) - norm(b[1].n).indexOf(t)).slice(0, limit);
}
