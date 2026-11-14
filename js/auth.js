"use strict";
// ===== Autenticación con correo institucional =====
const SESION = "certus_sesion_v01";
let me = null;          // usuario que ha ingresado
let modo = "in";        // "in" = ingresar, "up" = crear cuenta

$("#tabIn").onclick = () => cambiarModo("in");
$("#tabUp").onclick = () => cambiarModo("up");

function cambiarModo(m) {
  modo = m;
  $("#tabIn").classList.toggle("on", m === "in");
  $("#tabUp").classList.toggle("on", m === "up");
  $("#nameWrap").classList.toggle("hidden", m === "in");
  $("#lBtn").textContent = m === "in" ? "Ingresar" : "Crear cuenta";
  $("#lErr").textContent = "";
}

$("#formLogin").onsubmit = async e => {
  e.preventDefault();
  const email = $("#lMail").value.trim().toLowerCase();
  const clave = $("#lPass").value;
  const err = $("#lErr");
  err.textContent = "";

  // Regla principal: solo correo institucional
  if (!email.endsWith(DOMINIO) || email.length <= DOMINIO.length) {
    err.textContent = "Usa tu correo institucional (@certus.edu.pe).";
    return;
  }
  const h = await hash(clave);

  if (modo === "in") {
    const u = db.users.find(x => x.email === email && x.pass === h);
    if (!u) { err.textContent = "Correo o contraseña incorrectos."; return; }
    iniciar(u);
  } else {
    const nombre = $("#lName").value.trim();
    if (!nombre) { err.textContent = "Ingresa tu nombre completo."; return; }
    if (db.users.some(x => x.email === email)) { err.textContent = "Ese correo ya está registrado."; return; }
    const u = { id: uid("u"), nombre, email, pass: h, rol: "coord" };
    db.users.push(u); guardar(); iniciar(u);
  }
};

function iniciar(usuario) {
  me = usuario;
  sessionStorage.setItem(SESION, usuario.id);
  $("#login").classList.add("hidden");
  $("#app").classList.remove("hidden");
  $("#whoMail").textContent = usuario.email;
  $("#whoRole").textContent = ROLES[usuario.rol];
  construirMenu();
  route();
}

$("#logout").onclick = () => {
  sessionStorage.removeItem(SESION);
  location.hash = "";
  location.reload();
};