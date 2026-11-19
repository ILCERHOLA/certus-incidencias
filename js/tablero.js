"use strict";
// ===== Pantalla: Tablero de control =====
VIEWS.tablero = () => {
  const total = resumir(db.incidencias);

  // Un resumen por cada consultor (sus incidencias llegan a través de los encargos)
  const filasC = db.consultores.map(c => {
    const ids = db.encargos.filter(e => e.consultorId === c.id).map(e => e.id);
    return { c, s: resumir(db.incidencias.filter(i => ids.includes(i.encargoId))) };
  }).sort((a, b) => b.s.puntos - a.s.puntos);

  const enSeguimiento = filasC.filter(x => nivel(x.s.puntos).clave === "alto").length;
  const pendientes = total.abiertas + total.correccion;
  const kpi = (n, l) => `<div class="card kpi"><div class="n">${n}</div><div class="l">${l}</div></div>`;

  // Barras apiladas por severidad, una por consultor
  const maxC = Math.max(1, ...filasC.map(x => x.s.total));
  const barras = filasC.map(({ c, s }) => `
    <div class="bar"><span title="${esc(c.nombre)}">${esc(c.nombre)}</span>
      <div class="t">${Object.keys(SEV).map(k =>
        `<i class="c-${k}" style="width:${s.sev[k] / maxC * 100}%" title="${SEV_LBL[k]}: ${s.sev[k]}"></i>`).join("")}</div>
      <span>${s.total}</span></div>`).join("");

  // Barras por tipo de incidencia
  const maxT = Math.max(1, ...Object.values(total.tipos));
  const porTipo = TIPOS.map(t => `
    <div class="bar"><span title="${t}">${t}</span>
      <div class="t"><i class="c-tipo" style="width:${(total.tipos[t] || 0) / maxT * 100}%"></i></div>
      <span>${total.tipos[t] || 0}</span></div>`).join("");

  // Tabla de prioridad de seguimiento (mayor índice primero)
  const prioridad = filasC.map(({ c, s }) => `
    <tr>
      <td data-l="Consultor">${esc(c.nombre)}</td>
      <td class="num" data-l="Incidencias">${s.total}</td>
      <td class="num" data-l="Pendientes">${s.abiertas + s.correccion}</td>
      <td class="num" data-l="Índice">${s.puntos.toFixed(1)}</td>
      <td data-l="Nivel">${badgeNivel(s.puntos)}</td>
    </tr>`).join("");

  view(encabezado("Tablero de control") + `
    <div class="kpis">
      ${kpi(total.total, "Incidencias registradas")}
      ${kpi(pendientes, "Pendientes (abiertas + en corrección)")}
      ${kpi(total.graves, "Altas y críticas")}
      ${kpi(total.horas, "Horas de reproceso")}
      ${kpi(enSeguimiento, "Consultores en seguimiento cercano")}
    </div>
    <div class="grid2">
      <div class="card"><h2>Incidencias por consultor y severidad</h2>${barras || '<div class="empty">Sin datos</div>'}
        <div class="legend">${Object.keys(SEV).map(k => `<span><i class="c-${k}"></i>${SEV_LBL[k]}</span>`).join("")}</div></div>
      <div class="card"><h2>Incidencias por tipo</h2>${porTipo}</div>
    </div>
    <div class="card" style="margin-top:16px"><h2>Prioridad de seguimiento</h2>
      <div class="tw"><table class="stack">
        <thead><tr><th>Consultor</th><th class="num">Incidencias</th><th class="num">Pendientes</th><th class="num">Índice de riesgo</th><th>Nivel</th></tr></thead>
        <tbody>${prioridad || '<tr><td colspan="5" class="empty">Sin consultores.</td></tr>'}</tbody>
      </table></div>
      <p class="nota">Índice de riesgo = suma de puntos por severidad (baja 1, media 2, alta 4, crítica 8); las incidencias resueltas cuentan la mitad.
        Normal: menos de 5 · Observación: de 5 a 11 · Seguimiento cercano: 12 o más.</p>
    </div>`);
};