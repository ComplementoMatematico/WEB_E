/* =========================================================
   PLATAFORMA DEL ESTUDIANTE
   ---------------------------------------------------------
   · plan.js   → planificación (la escribe la Planificación
                 General del profe al apretar "Publicar").
   · config.js → conexión de "Dudas" con Google Apps Script.
   No necesitas editar este archivo.
   ========================================================= */
(function () {
  "use strict";

  const P = window.PLAN_ESTUDIANTE || null;
  const C = window.CONFIG_WEB || {};
  const CORREO = C.correoProfesor || "complemento.matematico.cm@gmail.com";
  const LS = "cm_dudas_" + (C.alumno || "web");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const hoy = () => ymd(new Date());
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MC = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const TIPO = { T: "Teórica", P: "Práctica", EV: "Evaluación", RET: "Retroalimentación", REP: "Repaso" };
  const ESTADO = { realizada: "✓ Vista", proxima: "★ Próxima", programada: "Programada", por_confirmar: "Por confirmar", sin_fecha: "Fecha por definir" };
  const fLarga = s => { const d = parseD(s); return DIAS[d.getDay()] + " " + d.getDate() + " de " + MESES[d.getMonth()]; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* Períodos: cada semestre (2026-2, 2027-1…) o programa con fechas tiene su propio plan.
     TODAS = sesiones de todos los períodos (próxima clase, calendario, dudas);
     PA = período que se está mirando en "Mi ruta" y en el avance. */
  const PERS = !P ? [] : (P.periodos && P.periodos.length ? P.periodos
    : [{ id: "", corto: "", nombre: "", programa: P.programa, unidades: P.unidades, sesiones: P.sesiones, pausas: P.pausas, feriados: P.feriados }]);
  PERS.forEach(p => {
    // una unidad sin clases en este período no se muestra (p. ej. la que pasó entera al semestre siguiente)
    p.unidades = (p.unidades || []).filter(u => (p.sesiones || []).some(s => s.unidad === u.id));
    p.U = {}; p.unidades.forEach((u, i) => p.U[u.id] = Object.assign({ idx: i }, u));
    (p.sesiones || []).forEach(s => { s.per = p; s.key = (p.id ? p.id + "-" : "") + s.n; s.u = p.U[s.unidad] || null; });
  });
  const TODAS = PERS.reduce((a, p) => a.concat(p.sesiones || []), []);

  /* La página es estática: plan.js trae los estados del día en que se publicó.
     Para que la "próxima clase" y la "próxima evaluación" avancen solas con la fecha,
     se recalculan aquí con la hora actual. (Lo ya registrado como vista ✓ se respeta.)
     Para probar otra fecha: ?hoy=2026-12-20 */
  (function estadosAlDia() {
    const qh = new URLSearchParams(location.search).get("hoy");
    const ahora = qh && /^\d{4}-\d{2}-\d{2}$/.test(qh) ? new Date(qh + "T12:00:00") : new Date();
    const termino = s => new Date(s.fecha + "T" + (s.fin || s.inicio || "23:59") + ":00");
    let prox = null, proxEv = null;
    TODAS.filter(s => s.fecha).sort((a, b) => (a.fecha + (a.inicio || "")).localeCompare(b.fecha + (b.inicio || ""))).forEach(s => {
      if (s.estado === "proxima") s.estado = "programada";
      s.proximaEval = false;
      const paso = termino(s) < ahora;
      if (paso && s.estado === "programada") s.estado = s.asinc ? "realizada" : "por_confirmar";   // ya pasó: se confirma al volver a publicar
      if (!paso && s.estado === "programada") {
        if (s.asinc) { if (!proxEv) proxEv = s; } else if (!prox) prox = s;
      }
    });
    if (prox) prox.estado = "proxima";
    if (proxEv) proxEv.proximaEval = true;
  })();
  let PA = PERS.find(p => p.id === (P && P.periodoActual)) || PERS[PERS.length - 1] || null;
  let U = PA ? PA.U : {}, ses = PA ? PA.sesiones : [];
  const porKey = k => TODAS.find(s => s.key === String(k));
  const colorDe = s => (s.u && s.u.color) || "#64748b";
  const nombrePer = p => p ? (p.programaEspecial ? "Programa " + (p.corto || "") : "Semestre " + p.id) : "";

  /* Varias asignaturas en un mismo programa (p. ej. Cálculo y Álgebra) y evaluaciones asincrónicas */
  PERS.forEach(p => { p.L = {}; (p.lineas || []).forEach(l => p.L[l.id] = l); (p.sesiones || []).forEach(s => { s.ln = s.linea ? p.L[s.linea] || null : null; }); });
  const multi = () => !!(PA && PA.lineas && PA.lineas.length);
  let lineaSel = "";                                        // filtro de asignatura en "Mi ruta"
  const lineaChip = s => s.ln ? '<span class="tag-linea" style="--lc:' + esc(s.ln.color) + '">' + esc(s.ln.nombre) + "</span>" : "";
  // "Cálculo · clase 5 de 22" · "Álgebra · evaluación 3 de 11" · o "Clase 5 de 26" si hay una sola asignatura
  const rotulo = s => s.ln && s.nl ? esc(s.ln.nombre) + " · " + (s.asinc ? "evaluación " : "clase ") + s.nl + " de " + s.totl : "Clase " + s.n + " de " + s.per.sesiones.length;
  const horaDe = s => s.asinc ? (s.ventana || "evaluación asincrónica") : esc(s.inicio) + " – " + esc(s.fin) + " hrs";

  function math(el) {
    if (!el) return;
    const run = () => window.renderMathInElement && window.renderMathInElement(el, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\[", right: "\\]", display: true }, { left: "$", right: "$", display: false }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false
    });
    if (window.renderMathInElement) run(); else window.addEventListener("load", run, { once: true });
  }

  /* ============ encabezado ============ */
  if (P) {
    $$("[data-nombre]").forEach(el => el.textContent = P.estudiante.nombre);
    $$("[data-asignatura]").forEach(el => el.textContent = P.estudiante.asignatura || P.programa.titulo);
    document.title = "Clases Particulares · " + P.estudiante.nombre + " — Prof. Bastiani Calabrano";
    const f = $("#footerGenerado"); if (f) f.textContent = "Planificación actualizada el " + P.generado.replace("T", " a las ");
    // enlace al programa de estudio, si el profe lo completó (objetivos por asignatura o descripción)
    if (PERS.some(p => (p.lineas && p.lineas.length) || (p.info && p.info.descripcion))) $$("[data-prog]").forEach(a => a.hidden = false);
  }

  /* ============ próxima clase ============ */
  let cdTimer = null;
  function renderProxima() {
    const box = $("#nextBody");
    if (!P) { box.innerHTML = '<p class="next-empty">Tu planificación aparecerá aquí muy pronto.</p>'; return; }
    const t = hoy();
    // la próxima CLASE en vivo (las evaluaciones asincrónicas van aparte, abajo)
    const s = TODAS.find(x => x.estado === "proxima" && !x.asinc) || TODAS.find(x => x.fecha && x.fecha >= t && x.estado !== "realizada" && !x.asinc);
    const ev = TODAS.find(x => x.proximaEval) || TODAS.find(x => x.asinc && x.fecha && x.fecha >= t && x.estado !== "realizada");
    let evHtml = ev ? '<div class="next-eval"><span class="ne-ico">📝</span><div><small>Próxima evaluación asincrónica' + (ev.ln ? " · " + esc(ev.ln.nombre) : "") + "</small>" +
      "<b>" + cap(fLarga(ev.fecha)) + " · " + esc(ev.ventana || "máx. 2 h") + "</b><span>" + (esc(ev.tema) || "Tema por confirmar") + "</span></div></div>" : "";
    // evaluaciones con la fecha por confirmar
    evHtml = TODAS.filter(x => x.porConfirmar && !x.fecha).map(x => '<div class="next-eval"><span class="ne-ico">🕒</span><div><small>Fecha por confirmar' + (x.ln ? " · " + esc(x.ln.nombre) : "") + "</small><b>" + esc(x.tema) + "</b></div></div>").join("") + evHtml;
    if (!s) {
      box.innerHTML = '<p class="next-empty">No hay clases programadas por ahora. Si quieres agendar, escríbeme por la sección <b>Dudas</b>.</p>' + evHtml;
      return;
    }
    const u = s.u;
    box.innerHTML =
      '<p class="next-date">' + cap(fLarga(s.fecha)) + '</p>' +
      '<p class="next-time">' + esc(s.inicio) + " – " + esc(s.fin) + " hrs · " + rotulo(s) + (PERS.length > 1 ? " · " + esc(nombrePer(s.per)) : "") + "</p>" +
      '<div id="countdown"></div>' +
      '<p class="next-topic">' + (esc(s.tema) || "Tema por confirmar") + "</p>" +
      (s.objetivo ? '<p class="next-obj">🎯 ' + esc(s.objetivo) + "</p>" : "") +
      '<div class="next-chips">' + (s.ln ? '<span class="next-chip ln" style="--lc:' + esc(s.ln.color) + '">' + esc(s.ln.nombre) + "</span>" : "") + (u ? '<span class="next-chip">' + esc(u.nombre) + "</span>" : "") + '<span class="next-chip">' + (TIPO[s.tipo] || s.tipo) + "</span></div>" +
      '<div class="next-actions"><button class="btn-light gold" type="button" data-duda-sesion="' + s.key + '">💬 Preguntar sobre esta clase</button>' +
      '<button class="btn-light" type="button" data-ics="' + s.key + '">📅 Agregar al calendario</button>' +
      recursos(s, "btn-light") +
      (s.material && s.material.length ? '<a class="btn-light" href="' + esc(s.material[0].url) + '" target="_blank" rel="noopener">📎 ' + esc(s.material[0].titulo || "Material") + "</a>" : "") + "</div>" + evHtml;
    const target = new Date(s.fecha + "T" + (s.inicio || "00:00") + ":00");
    const end = new Date(s.fecha + "T" + (s.fin || s.inicio || "00:00") + ":00");
    const tick = () => {
      const el = $("#countdown"); if (!el) return clearInterval(cdTimer);
      const now = new Date(), ms = target - now;
      if (now >= target && now <= end) { el.innerHTML = '<span class="cd-live">¡La clase está en curso!</span>'; return; }
      if (ms <= 0) { el.innerHTML = ""; return; }
      const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      el.innerHTML = '<div class="countdown"><div class="cd-box"><b>' + d + '</b><span>días</span></div><div class="cd-box"><b>' + pad(h) + '</b><span>horas</span></div><div class="cd-box"><b>' + pad(m) + "</b><span>min</span></div></div>";
    };
    tick(); clearInterval(cdTimer); cdTimer = setInterval(tick, 30000);
  }

  // Guía y presentación de la clase (las crea el profe; aparecen cuando existen)
  function recursos(s, cls) {
    if (!s.archivo) return "";
    return (s.guia ? '<a class="' + cls + '" href="GUIAS/ver.html?id=' + encodeURIComponent(s.archivo) + '" target="_blank" rel="noopener">📄 Guía de la clase</a>' : "") +
      (s.pres ? '<a class="' + cls + '" href="PRESENTACIONES/' + encodeURIComponent(s.archivo) + '.html" target="_blank" rel="noopener">▶ Presentación</a>' : "");
  }

  /* ============ avance ============ */
  function renderAvance() {
    if (!P || !PA) return;
    const total = ses.length, hechas = ses.filter(s => s.estado === "realizada").length;
    const pct = total ? Math.round(hechas / total * 100) : 0;
    const eb = $("#progressCard .dash-eyebrow"); if (eb) eb.textContent = "Tu avance" + (PA.id ? " · " + nombrePer(PA) : "");
    $("#ringPct").textContent = pct + "%";
    $("#ringTxt").textContent = hechas + " de " + total + (multi() ? " actividades" : " clases");
    requestAnimationFrame(() => { $("#ringFg").style.strokeDashoffset = String(314.16 * (1 - pct / 100)); });
    if (multi()) {        // una barra por asignatura: clases y evaluaciones
      $("#unitMini").innerHTML = PA.lineas.map(l => {
        const de = ses.filter(s => s.linea === l.id), cl = de.filter(s => !s.asinc), evs = de.filter(s => s.asinc);
        const d = de.filter(s => s.estado === "realizada").length;
        return '<li class="um-linea"><i style="background:' + esc(l.color) + '"></i><span>' + esc(l.nombre) + "</span><small>" + d + "/" + de.length + "</small>" +
          '<div class="um-bar"><span style="width:' + (de.length ? d / de.length * 100 : 0) + "%;background:" + esc(l.color) + '"></span></div>' +
          '<em>' + cl.filter(s => s.estado === "realizada").length + "/" + cl.length + " clases · " + evs.filter(s => s.estado === "realizada").length + "/" + evs.length + " evaluaciones</em></li>";
      }).join("");
      return;
    }
    $("#unitMini").innerHTML = PA.unidades.map(u => {
      const n = ses.filter(s => s.unidad === u.id).length, d = ses.filter(s => s.unidad === u.id && s.estado === "realizada").length;
      return '<li><i style="background:' + u.color + '"></i><span>' + esc(u.nombre) + "</span><small>" + d + "/" + n + '</small><div class="um-bar"><span style="width:' + (n ? d / n * 100 : 0) + "%;background:" + u.color + '"></span></div></li>';
    }).join("");
  }

  /* ============ ruta de aprendizaje ============ */
  let filtro = "proximas", unidadSel = null, limite = 8;
  function renderPeriodos() {
    const box = $("#perTabs"); if (!box) return;
    if (!PA || !PA.id) { box.hidden = true; return; }
    box.hidden = false;
    const t = hoy();
    box.innerHTML = PERS.map(p => {
      const est = p.desde <= t && t <= p.hasta ? "en curso" : p.hasta < t ? "terminado" : "próximo";
      return '<button type="button" role="tab" class="per-tab' + (p === PA ? " is-active" : "") + '" aria-selected="' + (p === PA) + '" data-per="' + esc(p.id) + '">' +
        "<b>" + esc(p.programaEspecial ? p.corto : p.id) + "</b><small>" + esc(p.programaEspecial ? "programa" : (p.nombre || "").replace(/ \d{4}$/, "")) + " · " + est + "</small></button>";
    }).join("");
  }
  function renderUnidades() {
    if (!P || !PA) return;
    renderPeriodos();
    const pg = PA.programa || {};
    $("#rutaObjetivo").textContent = pg.objetivo || pg.titulo || "Tu planificación clase a clase.";
    const bl = pg.bloques || [];
    $("#rutaHorario").textContent = multi() && bl.length
      ? "🕑 " + bl.filter(b => !b.asinc).length + " clases en vivo y " + bl.filter(b => b.asinc).length + " evaluaciones asincrónicas por semana · " + fLarga(pg.inicio) + " → " + fLarga(pg.fin) + " · horario completo en 📘 Programa"
      : "🕑 " + (pg.horario || "") + " · " + (pg.frecuencia || "") + (pg.inicio && pg.fin && PA.id ? " · " + nombrePer(PA) + ": " + fLarga(pg.inicio) + " → " + fLarga(pg.fin) : (pg.fin ? " · hasta el " + fLarga(pg.fin) : ""));
    // filtro por asignatura (solo si el programa tiene varias)
    let pills = $("#lineaPills");
    if (multi()) {
      if (!pills) { pills = document.createElement("div"); pills.id = "lineaPills"; pills.className = "linea-pills"; pills.setAttribute("role", "tablist"); $("#unitsTrack").before(pills); }
      pills.innerHTML = [{ id: "", nombre: "Todas" }].concat(PA.lineas).map(l => '<button type="button" role="tab" class="lp' + (lineaSel === l.id ? " is-active" : "") + '" data-linea="' + esc(l.id) + '"' + (l.color ? ' style="--lc:' + esc(l.color) + '"' : "") + ">" + (l.color ? "<i></i>" : "") + esc(l.nombre) + "</button>").join("");
    } else if (pills) pills.remove();
    const nUni = {};
    $("#unitsTrack").innerHTML = PA.unidades.map(u => {
      const k = u.linea || ""; nUni[k] = (nUni[k] || 0) + 1;
      if (lineaSel && u.linea !== lineaSel) return "";
      const lst = ses.filter(s => s.unidad === u.id), d = lst.filter(s => s.estado === "realizada").length;
      const est = lst.length && d === lst.length ? ["done", "Completada"] : (d > 0 || lst.some(s => s.estado === "proxima" || s.estado === "por_confirmar")) ? ["now", "En curso"] : ["next", "Próximamente"];
      const ln = u.linea && PA.L[u.linea];
      return '<button class="unit-step' + (unidadSel === u.id ? " is-selected" : "") + '" style="--uc:' + u.color + '" data-unidad="' + u.id + '" role="listitem" title="' + esc(u.descripcion || "") + '">' +
        '<span class="unit-num">' + (ln ? esc(ln.nombre.split(" ")[0]).toUpperCase() + " · " : "") + "UNIDAD " + nUni[k] + "</span><h4>" + esc(u.nombre) + '</h4><span class="unit-state ' + est[0] + '">' + est[1] + "</span>" +
        '<div class="unit-bar"><span style="width:' + (lst.length ? d / lst.length * 100 : 0) + '%"></span></div><div class="unit-count">' + d + " / " + lst.length + " sesiones</div></button>";
    }).join("");
  }
  function renderTimeline() {
    const ol = $("#timeline");
    if (!P) { ol.innerHTML = '<li class="empty-state">Aún no hay planificación publicada.</li>'; return; }
    let lst = ses.slice();
    if (lineaSel) lst = lst.filter(s => s.linea === lineaSel);
    if (unidadSel) lst = lst.filter(s => s.unidad === unidadSel);
    if (filtro === "proximas") lst = lst.filter(s => s.estado === "proxima" || s.estado === "programada" || s.estado === "sin_fecha");
    if (filtro === "realizadas") lst = lst.filter(s => s.estado === "realizada").reverse();
    const total = lst.length; lst = lst.slice(0, limite);
    let html = unidadSel ? '<p class="unit-filter-note">Mostrando solo <b>' + esc(U[unidadSel].nombre) + '</b> · <button type="button" data-quitar-unidad>ver todas</button></p>' : "";
    // pausas visibles entre sesiones (solo en "próximas")
    const pausas = filtro !== "realizadas" ? (PA.pausas || []).slice() : [];
    lst.forEach((s, i) => {
      while (pausas.length && s.fecha && pausas[0].desde <= s.fecha) { const p = pausas.shift(); html += '<li class="tl-off">⏸ Pausa: ' + esc(p.motivo || "sin clases") + " (" + fLarga(p.desde) + " → " + fLarga(p.hasta) + ")</li>"; }
      const d = s.fecha ? parseD(s.fecha) : null, u = U[s.unidad];
      html += '<li class="tl-item ' + s.estado + (s.asinc ? " asinc" : "") + '" style="--uc:' + colorDe(s) + ";animation-delay:" + Math.min(i * 40, 300) + 'ms"><span class="tl-dot"></span><div class="tl-card">' +
        '<div class="tl-date">' + (d ? '<span class="d">' + d.getDate() + '</span><span class="m">' + MC[d.getMonth()] + '</span><span class="w">' + DIAS[d.getDay()].slice(0, 3) + " " + (s.asinc ? "📝" : esc(s.inicio)) + "</span>" : '<span class="sf">Por definir</span>') + "</div>" +
        '<div><div class="tl-head"><span class="tl-n">' + (s.ln && s.nl ? (s.asinc ? "Ev " : "#") + s.nl : "#" + s.n) + "</span>" + lineaChip(s) +
        '<span class="tag-tipo ' + s.tipo + '">' + (s.asinc ? "Evaluación asincrónica" : (TIPO[s.tipo] || s.tipo)) + "</span>" + (u ? '<span class="tag-unidad">' + esc(u.nombre) + "</span>" : "") + '<span class="tag-estado ' + s.estado + '">' + (s.asinc && s.estado === "realizada" ? "✓ Rendida" : (ESTADO[s.estado] || s.estado)) + "</span></div>" +
        "<h4>" + (esc(s.tema) || '<span class="tl-pend">Tema por confirmar</span>') + "</h4>" + (s.asinc ? '<p class="tl-plazo">⏱ ' + esc(s.ventana || "máx. 2 h") + " · envía tus respuestas por la sección Dudas</p>" : "") + (s.objetivo ? '<p class="tl-obj">🎯 ' + esc(s.objetivo) + "</p>" : "") +
        ((s.material && s.material.length) || s.guia || s.pres ? '<div class="tl-mat">' + recursos(s, "") + (s.material || []).map(m => '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">📎 ' + esc(m.titulo || "Material") + "</a>").join("") + "</div>" : "") +
        '<button class="tl-ask" type="button" data-duda-sesion="' + s.key + '">💬 Tengo una duda de esta clase</button></div></div></li>';
    });
    if (!lst.length) html += '<li class="empty-state">' + (filtro === "realizadas" ? "Aún no hay clases realizadas en esta vista." : "No hay clases pendientes en esta vista. ¡Vas al día! 🎉") + "</li>";
    if (total > limite) html += '<li><button class="btn-ghost tl-more" type="button" data-mas>Ver ' + Math.min(8, total - limite) + " más (" + (total - limite) + " restantes)</button></li>";
    ol.innerHTML = html;
  }
  document.addEventListener("click", e => {
    const f = e.target.closest("[data-filtro]");
    if (f) { filtro = f.dataset.filtro; limite = 8; $$("[data-filtro]").forEach(b => b.classList.toggle("is-active", b === f)); renderTimeline(); return; }
    const u = e.target.closest("[data-unidad]");
    if (u) { unidadSel = unidadSel === u.dataset.unidad ? null : u.dataset.unidad; limite = 50; if (unidadSel) { filtro = "todas"; $$("[data-filtro]").forEach(b => b.classList.toggle("is-active", b.dataset.filtro === "todas")); } renderUnidades(); renderTimeline(); return; }
    if (e.target.closest("[data-quitar-unidad]")) { unidadSel = null; limite = 8; renderUnidades(); renderTimeline(); return; }
    if (e.target.closest("[data-mas]")) { limite += 8; renderTimeline(); return; }
    const lp = e.target.closest("#lineaPills [data-linea]");
    if (lp) { lineaSel = lp.dataset.linea; unidadSel = null; limite = 8; renderUnidades(); renderTimeline(); return; }
    const pe = e.target.closest("#perTabs [data-per]");
    if (pe) { const p = PERS.find(x => x.id === pe.dataset.per); if (p && p !== PA) { PA = p; U = p.U; ses = p.sesiones; unidadSel = null; lineaSel = ""; limite = 8; renderAvance(); renderUnidades(); renderTimeline(); } return; }
    const ic = e.target.closest("[data-ics]");
    if (ic) { const s = porKey(ic.dataset.ics); if (s) descargarIcs([s]); return; }
    const ds = e.target.closest("[data-duda-sesion]");
    if (ds) { abrirDudas(ds.dataset.dudaSesion); return; }
  });

  /* ============ calendario ============ */
  let calMes = null, calSel = null;
  function renderCal() {
    const grid = $("#calGrid"); if (!grid) return;
    const porDia = {}; TODAS.forEach(s => { if (s.fecha) (porDia[s.fecha] = porDia[s.fecha] || []).push(s); });
    const off = {};
    PERS.forEach(per => {
      (per.feriados || []).forEach(f => off[f.fecha] = f.nombre);
      (per.pausas || []).forEach(p => { for (let d = parseD(p.desde); ymd(d) <= p.hasta; d.setDate(d.getDate() + 1)) off[ymd(d)] = p.motivo || "Pausa"; });
    });
    if (!calMes) { const prox = TODAS.find(s => s.estado === "proxima"); calMes = (prox ? prox.fecha : hoy()).slice(0, 7); }
    const [y, m] = calMes.split("-").map(Number);
    $("#calTitle").textContent = MESES[m - 1] + " " + y;
    const first = new Date(y, m - 1, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    let h = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map(d => '<div class="cal-dn">' + d + "</div>").join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (i === 35 && d.getMonth() !== m - 1) break;
      const k = ymd(d), lst = porDia[k] || [];
      const cls = ["cal-day"];
      if (d.getMonth() !== m - 1) cls.push("out");
      if (k === hoy()) cls.push("today");
      if (lst.length) cls.push("has");
      if (lst.some(s => s.estado === "proxima")) cls.push("next");
      else if (lst.length && lst.every(s => s.estado === "realizada")) cls.push("done");
      if (!lst.length && off[k]) cls.push("off");
      if (k === calSel) cls.push("sel");
      h += '<button type="button" class="' + cls.join(" ") + '"' + (lst.length ? ' data-dia="' + k + '"' : " tabindex=\"-1\"") + ' title="' + esc(off[k] || lst.map(s => s.tema).join(" · ")) + '"' + (lst.length ? ' style="--uc:' + colorDe(lst[0]) + '"' : "") + ">" + d.getDate() +
        (lst.length ? '<span class="cd-dots">' + lst.map(() => "<i></i>").join("") + "</span>" : "") + "</button>";
    }
    grid.innerHTML = h;
    const det = $("#calDetail");
    det.innerHTML = calSel && porDia[calSel] ? porDia[calSel].map(s => '<div class="cdd' + (s.asinc ? " asinc" : "") + '" style="--uc:' + colorDe(s) + '"><small>' + cap(fLarga(s.fecha)) + " · " + horaDe(s) + " · " + (s.asinc && s.estado === "realizada" ? "✓ Rendida" : (ESTADO[s.estado] || "")) + "</small><b>" + (s.ln ? esc(s.ln.nombre) + " · " : "") + (s.asinc ? "📝 " : "#" + (s.nl || s.n) + " ") + (esc(s.tema) || "Tema por confirmar") + "</b>" + (s.objetivo ? esc(s.objetivo) : "") +
      (s.guia || s.pres ? '<span class="cdd-rec">' + recursos(s, "") + "</span>" : "") + "</div>").join("") : "";
  }
  $("#calGrid") && $("#calGrid").addEventListener("click", e => { const b = e.target.closest("[data-dia]"); if (!b) return; calSel = calSel === b.dataset.dia ? null : b.dataset.dia; renderCal(); });
  const moverMes = n => { const [y, m] = calMes.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); calMes = d.getFullYear() + "-" + pad(d.getMonth() + 1); calSel = null; renderCal(); };
  $("#calPrev") && $("#calPrev").addEventListener("click", () => moverMes(-1));
  $("#calNext") && $("#calNext").addEventListener("click", () => moverMes(1));

  /* ============ cambios de horario (los registra la planificación al mover o cancelar) ============ */
  (function renderCambios() {
    const box = $("#cambiosHorario"); if (!box) return;
    const lst = PERS.reduce((a, p) => a.concat(p.cambiosHorario || []), []).sort((a, b) => b.registrado.localeCompare(a.registrado));
    if (!lst.length) return;
    const corta = f => { const d = parseD(f); return DIAS[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + MC[d.getMonth()]; };
    const lugar = x => x && x.fecha ? corta(x.fecha) + " · " + esc(x.ventana || x.inicio + " hrs") : "fecha por confirmar";
    const item = c => '<li><span class="ch-reg">' + corta(c.registrado) + '</span><div><b>' + esc(c.que) + '</b><span class="ch-mov"><s>' + lugar(c.antes) + "</s> → <strong>" + (c.estado === "cancelada" ? "cancelada" : lugar(c.ahora)) + "</strong></span></div></li>";
    const N = 4;
    box.innerHTML = "<h4>🔄 Cambios de horario</h4><ul>" + lst.slice(0, N).map(item).join("") + "</ul>" +
      (lst.length > N ? "<details><summary>Ver cambios anteriores (" + (lst.length - N) + ")</summary><ul>" + lst.slice(N).map(item).join("") + "</ul></details>" : "");
    box.hidden = false;
  })();

  /* ============ .ics (agregar al calendario del celular) ============ */
  function descargarIcs(lista) {
    lista = lista.filter(s => s.fecha && s.inicio);
    if (!lista.length) return;
    const f = (d, t) => d.replace(/-/g, "") + "T" + t.replace(":", "") + "00";
    const now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Complemento Matematico//Clases//ES", "CALSCALE:GREGORIAN"];
    lista.forEach(s => L.push("BEGIN:VEVENT", "UID:cm-" + (C.alumno || "web") + "-" + s.fecha + "-" + s.n + "@complementomatematico", "DTSTAMP:" + now,
      "DTSTART:" + f(s.fecha, s.inicio), "DTEND:" + f(s.fecha, s.fin || s.inicio), "SUMMARY:" + ((s.asinc ? "Evaluación asincrónica" : "Clase particular") + (s.ln ? " de " + s.ln.nombre : " #" + s.n) + " · " + (s.tema || "")).replace(/[,;]/g, " ").slice(0, 90),
      "DESCRIPTION:" + ((s.objetivo || "") + " Prof. Bastiani Calabrano").replace(/[,;\n]/g, " "), "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", "DESCRIPTION:Clase en 30 minutos", "END:VALARM", "END:VEVENT"));
    L.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    a.download = lista.length === 1 ? "clase_" + lista[0].fecha + ".ics" : "mis_clases.ics";
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
  }
  $("#btnIcs") && $("#btnIcs").addEventListener("click", () => descargarIcs(TODAS.filter(s => s.fecha && s.fecha >= hoy() && s.estado !== "realizada")));

  /* ============ resaltar sección actual en la navegación ============ */
  const links = $$(".topnav-links a");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
    ["proxima", "ruta", "calendario", "material"].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* =========================================================
     DUDAS
     ========================================================= */
  const drawer = $("#dudasDrawer"), scrim = $("#dudasScrim"), form = $("#dudaForm");
  const MAX_ARCH = 6, MAX_PDF = 8 * 1024 * 1024, MAX_LADO = 1700;
  let archivos = [];   // {id, nombre, tipo, base64, preview, bytes, listo}
  let ultimoFoco = null;

  const historial = () => { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) { return []; } };
  const guardarHist = h => localStorage.setItem(LS, JSON.stringify(h.slice(0, 60)));
  const vistas = () => { try { return JSON.parse(localStorage.getItem(LS + "_vistas") || "[]"); } catch (e) { return []; } };

  function abrirDudas(nSesion) {
    ultimoFoco = document.activeElement;
    drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false");
    scrim.hidden = false; document.body.classList.add("dudas-open");
    $$("[data-abrir-dudas]").forEach(b => b.setAttribute("aria-expanded", "true"));
    if (nSesion) { cambiarTab("nueva"); $("#fClase").value = "s" + nSesion; if (!$("#fAsunto").value) $("#fAsunto").focus(); }
    setTimeout(() => { const f = drawer.querySelector(".drawer-panel.is-active input:not([type=file]), .drawer-panel.is-active textarea"); if (f && !nSesion) f.focus(); }, 380);
  }
  function cerrarDudas() {
    drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true");
    scrim.hidden = true; document.body.classList.remove("dudas-open");
    $$("[data-abrir-dudas]").forEach(b => b.setAttribute("aria-expanded", "false"));
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }
  $$("[data-abrir-dudas]").forEach(b => b.addEventListener("click", () => abrirDudas()));
  $("#dudasCerrar").addEventListener("click", cerrarDudas);
  scrim.addEventListener("click", cerrarDudas);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("is-open")) cerrarDudas(); });
  if (location.hash === "#dudas") abrirDudas();

  function cambiarTab(t) {
    $$(".drawer-tab").forEach(b => b.classList.toggle("is-active", b.dataset.dtab === t));
    $$(".drawer-panel").forEach(p => p.classList.toggle("is-active", p.dataset.dpanel === t));
    if (t === "mias") { renderMias(); sincronizar(); }
  }
  $$(".drawer-tab").forEach(b => b.addEventListener("click", () => cambiarTab(b.dataset.dtab)));

  // modo de envío
  if (!C.appsScriptUrl) {
    const n = $("#dudasModo"); n.hidden = false;
    n.innerHTML = "El envío directo aún no está activo. Al enviar se abrirá tu correo con la duda lista para <b>" + esc(CORREO) + "</b> (adjunta tú las imágenes).";
  }

  // datos recordados
  const rec = JSON.parse(localStorage.getItem(LS + "_yo") || "{}");
  $("#fNombre").value = rec.nombre || (P ? P.estudiante.nombre : "");
  $("#fCorreo").value = rec.correo || "";

  // selector de clase: las 3 últimas vistas, la próxima y las 3 siguientes
  (function opcionesClase() {
    const sel = $("#fClase");
    const hechas = TODAS.filter(s => s.estado === "realizada" || s.estado === "por_confirmar").slice(-3);
    const prox = TODAS.filter(s => s.estado === "proxima" || s.estado === "programada").slice(0, 4);
    const txt = s => (s.ln && s.nl ? s.ln.nombre.split(" ")[0] + " · " + (s.asinc ? "Evaluación " : "Clase ") + s.nl : "Clase " + s.n + (PERS.length > 1 && s.per.id ? " (" + (s.per.corto || s.per.id) + ")" : "")) + " · " + ((s.tema || "tema por confirmar").slice(0, 60));
    const op = s => '<option value="s' + esc(s.key) + '">' + esc(txt(s)) + (s.fecha ? " (" + parseD(s.fecha).getDate() + " " + MC[parseD(s.fecha).getMonth()] + ")" : "") + "</option>";
    sel.innerHTML = '<option value="">Tema general / otra materia</option>' +
      (hechas.length ? '<optgroup label="Clases vistas">' + hechas.map(op).join("") + "</optgroup>" : "") +
      (prox.length ? '<optgroup label="Próximas clases">' + prox.map(op).join("") + "</optgroup>" : "");
    // el resto de las sesiones quedan ocultas, para poder preseleccionarlas desde "Tengo una duda de esta clase"
    TODAS.forEach(s => { if (!sel.querySelector('option[value="s' + CSS.escape(s.key) + '"]')) { const o = document.createElement("option"); o.value = "s" + s.key; o.textContent = txt(s); o.hidden = true; sel.appendChild(o); } });
  })();

  // contador + vista previa de fórmulas
  const msg = $("#fMensaje"), prev = $("#mathPreview");
  msg.addEventListener("input", () => {
    $("#fChars").textContent = msg.value.length;
    const tiene = /\$[^$]+\$|\\\(|\\\[/.test(msg.value);
    prev.hidden = !tiene;
    if (tiene) { prev.textContent = msg.value; math(prev); }
  });

  /* ---- adjuntos ---- */
  const dz = $("#dropzone"), inp = $("#fArchivos");
  dz.addEventListener("click", () => inp.click());
  dz.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } });
  inp.addEventListener("change", () => { agregar(inp.files); inp.value = ""; });
  ["dragenter", "dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("is-over"); }));
  dz.addEventListener("drop", e => agregar(e.dataTransfer.files));
  drawer.addEventListener("paste", e => {
    const fs = Array.from(e.clipboardData && e.clipboardData.files || []);
    if (fs.length) { e.preventDefault(); agregar(fs); }
  });

  function error(t) { const el = $("#fError"); el.textContent = t; el.hidden = !t; }

  function agregar(lista) {
    error("");
    Array.from(lista).forEach(f => {
      if (archivos.length >= MAX_ARCH) { error("Máximo " + MAX_ARCH + " archivos por duda."); return; }
      const esImg = /^image\//.test(f.type), esPdf = f.type === "application/pdf";
      if (!esImg && !esPdf) { error("Solo imágenes (foto, captura) o PDF."); return; }
      if (esPdf && f.size > MAX_PDF) { error("El PDF " + f.name + " pesa más de 8 MB."); return; }
      const a = { id: Math.random().toString(36).slice(2), nombre: f.name || "imagen.png", tipo: f.type, listo: false };
      archivos.push(a); pintarThumbs();
      const fin = () => { a.listo = true; pintarThumbs(); };
      if (esPdf) leerBase64(f).then(b64 => { a.base64 = b64; a.bytes = f.size; fin(); });
      else comprimir(f).then(r => { Object.assign(a, r); fin(); }).catch(() => { archivos = archivos.filter(x => x !== a); error("No se pudo leer " + f.name); pintarThumbs(); });
    });
  }
  const leerBase64 = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = ko; r.readAsDataURL(f); });
  function comprimir(f) {
    return new Promise((ok, ko) => {
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => {
        const k = Math.min(1, MAX_LADO / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        const data = c.toDataURL("image/jpeg", 0.85); URL.revokeObjectURL(url);
        const b64 = data.split(",")[1];
        ok({ base64: b64, preview: data, tipo: "image/jpeg", nombre: f.name.replace(/\.[^.]+$/, "") + ".jpg", bytes: Math.round(b64.length * 0.75) });
      };
      img.onerror = ko; img.src = url;
    });
  }
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.round(n / 1024) + " KB";
  function pintarThumbs() {
    $("#thumbs").innerHTML = archivos.map(a => '<div class="thumb' + (a.listo ? "" : " busy") + '">' +
      (a.preview ? '<img src="' + a.preview + '" alt="' + esc(a.nombre) + '">' : '<div class="pdf"><div><b>' + (a.tipo === "application/pdf" ? "PDF" : "IMG") + "</b>" + esc(a.nombre.slice(0, 22)) + "</div></div>") +
      (a.bytes ? '<span class="sz">' + kb(a.bytes) + "</span>" : "") + '<button type="button" class="rm" data-rm="' + a.id + '" aria-label="Quitar ' + esc(a.nombre) + '">✕</button></div>').join("");
  }
  $("#thumbs").addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (b) { archivos = archivos.filter(a => a.id !== b.dataset.rm); pintarThumbs(); } });

  /* ---- enviar ---- */
  form.addEventListener("submit", async e => {
    e.preventDefault(); error("");
    const nombre = $("#fNombre").value.trim(), correo = $("#fCorreo").value.trim(), asunto = $("#fAsunto").value.trim(), mensaje = msg.value.trim();
    $$(".invalid", form).forEach(x => x.classList.remove("invalid"));
    if (!nombre) { $("#fNombre").classList.add("invalid"); return error("Escribe tu nombre."); }
    if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { $("#fCorreo").classList.add("invalid"); return error("Revisa tu correo (o déjalo vacío)."); }
    if (!asunto) { $("#fAsunto").classList.add("invalid"); return error("Ponle un asunto corto a tu duda."); }
    if (!mensaje && !archivos.length) { msg.classList.add("invalid"); return error("Escribe tu duda o adjunta una foto."); }
    if (archivos.some(a => !a.listo)) return error("Espera a que terminen de cargar las imágenes.");
    localStorage.setItem(LS + "_yo", JSON.stringify({ nombre, correo }));
    const opt = $("#fClase").selectedOptions[0];
    const clase = opt && opt.value ? opt.textContent : "Tema general";

    if (!C.appsScriptUrl) {          // sin conexión a Google: correo de respaldo
      const body = "Hola profe, soy " + nombre + ".\n\nClase: " + clase + "\n\n" + mensaje + (archivos.length ? "\n\n(Adjunto " + archivos.length + " archivo(s))" : "");
      location.href = "mailto:" + CORREO + "?subject=" + encodeURIComponent("[Duda] " + nombre + " · " + asunto) + "&body=" + encodeURIComponent(body);
      registrarLocal({ id: "local-" + Date.now(), asunto, clase, mensaje, nArchivos: archivos.length, estado: "Enviada" });
      return exito("Se abrió tu correo con la duda lista. Recuerda adjuntar las imágenes antes de enviarlo.");
    }

    const btn = $("#btnEnviar"); btn.disabled = true; btn.classList.add("loading");
    btn.querySelector(".btn-send-txt").textContent = archivos.length ? "Enviando duda y " + archivos.length + " archivo(s)…" : "Enviando…";
    const payload = { accion: "duda", alumno: C.alumno, token: C.token, nombre, correo, clase, asunto, mensaje, pagina: location.href,
      archivos: archivos.map(a => ({ nombre: a.nombre, tipo: a.tipo, base64: a.base64 })) };
    try {
      let r;
      try {
        // text/plain = "petición simple": Google Apps Script la acepta sin bloqueos CORS
        r = await fetch(C.appsScriptUrl, { method: "POST", body: JSON.stringify(payload) }).then(x => x.json());
      } catch (netErr) {
        // respaldo: envía igual aunque el navegador no deje leer la respuesta
        await fetch(C.appsScriptUrl, { method: "POST", mode: "no-cors", body: JSON.stringify(payload) });
        r = { ok: true, id: "D-" + Date.now().toString(36).toUpperCase(), sinConfirmar: true };
      }
      if (!r.ok) throw new Error(r.error || "Error desconocido");
      registrarLocal({ id: r.id, asunto, clase, mensaje, nArchivos: archivos.length, estado: "Nueva" });
      exito("Recibí tu duda" + (r.id ? " (código <b>" + esc(r.id) + "</b>)" : "") + ". Te responderé lo antes posible: la respuesta aparecerá en <b>Mis dudas</b>" + (correo ? " y te llegará un aviso a tu correo" : "") + ".");
    } catch (err) {
      error("No se pudo enviar: " + err.message + ". Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      btn.disabled = false; btn.classList.remove("loading"); btn.querySelector(".btn-send-txt").textContent = "Enviar duda";
    }
  });
  function registrarLocal(d) { const h = historial(); h.unshift(Object.assign({ ts: Date.now(), fecha: new Date().toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) }, d)); guardarHist(h); contar(); }
  function exito(html) {
    form.hidden = true; $("#sentOk").hidden = false; $("#sentMsg").innerHTML = html;
    form.reset(); archivos = []; pintarThumbs(); prev.hidden = true; $("#fChars").textContent = "0";
    $("#fNombre").value = (JSON.parse(localStorage.getItem(LS + "_yo") || "{}").nombre) || "";
    $("#fCorreo").value = (JSON.parse(localStorage.getItem(LS + "_yo") || "{}").correo) || "";
  }
  $("#btnOtra").addEventListener("click", () => { $("#sentOk").hidden = true; form.hidden = false; $("#fAsunto").focus(); });

  /* ---- mis dudas (historial + respuestas desde Google) ---- */
  function renderMias() {
    const h = historial(), v = vistas(), box = $("#misDudas");
    if (!h.length) { box.innerHTML = '<p class="empty-state">Todavía no has enviado dudas desde este dispositivo.</p>'; return; }
    box.innerHTML = h.map(d => {
      const nueva = d.respuesta && !v.includes(d.id);
      return '<div class="duda-item' + (nueva ? " nueva-resp" : "") + '"><div class="duda-top"><b>' + esc(d.asunto || "Duda") + '</b><span class="duda-estado ' + esc(d.estado || "Enviada") + '">' + esc(d.estado || "Enviada") + "</span></div>" +
        '<div class="duda-meta">' + esc(d.fecha || "") + (d.id && !String(d.id).startsWith("local") ? " · " + esc(d.id) : "") + (d.nArchivos ? " · " + d.nArchivos + " archivo(s)" : "") + "</div>" +
        (d.clase && d.clase !== "Tema general" ? '<div class="duda-meta">' + esc(d.clase) + "</div>" : "") +
        (d.mensaje ? '<div class="duda-msg">' + esc(d.mensaje) + "</div>" : "") +
        (d.respuesta ? '<div class="duda-resp">' + linkify(esc(d.respuesta)) + "</div>" : "") + "</div>";
    }).join("");
    math(box);
    // al abrir la lista, las respuestas quedan vistas
    localStorage.setItem(LS + "_vistas", JSON.stringify(h.filter(d => d.respuesta).map(d => d.id)));
    setTimeout(contar, 1500);
  }
  const linkify = s => s.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  function contar() {
    const h = historial(), v = vistas();
    const nuevas = h.filter(d => d.respuesta && !v.includes(d.id)).length;
    const c = $("#misCount"); c.textContent = nuevas ? nuevas + " nueva" + (nuevas > 1 ? "s" : "") : (h.length || ""); c.classList.toggle("new", !!nuevas);
    $$("[data-badge-respuestas]").forEach(b => b.hidden = !nuevas);
  }
  let sincronizando = false;
  async function sincronizar() {
    if (!C.appsScriptUrl || !C.token || sincronizando) return;
    sincronizando = true;
    try {
      const url = C.appsScriptUrl + "?accion=mis_dudas&alumno=" + encodeURIComponent(C.alumno) + "&token=" + encodeURIComponent(C.token);
      const r = await fetch(url).then(x => x.json());
      if (!r.ok) return;
      const h = historial(), porId = {}; h.forEach(d => porId[d.id] = d);
      (r.dudas || []).forEach(d => {
        const loc = porId[d.id];
        const datos = { id: d.id, ts: d.ts, fecha: d.fecha, asunto: d.asunto, clase: d.clase, mensaje: d.mensaje, nArchivos: d.nArchivos, estado: d.estado, respuesta: d.respuesta || "" };
        if (loc) Object.assign(loc, datos); else h.push(datos);   // dudas enviadas desde otro dispositivo
      });
      h.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      guardarHist(h); contar();
      if ($('[data-dpanel="mias"]').classList.contains("is-active")) renderMias();
    } catch (e) { /* sin conexión: se muestra lo guardado */ }
    finally { sincronizando = false; }
  }
  $("#btnRefrescar").addEventListener("click", sincronizar);

  /* ============ inicio ============ */
  renderProxima(); renderAvance(); renderUnidades(); renderTimeline(); renderCal(); contar();
  sincronizar();
})();
