"use strict";
// ===== Pantalla: Diseños instruccionales =====
VIEWS.disenos = () => {
  const filas = db.disenos.map(d => `
    <tr>
      <td data-l="Diseño">${esc(d.nombre)}</td>
      <td data-l="Carrera">${esc(d.carrera)}</td>
      <td data-l="Estado">${esc(d.estado)}</td>
      <td class="num" data-l="Acciones">
        <button class="btn sec sm" data-e="${d.id}">Editar</button>
        ${me.rol === "admin" ? `<button class="btn sec sm" data-x="${d.id}">Borrar</button>` : ""}
      </td>
    </tr>`).join("");

  view(encabezado("Diseños instruccionales", `<button class="btn" id="nuevo">+ Nuevo diseño</button>`) + `
    <div class="card tw">
      <table class="stack">
        <thead><tr><th>Diseño</th><th>Carrera</th><th>Estado</th><th class="num">Acciones</th></tr></thead>
        <tbody>${filas || `<tr><td colspan="4" class="empty">Sin diseños.</td></tr>`}</tbody>
      </table>
    </div>`);

  $("#nuevo").onclick = () => formDiseno();
  document.querySelectorAll("[data-e]").forEach(b =>
    b.onclick = () => formDiseno(buscar("disenos", b.dataset.e)));
  document.querySelectorAll("[data-x]").forEach(b =>
    b.onclick = () => confirmarBorrado("¿Eliminar este diseño?", () => {
      if (db.encargos.some(e => e.disenoId === b.dataset.x)) { toast("No se puede: el diseño tiene encargos."); return; }
      quitar("disenos", b.dataset.x);
      VIEWS.disenos(); toast("Diseño eliminado");
    }));
};

function formDiseno(d) {
  const v = d || { nombre: "", carrera: "", estado: "En curso" };
  abrirDialogo(d ? "Editar diseño" : "Nuevo diseño", `
    <label>Nombre del diseño / curso</label><input name="nombre" value="${esc(v.nombre)}" required>
    <label>Carrera</label><input name="carrera" value="${esc(v.carrera)}">
    <label>Estado</label>
    <select name="estado">${opciones(["En curso", "Entregado", "Pausado"], v.estado)}</select>`,
    x => {
      x.nombre = x.nombre.trim();
      if (db.disenos.some(y => y !== d && y.nombre.toLowerCase() === x.nombre.toLowerCase())) return "Ya existe un diseño con ese nombre.";
      if (d) actualizar("disenos", d, x); else agregar("disenos", { id: uid("d"), ...x });
      VIEWS.disenos(); toast("Diseño guardado");
    });
}