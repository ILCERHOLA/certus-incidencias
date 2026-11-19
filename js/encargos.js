"use strict";
// ===== Pantalla: Encargos (un diseño asignado a un consultor) =====
VIEWS.encargos = () => {
  const filas = db.encargos.map(e => {
    const n = db.incidencias.filter(i => i.encargoId === e.id).length;
    return `
    <tr>
      <td data-l="Consultor">${esc(nombreConsultor(e.consultorId))}</td>
      <td data-l="Diseño">${esc(nombreDiseno(e.disenoId))}</td>
      <td data-l="Asignado">${fecha(e.fecha)}</td>
      <td class="num" data-l="Incidencias">${n}</td>
      <td class="num" data-l="Acciones">
        <button class="btn sec sm" data-e="${e.id}">Editar</button>
        ${me.rol === "admin" ? `<button class="btn sec sm" data-x="${e.id}">Borrar</button>` : ""}
      </td>
    </tr>`;
  }).join("");

  view(encabezado("Encargos", `<button class="btn" id="nuevo">+ Nuevo encargo</button>`) + `
    <p class="nota">Un encargo asigna un diseño a un consultor. Las incidencias se registran sobre un encargo.</p>
    <div class="card tw">
      <table class="stack">
        <thead><tr><th>Consultor</th><th>Diseño</th><th>Asignado</th><th class="num">Incidencias</th><th class="num">Acciones</th></tr></thead>
        <tbody>${filas || `<tr><td colspan="5" class="empty">Sin encargos. Crea el primero con "+ Nuevo encargo".</td></tr>`}</tbody>
      </table>
    </div>`);

  $("#nuevo").onclick = () => formEncargo();
  document.querySelectorAll("[data-e]").forEach(b =>
    b.onclick = () => formEncargo(buscar("encargos", b.dataset.e)));
  document.querySelectorAll("[data-x]").forEach(b =>
    b.onclick = () => confirmarBorrado("¿Eliminar este encargo?", () => {
      if (db.incidencias.some(i => i.encargoId === b.dataset.x)) { toast("No se puede: el encargo tiene incidencias."); return; }
      quitar("encargos", b.dataset.x);
      VIEWS.encargos(); toast("Encargo eliminado");
    }));
};

function formEncargo(e) {
  // Al crear solo se ofrecen consultores activos; al editar también el actual
  const consultores = db.consultores.filter(c => c.activo || (e && c.id === e.consultorId));
  if (!consultores.length || !db.disenos.length) {
    toast("Primero registra al menos un consultor y un diseño.");
    return;
  }
  const v = e || { consultorId: consultores[0].id, disenoId: db.disenos[0].id, fecha: hoy() };
  abrirDialogo(e ? "Editar encargo" : "Nuevo encargo", `
    <label>Consultor</label>
    <select name="consultorId">${opciones(consultores, v.consultorId, c => c.id, c => c.nombre)}</select>
    <label>Diseño</label>
    <select name="disenoId">${opciones(db.disenos, v.disenoId, d => d.id, d => d.nombre)}</select>
    <label>Fecha de asignación</label>
    <input type="date" name="fecha" value="${esc(v.fecha)}" max="${hoy()}" required>`,
    d => {
      if (d.fecha > hoy()) return "La fecha no puede ser futura.";
      if (db.encargos.some(x => x !== e && x.consultorId === d.consultorId && x.disenoId === d.disenoId))
        return "Ese consultor ya tiene asignado ese diseño.";
      if (e) actualizar("encargos", e, d); else agregar("encargos", { id: uid("e"), ...d, creadoPor: me.id });
      VIEWS.encargos(); toast("Encargo guardado");
    });
}