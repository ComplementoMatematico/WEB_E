/* =====================================================================
   GUÍAS · visor + editor por bloques + exportador LaTeX
   ---------------------------------------------------------------------
   guia.html?id=S01_C3   (una guía por sesión de la planificación general)
   Estructura:
     cabecera (logos, título, subtítulos, institución, autores, QR)
     datos    (Nombre / Curso / Fecha y horario, objetivos)
     bloques  [ sección {título, tiempo, elementos[]} | salto de página ]
   Elementos de una sección:
     texto · preguntas (①②③ con espacio para responder) · lista · tabla
     imagen · qr · columnas (izq/der) · caja teórica · espacio
   Las cajas teóricas marcadas "va al manual" alimentan MANUAL/manual.html.
   ---------------------------------------------------------------------
   CLASES PARTICULARES: el mismo motor de la U con dos modos
     · editor  (PLANIFICACION/MOTOR/GUIAS/guia.html?e=<estudiante>&id=2027-1_S05)
       guarda en la web del estudiante: WEB_ESTUDIANTES/<CARPETA>/GUIAS/<id>.js
     · visor   (WEB_ESTUDIANTES/<CARPETA>/GUIAS/ver.html?id=2027-1_S05)
       solo lectura, para que el estudiante la vea e imprima.
   El modo lo decide window.COMUN.editable.
   ===================================================================== */
(function () {
  const K = window.COMUN, CFG = window.CONFIG_GUIAS;
  const app = document.getElementById('app');
  const id = new URLSearchParams(location.search).get('id') || '';
  const X = K && K.ctx(id);
  if (!X) { app.innerHTML = '<p style="padding:20px">La guía <b>' + String(id).replace(/</g, '&lt;') + '</b> no existe en la planificación.</p>'; return; }
  const { H, T, esc, pad } = K;
  const ED = !!K.editable;
  const orden = K.ids(), idx = orden.indexOf(id), prev = orden[idx - 1], next = orden[idx + 1];
  document.title = 'Guía · Clase ' + pad(X.n) + (X.tema ? ' · ' + X.tema : '');

  /* ------------------------------------------------------------------ */
  /* 1. Tipos de elemento y plantilla                                    */
  /* ------------------------------------------------------------------ */
  const TIPOS = {
    texto:     { n: 'Texto',               d: () => ({ tipo: 'texto', texto: '' }) },
    preguntas: { n: 'Preguntas ①②③',      d: () => ({ tipo: 'preguntas', inicio: 1, items: [{ texto: '', espacio: 3 }] }) },
    lista:     { n: 'Lista',               d: () => ({ tipo: 'lista', ordenada: false, items: [] }) },
    tabla:     { n: 'Tabla',               d: () => ({ tipo: 'tabla', bordes: false, columnas: [{ titulo: 'Pregunta', ancho: '4.6', tipo: 'texto' }, { titulo: 'Respuesta', ancho: '', tipo: 'texto' }], filas: [{ c: ['', ''], alto: 2 }] }) },
    imagen:    { n: 'Imagen',              d: () => ({ tipo: 'imagen', src: '', ancho: 100, marco: true }) },
    qr:        { n: 'Código QR',           d: () => ({ tipo: 'qr', url: '', etiqueta: 'Ver el recurso completo', alto: 4, logo: true }) },
    columnas:  { n: 'Dos columnas',        d: () => ({ tipo: 'columnas', ancho: 49, izq: [], der: [] }) },
    caja:      { n: 'Caja teórica',        d: () => ({ tipo: 'caja', clase: 'definicion', titulo: '', texto: '', solucion: '', manual: true }) },
    espacio:   { n: 'Espacio en blanco',   d: () => ({ tipo: 'espacio', cm: 1 }) }
  };
  const seccion = (titulo, tiempo, elementos) => ({ tipo: 'seccion', titulo, tiempo, elementos: elementos || [] });

  function plantilla() {
    return {
      id,
      titulo: 'Guía de trabajo – Clase ' + pad(X.n),
      subtitulos: [X.asignatura + (X.unidad ? ' · ' + X.unidad : '')].concat(CFG.subtitulos || []),
      institucion: CFG.institucion.slice(), autores: CFG.autores,
      logos: Object.assign({}, CFG.logos), qrLogo: CFG.qrLogo, pie: CFG.pie + ' · ' + X.nombreCorto + ' · ' + X.periodo,
      qr: { url: '', etiqueta: 'Presentación de la clase' },
      datos: {
        curso: X.asignatura,
        objetivoGeneral: X.objetivoPlan,
        objetivoSesion: (X.ses && X.ses.objetivo) || ''
      },
      bloques: [
        seccion('Actividad 0: Activación de conocimientos previos', '5 minutos', [
          { tipo: 'tabla', bordes: false,
            columnas: [{ titulo: 'Pregunta', ancho: '4.6', tipo: 'texto' }, { titulo: 'Respuesta con argumento', ancho: '', tipo: 'texto' }, { titulo: 'Nivel de confianza', ancho: '4.4', tipo: 'estrellas' }],
            filas: [{ c: ['', '', ''], alto: 1.5 }, { c: ['', '', ''], alto: 1.5 }, { c: ['', '', ''], alto: 1.5 }] }
        ]),
        seccion('Actividad 1: ', '20 min', [
          { tipo: 'texto', texto: '<b>Desafío:</b> ' },
          { tipo: 'preguntas', inicio: 1, items: [{ texto: '', espacio: 3 }, { texto: '', espacio: 3 }] }
        ]),
        seccion('Tarea', '', [{ tipo: 'texto', texto: '' }])
      ]
    };
  }
  function normalizar(s) { const b = plantilla(); const o = Object.assign({}, b, s); o.datos = Object.assign({}, b.datos, s.datos || {}); o.logos = Object.assign({}, b.logos, s.logos || {}); o.qr = Object.assign({}, b.qr, s.qr || {}); o.id = id; return o; }

  /* ------------------------------------------------------------------ */
  /* 2. Estado y borrador                                                */
  /* ------------------------------------------------------------------ */
  const KEY = 'guia-borrador-' + K.C.semestre + '-' + K.P.identificacion.codigo + '-' + id;
  let S, existe = false, sucio = false, vista = 'ver';
  const cerrados = new Set();
  const borrador = { leer() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    guardar() { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), s: S })); } catch (e) {} },
    borrar() { try { localStorage.removeItem(KEY); } catch (e) {} } };
  const serializar = () => '/* Guía ' + id + ' · ' + K.P.identificacion.nombre + ' · editada con guia.html */\n' +
    '(window.GUIAS = window.GUIAS || {})["' + id + '"] = ' + JSON.stringify(S, null, 2) + ';\n';

  function getP(o, p) { return p === '' ? o : p.split('.').reduce((a, k) => a[k], o); }
  function setP(o, p, v) { const k = p.split('.'); const last = k.pop(); getP(o, k.join('.'))[last] = v; }

  /* ------------------------------------------------------------------ */
  /* 3. Vista HTML                                                       */
  /* ------------------------------------------------------------------ */
  const img = (f, cls, st) => f ? '<img class="' + cls + '" src="' + (K.imgBase || 'IMG/') + esc(f) + '" style="' + (st || '') + '" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'img-falta\',textContent:\'Falta IMG/' + esc(f) + '\'}))">' : '';
  const qrHTML = (url, etiqueta, altoCm, logo) =>
    '<div class="g-qr"><div class="qr-wrap" style="width:' + altoCm + 'cm;height:' + altoCm + 'cm"><div class="qr-code" data-url="' + esc(url || ' ') + '" data-px="' + Math.round(altoCm * 37.8) + '"></div>' +
    (logo && S.qrLogo ? img(S.qrLogo, 'qr-logo') : '') + '</div>' + (etiqueta ? '<div class="qr-lbl">' + H(etiqueta) + '</div>' : '') + '</div>';

  function elHTML(e) {
    switch (e.tipo) {
      case 'texto': return '<div class="g-texto">' + H(e.texto) + '</div>';
      case 'preguntas': return '<div class="g-preguntas">' + e.items.map((q, i) =>
        '<div class="g-preg"><span class="circ">' + ((+e.inicio || 1) + i) + '</span><span>' + H(q.texto) + '</span></div><div class="g-esp" style="height:' + (+q.espacio || 0) + 'cm"></div>').join('') + '</div>';
      case 'lista': { const t = e.ordenada ? 'ol' : 'ul'; return '<' + t + ' class="g-lista">' + e.items.map(x => '<li>' + H(x) + '</li>').join('') + '</' + t + '>'; }
      case 'tabla': {
        let h = '<table class="g-tab' + (e.bordes ? ' bordes' : '') + '"><colgroup>' + e.columnas.map(c => '<col style="' + (c.ancho ? 'width:' + c.ancho + 'cm' : '') + '">').join('') + '</colgroup>';
        h += '<thead><tr>' + e.columnas.map(c => '<th>' + H(c.titulo) + '</th>').join('') + '</tr></thead><tbody>';
        e.filas.forEach(f => {
          h += '<tr>' + e.columnas.map((c, j) => '<td style="height:' + (0.7 + (+f.alto || 0)) + 'cm">' +
            (c.tipo === 'estrellas' ? '<div class="estrellas">☆ ☆ ☆ ☆ ☆</div>' : H(f.c[j])) + '</td>').join('') + '</tr>';
        });
        return h + '</tbody></table>';
      }
      case 'imagen': return '<div class="g-img">' + (e.src ? img(e.src, e.marco ? 'marco' : '', 'width:' + (+e.ancho || 100) + '%') : '<span class="img-falta">Imagen sin archivo</span>') + '</div>';
      case 'qr': return qrHTML(e.url, e.etiqueta, +e.alto || 3, e.logo);
      case 'columnas': { const a = +e.ancho || 49; return '<div class="g-cols"><div style="width:' + a + '%">' + e.izq.map(elHTML).join('') + '</div><div style="width:' + (97 - a) + '%">' + e.der.map(elHTML).join('') + '</div></div>'; }
      case 'caja': return K.cajaHTML(e);
      case 'espacio': return '<div style="height:' + (+e.cm || 0) + 'cm"></div>';
    }
    return '';
  }

  function vistaHTML() {
    let h = '<div class="hoja"><div class="medida"></div>';
    h += '<div class="pg cab"><div class="logos"><div>' + img(S.logos.izquierda, 'logo') + '</div><div>' + img(S.logos.centro, 'logo') + '</div><div>' + img(S.logos.derecha, 'logo') + '</div></div>' +
      '<hr class="regla"><div class="cab-c"><div class="cab-t"><h1>' + H(S.titulo) + '</h1>' +
      S.subtitulos.map(x => '<div class="sub">' + H(x) + '</div>').join('') +
      '<div class="inst">' + S.institucion.map(H).join('<br>') + (S.autores ? '<br>' + H(S.autores) : '') + '</div></div>' +
      (S.qr.url ? '<div class="cab-qr">' + qrHTML(S.qr.url, S.qr.etiqueta, 3.5, true) + '</div>' : '') + '</div><hr class="regla"></div>';
    h += '<div class="pg seccion"><div class="tt"><span>Datos generales</span></div><div class="bd">' +
      '<table class="g-datos"><tr><td><b>Nombre:</b><br>' + esc(X.estudiante || '') + '&nbsp;</td><td><b>Curso:</b><br>' + H(S.datos.curso) + '</td><td><b>Fecha y horario:</b><br>' + X.fechaTexto + ' - [' + X.horario + ']</td></tr></table>' +
      (S.datos.objetivoGeneral ? '<div class="ob"><b><u>Objetivo General</u></b><br>' + H(S.datos.objetivoGeneral) + '</div><hr>' : '') +
      '<div class="ob"><b><u>Objetivo de la sesión de clase</u></b><br>' + (H(S.datos.objetivoSesion) || '<span class="vacio">Por definir</span>') + '</div></div></div>';
    S.bloques.forEach(b => {
      if (b.tipo === 'salto') { h += '<div class="pg salto" data-salto="1"></div>'; return; }
      h += '<div class="pg seccion"><div class="tt"><span>' + H(b.titulo) + '</span>' + (b.tiempo ? '<span class="tiempo">' + H(b.tiempo) + ' ⌛</span>' : '') + '</div><div class="bd">' + b.elementos.map(elHTML).join('') + '</div></div>';
    });
    h += '<div class="pie">' + H(S.pie) + '</div></div>';
    return h;
  }

  /* Estimación de planas (A4, márgenes 1,3 cm ≈ 27 cm útiles): aproximada */
  function paginar(root) {
    const hoja = root.querySelector('.hoja'); if (!hoja) return 0;
    hoja.querySelectorAll('.marca-plana').forEach(m => m.remove());
    const Hpg = hoja.querySelector('.medida').offsetHeight;
    let usado = 0, plana = 1;
    const marca = (antes, n) => { const m = document.createElement('div'); m.className = 'marca-plana'; m.textContent = 'Plana ' + n; antes.parentNode.insertBefore(m, antes); };
    [...hoja.querySelectorAll(':scope > .pg')].forEach(el => {
      if (el.dataset.salto) { plana++; usado = 0; marca(el, plana); return; }
      const cs = getComputedStyle(el), hEl = el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
      if (usado + hEl <= Hpg) { usado += hEl; return; }
      if (hEl < Hpg * 0.35) { plana++; usado = hEl; marca(el, plana); return; }   // caja chica: pasa entera
      usado += hEl; while (usado > Hpg) { usado -= Hpg; plana++; }                  // caja grande: se parte
    });
    return plana;
  }

  /* ------------------------------------------------------------------ */
  /* 4. LaTeX (preámbulo y estructura de tu plantilla)                   */
  /* ------------------------------------------------------------------ */
  const qrTex = (url, etiqueta, altoCm, logo, logoCm, tam) =>
    '\\begin{tikzpicture}\n    \\node[inner sep=0] (qr) \n    {\\color[HTML]{1F3554}\n    \\qrcode[height=' + altoCm + 'cm]{' + K.texURL(url) + '}};\n' +
    (logo && S.qrLogo ? '    \\node at (qr.center) \n    {\\includegraphics[width=' + logoCm + 'cm]{' + S.qrLogo + '}};\n' : '') +
    (etiqueta ? '    \\node[below=3pt of qr, align=center] \n    {\\' + (tam || 'small') + ' ' + T(etiqueta) + '};\n' : '') + '\\end{tikzpicture}\n';

  function elTex(e) {
    switch (e.tipo) {
      case 'texto': return T(e.texto) + '\n\n';
      case 'preguntas': return '\\begin{description}\n' + e.items.map((q, i) =>
        '    \\item [\\micircle{' + ((+e.inicio || 1) + i) + '}] ' + T(q.texto) + '\n' + (+q.espacio ? '    \\vspace{' + q.espacio + 'cm}\n' : '')).join('') + '\\end{description}\n';
      case 'lista': { const t = e.ordenada ? 'enumerate' : 'itemize'; return '\\begin{' + t + '}\n' + e.items.map(x => '    \\item ' + T(x)).join('\n') + '\n\\end{' + t + '}\n'; }
      case 'tabla': {
        const sep = '|';
        const spec = (e.bordes ? '|' : '') + e.columnas.map(c => c.ancho ? 'p{' + c.ancho + 'cm}' : 'Y').join(sep) + (e.bordes ? '|' : '');
        let x = '\\begin{tabularx}{\\textwidth}{' + spec + '}\n' + (e.bordes ? '\\hline\n' : '');
        x += e.columnas.map(c => '\\centering\\arraybackslash \\textbf{' + T(c.titulo) + '}').join(' & ') + '\n\\\\\n\\hline\n';
        e.filas.forEach((f, i) => {
          x += e.columnas.map((c, j) => c.tipo === 'estrellas'
            ? '\\centering\\arraybackslash {\\Large\\faStarO \\quad \\faStarO \\quad \\faStarO \\quad \\faStarO \\quad \\faStarO}'
            : T(f.c[j] || '')).join(' & ');
          x += ' \\\\' + (+f.alto ? '[' + f.alto + 'cm]' : '') + '\n' + (e.bordes || i < e.filas.length - 1 ? '\\hline\n' : '');
        });
        return x + '\\end{tabularx}\n';
      }
      case 'imagen': return e.src ? '{\\centering\n' + (e.marco ? '\\fbox{' : '') + '\\includegraphics[width=' + ((+e.ancho || 100) / 100).toFixed(2) + '\\linewidth]{' + e.src + '}' + (e.marco ? '}' : '') + '\n\\par}\n' : '';
      case 'qr': return '{\\centering\n' + qrTex(e.url, e.etiqueta, +e.alto || 3, e.logo, ((+e.alto || 3) / 2).toFixed(1)) + '\\par}\n';
      case 'columnas': { const a = (+e.ancho || 49) / 100; return '\\begin{minipage}[t]{' + a.toFixed(2) + '\\textwidth}\n\\vspace{0pt}\n' + e.izq.map(elTex).join('') + '\\end{minipage}\n\\hfill\n' +
        '\\begin{minipage}[t]{' + (0.97 - a).toFixed(2) + '\\textwidth}\n\\vspace{0pt}\n' + e.der.map(elTex).join('') + '\\end{minipage}\n'; }
      case 'caja': return K.cajaTex(e);
      case 'espacio': return '\\vspace{' + (+e.cm || 0) + 'cm}\n';
    }
    return '';
  }

  function genTex() {
    let x = '%========================================\n% GUÍA · ' + K.P.identificacion.nombre.toUpperCase() + ' · ' + id + '\n% ' + X.fechaLarga + ' · generado desde guia.html\n';
    x += '% Compilar con las imágenes en IMG/ (carpeta GUIAS/IMG).\n%========================================\n';
    x += '\\documentclass[11pt]{article}\n\n%---------------------------\n% Paquetes básicos\n%---------------------------\n\n';
    x += '\\usepackage[spanish,es-nodecimaldot]{babel}\n\\usepackage[utf8]{inputenc}\n\\usepackage[T1]{fontenc}\n\\usepackage[a4paper,margin=1.3cm]{geometry}\n\\usepackage{microtype}\n';
    x += '\\usepackage{newtxtext,newtxmath} % <-- Times New Roman\n\\usepackage{parskip}   % sin sangría y con espacio entre párrafos\n\\usepackage{enumitem}\n\\setlist{nosep,leftmargin=*,labelsep=0.2em}\n';
    x += '\\usepackage{hyperref}\n\\usepackage{graphicx}\n\\graphicspath{{IMG/}{../IMG/}}\n\\usepackage{comment}\n\\usepackage{fontawesome}\n\\usepackage{fancyhdr}\n\\usepackage{qrcode}\n\n';
    x += '%---------------------------\n% Tablas & color\n%---------------------------\n\\usepackage{tabularx}\n\\usepackage{array}\n\\usepackage{booktabs}\n\\usepackage{colortbl}\n\\usepackage{xcolor}\n';
    x += '\\definecolor{ubbblue}{HTML}{003B75}\n\\definecolor{softgray}{gray}{0.97}\n\\usepackage{tikz}\n\\usetikzlibrary{positioning}\n';
    x += '% Columnas de ancho flexible y prolijas\n\\newcolumntype{Y}{>{\\raggedright\\arraybackslash}X}\n\\newcolumntype{C}{>{\\centering\\arraybackslash}p{2.1cm}}\n\\renewcommand{\\arraystretch}{1.25}\n\\setlength{\\tabcolsep}{6pt}\n\n';
    x += '\\setlength{\\parindent}{0pt}\n\\setlength{\\parskip}{6pt}\n\\newcommand{\\Likert}{\\tikz\\draw (0,0) circle (0.12cm);}\n\n';
    x += '\\pagestyle{fancy}\n\\fancyhf{}\n\n% Texto del pie\n\\fancyfoot[C]{\\footnotesize ' + T(S.pie) + '}\n\n';
    x += '% Redefinir la línea del pie (doble línea)\n\\makeatletter\n\\def\\footrule{%\n  \\hrule width\\headwidth height0.8pt \\vskip1pt\n  \\hrule width\\headwidth height0.8pt\n}\n\\makeatother\n\n';
    x += '% Activar línea del pie\n\\renewcommand{\\footrulewidth}{0.8pt}\n\n% Sin línea en el encabezado\n\\renewcommand{\\headrulewidth}{0pt}\n';
    x += '%---------------------------\n% tcolorbox para secciones\n%---------------------------\n\\usepackage[most]{tcolorbox}\n\\tcbset{\n  sharp corners,\n  boxsep=3pt,\n  left=3pt,right=3pt,top=6pt,bottom=6pt,\n}\n';
    x += '\\newtcolorbox{seccion}[1]{\n  enhanced, breakable,\n  colback=softgray, colframe=ubbblue,\n  title=\\textbf{\\large #1},\n  fonttitle=\\bfseries,\n  coltitle=black\n}\n';
    x += '\\newtcolorbox{nota}{\n  enhanced, breakable,\n  colback=white, colframe=black!20\n}\n\n';
    x += '% Línea de firma simple\n\\newcommand{\\firma}[1]{\\par\\smallskip\\makebox[0.45\\linewidth]{\\hrulefill}\\par\\small #1\\par\\medskip}\n';
    x += '\\newcommand{\\micircle}[1]{%\n\\tikz[baseline=(char.base)]{\n\\node[shape=circle,draw,inner sep=1pt] (char) {\\small #1};\n}}\n\n';
    x += K.preambuloCajas() + '\n';
    x += '% --- Luego decide si incluir u ocultar (nombre sin guion bajo) ---\n\\includecomment{comentariotutor}   % mostrar en el PDF\n% \\excludecomment{comentariotutor} % ocultar por completo\n\n';
    x += '%===========================\n\\begin{document}\n\n\\begin{center}\n\n';
    const logo = (f, al) => '\\begin{minipage}{0.33\\textwidth}\n\\' + al + '\n' + (f ? '\\includegraphics[width=0.35\\linewidth]{' + f + '}' : '\\mbox{}') + '\n\\end{minipage}\n';
    x += logo(S.logos.izquierda, 'raggedright') + logo(S.logos.centro, 'centering') + logo(S.logos.derecha, 'raggedleft');
    x += '\n\\vspace{0.5em}\n\\textcolor{ubbblue}{\\rule{0.9\\linewidth}{1.5pt}}\n\n\\vspace{0.5em}\n\n';
    x += '\\begin{minipage}[t]{' + (S.qr.url ? '0.75' : '1') + '\\textwidth}\n\\vspace{0pt}\n\\centering\n{\\Large\\bfseries ' + T(S.titulo) + '}\\\\[0.25em]\n';
    x += S.subtitulos.map((s, i) => '\\textit{' + T(s) + '}\\\\[' + (i === S.subtitulos.length - 1 ? '0.5' : '0.2') + 'em]\n').join('');
    const lin = S.institucion.map(s => '\\textbf{' + T(s) + '}').concat(S.autores ? ['\\textbf{' + T(S.autores) + '}'] : []);
    x += lin.join('\\\\\n') + '\n\\end{minipage}\n';
    if (S.qr.url) x += '\\hfill\n\\begin{minipage}[t]{0.22\\textwidth}\n\\vspace{0pt}\n\\centering\n' + qrTex(S.qr.url, S.qr.etiqueta, 3.5, true, 1.5, 'scriptsize') + '\\end{minipage}\n';
    x += '\n\\vspace{0.5em}\n\\textcolor{ubbblue}{\\rule{0.9\\linewidth}{1.5pt}}\n\n\\end{center}\n\n';

    x += '%---------------------------\n% Encabezado: datos generales\n%---------------------------\n\\begin{seccion}{\\textcolor{white}{Datos generales}}\n\\begin{tabularx}{\\textwidth}{Y Y Y}\n';
    x += '\\textbf{Nombre:} \\newline ' + T(X.estudiante || '') + ' & \\textbf{Curso:} \\newline ' + T(S.datos.curso) + ' & \\textbf{Fecha y horario:} \\newline ' + X.fechaTexto + ' - [' + X.horario + ']\n\\end{tabularx}\n%\n';
    x += '\\begin{tabularx}{\\textwidth}{Y}\n';
    if (S.datos.objetivoGeneral) x += '\\textbf{\\underline{Objetivo General}} \\\\ ' + T(S.datos.objetivoGeneral) + '\\\\\n\\hline\n\\\\\n';
    x += '\\textbf{\\underline{Objetivo de la sesión de clase}} \n\\newline \n' + (T(S.datos.objetivoSesion) || '\\ ') + '\n\\end{tabularx}\n\\end{seccion}\n\n';

    S.bloques.forEach(b => {
      if (b.tipo === 'salto') { x += '\\clearpage\n\n'; return; }
      x += '\\begin{seccion}{\\textcolor{white}{' + T(b.titulo) + (b.tiempo ? ' \\hfill ' + T(b.tiempo) + ' \\faHourglassHalf' : '') + '}}\n';
      x += b.elementos.map(elTex).join('\n') + '\\end{seccion}\n\n';
    });
    return x + '\\end{document}\n';
  }

  /* ------------------------------------------------------------------ */
  /* 5. Editor por bloques                                               */
  /* ------------------------------------------------------------------ */
  const inp = (p, v, ph, t) => '<input data-p="' + p + '"' + (t ? ' data-t="' + t + '" type="number" step="0.1"' : '') + ' value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">';
  const area = (p, v, rows, ph, t) => '<textarea data-p="' + p + '"' + (t ? ' data-t="' + t + '"' : '') + ' rows="' + (rows || 2) + '" placeholder="' + esc(ph || '') + '">' + esc(t === 'l' ? (v || []).join('\n') : v) + '</textarea>';
  const chk = (p, v, lab) => '<label class="chk"><input type="checkbox" data-p="' + p + '" data-t="b"' + (v ? ' checked' : '') + '> ' + lab + '</label>';
  const fld = (lab, html) => '<label class="fld"><span>' + lab + '</span>' + html + '</label>';
  const btns = (arrP, i) => '<span class="mini"><button data-act="up" data-p="' + arrP + '" data-i="' + i + '" title="Subir">↑</button><button data-act="down" data-p="' + arrP + '" data-i="' + i + '" title="Bajar">↓</button>' +
    '<button data-act="dup" data-p="' + arrP + '" data-i="' + i + '" title="Duplicar">⧉</button><button data-act="del" data-p="' + arrP + '" data-i="' + i + '" title="Quitar">✕</button></span>';
  const menu = (arrP, sinCols) => '<select class="addsel" data-add="' + arrP + '"><option value="">+ Agregar elemento…</option>' +
    Object.entries(TIPOS).filter(([k]) => !(sinCols && k === 'columnas')).map(([k, v]) => '<option value="' + k + '">' + v.n + '</option>').join('') + '</select>';

  function elEditor(e, p, arrP, i, anidado) {
    let h = '<div class="el"><div class="el-h"><b>' + TIPOS[e.tipo].n + '</b>' + btns(arrP, i) + '</div>';
    switch (e.tipo) {
      case 'texto': h += area(p + '.texto', e.texto, 3, 'Texto. Usa <b>…</b>, <i>…</i>, <rojo>…</rojo>, $x^2$, \\qrcode[height=3cm]{https://…}'); break;
      case 'preguntas':
        h += '<div class="row">' + fld('Numerar desde', inp(p + '.inicio', e.inicio, '', 'n')) + '</div>';
        e.items.forEach((q, j) => {
          h += '<div class="it"><span class="circ">' + ((+e.inicio || 1) + j) + '</span>' + area(p + '.items.' + j + '.texto', q.texto, 2, 'Pregunta') +
            '<span class="esp">' + inp(p + '.items.' + j + '.espacio', q.espacio, 'cm', 'n') + 'cm</span>' + btns(p + '.items', j) + '</div>';
        });
        h += '<button class="add" data-act="item" data-p="' + p + '.items">+ Pregunta</button>'; break;
      case 'lista': h += chk(p + '.ordenada', e.ordenada, 'Numerada') + area(p + '.items', e.items, 3, 'Un ítem por línea', 'l'); break;
      case 'tabla':
        h += chk(p + '.bordes', e.bordes, 'Bordes exteriores') + '<div class="sub-h">Columnas <i>(ancho en cm; vacío = flexible)</i></div>';
        e.columnas.forEach((c, j) => {
          h += '<div class="row">' + inp(p + '.columnas.' + j + '.titulo', c.titulo, 'Título') + inp(p + '.columnas.' + j + '.ancho', c.ancho, 'cm') +
            '<select data-p="' + p + '.columnas.' + j + '.tipo"><option value="texto"' + (c.tipo !== 'estrellas' ? ' selected' : '') + '>Texto</option><option value="estrellas"' + (c.tipo === 'estrellas' ? ' selected' : '') + '>☆☆☆☆☆</option></select>' +
            '<span class="mini"><button data-act="col-del" data-p="' + p + '" data-i="' + j + '">✕</button></span></div>';
        });
        h += '<button class="add" data-act="col-add" data-p="' + p + '">+ Columna</button><div class="sub-h">Filas <i>(alto extra en cm para responder)</i></div>';
        e.filas.forEach((f, j) => {
          h += '<div class="row">' + e.columnas.map((c, k) => c.tipo === 'estrellas' ? '<span class="estr">☆☆☆☆☆</span>' : area(p + '.filas.' + j + '.c.' + k, f.c[k] || '', 1, c.titulo)).join('') +
            '<span class="esp">' + inp(p + '.filas.' + j + '.alto', f.alto, 'cm', 'n') + 'cm</span>' + btns(p + '.filas', j) + '</div>';
        });
        h += '<button class="add" data-act="row-add" data-p="' + p + '">+ Fila</button>'; break;
      case 'imagen': h += '<div class="row">' + fld('Archivo en GUIAS/IMG/', inp(p + '.src', e.src, 'imagen.png')) + fld('Ancho %', inp(p + '.ancho', e.ancho, '', 'n')) + '</div>' + chk(p + '.marco', e.marco, 'Con marco'); break;
      case 'qr': h += fld('Enlace', inp(p + '.url', e.url, 'https://…')) + '<div class="row">' + fld('Texto bajo el QR', inp(p + '.etiqueta', e.etiqueta)) + fld('Alto cm', inp(p + '.alto', e.alto, '', 'n')) + '</div>' + chk(p + '.logo', e.logo, 'Logo al centro'); break;
      case 'columnas':
        h += fld('Ancho columna izquierda (%)', inp(p + '.ancho', e.ancho, '', 'n'));
        ['izq', 'der'].forEach(lado => {
          h += '<div class="col-ed"><div class="sub-h">Columna ' + (lado === 'izq' ? 'izquierda' : 'derecha') + '</div>' +
            e[lado].map((s, j) => elEditor(s, p + '.' + lado + '.' + j, p + '.' + lado, j, true)).join('') + menu(p + '.' + lado, true) + '</div>';
        }); break;
      case 'caja':
        h += '<div class="row"><select data-p="' + p + '.clase">' + Object.entries(K.CAJAS).map(([k, v]) => '<option value="' + k + '"' + (e.clase === k ? ' selected' : '') + '>' + v.nombre + '</option>').join('') + '</select>' +
          inp(p + '.titulo', e.titulo, 'Título opcional') + '</div>' + area(p + '.texto', e.texto, 4, 'Enunciado / contenido') +
          (e.clase === 'ejemplo' || e.clase === 'ejercicio' ? area(p + '.solucion', e.solucion, 3, 'Solución (opcional)') : '') +
          chk(p + '.manual', e.manual, 'Va al manual teórico-práctico'); break;
      case 'espacio': h += fld('Alto (cm)', inp(p + '.cm', e.cm, '', 'n')); break;
    }
    return h + '</div>';
  }

  function editorHTML() {
    let h = '<div class="ayuda">Fecha, horario y curso salen de la planificación. En los textos puedes usar <code>$x^2$</code>, <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code>, <code>&lt;u&gt;</code>, <code>&lt;rojo&gt;</code> y <code>\\qrcode[height=3cm]{enlace}</code>. ' +
      'Las imágenes van en <code>WEB_ESTUDIANTES/' + esc(X.carpeta) + '/GUIAS/IMG/</code>. Máximo ' + CFG.maxPlanas + ' planas. Al guardar, la guía queda en su web.</div>';
    h += '<details class="blk"' + (cerrados.has('cab') ? '' : ' open') + ' data-k="cab"><summary>Encabezado y datos generales</summary><div class="blk-b">' +
      '<div class="auto"><b>' + X.fechaLarga + '</b> · ' + X.horario + '<br><b>Tema:</b> ' + H(X.tema) + '</div>' +
      fld('Título', inp('titulo', S.titulo)) + '<div class="g2">' + fld('Subtítulos (cursiva, uno por línea)', area('subtitulos', S.subtitulos, 2, '', 'l')) +
      fld('Institución (negrita, una por línea)', area('institucion', S.institucion, 2, '', 'l')) + '</div>' +
      '<div class="g2">' + fld('Autores', inp('autores', S.autores)) + fld('Pie de página', inp('pie', S.pie)) + '</div>' +
      '<div class="g3">' + fld('Logo izquierda', inp('logos.izquierda', S.logos.izquierda, 'archivo en IMG/')) + fld('Logo centro', inp('logos.centro', S.logos.centro)) + fld('Logo derecha', inp('logos.derecha', S.logos.derecha)) + '</div>' +
      '<div class="g3">' + fld('QR del encabezado (enlace)', inp('qr.url', S.qr.url, 'https://… (vacío = sin QR)')) + fld('Texto bajo el QR', inp('qr.etiqueta', S.qr.etiqueta)) + fld('Logo al centro de los QR', inp('qrLogo', S.qrLogo, 'archivo en IMG/')) + '</div>' +
      fld('Curso', inp('datos.curso', S.datos.curso)) + fld('Objetivo General', area('datos.objetivoGeneral', S.datos.objetivoGeneral, 3)) +
      fld('Objetivo de la sesión de clase', area('datos.objetivoSesion', S.datos.objetivoSesion, 2)) + '</div></details>';
    S.bloques.forEach((b, i) => {
      const p = 'bloques.' + i;
      if (b.tipo === 'salto') { h += '<div class="blk salto-ed"><span>— Salto de página —</span>' + btns('bloques', i) + '</div>'; return; }
      h += '<details class="blk"' + (cerrados.has(p) ? '' : ' open') + ' data-k="' + p + '"><summary><span class="sum-t">' + (esc(b.titulo) || 'Sección sin título') + '</span>' + btns('bloques', i) + '</summary><div class="blk-b">' +
        '<div class="row">' + fld('Título de la sección', inp(p + '.titulo', b.titulo)) + '<label class="fld w"><span>Tiempo</span>' + inp(p + '.tiempo', b.tiempo, '15 min') + '</label></div>' +
        b.elementos.map((e, j) => elEditor(e, p + '.elementos.' + j, p + '.elementos', j)).join('') + menu(p + '.elementos') + '</div></details>';
    });
    h += '<div class="adds"><button class="add" data-act="sec-add">+ Sección</button><button class="add" data-act="salto-add">+ Salto de página</button></div>';
    return '<div class="editor">' + h + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* 6. Interfaz                                                         */
  /* ------------------------------------------------------------------ */
  function estado(msg, tipo) { const e = document.getElementById('estado'); if (e) { e.textContent = msg; e.className = 'estado ' + (tipo || ''); } }
  function toolbar() {
    const tab = (k, t) => '<button data-tab="' + k + '" class="tab' + (vista === k ? ' on' : '') + '">' + t + '</button>';
    if (!ED) return '<div class="toolbar"><a href="' + K.urls.volver + '">← Volver a mi página</a><b class="cid">Guía · Clase ' + pad(X.n) + '</b>' +
      '<span class="sp"></span><button data-act="imprimir" class="save">🖨 Imprimir / guardar PDF</button></div>';
    return '<div class="toolbar"><a href="' + K.urls.hub + '">↑ Planificación general</a>' +
      (prev ? '<a href="' + K.urls.guia(prev) + '">← ' + prev + '</a>' : '<a class="dis">←</a>') + '<b class="cid">Guía ' + id + (existe ? '' : ' · NUEVA') + '</b>' +
      (next ? '<a href="' + K.urls.guia(next) + '">' + next + ' →</a>' : '<a class="dis">→</a>') +
      '<a href="' + K.urls.aula(id) + '">Planificación de aula</a><a href="' + K.urls.pres(id) + '" target="_blank">▶ Presentación</a>' +
      (existe ? '<a href="' + K.urls.verGuia(id) + '" target="_blank" title="Así la ve el estudiante en su web">👁 En su web</a>' : '') +
      '<span class="sp"></span><span id="planas" class="planas"></span>' + tab('ver', 'Ver') + tab('editar', 'Editar') + tab('tex', 'LaTeX') +
      '<button data-act="imprimir" title="Imprimir o guardar como PDF">🖨</button><button data-act="guardar" class="save">Guardar</button><span id="estado" class="estado"></span></div>';
  }
  function refrescarPreview() {
    const pv = app.querySelector('.preview') || app.querySelector('.solo');
    if (!pv) return;
    pv.innerHTML = vistaHTML(); K.math(pv); K.qrs(pv);
    ajustarZoom();
    const n = paginar(pv), el = document.getElementById('planas');
    if (el) { el.textContent = '≈ ' + n + ' plana' + (n === 1 ? '' : 's') + ' de ' + CFG.maxPlanas; el.className = 'planas ' + (n > CFG.maxPlanas ? 'mal' : 'bien'); }
  }
  function ajustarZoom() {
    const pv = app.querySelector('.preview'); if (!pv) return;
    const hoja = pv.querySelector('.hoja'); if (!hoja) return;
    const disp = pv.clientWidth - 24, w = 794;
    hoja.style.zoom = disp < w ? (disp / w).toFixed(3) : 1;
  }
  function pintar() {
    const scrollEd = (app.querySelector('.editor') || {}).scrollTop || 0;
    let body;
    if (vista === 'ver') body = '<div class="solo"></div>';
    else if (vista === 'editar') body = '<div class="split">' + editorHTML() + '<div class="preview"></div></div>';
    else body = '<div class="texbox"><div class="texbar"><button data-act="copiar">Copiar .tex</button><button data-act="bajar-tex">Descargar ' + id + '.tex</button>' +
      '<span>Compílalo dentro de la carpeta <code>GUIAS</code> (las imágenes se buscan en <code>IMG/</code>). Necesita los paquetes <code>fontawesome</code>, <code>qrcode</code> y <code>tcolorbox</code>.</span></div><pre id="tex"></pre></div>';
    app.innerHTML = toolbar() + body;
    if (vista === 'tex') document.getElementById('tex').textContent = genTex();
    else refrescarPreview();
    const ed = app.querySelector('.editor'); if (ed) ed.scrollTop = scrollEd;
    if (!ED) return;
    if (!existe) estado('Guía nueva: aún no está guardada', 'warn'); else if (sucio) estado('Cambios sin guardar', 'warn');
  }
  function cambio(reEditor) {
    sucio = true; borrador.guardar(); estado('Cambios sin guardar (borrador automático)', 'warn');
    if (reEditor) pintar(); else { clearTimeout(cambio.t); cambio.t = setTimeout(refrescarPreview, 300); }
  }

  app.addEventListener('input', e => {
    const p = e.target.dataset.p; if (!p) return;
    const t = e.target.dataset.t;
    const v = t === 'b' ? e.target.checked : t === 'n' ? (e.target.value === '' ? '' : +e.target.value) : t === 'l' ? e.target.value.split('\n').map(s => s.trim()).filter(Boolean) : e.target.value;
    setP(S, p, v);
    if (/\.titulo$/.test(p) && /^bloques\.\d+\.titulo$/.test(p)) { const s = e.target.closest('details').querySelector('.sum-t'); if (s) s.textContent = v || 'Sección sin título'; }
    cambio(e.target.tagName === 'SELECT');
  });
  app.addEventListener('change', e => {
    if (e.target.dataset.p && e.target.tagName === 'SELECT') { setP(S, e.target.dataset.p, e.target.value); cambio(true); return; }
    const add = e.target.dataset.add; if (!add || !e.target.value) return;
    getP(S, add).push(TIPOS[e.target.value].d()); cambio(true);
  });
  app.addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.k; if (k) e.target.open ? cerrados.delete(k) : cerrados.add(k); }, true);
  window.addEventListener('resize', () => { ajustarZoom(); });

  app.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { vista = b.dataset.tab; pintar(); return; }
    const act = b.dataset.act; if (!act) return;
    e.preventDefault(); e.stopPropagation();
    const p = b.dataset.p, i = +b.dataset.i;
    const arr = p != null ? getP(S, p) : null;
    switch (act) {
      case 'imprimir': window.print(); return;
      case 'guardar': {
        if (!ED) return;
        const r = await K.guardarArchivo('GUIAS', id + '.js', serializar());
        if (r === 'carpeta') { const nueva = !existe; existe = true; sucio = false; borrador.borrar(); if (nueva) pintar(); estado('Guardada en su web: GUIAS/' + id + '.js ✓', 'ok'); }
        return;
      }
      case 'copiar': if (await K.copiar(genTex())) estado('LaTeX copiado al portapapeles ✓', 'ok'); return;
      case 'bajar-tex': K.descargar(id + '.tex', genTex(), 'application/x-tex;charset=utf-8'); return;
      case 'up': if (i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; break;
      case 'down': if (i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; break;
      case 'dup': arr.splice(i + 1, 0, JSON.parse(JSON.stringify(arr[i]))); break;
      case 'del': if (!confirm('¿Quitar este elemento?')) return; arr.splice(i, 1); break;
      case 'item': arr.push({ texto: '', espacio: 3 }); break;
      case 'col-add': arr.columnas.push({ titulo: '', ancho: '', tipo: 'texto' }); arr.filas.forEach(f => f.c.push('')); break;
      case 'col-del': if (arr.columnas.length < 2) return; arr.columnas.splice(i, 1); arr.filas.forEach(f => f.c.splice(i, 1)); break;
      case 'row-add': arr.filas.push({ c: arr.columnas.map(() => ''), alto: arr.filas.length ? arr.filas[arr.filas.length - 1].alto : 1.5 }); break;
      case 'sec-add': S.bloques.push(seccion('Actividad ' + S.bloques.filter(x => x.tipo === 'seccion').length + ': ', '', [])); break;
      case 'salto-add': S.bloques.push({ tipo: 'salto' }); break;
      default: return;
    }
    cambio(true);
  });
  window.addEventListener('beforeunload', e => { if (sucio) { e.preventDefault(); e.returnValue = ''; } });

  /* ------------------------------------------------------------------ */
  /* 7. Arranque                                                         */
  /* ------------------------------------------------------------------ */
  function iniciar(datos) {
    existe = !!datos;
    if (!ED && !datos) { app.innerHTML = '<p style="padding:20px">Esta guía todavía no está disponible.</p>'; return; }
    S = normalizar(datos ? JSON.parse(JSON.stringify(datos)) : plantilla());
    vista = existe || !ED ? 'ver' : 'editar';
    pintar();
    if (!ED) return;
    const bor = borrador.leer();
    if (bor && JSON.stringify(bor.s) !== JSON.stringify(S)) {
      const bar = document.createElement('div'); bar.className = 'borrador';
      bar.innerHTML = 'Hay un borrador sin guardar del ' + new Date(bor.t).toLocaleString('es-CL') + '. <button data-b="si">Recuperar borrador</button> <button data-b="no">Descartar</button>';
      app.insertBefore(bar, app.children[1]);
      bar.onclick = ev => { const k = ev.target.dataset.b; if (!k) return; if (k === 'si') { S = normalizar(bor.s); sucio = true; vista = 'editar'; } else borrador.borrar(); pintar(); };
    }
  }
  K.leerDatos('GUIAS', 'GUIAS').then(iniciar);

  /* Para el manual y otras páginas */
  window.GUIA_RENDER = { elHTML, elTex };
})();
