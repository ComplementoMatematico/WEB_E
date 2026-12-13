/* =====================================================================
   CONTEXTO DE LA CLASE PARTICULAR para el motor de presentaciones
   ---------------------------------------------------------------------
   El motor de la U arma la portada, el objetivo y la agenda desde la
   carga académica. Aquí esos datos salen de ../plan.js (lo publica la
   Planificación General): fecha, horario, tema, objetivo y agenda de la
   sesión cuyo archivo se llama igual que esta presentación
   (p. ej. 2027-1_S05.html ↔ sesión 2027-1_S05).
   Se carga ANTES de motor/presentacion.js.
   ===================================================================== */
(function () {
  if (window.PRES_META) return;                       // versión exportada (un solo archivo): ya trae todo
  const P = window.PLAN_ESTUDIANTE, CFG = window.CONFIG_PRES || {};
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const main = document.querySelector('main.presentacion');
  const archivo = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  const id = (main && main.dataset.clase) || archivo;
  const m = {
    id, area: CFG.area || '', institucion: CFG.institucion || [], institucionCorta: CFG.institucionCorta || '',
    autor: CFG.autor || '', logos: CFG.logos || [], pie: CFG.pie || '', indice: CFG.indice || [], ra: [], criterios: []
  };
  if (P) {
    const pers = P.periodos && P.periodos.length ? P.periodos : [{ id: '', programa: P.programa, unidades: P.unidades, sesiones: P.sesiones }];
    let per = null, s = null;
    pers.forEach(p => { if (!s) { const x = (p.sesiones || []).find(z => z.archivo === id); if (x) { per = p; s = x; } } });
    const ln = s && s.linea && per && (per.lineas || []).find(l => l.id === s.linea);   // asignatura de la sesión (Cálculo / Álgebra)
    const est = P.estudiante || {}, asig = (ln && ln.nombre) || est.asignatura || (per && per.programa && per.programa.titulo) || 'Clases particulares';
    if (!m.area) m.area = asig + ' · ' + (est.nombre || '').split(' ')[0];
    if (!m.pie) m.pie = asig + ' · ' + (est.nombre || '') + (per ? ' · ' + (per.corto || per.id) : '');
    if (s) {
      const f = s.fecha ? s.fecha.split('-').map(Number) : null;
      const u = (per.unidades || []).find(x => x.id === s.unidad);
      Object.assign(m, {
        tema: s.tema || '', tipo: s.tipo || '', sesion: s.n, unidad: u ? u.nombre : '',
        fechaTexto: f ? f[2] + ' de ' + MES[f[1] - 1] + ' de ' + f[0] : '',
        horario: s.inicio ? s.inicio + '–' + s.fin : '',
        objetivo: s.objetivo || '',
        agenda: (s.agenda || []).filter(a => a.texto)
      });
    }
  }
  window.PRES_META = m;
})();
