# Brumelle

Sitio estático (HTML, CSS y JavaScript, sin compilación) para GitHub Pages. El contenido de aprendizaje está en francés.

## Verlo en local

Los datos se cargan con `fetch`, así que hace falta un servidor (abrir `index.html` con doble clic no funciona):

    python -m http.server 8000

Después, abrir http://localhost:8000

## Dónde está cada cosa

- `data/modules.json`: los diez módulos. `"pret": true` activa un módulo y carga `data/<id>.json`.
- `data/m0.json` a `data/m9.json`: sesiones, tarjetas y examen de cada módulo (sesiones numeradas, sin días fijos). `docs/` explica el formato y el plan; `node outils/verifier.mjs` comprueba los archivos. En las preguntas, la primera opción es la correcta; el sitio las mezcla.
- `js/activites.js` y `js/simulateurs.js`: tipos de actividad y simuladores (teléfono, chat, ERP, planning, segmentos, presupuesto). `js/tutrice.js`: prompts y lectura de respuestas de la IA.
- `js/atelier/` y `css/atelier/`: programas simulados (Excel, Outlook, Teams, SAP, HubSpot, Brevo, Trello, Power BI, Google Ads, Meta Ads, Google Analytics), tutoriales con cursor guiado y misiones. Contrato en `docs/guide-outils.md`. Son simulaciones para aprender, sin relación con sus editores.
- `js/fiches.js` y la clave `fiches` de cada módulo: fichas recapitulativas a mano, un bloque por sesión. Formato en `docs/guide-fiches.md`. Si una sesión cambia, `node outils/verifier.mjs` avisa de que hay que releer su bloque.
- `js/notes.js` : bloc-notes flottant, une note par séance (`S.notes`), synchronisé comme le reste.
- `js/visite.js` : visite guidée de la première ouverture (à revoir depuis « Réglages »). Si une page ou un onglet change, adapter ses étapes.
- `js/store.js`: progreso en `localStorage` y repasos espaciados (FSRS-5).

- `js/sync.js` y `apps-script/Code.gs`: guardado en Google Sheets. La URL `/exec` se escribe al abrir el sitio por primera vez; nunca va en el código.

Para instalar el guardado: pegar `Code.gs` en el Apps Script de una hoja de Google y publicarlo como aplicación web, ejecutada como «Yo» y accesible para «Cualquier usuario».

El sitio es público: no escribir datos personales en estos archivos.

- `js/dessins.js`: ilustraciones SVG (color plano, borde desplazado, grano y trazos).

Tipografías: Figtree, Caveat Brush y Patrick Hand (SIL Open Font License).
