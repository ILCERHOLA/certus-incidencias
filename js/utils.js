"use strict";
// ===== Funciones de ayuda =====

// Atajo para document.querySelector
const $ = (selector, raiz = document) => raiz.querySelector(selector);

// Evita que un texto con < o > se interprete como HTML (seguridad XSS)
const esc = t => String(t ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Genera un id único, por ejemplo "c4k9x2a"
const uid = prefijo => prefijo + Math.random().toString(36).slice(2, 9);

const DOMINIO = "@certus.edu.pe";

// Convierte la contraseña en un hash SHA-256 (nunca se guarda la contraseña real)
async function hash(texto) {
  try {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("certus|" + texto));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
  } catch {
    // plan B si el navegador no ofrece crypto.subtle
    let h = 5381;
    for (const c of "certus|" + texto) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
    return "f" + h;
  }
}

// Mensaje flotante que desaparece solo
function toast(mensaje) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = mensaje;
  document.body.append(t);
  setTimeout(() => t.remove(), 2400);
}

// Quita tildes y pasa a minúsculas, para buscar texto sin importar acentos ni mayúsculas
const normalizar = t => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Descarga un archivo CSV. `filas` es una lista de listas (la primera es el encabezado).
// Se agrega el BOM para que Excel respete las tildes, y se antepone ' a los textos que
// empiezan con = + - @ para que Excel no los ejecute como fórmula.
function descargarCSV(nombreArchivo, filas) {
  const celda = v => {
    let t = String(v ?? "");
    if (/^[=+\-@]/.test(t) && isNaN(Number(t))) t = "'" + t;
    return /[";,\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  };
  const texto = "\ufeff" + filas.map(f => f.map(celda).join(";")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  enlace.download = nombreArchivo;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}