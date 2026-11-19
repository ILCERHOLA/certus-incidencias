"use strict";
// ===== Pantalla: Consultores externos =====
VIEWS.consultores = () => {
  const filas = db.consultores.map(c => `
    <tr>
      <td data-l="Nombre">${esc(c.nombre)}</td>
      <td data-l="Correo">${esc(c.email)}</td>
      <td data-l="Empresa">${esc(c.empresa)}</td>
      <td data-l="Estado"><span class="badge ${c.activo ? "ok" : "off"}">${c.activo ? "Activo" : "Inactivo"}</span></td>
      <td class="num" data-l="Acciones">
        <button class="btn sec sm" data-e="${c.id}">Editar</button>
        ${me.rol === "admin" ? `<button class="btn sec sm" data-x="${c.id}">Borrar</button>` : ""}
      </td>
    </tr>`).join("");

  view(encabezado("Consultores externos", `<button class="btn" id="nuevo">+ Nuevo consultor</button>`) + `
    <div class="card tw">
      <table class="stack">
        <thead><tr><th>Nombre</th><th>Correo</th><th>Empresa</th><th>Estado</th><th class="num">Acciones</th></tr></thead>
        <tbody>${filas || `<tr><td colspan="5" class="empty">Sin consultores.</td></tr>`}</tbody>
      </table>
    </div>`);

  $("#nuevo").onclick = () => formConsultor();
  document.querySelectorAll("[data-e]").forEach(b =>
    b.onclick = () => formConsultor(buscar("consultores", b.dataset.e)));
  document.querySelectorAll("[data-x]").forEach(b =>
    b.onclick = () => confirmarBorrado("¿Eliminar este consultor?", () => {
       if (db.encargos.some(e => e.consultorId === b.dataset.x)) { toast("No se puede: el consultor tiene encargos."); return; }
      quitar("consultores", b.dataset.x);
      VIEWS.consultores(); toast("Consultor eliminado");
    }));
};

function formConsultor(c) {                       // c existe = editar; no existe = crear
  const v = c || { nombre: "", email: "", empresa: "", activo: true };
  abrirDialogo(c ? "Editar consultor" : "Nuevo consultor", `
    <label>Nombre completo</label><input name="nombre" value="${esc(v.nombre)}" required>
    <label>Correo</label><input type="email" name="email" value="${esc(v.email)}" required>
    <label>Empresa</label><input name="empresa" value="${esc(v.empresa)}" placeholder="Independiente">
    <label>Estado</label>
    <select name="activo">
      <option value="1" ${v.activo ? "selected" : ""}>Activo</option>
      <option value="0" ${v.activo ? "" : "selected"}>Inactivo</option>
    </select>`,
    d => {
      d.nombre = d.nombre.trim();
      d.email = d.email.trim().toLowerCase();
      d.activo = d.activo === "1";
      if (db.consultores.some(x => x !== c && x.email === d.email)) return "Ya existe un consultor con ese correo.";
      if (c) actualizar("consultores", c, d); else agregar("consultores", { id: uid("c"), ...d });
      VIEWS.consultores(); toast("Consultor guardado");
    });
}