"use strict";
// ===== Pantalla: Incidencias (registro, edición y filtros) =====
let F = { consultor: "", diseno: "", severidad: "", estado: "", texto: "" };   // filtros activos

// RF07: ¿la incidencia contiene el texto buscado? (descripción, tipo, consultor o diseño)
function coincideTexto(i, d) {
  const q = normalizar(F.texto.trim());
  if (!q) return true;
  return normalizar([i.descripcion, i.tipo, nombreConsultor(d.consultorId), nombreDiseno(d.disenoId)].join(" ")).includes(q);
}

VIEWS.incidencias = () => {
  const lista = db.incidencias
    .filter(i => {
      const d = datosDe(i);
      return (!F.consultor || d.consultorId === F.consultor) && (!F.diseno || d.disenoId === F.diseno) &&
             (!F.severidad || i.severidad === F.severidad) && (!F.estado || i.estado === F.estado) &&
             coincideTexto(i, d);
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const filas = lista.map(i => {
    const d = datosDe(i);
    return `
    <tr>
      <td data-l="Fecha">${fecha(i.fecha)}</td>
      <td data-l="Consultor">${esc(nombreConsultor(d.consultorId))}</td>
      <td data-l="Diseño">${esc(nombreDiseno(d.disenoId))}</td>
      <td data-l="Tipo">${esc(i.tipo)}</td>
      <td data-l="Severidad">${badgeSev(i.severidad)}</td>
      <td data-l="Estado">${badgeEst(i.estado)}</td>
      <td data-l="Descripción">${esc(i.descripcion)}</td>
      <td class="num" data-l="Acciones">
        <button class="btn sec sm" data-e="${i.id}">Editar</button>
        ${me.rol === "admin" ? `<button class="btn sec sm" data-x="${i.id}">Borrar</button>` : ""}
      </td>
    </tr>`;
  }).join("");

  const sel = (id, etiqueta, html) => `<div><label for="${id}">${etiqueta}</label><select id="${id}"><option value="">Todos</option>${html}</select></div>`;
  view(encabezado("Incidencias", `<button class="btn" id="nuevo">+ Nueva incidencia</button>`) + `
        <div class="card filtros">
      ${sel("fc", "Consultor", opciones(db.consultores, F.consultor, c => c.id, c => c.nombre))}
      ${sel("fd", "Diseño", opciones(db.disenos, F.diseno, d => d.id, d => d.nombre))}
      ${sel("fs", "Severidad", opciones(Object.keys(SEV_LBL), F.severidad, x => x, x => SEV_LBL[x]))}
      ${sel("fe", "Estado", opciones(Object.keys(EST), F.estado, x => x, x => EST[x]))}
      <div class="f-texto"><label for="ft">Buscar texto</label><input id="ft" type="search" placeholder="Descripción, tipo, consultor o diseño" value="${esc(F.texto)}"></div>
      <div><button class="btn sec" id="limpiar">Limpiar filtros</button></div>
    </div>
    <p class="nota">Mostrando <b>${lista.length}</b> de ${db.incidencias.length} incidencias.</p>
    <div class="card tw">
      <table class="stack">
        <thead><tr><th>Fecha</th><th>Consultor</th><th>Diseño</th><th>Tipo</th><th>Severidad</th><th>Estado</th><th>Descripción</th><th class="num">Acciones</th></tr></thead>
        <tbody>${filas || `<tr><td colspan="8" class="empty">No hay incidencias con esos filtros.</td></tr>`}</tbody>
      </table>
    </div>`);

  const filtro = (id, clave) => $(id).onchange = ev => { F[clave] = ev.target.value; VIEWS.incidencias(); };
  filtro("#fc", "consultor"); filtro("#fd", "diseno"); filtro("#fs", "severidad"); filtro("#fe", "estado");
   // El texto filtra mientras se escribe; se devuelve el cursor al campo después de redibujar
  $("#ft").oninput = ev => {
    F.texto = ev.target.value; VIEWS.incidencias();
    const t = $("#ft"); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  };
  $("#limpiar").onclick = () => { F = { consultor: "", diseno: "", severidad: "", estado: "", texto: "" }; VIEWS.incidencias(); };
  $("#nuevo").onclick = () => formIncidencia();
  document.querySelectorAll("[data-e]").forEach(b =>
    b.onclick = () => formIncidencia(buscar("incidencias", b.dataset.e)));
  document.querySelectorAll("[data-x]").forEach(b =>
    b.onclick = () => confirmarBorrado("¿Eliminar esta incidencia?", () => {
      quitar("incidencias", b.dataset.x);
      VIEWS.incidencias(); toast("Incidencia eliminada");
    }));
};

function formIncidencia(i) {
  if (!db.encargos.length) {
    toast("Primero crea un encargo (consultor + diseño).");
    location.hash = "#/encargos";
    return;
  }
  const v = i || { encargoId: db.encargos[0].id, fecha: hoy(), tipo: TIPOS[0], severidad: "media",
                   estado: "abierta", horasReproceso: 0, diasRetraso: 0, descripcion: "" };
  abrirDialogo(i ? "Editar incidencia" : "Nueva incidencia", `
    <label>Encargo (consultor — diseño)</label>
    <select name="encargoId">${opciones(db.encargos, v.encargoId, e => e.id, etiquetaEncargo)}</select>
    <div class="row2">
      <div><label>Fecha</label><input type="date" name="fecha" value="${esc(v.fecha)}" max="${hoy()}" required></div>
      <div><label>Tipo de incidencia</label><select name="tipo">${opciones(TIPOS, v.tipo)}</select></div>
    </div>
    <div class="row2">
      <div><label>Severidad</label><select name="severidad">${opciones(Object.keys(SEV_LBL), v.severidad, x => x, x => SEV_LBL[x])}</select></div>
      <div><label>Estado</label><select name="estado">${opciones(Object.keys(EST), v.estado, x => x, x => EST[x])}</select></div>
    </div>
    <div class="row2">
      <div><label>Horas de reproceso</label><input type="number" name="horasReproceso" min="0" step="1" value="${esc(v.horasReproceso)}"></div>
      <div><label>Días de retraso</label><input type="number" name="diasRetraso" min="0" step="1" value="${esc(v.diasRetraso)}"></div>
    </div>
    <label>Descripción</label>
    <textarea name="descripcion" rows="3" required>${esc(v.descripcion)}</textarea>`,
    d => {
      d.descripcion = d.descripcion.trim();
      d.horasReproceso = Math.max(0, parseInt(d.horasReproceso, 10) || 0);
      d.diasRetraso = Math.max(0, parseInt(d.diasRetraso, 10) || 0);
      if (!d.descripcion) return "Escribe una descripción.";
      if (d.fecha > hoy()) return "La fecha no puede ser futura.";
      if (i) actualizar("incidencias", i, d); else agregar("incidencias", { id: uid("i"), ...d, registradoPor: me.id });
      VIEWS.incidencias(); toast("Incidencia guardada");
    });
}