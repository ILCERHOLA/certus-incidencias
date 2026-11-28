"use strict";
// ===== Pantallas: Reporte por consultor y Reporte consolidado (RF10, RF11, RF12) =====
// Los dos reportes se pueden exportar a CSV y se imprimen (o guardan como PDF) con el botón Imprimir.
let R = { consultor: "", desde: "", hasta: "" };   // filtros de los reportes

// Incidencias de un consultor (o de todos) dentro del rango de fechas
function incidenciasDe(consultorId) {
  return db.incidencias.filter(i =>
    (!consultorId || datosDe(i).consultorId === consultorId) &&
    (!R.desde || i.fecha >= R.desde) && (!R.hasta || i.fecha <= R.hasta));
}
const periodoTexto = () => R.desde || R.hasta
  ? `${R.desde ? fecha(R.desde) : "inicio"} al ${R.hasta ? fecha(R.hasta) : "hoy"}` : "todas las fechas";

// Franja con las fechas, que también se usa para imprimir
function filtrosFechas(extra = "") {
  return `<div class="card filtros f-rep no-imp">
    ${extra}
    <div><label for="rd">Desde</label><input type="date" id="rd" value="${esc(R.desde)}" max="${hoy()}"></div>
    <div><label for="rh">Hasta</label><input type="date" id="rh" value="${esc(R.hasta)}" max="${hoy()}"></div>
    <div><button class="btn sec" id="rlimpiar">Limpiar</button></div>
  </div>`;
}
const cabeceraImpresion = titulo => `<div class="solo-imp">
  <h2>Control de Incidencias · CERTUS</h2><p><b>${titulo}</b></p>
  <p>Periodo: ${periodoTexto()} · Generado el ${fecha(hoy())} por ${esc(me.nombre || me.email)}</p></div>`;
const botonesReporte = `<button class="btn sec" id="csv">Exportar CSV</button> <button class="btn" id="imprimir">Imprimir / PDF</button>`;

function enlazarFechas(vista) {
  $("#rd").onchange = ev => { R.desde = ev.target.value; vista(); };
  $("#rh").onchange = ev => { R.hasta = ev.target.value; vista(); };
  $("#rlimpiar").onclick = () => { R.desde = ""; R.hasta = ""; vista(); };
  $("#imprimir").onclick = () => window.print();
}
const kpi = (n, l) => `<div class="card kpi"><div class="n">${n}</div><div class="l">${l}</div></div>`;

// ---------- Reporte por consultor ----------
VIEWS.reporte = () => {
  if (!R.consultor && db.consultores.length) R.consultor = db.consultores[0].id;
  const c = buscar("consultores", R.consultor);
  if (!c) {
    view(encabezado("Reporte por consultor") + `<div class="card empty">Primero registra un consultor.</div>`);
    return;
  }
  const lista = incidenciasDe(c.id).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const s = resumir(lista);

  // Resumen por diseño (las incidencias llegan al diseño por el encargo)
  const porDiseno = db.disenos.map(d => ({ d, s: resumir(lista.filter(i => datosDe(i).disenoId === d.id)) }))
    .filter(x => x.s.total > 0);
  const filasDiseno = porDiseno.map(({ d, s }) => `
    <tr><td data-l="Diseño">${esc(d.nombre)}</td><td class="num" data-l="Incidencias">${s.total}</td>
      <td class="num" data-l="Pendientes">${s.abiertas + s.correccion}</td><td class="num" data-l="Horas">${s.horas}</td>
      <td class="num" data-l="Días de retraso">${s.retraso}</td><td class="num" data-l="Índice">${s.puntos.toFixed(1)}</td></tr>`).join("");
  const filasDetalle = lista.map(i => `
    <tr><td data-l="Fecha">${fecha(i.fecha)}</td><td data-l="Diseño">${esc(nombreDiseno(datosDe(i).disenoId))}</td>
      <td data-l="Tipo">${esc(i.tipo)}</td><td data-l="Severidad">${badgeSev(i.severidad)}</td>
      <td data-l="Estado">${badgeEst(i.estado)}</td><td class="num" data-l="Horas">${i.horasReproceso}</td>
      <td class="num" data-l="Días">${i.diasRetraso}</td><td data-l="Descripción">${esc(i.descripcion)}</td></tr>`).join("");

  view(encabezado("Reporte por consultor", `<span class="no-imp">${botonesReporte}</span>`) +
    filtrosFechas(`<div><label for="rc">Consultor</label><select id="rc">${opciones(db.consultores, R.consultor, x => x.id, x => x.nombre)}</select></div>`) +
    cabeceraImpresion("Reporte de incidencias por consultor") + `
    <div class="card"><h2>${esc(c.nombre)}</h2>
      <p class="nota">${esc(c.empresa || "Independiente")} · ${esc(c.email)} · Estado: ${c.activo ? "Activo" : "Inactivo"}</p></div>
    <div class="kpis k6" style="margin-top:14px">
      ${kpi(s.total, "Incidencias")}${kpi(s.abiertas + s.correccion, "Pendientes")}${kpi(s.graves, "Altas y críticas")}
      ${kpi(s.horas, "Horas de reproceso")}${kpi(s.retraso, "Días de retraso")}
      ${kpi(s.puntos.toFixed(1), "Índice de riesgo")}
    </div>
    <p class="nota">Nivel de seguimiento: ${badgeNivel(s.puntos)}</p>
    <div class="card"><h2>Resumen por diseño</h2><div class="tw"><table class="stack">
      <thead><tr><th>Diseño</th><th class="num">Incidencias</th><th class="num">Pendientes</th><th class="num">Horas</th><th class="num">Días de retraso</th><th class="num">Índice</th></tr></thead>
      <tbody>${filasDiseno || `<tr><td colspan="6" class="empty">Sin incidencias en este periodo.</td></tr>`}</tbody></table></div></div>
    <div class="card" style="margin-top:16px"><h2>Detalle de incidencias</h2><div class="tw"><table class="stack">
      <thead><tr><th>Fecha</th><th>Diseño</th><th>Tipo</th><th>Severidad</th><th>Estado</th><th class="num">Horas</th><th class="num">Días</th><th>Descripción</th></tr></thead>
      <tbody>${filasDetalle || `<tr><td colspan="8" class="empty">Sin incidencias en este periodo.</td></tr>`}</tbody></table></div></div>`);

  $("#rc").onchange = ev => { R.consultor = ev.target.value; VIEWS.reporte(); };
  enlazarFechas(VIEWS.reporte);
  $("#csv").onclick = () => {
    descargarCSV(`reporte_${normalizar(c.nombre).replace(/[^a-z0-9]+/g, "_")}_${hoy()}.csv`,
      [["Consultor", "Fecha", "Diseño", "Tipo", "Severidad", "Estado", "Horas de reproceso", "Días de retraso", "Descripción"]]
        .concat(lista.map(i => [c.nombre, i.fecha, nombreDiseno(datosDe(i).disenoId), i.tipo, SEV_LBL[i.severidad],
          EST[i.estado], i.horasReproceso, i.diasRetraso, i.descripcion])));
    toast("Archivo CSV descargado");
  };
};

// ---------- Reporte consolidado ----------
VIEWS.consolidado = () => {
  const lista = incidenciasDe("");
  const total = resumir(lista);
  const filas = db.consultores.map(c => {
    const ids = db.encargos.filter(e => e.consultorId === c.id).map(e => e.id);
    return { c, s: resumir(lista.filter(i => ids.includes(i.encargoId))) };
  }).sort((a, b) => b.s.puntos - a.s.puntos);

  const filasHtml = filas.map(({ c, s }) => `
    <tr><td data-l="Consultor">${esc(c.nombre)}</td><td class="num" data-l="Incidencias">${s.total}</td>
      <td class="num" data-l="Abiertas">${s.abiertas}</td><td class="num" data-l="En corrección">${s.correccion}</td>
      <td class="num" data-l="Resueltas">${s.resueltas}</td><td class="num" data-l="Horas">${s.horas}</td>
      <td class="num" data-l="Días de retraso">${s.retraso}</td><td class="num" data-l="Índice">${s.puntos.toFixed(1)}</td>
      <td data-l="Nivel">${badgeNivel(s.puntos)}</td></tr>`).join("");
  const pie = `<tr class="tot"><td>Total</td><td class="num">${total.total}</td><td class="num">${total.abiertas}</td>
    <td class="num">${total.correccion}</td><td class="num">${total.resueltas}</td><td class="num">${total.horas}</td>
    <td class="num">${total.retraso}</td><td class="num">${total.puntos.toFixed(1)}</td><td></td></tr>`;
  const filasTipo = TIPOS.map(t => `<tr><td data-l="Tipo">${esc(t)}</td><td class="num" data-l="Incidencias">${total.tipos[t] || 0}</td></tr>`).join("");
  const filasSev = Object.keys(SEV_LBL).map(k => `<tr><td data-l="Severidad">${badgeSev(k)}</td><td class="num" data-l="Incidencias">${total.sev[k]}</td></tr>`).join("");

  view(encabezado("Reporte consolidado", `<span class="no-imp">${botonesReporte}</span>`) +
    filtrosFechas() + cabeceraImpresion("Reporte consolidado de incidencias") + `
    <div class="kpis" style="margin-top:14px">
      ${kpi(total.total, "Incidencias")}${kpi(total.abiertas + total.correccion, "Pendientes")}${kpi(total.graves, "Altas y críticas")}
      ${kpi(total.horas, "Horas de reproceso")}${kpi(total.retraso, "Días de retraso")}
    </div>
    <div class="card"><h2>Totales por consultor</h2><div class="tw"><table class="stack">
      <thead><tr><th>Consultor</th><th class="num">Incidencias</th><th class="num">Abiertas</th><th class="num">En corrección</th><th class="num">Resueltas</th><th class="num">Horas</th><th class="num">Días de retraso</th><th class="num">Índice</th><th>Nivel</th></tr></thead>
      <tbody>${filasHtml || `<tr><td colspan="9" class="empty">Sin consultores.</td></tr>`}${filasHtml ? pie : ""}</tbody></table></div></div>
    <div class="grid2" style="margin-top:16px">
      <div class="card"><h2>Totales por tipo</h2><div class="tw"><table class="stack"><thead><tr><th>Tipo</th><th class="num">Incidencias</th></tr></thead><tbody>${filasTipo}</tbody></table></div></div>
      <div class="card"><h2>Totales por severidad</h2><div class="tw"><table class="stack"><thead><tr><th>Severidad</th><th class="num">Incidencias</th></tr></thead><tbody>${filasSev}</tbody></table></div></div>
    </div>`);

  enlazarFechas(VIEWS.consolidado);
  $("#csv").onclick = () => {
    descargarCSV(`reporte_consolidado_${hoy()}.csv`,
      [["Consultor", "Incidencias", "Abiertas", "En corrección", "Resueltas", "Horas de reproceso", "Días de retraso", "Índice de riesgo", "Nivel"]]
        .concat(filas.map(({ c, s }) => [c.nombre, s.total, s.abiertas, s.correccion, s.resueltas, s.horas, s.retraso,
          s.puntos.toFixed(1), nivel(s.puntos).texto]))
        .concat([["TOTAL", total.total, total.abiertas, total.correccion, total.resueltas, total.horas, total.retraso, total.puntos.toFixed(1), ""]]));
    toast("Archivo CSV descargado");
  };
};