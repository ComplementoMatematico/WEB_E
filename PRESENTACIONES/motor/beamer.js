/* =====================================================================
   EXPORTADOR A BEAMER
   ---------------------------------------------------------------------
   Lee cada diapositiva TAL COMO LA ESCRIBISTE (antes de que el motor la
   transforme) y la traduce a un frame de Beamer con el mismo aspecto:
   barra gris superior, título azul, pie azul/gris/azul.

   Traducciones:
     <section data-titulo="X">        → \begin{frame}{X}
     class="fragment"                 → \pause
     <p>, <strong>, <em>, <u>         → párrafo, \textbf, \emph, \underline
     $…$  \(…\)  \[…\]  $$…$$         → fórmulas (iguales)
     <ul>, <ol>, <ol class="agenda">  → itemize, enumerate, agenda con minutos
     .definicion .teorema … .bloque   → cajas tcolorbox (mismos colores)
     .columnas                        → columns
     .pyr (pregunta/respuesta)        → \only<…> (aparecen por pasos)
     <figure>/<img>                   → \includegraphics (carpeta IMG/)
     <table>                          → tabular
     .qr                              → \qrcode
     <video>, <iframe>                → QR + enlace (data-enlace="https://…")
     <svg>, <canvas>, otros           → aviso "ver versión HTML"
   ===================================================================== */
window.BEAMER = (function () {
  'use strict';
  const UNI = { '≈': '$\\approx$', '≤': '$\\leq$', '≥': '$\\geq$', '≠': '$\\neq$', '→': '$\\to$', '←': '$\\leftarrow$', '⇒': '$\\Rightarrow$', '⇔': '$\\Leftrightarrow$',
    '∈': '$\\in$', '∉': '$\\notin$', '∞': '$\\infty$', '±': '$\\pm$', '×': '$\\times$', '÷': '$\\div$', '·': '$\\cdot$', 'π': '$\\pi$', 'θ': '$\\theta$', 'α': '$\\alpha$',
    'β': '$\\beta$', 'Δ': '$\\Delta$', '∀': '$\\forall$', '∃': '$\\exists$', '¬': '$\\neg$', '∧': '$\\wedge$', '∨': '$\\vee$', '∩': '$\\cap$', '∪': '$\\cup$', '⊂': '$\\subset$',
    '⊆': '$\\subseteq$', '∅': '$\\emptyset$', 'ℝ': '$\\mathbb{R}$', 'ℕ': '$\\mathbb{N}$', 'ℤ': '$\\mathbb{Z}$', 'ℚ': '$\\mathbb{Q}$', '²': '$^2$', '³': '$^3$', '…': '\\ldots{}',
    '✓': '\\faCheck{}', '✔': '\\faCheck{}', '⌛': '\\faHourglassHalf{}', '☆': '\\faStarO{}', '★': '\\faStar{}', '−': '$-$', '◔': '\\faClockO{}', '⤢': '\\faExpand{}', '⬇': '\\faDownload{}', '▶': '\\faPlay{}' };
  const RE_UNI = /[≈≤≥≠→←⇒⇔∈∉∞±×÷·πθαβΔ∀∃¬∧∨∩∪⊂⊆∅ℝℕℤℚ²³…✓✔⌛☆★−◔⤢⬇▶]/g;
  /* Dentro de código (verbatim) no hay comandos: se usan equivalentes simples */
  const ASCII = { '−': '-', '→': '->', '←': '<-', '⇒': '=>', '≈': '~', '≤': '<=', '≥': '>=', '≠': '!=', '…': '...', '✓': 'v', '✔': 'v', '⌛': '', '·': '.', '◔': '', '“': '"', '”': '"', '‘': "'", '’': "'" };
  const aASCII = s => s.replace(/[−→←⇒≈≤≥≠…✓✔⌛·◔“”‘’]/g, c => ASCII[c]).replace(/[^\x00-\x7FáéíóúÁÉÍÓÚñÑüÜ¿¡°ªº]/g, '?');
  const escT = s => s.replace(/[\\{}&%#_^~$]/g, c => ({ '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '&': '\\&', '%': '\\%', '#': '\\#', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}', '$': '\\$' }[c])).replace(RE_UNI, c => UNI[c]);
  const escURL = u => String(u || '').replace(/([%#])/g, '\\$1');
  const RE_MATE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$]+?\$)/;
  function texto(s) {
    return s.split(RE_MATE).map((p, i) => {
      if (!(i % 2)) return escT(p.replace(/\s+/g, ' '));
      if (p.startsWith('$$')) return '\\[' + p.slice(2, -2) + '\\]';
      if (p.startsWith('\\(')) return '$' + p.slice(2, -2) + '$';
      return p;
    }).join('');
  }

  const CAJAS = { definicion: ['Definición', '001641'], teorema: ['Teorema', '001641'], propiedad: ['Propiedad', '001641'], ejemplo: ['Ejemplo', '001641'], ejercicio: ['Ejercicio', '001641'], observacion: ['Observación', '001641'], bloque: ['', '001641'] };
  const BLOQUE_TAGS = new Set(['P', 'UL', 'OL', 'DIV', 'TABLE', 'FIGURE', 'IMG', 'VIDEO', 'IFRAME', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'BLOCKQUOTE', 'SVG', 'CANVAS', 'HR']);
  let avisos = [], fragil = false;
  /* Dentro de una caja (tcolorbox) un \pause deja "abierta" la invisibilidad hasta el final del
     frame y el pie del PDF desaparece. Por eso, dentro de cajas, cada fragmento abre y cierra su
     propio paso: \item<+(1)-> en listas y \uncover<+(1)->{…} en lo demás (mismo orden de aparición). */
  let enCaja = 0;
  const conPaso = (tex, fr) => {
    if (!fr) return tex;
    if (!enCaja) return '\\pause ' + tex;
    return tex.startsWith('\\item') ? '\\item<+(1)->' + tex.slice(5) : '\\uncover<+(1)->{' + tex + '}';
  };

  /* ---------- en línea ---------- */
  function inl(n) {
    let out = '';
    n.childNodes.forEach(c => {
      if (c.nodeType === 3) { out += texto(c.nodeValue); return; }
      if (c.nodeType !== 1) return;
      const t = c.tagName, x = inl(c);
      const rojo = t === 'ROJO' || c.classList.contains('rojo');
      if (rojo) out += '\\textcolor{ubbazul}{\\textbf{' + x + '}}';
      else if (t === 'B' || t === 'STRONG') out += '\\textbf{' + x + '}';
      else if (t === 'I' || t === 'EM') out += '\\emph{' + x + '}';
      else if (t === 'U') out += '\\underline{' + x + '}';
      else if (t === 'BR') out += '\\\\ ';
      else if (t === 'CODE') out += '\\texttt{' + x + '}';
      else if (t === 'SUB') out += '\\textsubscript{' + x + '}';
      else if (t === 'SUP') out += '\\textsuperscript{' + x + '}';
      else if (t === 'A') out += '\\href{' + escURL(c.getAttribute('href')) + '}{' + x + '}';
      else if (t === 'IMG') out += '\\includegraphics[height=1.2em]{' + imgRuta(c.getAttribute('src')) + '}';
      else if (t === 'SCRIPT' || t === 'STYLE') { /* nada */ }
      else out += x;
    });
    return out;
  }
  const imgRuta = s => (s || '').replace(/^\.\//, '');
  const esBloque = c => c.nodeType === 1 && (BLOQUE_TAGS.has(c.tagName.toUpperCase()) || c.classList.contains('qr'));
  const pausa = el => el.classList && el.classList.contains('fragment') && !enCaja ? '\\pause\n' : '';

  /* Mezcla de texto suelto y bloques dentro de un mismo elemento */
  function mixto(el) {
    let out = '', buf = '';
    const vaciar = () => { if (buf.trim()) out += buf.trim() + '\n\n'; buf = ''; };
    el.childNodes.forEach(c => {
      if (esBloque(c)) { vaciar(); out += blk(c); }
      else if (c.nodeType === 3) buf += texto(c.nodeValue);
      else if (c.nodeType === 1) { const tmp = document.createElement('div'); tmp.appendChild(c.cloneNode(true)); buf += conPaso(inl(tmp), c.classList.contains('fragment')); }
    });
    vaciar();
    return out;
  }

  function recurso(el, tipo) {
    const url = el.dataset.enlace || el.getAttribute('src') || '';
    const lbl = el.dataset.etiqueta || (tipo === 'video' ? 'Ver el video' : 'Abrir el recurso interactivo');
    if (!/^https?:/.test(url)) {
      // archivo local: un QR no serviría (apunta a tu computador) → recuadro con enlace al archivo junto al PDF
      avisos.push('«' + url + '» es un archivo local: agrega data-enlace="https://…" (p. ej. Dropbox) para que en el PDF salga un QR.');
      return '{\\centering\\fbox{\\parbox{0.6\\linewidth}{\\centering\\vspace{6pt}{\\Large ' + (tipo === 'video' ? '\\faFilm' : '\\faExternalLink') + '}\\par\\vspace{4pt}' +
        '\\href{run:' + escURL(url) + '}{\\small ' + texto(lbl) + '}\\par{\\scriptsize\\texttt{' + escT(url) + '}}\\par\\vspace{6pt}}}\\par}\n';
    }
    const alto = el.classList.contains('mitad') ? '4.6cm' : '3.2cm';   // en media diapositiva, QR más grande
    return '{\\centering {\\color[HTML]{1F3554}\\qrcode[height=' + alto + ']{' + escURL(url) + '}}\\par\\vspace{4pt}\n\\href{' + escURL(url) + '}{\\small ' + (tipo === 'video' ? '\\faPlayCircle' : '\\faExternalLink') + '\\ ' + texto(lbl) + '}\\par}\n';
  }

  /* ---------- bloques ---------- */
  function blk(el) {
    if (el.nodeType !== 1) return '';
    if (enCaja && el.classList.contains('fragment')) { const c = el.cloneNode(true); c.classList.remove('fragment'); return '\\uncover<+(1)->{%\n' + blk(c).trim() + '}\n'; }
    const t = el.tagName.toUpperCase(), cl = el.classList, pre = pausa(el);
    const caja = Object.keys(CAJAS).find(k => cl.contains(k));
    if (caja) {
      const tit = el.dataset.titulo ? '[' + texto(el.dataset.titulo) + ']' : '';
      enCaja++; const dentro = mixto(el).trim(); enCaja--;
      return pre + '\\begin{' + caja + '}' + tit + '\n' + dentro + '\n\\end{' + caja + '}\n';
    }
    if (cl.contains('solucion')) return pre + '\\textbf{Solución.} ' + mixto(el).trim() + '\n\n';
    if (cl.contains('columnas')) {
      const hijos = Array.from(el.children);
      const a = (el.dataset.anchos ? el.dataset.anchos.split(',').map(Number) : hijos.map(() => 1));
      const suma = a.reduce((x, y) => x + (y || 1), 0);
      // una columna "simple" (<div> sin clase especial) se recorre por dentro; si la columna ES un bloque (código, tabla, caja…) se traduce entera
      const simple = h => h.tagName === 'DIV' && !Array.from(h.classList).some(c => c !== 'fragment');
      return pre + '\\begin{columns}[T]\n' + hijos.map((h, i) => '\\begin{column}{' + (0.96 * (a[i] || 1) / suma).toFixed(3) + '\\textwidth}\n' +
        (simple(h) ? pausa(h) + mixto(h).trim() : blk(h).trim()) + '\n\\end{column}').join('\n') + '\n\\end{columns}\n';
    }
    if (cl.contains('mapa')) {   // mapa conceptual: raíz → caja, y ramas con flecha
      const ramas = Array.from(el.querySelector('.mapa-ramas').children), n = ramas.length, que = el.querySelector('.mapa-que b');
      let d = '{\\centering\\begin{tikzpicture}[x=0.96\\textwidth,y=1cm,ubbazul,thick]\n\\node[font=\\Large\\bfseries] (r) at (0.5,1) {' + inl(el.querySelector('.mapa-raiz')).trim() + '};\n';
      if (que) d += '\\draw[-stealth] (r.east) -- node[above,font=\\scriptsize\\itshape]{?`Qué es?} ++(1.6cm,0) node[draw,right,font=\\scriptsize,align=center,text width=3cm] {' + inl(que).trim() + '};\n';
      d += '\\draw (r.south) -- (0.5,0.35);\n\\draw (' + (0.5 / n).toFixed(4) + ',0.35) -- (' + (1 - 0.5 / n).toFixed(4) + ',0.35);\n' + ramas.map((_, i) => '\\draw[-stealth] (' + ((i + 0.5) / n).toFixed(4) + ',0.35) -- ++(0,-0.35);').join('\n') + '\n\\path (0,0) (1,0);\n\\end{tikzpicture}\\par}\n';
      return pre + d + '\\begin{columns}[T]\n' + ramas.map(r => '\\begin{column}{' + (0.94 / n).toFixed(3) + '\\textwidth}\\centering\\scriptsize\n' + pausa(r) + '{\\bfseries\\color{ubbazul} ' + inl(r.querySelector('h4')).trim() + '\\par}\\smallskip\n' + mixto((c => { c.querySelector('h4').remove(); return c; })(r.cloneNode(true))).trim() + '\n\\end{column}').join('\n') + '\n\\end{columns}\n\\medskip\n';
    }
    if (cl.contains('pyr')) return pre + pyr(el);
    if (cl.contains('qr')) return pre + '{\\centering {\\color[HTML]{1F3554}\\qrcode[height=3cm]{' + escURL(el.dataset.url) + '}}\\par' + (el.dataset.etiqueta ? '\\vspace{3pt}{\\small ' + texto(el.dataset.etiqueta) + '}\\par' : '') + '}\n';
    if (cl.contains('codigo') || t === 'PRE') { fragil = true; return pre + '\\begingroup\\footnotesize\n\\begin{verbatim}\n' + aASCII(el.textContent.replace(/\n+$/, '')) + '\n\\end{verbatim}\n\\endgroup\n'; }
    switch (t) {
      case 'P': return pre + inl(el).trim() + '\n\n';
      case 'H1': case 'H2': case 'H3': case 'H4': case 'H5': case 'H6': return pre + '{\\large\\bfseries\\color{ubbazul} ' + inl(el).trim() + '}\\par\\smallskip\n';
      case 'UL': case 'OL': {
        if (cl.contains('agenda')) return pre + '\\begin{itemize}\n' + Array.from(el.children).map((li, i) => conPaso('\\item[\\color{ubbazul}\\textbf{' + String(i + 1).padStart(2, '0') + '}] ' + inl(li).trim() + (li.dataset.min ? ' \\hfill \\textit{' + li.dataset.min + ' min}' : ''), li.classList.contains('fragment'))).join('\n') + '\n\\end{itemize}\n';
        if (cl.contains('toc-list')) return pre + '\\begin{itemize}\n' + Array.from(el.children).map(li => '\\item ' + (li.classList.contains('current') ? '{\\large\\bfseries\\color{ubbazul} ' + inl(li).trim() + '}' : '{\\color{gray!60} ' + inl(li).trim() + '}')).join('\n') + '\n\\end{itemize}\n';
        const env = t === 'OL' ? 'enumerate' : 'itemize';
        return pre + '\\begin{' + env + '}\n' + Array.from(el.children).filter(li => li.tagName === 'LI').map(li => conPaso('\\item ' + mixto(li).trim(), li.classList.contains('fragment'))).join('\n') + '\n\\end{' + env + '}\n';
      }
      case 'FIGURE': {
        const img = el.querySelector('img'), cap = el.querySelector('figcaption');
        const alto = cl.contains('cuadrante') ? '0.38' : '0.6';   // cuadrante: mitad superior del frame
        return pre + '{\\centering\n' + (img ? '\\includegraphics[width=0.85\\linewidth,height=' + alto + '\\textheight,keepaspectratio]{' + imgRuta(img.getAttribute('src')) + '}\\par\n' : '') + (cap ? '{\\small\\itshape ' + inl(cap).trim() + '}\\par\n' : '') + '}\n';
      }
      case 'IMG': return pre + '{\\centering\\includegraphics[width=0.85\\linewidth,height=0.6\\textheight,keepaspectratio]{' + imgRuta(el.getAttribute('src')) + '}\\par}\n';
      case 'TABLE': {
        const filas = Array.from(el.querySelectorAll('tr'));
        const n = Math.max(...filas.map(f => f.children.length), 1);
        return pre + '{\\centering\\small\n\\begin{tabular}{|' + 'c|'.repeat(n) + '}\n\\hline\n' + filas.map(f => {
          const cab = f.parentElement.tagName === 'THEAD' || Array.from(f.children).every(c => c.tagName === 'TH');
          const celdas = Array.from(f.children).map(c => cab ? '\\cellcolor{ubbazul}\\textcolor{white}{\\textbf{' + inl(c).trim() + '}}' : inl(c).trim());
          return celdas.join(' & ') + ' \\\\ \\hline';
        }).join('\n') + '\n\\end{tabular}\\par}\n';
      }
      case 'VIDEO': return pre + recurso(el, 'video');
      case 'IFRAME': return pre + recurso(el, 'iframe');
      case 'SVG': case 'CANVAS':
        avisos.push('Una diapositiva tiene un gráfico interactivo (' + t.toLowerCase() + '): en el PDF aparece como aviso.');
        return pre + '{\\centering\\fbox{\\parbox{0.7\\linewidth}{\\centering\\small\\itshape Contenido interactivo: ver la versión HTML de la presentación.}}\\par}\n';
      case 'HR': return '\\par\\noindent\\rule{\\linewidth}{0.4pt}\\par\n';
      case 'SCRIPT': case 'STYLE': return '';
      default: return pre + mixto(el);
    }
  }

  /* Preguntas y respuestas: P1 → P1+R1 → P2 → P2+R2 … */
  function pyr(el) {
    const items = Array.from(el.children).filter(c => c.classList.contains('pregunta') || c.classList.contains('respuesta'));
    let paso = 0, out = '', qi = -1;
    const grupos = [];
    items.forEach(c => {
      paso++;
      if (c.classList.contains('pregunta')) { grupos.push({ q: inl(c).trim(), desde: paso, hasta: paso, r: null }); }
      else if (grupos.length) { const g = grupos[grupos.length - 1]; g.r = { txt: inl(c).trim(), en: paso }; g.hasta = paso; }
    });
    grupos.forEach(g => {
      out += '\\only<' + g.desde + (g.hasta > g.desde ? '-' + g.hasta : '') + '>{%\n  {\\large\\bfseries\\color{ubbazul} ' + g.q + '}\\par\\medskip\n';
      if (g.r) out += '  \\only<' + g.r.en + '>{\\begin{tcolorbox}[colback=white,colframe=ubbpalido,boxrule=0pt,leftrule=3pt,sharp corners]' + g.r.txt + '\\end{tcolorbox}}\n';
      out += '}\n';
    });
    return out;
  }

  /* ---------- un frame por diapositiva ---------- */
  function frame(s) {
    const cl = s.classList, titulo = s.dataset.titulo ? texto(s.dataset.titulo) : '';
    fragil = false;
    if (cl.contains('portada')) return '\\begin{frame}\n\\titlepage\n\\end{frame}\n';
    if (cl.contains('final') || cl.contains('final-ampolleta')) {
      const frases = Array.from(s.querySelectorAll('.calligra')).map(c => inl(c).trim());
      return '\\begin{frame}\n\\centering\\vfill\n' + frases.map(f => '{\\fontfamily{pzc}\\selectfont\\Huge\\color{ubbazul} ' + f + '\\par}\\bigskip\n').join('') + '\\vfill\n\\end{frame}\n';
    }
    let cuerpo = mixto(s).trim();
    if (cuerpo.startsWith('{')) cuerpo = '\\relax\n' + cuerpo;   // si no, Beamer cree que esa llave es un subtítulo del frame
    const centro = cl.contains('centro');
    const opc = [centro ? 'c' : 't'].concat(fragil ? ['fragile'] : []);
    const tiempo = s.dataset.tiempo ? ' \\hfill {\\small ' + texto(s.dataset.tiempo) + ' \\faHourglassHalf}' : '';
    return '\\begin{frame}[' + opc.join(',') + ']' + (titulo ? '{' + titulo + tiempo + '}' : '') + '\n' + (centro ? '\\centering\n' : '') + cuerpo + '\n\\end{frame}\n';
  }

  function generar(P) {
    avisos = [];
    const M = P.meta, L = (M.logos || []).filter(l => !/^data:/.test(l));
    let x = '%========================================\n% PRESENTACIÓN · ' + texto(M.titulo || P.id).toUpperCase() + '\n% ' + P.id + (M.fechaTexto ? ' · ' + M.fechaTexto : '') + ' · exportado desde el motor HTML\n';
    x += '% Compilar junto a la carpeta IMG/ (mismas imágenes que la versión HTML).\n%========================================\n';
    x += '\\documentclass[aspectratio=169,11pt]{beamer}\n\\usepackage[spanish,es-nodecimaldot]{babel}\n\\usepackage[utf8]{inputenc}\n\\usepackage[T1]{fontenc}\n';
    x += '\\usepackage{newtxtext,newtxmath}\n\\usefonttheme{serif}\n\\usepackage{graphicx}\n\\graphicspath{{IMG/}{./}}\n\\usepackage{qrcode}\n\\usepackage{fontawesome}\n\\usepackage{tikz}\n\\usepackage[most]{tcolorbox}\n';
    x += '\\usepackage{colortbl}\n\n%---------------------------\n% Colores de la plantilla\n%---------------------------\n';
    x += '\\definecolor{ubbazul}{HTML}{001641}\n\\definecolor{ubbsuave}{HTML}{13306B}\n\\definecolor{ubbpalido}{HTML}{5B7099}\n\\definecolor{ubbgris}{HTML}{E4E4E4}\n\n';
    x += '\\setbeamertemplate{navigation symbols}{}\n\\setbeamercolor{normal text}{fg=black!85}\n\\setbeamercolor{structure}{fg=ubbazul}\n';
    x += '\\setbeamercolor{frametitle}{bg=ubbazul,fg=white}\n\\setbeamerfont{frametitle}{size=\\large,series=\\bfseries}\n';
    x += '\\setbeamercolor{cabecera}{bg=ubbgris,fg=ubbsuave}\n\\setbeamercolor{pie azul}{bg=ubbazul,fg=white}\n\\setbeamercolor{pie gris}{bg=ubbgris,fg=ubbazul}\n';
    x += '\\setbeamertemplate{itemize item}{\\raisebox{0.15em}{\\tikz\\fill[ubbazul](0,0)circle(0.09);}}\n\\setbeamertemplate{itemize subitem}{\\raisebox{0.15em}{\\tikz\\draw[ubbazul,line width=0.8pt](0,0)circle(0.07);}}\n';
    x += '\\setbeamertemplate{enumerate item}{\\color{ubbazul}\\bfseries\\insertenumlabel.}\n\n';
    x += '% Barra superior (como la plantilla HTML)\n\\setbeamertemplate{headline}{%\n  \\begin{beamercolorbox}[wd=\\paperwidth,ht=2.6ex,dp=1ex]{cabecera}%\n    \\hspace{1.2em}\\tiny\\bfseries\\MakeUppercase{' + texto(M.area || '') + '}\\hfill\\MakeUppercase{' + texto(M.titulo || '') + '}\\hfill\\MakeUppercase{' + texto(M.institucionCorta || '') + '}\\hspace{1.2em}%\n  \\end{beamercolorbox}%\n  {\\color{ubbazul}\\hrule height 1pt}}\n';
    x += '% Título de cada frame (banda azul)\n\\setbeamertemplate{frametitle}{%\n  \\nointerlineskip\\begin{beamercolorbox}[wd=\\paperwidth,ht=2.8ex,dp=1.4ex,leftskip=1.6em,rightskip=1.6em]{frametitle}%\n    \\usebeamerfont{frametitle}\\insertframetitle\n  \\end{beamercolorbox}}\n';
    x += '% Pie azul | gris | azul\n\\setbeamertemplate{footline}{%\n  \\leavevmode\\hbox{%\n  \\begin{beamercolorbox}[wd=.30\\paperwidth,ht=2.6ex,dp=1.2ex,center]{pie azul}\\scriptsize\\bfseries ' + texto(M.autor || '') + '\\end{beamercolorbox}%\n' +
      '  \\begin{beamercolorbox}[wd=.40\\paperwidth,ht=2.6ex,dp=1.2ex,center]{pie gris}\\scriptsize\\bfseries ' + texto(M.pie || '') + '\\end{beamercolorbox}%\n' +
      '  \\begin{beamercolorbox}[wd=.30\\paperwidth,ht=2.6ex,dp=1.2ex,right]{pie azul}\\scriptsize\\bfseries \\insertframenumber{} / \\inserttotalframenumber\\hspace{1.2em}' + texto(M.fechaTexto || '') + '\\hspace{1.2em}\\end{beamercolorbox}}}\n';
    x += '% Portada\n\\setbeamercolor{caja titulo}{bg=ubbazul,fg=white}\n\\setbeamertemplate{title page}{%\n  \\centering\\vfill\n  \\begin{beamercolorbox}[wd=0.82\\textwidth,sep=12pt,center,rounded=true]{caja titulo}%\n    {\\Large\\bfseries\\inserttitle\\par}\\vspace{6pt}{\\small\\insertsubtitle\\par}\n  \\end{beamercolorbox}\\par\\vspace{12pt}\n' +
      '  {\\large\\bfseries\\insertauthor\\par}\\vspace{4pt}{\\small\\color{black!70}\\insertinstitute\\par}\\vspace{4pt}{\\footnotesize\\color{black!60}\\insertdate\\par}\\vspace{10pt}\\inserttitlegraphic\\vfill}\n\n';
    x += '%---------------------------\n% Cajas (mismos colores que guías y manual)\n%---------------------------\n\\tcbset{sharp corners}\n';
    Object.entries(CAJAS).forEach(([k, v]) => {
      x += '\\definecolor{c' + k + '}{HTML}{' + v[1] + '}\n\\newtcolorbox{' + k + '}[1][]{enhanced, colback=white, colframe=c' + k + ', boxrule=1pt, left=5pt, right=5pt, top=3pt, bottom=3pt, fonttitle=\\bfseries\\small, coltitle=white, ' +
        (v[0] ? 'title={' + v[0] + '\\ifx\\relax#1\\relax\\else\\ (#1)\\fi}' : 'title={#1}') + '}\n';
    });
    const sub = (M.subtitulo ? texto(M.subtitulo) + '\\\\ ' : '') + (M.curso ? texto(M.curso) + ' · Sección ' + texto(String(M.seccion || '')) + (M.semana ? ' · Semana ' + String(M.semana).padStart(2, '0') + ', clase ' + M.sesion : '') : texto(M.area || ''));
    x += '\n\\title{' + texto(M.titulo || '') + '}\n\\subtitle{' + sub + '}\n\\author{' + texto(M.autor || '') + '}\n\\institute{' + (M.institucion || []).map(texto).join('\\\\ ') + '}\n';
    x += '\\date{' + texto((M.fechaTexto || '') + (M.horario ? ' · ' + M.horario : '')) + '}\n';
    x += '\\titlegraphic{' + L.map(l => '\\includegraphics[height=1.3cm]{' + imgRuta(l) + '}').join('\\hspace{1.5cm}') + '}\n\n\\begin{document}\n\n';
    P.fuente.forEach((s, i) => { x += '% ── Diapositiva ' + (i + 1) + (s.dataset.titulo ? ': ' + s.dataset.titulo : '') + ' ──\n' + frame(s) + '\n'; });
    x += '\\end{document}\n';
    if (P.fuente.some(s => s.querySelector('.pyr')) && P.fuente.some(s => s.querySelector('.pyr') && s.querySelector('.fragment'))) avisos.push('Una diapositiva mezcla preguntas/respuestas (pyr) con fragmentos: revisa el orden de aparición en el PDF.');
    return { tex: x, avisos: [...new Set(avisos)] };
  }

  function mostrar(P) {
    const r = generar(P);
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="modal-box"><div class="modal-bar"><b>Beamer · ' + P.id + '.tex</b><button data-a="copiar">Copiar</button><button data-a="bajar">Descargar ' + P.id + '.tex</button><button data-a="cerrar">Cerrar ✕</button></div>' +
      '<div class="modal-nota">Compílalo en la carpeta PRESENTACIONES (usa las imágenes de <code>IMG/</code>). Requiere los paquetes <code>qrcode</code>, <code>fontawesome</code> y <code>tcolorbox</code>.' +
      (r.avisos.length ? '<br><b>Revisar:</b> ' + r.avisos.join(' · ') : '') + '</div><pre></pre></div>';
    m.querySelector('pre').textContent = r.tex;
    m.addEventListener('click', async e => {
      const a = e.target.dataset.a; if (e.target === m || a === 'cerrar') { m.remove(); return; }
      if (a === 'copiar') { try { await navigator.clipboard.writeText(r.tex); e.target.textContent = 'Copiado ✓'; } catch (er) { const t = document.createElement('textarea'); t.value = r.tex; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); e.target.textContent = 'Copiado ✓'; } }
      if (a === 'bajar') { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([r.tex], { type: 'application/x-tex;charset=utf-8' })); l.download = P.id + '.tex'; document.body.appendChild(l); l.click(); setTimeout(() => l.remove(), 500); }
    });
    document.addEventListener('keydown', function cerrar(e) { if (e.key === 'Escape') { m.remove(); document.removeEventListener('keydown', cerrar); } });
    document.body.appendChild(m);
  }

  return { generar, mostrar };
})();
