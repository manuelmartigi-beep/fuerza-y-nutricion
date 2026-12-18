# Fuerza y Nutrición

App web instalable (PWA), en español, para entrenar en casa con mancuernas, kettlebells y peso corporal, con seguimiento corporal y nutrición semanal. Sin backend: los datos se quedan en el dispositivo.

## Estado

Fase 0 · demo de ejercicios animados (pendiente de aprobación):

- Figura articulada en 3D muy ligera, dibujada en SVG, que se puede girar (frontal, ¾, lateral, espalda o arrastrando).
- Músculos principales en rojo y secundarios en naranja, que se iluminan en la fase de esfuerzo.
- Pausa, velocidad (0,25×, 0,5×, 1×), fase del movimiento y respiración, contador de repeticiones.
- Diez ejercicios: sentadilla goblet, swing, press de hombro, flexiones, plancha, zancada atrás, remo inclinado, peso muerto rumano, curl de bíceps y elevaciones laterales, con filtros por material y músculo.
- Rutina: creador de rutina semanal con análisis automático (patrones básicos, empuje/tirón, volumen por músculo, frecuencia, descanso, duración, orden y nivel) y propuestas de arreglo (`js/analisis.js`).

Ejemplos de las otras secciones (datos de ejemplo en local):

- Mi progreso: perfil, peso con gráfica y tendencia, IMC, % de grasa estimado (fórmula de perímetros), calorías y macros objetivo (Mifflin-St Jeor), perímetros.
- Nutrición: gustos por alimento, menú semanal generado con calorías y macros por alimento, recetas, días de entreno con más hidratos y lista de la compra.

## Cómo probarla

Cualquier servidor estático sirve:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Estructura

- `js/figure.js`: esqueleto, cinemática, catálogo de músculos y dibujo SVG.
- `js/exercises.js`: biblioteca de ejercicios (fotogramas clave, fases, músculos, técnica).
- `js/app.js`: interfaz.
- `sw.js`, `manifest.webmanifest`: instalación y uso sin conexión.

### Añadir un ejercicio

Cada ejercicio es un objeto en `js/exercises.js` con fotogramas clave (`keys`), cada uno con los ángulos de tronco, muslo, pierna, brazo y antebrazo en grados. La figura apoya los pies en el suelo de forma automática.

## Próximas fases

1. Biblioteca completa (80+ ejercicios) con filtros por material y músculo.
2. Rutinas semanales, registro de series y progresión automática.
3. Seguimiento corporal: peso, IMC, perímetros y gráficas.
4. Nutrición: menús semanales según gustos, calorías y macros, recetas y lista de la compra.
