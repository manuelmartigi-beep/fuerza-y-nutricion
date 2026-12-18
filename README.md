# Fuerza y Nutrición

App web instalable (PWA), en español, para entrenar en casa con mancuernas, kettlebells y peso corporal, con seguimiento corporal y nutrición semanal. Sin backend: los datos se quedan en el dispositivo.

## Estado

Demo funcional (pendiente de aprobación para la versión completa), con la misma interfaz que Taller de Guitarra: columna única, tarjetas y barra inferior.

- **Ejercicios:** 18 ejercicios, incluidos press de banca, press inclinado y aperturas con banco inclinable (marca tus favoritos con ★), con registro de peso y repeticiones por serie y recomendación de progresión (subir peso, subir repeticiones, repetir o descargar; `js/registro.js`) con una figura articulada en SVG que se puede girar; músculos principales en rojo y secundarios en naranja durante el esfuerzo. Filtros por material y músculo.
- **Rutina:** rutina semanal con análisis automático (patrones básicos, empuje/tirón, volumen por músculo, frecuencia, descanso, duración, orden y nivel) y propuestas de arreglo (`js/analisis.js`). Tiempo disponible por día con ajuste automático de series y «Optimizar rutina» (ajusta volumen, empuje/tirón y tiempo de la rutina actual) y «Crear rutina automática» según días, tiempo, material, nivel y favoritos (`js/plan.js`).
- **Diario:** apunta lo que comes en cada comida; la app calcula calorías, macros, fibra y fruta y verdura y valora el día y la semana frente a tu objetivo (`js/nutri.js`).
- **Menú:** 141 alimentos con buscador; marcas los que te gustan y el menú semanal se monta solo con ellos, con cantidades ajustadas a tus calorías y proteína, totales de cada día frente al objetivo, cazo de proteína los días cortos, botón «Me lo he comido» por comida (desmarcando lo que no) que lo pasa al diario, importación del menú de un especialista en PDF o texto (`js/importar.js`, con pdf.js incluido en `vendor/pdfjs`, licencia Apache 2.0) con nota de cada día y de la semana según tu objetivo, recetas y lista de la compra.
- **Progreso:** perfil (objetivo: perder grasa, perder grasa y ganar músculo a la vez, mantener o ganar; días exactos de entreno; actividad; nivel; material; 3, 4 o 5 comidas al día), peso con tendencia, IMC, % de grasa estimado, perímetros y calorías objetivo (Mifflin-St Jeor).

## Cómo probarla

Cualquier servidor estático sirve:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Estructura

- `js/figure.js`: esqueleto, cinemática, catálogo de músculos y dibujo SVG.
- `js/exercises.js`: biblioteca de ejercicios (fotogramas clave, fases, músculos, técnica).
- `js/app.js`: interfaz de ejercicios, navegación y ayuda.
- `js/rutina.js`, `js/analisis.js`, `js/plan.js`: rutina, su análisis y la rutina automática ajustada al tiempo.
- `js/foods.js`, `js/nutri.js`, `js/nutricion.js`, `js/diario.js`: alimentos, cálculos, menú y diario.
- `js/progreso.js`, `js/store.js`: perfil, medidas y datos guardados en el dispositivo.
- `sw.js`, `manifest.webmanifest`: instalación y uso sin conexión.

### Añadir un ejercicio

Cada ejercicio es un objeto en `js/exercises.js` con fotogramas clave (`keys`), cada uno con los ángulos de tronco, muslo, pierna, brazo y antebrazo en grados. La figura apoya los pies en el suelo de forma automática.

## Publicar gratis en GitHub Pages

En el repositorio: **Settings → Pages**, *Deploy from a branch*, rama **main**, carpeta **/ (root)**. En 1–2 minutos estará en `https://manuelmartigi-beep.github.io/fuerza-y-nutricion/`.

## Próximas fases

1. Biblioteca completa (80+ ejercicios) con filtros por material y músculo.
2. Rutinas semanales, registro de series y progresión automática.
3. Seguimiento corporal: peso, IMC, perímetros y gráficas.
4. Nutrición: menús semanales según gustos, calorías y macros, recetas y lista de la compra.

### Ajustar días del menú
En Menú, cada día que se sale del objetivo (calorías ±6 %, proteína corta, grasa >35 %, menos de 400 g de fruta y verdura) muestra una propuesta: qué cantidades cambiar y qué añadir, con los totales resultantes. «Aplicar» lo guarda para ese día, «Ajustar los N días» lo hace en toda la semana y «Deshacer ajuste» lo revierte. Funciona con el menú de la app y con el importado (js/ajuste.js).

### Copia de seguridad y versión
En Progreso, «Descargar copia» guarda todos tus datos en un archivo .json y «Cargar copia» los recupera (también en otro dispositivo). Si el navegador no deja descargar, «Copiar mis datos» da un código `FYN1:…` para pegar en «Restaurar datos». Abajo del todo aparece la versión, por ejemplo «Fuerza y Nutrición V 1.00.00» (`APP_VER` en js/store.js; súbela junto con `CACHE` de sw.js).
