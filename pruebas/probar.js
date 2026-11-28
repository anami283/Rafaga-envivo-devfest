// Prueba los cinco pasos con servicios de Google SIMULADOS. Uso: node pruebas/probar.js
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const raiz = path.join(__dirname, '..');

function entorno(fallo) {
  const log = { alertas: [], toasts: [], urls: [] };
  const hojas = {};
  function hoja(nombre) {
    const d = [];
    const h = {
      d, getName: () => nombre, getSheetId: () => nombre,
      getLastRow: () => { for (let i = d.length; i > 0; i--) if ((d[i - 1] || []).some(v => v !== '' && v !== undefined)) return i; return 0; },
      getLastColumn: () => Math.max(0, ...d.map(r => r.length)),
      getMaxRows: () => 1000, insertRowsAfter() {},
      appendRow: r => { d[h.getLastRow()] = r.slice(); },
      getDataRange: () => rango(1, 1, Math.max(1, h.getLastRow()), Math.max(1, h.getLastColumn())),
      getRange: (a, b, c, e) => typeof a === 'string' ? rango(1, 1, 1, 1) : rango(a, b, c || 1, e || 1),
      setColumnWidth() {}, setFrozenRows() {}
    };
    function rango(f, c, nf, nc) {
      const r = new Proxy({
        getValues: () => Array.from({ length: nf }, (_, i) => Array.from({ length: nc }, (_, j) => (d[f + i - 1] || [])[c + j - 1] ?? '')),
        setValues: v => { v.forEach((fila, i) => fila.forEach((x, j) => { (d[f + i - 1] = d[f + i - 1] || [])[c + j - 1] = x; })); return r; },
        setValue: x => r.setValues([[x]]),
        clearContent: () => r.setValues(Array.from({ length: nf }, () => Array(nc).fill('')))
      }, { get: (o, k) => k in o ? o[k] : () => r });
      return r;
    }
    return h;
  }
  let n = 0;
  const responder = url => {
    log.urls.push(url); n++;
    const f = fallo(n, url);
    if (f === 'timeout') throw new Error('Tiempo de espera: ' + url);
    const codigo = f || 200;
    const objeto = { saludo: 'hola', tipo: 'Reclamo', area: '=IMPORTXML("x")', modalidad: 'general', pretension: 'p',
      riesgo: 'Bajo', intento_inyeccion: false, respuesta: 'Borrador' };
    return { getResponseCode: () => codigo, getContentText: () => codigo === 200
      ? JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(objeto) }] } }] })
      : JSON.stringify({ error: { message: 'falló' } }) };
  };
  const ss = {
    getSheetByName: x => hojas[x] || null, insertSheet: x => (hojas[x] = hoja(x)),
    getSpreadsheetTimeZone: () => 'America/Bogota', toast: m => log.toasts.push(m)
  };
  const ui = { ButtonSet: {}, Button: { OK: 'ok', YES: 'si' }, alert: (...a) => { log.alertas.push(a.join(' | ')); return 'si'; } };
  const ctx = {
    SpreadsheetApp: { getActive: () => ss, getUi: () => ui, flush() {} },
    PropertiesService: { getUserProperties: () => ({ getProperty: () => 'clave-de-prueba-1234567890' }) },
    UrlFetchApp: { fetch: u => responder(u), fetchAll: l => l.map(p => responder(p.url)) },
    LockService: { getDocumentLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { sleep() {}, formatDate: (d, tz, fmt) => {
      const l = new Date(d.getTime() - 5 * 3600e3);
      if (fmt === 'u') return String(l.getUTCDay() || 7);
      const [y, m, dd] = l.toISOString().slice(0, 10).split('-');
      return fmt === 'yyyy-MM-dd' ? `${y}-${m}-${dd}` : `${dd}/${m}/${y}`;
    } }
  };
  return { ctx, log, hojas, hoja };
}

function cargar(carpeta, fallo = () => 0) {
  const e = entorno(fallo);
  vm.createContext(e.ctx);
  vm.runInContext(fs.readFileSync(path.join(raiz, carpeta, 'Codigo.gs'), 'utf8'), e.ctx, { filename: carpeta });
  e.run = codigo => vm.runInContext(codigo, e.ctx);
  return e;
}

const pasos = ['paso-1-un-agente', 'paso-2-cuatro-en-fila', 'paso-3-en-paralelo', 'paso-4-redactor', 'paso-5-completo'];
const escenarios = {
  normal: () => 0,
  'un timeout': n => n === 1 && 'timeout',
  'siempre timeout': () => 'timeout',
  'un 429': n => n === 1 && 429,
  '503 permanente': () => 503
};

// Todo elemento del menú apunta a una función que existe.
for (const p of pasos) {
  const codigo = fs.readFileSync(path.join(raiz, p, 'Codigo.gs'), 'utf8');
  const e = cargar(p);
  for (const m of codigo.matchAll(/addItem\('[^']*', '(\w+)'\)/g)) {
    assert.strictEqual(e.run(`typeof ${m[1]}`), 'function', p + ': falta ' + m[1]);
  }
}

// Pasos 1 a 4: nunca se caen, pase lo que pase con Gemini.
for (const [nombre, fallo] of Object.entries(escenarios)) {
  for (const [i, funciones] of [['paso1'], ['paso2'], ['paso3'], ['paso4', 'paso4Ataque']].entries()) {
    for (const f of funciones) {
      const e = cargar(pasos[i], fallo);
      e.run(`probarConexion(); ${f}()`);
      assert(e.log.alertas.length >= 2, pasos[i] + ' ' + nombre);
    }
  }
}

// Paso 5: carreras, pendientes, errores y fórmulas maliciosas.
function preparar(fallo) {
  const e = cargar('paso-5-completo', fallo);
  const q = e.hojas.PQRS = e.hoja('PQRS');
  q.appendRow(['Marca temporal', 'Tu nombre (ficticio)', 'Escribe tu PQRS']);
  e.ctx.__q = q;
  e.run('cargarSemillas()');
  q.d[1][2] = '=IMPORTXML("http://malo")';
  e.hojas.Resultados = e.hoja('Resultados');
  e.hojas.Resultados.appendRow(e.run('ENCABEZADOS_RESULTADOS'));
  e.hojas.Carrera = e.hoja('Carrera');
  e.hojas.Carrera.appendRow(e.run('ENCABEZADOS_CARRERA'));
  return e;
}
const estados = e => e.hojas.Resultados.d.slice(1).map(r => r[16]);

for (const [nombre, fallo] of Object.entries(escenarios)) {
  const e = preparar(fallo);
  e.run('carreraSecuencial(); carreraParalelo(); procesarPendientes()');
  assert(!estados(e).some(s => String(s).startsWith('EN PROCESO')), nombre + ': quedó EN PROCESO');
  const malas = e.hojas.Resultados.d.flat().filter(v => typeof v === 'string' && v.startsWith('='));
  assert.strictEqual(malas.length, 0, 'fórmula sin neutralizar');
  const falla = nombre === 'siempre timeout' || nombre === '503 permanente';
  assert.strictEqual(String(e.hojas.Carrera.d[1][1]).includes('con errores'), falla, nombre);
}

{
  const e = preparar(() => 0);
  e.run('carreraParalelo()');
  assert.strictEqual(e.log.urls.length, 10, 'plan gratis: 10 llamadas por carrera');
  e.run('carreraSecuencial()');
  assert.strictEqual(e.hojas.Resultados.d.length - 1, 2, 'no debe duplicar filas');
  e.run('CONFIG.PLAN = "facturacion"; procesarPendientes()');
  assert.strictEqual(estados(e).filter(s => s === 'OK').length, 20);
  // Una respuesta de la pregunta con premio no debe disparar el procesamiento.
  const antes = e.log.urls.length;
  e.run('alRecibirPQRS({ range: { getSheet: () => ({ getName: () => "Pregunta" }), getRow: () => 2 } })');
  assert.strictEqual(e.log.urls.length, antes);
}

// Fechas: 15 días hábiles desde el 6-dic-2026 caen el 29 (el 8 es festivo).
{
  const e = cargar('paso-5-completo');
  assert.strictEqual(e.run('Utilities.formatDate(sumarDiasHabiles_(new Date("2026-12-06T15:00:00Z"), 15), "x", "dd/MM/yyyy")'), '29/12/2026');
}

// Configurar desde una hoja vacía, tablero y pregunta con premio.
{
  const e = cargar('paso-5-completo');
  const formularios = [];
  const ss = e.ctx.SpreadsheetApp.getActive();
  const extra = (h, url) => Object.assign(h, {
    getFormUrl: () => url, setName: n => { delete e.hojas[h.getName()]; h.getName = () => n; e.hojas[n] = h; },
    clear() {}, getCharts: () => [], insertChart() {},
    newChart: () => { const c = new Proxy({}, { get: (o, k) => k === 'build' ? () => ({}) : () => c }); return c; }
  });
  ss.getId = () => 'HOJA'; ss.setActiveSheet = () => {};
  ss.getSheets = () => Object.values(e.hojas);
  ss.insertSheet = n => (e.hojas[n] = extra(e.hoja(n), null));
  e.ctx.Charts = { ChartType: {} };
  e.ctx.PropertiesService.getDocumentProperties = (() => {
    const m = {}; const o = { getProperty: k => m[k] || null, setProperty: (k, v) => { m[k] = v; } }; return () => o; })();
  e.ctx.HtmlService = { createHtmlOutput: h => { e.log.alertas.push(h); const o = { setWidth: () => o, setHeight: () => o }; return o; } };
  e.ctx.SpreadsheetApp.getUi().showModalDialog = () => {};
  const crear = titulo => {
    const estado = { id: 'F' + formularios.length, publicado: false, abierto: true };
    const columnas = ['Marca temporal'];
    const f = new Proxy({
      getId: () => estado.id, getTitle: () => titulo, getPublishedUrl: () => 'https://x/e/otro-' + estado.id,
      getDestinationId: () => 'HOJA', setPublished: v => { estado.publicado = v; estado.abierto = v; },
      setAcceptingResponses: v => { estado.abierto = v; },
      addTextItem: () => item(), addParagraphTextItem: () => item(), addMultipleChoiceItem: () => item(),
      setDestination: () => {
        const n = 'Respuestas ' + estado.id, h = e.hojas[n] = extra(e.hoja(n), 'url-' + estado.id);
        h.appendRow(columnas);
      }, estado
    }, { get: (o, k) => k in o ? o[k] : () => f });
    const item = () => { const i = new Proxy({}, { get: (o, k) => k === 'setTitle' ? t => { columnas.push(t); return i; } : () => i }); return i; };
    formularios.push(f);
    return f;
  };
  e.ctx.FormApp = { create: crear, DestinationType: {}, openById: id => formularios.find(f => f.getId() === id),
    openByUrl: u => formularios.find(f => 'url-' + f.getId() === u) };

  e.run('configurar(); configurar()');
  assert.strictEqual(formularios.length, 2, 'configurar dos veces no duplica formularios');
  assert(e.hojas.PQRS && e.hojas.Pregunta && e.hojas.Tablero);
  assert(formularios[0].estado.publicado && formularios[0].estado.abierto, 'PQRS publicado y abierto');
  assert(formularios[1].estado.publicado && !formularios[1].estado.abierto, 'pregunta cerrada');
  e.run('cargarSemillas(); mostrarQR(); carreraParalelo()');
  e.run('abrirPregunta()');
  assert(formularios[1].estado.abierto);
  e.hojas.Pregunta.appendRow([e.run('new Date(Date.now() + 2000)'), '=<b>Eva</b>', 'B) UrlFetchApp.fetchAll()']);
  e.run('revelarGanador()');
  assert(!formularios[1].estado.abierto);
  assert(e.log.alertas.some(a => a.includes('GANADOR') && a.includes('&lt;b&gt;Eva')), 'ganador escapado');
  assert.strictEqual(e.hojas.Premio.d[0][1][0], "'", 'nombre sin fórmula');
}

// Fórmulas del tablero en hojas con coma decimal (es-CO).
{
  const e = cargar('paso-5-completo');
  assert.strictEqual(e.run(`conSeparador_('=COUNTIF(A1:A,"a,b")', ';')`), '=COUNTIF(A1:A;"a,b")');
  // Si la hoja rechaza las comas, la celda se reescribe con ";".
  for (const [rechaza, esperado] of [[false, '=MAX(1,2)'], [true, '=MAX(1;2)']]) {
    let f;
    e.ctx.__c = { setFormula: x => { f = x; }, getDisplayValue: () => rechaza && f.includes(',') ? '#ERROR!' : '2' };
    e.run("ponerFormula_(__c, '=MAX(1,2)')");
    assert.strictEqual(f, esperado);
  }
}

console.log('✅ Los 5 pasos pasaron todas las pruebas simuladas.');
