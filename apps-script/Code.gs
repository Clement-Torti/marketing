/**
 * Cahier Brumelle: guarda el progreso en esta hoja de cálculo.
 * 1. Ejecuta configurar() una vez. La clave aparece en el registro de ejecución.
 * 2. Implementa el script como aplicación web.
 */
const HOJA_ESTADO = 'Estado';
const HOJA_COPIAS = 'Copias';
const HOJA_RESUMEN = 'Resumen';
const TROZO = 40000;        // una celda admite 50 000 caracteres
const MAXIMO = 2000000;     // tamaño máximo del progreso
const DIAS_COPIA = 14;

function configurar() {
  [HOJA_ESTADO, HOJA_COPIAS, HOJA_RESUMEN].forEach(hoja_);
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('CLAVE')) p.setProperty('CLAVE', Utilities.getUuid());
  console.log('Clave: ' + p.getProperty('CLAVE'));
}

function doGet() {
  return json_({ ok: true, servicio: 'Cahier Brumelle' });
}

/**
 * Cuerpo esperado, en JSON:
 *   { clave, accion: 'cargar' }
 *   { clave, accion: 'guardar', version, estado }
 * "version" es la última que recibió el navegador (0 si nunca sincronizó).
 */
function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'formato' });
  }

  const p = PropertiesService.getScriptProperties();
  const clave = p.getProperty('CLAVE');
  if (!d || !clave || d.clave !== clave) return json_({ ok: false, error: 'clave' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: 'ocupado' });

  try {
    const version = Number(p.getProperty('VERSION') || 0);

    if (d.accion === 'cargar') {
      return json_({ ok: true, version: version, estado: leer_() });
    }

    if (d.accion === 'guardar') {
      const s = d.estado;
      if (!s || typeof s !== 'object' || s.v !== 1) return json_({ ok: false, error: 'formato' });

      // Otro dispositivo guardó antes: no se sobrescribe nada.
      if (Number(d.version) !== version) {
        return json_({ ok: false, error: 'conflicto', version: version, estado: leer_() });
      }

      const texto = ascii_(JSON.stringify(s));
      if (texto.length > MAXIMO) return json_({ ok: false, error: 'tamano' });

      copiaDiaria_(p);
      escribir_(texto);
      SpreadsheetApp.flush();
      p.setProperty('VERSION', String(version + 1));

      // Un fallo en el resumen no debe invalidar el guardado.
      try { resumen_(s); } catch (err) { console.error(err); }
      return json_({ ok: true, version: version + 1 });
    }

    return json_({ ok: false, error: 'accion' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'interno' });
  } finally {
    lock.releaseLock();
  }
}

// ---------- Estado ----------
function leer_() {
  const h = hoja_(HOJA_ESTADO);
  const n = h.getLastRow();
  if (!n) return null;
  const texto = h.getRange(1, 1, n, 1).getValues().map(f => String(f[0]).slice(1)).join('');
  return texto ? JSON.parse(texto) : null;
}

function escribir_(texto) {
  const filas = [];
  // El prefijo «|» evita que Sheets interprete un trozo como fórmula o número.
  for (let i = 0; i < texto.length; i += TROZO) filas.push(['|' + texto.slice(i, i + TROZO)]);
  const h = hoja_(HOJA_ESTADO);
  const antes = h.getLastRow();
  ponerFilas_(h, 1, filas);
  if (antes > filas.length) h.getRange(filas.length + 1, 1, antes - filas.length, 1).clearContent();
}

// Antes del primer guardado del día, archiva el estado anterior.
function copiaDiaria_(p) {
  const hoy = fecha_(new Date());
  if (p.getProperty('ULTIMA_COPIA') === hoy) return;

  const origen = hoja_(HOJA_ESTADO);
  const n = origen.getLastRow();
  if (n) {
    const h = hoja_(HOJA_COPIAS);
    const viejas = h.getLastRow() ? h.getRange(1, 1, h.getLastRow(), 3).getValues() : [];
    const nuevas = origen.getRange(1, 1, n, 1).getValues().map((f, i) => [hoy, String(i + 1), f[0]]);
    const dias = [...new Set(viejas.map(f => String(f[0])))].filter(x => x !== hoy).slice(-(DIAS_COPIA - 1));
    const filas = viejas.filter(f => dias.includes(String(f[0]))).concat(nuevas);
    ponerFilas_(h, 1, filas);
    if (viejas.length > filas.length) {
      h.getRange(filas.length + 1, 1, viejas.length - filas.length, 3).clearContent();
    }
  }
  p.setProperty('ULTIMA_COPIA', hoy);
}

// ---------- Resumen legible ----------
function resumen_(s) {
  const nombres = {
    ecrit: 'Francés escrito', oral: 'Comprensión oral', chiffres: 'Cifras y hojas de cálculo',
    metier: 'Vida de oficina y pedidos', marketing: 'Marketing'
  };
  const sesiones = Object.entries(s.fait || {}).sort((a, b) => a[1] < b[1] ? -1 : 1);
  const tarjetas = Object.values(s.cartes || {});
  const hoy = fecha_(new Date());

  const filas = [
    ['Última sincronización', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')],
    ['Sesiones terminadas', sesiones.length],
    ['Tarjetas en repaso', tarjetas.length],
    ['Tarjetas pendientes', tarjetas.filter(c => c.due <= hoy).length],
    ['Correcciones en espera', (s.attente || []).length],
    ['', ''],
    ['SESIÓN', 'FECHA']
  ].concat(sesiones, [['', ''], ['DIAGNÓSTICO', 'ACIERTOS']]);

  const diag = Object.values(s.diag || {});
  Object.keys(nombres).forEach(k => {
    const l = diag.filter(x => x.s === k);
    filas.push([nombres[k], l.length ? l.filter(x => x.ok).length + ' de ' + l.length : 'Sin medir']);
  });

  filas.push(['', ''], ['EXAMEN', 'RESULTADO']);
  Object.entries(s.examens || {}).forEach(([id, x]) => {
    filas.push([id, Math.round(x.note * 100) + ' % (' + x.date + ')' + (x.acquis ? ', aprobado' : '')]);
  });

  const h = hoja_(HOJA_RESUMEN);
  h.clearContents();
  ponerFilas_(h, 1, filas.map(f => f.map(String)));
  h.autoResizeColumns(1, 2);
}

// ---------- Utilidades ----------
function hoja_(nombre) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  return libro.getSheetByName(nombre) || libro.insertSheet(nombre);
}

function ponerFilas_(h, desde, filas) {
  if (!filas.length) return;
  const faltan = desde + filas.length - 1 - h.getMaxRows();
  if (faltan > 0) h.insertRowsAfter(h.getMaxRows(), faltan);
  // Formato de texto: conserva fechas y números tal como llegan.
  h.getRange(desde, 1, filas.length, filas[0].length).setNumberFormat('@').setValues(filas);
}

// Escapa acentos y emojis para que ningún carácter se parta entre dos celdas.
function ascii_(t) {
  return t.replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

function fecha_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
