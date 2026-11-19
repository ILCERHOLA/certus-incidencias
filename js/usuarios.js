"use strict";
// ===== Pantalla: Usuarios (solo Administrador) =====
VIEWS.usuarios = () => {
  const filas = db.users.map(u => `
    <tr>
      <td data-l="Nombre">${esc(u.nombre)}</td>
      <td data-l="Correo">${esc(u.email)}</td>
      <td data-l="Rol">
        <select data-u="${u.id}" ${u.id === me.id ? "disabled" : ""}>
          ${opciones(Object.keys(ROLES), u.rol, x => x, x => ROLES[x])}
        </select>
      </td>
    </tr>`).join("");

  view(encabezado("Usuarios") + `
    <div class="card tw"><table class="stack">
      <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
      <tbody>${filas}</tbody>
    </table></div>`);

  document.querySelectorAll("[data-u]").forEach(s => s.onchange = () => {
    actualizar("users", buscar("users", s.dataset.u), { rol: s.value });
    toast("Rol actualizado");
  });
};