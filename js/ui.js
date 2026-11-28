"use strict";
// ===== Menú, rutas y ventana emergente =====
const ROLES = { admin: "Administrador", coord: "Coordinador de Contenidos" };

// [ruta, ícono, texto, soloAdmin]
const PAGES = [
  ["tablero",     "▦", "Tablero"],
  ["incidencias", "⚑", "Incidencias"],
  ["encargos",    "⇄", "Encargos"],
  ["reporte",     "▤", "Reporte por consultor"],
  ["consolidado", "Σ", "Reporte consolidado"],
  ["consultores", "☺", "Consultores"],
  ["disenos",     "✎", "Diseños"],
  ["usuarios",    "⚙", "Usuarios", true]
];

const VIEWS = {}; // cada pantalla se registra aquí: VIEWS.consultores = () => {...}

function construirMenu() {
  $("#nav").innerHTML = PAGES
    .filter(p => !p[3] || me.rol === "admin")
    .map(p => `<a href="#/${p[0]}" data-p="${p[0]}">${p[1]} ${p[2]}</a>`)
    .join("");
}

// Muestra la pantalla que indica la dirección (#/consultores, #/disenos...)
function route() {
  const ruta = location.hash.replace("#/", "") || "tablero";
  const pagina = PAGES.find(p => p[0] === ruta) || PAGES[0];
  if (pagina[3] && me.rol !== "admin") { location.hash = "#/tablero"; return; }
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.dataset.p === pagina[0]));
  $("#side").classList.remove("open");
  VIEWS[pagina[0]]();
}
window.addEventListener("hashchange", () => me && route());

const view = html => $("#view").innerHTML = html;
const encabezado = (titulo, acciones = "") =>
  `<div class="page-head"><h1>${titulo}</h1><div>${acciones}</div></div>`;

// Genera <option> para un <select>
const opciones = (lista, sel, val = x => x, txt = x => x) =>
  lista.map(x => `<option value="${esc(val(x))}" ${val(x) === sel ? "selected" : ""}>${esc(txt(x))}</option>`).join("");

// Ventana emergente genérica. alEnviar recibe los datos y devuelve un texto de error (o nada si todo va bien)
function abrirDialogo(titulo, cuerpo, alEnviar, textoOk = "Guardar") {
  const f = $("#dform");
  f.innerHTML = `<h2>${titulo}</h2>${cuerpo}<div class="err" id="dErr"></div>
    <div class="dfoot"><button type="button" class="btn sec" id="dCancel">Cancelar</button><button class="btn">${textoOk}</button></div>`;
  $("#dCancel").onclick = () => $("#dlg").close();
  f.onsubmit = e => {
    e.preventDefault();
    const error = alEnviar(Object.fromEntries(new FormData(f)));
    if (error) $("#dErr").textContent = error; else $("#dlg").close();
  };
  $("#dlg").showModal();
}

function confirmarBorrado(mensaje, accion) {
  abrirDialogo("Confirmar eliminación", `<p>${mensaje}</p>`, () => { accion(); }, "Eliminar");
  $("#dform .btn:not(.sec)").classList.add("danger");
}

$("#burger").onclick = () => $("#side").classList.toggle("open");