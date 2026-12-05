/* =====================================================================
   CM_TEXTO · utilidades de texto compartidas (copiadas de COMUN de la U)
     · HTML ↔ LaTeX: texto con $math$, <b>, <i>, <u>, <rojo>, <br>, \qrcode{…}
     · KaTeX y códigos QR en la vista previa
     · cajas teóricas (definición, teorema, ejemplo…) en HTML y LaTeX
   Lo usan el editor de guías (MOTOR/GUIAS) y el visor de la web del estudiante.
   ===================================================================== */
window.CM_TEXTO = (function () {
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------------- Texto → LaTeX ---------------- */
  /* Símbolos Unicode frecuentes que pdflatex no conoce → LaTeX */
  const UNI = { '≈': '$\\approx$', '≤': '$\\leq$', '≥': '$\\geq$', '≠': '$\\neq$', '→': '$\\to$', '←': '$\\leftarrow$', '⇒': '$\\Rightarrow$', '⇔': '$\\Leftrightarrow$',
    '∈': '$\\in$', '∉': '$\\notin$', '∞': '$\\infty$', '±': '$\\pm$', '×': '$\\times$', '÷': '$\\div$', '·': '$\\cdot$', '√': '$\\sqrt{\\ }$', 'π': '$\\pi$', 'θ': '$\\theta$',
    'α': '$\\alpha$', 'β': '$\\beta$', 'Δ': '$\\Delta$', '∀': '$\\forall$', '∃': '$\\exists$', '¬': '$\\neg$', '∧': '$\\wedge$', '∨': '$\\vee$', '∩': '$\\cap$', '∪': '$\\cup$',
    '⊂': '$\\subset$', '⊆': '$\\subseteq$', '∅': '$\\emptyset$', 'ℝ': '$\\mathbb{R}$', 'ℕ': '$\\mathbb{N}$', 'ℤ': '$\\mathbb{Z}$', 'ℚ': '$\\mathbb{Q}$', '²': '$^2$', '³': '$^3$',
    '⌛': '\\faHourglassHalf{}', '☆': '\\faStarO{}', '★': '\\faStar{}', '✓': '\\faCheck{}', '…': '\\ldots{}' };
  function texEsc(s) {
    return s.replace(/[\\{}&%#_^~$]/g, c => ({ '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '&': '\\&', '%': '\\%', '#': '\\#', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}', '$': '\\$' }[c]))
      .replace(/[≈≤≥≠→←⇒⇔∈∉∞±×÷·√πθαβΔ∀∃¬∧∨∩∪⊂⊆∅ℝℕℤℚ²³⌛☆★✓…]/g, c => UNI[c]);
  }
  const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const ABRE = { b: '\\textbf{', strong: '\\textbf{', i: '\\textit{', em: '\\textit{', u: '\\underline{', rojo: '\\textcolor{red}{\\textbf{' };
  const CIERRA = { b: '}', strong: '}', i: '}', em: '}', u: '}', rojo: '}}' };
  /* \qrcode[height=3cm]{url} escrito en cualquier texto (notación del paquete qrcode) */
  const QR_RE = /\\qrcode(?:\[([^\]]*)\])?\{([^}]*)\}/;
  const qrAlto = opt => { const m = /height\s*=\s*([\d.]+)\s*(cm|mm|in|pt)?/.exec(opt || ''); if (!m) return 2.5; const v = +m[1], u = m[2] || 'cm'; return u === 'mm' ? v / 10 : u === 'in' ? v * 2.54 : u === 'pt' ? v * 0.0353 : v; };
  const QR_SPLIT = /(\\qrcode(?:\[[^\]]*\])?\{[^}]*\}|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/;

  /* Texto con $..$, $$..$$, \qrcode{..}, <b><i><u><rojo><br> y saltos de línea → LaTeX */
  function T(s) {
    if (s == null) return '';
    return String(s).split(QR_SPLIT).map((part, i) => {
      if (i % 2 && part.startsWith('\\qrcode')) {
        const m = QR_RE.exec(part);
        return '{\\color[HTML]{1F3554}\\qrcode[' + (m[1] || 'height=2.5cm') + ']{' + m[2].trim().replace(/\\?([%#])/g, '\\$1') + '}}';
      }
      if (i % 2) return part.startsWith('$$') ? '\\[' + part.slice(2, -2) + '\\]' : part;
      return part.split(/(<\/?(?:b|strong|i|em|u|rojo)>|<br\s*\/?>|\n)/i).map((q, j) => {
        if (!(j % 2)) return texEsc(decode(q.replace(/<[^>]+>/g, '')));
        if (q === '\n' || /^<br/i.test(q)) return '\\newline ';
        const tag = q.replace(/[<>\/\s]/g, '').toLowerCase();
        return q[1] === '/' ? (CIERRA[tag] || '') : (ABRE[tag] || '');
      }).join('');
    }).join('');
  }
  /* Texto → HTML seguro (permite las mismas etiquetas y \qrcode) */
  function H(s) {
    if (s == null) return '';
    return String(s).split(/(\\qrcode(?:\[[^\]]*\])?\{[^}]*\})/).map((part, i) => {
      if (i % 2) {
        const m = QR_RE.exec(part), cm = qrAlto(m[1]), url = m[2].trim().replace(/\\([%#])/g, '$1');
        return '<span class="qr-inline" style="width:' + cm + 'cm;height:' + cm + 'cm"><span class="qr-code" data-url="' + esc(url || ' ') + '" data-px="' + Math.round(cm * 37.8) + '"></span></span>';
      }
      return esc(part).replace(/&lt;(\/?)(b|strong|i|em|u|rojo)&gt;/gi, '<$1$2>').replace(/&lt;br\s*\/?&gt;/gi, '<br>').replace(/\n/g, '<br>');
    }).join('');
  }
  const texURL = u => String(u || '').replace(/([%#])/g, '\\$1');

  function descargar(nombre, texto, tipo) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: tipo || 'text/plain;charset=utf-8' }));
    a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; }
    catch (e) {
      const t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); return ok;
    }
  }

  /* ---------------- Vista previa: KaTeX y QR ---------------- */
  function math(el) {
    if (window.renderMathInElement && el)
      window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }
  function qrs(el) {
    if (!window.QRCode || !el) return;
    el.querySelectorAll('.qr-code[data-url]').forEach(d => {
      if (d.dataset.done === d.dataset.url) return;
      d.innerHTML = ''; d.dataset.done = d.dataset.url;
      const px = +d.dataset.px || 120;
      try { new window.QRCode(d, { text: d.dataset.url || ' ', width: px, height: px, colorDark: '#1F3554', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.H }); } catch (e) {}
    });
  }
  function cargarScript(src) {
    return new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => { s.remove(); res(false); }; document.head.appendChild(s); });
  }

  /* ---------------- Cajas teóricas (guías y manual) ---------------- */
  const CAJAS = {
    definicion:  { nombre: 'Definición',  color: '003B75' },
    teorema:     { nombre: 'Teorema',     color: '7A1F2B' },
    propiedad:   { nombre: 'Propiedad',   color: '1F6B4A' },
    ejemplo:     { nombre: 'Ejemplo',     color: '5B4A8A' },
    ejercicio:   { nombre: 'Ejercicio',   color: 'B86E00' },
    observacion: { nombre: 'Observación', color: '555555' }
  };
  function cajaHTML(e) {
    const k = CAJAS[e.clase] || CAJAS.definicion;
    return '<div class="caja caja-' + (e.clase || 'definicion') + '" style="--cc:#' + k.color + '"><div class="caja-t">' + k.nombre + (e.titulo ? ' (' + H(e.titulo) + ')' : '') +
      (e.manual ? '<span class="caja-m" title="Va al manual">M</span>' : '') + '</div><div class="caja-b">' + H(e.texto) +
      (e.solucion ? '<div class="caja-sol"><b>Solución.</b> ' + H(e.solucion) + '</div>' : '') + '</div></div>';
  }
  /* Definiciones LaTeX de las cajas (se agregan al preámbulo) */
  function preambuloCajas() {
    let x = '%---------------------------\n% Cajas teóricas (definición, teorema, ejemplo...)\n%---------------------------\n';
    Object.entries(CAJAS).forEach(([k, v]) => {
      x += '\\definecolor{c' + k + '}{HTML}{' + v.color + '}\n';
      x += '\\newtcolorbox{' + k + '}[1][]{enhanced, breakable, colback=white, colframe=c' + k + ', boxrule=0.8pt, left=4pt, right=4pt, top=4pt, bottom=4pt,\n' +
        '  fonttitle=\\bfseries\\small, coltitle=white, title={' + v.nombre + '\\ifx\\relax#1\\relax\\else\\ (#1)\\fi}}\n';
    });
    return x;
  }
  function cajaTex(e) {
    const k = CAJAS[e.clase] ? e.clase : 'definicion';
    return '\\begin{' + k + '}' + (e.titulo ? '[' + T(e.titulo) + ']' : '') + '\n' + T(e.texto) +
      (e.solucion ? '\n\n\\textbf{Solución.} ' + T(e.solucion) : '') + '\n\\end{' + k + '}\n';
  }

  return { pad, esc, T, H, texURL, descargar, copiar, math, qrs, cargarScript, CAJAS, cajaHTML, cajaTex, preambuloCajas };
})();
