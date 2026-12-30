/* =====================================================================
   MOTOR DE PRESENTACIONES · COMPORTAMIENTO (JavaScript)
   ---------------------------------------------------------------------
   Basado en el motor de tu plantilla. Lo que hace, en orden:
     1. Guarda una copia intacta del HTML que escribiste (para guardar
        tamaños y exportar sin "ensuciar" tu archivo).
     2. Carga lo externo: fuentes, KaTeX (fórmulas) y qrcode.
     3. Reúne los datos de la clase (fecha, tema, RA…) desde la
        planificación, si están disponibles.
     4. Rellena las diapositivas automáticas que dejaste vacías:
        portada, indice, objetivo, agenda, final, final-ampolleta.
     5. Arma cada diapositiva: barra superior + título + contenido.
     6. Transforma los componentes: cajas teóricas, columnas, QR,
        preguntas y respuestas (pyr), videos.
     7. Navegación, fragmentos, zoom por diapositiva, temporizador.
   Botones del pie:  ‹  ◔ (temporizador)  ⬇ (guardar tamaños)  TeX  ⤢  ›
   Teclas: ← → espacio · +/− tamaño del CONTENIDO · T temporizador · F pantalla completa
           L escribir encima · H hoja en blanco · P puntero (motor/lapiz.js)
           Ctrl+S guarda tamaños · B exporta Beamer · E exporta HTML único
   ===================================================================== */
(async function () {
  'use strict';

  /* ── 1. Copia intacta del documento (antes de tocar nada) ─────────── */
  const PRISTINO = document.documentElement.cloneNode(true);
  const main = document.querySelector('main.presentacion');
  if (!main) { console.error('Falta <main class="presentacion">'); return; }
  const CFG = window.CONFIG_PRES || {};
  const archivo = decodeURIComponent(location.pathname.split('/').pop() || 'presentacion.html');
  const id = main.dataset.clase || archivo.replace(/\.html?$/i, '');

  /* ── utilidades ───────────────────────────────────────────────────── */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  const crear = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cargar = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = () => r(true); s.onerror = () => { s.remove(); r(false); }; document.head.appendChild(s); });
  const css = href => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); };
  const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

  /* ── 2. Recursos externos ─────────────────────────────────────────── */
  css('https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Dancing+Script:wght@700&family=Playfair+Display:wght@600&family=Inter:wght@500;600;700&display=swap');
  css('https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css');
  const libs = Promise.all([
    cargar('https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js').then(() => cargar('https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js')),
    cargar('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js')
  ]);

  /* ── 3. Datos de la clase ─────────────────────────────────────────── */
  async function reunirDatos() {
    if (window.PRES_META) return window.PRES_META;          // versión exportada: ya trae todo
    const m = { id, area: CFG.area || '', institucion: CFG.institucion || [], institucionCorta: CFG.institucionCorta || '',
      autor: CFG.autor || '', logos: CFG.logos || [], pie: CFG.pie || '', indice: CFG.indice || [] };
    const C = window.CARGA, U = window.CARGA_UTIL, P = window.PROGRAMA, PL = window.PLAN;
    const mm = /^S(\d+)_C(\d+)$/.exec(id);
    if (C && U && P && PL && mm) {
      await Promise.all([cargar('../PLANIFICACIONES_AULA/' + id + '.js'), cargar('../GUIAS/' + id + '.js')]);
      const A = C.asignaturas.find(a => a.id === PL.asignatura);
      const w = PL.semanas.find(x => x.semana === +mm[1]);
      const ses = +mm[2], bloque = A && A.bloques[ses - 1];
      if (w && bloque) {
        const real = U.sesiones(A, C).find(x => x.semana === w.semana && x.dia === bloque.dia);
        const sp = w.sesiones[ses - 1];
        const RAs = P.resultados.filter(r => w.ra.includes(r.id));
        const crit = {}; P.resultados.forEach(r => r.criterios.forEach(c => crit[c.id] = c.texto));
        Object.assign(m, {
          curso: P.identificacion.nombre, codigo: P.identificacion.codigo, seccion: A.seccion, carrera: A.carrera,
          semana: w.semana, sesion: ses, tema: sp ? sp.tema : '', tipo: sp ? sp.tipo : '',
          fechaTexto: real.fecha.getDate() + ' de ' + MES[real.fecha.getMonth()] + ' de ' + real.fecha.getFullYear(),
          horario: bloque.inicio + '–' + bloque.fin,
          ra: RAs.map(r => ({ id: r.id, texto: r.texto })),
          criterios: (sp ? sp.criterios : []).map(c => ({ id: c, texto: crit[c] || '' }))
        });
      }
      const aula = (window.CLASES || {})[id];
      if (aula) { m.objetivo = aula.objetivo || ''; m.agenda = (aula.agenda || []).filter(a => a.texto); }
    }
    return m;
  }
  const meta = await reunirDatos();
  meta.titulo = main.dataset.titulo || meta.tema || document.title;
  meta.subtitulo = main.dataset.subtitulo || '';
  if (main.dataset.indice) meta.indice = main.dataset.indice.split('|').map(s => s.trim());

  /* ── 4. Diapositivas automáticas (solo si están vacías) ───────────── */
  const vacia = s => !s.innerHTML.trim();
  const secciones = $$(':scope > section.slide', main);

  secciones.forEach(s => {
    if (s.classList.contains('portada') && vacia(s)) {
      s.innerHTML =
        '<div class="title-box"><h1>' + esc(meta.titulo) + '</h1>' +
        '<div class="subtitle">' + (meta.subtitulo ? esc(meta.subtitulo) + '<br>' : '') +
        (meta.curso ? '<strong>' + esc(meta.curso) + '</strong> · Sección ' + esc(meta.seccion) + (meta.semana ? ' · Semana ' + String(meta.semana).padStart(2, '0') + ', clase ' + meta.sesion : '') : esc(meta.area)) + '</div></div>' +
        '<div class="t-author">' + esc(meta.autor) + '</div>' +
        '<div class="t-institute">' + meta.institucion.map(esc).join('<br>') + '</div>' +
        '<div class="t-date">' + esc(meta.fechaTexto || '') + (meta.horario ? ' · ' + esc(meta.horario) : '') + '</div>' +
        (meta.logos.length ? '<div class="t-logos">' + meta.logos.map(l => '<img src="' + esc(l) + '" alt="logo">').join('') + '</div>' : '');
    }
    if (s.classList.contains('indice') && vacia(s)) {
      const lista = s.dataset.items ? s.dataset.items.split('|').map(x => x.trim()) : meta.indice;
      const act = s.dataset.actual || '';
      const k = /^\d+$/.test(act) ? +act - 1 : lista.findIndex(x => x.toLowerCase() === act.toLowerCase());
      s.innerHTML = '<ul class="toc-list">' + lista.map((x, i) => '<li class="' + (i === k ? 'current' : 'shaded') + '"><span class="dot"></span>' + esc(x) + '</li>').join('') + '</ul>';
    }
    if (s.classList.contains('objetivo') && vacia(s)) {
      if (!s.dataset.titulo) s.dataset.titulo = 'Objetivo de aprendizaje';
      s.innerHTML = (meta.ra || []).map(r => '<div class="bloque" data-titulo="Resultado de aprendizaje RA' + r.id + '"><p>' + esc(r.texto) + '</p></div>').join('') +
        ((meta.criterios || []).length ? '<p class="lbl">Criterios de esta sesión</p><ul>' + meta.criterios.map(c => '<li><strong>' + c.id + '</strong> ' + esc(c.texto) + '</li>').join('') + '</ul>' : '') +
        (meta.objetivo ? '<div class="bloque fragment" data-titulo="Objetivo de la clase"><p>' + esc(meta.objetivo) + '</p></div>' : '');
    }
    if (s.classList.contains('agenda') && vacia(s)) {
      if (!s.dataset.titulo) s.dataset.titulo = 'Agenda del día';
      s.innerHTML = (meta.agenda && meta.agenda.length)
        ? '<div class="bloque" data-titulo="Actividades de la sesión"><ol class="agenda">' + meta.agenda.map(a => '<li class="fragment" data-min="' + esc(a.min) + '">' + esc(a.texto) + '</li>').join('') + '</ol></div>'
        : '<p style="color:#999">La agenda se completa sola con la planificación de aula de esta clase (o escríbela aquí con &lt;ol class="agenda"&gt;).</p>';
    }
    if (s.classList.contains('final') && vacia(s)) {
      s.innerHTML = '<div class="final-slide"><div class="calligra">Gracias por su atención…</div><div class="calligra">Instancia para preguntas</div></div>';
    }
    if (s.classList.contains('final-ampolleta') && vacia(s)) {
      s.innerHTML = '<div class="finale-stage">' + SVG_AMPOLLETA + '<div class="final-slide"><div class="calligra finale-msg" style="line-height:1.35;">' +
        esc(s.dataset.mensaje || 'Tu imaginación y vocación por tus estudiantes es el límite asintótico vertical…') + '</div><div class="calligra finale-msg finale-msg2">' +
        esc(s.dataset.mensaje2 || 'Mucho éxito.') + '</div></div></div>';
    }
  });

  /* Copia "fuente" de cada diapositiva (para el exportador Beamer): ya con lo automático, sin transformar */
  const fuente = secciones.map(s => s.cloneNode(true));

  /* ── 5. Armar el escenario ────────────────────────────────────────── */
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="progress" id="progress"></div>' +
    '<div class="hint" id="hint">← → navegar · L escribir encima · H hoja en blanco · +/− tamaño · T temporizador · F pantalla completa</div>' +
    '<div class="viewport" id="viewport"><div class="stage" id="stage"></div></div>');
  const stage = $('#stage'), viewport = $('#viewport');

  const NOMBRES = { definicion: 'Definición', teorema: 'Teorema', propiedad: 'Propiedad', ejemplo: 'Ejemplo', ejercicio: 'Ejercicio', observacion: 'Observación', bloque: '' };

  secciones.forEach(s => {
    // barra superior
    const top = crear('div', 'topbar',
      '<span class="topbar-left">' + esc(meta.area) + '</span><span class="topbar-center">' + esc(meta.titulo) + '</span><span class="topbar-right">' + esc(meta.institucionCorta) + '</span>');
    // contenido
    let cont = $(':scope > .content', s);
    if (!cont) {
      cont = crear('div', 'content');
      while (s.firstChild) cont.appendChild(s.firstChild);
    }
    if (s.classList.contains('centro') || s.classList.contains('portada') || s.classList.contains('final') || s.classList.contains('final-ampolleta')) cont.classList.add('center');
    if (s.classList.contains('denso')) cont.classList.add('dense');
    if (s.classList.contains('sin-margen')) cont.classList.add('sin-margen');
    if (s.classList.contains('portada')) s.classList.add('title-slide');
    if (s.classList.contains('final-ampolleta')) s.classList.add('finale-slide');
    s.innerHTML = '';
    s.appendChild(top);
    if (s.dataset.titulo) s.appendChild(crear('div', 'frametitle', '<span class="ft-texto">' + esc(s.dataset.titulo) + '</span>' +
      (s.dataset.tiempo ? '<span class="ft-tiempo">' + esc(s.dataset.tiempo) + ' ⌛</span>' : '')));
    s.appendChild(cont);
    // tamaño: data-escala manda; si no, el valor base según el tipo (config_presentaciones.js → escalas)
    const ESC = Object.assign({ normal: 1.6, portada: 1.9, indice: 2, final: 2, 'final-ampolleta': 1.6 }, CFG.escalas || {});
    const tipo = ['portada', 'indice', 'final', 'final-ampolleta'].find(k => s.classList.contains(k)) || 'normal';
    s.style.setProperty('--scale', s.dataset.escala || ESC[tipo]);
    stage.appendChild(s);
  });
  main.remove();

  /* ── 6. Componentes ───────────────────────────────────────────────── */
  // Cajas teóricas y bloques
  $$(Object.keys(NOMBRES).map(k => '.content .' + k).join(','), stage).forEach(el => {
    if (el.classList.contains('tcb') || el.closest('pre')) return;
    const tipo = Object.keys(NOMBRES).find(k => el.classList.contains(k));
    const t = el.dataset.titulo || '';
    const titulo = NOMBRES[tipo] ? NOMBRES[tipo] + (t ? ' (' + t + ')' : '') : t;
    const caja = crear('div', 'tcb' + (tipo !== 'bloque' ? ' k-' + tipo : ''));
    el.classList.forEach(c => { if (c !== tipo) caja.classList.add(c); });
    if (titulo) caja.appendChild(crear('div', 'tcb-title', esc(titulo)));
    const cuerpo = crear('div', 'tcb-body');
    while (el.firstChild) cuerpo.appendChild(el.firstChild);
    caja.appendChild(cuerpo);
    el.replaceWith(caja);
  });
  // Columnas con anchos
  $$('.columnas[data-anchos]', stage).forEach(c => { c.style.gridTemplateColumns = c.dataset.anchos.split(',').map(x => (+x || 1) + 'fr').join(' '); });
  // Preguntas y respuestas: P1 → P1+R1 → P2 → P2+R2 …
  $$('.pyr', stage).forEach(box => {
    const items = $$(':scope > .pregunta, :scope > .respuesta', box).map(e => ({ tipo: e.classList.contains('pregunta') ? 'P' : 'R', html: e.innerHTML }));
    const pasos = []; let pregunta = '';
    items.forEach(it => {
      if (it.tipo === 'P') { pregunta = it.html; pasos.push('<div class="qa-question">' + it.html + '</div>'); }
      else pasos.push('<div class="qa-question">' + pregunta + '</div><div class="qa-answer">' + it.html + '</div>');
    });
    box.innerHTML = pasos.map((p, i) => '<div class="qa-panel' + (i ? ' fragment' : '') + '" data-qa="' + i + '">' + p + '</div>').join('');
  });
  // Videos: data-auto = se reproduce solo, en bucle y sin sonido, mientras la diapositiva está activa
  $$('video', stage).forEach(v => { if (v.hasAttribute('data-auto')) { v.classList.add('autoplay-loop-video'); v.muted = true; v.loop = true; v.playsInline = true; } else v.controls = true; });

  /* ── 7. Pie, temporizador, navegación ─────────────────────────────── */
  stage.insertAdjacentHTML('beforeend',
    '<div class="footbar global"><div class="fb-author"><strong>' + esc(meta.autor) + '</strong></div><div class="fb-title">' + esc(meta.pie) + '</div>' +
    '<div class="fb-date"><div class="fb-controls">' +
    '<button id="prevBtn" title="Anterior (←)">‹</button><button id="timerBtn" title="Temporizador (T)">◔</button>' +
    '<button id="saveBtn" title="Guardar tamaños en el archivo (Ctrl+S)">⬇</button>' +
    '<button id="texBtn" class="txt" title="Exportar a Beamer (B)">TeX</button>' +
    '<button id="fsBtn" title="Pantalla completa (F)">⤢</button><button id="nextBtn" title="Siguiente (→)">›</button>' +
    '</div><span id="globalPage"></span><span>' + esc(meta.fechaTexto || new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })) + '</span></div></div>');

  const slides = $$('.slide', stage), total = slides.length;
  const escalaBase = slides.map(s => s.dataset.escala ? null : parseFloat(s.style.getPropertyValue('--scale')));   // para no escribir data-escala si no cambió
  const prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), progress = $('#progress'), globalPage = $('#globalPage');
  const CLAVE = 'pres-' + id;
  let idx = 0;
  { const h = parseInt(location.hash.slice(1), 10); if (h >= 1 && h <= total) idx = h - 1;
    else { try { const s = parseInt(localStorage.getItem(CLAVE + '-slide'), 10); if (s >= 0 && s < total) idx = s; } catch (e) {} } }

  // Zoom por diapositiva (+/−). Se recuerda en el navegador hasta que lo guardas en el archivo (Ctrl+S).
  const ESC_MIN = 0.6, ESC_MAX = 3, PASO = 0.1;
  const escalaDe = s => { const v = parseFloat(s.style.getPropertyValue('--scale')); return isNaN(v) ? 1 : v; };
  const mapaEscalas = () => { try { return JSON.parse(localStorage.getItem(CLAVE + '-escalas') || '{}'); } catch (e) { return {}; } };
  function fijarEscala(i, v) {
    v = Math.max(ESC_MIN, Math.min(ESC_MAX, +v.toFixed(2)));
    slides[i].style.setProperty('--scale', v);
    const m = mapaEscalas(); m[i] = v; try { localStorage.setItem(CLAVE + '-escalas', JSON.stringify(m)); } catch (e) {}
    pintarPagina();
  }
  Object.entries(mapaEscalas()).forEach(([i, v]) => { if (slides[i]) slides[i].style.setProperty('--scale', v); });
  function pintarPagina() {
    const base = escalaBase[idx] || parseFloat(slides[idx].dataset.escala) || 1;
    const p = Math.round(escalaDe(slides[idx]) / base * 100);
    globalPage.textContent = (idx + 1) + ' / ' + total + (p !== 100 ? ' · ' + p + '%' : '');
  }

  // Fragmentos
  const revelados = {};
  const frags = i => $$('.fragment', slides[i]);
  function aplicar(i) {
    const n = revelados[i] || 0;
    frags(i).forEach((el, j) => el.classList.toggle('visible', j < n));
    $$('.qa-panel', slides[i]).forEach(p => { const v = +p.dataset.qa === n; p.style.opacity = v ? '1' : '0'; p.style.pointerEvents = v ? 'auto' : 'none'; });
  }
  const revelar = (i, n) => { revelados[i] = n; aplicar(i); };
  let autoT = [];
  function autoFragmentos(s) {
    autoT.forEach(clearTimeout); autoT = [];
    const els = $$('.fragment-auto', s); els.forEach(e => e.classList.remove('visible'));
    els.forEach((e, i) => { const d = parseInt(e.dataset.delay, 10); autoT.push(setTimeout(() => e.classList.add('visible'), isNaN(d) ? 160 + i * 220 : d)); });
  }
  function videos(a) {
    slides.forEach((s, i) => $$('video', s).forEach(v => {
      if (i === a && v.classList.contains('autoplay-loop-video')) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else if (i !== a) { v.pause(); if (v.classList.contains('autoplay-loop-video')) v.currentTime = 0; }
    }));
  }
  function animacionFinal(a) {
    slides.forEach((s, i) => { if (!s.classList.contains('finale-slide')) return; s.classList.remove('play'); if (i === a) { void s.offsetWidth; s.classList.add('play'); } });
  }
  let ultimo = -1, actual = idx;
  function actualizar() {
    if (idx !== ultimo) document.dispatchEvent(new CustomEvent('pres:antes'));   // motor/lapiz.js termina el trazo en curso
    actual = idx;
    slides.forEach((s, i) => s.classList.toggle('active', i === idx));
    progress.style.width = ((idx + 1) / total * 100) + '%';
    pintarPagina();
    prevBtn.disabled = idx === 0; nextBtn.disabled = idx === total - 1;
    try { history.replaceState(null, '', '#' + (idx + 1)); localStorage.setItem(CLAVE + '-slide', idx); } catch (e) {}
    if (idx !== ultimo) {
      autoFragmentos(slides[idx]); videos(idx); animacionFinal(idx); ultimo = idx;
      const t = slides[idx].dataset.tiempo; if (t && window.TEMPORIZADOR) window.TEMPORIZADOR.precargar(t);
      document.dispatchEvent(new CustomEvent('pres:cambio', { detail: idx }));
    }
  }
  function ir(i) { idx = Math.max(0, Math.min(total - 1, i)); revelar(idx, frags(idx).length); actualizar(); }
  function siguiente() {
    const n = revelados[idx] || 0;
    if (n < frags(idx).length) return revelar(idx, n + 1);
    if (idx < total - 1) { idx++; revelar(idx, 0); actualizar(); }
  }
  function anterior() {
    const n = revelados[idx] || 0;
    if (n > 0) return revelar(idx, n - 1);
    if (idx > 0) { idx--; revelar(idx, frags(idx).length); actualizar(); }
  }
  prevBtn.onclick = anterior; nextBtn.onclick = siguiente;
  window.addEventListener('hashchange', () => { const h = parseInt(location.hash.slice(1), 10); if (h >= 1 && h <= total && h - 1 !== idx) ir(h - 1); });

  function pantallaCompleta() {
    if (!document.fullscreenElement) { const d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d); }   // la página, no el escenario: así conserva 1280×720 y lo escrito no se corre
    else (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document);
  }
  $('#fsBtn').onclick = pantallaCompleta;
  function encajar() { stage.style.transform = 'scale(' + Math.min(viewport.clientWidth / 1280, viewport.clientHeight / 720) * (document.fullscreenElement ? 1 : 0.94) + ')'; }
  window.addEventListener('resize', encajar); document.addEventListener('fullscreenchange', encajar); encajar();

  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,.modal')) return;
    const k = e.key;
    if ((k === 's' || k === 'S') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); guardarEscalas(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') { e.preventDefault(); siguiente(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); anterior(); }
    else if (k === 'Home') ir(0); else if (k === 'End') ir(total - 1);
    else if (k === 'f' || k === 'F') pantallaCompleta();
    else if (k === '+' || k === '=') fijarEscala(idx, escalaDe(slides[idx]) + PASO);
    else if (k === '-' || k === '_') fijarEscala(idx, escalaDe(slides[idx]) - PASO);
    else if (k === 't' || k === 'T') { e.preventDefault(); window.TEMPORIZADOR && window.TEMPORIZADOR.alternar(); }
    else if (k === 'b' || k === 'B') exportarBeamer();
    else if (k === 'e' || k === 'E') exportarUnico();
  });
  let tx = null;
  viewport.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? siguiente : anterior)(); tx = null; }, { passive: true });

  /* Temporizador: motor/temporizador.js (el mismo de la Pizarra Infinita).
     Botón ◔ o tecla T lo abre; data-tiempo="5 min" en una diapositiva deja lista esa duración. */
  if (!window.TEMPORIZADOR) await cargar('motor/temporizador.js');
  { const t = slides[idx].dataset.tiempo; if (t && window.TEMPORIZADOR) window.TEMPORIZADOR.precargar(t); }

  /* ── Guardar tamaños en el archivo (Ctrl+S) ───────────────────────── */
  async function carpeta() {
    const key = 'dir-pres-' + (CFG.carpetaClave || 'PRESENTACIONES');
    const idb = (op, val) => new Promise(r => { try { const q = indexedDB.open('aula-fs', 1); q.onupgradeneeded = () => q.result.createObjectStore('h');
      q.onsuccess = () => { const st = q.result.transaction('h', op === 'get' ? 'readonly' : 'readwrite').objectStore('h'); const x = op === 'get' ? st.get(key) : st.put(val, key); x.onsuccess = () => r(x.result); x.onerror = () => r(null); }; q.onerror = () => r(null); } catch (e) { r(null); } });
    let dir = await idb('get');
    if (dir) { try { if ((await dir.requestPermission({ mode: 'readwrite' })) === 'granted') return dir; } catch (e) {} }
    if (!window.showDirectoryPicker) return null;
    alert('Elige la carpeta PRESENTACIONES (la que contiene ' + archivo + ').\nSolo la primera vez: después se recuerda.');
    dir = await window.showDirectoryPicker({ id: 'pres', mode: 'readwrite' });
    await idb('put', dir); return dir;
  }
  function descargar(nombre, texto, tipo) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo || 'text/plain;charset=utf-8' }));
    a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function aviso(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('show'); clearTimeout(aviso.t); aviso.t = setTimeout(() => h.classList.remove('show'), 3500); }
  async function guardarEscalas() {
    const secs = Array.from(PRISTINO.querySelectorAll('main.presentacion > section.slide'));
    slides.forEach((s, i) => { const v = escalaDe(s); if (!secs[i]) return; if (v === escalaBase[i]) secs[i].removeAttribute('data-escala'); else secs[i].setAttribute('data-escala', v); secs[i].style.removeProperty('--scale'); if (!secs[i].getAttribute('style')) secs[i].removeAttribute('style'); });
    const html = '<!DOCTYPE html>\n' + PRISTINO.outerHTML;
    // Clases particulares: abierta desde el servidor local (localhost:8765/web/<CARPETA>/PRESENTACIONES/…)
    // se guarda directo, sin elegir carpeta. El token lo deja la Planificación General en este navegador.
    const tok = (() => { try { return localStorage.getItem('cm_token'); } catch (e) { return null; } })();
    const enServidor = /^\/web\/([^/]+)\/PRESENTACIONES\/([^/]+)\.html$/.exec(decodeURIComponent(location.pathname));
    if (tok && enServidor) {
      try {
        const r = await fetch('/api/archivo', { method: 'POST', headers: { 'X-Token': tok, 'Content-Type': 'application/json' },
          body: JSON.stringify({ zona: 'web', carpeta: enServidor[1], ruta: 'PRESENTACIONES/' + enServidor[2] + '.html', contenido: html }) });
        if (r.ok) { try { localStorage.removeItem(CLAVE + '-escalas'); } catch (e) {} aviso('Tamaños guardados en ' + archivo + ' ✓'); return; }
      } catch (e) { console.warn(e); }
    }
    try {
      const dir = await carpeta();
      if (dir) { const fh = await dir.getFileHandle(archivo, { create: true }); const w = await fh.createWritable(); await w.write(html); await w.close();
        try { localStorage.removeItem(CLAVE + '-escalas'); } catch (e) {} aviso('Tamaños guardados en ' + archivo + ' ✓'); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; console.warn(e); }
    descargar(archivo, html, 'text/html;charset=utf-8'); aviso('Se descargó ' + archivo + ' con los tamaños: reemplaza el original');
  }
  $('#saveBtn').onclick = guardarEscalas;

  /* ── Exportar HTML autocontenido (un solo archivo para compartir) ─── */
  async function exportarUnico() {
    let dir;
    try { dir = await carpeta(); } catch (e) { if (e && e.name === 'AbortError') return; }
    if (!dir) { aviso('Para exportar un solo archivo usa Chrome o Edge'); return; }
    const leer = async ruta => { let d = dir; const partes = ruta.split('/'); for (let i = 0; i < partes.length - 1; i++) d = await d.getDirectoryHandle(partes[i]); return await (await d.getFileHandle(partes[partes.length - 1])).getFile(); };
    const texto = async ruta => { try { return await (await leer(ruta)).text(); } catch (e) { return null; } };
    const doc = PRISTINO.cloneNode(true), faltan = [];
    for (const l of Array.from(doc.querySelectorAll('link[rel="stylesheet"][href]'))) {
      const h = l.getAttribute('href'); if (/^https?:/.test(h)) continue;
      const t = await texto(h); if (t != null) { const st = doc.ownerDocument ? document.createElement('style') : document.createElement('style'); st.textContent = t; l.replaceWith(st); } else faltan.push(h);
    }
    for (const s of Array.from(doc.querySelectorAll('script[src]'))) {
      const src = s.getAttribute('src'); if (/^https?:/.test(src)) continue;
      if (src.startsWith('../')) { s.remove(); continue; }              // datos de la planificación: van resumidos en PRES_META
      const t = await texto(src); const n = document.createElement('script');
      if (t != null) { n.textContent = t.replace(/<\/script/gi, '<\\/script'); s.replaceWith(n); } else faltan.push(src);
    }
    for (const extra of ['motor/beamer.js', 'motor/temporizador.js', 'motor/lapiz.js']) {   // el exportador y el temporizador también van dentro
      const bt = await texto(extra);
      if (bt) { const n = document.createElement('script'); n.textContent = bt.replace(/<\/script/gi, '<\\/script'); doc.querySelector('body').appendChild(n); }
    }
    // imágenes (también los logos que la portada agrega desde la configuración) → incrustadas
    const imgs = Array.from(doc.querySelectorAll('img[src]')).map(i => i.getAttribute('src')).concat(meta.logos || []);
    const datos = {};
    for (const src of [...new Set(imgs)]) {
      if (/^(https?:|data:)/.test(src)) continue;
      try { const f = await leer(src); datos[src] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); }); } catch (e) { faltan.push(src); }
    }
    doc.querySelectorAll('img[src]').forEach(i => { const d = datos[i.getAttribute('src')]; if (d) i.setAttribute('src', d); });
    // datos de la clase (fecha, tema, RA, agenda…) congelados dentro del archivo
    const metaFija = Object.assign({}, meta, { logos: (meta.logos || []).map(l => datos[l] || l) });
    const metaScript = document.createElement('script');
    metaScript.textContent = 'window.PRES_META = ' + JSON.stringify(metaFija).replace(/<\/script/gi, '<\\/script') + ';';
    const primero = doc.querySelector('body script'); primero ? primero.before(metaScript) : doc.querySelector('body').appendChild(metaScript);
    const vids = Array.from(doc.querySelectorAll('video[src],iframe[src]')).map(v => v.getAttribute('src')).filter(s => !/^https?:/.test(s));
    descargar(id + '_autocontenido.html', '<!DOCTYPE html>\n' + doc.outerHTML, 'text/html;charset=utf-8');
    aviso('Exportado ' + id + '_autocontenido.html' + (vids.length ? ' · Ojo: videos/archivos locales no van incluidos (' + vids.join(', ') + ')' : '') + (faltan.length ? ' · No encontré: ' + faltan.join(', ') : ''));
  }
  // (sin botón en el pie: se usa con la tecla E)

  /* ── Exportar a Beamer (motor/beamer.js) ──────────────────────────── */
  async function exportarBeamer() {
    if (!window.BEAMER) await cargar('motor/beamer.js');
    if (!window.BEAMER) { aviso('No encontré motor/beamer.js'); return; }
    window.BEAMER.mostrar({ id, meta, CFG, fuente });
  }
  $('#texBtn').onclick = exportarBeamer;

  /* ── Arranque ─────────────────────────────────────────────────────── */
  revelar(idx, frags(idx).length);
  actualizar();
  setTimeout(() => $('#hint').classList.add('show'), 400);
  setTimeout(() => $('#hint').classList.remove('show'), 3800);
  await libs;
  if (window.renderMathInElement) window.renderMathInElement(stage, {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '$', right: '$', display: false }],
    throwOnError: false
  });
  if (window.QRCode) $$('.qr[data-url]', stage).forEach(q => {
    const caja = crear('div', 'qr-img'); q.innerHTML = ''; q.appendChild(caja);
    new window.QRCode(caja, { text: q.dataset.url, width: 300, height: 300, colorDark: '#1F3554', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.H });
    if (q.dataset.etiqueta) q.appendChild(crear('div', 'qr-lbl', esc(q.dataset.etiqueta)));
  });
  window.PRESENTACION = { id, meta, CFG, fuente, ir, slides, get indice() { return actual; } };
  /* Escribir encima (motor/lapiz.js): si faltara el archivo, la presentación funciona igual */
  if (!window.LAPIZ) await cargar('motor/lapiz.js');
  if (window.LAPIZ) window.LAPIZ.iniciar(window.PRESENTACION).catch(e => console.error('lapiz.js', e));
})();

/* SVG de la animación final (idéntico al de tu plantilla) */
var SVG_AMPOLLETA = '<svg class="finale-svg" viewBox="0 0 520 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' +
  '<linearGradient id="curveGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#5b7099"/><stop offset="55%" stop-color="#13306b"/><stop offset="100%" stop-color="#001641"/></linearGradient>' +
  '<radialGradient id="bulbGlow" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#fff4c2"/><stop offset="45%" stop-color="#ffd451"/><stop offset="100%" stop-color="#ffb400" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff7d6"/><stop offset="100%" stop-color="#ffdf7e"/></linearGradient>' +
  '<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs>' +
  '<line class="axis" x1="70" y1="315" x2="470" y2="315"/><line class="axis" x1="70" y1="315" x2="70" y2="55"/><line class="asymptote" x1="360" y1="315" x2="360" y2="70"/>' +
  '<circle class="bulb-halo" cx="360" cy="118" r="70" fill="url(#bulbGlow)" filter="url(#soft)"/>' +
  '<path class="growth-curve" d="M70,312 C170,306 250,292 300,250 C335,220 350,180 356,120 C358,100 359,86 359,70" fill="none" stroke="url(#curveGrad)" stroke-width="5" stroke-linecap="round"/>' +
  '<circle class="spark" r="6" fill="#ffd451"><animateMotion dur="2.4s" begin="0.5s" fill="freeze" rotate="auto" path="M70,312 C170,306 250,292 300,250 C335,220 350,180 356,120 C358,100 359,86 359,70"/></circle>' +
  '<g><circle class="bub b1" cx="150" cy="305" r="3.5"/><circle class="bub b2" cx="230" cy="290" r="3"/><circle class="bub b3" cx="300" cy="250" r="4"/><circle class="bub b4" cx="340" cy="190" r="3"/></g>' +
  '<g class="bulb"><path class="bulb-glass" d="M360,58 C332,58 312,79 312,106 C312,126 324,140 335,152 C342,160 344,168 344,176 L376,176 C376,168 378,160 385,152 C396,140 408,126 408,106 C408,79 388,58 360,58 Z"/>' +
  '<path class="bulb-filament" d="M348,150 C352,128 368,128 372,150" fill="none"/><path class="bulb-filament" d="M352,150 L356,120 L364,120 L368,150" fill="none"/>' +
  '<rect class="bulb-cap" x="345" y="176" width="30" height="9" rx="2"/><rect class="bulb-cap" x="347" y="186" width="26" height="8" rx="2"/><path class="bulb-cap" d="M350,194 h20 l-4,9 h-12 z"/>' +
  '<g class="bulb-rays" stroke="#ffcf3f" stroke-width="3" stroke-linecap="round"><line x1="360" y1="18" x2="360" y2="4"/><line x1="416" y1="40" x2="428" y2="30"/><line x1="304" y1="40" x2="292" y2="30"/><line x1="440" y1="100" x2="456" y2="98"/><line x1="280" y1="100" x2="264" y2="98"/></g></g></svg>';
