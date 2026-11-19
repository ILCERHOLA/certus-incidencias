"use strict";
// ===== Reglas de negocio: tipos, severidad, estados e índice de riesgo =====
const TIPOS = ["Error de contenido", "Error de formato", "Incumplimiento de plazo",
               "Reproceso / correcciones", "Entregable incompleto", "Comunicación / seguimiento"];
const SEV = { baja: 1, media: 2, alta: 4, critica: 8 };               // puntos por severidad
const SEV_LBL = { baja: "Baja", media: "Media", alta: "Alta", critica: "Crítica" };
const EST = { abierta: "Abierta", correccion: "En corrección", resuelta: "Resuelta" };

// Fecha local en formato AAAA-MM-DD. hoy(3) = hace 3 días
function hoy(dias = 0) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
const fecha = iso => iso ? iso.split("-").reverse().join("/") : "";

// Nombres a partir de los ids
const nombreConsultor = id => (buscar("consultores", id) || { nombre: "(eliminado)" }).nombre;
const nombreDiseno = id => (buscar("disenos", id) || { nombre: "(eliminado)" }).nombre;
const etiquetaEncargo = e => `${nombreConsultor(e.consultorId)} — ${nombreDiseno(e.disenoId)}`;

// Una incidencia llega al consultor y al diseño a través de su encargo
function datosDe(inc) {
  const e = buscar("encargos", inc.encargoId) || {};
  return { consultorId: e.consultorId, disenoId: e.disenoId };
}

// Resume una lista de incidencias: conteos, horas, días de retraso e índice de riesgo
function resumir(lista) {
  const s = { total: lista.length, abiertas: 0, correccion: 0, resueltas: 0, graves: 0,
              horas: 0, retraso: 0, puntos: 0, sev: { baja: 0, media: 0, alta: 0, critica: 0 }, tipos: {} };
  lista.forEach(i => {
    if (i.estado === "abierta") s.abiertas++;
    else if (i.estado === "correccion") s.correccion++;
    else s.resueltas++;
    if (i.severidad === "alta" || i.severidad === "critica") s.graves++;
    s.horas += Number(i.horasReproceso) || 0;
    s.retraso += Number(i.diasRetraso) || 0;
    s.sev[i.severidad]++;
    s.tipos[i.tipo] = (s.tipos[i.tipo] || 0) + 1;
    s.puntos += SEV[i.severidad] * (i.estado === "resuelta" ? 0.5 : 1);   // resueltas cuentan la mitad
  });
  return s;
}

// Nivel de seguimiento según el índice: Normal < 5, Observación 5 a 11, Seguimiento cercano desde 12
function nivel(puntos) {
  if (puntos >= 12) return { clave: "alto",  texto: "Seguimiento cercano" };
  if (puntos >= 5)  return { clave: "medio", texto: "Observación" };
  return { clave: "ok", texto: "Normal" };
}

const badgeSev = s => `<span class="b ${s}">${SEV_LBL[s]}</span>`;
const badgeEst = e => `<span class="b e-${e}">${EST[e]}</span>`;
const badgeNivel = p => { const n = nivel(p); return `<span class="b n-${n.clave}">${n.texto}</span>`; };