"use strict";
// ===== Datos: se guardan en el navegador (localStorage) =====
//
// IMPORTANTE para quien conecte la base de datos:
// TODO el acceso al almacenamiento está en ESTE archivo. Las pantallas solo leen `db`
// y llaman a estas funciones. Para pasar a una base de datos hay que reemplazar únicamente:
//   cargar()      -> leer las colecciones desde la base y llenar `db`
//   agregar()     -> insertar un registro
//   actualizar()  -> modificar un registro
//   quitar()      -> eliminar un registro
//   sembrar()     -> datos de ejemplo de la primera vez
// Colecciones: users, consultores, disenos, encargos, incidencias.
const CLAVE = "certus_incidencias_v01";
let db; // aquí vive toda la información

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(db));
}

// --- Operaciones sobre los registros (las usan todas las pantallas) ---
function agregar(coleccion, registro) {
  db[coleccion].push(registro);
  guardar();
  return registro;
}
function actualizar(coleccion, registro, cambios) {
  Object.assign(registro, cambios);
  guardar();
}
function quitar(coleccion, id) {
  db[coleccion] = db[coleccion].filter(x => x.id !== id);
  guardar();
}
// Busca un registro por su id: buscar("consultores", "c1")
const buscar = (coleccion, id) => db[coleccion].find(x => x.id === id);

async function cargar() {
  try { db = JSON.parse(localStorage.getItem(CLAVE)); } catch { db = null; }
  if (!db || !db.users) { await sembrar(); return; }
  // Datos guardados con la versión 0.1: se agrega lo nuevo sin perder nada
  if (!db.encargos) {
    db.encargos = [];
    db.incidencias = db.incidencias || [];
    ejemplos();
    guardar();
  }
}

async function sembrar() {
  db = {
    users: [
      { id: "u1", nombre: "Administrador CERTUS", email: "admin@certus.edu.pe", pass: "1ba1282610d89393a9740b6612cac482a61ce329f44de0b46ccd8541e2049737", rol: "admin" }
    ],
    consultores: [
      { id: "c1", nombre: "Ana Torres Quispe",      email: "ana.torres@consultora.pe",      empresa: "EduDiseño SAC",      activo: true },
      { id: "c2", nombre: "Luis Ramírez Soto",      email: "luis.ramirez@consultora.pe",    empresa: "Independiente",      activo: true },
      { id: "c3", nombre: "María Fernández Ruiz",   email: "maria.fernandez@consultora.pe", empresa: "Aula Creativa EIRL", activo: true }
    ],
    disenos: [
      { id: "d1", nombre: "Fundamentos de Programación", carrera: "Desarrollo de Software",     estado: "En curso" },
      { id: "d2", nombre: "Contabilidad General",        carrera: "Contabilidad",               estado: "En curso" },
      { id: "d3", nombre: "Gestión de Proyectos TI",     carrera: "Administración de Sistemas", estado: "Entregado" }
    ],
    encargos: [],
    incidencias: []
  };
  ejemplos();
  guardar();
}

// Encargos e incidencias de ejemplo (solo si existen los consultores y diseños de ejemplo)
function ejemplos() {
  const hay = (col, ids) => ids.every(i => db[col].some(x => x.id === i));
  if (!hay("consultores", ["c1", "c2", "c3"]) || !hay("disenos", ["d1", "d2", "d3"])) return;
  db.encargos = [
    { id: "e1", consultorId: "c1", disenoId: "d1", fecha: hoy(40), creadoPor: "u1" },
    { id: "e2", consultorId: "c2", disenoId: "d2", fecha: hoy(35), creadoPor: "u1" },
    { id: "e3", consultorId: "c3", disenoId: "d3", fecha: hoy(30), creadoPor: "u1" },
    { id: "e4", consultorId: "c1", disenoId: "d2", fecha: hoy(45), creadoPor: "u1" }
  ];
  const inc = (encargoId, dias, tipo, severidad, estado, horasReproceso, diasRetraso, descripcion) =>
    db.incidencias.push({ id: uid("i"), encargoId, fecha: hoy(dias), tipo: TIPOS[tipo], severidad, estado,
                          horasReproceso, diasRetraso, descripcion, registradoPor: "u1" });
  inc("e1", 3,  0, "alta",    "abierta",    6, 0, "Errores conceptuales en la unidad 2 (variables y tipos de datos).");
  inc("e1", 10, 2, "media",   "correccion", 4, 3, "Entrega de la unidad 3 con 3 días de retraso.");
  inc("e1", 1,  4, "critica", "abierta",   12, 5, "Faltan las evaluaciones de las unidades 4 y 5.");
  inc("e4", 20, 1, "alta",    "resuelta",   5, 0, "Formato de diapositivas distinto a la plantilla institucional.");
  inc("e2", 6,  3, "alta",    "correccion", 8, 2, "Correcciones solicitadas en tres rondas, aún sin cerrar.");
  inc("e2", 2,  5, "media",   "abierta",    0, 0, "No responde al seguimiento semanal.");
  inc("e3", 15, 1, "baja",    "resuelta",   1, 0, "Tipografía distinta en la unidad 1.");
  inc("e3", 4,  0, "baja",    "abierta",    2, 0, "Faltas de ortografía en los recursos de la unidad 2.");
}