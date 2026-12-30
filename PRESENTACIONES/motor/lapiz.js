/* =====================================================================
   MOTOR DE PRESENTACIONES · ESCRIBIR ENCIMA (lápiz)
   ---------------------------------------------------------------------
   Permite escribir sobre las diapositivas como en un PDF.
     · L o ✎  activa/desactiva    · Esc vuelve al cursor
     · Un lápiz digital escribe directo, sin activar nada
     · Cada diapositiva tiene su tinta y una hoja en blanco (tecla H)
     · Todo se guarda solo en este navegador (IndexedDB)
     · Trazo estabilizado como en la pizarra; mantener quieto al final endereza la forma
     · PDF: tal cual se ve (mismos pasos y tamaños). Con el servidor local se descarga
       directo; sin él, se abre la ventana de imprimir
   Las coordenadas son las del escenario (1280×720): la tinta queda en su
   lugar en cualquier pantalla. No modifica tu archivo .html.
   ===================================================================== */
window.LAPIZ = {
  async iniciar(PR) {
    'use strict';
    const stage = document.getElementById('stage');
    if (!stage || stage.querySelector('.lz-tinta')) return;
    const AN = 1280, AL = 680;                                  // el pie (40 px) queda libre
    const slides = PR.slides;
    const NS = 'http://www.w3.org/2000/svg';
    const crear = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

    /* ── Estilos ─────────────────────────────────────────────────────── */
    document.head.appendChild(crear('style', '', `
.lz-tinta{position:absolute;left:0;top:0;width:${AN}px;height:${AL}px;z-index:4;pointer-events:none;}
html,body{overscroll-behavior:none;}   /* deslizar con el dedo no debe volver a la página anterior del navegador */
.lz-viva{z-index:4;}
.stage.lz-escribe .lz-viva{pointer-events:auto;touch-action:none;}
.stage.lz-pluma{touch-action:none;}
.stage.lz-pluma .content{touch-action:none;}
.stage.lz-escribe{user-select:none;-webkit-user-select:none;}
.lz-hoja{position:absolute;left:0;top:0;width:${AN}px;height:${AL}px;z-index:3;background:#fff radial-gradient(circle,#c3cad8 1.1px,transparent 1.3px) 0 0/32px 32px;}
.lz-hoja[hidden]{display:none;}
.lz-rot{position:absolute;right:22px;top:12px;font:600 14px/1.3 'Source Serif 4',Georgia,serif;color:#5b7099;background:#fff;padding:2px 8px;border-radius:5px;}
.lz-bar{position:absolute;top:98px;left:4px;width:50px;z-index:50;padding:4px;border-radius:12px;background:#fff;border:1px solid #c5ccda;box-shadow:0 4px 16px rgba(0,22,65,.2);display:flex;flex-direction:column;gap:2px;touch-action:manipulation;box-sizing:border-box;}
.lz-bar.der{left:auto;right:4px;}
.lz-bar[hidden]{display:none;}
.lz-bar button{position:relative;border:0;background:none;padding:0;margin:0;width:40px;height:36px;border-radius:9px;display:grid;place-items:center;color:#001641;cursor:pointer;font:700 12px 'Source Serif 4',Georgia,serif;touch-action:manipulation;}
.lz-bar button:hover{background:#eaeef6;}
.lz-bar button.on{background:#001641;color:#fff;}
.lz-bar button:disabled{opacity:.3;cursor:default;}
.lz-bar button:focus-visible,.lz-pan button:focus-visible{outline:2px solid #5b7099;outline-offset:1px;}
.lz-bar svg,.lz-pan svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}
.lz-bar hr{border:0;border-top:1px solid #dfe4ee;margin:3px 2px;width:auto;}
.lz-par{display:grid;grid-template-columns:1fr 1fr;}
.lz-bar .lz-par button{width:20px;height:32px;border-radius:6px;}
.lz-bar .lz-par.col button{height:26px;}
.lz-bar .lz-par svg{width:17px;height:17px;}
.lz-color i{display:block;width:16px;height:16px;border-radius:50%;}
.lz-bar .lz-color.on{background:none;box-shadow:inset 0 0 0 2px #001641;}
.lz-bar button.lleno::after{content:"";position:absolute;right:5px;top:4px;width:7px;height:7px;border-radius:50%;background:#c1121f;}
.lz-pan{position:absolute;left:60px;z-index:51;background:#fff;border:1px solid #c5ccda;border-radius:12px;box-shadow:0 8px 26px rgba(0,22,65,.26);padding:12px 14px;font:400 14px/1.3 'Source Serif 4',Georgia,serif;color:#222;touch-action:manipulation;}
.lz-pan.der{left:auto;right:60px;} .lz-pan[hidden]{display:none;}
.lz-fig{top:228px;display:flex;gap:4px;padding:6px;} .lz-fig button{border:0;background:none;width:44px;height:42px;border-radius:9px;display:grid;place-items:center;color:#001641;cursor:pointer;}
.lz-fig button:hover{background:#eaeef6;} .lz-fig button.on{background:#001641;color:#fff;}
.lz-aj{top:150px;width:276px;} .lz-aj h4{margin:0 0 6px;font-size:14px;color:#001641;display:flex;justify-content:space-between;} .lz-aj h4:not(:first-child){margin-top:13px;}
.lz-aj input[type=range]{width:100%;height:26px;margin:0;accent-color:#001641;cursor:pointer;}
.lz-ops{display:flex;gap:4px;} .lz-ops button{flex:1;height:34px;border:1px solid #c5ccda;background:#fff;border-radius:8px;font:600 13px 'Source Serif 4',Georgia,serif;color:#001641;cursor:pointer;padding:0 4px;}
.lz-ops button.on{background:#001641;border-color:#001641;color:#fff;}
.lz-mues{display:block;width:100%;height:30px;margin-bottom:2px;}
.lz-aj label{display:flex;gap:8px;align-items:center;margin-top:11px;cursor:pointer;} .lz-aj input[type=checkbox]{width:18px;height:18px;accent-color:#001641;flex:none;}
.lz-menu{position:absolute;left:60px;top:392px;width:270px;z-index:51;background:#fff;border:1px solid #c5ccda;border-radius:10px;box-shadow:0 8px 26px rgba(0,22,65,.26);padding:6px;font-family:'Source Serif 4',Georgia,serif;}
.lz-menu.der{left:auto;right:60px;} .lz-menu[hidden]{display:none;}
.lz-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:7px;font:600 15px/1.25 inherit;font-family:inherit;color:#001641;cursor:pointer;}
.lz-menu button:hover{background:#eaeef6;} .lz-menu small{display:block;font-weight:400;font-size:12.5px;color:#555;}
.lz-menu .peligro{color:#a30d18;border-top:1px solid #e4e8f0;border-radius:0 0 7px 7px;margin-top:4px;}
#lapizBtn.on{background:#fff;color:#001641;}
.lz-svg,.lz-pie,.lz-pag{display:none;}
@media print{
  html,body{height:auto!important;background:#fff!important;}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;transition:none!important;animation:none!important;}
  .progress,.hint,.cm-timer,.modal,.lz-tinta,.lz-hoja,.lz-bar,.lz-menu,.lz-pan,.footbar.global,.lz-no{display:none!important;}
  .viewport{position:static!important;display:block!important;overflow:visible!important;background:none!important;}
  .stage{width:1280px!important;height:auto!important;transform:none!important;overflow:visible!important;box-shadow:none!important;border-radius:0!important;}
  .slide{position:relative!important;inset:auto!important;width:1280px;height:720px;padding-bottom:40px;overflow:hidden;opacity:1!important;visibility:visible!important;break-after:page;break-inside:avoid;}
  .slide.lz-ult{break-after:auto;}
  .slide .content{overflow:hidden!important;}
  .fragment,.fragment-auto{opacity:1!important;transform:none!important;}
  .fragment.lz-oculto{opacity:0!important;}                      /* el PDF muestra los mismos pasos que la pantalla */
  .qa-panel,.qa-panel.fragment{opacity:0!important;} .qa-panel.lz-si{opacity:1!important;}
  .content.lz-corrida>*{transform:translateY(calc(var(--lz-y)*-1px));}
  .lz-svg{display:block;position:absolute;left:0;top:0;width:${AN}px;height:${AL}px;z-index:4;}
  .lz-pag{display:block;background:#fff radial-gradient(circle,#c3cad8 1.1px,transparent 1.3px) 0 0/32px 32px;}
  .lz-ifr{height:100%;display:grid;place-items:center;color:#5b7099;font-size:22px;}
  .lz-pie{display:flex!important;position:absolute;left:0;right:0;bottom:0;}
}`));

    /* ── Herramientas ────────────────────────────────────────────────── */
    const TINTAS = ['#001641', '#111111', '#c1121f', '#0a7a3b'], MARCAS = ['#ffd400', '#7be07b', '#ff9ecb', '#8fd3ff'];
    const NOM_T = ['azul', 'negro', 'rojo', 'verde'], NOM_M = ['amarillo', 'verde', 'rosado', 'celeste'];
    const HER = [
      ['cursor', 'Cursor: usar botones y enlaces (Esc)', '<path d="M5 3l14 8-6 2-3 6z"/>'],
      ['lapiz', 'Lápiz (L)', '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>'],
      ['marca', 'Resaltador (M)', '<path d="M9 15l-3 3v2h5l2-2"/><path d="M9 15l7-11 5 4-8 10z"/>'],
      ['goma', 'Borrador (G)', '<path d="M4 15l9-10 7 6-8 9H8z"/><path d="M9 10l7 6"/><path d="M12 20h8"/>'],
      ['fig', 'Figuras: línea, flecha, recuadro, elipse', '<rect x="3" y="10" width="11" height="10" rx="1"/><circle cx="15.5" cy="8.5" r="5.5"/>'],
      ['laser', 'Puntero: no deja marca (P)', '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>']
    ];
    const FIG = {
      linea: ['Línea recta (Mayús: cada 15°)', '<path d="M4 20L20 4"/>'], flecha: ['Flecha', '<path d="M4 20L20 4"/><path d="M11 4h9v9"/>'],
      caja: ['Recuadro (Mayús: cuadrado)', '<rect x="4" y="6" width="16" height="12" rx="1"/>'], elipse: ['Elipse (Mayús: círculo)', '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>']
    };
    // punta: 'boli' línea pareja · 'pluma' cambia con la presión | est: estabilizador 0–100 | forma: mantener quieto endereza
    const pref = Object.assign({ color: 0, marca: 0, gp: 2.5, gm: 18, punta: 'boli', est: 45, goma: 'parte', forma: true, soloPluma: false, fig: 'linea', der: false }, (() => { try { return JSON.parse(localStorage.getItem('lz-pref')) || {}; } catch (e) { return {}; } })());
    const guardarPref = () => { try { localStorage.setItem('lz-pref', JSON.stringify(pref)); } catch (e) {} };
    if (pref.v !== 2) Object.assign(pref, { v: 2, gp: 2.5, est: 45, punta: 'boli' });       // mismo punto de partida que el «bolígrafo cómodo» de la pizarra
    const CURSOR = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="58" height="58" viewBox="0 0 58 58"><g transform="rotate(45 25 25)"><rect x="22" y="2" width="7" height="34" rx="2.5" fill="%23111" stroke="%23000" stroke-width="0.5"/><rect x="22" y="2" width="7" height="9" rx="2.5" fill="%233a3a3a"/><rect x="22" y="2" width="2.5" height="34" fill="%23555" opacity="0.6"/><polygon points="22,36 29,36 25.5,47" fill="%23d4d4d4" stroke="%23999" stroke-width="0.4"/><polygon points="24,36 27,36 25.5,43" fill="%23b0b0b0"/><circle cx="25.5" cy="46.5" r="1.4" fill="%23333"/><rect x="21.3" y="13" width="8.4" height="4" fill="%23888" stroke="%23555" stroke-width="0.3"/><text x="25.5" y="28" font-size="9" font-family="Georgia, serif" fill="white" font-style="italic" text-anchor="middle">∫</text></g></svg>') 10 41, crosshair`;      // el lápiz de la pizarra
    let her = 'cursor', ultimaHer = 'lapiz', hoja = false, autoPluma = true, vioPluma = false;

    /* ── Tinta: una entrada por diapositiva → { s: sobre ella, p: su hoja en blanco } ──
       La clave es el título (y su número de aparición), así la tinta sigue a la
       diapositiva aunque agregues otras antes. */
    const veces = {};
    const claves = slides.map(s => { const b = s.dataset.titulo || s.className.replace(/\b(active|play)\b/g, '').replace(/\s+/g, ' ').trim() + (s.dataset.actual ? ':' + s.dataset.actual : ''); veces[b] = (veces[b] || 0) + 1; return b + '#' + veces[b]; });
    const PDF = new URLSearchParams(location.search).get('pdf');      // el servidor abre la presentación así para hacer el PDF
    const RUTA = decodeURIComponent(location.pathname).replace(/\.html?$/i, '');
    const tinta = {}, hist = {};
    claves.forEach(k => { tinta[k] = { s: [], p: [] }; });
    const bd = PDF ? null : await new Promise(r => {
      try { const q = indexedDB.open('cm-tinta', 1); q.onupgradeneeded = () => q.result.createObjectStore('t'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch (e) { r(null); }
    });
    let sueltas = 0;
    if (bd) await new Promise(r => {
      const q = bd.transaction('t').objectStore('t').openCursor(IDBKeyRange.bound(RUTA + '|', RUTA + '|\uffff'));
      q.onsuccess = () => { const c = q.result; if (!c) return r(); const k = c.key.slice(RUTA.length + 1); if (tinta[k]) tinta[k] = { s: c.value.s || [], p: c.value.p || [], v: c.value.v }; else sueltas++; c.continue(); };
      q.onerror = () => r();
    });
    let fallo = false;
    function guardar(k) {
      if (!bd) { if (!fallo) { fallo = true; aviso('Este navegador no permite guardar lo escrito: expórtalo a PDF antes de cerrar'); } return; }
      const t = bd.transaction('t', 'readwrite'), o = t.objectStore('t'), v = tinta[k];
      if (v.s.length || v.p.length) o.put({ s: v.s, p: v.p, v: v.v, ts: Date.now() }, RUTA + '|' + k); else o.delete(RUTA + '|' + k);
      t.onerror = t.onabort = () => aviso('No se pudo guardar lo escrito: expórtalo a PDF antes de cerrar');
    }

    const cl = () => claves[PR.indice], capa = () => (hoja ? 'p' : 's');
    const trazos = () => tinta[cl()][capa()];
    const H = () => { const k = cl() + '|' + capa(); return hist[k] || (hist[k] = { u: [], r: [] }); };
    function cambiar(nuevos) { const h = H(); h.u.push(trazos()); if (h.u.length > 200) h.u.shift(); h.r = []; tinta[cl()][capa()] = nuevos; guardar(cl()); }
    function deshacer() { soltar(); const h = H(); if (!h.u.length) return; h.r.push(trazos()); tinta[cl()][capa()] = h.u.pop(); guardar(cl()); pintar(); }
    function rehacer() { soltar(); const h = H(); if (!h.r.length) return; h.u.push(trazos()); tinta[cl()][capa()] = h.r.pop(); guardar(cl()); pintar(); }

    /* ── Geometría: cada trazo → tramos {d, w} (sirven para canvas y para SVG) ── */
    const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
    function tramos(t) {
      const p = t.p, n = p.length;
      if (t.h === 'linea' || t.h === 'flecha') {
        const [a, b] = p; let d = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
        if (t.h === 'flecha') { const g = Math.atan2(b[1] - a[1], b[0] - a[0]), l = 9 + t.g * 2.6; [2.6, -2.6].forEach(o => { d += `M${b[0]} ${b[1]}L${r1(b[0] + l * Math.cos(g + o))} ${r1(b[1] + l * Math.sin(g + o))}`; }); }
        return [{ d, w: t.g }];
      }
      if (t.h === 'caja') { const [a, b] = p; return [{ d: `M${a[0]} ${a[1]}H${b[0]}V${b[1]}H${a[0]}Z`, w: t.g }]; }
      if (t.h === 'elipse') { const [a, b] = p, rx = r2(Math.abs(b[0] - a[0]) / 2), ry = r2(Math.abs(b[1] - a[1]) / 2), x = r2(Math.min(a[0], b[0])), y = r2((a[1] + b[1]) / 2); return [{ d: `M${x} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`, w: t.g }]; }
      if (t.h === 'poli') return [{ d: 'M' + p.map(q => q[0] + ' ' + q[1]).join('L') + 'Z', w: t.g }];
      if (n === 1) return [{ d: `M${p[0][0]} ${p[0][1]}l0.01 0`, w: t.g * (p[0][2] || 1) }];
      const med = (a, b) => [r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2)];
      const q = k => Math.round((k || 1) * 20) / 20;
      const out = []; let ini = p[0], w = q(p[0][2]), d = `M${ini[0]} ${ini[1]}`, pos = ini;
      for (let i = 0; i < n; i++) {
        const k = q(p[i][2]);
        if (k !== w) { out.push({ d, w: t.g * w }); d = `M${pos[0]} ${pos[1]}`; w = k; }
        if (i === n - 1) d += `L${p[i][0]} ${p[i][1]}`;
        else { const m = med(p[i], p[i + 1]); d += i ? `Q${p[i][0]} ${p[i][1]} ${m[0]} ${m[1]}` : `L${m[0]} ${m[1]}`; pos = m; }
      }
      out.push({ d, w: t.g * w }); return out;
    }
    const cache = new WeakMap();
    function pintarTrazo(ctx, t, vivo) {
      let c = vivo ? null : cache.get(t);
      if (!c) { c = tramos(t).map(x => ({ d: new Path2D(x.d), w: x.w })); if (!vivo) cache.set(t, c); }
      ctx.strokeStyle = t.c; ctx.lineCap = t.h === 'marca' ? 'butt' : 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = t.h === 'marca' ? 0.38 : 1;
      c.forEach(x => { ctx.lineWidth = x.w; ctx.stroke(x.d); }); ctx.globalAlpha = 1;
    }

    /* ── Lienzos ─────────────────────────────────────────────────────── */
    const hojaEl = crear('div', 'lz-hoja', '<span class="lz-rot"></span>'); hojaEl.hidden = true;
    const cBase = crear('canvas', 'lz-tinta'), cPunta = crear('canvas', 'lz-tinta'), cViva = crear('canvas', 'lz-tinta lz-viva');
    stage.append(hojaEl, cBase, cPunta, cViva);
    const base = cBase.getContext('2d'), viva = cViva.getContext('2d'), punta = cPunta.getContext('2d');     // sin «desynchronized»: en Edge esas capas se ven negras y tapan la diapositiva
    let esc_ = 0;
    const cont = () => slides[PR.indice].querySelector('.content');
    const desp = () => (hoja ? 0 : (cont() ? cont().scrollTop : 0));      // si la diapositiva se desplaza, la tinta va con ella
    const limpiar = ctx => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.setTransform(esc_, 0, 0, esc_, 0, -desp() * esc_); };
    function medir() {
      const e = Math.max(1, Math.min(3, stage.getBoundingClientRect().width / AN * (window.devicePixelRatio || 1)));
      if (Math.abs(e - esc_) < 0.01) return;
      esc_ = e; [cBase, cPunta, cViva].forEach(c => { c.width = Math.round(AN * e); c.height = Math.round(AL * e); });
      pintar();
    }
    function pintar() { limpiar(base); trazos().forEach(t => pintarTrazo(base, t)); limpiar(viva); limpiar(punta); botones(); }

    /* ── Escribir ────────────────────────────────────────────────────── */
    let act = null, pid = null, cuadro = 0, laser = [], filtro = null, hechos = 0, crudo = false, caja_ = null, reloj = 0;
    function punto(e) { const r = cViva.getBoundingClientRect(); return [r2((e.clientX - r.left) / r.width * AN), r2((e.clientY - r.top) / r.height * AL + desp())]; }
    const presion = e => (pref.punta === 'pluma' && e.pointerType === 'pen' && e.pressure > 0 ? 0.4 + 1.2 * e.pressure : 1);
    const interactivo = el => el && el.closest && el.closest('button,a,input,select,textarea,video,iframe,label,canvas:not(.lz-tinta),.cm-timer,.lz-bar,.lz-menu,.lz-pan,.modal,.footbar');
    const libre = h => h === 'lapiz' || h === 'marca', px = () => cViva.getBoundingClientRect().width / AN;      // px de pantalla por unidad

    /* Estabilizador (el mismo de la pizarra): lento quita el temblor, rápido sigue de cerca a la punta */
    function crearFiltro(q0, k0, t0, cuanto) {
      const f = Math.max(0, Math.min(1, cuanto / 100)), e = px(); let u = [q0[0], q0[1], t0], s = [q0[0], q0[1], k0], vx = 0, vy = 0;
      const a = (corte, dt) => 1 / (1 + 1 / (2 * Math.PI * corte * dt));
      return (q, k, t) => {
        const dt = Math.max(0.001, Math.min(0.05, (t - u[2]) / 1000 || 1 / 120)), kp = a(12, dt); s[2] += kp * (k - s[2]);
        if (!f) s = [q[0], q[1], s[2]];
        else {
          const da = a(1.5, dt); vx += da * ((q[0] - u[0]) * e / dt - vx); vy += da * ((q[1] - u[1]) * e / dt - vy);
          const c = a(2 + 6 * (1 - f) + (0.025 + 0.08 * (1 - f)) * Math.hypot(vx, vy), dt); s = [s[0] + c * (q[0] - s[0]), s[1] + c * (q[1] - s[1]), s[2]];
        }
        u = [q[0], q[1], t]; return s;
      };
    }

    function empezar(e) {
      const h = (e.buttons & 32) || (e.pointerType === 'pen' && (e.buttons & 2)) ? 'goma' : her;     // botón o goma del lápiz
      pid = e.pointerId; try { cViva.setPointerCapture(pid); } catch (x) {}
      cerrar();
      const q = punto(e);
      if (h === 'goma') { act = { h, antes: trazos(), u: q }; borrar(q); return; }
      if (h === 'laser') { act = { h }; return; }
      const m = h === 'marca', k = m ? 1 : r2(presion(e));
      act = { h, c: m ? MARCAS[pref.marca] : TINTAS[pref.color], g: m ? pref.gm : pref.gp, p: libre(h) ? [[q[0], q[1], k]] : [q, q] };
      hechos = 0; crudo = false; filtro = libre(h) ? crearFiltro(q, k, e.timeStamp, m ? Math.min(pref.est, 45) : pref.est) : null; act.u = q;
      if (h === 'lapiz') { alInstante(null); if (pref.forma) esperarForma(e); } else vivo();
    }
    function seguir(e) {
      if (her === 'laser' && !(act && act.h !== 'laser')) { const q = punto(e); laser.push([q[0], q[1], performance.now()]); vivo(); return; }
      if (!act || e.pointerId !== pid || act.fija) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const v of evs.length ? evs : [e]) {
        const q = punto(v);
        if (act.h === 'goma') borrar(q);
        else if (libre(act.h)) {
          act.u = q; const s = filtro(q, act.h === 'marca' ? 1 : presion(v), v.timeStamp), u = act.p[act.p.length - 1];
          if (Math.hypot(s[0] - u[0], s[1] - u[1]) >= 0.3) act.p.push([r2(s[0]), r2(s[1]), r2(s[2])]);
        } else {
          const a = act.p[0], my = v.shiftKey || e.shiftKey;
          if (act.h === 'linea' || act.h === 'flecha') act.p[1] = enderezar(a, q, my);
          else if (my) { const l = Math.max(Math.abs(q[0] - a[0]), Math.abs(q[1] - a[1])); act.p[1] = [r2(a[0] + (q[0] < a[0] ? -l : l)), r2(a[1] + (q[1] < a[1] ? -l : l))]; }
          else act.p[1] = q;
        }
      }
      if (reloj) { const d = act.quieto; if (Math.hypot(e.clientX - d[0], e.clientY - d[1]) >= 7) act.quieto = [e.clientX, e.clientY, performance.now()]; }
      if (act.h === 'lapiz') { const pr = e.getPredictedEvents ? e.getPredictedEvents().slice(0, 3).map(punto) : []; alInstante(pr); } else if (act.h !== 'goma') vivo();
    }
    /* Tinta sin retraso: en cada evento dibuja solo el tramo nuevo; la punta va aparte y se borra en el siguiente */
    function alInstante(pred) {
      const p = act.p, n = p.length, ul = p[n - 1], med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const pluma = c => { c.strokeStyle = c.fillStyle = act.c; c.lineCap = c.lineJoin = 'round'; };
      if (n - 1 > hechos) {
        pluma(viva);
        for (let i = hechos + 1; i < n; i++) { const a = i === 1 ? p[0] : med(p[i - 2], p[i - 1]), b = med(p[i - 1], p[i]); viva.lineWidth = act.g * (p[i - 1][2] || 1); viva.beginPath(); viva.moveTo(a[0], a[1]); viva.quadraticCurveTo(p[i - 1][0], p[i - 1][1], b[0], b[1]); viva.stroke(); }
        hechos = n - 1;
      }
      borrarPunta(); pluma(punta); const w = act.g * (ul[2] || 1);
      // la punta: el último medio tramo y, si el navegador la predice, un poco más allá (igual que la pizarra)
      const cola = [n > 1 ? med(p[n - 2], ul) : ul, ul].concat(pred || []);
      punta.lineWidth = w; punta.beginPath(); punta.moveTo(cola[0][0], cola[0][1]); cola.forEach((q, i) => punta.lineTo(q[0] + (i ? 0 : 0.01), q[1])); punta.stroke();
      const xs = cola.map(q => q[0]), ys = cola.map(q => q[1]), o = w + 3; caja_ = [Math.min(...xs) - o, Math.min(...ys) - o, Math.max(...xs) + o, Math.max(...ys) + o];
    }
    function borrarPunta() { if (caja_) punta.clearRect(caja_[0], caja_[1], caja_[2] - caja_[0], caja_[3] - caja_[1]); caja_ = null; }

    /* Mantener quieto al terminar: el trazo pasa a línea, elipse, recuadro o polígono (como en la pizarra) */
    function esperarForma(e) {
      act.quieto = [e.clientX, e.clientY, performance.now()]; clearInterval(reloj);
      reloj = setInterval(() => { if (!act || act.h !== 'lapiz') return dejarForma(); if (performance.now() - act.quieto[2] >= 600) { const f = reconocer(act.p); if (f) { act = Object.assign({ c: act.c, g: act.g, fija: true, suelto: act.p }, f); dejarForma(); borrarPunta(); limpiar(viva); pintarTrazo(viva, act, true); } } }, 80);
    }
    const dejarForma = () => { clearInterval(reloj); reloj = 0; };
    function reconocer(p) {
      if (p.length < 6) return null;
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, dg = Math.hypot(w, h);
      if (dg < 90) return null;                                    // del porte de una letra: nunca se convierte
      const a = p[0], z = p[p.length - 1], hueco = Math.hypot(z[0] - a[0], z[1] - a[1]), cerrada = hueco < Math.max(dg * 0.3, 14);
      const rec = q => [r1(q[0]), r1(q[1])];
      if (!cerrada) {
        const l = hueco, des = Math.max(...p.map(q => Math.abs((q[0] - a[0]) * (z[1] - a[1]) - (q[1] - a[1]) * (z[0] - a[0])) / l));
        if (l < 34 || des / l >= 0.085) return null;
        let g = Math.atan2(z[1] - a[1], z[0] - a[0]); const c = Math.round(g / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(g - c) < 0.14) g = c;
        return { h: 'linea', p: [rec(a), rec([a[0] + l * Math.cos(g), a[1] + l * Math.sin(g)])] };
      }
      const area = v => Math.abs(v.reduce((s, q, i) => { const o = v[(i + 1) % v.length]; return s + q[0] * o[1] - o[0] * q[1]; }, 0)) / 2, lleno = area(p) / (w * h || 1); if (lleno < 0.2) return null;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rs = p.map(q => Math.hypot((q[0] - cx) / (w / 2 || 1), (q[1] - cy) / (h / 2 || 1))), m = rs.reduce((s, x) => s + x, 0) / rs.length;
      const elipse = () => { let a_ = w / 2, b_ = h / 2; if (Math.abs(w - h) / Math.max(w, h) < 0.18) a_ = b_ = (w + h) / 4; return { h: 'elipse', p: [rec([cx - a_, cy - b_]), rec([cx + a_, cy + b_])] }; };
      if (Math.sqrt(rs.reduce((s, x) => s + (x - m) * (x - m), 0) / rs.length) <= 0.085) return elipse();
      const simple = (v, eps) => { let d = 0, k = 0; const o = v[0], f = v[v.length - 1]; for (let i = 1; i < v.length - 1; i++) { const x = dSeg(v[i], o, f); if (x > d) { d = x; k = i; } } return d > eps ? simple(v.slice(0, k + 1), eps).slice(0, -1).concat(simple(v.slice(k), eps)) : [o, f]; };
      const tol = dg * 0.12, v = []; simple(p, Math.max(dg * 0.062, 4)).forEach(q => { if (!v.length || Math.hypot(q[0] - v[v.length - 1][0], q[1] - v[v.length - 1][1]) > tol) v.push(q); });
      while (v.length > 3 && Math.hypot(v[0][0] - v[v.length - 1][0], v[0][1] - v[v.length - 1][1]) <= tol) v.pop();
      if (v.length === 3 && lleno < 0.74) return { h: 'poli', p: v.map(rec) };
      if (lleno >= 0.78) return { h: 'caja', p: [rec([x0, y0]), rec([x1, y1])] };
      return v.length >= 3 && v.length <= 8 ? { h: 'poli', p: v.map(rec) } : elipse();
    }
    function enderezar(a, b, mayus) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 8) return b;
      let g = Math.atan2(dy, dx); const p = Math.PI / (mayus ? 12 : 2), c = Math.round(g / p) * p;
      return mayus || Math.abs(g - c) < 0.045 ? [r1(a[0] + l * Math.cos(c)), r1(a[1] + l * Math.sin(c))] : b;   // casi horizontal o vertical: se endereza
    }
    function terminar(e) {
      if (!act || (e && e.pointerId !== pid)) return;
      const t = act; act = null; pid = null; filtro = null; dejarForma(); borrarPunta();
      if (t.h === 'laser') return;
      if (t.h === 'goma') { if (t.antes !== trazos()) { const n = trazos(); tinta[cl()][capa()] = t.antes; cambiar(n); botones(); } return; }
      if (!libre(t.h) && !t.fija && Math.hypot(t.p[1][0] - t.p[0][0], t.p[1][1] - t.p[0][1]) < 4) { limpiar(viva); return; }
      if (libre(t.h)) {
        const u = t.p[t.p.length - 1]; if (Math.hypot(t.u[0] - u[0], t.u[1] - u[1]) > 4) t.p.push([t.u[0], t.u[1], u[2]]);      // el estabilizador no recorta el final
        if (t.p.every(q => (q[2] || 1) === 1)) t.p = t.p.map(q => [q[0], q[1]]);
      }
      const n = { h: t.h, c: t.c, g: t.g, p: t.p };
      if (t.suelto) cambiar(trazos().concat([{ h: 'lapiz', c: t.c, g: t.g, p: t.suelto }]));     // Ctrl+Z recupera el trazo a mano
      cambiar((t.suelto ? trazos().slice(0, -1) : trazos()).concat([n])); pintarTrazo(base, n); limpiar(viva); botones();
    }
    const soltar = () => { if (act) terminar(); };
    function vivo() {
      if (cuadro) return;
      cuadro = requestAnimationFrame(() => {
        cuadro = 0; if (act && act.h === 'lapiz') return;
        limpiar(viva);
        if (act && act.p) pintarTrazo(viva, act, true);
        const ya = performance.now(); laser = her === 'laser' ? laser.filter(q => ya - q[2] < 900) : [];
        if (laser.length) {
          viva.strokeStyle = '#e4002b'; viva.lineCap = 'round';
          for (let i = 1; i < laser.length; i++) { const v = 1 - (ya - laser[i][2]) / 900; viva.globalAlpha = v * 0.7; viva.lineWidth = 1 + 6 * v; viva.beginPath(); viva.moveTo(laser[i - 1][0], laser[i - 1][1]); viva.lineTo(laser[i][0], laser[i][1]); viva.stroke(); }
          const u = laser[laser.length - 1]; viva.globalAlpha = 0.9; viva.fillStyle = '#e4002b'; viva.beginPath(); viva.arc(u[0], u[1], 6, 0, 7); viva.fill(); viva.globalAlpha = 1; vivo();
        }
      });
    }
    /* Borrador: 'parte' borra solo por donde pasa; 'todo' quita el trazo completo (así también las figuras) */
    const RG = 11;
    const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    function contorno(t) {
      const p = t.p;
      if (t.h === 'caja') { const [a, b] = p; return [a, [b[0], a[1]], b, [a[0], b[1]], a]; }
      if (t.h === 'poli') return p.concat([p[0]]);
      if (t.h === 'elipse') { const [a, b] = p; return Array.from({ length: 41 }, (_, i) => [(a[0] + b[0]) / 2 + (b[0] - a[0]) / 2 * Math.cos(i * Math.PI / 20), (a[1] + b[1]) / 2 + (b[1] - a[1]) / 2 * Math.sin(i * Math.PI / 20)]); }
      return p;
    }
    function toca(t, q) {
      const p = contorno(t), r = RG + t.g / 2; if (p.length === 1) return Math.hypot(p[0][0] - q[0], p[0][1] - q[1]) < r;
      for (let i = 1; i < p.length; i++) if (dSeg(q, p[i - 1], p[i]) < r) return true;
      return false;
    }
    /* La curva dibujada, punto a punto: al partir un trazo, lo que queda conserva su forma */
    function curva(t) {
      const p = t.p, n = p.length, out = [], k = (a, b, u) => (a[2] || 1) + ((b[2] || 1) - (a[2] || 1)) * u, med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] || 1) + (b[2] || 1)) / 2];
      const recta = (a, b) => { const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let i = 1; i <= m; i++) out.push([a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m, k(a, b, i / m)]); };
      out.push(p[0]); if (t.h !== 'lapiz' && t.h !== 'marca') { recta(p[0], p[1]); return out; }
      let pos = p[0];
      for (let i = 0; i < n; i++) {
        if (i === n - 1) { recta(pos, p[i]); break; } const m = med(p[i], p[i + 1]); if (!i) { recta(pos, m); pos = m; continue; }
        const c = Math.max(1, Math.ceil((Math.hypot(p[i][0] - pos[0], p[i][1] - pos[1]) + Math.hypot(m[0] - p[i][0], m[1] - p[i][1])) / 2));
        for (let j = 1; j <= c; j++) { const u = j / c, v = 1 - u; out.push([v * v * pos[0] + 2 * u * v * p[i][0] + u * u * m[0], v * v * pos[1] + 2 * u * v * p[i][1] + u * u * m[1], k(pos, m, u)]); } pos = m;
      }
      return out;
    }
    function partir(t, q) {
      if (t.p.length === 1 || !(libre(t.h) || t.h === 'linea')) return [];
      const r = RG + t.g / 2 * 0.6, out = []; let a = [];
      const cortar = () => { if (a.length > 1) { const l = a.reduce((s, x, i) => s + (i ? Math.hypot(x[0] - a[i - 1][0], x[1] - a[i - 1][1]) : 0), 0); if (l > 2) out.push({ h: t.h === 'linea' ? 'lapiz' : t.h, c: t.c, g: t.g, p: a }); } a = []; };
      const con = t.p.some(x => x.length > 2);
      curva(t).forEach(x => { if (Math.hypot(x[0] - q[0], x[1] - q[1]) < r) cortar(); else a.push(con ? [r2(x[0]), r2(x[1]), r2(x[2])] : [r2(x[0]), r2(x[1])]); }); cortar();
      return out;
    }
    function borrar(q) {
      const a = act.u, n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 8)); let l = trazos(), hubo = false;
      for (let i = 1; i <= n; i++) { const m = [a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n]; if (l.some(t => toca(t, m))) { hubo = true; l = l.flatMap(t => (!toca(t, m) ? [t] : pref.goma === 'todo' ? [] : partir(t, m))); } }
      act.u = q; if (hubo) { tinta[cl()][capa()] = l; pintar(); }
    }

    cViva.addEventListener('pointerdown', e => {
      if (act || (e.pointerType === 'mouse' && e.button !== 0) || (e.pointerType === 'touch' && (vioPluma || pref.soloPluma))) return;     // con lápiz, la palma no escribe
      e.preventDefault(); empezar(e);
    });
    // Chrome y Edge avisan cada movimiento apenas ocurre (pointerrawupdate), sin esperar al cuadro de la pantalla: menos retraso
    if ('onpointerrawupdate' in window) cViva.addEventListener('pointerrawupdate', e => { if (act && act.h === 'lapiz' && e.pointerId === pid) { crudo = true; seguir(e); } });
    cViva.addEventListener('pointermove', e => {
      if (crudo && act && act.h === 'lapiz') { if (e.pointerId === pid) alInstante(e.getPredictedEvents ? e.getPredictedEvents().slice(0, 3).map(punto) : null); return; }
      seguir(e);
    });
    cViva.addEventListener('pointerup', terminar); cViva.addEventListener('pointercancel', terminar);
    cViva.addEventListener('contextmenu', e => e.preventDefault());
    cViva.addEventListener('wheel', e => { const c = cont(); if (c && !hoja) c.scrollTop += e.deltaY; }, { passive: true });
    stage.addEventListener('scroll', () => pintar(), true);
    // Lápiz digital: al acercarlo se prepara y al tocar escribe, aunque el modo esté apagado
    stage.addEventListener('pointerover', e => { if (e.pointerType === 'pen' && !vioPluma) { vioPluma = true; stage.classList.add('lz-pluma'); } });
    stage.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'pen') return; vioPluma = true; stage.classList.add('lz-pluma');
      if (her !== 'cursor' || !autoPluma || act || interactivo(e.target)) return;
      e.preventDefault(); elegir('lapiz'); empezar(e);
    }, true);
    // Con el dedo: si está escribiendo, el gesto no debe pasar la diapositiva
    let retener = false;
    cViva.addEventListener('touchstart', e => { const t = e.changedTouches[0]; retener = !(vioPluma || pref.soloPluma) || t.touchType === 'stylus' || !!act; if (retener) e.stopPropagation(); }, { passive: true });
    cViva.addEventListener('touchend', e => { if (retener) e.stopPropagation(); }, { passive: true });

    /* ── Barra ───────────────────────────────────────────────────────── */
    const bar = crear('div', 'lz-bar'); bar.hidden = true; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Escribir encima');
    const bt = (attr, tit, svg, cls) => `<button type="button" ${attr} class="${cls || ''}" title="${tit}" aria-label="${tit}">${svg}</button>`;
    const ico = d => '<svg viewBox="0 0 24 24">' + d + '</svg>';
    bar.innerHTML = HER.map(h => bt(`data-her="${h[0]}"`, h[1], ico(h[2]))).join('') + '<hr>' +
      '<div class="lz-par col">' + [0, 1, 2, 3].map(i => bt(`data-color="${i}"`, '', '<i></i>', 'lz-color')).join('') + '</div>' +
      bt('data-ac="ajustes"', 'Grosor, tipo de punta y estabilizador', ico('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>')) + '<hr>' +
      '<div class="lz-par">' + bt('data-ac="deshacer"', 'Deshacer (Ctrl+Z)', ico('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a5 5 0 015 5"/>')) + bt('data-ac="rehacer"', 'Rehacer (Ctrl+Y)', ico('<path d="M15 7l5 5-5 5"/><path d="M20 12H10a5 5 0 00-5 5"/>')) + '</div>' +
      bt('data-ac="hoja"', 'Hoja en blanco de esta diapositiva (H)', ico('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>')) +
      bt('data-ac="menu"', 'Guardar en PDF, borrar y más', 'PDF');
    const figs = crear('div', 'lz-pan lz-fig', Object.entries(FIG).map(([k, v]) => `<button type="button" data-fig="${k}" title="${v[0]}" aria-label="${v[0]}">${ico(v[1])}</button>`).join('')); figs.hidden = true;
    const ops = (n, l) => '<div class="lz-ops">' + l.map(([v, t]) => `<button type="button" data-op="${n}" data-v="${v}">${t}</button>`).join('') + '</div>';
    const aj = crear('div', 'lz-pan lz-aj', '<h4>Punta</h4>' + ops('punta', [['boli', 'Bolígrafo'], ['pluma', 'Pluma (presión)']]) +
      '<h4>Grosor <span data-r="g"></span></h4><svg class="lz-mues" viewBox="0 0 248 30" style="width:100%;height:30px"><path d="M8 18C40 0 60 34 92 16S150 4 170 16s40 10 70-2"/></svg><input type="range" data-ra="g" aria-label="Grosor">' +
      '<h4>Estabilizador <span data-r="est"></span></h4><input type="range" data-ra="est" min="0" max="100" step="5" aria-label="Estabilizador">' + ops('est', [[0, 'Directo'], [45, 'Equilibrado'], [75, 'Firme']]) +
      '<h4>Borrador</h4>' + ops('goma', [['parte', 'De a poco'], ['todo', 'Trazo completo']]) +
      '<label><input type="checkbox" data-ch="forma"> Mantener quieto al final endereza la forma</label><label><input type="checkbox" data-ch="soloPluma"> Ignorar los dedos</label>'); aj.hidden = true;
    const menu = crear('div', 'lz-menu'); menu.hidden = true;
    menu.innerHTML = '<button type="button" data-pdf="apuntes">PDF solo con lo escrito<small>Las diapositivas y hojas donde escribiste</small></button>' +
      '<button type="button" data-pdf="todas">PDF de toda la clase<small>Todas las diapositivas, con lo escrito</small></button>' +
      '<button type="button" data-pdf="limpiar">Borrar lo de esta diapositiva<small>Se puede deshacer con Ctrl+Z</small></button>' +
      '<button type="button" data-pdf="lado">Mover la barra al otro lado</button>' +
      '<button type="button" class="peligro" data-pdf="borrar"></button>';
    const cerrar = () => { menu.hidden = figs.hidden = aj.hidden = true; };
    stage.append(bar, menu, figs, aj);
    const pieBtn = crear('button', '', '✎'); pieBtn.id = 'lapizBtn'; pieBtn.type = 'button'; pieBtn.title = 'Escribir encima (L)';
    const ref = document.getElementById('timerBtn'); ref.parentNode.insertBefore(pieBtn, ref);

    /* El cursor mide lo mismo que el trazo o el borrador */
    const redondo = (d, dentro, borde) => { const t = Math.max(6, Math.min(90, Math.round(d))), l = t + 4, c = l / 2; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${l}' height='${l}'><circle cx='${c}' cy='${c}' r='${t / 2}' fill='${dentro}' stroke='${borde}' stroke-width='1.3'/></svg>`)}") ${Math.round(c)} ${Math.round(c)}, crosshair`; };
    const esFig = () => her in FIG;
    function botones() {
      const m = her === 'marca', cols = m ? MARCAS : TINTAS, noms = m ? NOM_M : NOM_T, t = tinta[cl()], co = cols[m ? pref.marca : pref.color], g = m ? pref.gm : pref.gp;
      bar.querySelectorAll('[data-her]').forEach(b => b.classList.toggle('on', b.dataset.her === her || (b.dataset.her === 'fig' && esFig())));
      figs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.fig === her));
      bar.querySelectorAll('[data-color]').forEach(b => { const i = +b.dataset.color; b.firstChild.style.background = cols[i]; b.title = 'Color ' + noms[i] + ' (' + (i + 1) + ')'; b.setAttribute('aria-label', b.title); b.classList.toggle('on', i === (m ? pref.marca : pref.color)); });
      const h = H(), ac = n => bar.querySelector(`[data-ac="${n}"]`);
      ac('deshacer').disabled = !h.u.length; ac('rehacer').disabled = !h.r.length;
      ac('hoja').classList.toggle('on', hoja); ac('hoja').classList.toggle('lleno', !hoja && t.p.length > 0); ac('ajustes').classList.toggle('on', !aj.hidden);
      [bar, menu, figs, aj].forEach(x => x.classList.toggle('der', pref.der));
      const rg = aj.querySelector('[data-ra="g"]'); rg.min = m ? 8 : 1; rg.max = m ? 44 : 12; rg.step = m ? 2 : 0.5; rg.value = g; aj.querySelector('[data-ra="est"]').value = pref.est;
      aj.querySelector('[data-r="g"]').textContent = String(g).replace('.', ',') + ' px' + (m ? ' · resaltador' : ''); aj.querySelector('[data-r="est"]').textContent = pref.est ? pref.est + ' %' : 'Directo';
      const mu = aj.querySelector('.lz-mues path'); mu.style.cssText = `stroke:${co};stroke-width:${m ? Math.min(g, 26) : g};opacity:${m ? 0.38 : 1}`;
      aj.querySelectorAll('[data-op]').forEach(b => b.classList.toggle('on', b.dataset.v === String(pref[b.dataset.op]))); aj.querySelectorAll('[data-ch]').forEach(c => { c.checked = pref[c.dataset.ch]; });
      pieBtn.classList.toggle('on', her !== 'cursor');
      stage.classList.toggle('lz-escribe', her !== 'cursor');
      const e = px(); cViva.style.cursor = her === 'goma' ? redondo(2 * RG * e, 'rgba(255,255,255,.55)', '#001641') : her === 'laser' ? 'none' : her === 'lapiz' ? CURSOR : m ? redondo(g * e, co, 'white') : 'crosshair';
    }
    function elegir(h) { soltar(); her = h; if (h !== 'cursor') { ultimaHer = h; bar.hidden = false; autoPluma = true; if (h in FIG) pref.fig = h; } else laser = []; pref.activo = h !== 'cursor'; guardarPref(); cerrar(); vivo(); botones(); }
    function alternar() { if (her === 'cursor') elegir(ultimaHer); else { elegir('cursor'); bar.hidden = true; verHoja(false); } }
    function color(i) { pref[her === 'marca' ? 'marca' : 'color'] = i; if (['cursor', 'goma', 'laser'].includes(her)) elegir('lapiz'); }
    function verHoja(v) {
      if (v === hoja) return; soltar(); hoja = v; hojaEl.hidden = !v; cerrar();
      if (v) { hojaEl.firstChild.textContent = 'Hoja en blanco · ' + (slides[PR.indice].dataset.titulo || 'diapositiva ' + (PR.indice + 1)); if (her === 'cursor' || her === 'laser') elegir('lapiz'); }
      pintar();
    }
    function aviso(m, ms) { const h = document.getElementById('hint'); if (!h) return; h.textContent = m; h.classList.add('show'); clearTimeout(aviso.t); aviso.t = setTimeout(() => h.classList.remove('show'), ms || 4500); }

    const listo = f => e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) { f(b); b.blur(); } };       // blur: la barra espaciadora sigue avanzando la clase
    pieBtn.addEventListener('click', listo(alternar));
    bar.addEventListener('click', listo(b => {
      const d = b.dataset;
      if (d.her === 'fig') { const v = figs.hidden; elegir(pref.fig); figs.hidden = !v; }
      else if (d.her) { if (d.her === 'cursor') verHoja(false); elegir(d.her); if (d.her === 'cursor') autoPluma = false; }
      else if (d.color) color(+d.color);
      else if (d.ac === 'deshacer') deshacer(); else if (d.ac === 'rehacer') rehacer();
      else if (d.ac === 'hoja') verHoja(!hoja);
      else if (d.ac === 'ajustes') { const v = aj.hidden; cerrar(); aj.hidden = !v; }
      else if (d.ac === 'menu') { const v = menu.hidden; cerrar(); menu.hidden = !v; const p = menu.querySelector('.peligro'); p.dataset.listo = ''; p.innerHTML = 'Borrar todo lo escrito<small>En todas las diapositivas de esta clase</small>'; }
      guardarPref(); botones();
    }));
    figs.addEventListener('click', listo(b => { elegir(b.dataset.fig); guardarPref(); }));
    aj.addEventListener('click', e => { const b = e.target.closest('[data-op]'); e.stopPropagation(); if (!b) return; pref[b.dataset.op] = b.dataset.op === 'est' ? +b.dataset.v : b.dataset.v; if (b.dataset.op === 'punta' && her !== 'lapiz') { her = ultimaHer = 'lapiz'; } b.blur(); guardarPref(); botones(); });
    aj.addEventListener('input', e => { const d = e.target.dataset; if (d.ra === 'g') pref[her === 'marca' ? 'gm' : 'gp'] = +e.target.value; else if (d.ra) pref.est = +e.target.value; else if (d.ch) pref[d.ch] = e.target.checked; guardarPref(); botones(); });
    aj.addEventListener('change', e => e.target.blur());       // las flechas vuelven a pasar la clase
    menu.addEventListener('click', listo(b => {
      const q = b.dataset.pdf;
      if (q === 'limpiar') { soltar(); if (trazos().length) { cambiar([]); pintar(); } cerrar(); return; }
      if (q === 'lado') { pref.der = !pref.der; guardarPref(); cerrar(); botones(); return; }
      if (q !== 'borrar') { cerrar(); return exportar(q); }
      if (!b.dataset.listo) { b.dataset.listo = '1'; b.innerHTML = '¿Seguro? Toca de nuevo para borrar<small>Esto no se puede deshacer</small>'; return; }
      soltar(); claves.forEach(k => { tinta[k] = { s: [], p: [] }; guardar(k); }); Object.keys(hist).forEach(k => delete hist[k]); cerrar(); pintar(); aviso('Se borró todo lo escrito en esta clase');
    }));
    ['pointerdown', 'touchstart', 'touchend'].forEach(n => [bar, menu, figs, aj].forEach(el => el.addEventListener(n, e => e.stopPropagation(), { passive: true })));

    document.addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea,.modal')) return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (her === 'cursor' && !hoja) return;
        if (k === 'z') { e.preventDefault(); (e.shiftKey ? rehacer : deshacer)(); } else if (k === 'y') { e.preventDefault(); rehacer(); }
        return;
      }
      if (e.altKey) return;
      if (k === 'l') { if (her !== 'cursor' && her !== 'lapiz') elegir('lapiz'); else alternar(); }
      else if (k === 'm') elegir('marca'); else if (k === 'g') elegir('goma'); else if (k === 'p') elegir('laser');
      else if (k === 'h') verHoja(!hoja);
      else if (her !== 'cursor' && '1234'.includes(k) && k) { color(+k - 1); guardarPref(); botones(); }
      else if (k === 'escape' && her !== 'cursor') { verHoja(false); elegir('cursor'); bar.hidden = true; }
    });

    document.addEventListener('pres:antes', soltar);
    document.addEventListener('pres:cambio', () => { hoja = false; hojaEl.hidden = true; cerrar(); pintar(); });
    const remedir = () => requestAnimationFrame(() => requestAnimationFrame(medir));
    window.addEventListener('resize', remedir); document.addEventListener('fullscreenchange', remedir);
    window.addEventListener('pagehide', soltar); document.addEventListener('visibilitychange', () => { if (document.hidden) soltar(); });

    /* ── PDF: impresión del navegador, una diapositiva por hoja ──────── */
    function svgDe(lista, y) {
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 ${y || 0} ${AN} ${AL}`); s.setAttribute('class', 'lz-svg');
      s.innerHTML = lista.map(t => `<g fill="none" stroke="${t.c}" stroke-linejoin="round" stroke-linecap="${t.h === 'marca' ? 'butt' : 'round'}"${t.h === 'marca' ? ' opacity="0.38"' : ''}>` + tramos(t).map(x => `<path d="${x.d}" stroke-width="${r2(x.w)}"/>`).join('') + '</g>').join('');
      return s;
    }
    /* Qué se ha visto de cada diapositiva: los pasos mostrados y el tamaño. El PDF sale igual */
    const pasos = {}, barra = {}, nFrag = s => s.querySelectorAll('.fragment.visible').length;
    const mirar = () => { const i = PR.indice, n = nFrag(slides[i]); pasos[i] = Math.max(pasos[i] || 0, n); if (tinta[claves[i]]) tinta[claves[i]].v = pasos[i]; };
    if (!PDF) { mirar(); new MutationObserver(mirar).observe(stage, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
    const estado = i => { const s = slides[i], c = s.querySelector('.content'), k = claves[i], v = i === PR.indice ? nFrag(s) : pasos[i] != null ? pasos[i] : tinta[k].v; return { e: s.style.getPropertyValue('--scale'), v: v == null ? null : v, y: c ? c.scrollTop : 0, b: s.classList.contains('active') && c ? (barra[i] = c.offsetWidth - c.clientWidth) : barra[i] || 0 }; };
    const nombre = () => { const f = new Date(), dd = x => String(x).padStart(2, '0'); return 'APUNTES_' + PR.id + '_' + f.getFullYear() + '-' + dd(f.getMonth() + 1) + '-' + dd(f.getDate()); };
    // ancho que ocupa la barra de desplazamiento (si la diapositiva la tiene): en el PDF se reserva igual y lo escrito no se corre
    const anchoBarra = () => { slides.forEach((s, i) => { const c = s.querySelector('.content'); if (c) barra[i] = c.offsetWidth - c.clientWidth; }); };
    let puesto = null;
    function preparar(modo, est_) {
      if (puesto) return; soltar();
      const quitar = [], titulo = document.title, pie = stage.querySelector('.footbar.global'), total = slides.length, marcas = [], est = slides.map((s, i) => (est_ && est_[claves[i]]) || (i || anchoBarra(), estado(i))); let ult = null;
      const poner = (el, c) => { el.classList.add(c); marcas.push([el, c]); };
      const hs = crear('style', '', '@page{size:1280px 720px;margin:0}'); document.head.appendChild(hs); quitar.push(hs);
      const ponerPie = (en, txt) => { const f = pie.cloneNode(true); f.classList.remove('global'); f.classList.add('lz-pie'); f.querySelectorAll('.fb-controls').forEach(x => x.remove()); f.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); const sp = f.querySelector('.fb-date span'); if (sp) sp.textContent = txt; en.appendChild(f); quitar.push(f); };
      slides.forEach((s, i) => {
        const t = tinta[claves[i]], va = modo === 'todas' || t.s.length, x = est[i], c = s.querySelector('.content');
        if (va) {
          const fr = s.querySelectorAll('.fragment'), n = x.v == null ? fr.length : x.v; fr.forEach((el, j) => { if (j >= n && !el.classList.contains('qa-panel')) poner(el, 'lz-oculto'); });
          s.querySelectorAll('.qa-panel').forEach(q => { if (+q.dataset.qa === n) poner(q, 'lz-si'); });
          if (c && x.b) { const v = c.style.paddingRight; c.style.paddingRight = (parseFloat(getComputedStyle(c).paddingRight) + x.b) + 'px'; quitar.push({ remove() { c.style.paddingRight = v; } }); }
          if (c && x.y) { poner(c, 'lz-corrida'); c.style.setProperty('--lz-y', x.y); }
          ponerPie(s, (i + 1) + ' / ' + total); if (t.s.length) { const g = svgDe(t.s, x.y); s.appendChild(g); quitar.push(g); } ult = s;
        } else poner(s, 'lz-no');
        if (t.p.length) {
          const h = crear('section', 'slide lz-pag', '<span class="lz-rot">Hoja en blanco · ' + esc(s.dataset.titulo || 'diapositiva ' + (i + 1)) + '</span>');
          h.appendChild(svgDe(t.p)); ponerPie(h, (i + 1) + ' / ' + total + ' · hoja'); (s.nextSibling ? s.after(h) : s.parentNode.appendChild(h)); quitar.push(h); ult = h;
        }
      });
      if (ult) poner(ult, 'lz-ult');
      document.title = nombre();
      puesto = () => { quitar.forEach(x => x.remove()); marcas.forEach(([el, c]) => el.classList.remove(c)); document.title = titulo; puesto = null; };
    }
    let haciendo = false;
    async function exportar(modo) {
      if (modo === 'apuntes' && !claves.some(k => tinta[k].s.length || tinta[k].p.length)) { aviso('Todavía no has escrito nada en esta clase'); return; }
      if (haciendo) { aviso('Espera: ya se está creando el PDF'); return; } soltar();
      const tok = (() => { try { return localStorage.getItem('cm_token'); } catch (e) { return null; } })();
      if (tok && /^\/web\/[^/]+\/PRESENTACIONES\//.test(location.pathname)) {       // servidor local: se descarga directo, sin ventana
        haciendo = true; aviso('Creando el PDF…', 60000);
        try {
          anchoBarra(); const d = { modo, est: {}, tinta: {} }; claves.forEach((k, i) => { d.est[k] = estado(i); if (tinta[k].s.length || tinta[k].p.length) d.tinta[k] = tinta[k]; });
          const r = await fetch('/api/pdf', { method: 'POST', headers: { 'X-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ url: decodeURIComponent(location.pathname), datos: d }) });
          if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
          const a = crear('a'); a.href = URL.createObjectURL(await r.blob()); a.download = nombre() + '.pdf'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
          aviso('PDF descargado: ' + a.download); return;
        } catch (e) { console.warn('PDF directo', e); } finally { haciendo = false; }
      }
      preparar(modo); aviso('En la ventana que se abre, elige el destino «Guardar como PDF»');
      setTimeout(() => window.print(), 120);
    }
    window.addEventListener('beforeprint', () => preparar('todas'));       // Ctrl+P también sirve
    window.addEventListener('afterprint', () => { if (puesto) puesto(); });

    medir(); botones();
    if (!PDF && pref.activo) elegir('lapiz');
    if (PDF) {      // lo abrió el servidor, sin ventana: dibuja lo recibido y avisa; el navegador lo guarda como PDF
      const d = await (await fetch('/api/pdf-datos?id=' + PDF)).json();
      claves.forEach((k, i) => { if (d.tinta[k]) tinta[k] = d.tinta[k]; if (d.est[k] && d.est[k].e) slides[i].style.setProperty('--scale', d.est[k].e); });
      slides.forEach(s => s.querySelectorAll('iframe').forEach(f => { f.replaceWith(crear('div', 'lz-ifr', 'Lo escrito en la pizarra se exporta desde la propia pizarra.')); }));
      preparar(d.modo, d.est); await document.fonts.ready; await fetch('/api/pdf-listo?id=' + PDF);
    }
    if (sueltas) aviso(sueltas + ' diapositiva(s) con apuntes cambiaron de título: su tinta sigue guardada, pero no se muestra');
    Object.assign(window.LAPIZ, { elegir, alternar, verHoja, deshacer, rehacer, exportar, preparar, limpiarImpresion: () => puesto && puesto(), tinta, claves });
    document.dispatchEvent(new CustomEvent('lapiz:listo'));
  }
};
