# Brumelle

Sitio estático (HTML, CSS y JavaScript, sin compilación) para GitHub Pages. El contenido de aprendizaje está en francés.

## Verlo en local

Los datos se cargan con `fetch`, así que hace falta un servidor (abrir `index.html` con doble clic no funciona):

    python -m http.server 8000

Después, abrir http://localhost:8000

## Dónde está cada cosa

- `data/modules.json`: los diez módulos. `"pret": true` activa un módulo y carga `data/<id>.json`.
- `data/m0.json`: sesiones, tarjetas y examen del módulo 0. En las preguntas, la primera opción es la correcta; el sitio las mezcla.
- `js/activites.js`: tipos de actividad. `js/tutrice.js`: prompts y lectura de respuestas de la IA.
- `js/store.js`: progreso en `localStorage` y repasos espaciados (FSRS-5).

- `js/sync.js` y `apps-script/Code.gs`: guardado en Google Sheets. La URL `/exec` se escribe al abrir el sitio por primera vez; nunca va en el código.

Para instalar el guardado: pegar `Code.gs` en el Apps Script de una hoja de Google y publicarlo como aplicación web, ejecutada como «Yo» y accesible para «Cualquier usuario».

El sitio es público: no escribir datos personales en estos archivos.

- `js/dessins.js`: ilustraciones SVG (color plano, borde desplazado, grano y trazos).

Tipografías: Figtree y Caveat Brush (SIL Open Font License).
