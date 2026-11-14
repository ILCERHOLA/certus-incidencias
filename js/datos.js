"use strict";
// ===== Datos: se guardan en el navegador (localStorage) =====
const CLAVE = "certus_incidencias_v01";
let db; // aquí vive toda la información

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(db));
}

async function cargar() {
  try { db = JSON.parse(localStorage.getItem(CLAVE)); } catch { db = null; }
  if (!db || !db.users) await sembrar(); // primera vez: crear datos de ejemplo
}

async function sembrar() {
  db = {
    users: [
      { id: "u1", nombre: "Administrador CERTUS", email: "admin@certus.edu.pe", pass: await hash("Certus2026"), rol: "admin" }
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
    incidencias: [] // se usará en la versión 0.2
  };
  guardar();
}

// Busca un registro por su id: buscar("consultores", "c1")
const buscar = (coleccion, id) => db[coleccion].find(x => x.id === id);