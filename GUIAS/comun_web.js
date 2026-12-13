/* =====================================================================
   COMUN (visor) · contexto de una guía dentro de la web del estudiante
   Toma fecha, horario, tema y unidad desde ../plan.js (lo escribe la
   Planificación General al publicar). Solo lectura: no se edita aquí.
   ver.html?id=2027-1_S05  →  carga 2027-1_S05.js de esta carpeta
   ===================================================================== */
(function () {
  const P = window.PLAN_ESTUDIANTE, X0 = window.CM_TEXTO;
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const id = new URLSearchParams(location.search).get('id') || '';
  const pers = !P ? [] : (P.periodos && P.periodos.length ? P.periodos : [{ id: '', programa: P.programa, unidades: P.unidades, sesiones: P.sesiones }]);
  let per = null, s = null;
  pers.forEach(p => { if (!s) { const x = (p.sesiones || []).find(z => z.archivo === id); if (x) { per = p; s = x; } } });

  const cargarDatos = () => new Promise(res => {
    const sc = document.createElement('script');
    sc.src = encodeURIComponent(id) + '.js?t=' + Date.now();
    sc.onload = () => res((window.GUIAS || {})[id] || null);
    sc.onerror = () => res(null);
    document.head.appendChild(sc);
  });

  let X = null;
  if (s) {
    const f = s.fecha ? (([y, m, d]) => new Date(y, m - 1, d))(s.fecha.split('-').map(Number)) : null;
    const u = (per.unidades || []).find(x => x.id === s.unidad);
    const ln = s.linea && (per.lineas || []).find(l => l.id === s.linea);
    const asig = (ln && ln.nombre) || (P.estudiante && P.estudiante.asignatura) || (per.programa && per.programa.titulo) || 'Clases particulares';
    X = {
      id, n: s.n, sesion: s.n, semana: 0, ses: s, periodo: per.id || '', carpeta: '',
      fechaTexto: f ? String(f.getDate()).padStart(2, '0') + ' de ' + MES[f.getMonth()] + ' de ' + f.getFullYear() : 'Fecha por definir',
      fechaLarga: f ? DIA[f.getDay()] + ' ' + f.getDate() + ' de ' + MES[f.getMonth()] + ' de ' + f.getFullYear() : 'fecha por definir',
      horario: s.inicio ? s.inicio + '-' + s.fin : 'por definir',
      tema: s.tema || '', unidad: u ? u.nombre : '', asignatura: asig,
      estudiante: P.estudiante ? P.estudiante.nombre : '', nombreCorto: P.estudiante ? P.estudiante.nombre.split(' ')[0] : '',
      objetivoPlan: (per.programa && per.programa.objetivo) || '',
      RAs: [], A: { seccion: '' }, P: { identificacion: { nombre: asig, codigo: 'web' } }
    };
  }
  window.COMUN = Object.assign({}, X0, {
    editable: false, X, C: { semestre: X ? X.periodo : '' }, P: X ? X.P : null, A: { seccion: '' },
    ids: () => [], ctx: a => (X && a === id ? X : null),
    imgBase: 'IMG/', urls: { volver: '../index.html#ruta' },
    leerDatos: cargarDatos
  });
})();
