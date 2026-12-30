/* =========================================================
   CLASES PARTICULARES — contenido y lógica
   -----------------------------------------------------------
   Para agregar tu propio material, edita los 3 arreglos de
   más abajo (DOCS, LESSONS, EXTRAS). No necesitas tocar nada
   más del archivo para eso.

   PARA LOS VIDEOS (LESSONS): en el campo "url" pega el link
   tal cual, ya sea de YouTube o de Dropbox. El reproductor
   detecta solo de qué tipo es:

     • YouTube  -> https://www.youtube.com/watch?v=XXXX
                   https://youtu.be/XXXX
                   (respeta el &t=123s si lo trae)

     • Dropbox  -> https://www.dropbox.com/scl/fi/.../clase.mp4?rlkey=...&dl=0
                   (usa archivos .mp4; NO borres el rlkey al copiar)

     • "#" o vacío -> se muestra el ícono de play (sin video aún)
   ========================================================= */

/* ---------- 0. ETAPAS: separadores del carrusel ----------
   Cada material y cada clase grabada lleva   etapa: "actual"   o   etapa: "anterior".
   En "Material Escrito" y "Clases Grabadas" se muestran en dos grupos,
   primero el programa actual y después las clases anteriores.
   (Las guías que publiques desde la Planificación aparecen solas en "actual".)
---------------------------------------------------------------- */
const ETAPAS = {
  actual:   { titulo: "Programa actual",   detalle: "Diciembre 2026 – febrero 2027" },
  anterior: { titulo: "Clases anteriores", detalle: "Agosto – noviembre 2026" }
};

/* ---------- 1. MATERIAL ESCRITO (PDF / imágenes) ----------
   Sube tus archivos a una carpeta "material/" en el repositorio y
   pon la ruta en "url". Ejemplos:
     • PDF     -> url: "material/mi_guia.pdf",     tipo: "pdf"
     • Imagen  -> url: "material/mi_foto.png",     tipo: "imagen"
   Al apretar la tarjeta, el documento se muestra embebido en la página.
---------------------------------------------------------------- */
const DOCS = [
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Programa de estudio",
    descripcion: "Objetivos, contenidos, habilidades, evaluaciones y calendario del programa (dic 2026 – feb 2027).",
    meta: "Programa intensivo de Álgebra y Cálculo (PDF)",
    url: "material/PROGRAMA/PROGRAMA_FERNANDO_RAMIREZ.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Listado 1 · Cálculo",
    descripcion: "Límites por definición (ε-δ), álgebra de límites, indeterminaciones, asíntotas en modelos físicos y límites al infinito en contexto (Gompertz, cazador-presa y otros). Respuestas al final.",
    meta: "Cálculo Diferencial e Integral · 34 ejercicios (PDF)",
    url: "material/LISTADOS/LISTADO_01_CALCULO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Listado 2 · Cálculo",
    descripcion: "Derivadas: definición, reglas y regla de la cadena, derivación implícita y paramétrica, razones de cambio, orden superior, funciones inversas e hiperbólicas, trazado de curvas, optimización y L'Hôpital. Indica qué ejercicios entran en cada evaluación. Respuestas al final.",
    meta: "Cálculo Diferencial e Integral · 79 ejercicios (PDF)",
    url: "material/LISTADOS/LISTADO_02_CALCULO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Listado 1 · Álgebra",
    descripcion: "Unidad 1 (nivel certamen): leyes lógicas, métodos de demostración, cuantificadores, teoría de conjuntos con propiedades P1 a P12 y conteo en contexto. Respuestas e indicaciones al final.",
    meta: "Álgebra · 36 ejercicios (PDF)",
    url: "material/LISTADOS/LISTADO_01_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Listado 2 · Álgebra",
    descripcion: "Unidad 2 (nivel certamen): dominio, recorrido, inyectividad e inversa, composición y transformación de gráficas, ecuaciones polinómicas, exponenciales, logarítmicas y trigonométricas, con problemas en contexto. Indica el énfasis de cada evaluación. Respuestas al final.",
    meta: "Álgebra · 44 ejercicios (PDF)",
    url: "material/LISTADOS/LISTADO_02_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Apuntes · Clase 01 de Cálculo",
    descripcion: "(14-DIC) Desarrollo en clase de los ejercicios 3(a), 7(b) y 7(c) del Listado 1: límites laterales y demostraciones ε-δ.",
    meta: "Cálculo · Apuntes de la clase (PDF)",
    url: "material/APUNTES/APUNTES_CAL_01_2026-12-14.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Apuntes · Clases 02 y 03 de Cálculo",
    descripcion: "(21-DIC) Ejercicios 7(a), 15(a) y 15(b) del Listado 1, y la derivada por definición como indeterminación 0/0: (x²)′ = 2x, (axⁿ)′ = anxⁿ⁻¹ y el número e.",
    meta: "Cálculo · Apuntes de la clase (PDF)",
    url: "material/APUNTES/APUNTES_CAL_02_2026-12-21.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Apuntes · Clase 01 de Álgebra",
    descripcion: "(15-DIC) Desarrollo en clase del ejercicio 10 del Listado 1: demostraciones por método directo con divisibilidad.",
    meta: "Álgebra · Apuntes de la clase (PDF)",
    url: "material/APUNTES/APUNTES_ALG_01_2026-12-15.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Evaluación 1 de Álgebra",
    descripcion: "(16-DIC) Prueba en blanco: solemne global de 9 preguntas y 70 puntos.",
    meta: "Álgebra · Evaluación en blanco (PDF)",
    url: "material/EVALUACIONES/EVALUACION_01_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Rúbrica y tabla · Evaluación 1 de Álgebra",
    descripcion: "Criterios de corrección con sus puntajes, escala de notas y tabla de especificaciones de la Evaluación 1 de Álgebra.",
    meta: "Álgebra · Rúbrica y tabla de especificaciones (PDF)",
    url: "material/EVALUACIONES/RUBRICA_EV1_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Mi resolución · Evaluación 1 de Álgebra",
    descripcion: "(16-DIC) Resolución de Fernando de la Evaluación 1 de Álgebra, en 19 hojas.",
    meta: "Álgebra · Evaluación resuelta (PDF)",
    url: "material/RESOLUCIONES/RESOLUCION_EV1_ALGEBRA_FERNANDO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Evaluación 1 de Cálculo",
    descripcion: "(23-DIC) Prueba en blanco: límites por definición y cálculo de límites; 9 preguntas y 70 puntos.",
    meta: "Cálculo · Evaluación en blanco (PDF)",
    url: "material/EVALUACIONES/EVALUACION_01_CALCULO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Rúbrica y tabla · Evaluación 1 de Cálculo",
    descripcion: "Criterios de corrección con sus puntajes, escala de notas y tabla de especificaciones de la Evaluación 1 de Cálculo.",
    meta: "Cálculo · Rúbrica y tabla de especificaciones (PDF)",
    url: "material/EVALUACIONES/RUBRICA_EV1_CALCULO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Mi resolución · Evaluación 1 de Cálculo",
    descripcion: "(23-DIC) Resolución de Fernando de la Evaluación 1 de Cálculo: límites por definición y cálculo de límites.",
    meta: "Cálculo · Evaluación resuelta (PDF)",
    url: "material/RESOLUCIONES/RESOLUCION_EV1_CALCULO_FERNANDO.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Evaluación 2 de Álgebra",
    descripcion: "(24-DIC) Prueba en blanco: solemne global de 9 preguntas y 60 puntos.",
    meta: "Álgebra · Evaluación en blanco (PDF)",
    url: "material/EVALUACIONES/EVALUACION_02_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Rúbrica y tabla · Evaluación 2 de Álgebra",
    descripcion: "Criterios de corrección con sus puntajes, escala de notas y tabla de especificaciones de la Evaluación 2 de Álgebra.",
    meta: "Álgebra · Rúbrica y tabla de especificaciones (PDF)",
    url: "material/EVALUACIONES/RUBRICA_EV2_ALGEBRA.pdf"
  },
  {
    etapa: "actual",
    tipo: "pdf",
    titulo: "Mi resolución · Evaluación 2 de Álgebra",
    descripcion: "(24-DIC) Resolución de Fernando de la Evaluación 2 de Álgebra.",
    meta: "Álgebra · Evaluación resuelta (PDF)",
    url: "material/RESOLUCIONES/RESOLUCION_EV2_ALGEBRA_FERNANDO.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "UNIDAD01_ALG",
    descripcion: "Presentación de Álgebra Básica.",
    meta: "Álgebra Básica (Material de Fernando)",
    url: "material/ALG/UNIDAD_1_ALGEBRA_BASICA_2026.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "TALLER_1",
    descripcion: "Proporcionalidad-potencias-raices-logaritmos",
    meta: "Álgebra Básica (Material de Fernando)",
    url: "material/ALG/TALLER_1_proporcionalidad_potencias_raices_y_logaritmos.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "TALLER_2",
    descripcion: "Productos Notables-Factorización.",
    meta: "Álgebra Básica (Material de Fernando)",
    url: "material/ALG/TALLER 2_Productos_notables_y_factorizacion.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "TALLER_3",
    descripcion: "Ecuaciones.",
    meta: "Álgebra Básica (Material de Fernando)",
    url: "material/ALG/TALLER_3_Ecuaciones.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "Registros de Clase 01",
    descripcion: "Registros de clase del 18 de agosto.",
    meta: "Álgebra Básica (Clases Particulares)",
    url: "material/ALG/CLASE_18_AGO.pdf"
  },
   {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "CONTROL_01_25_AGO",
    descripcion: "Control 01 de Taller 01-02.",
    meta: "Álgebra Básica - Material de Fernando (Clases Particulares)",
    url: "material/ALG/CONTROL_01_25_AGO.pdf"
  }, 
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "CONTROL_02_25_AGO",
    descripcion: "Control 02 de Taller 03.",
    meta: "Álgebra Básica - Material de Fernando (Clases Particulares)",
    url: "material/ALG/CONTROL_02_25_AGO.pdf"
  }, 
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "Apuntes de Cálculo",
    descripcion: "Apuntes del profesor de la asignatura.",
    meta: "Cálculo (Material de Fernando)",
    url: "material/CAL/Unidad_201_20Numeros_20Reales_20_y_20Funciones_20Reales.pdf"
  },
    {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "Guia 01",
    descripcion: "Conjuntos y Ecuaciones de primer grado.",
    meta: "Cálculo (Material de Fernando)",
    url: "material/CAL/guia01.pdf"
  },
    {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "Guia 02",
    descripcion: "Ecuaciones cuadráticas e inecuaciones.",
    meta: "Cálculo (Material de Fernando)",
    url: "material/CAL/guia02.pdf"
  },
  {
    etapa: "anterior",
    tipo: "pdf",
    titulo: "Libro Calculo",
    descripcion: "Libro complementario de la asignatura.",
    meta: "Cálculo (Material de Fernando)",
    url: "material/CAL/LIBRO_PRECALCULO.pdf"
  },
];

/* ---------- 2. CLASES GRABADAS (estilo Udemy) ---------- */
const LESSONS = [
  {
    etapa: "actual",
    modulo: "Cálculo y Álgebra",
    titulo: "Clase 04 de Cálculo y Clase 04 de Álgebra",
    duracion: "02:04:23",
    descripcion: "(27-DIC) Las dos clases en un solo video. Cálculo, desde el inicio: límites infinitos y al infinito, asíntotas y continuidad. Álgebra, desde 1:07:00: conjunto potencia, diferencia simétrica, cardinalidad y conteo con diagramas de Venn.",
    url: "https://www.dropbox.com/scl/fi/nx4nfmqfs5iqtxttjoacp/video1871560133.mp4?rlkey=yuvcn5jzs5x8wooh5lla1iwl8&st=fjdl8y75&dl=0"
  },
  {
    etapa: "actual",
    modulo: "Cálculo",
    titulo: "Clase 02 de Cálculo · Demostraciones por definición ε-δ",
    duracion: "00:38:11",
    descripcion: "(21-DIC) Demostración por definición de límites: ejercicio 7(a) del Listado 1 e inicio del 8(a), lím x² = 4, suponiendo δ ≤ 1.",
    url: "https://www.dropbox.com/scl/fi/dv3hf3nxw1yg7s8euuzi0/video1678654156.mp4?rlkey=yrqtdehlu3p2wkmlis6uqtmmw&st=2avvvt5b&dl=0"
  },
  {
    etapa: "actual",
    modulo: "Cálculo",
    titulo: "Clase 03 de Cálculo / Parte I · Límite notable sen x / x",
    duracion: "00:39:52",
    descripcion: "(21-DIC) Término del ejercicio 8(a), límites con sen x / x (ejercicios 15(a) y 15(b) del Listado 1) y primeras indeterminaciones.",
    url: "https://www.dropbox.com/scl/fi/ndk7qvxcbapyfockcdx5v/video1353372989.mp4?rlkey=dsvsgcdzuma2q33jxyh61rs9d&st=b5qa8imm&dl=0"
  },
  {
    etapa: "actual",
    modulo: "Cálculo",
    titulo: "Clase 03 de Cálculo / Parte II · Indeterminación 0/0 y derivadas",
    duracion: "00:39:54",
    descripcion: "(21-DIC) Qué significa «indeterminado», derivadas de x² y de axⁿ por definición, binomio de Newton y el número e como límite.",
    url: "https://www.dropbox.com/scl/fi/ebjxd4g6qsvcgcbdymu6a/video1025360386.mp4?rlkey=s13xxe7eupxsu7ukv16ibf131&st=jsdhb90g&dl=0"
  },
  {
    etapa: "actual",
    modulo: "Álgebra",
    titulo: "Clase 01 de Álgebra · Leyes lógicas y método directo",
    duracion: "00:58:52",
    descripcion: "(15-DIC) Proposiciones, conectivos y leyes lógicas. Ejercicios 6(b), 10(a) y 10(b) del Listado 1.",
    url: "https://www.dropbox.com/scl/fi/n5uc07sjmyuv869807zrk/video1758835874.mp4?rlkey=5cy3s83i2y9hmfaqkv8x8kwk3&st=xixgbqpr&dl=0"
  },
  {
    etapa: "actual",
    modulo: "Cálculo",
    titulo: "Clase 01 de Cálculo · Límites y definición ε-δ",
    duracion: "00:40:25",
    descripcion: "(14-DIC) Idea intuitiva de límite, límites laterales y definición ε-δ. Ejercicios 3(a), 7(b) y 7(c) del Listado 1.",
    url: "https://www.dropbox.com/scl/fi/yefd5ih69nx3lwj0253ef/video1171551891.mp4?rlkey=bvyny0njbg6ul06czxfhuyet5&st=zlph9srv&dl=0"
  },
  {
    etapa: "anterior",
    modulo: "Cálculo",
    titulo: "Clase 01 de Cálculo / Parte I",
    duracion: "00:35:31",
    descripcion: "(20-AGO) Parte I de Clase 01 de Cálculo: Axiomas de cuerpo.",
    url: "https://www.dropbox.com/scl/fi/icj7wuh8m3qsmabyrue2i/video1662629645.mp4?rlkey=tr8om3stj904szbmyo8pi4qlk&st=axi501l0&dl=0"
  },
  {
    etapa: "anterior",
    modulo: "Cálculo",
    titulo: "Clase 01 de Cálculo / Parte II",
    duracion: "01:18:30",
    descripcion: "(20-AGO) Parte II de Clase 01 de Cálculo: Completación de cuadrados e inecuación polinómica.",
    url: "https://www.dropbox.com/scl/fi/o20q7tnzifrczgqmbv85s/video1642135982.mp4?rlkey=r3xxpqrvr3ch4t078io14d7zf&st=njdfu329&dl=0"
  },
  {
    etapa: "anterior",
    modulo: "Álgebra",
    titulo: "Clase 02 de Álgebra",
    duracion: "01:33:35",
    descripcion: "(25-AGO) Controles 01 y 02",
    url: "https://www.dropbox.com/scl/fi/dj4k9a3ad2jvd92q7watt/video1923423025.mp4?rlkey=3xoxb8igylv8lzwcx9aiefqxo&st=umy760uz&dl=0"
  },
];

/* ---------- 3. MATERIAL COMPLEMENTARIO ----------
   Por defecto cada tarjeta es un link que abre en pestaña nueva.

   Si quieres que la tarjeta abra un VIDEO GRANDE dentro de la misma
   página (igual que en "Clases Grabadas"), agrega:
     tipo: "video"
   y pega el link de YouTube o Dropbox en "url" (mismas reglas que
   en LESSONS, arriba). Si no pones "tipo" (o pones cualquier otra
   cosa), la tarjeta se comporta como antes: abre "url" en pestaña
   nueva.
---------------------------------------------------------------- */
const EXTRAS = [
  {
    etiqueta: "Presentación",
    titulo: "Clase 01 de Cálculo · Límites y ε-δ",
    descripcion: "(14-DIC) Presentación de la clase: idea intuitiva, límites laterales, definición ε-δ con graficador interactivo y ejercicios resueltos.",
    url: "PRESENTACIONES/P20261214_S01.html"
  },
  {
    etiqueta: "Presentación",
    titulo: "Clase 01 de Álgebra · Tablas de verdad y leyes lógicas",
    descripcion: "(15-DIC) Presentación de la clase: conectivos, disyunción inclusiva y exclusiva, tablas de verdad, leyes lógicas y demostraciones paso a paso.",
    url: "PRESENTACIONES/P20261214_S02.html"
  },
  {
    etiqueta: "Presentación",
    titulo: "Clase 02 de Cálculo · Demostraciones ε-δ y álgebra de límites",
    descripcion: "(21-DIC) Límites no lineales acotando con δ ≤ 1, álgebra de límites y el límite notable sen x / x. Ejercicios 8, 9, 13, 14 y 15 del Listado 1.",
    url: "PRESENTACIONES/P20261214_S04.html"
  },
  {
    etiqueta: "Presentación",
    titulo: "Clase 02 de Álgebra · Métodos de demostración y cuantificadores",
    descripcion: "(22-DIC) Contrarrecíproco, absurdo, contraejemplos y negación de cuantificadores. Ejercicios 11, 12, 15, 16 y 17 del Listado 1.",
    url: "PRESENTACIONES/P20261214_S05.html"
  },
  {
    etiqueta: "Presentación",
    titulo: "Clase 03 de Cálculo · Indeterminaciones 0/0 e ∞/∞",
    descripcion: "(21-DIC) Factorización, racionalización, límites al infinito de cocientes y la forma ∞ − ∞. 12 ejercicios resueltos y 6 propuestos con respuesta.",
    url: "PRESENTACIONES/P20261214_S07.html"
  },
  {
    etiqueta: "Presentación",
    titulo: "Clase 03 de Álgebra · Conjuntos: inclusión, igualdad y demostraciones",
    descripcion: "(22-DIC) Propiedades P1 a P12, doble inclusión (Op. 1), álgebra de conjuntos (Op. 2) y contraejemplos.",
    url: "PRESENTACIONES/P20261214_S08.html"
  },
  {
    etiqueta: "Práctica",
    titulo: "Ejercicios interactivos",
    descripcion: "Ejercitación interactiva (Pronto).",
    url: "#"
  },
  {
    etiqueta: "Video",
    titulo: "Canal recomendado",
    descripcion: "Mi canal de Youtube.",
    url: "https://youtube.com/@tanicalabrano2023?si=dnS-qYc-GAkvkdAI"
  },
  {
    // EJEMPLO: este sí abre el visor grande al hacer clic, porque tiene
    // tipo:"video". Bórralo o reemplázalo por tu propio video cuando
    // quieras (mismas reglas que en LESSONS: YouTube o Dropbox).
    etiqueta: "Video",
    titulo: "Análisis de las expresiones algebraicas",
    descripcion: "Video útil para comprenderlas y aprender a reducirlas.",
    tipo: "video",
    url: "https://youtu.be/Yngt2bsNbo8"
  },
    {
    // EJEMPLO: este sí abre el visor grande al hacer clic, porque tiene
    // tipo:"video". Bórralo o reemplázalo por tu propio video cuando
    // quieras (mismas reglas que en LESSONS: YouTube o Dropbox).
    etiqueta: "Video",
    titulo: "Multiplicación de expresiones algebraicas",
    descripcion: "Video útil para aprender a multiplicar expresiones algebraicas",
    tipo: "video",
    url: "https://youtu.be/LHq4D8U9A3E"
  },
  {
    // EJEMPLO: este sí abre el visor grande al hacer clic, porque tiene
    // tipo:"video". Bórralo o reemplázalo por tu propio video cuando
    // quieras (mismas reglas que en LESSONS: YouTube o Dropbox).
    etiqueta: "Video",
    titulo: "Productos notables",
    descripcion: "Video útil para aprender sobre los productos notables",
    tipo: "video",
    url: "https://youtu.be/wd7KYdoilCU"
  },
  {
    // EJEMPLO: este sí abre el visor grande al hacer clic, porque tiene
    // tipo:"video". Bórralo o reemplázalo por tu propio video cuando
    // quieras (mismas reglas que en LESSONS: YouTube o Dropbox).
    etiqueta: "Video",
    titulo: "Resolver ecuaciones cuadráticas",
    descripcion: "Video útil para aprender a resolver ecuaciones cuadráticas",
    tipo: "video",
    url: "https://youtu.be/47Xk8DJ5HXY"
  }
];

/* ---------- 3b. MATERIAL DEL CURSO DE LA UNIVERSIDAD ----------
   Se muestra al final de "Material Complementario", en grupos que se
   abren y se cierran. Cada documento: [título, tema, archivo, páginas].
   Los archivos están en material/CURSO_UNIVERSIDAD/. Para ocultar la
   sección completa, deja la lista vacía:  const CURSO = [];
---------------------------------------------------------------- */
const CURSO = [
  { titulo: "Teoría · Derivadas", docs: [
    ["Unidad I · Clase 1", "Definición de derivada, derivadas laterales, recta tangente y normal", "U1_CLASE_1.pdf", 26],
    ["Unidad I · Clase 2", "Reglas de derivación; exponencial y logarítmica", "U1_CLASE_2.pdf", 11],
    ["Unidad I · Clase 3", "Derivada implícita y curvas paramétricas", "U1_CLASE_3.pdf", 24],
    ["Unidad I · Clase 4", "Razones de cambio relacionadas", "U1_CLASE_4.pdf", 19],
    ["Unidad I · Clase 5", "Derivadas de orden superior y movimiento rectilíneo", "U1_CLASE_5.pdf", 20],
    ["Unidad I · Clase 6", "Trigonométricas inversas e hiperbólicas", "U1_CLASE_6.pdf", 16],
    ["Unidad II · Clase 1", "Teoremas de Rolle y del valor medio, crecimiento y extremos", "U2_CLASE_1.pdf", 29],
    ["Unidad II · Clase 2", "Problemas de optimización", "U2_CLASE_2.pdf", 21],
    ["Unidad II · Clase 3", "Regla de L’Hôpital", "U2_CLASE_3.pdf", 12]
  ] },
  { titulo: "Teoría · Integrales", docs: [
    ["Unidad III · Clase 1", "Antiderivada, integral indefinida y tabla de integrales", "U3_CLASE_1.pdf", 17],
    ["Unidad III · Clase 2", "Sustitución e integración por partes", "U3_CLASE_2.pdf", 17],
    ["Unidad III · Clase 3", "Fracciones parciales", "U3_CLASE_3.pdf", 14],
    ["Unidad III · Clase 4", "Sustitución trigonométrica", "U3_CLASE_4.pdf", 19],
    ["Unidad IV · Clase 1", "Suma de Riemann y teorema fundamental del cálculo", "U4_CLASE_1.pdf", 23],
    ["Unidad IV · Clase 2", "Áreas y volúmenes de revolución", "U4_CLASE_2.pdf", 27],
    ["Unidad IV · Clase 3", "Paramétricas, longitud de arco, centro de masa y trabajo", "U4_CLASE_3.pdf", 19],
    ["Unidad IV · Clase 4", "Integrales impropias", "U4_CLASE_4.pdf", 17]
  ] },
  { titulo: "Colecciones de ejercicios", docs: [
    ["Colección 1", "Derivada por definición, reglas y rectas tangentes", "COLECCION_01.pdf", 3],
    ["Colección 2", "Derivación implícita y paramétrica", "COLECCION_02.pdf", 2],
    ["Colección 3", "Movimiento y razones de cambio", "COLECCION_03.pdf", 4],
    ["Colección 4", "Derivadas de orden superior", "COLECCION_04.pdf", 3],
    ["Colección 5", "Trigonométricas inversas e hiperbólicas", "COLECCION_05.pdf", 5],
    ["Colección 6", "Trazado de curvas y optimización", "COLECCION_06.pdf", 4],
    ["Colección 7", "Regla de L’Hôpital", "COLECCION_07.pdf", 4],
    ["Colección 8", "Integrales inmediatas, sustitución, partes y fracciones parciales", "COLECCION_08.pdf", 8],
    ["Colección 9", "Sustitución trigonométrica e integrales trigonométricas", "COLECCION_09.pdf", 5],
    ["Colección 10", "Áreas en coordenadas cartesianas", "COLECCION_10.pdf", 7],
    ["Colección 10, parte II", "Áreas de regiones con circunferencias y otras curvas", "COLECCION_10_PARTE_II.pdf", 4],
    ["Colección 11", "Longitud de arco, paramétricas y polares", "COLECCION_11.pdf", 7],
    ["Guía de alta exigencia", "Unidades III y IV", "GUIA_U3_U4.pdf", 7]
  ] },
  { titulo: "Resoluciones", docs: [
    ["Resolución de la Colección 1", "Desarrollo completo", "RESOLUCION_COLECCION_01.pdf", 18],
    ["Resolución de la Colección 2", "Desarrollo completo", "RESOLUCION_COLECCION_02.pdf", 27]
  ] }
];

/* =========================================================
   Lógica del carrusel 3D
   ========================================================= */

const cards = Array.from(document.querySelectorAll(".panel-card"));
const dotsWrap = document.getElementById("dots");
const contentTitle = document.getElementById("contentTitle");
const contentSubtitle = document.getElementById("contentSubtitle");

const PANELS_META = [
  { title: "Material Escrito", subtitle: "Guías, apuntes e imágenes de apoyo para repasar en tu tiempo." },
  { title: "Clases Grabadas", subtitle: "Todas las sesiones grabadas, ordenadas por módulo." },
  { title: "Material Complementario", subtitle: "Enlaces y recursos extra para ir más allá de la clase." }
];

let active = 0;
const total = cards.length;

function buildDots(){
  dotsWrap.innerHTML = "";
  cards.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "dot" + (i === active ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Ir al panel " + (i + 1));
    b.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(b);
  });
}

function updateCarousel(){
  cards.forEach((card, i) => {
    card.classList.remove("is-active", "is-prev", "is-next", "is-hidden");
    const diff = (i - active + total) % total;
    if (diff === 0) card.classList.add("is-active");
    else if (diff === 1) card.classList.add("is-next");
    else if (diff === total - 1) card.classList.add("is-prev");
    else card.classList.add("is-hidden");
  });

  Array.from(dotsWrap.children).forEach((d, i) => {
    d.classList.toggle("is-active", i === active);
  });

  document.querySelectorAll(".content-panel").forEach((p, i) => {
    p.classList.toggle("is-active", i === active);
  });

  contentTitle.textContent = PANELS_META[active].title;
  contentSubtitle.textContent = PANELS_META[active].subtitle;
}

function goTo(index){
  active = (index + total) % total;
  updateCarousel();
}

document.getElementById("prevBtn").addEventListener("click", () => goTo(active - 1));
document.getElementById("nextBtn").addEventListener("click", () => goTo(active + 1));

cards.forEach((card, i) => {
  card.addEventListener("click", () => goTo(i));
});

// navegación con flechas del teclado
document.addEventListener("keydown", (e) => {
  // no mover el carrusel mientras se escribe (p. ej. en el formulario de dudas)
  if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable], .dudas-drawer")) return;
  if (e.key === "ArrowLeft") goTo(active - 1);
  if (e.key === "ArrowRight") goTo(active + 1);
});

buildDots();
updateCarousel();

/* =========================================================
   Render: Material Escrito
   ========================================================= */

const docIconPdf = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 2v5h5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
const docIconImg = `<svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor"/><path d="M21 16l-5.5-5.5L9 17" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;

/* Separadores por etapa (programa actual / clases anteriores) */
const etapaDe = x => (x.etapa === "anterior" ? "anterior" : "actual");
function separador(etapa, n, cls){
  const e = ETAPAS[etapa] || { titulo: etapa, detalle: "" };
  return `<div class="etapa-sep ${cls || ""} etapa-${etapa}" role="presentation">
      <span class="etapa-t">${e.titulo}</span>${e.detalle ? `<span class="etapa-d">${e.detalle}</span>` : ""}<span class="etapa-n">${n}</span>
    </div>`;
}

// Las guías publicadas desde la Planificación General se suman solas al programa actual
(function guiasDelPlan(){
  const P = window.PLAN_ESTUDIANTE; if (!P) return;
  const pers = P.periodos && P.periodos.length ? P.periodos : [{ sesiones: P.sesiones || [] }];
  const MC = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  pers.forEach(p => (p.sesiones || []).forEach(s => {
    if (!s.guia || !s.archivo) return;
    const f = s.fecha ? s.fecha.split("-").map(Number) : null;
    DOCS.push({ etapa: "actual", tipo: "guia", titulo: "Guía · Clase " + String(s.n).padStart(2, "0"),
      descripcion: s.tema || "Guía de trabajo de la clase", meta: f ? f[2] + " " + MC[f[1] - 1] + " " + f[0] : "Fecha por definir",
      url: "GUIAS/ver.html?id=" + encodeURIComponent(s.archivo), fecha: s.fecha || "" });
  }));
})();

function renderDocs(){
  const grid = document.getElementById("docsGrid");
  const card = (doc, i) => `
    <button class="doc-card${doc.tipo === "guia" ? " is-guia" : ""}" data-index="${i}">
      <div class="doc-icon ${doc.tipo === "imagen" ? "is-image" : ""}">
        ${doc.tipo === "imagen" ? docIconImg : docIconPdf}
      </div>
      <h4>${doc.titulo}</h4>
      <p>${doc.descripcion}</p>
      <span class="doc-meta">${doc.meta}</span>
      <span class="doc-link">Ver aquí →</span>
    </button>`;
  let html = "";
  ["actual", "anterior"].forEach(et => {
    const items = DOCS.map((d, i) => [d, i]).filter(([d]) => etapaDe(d) === et);
    html += separador(et, items.length + (items.length === 1 ? " documento" : " documentos"));
    html += items.length ? items.map(([d, i]) => card(d, i)).join("")
      : `<p class="etapa-vacia">${et === "actual" ? "Aquí irá apareciendo el material de las nuevas clases." : "Sin material."}</p>`;
  });
  grid.innerHTML = html;

  grid.querySelectorAll(".doc-card").forEach(btn => {
    btn.addEventListener("click", () => openDoc(Number(btn.dataset.index)));
  });

  setupDocsViewer();
}

// Inserta el visor (oculto) al inicio del panel de Material Escrito. Una vez.
function setupDocsViewer(){
  const panel = document.getElementById("panel-0");
  if (!panel || document.getElementById("docsViewer")) return;

  const viewer = document.createElement("div");
  viewer.className = "docs-viewer";
  viewer.id = "docsViewer";
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="docs-viewer-bar">
      <div class="docs-viewer-titles">
        <p class="docs-viewer-kind" id="docsViewerKind">PDF</p>
        <h4 id="docsViewerTitle">Documento</h4>
      </div>
      <div class="docs-viewer-actions">
        <a class="docs-viewer-btn" id="docsViewerOpen" href="#" target="_blank" rel="noopener">Abrir ↗</a>
        <button class="docs-viewer-close" id="docsViewerClose" aria-label="Cerrar visor">✕</button>
      </div>
    </div>
    <div class="docs-viewer-body" id="docsViewerBody"></div>`;

  panel.insertBefore(viewer, panel.firstChild);
  document.getElementById("docsViewerClose").addEventListener("click", closeDoc);
}

// Muestra el documento seleccionado embebido en el visor.
// Los archivos propios (material/…) se piden con la versión de la última publicación: así,
// si reemplazas un PDF con el mismo nombre, nadie ve la copia vieja guardada en su navegador.
function conVersion(url){
  if (!url || /^(https?:)?\/\//.test(url) || url.startsWith("#")) return url;
  const v = String(((window.PLAN_ESTUDIANTE || {}).generado) || "").replace(/\D/g, "");
  return v ? url + (url.includes("?") ? "&" : "?") + "v=" + v : url;
}

function openDoc(index){
  const doc = DOCS[index];
  if (!doc || !doc.url || doc.url === "#") return;

  const viewer = document.getElementById("docsViewer");
  const body = document.getElementById("docsViewerBody");

  document.getElementById("docsViewerKind").textContent = doc.tipo === "imagen" ? "Imagen" : doc.tipo === "guia" ? "Guía de la clase" : "PDF";
  document.getElementById("docsViewerTitle").textContent = doc.titulo;
  document.getElementById("docsViewerOpen").href = conVersion(doc.url);

  if (doc.tipo === "imagen") {
    body.innerHTML = `<img src="${conVersion(doc.url)}" alt="${doc.titulo}">`;
    viewer.classList.add("is-image");
  } else if (doc.tipo === "guia") {
    body.innerHTML = `<iframe src="${conVersion(doc.url)}" title="${doc.titulo}"></iframe>`;
    viewer.classList.remove("is-image");
  } else {
    // #view=FitH ajusta el PDF al ancho del visor.
    body.innerHTML = `<iframe src="${conVersion(doc.url)}#view=FitH" title="${doc.titulo}"></iframe>`;
    viewer.classList.remove("is-image");
  }

  viewer.hidden = false; // visible ANTES de renderizar (pdf.js necesita medir el ancho)

  document.querySelectorAll(".doc-card").forEach(el => {
    el.classList.toggle("is-current", Number(el.dataset.index) === index);
  });

  viewer.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Cierra el visor y detiene la carga del documento.
function closeDoc(){
  const viewer = document.getElementById("docsViewer");
  document.getElementById("docsViewerBody").innerHTML = "";
  viewer.hidden = true;
  document.querySelectorAll(".doc-card").forEach(el => el.classList.remove("is-current"));
}

/* =========================================================
   Render: Clases Grabadas (estilo Udemy)
   ========================================================= */

/* --- Helpers para embeber videos --- */

// ¿La url apunta a un video reproducible (no es "#" ni está vacía)?
function tieneVideo(url){
  return url && url.trim() !== "" && url.trim() !== "#";
}

// Convierte cualquier link de YouTube (watch / youtu.be / embed) a URL
// embebible, conservando el timestamp &t=123s si viene en el enlace.
function youtubeEmbed(url){
  const id =
    (url.match(/[?&]v=([^&]+)/) || [])[1] ||
    (url.match(/youtu\.be\/([^?&]+)/) || [])[1] ||
    (url.match(/\/embed\/([^?&]+)/) || [])[1] || "";
  const t = (url.match(/[?&]t=(\d+)/) || [])[1];
  return "https://www.youtube.com/embed/" + id + (t ? "?start=" + t : "");
}

// Convierte un link de Dropbox en uno reproducible por <video>.
// Clave: Dropbox ya NO sirve video desde www.dropbox.com (devuelve una
// página de vista previa), así que cambiamos el dominio a
// dl.dropboxusercontent.com y conservamos rlkey + st (obligatorios).
function dropboxToRaw(url){
  let u = url.replace("www.dropbox.com", "dl.dropboxusercontent.com");
  u = u.replace(/([?&])dl=\d/, "$1raw=1");
  if (!/[?&]raw=1/.test(u)) u += (u.includes("?") ? "&" : "?") + "raw=1";
  return u;
}

/* --- YouTube IFrame API (para detectar cuándo termina un video de YouTube) --- */
let ytApiLoading = false;
let ytPlayerInstance = null;

function loadYouTubeApiIfNeeded(){
  if (window.YT && window.YT.Player) return;
  if (ytApiLoading) return;
  ytApiLoading = true;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

// El script de YouTube llama a esta función global apenas termina de cargar.
window.onYouTubeIframeAPIReady = function(){
  ytApiLoading = false;
  // Si ya había un iframe de YouTube esperando, lo conectamos ahora.
  const existing = document.getElementById("ytLessonFrame");
  if (existing) attachYouTubePlayer();
};

function attachYouTubePlayer(){
  if (!window.YT || !window.YT.Player) return;
  ytPlayerInstance = new YT.Player("ytLessonFrame", {
    events: {
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.ENDED) autoAdvance();
      }
    }
  });
}

// Reemplaza el reproductor por un botón que abre el link original.
// Se usa cuando el video no logra cargar (p. ej. Dropbox lo bloqueó por
// límite de ancho de banda, o el enlace ya no es válido).
function showVideoFallback(frame, url){
  frame.innerHTML = `
    <div class="player-fallback">
      <svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <p>El video no se pudo cargar aquí.</p>
      <a class="player-fallback-btn" href="${url}" target="_blank" rel="noopener">▶ Abrir video en Dropbox</a>
    </div>`;
}

// Devuelve el HTML del reproductor según el tipo de link.
function buildPlayer(lesson){
  const url = lesson.url || "";

  if (!tieneVideo(url)) {
    return `<div class="player-placeholder">
      <svg viewBox="0 0 24 24" width="46" height="46"><path d="M8 5v14l11-7L8 5z" fill="currentColor"/></svg>
    </div>`;
  }

  if (/youtube\.com|youtu\.be/.test(url)) {
    const sep = youtubeEmbed(url).includes("?") ? "&" : "?";
    return `<iframe id="ytLessonFrame" src="${youtubeEmbed(url)}${sep}enablejsapi=1" title="${lesson.titulo}"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen></iframe>`;
  }

  if (/dropbox\.com/.test(url)) {
    return `<video controls preload="metadata" src="${dropboxToRaw(url)}">
      <a href="${url}" target="_blank" rel="noopener" style="color:#fff">Abrir video en otra pestaña</a>
    </video>`;
  }

  // Cualquier otro link directo a un .mp4 también funciona como <video>.
  return `<video controls preload="metadata" src="${url}"></video>`;
}

// Monta las flechas ‹ › alrededor de la lista de clases y las conecta
// para desplazar horizontalmente (estilo carrusel). Se ejecuta una sola vez.
function setupLessonsCarousel(){
  const list = document.getElementById("lessonsList");
  if (!list || list.parentElement.classList.contains("lessons-nav")) return;

  const nav = document.createElement("div");
  nav.className = "lessons-nav";

  const prev = document.createElement("button");
  prev.className = "lesson-arrow lesson-arrow-left";
  prev.setAttribute("aria-label", "Clases anteriores");
  prev.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 4L7 12L15 20" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const next = document.createElement("button");
  next.className = "lesson-arrow lesson-arrow-right";
  next.setAttribute("aria-label", "Más clases");
  next.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 4L17 12L9 20" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Envolvemos la lista existente entre las dos flechas.
  list.parentElement.insertBefore(nav, list);
  nav.appendChild(prev);
  nav.appendChild(list);
  nav.appendChild(next);

  const step = () => Math.max(list.clientWidth * 0.8, 250);
  prev.addEventListener("click", () => list.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => list.scrollBy({ left:  step(), behavior: "smooth" }));

  // Atenúa/oculta las flechas según haga falta desplazar o no.
  const updateArrows = () => {
    const overflow = list.scrollWidth > list.clientWidth + 2;
    nav.classList.toggle("no-scroll", !overflow);
    const maxScroll = list.scrollWidth - list.clientWidth - 1;
    prev.classList.toggle("is-disabled", list.scrollLeft <= 0);
    next.classList.toggle("is-disabled", list.scrollLeft >= maxScroll);
  };
  list.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);
  updateArrows();
}

function renderLessons(){
  const list = document.getElementById("lessonsList");
  // primero las del programa actual, después las anteriores (con un separador antes de cada grupo)
  ORDEN_LESSONS = ["actual", "anterior"].flatMap(et => LESSONS.map((l, i) => i).filter(i => etapaDe(LESSONS[i]) === et));
  const item = i => { const l = LESSONS[i]; return `
    <button class="lesson-item" data-index="${i}">
      <div class="lesson-thumb">
        <svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14l11-7L8 5z" fill="currentColor"/></svg>
      </div>
      <div class="lesson-info">
        <h5>${l.titulo}</h5>
        <span>${l.modulo} · ${l.duracion}</span>
      </div>
      <div class="lesson-check"></div>
    </button>`; };
  list.innerHTML = ["actual", "anterior"].map(et => {
    const ids = ORDEN_LESSONS.filter(i => etapaDe(LESSONS[i]) === et);
    return separador(et, ids.length ? ids.length + (ids.length === 1 ? " clase" : " clases") : (et === "actual" ? "pronto" : "—"), "is-lesson-sep") + ids.map(item).join("");
  }).join("");

  list.querySelectorAll(".lesson-item").forEach(btn => {
    btn.addEventListener("click", () => selectLesson(Number(btn.dataset.index)));
  });

  setupLessonsCarousel();

  if (ORDEN_LESSONS.length) selectLesson(ORDEN_LESSONS[0]);
}
let ORDEN_LESSONS = [];   // índices de LESSONS en el orden en que se muestran
const posLesson = i => ORDEN_LESSONS.indexOf(i);

let currentLessonIndex = 0;

function selectLesson(index, autoplay){
  currentLessonIndex = index;
  const lesson = LESSONS[index];
  const frame = document.getElementById("playerFrame");

  ytPlayerInstance = null; // el iframe anterior ya no existe, soltamos la referencia

  // Inyecta el video (YouTube / Dropbox / mp4) o el placeholder en el marco.
  frame.innerHTML = buildPlayer(lesson);

  // Si es un <video> y falla la carga, mostramos el botón hacia el link original.
  const video = frame.querySelector("video");
  if (video && tieneVideo(lesson.url)) {
    video.addEventListener("error", () => showVideoFallback(frame, lesson.url), { once: true });
    // Al terminar el video, pasamos automáticamente a la siguiente clase.
    video.addEventListener("ended", autoAdvance);
    if (autoplay) video.play().catch(() => {}); // el navegador puede bloquear el autoplay; lo ignoramos en silencio
  }

  // Si es un iframe de YouTube, conectamos la API para saber cuándo termina.
  if (frame.querySelector("#ytLessonFrame")) {
    loadYouTubeApiIfNeeded();
    if (window.YT && window.YT.Player) attachYouTubePlayer();
    // si la API aún no cargó, onYouTubeIframeAPIReady la conectará apenas esté lista
  }

  document.getElementById("playerModule").textContent = lesson.modulo;
  document.getElementById("playerTitle").textContent = lesson.titulo;
  document.getElementById("playerDesc").textContent = lesson.descripcion;

  document.querySelectorAll(".lesson-item").forEach(el => {
    el.classList.toggle("is-current", Number(el.dataset.index) === index);
  });

  updateLessonNavButtons();
}

// Pasa a la siguiente clase en el orden en que se muestran (se llama al terminar el video actual).
function autoAdvance(){
  const p = posLesson(currentLessonIndex);
  if (p >= 0 && p < ORDEN_LESSONS.length - 1) {
    selectLesson(ORDEN_LESSONS[p + 1], true);
    document.querySelector('#lessonsList .lesson-item[data-index="' + currentLessonIndex + '"]')
      ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function updateLessonNavButtons(){
  const prevBtn = document.getElementById("prevLessonBtn");
  const nextBtn = document.getElementById("nextLessonBtn");
  if (!prevBtn || !nextBtn) return;
  const p = posLesson(currentLessonIndex);
  prevBtn.disabled = p <= 0;
  nextBtn.disabled = p < 0 || p >= ORDEN_LESSONS.length - 1;
}

document.getElementById("prevLessonBtn")?.addEventListener("click", () => {
  const p = posLesson(currentLessonIndex);
  if (p > 0) selectLesson(ORDEN_LESSONS[p - 1], true);
});
document.getElementById("nextLessonBtn")?.addEventListener("click", () => {
  const p = posLesson(currentLessonIndex);
  if (p >= 0 && p < ORDEN_LESSONS.length - 1) selectLesson(ORDEN_LESSONS[p + 1], true);
});

/* =========================================================
   Render: Material Complementario
   ========================================================= */

// Material del curso de la universidad: grupos plegables con una lista de documentos.
function cursoHTML(){
  if (!CURSO.length) return "";
  const total = CURSO.reduce((n, g) => n + g.docs.length, 0);
  return `<div class="etapa-sep curso-sep" role="presentation">
      <span class="etapa-t">Material de tu curso de Cálculo</span><span class="etapa-d">Documentos de tu curso en la universidad; no son del Prof. Bastiani</span><span class="etapa-n">${total} documentos</span>
    </div>` + CURSO.map(g => `
    <details class="curso-grupo">
      <summary><span>${g.titulo}</span><small>${g.docs.length}</small></summary>
      <ul>${g.docs.map(([t, d, f, n]) => `
        <li><a href="${conVersion("material/CURSO_UNIVERSIDAD/" + f)}" target="_blank" rel="noopener"><b>${t}</b><span>${d}</span><small>${n} págs.</small></a></li>`).join("")}
      </ul>
    </details>`).join("");
}

// Tarjetas con tipo:"video" abren un reproductor grande embebido
// (igual que en Clases Grabadas). El resto sigue abriendo "url" en
// pestaña nueva, tal como funcionaba antes.
function renderExtras(){
  const grid = document.getElementById("extraGrid");
  grid.innerHTML = EXTRAS.map((ex, i) => {
    const esVideo = ex.tipo === "video" && tieneVideo(ex.url);
    const accion = esVideo
      ? `<button class="extra-link extra-link-video" data-index="${i}">▶ Ver video →</button>`
      : `<a class="extra-link" href="${ex.url}" target="_blank" rel="noopener">Abrir recurso →</a>`;

    return `
    <div class="extra-card${esVideo ? " is-playable" : ""}" ${esVideo ? `data-index="${i}"` : ""}>
      <span class="extra-tag">${ex.etiqueta}</span>
      <h4>${ex.titulo}</h4>
      <p>${ex.descripcion}</p>
      ${accion}
    </div>`;
  }).join("") + cursoHTML();

  // La tarjeta completa también es clickeable cuando es un video.
  grid.querySelectorAll(".extra-card.is-playable").forEach(card => {
    card.addEventListener("click", (e) => {
      // Evita doble disparo si el clic vino del botón interno.
      if (e.target.closest(".extra-link-video")) return;
      openExtraVideo(Number(card.dataset.index));
    });
  });
  grid.querySelectorAll(".extra-link-video").forEach(btn => {
    btn.addEventListener("click", () => openExtraVideo(Number(btn.dataset.index)));
  });

  setupExtrasViewer();
}

// Inserta el visor grande (oculto) al inicio del panel de Material
// Complementario. Se ejecuta una sola vez. Usa la MISMA estructura que
// el reproductor de Clases Grabadas (.lessons-player > .player-frame),
// así el video se ve igual de bien: proporción 16:9, fondo oscuro, etc.
function setupExtrasViewer(){
  const panel = document.getElementById("panel-2");
  if (!panel || document.getElementById("extrasViewer")) return;

  const viewer = document.createElement("div");
  viewer.className = "extras-viewer-wrap";
  viewer.id = "extrasViewer";
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="lessons-player">
      <div class="player-frame" id="extrasViewerBody"></div>
      <div class="player-meta">
        <div class="player-meta-top">
          <p class="player-module" id="extrasViewerKind">Video</p>
          <div class="player-nav">
            <a class="player-nav-btn" id="extrasViewerOpen" href="#" target="_blank" rel="noopener">Abrir ↗</a>
            <button class="player-nav-btn" id="extrasViewerClose" aria-label="Cerrar visor">✕ Cerrar</button>
          </div>
        </div>
        <h4 id="extrasViewerTitle">Recurso</h4>
        <p class="player-desc" id="extrasViewerDesc"></p>
      </div>
    </div>`;

  panel.insertBefore(viewer, panel.firstChild);
  document.getElementById("extrasViewerClose").addEventListener("click", closeExtraVideo);
}

// Muestra el video del recurso seleccionado en el visor grande,
// reutilizando el mismo motor de reproducción de Clases Grabadas.
function openExtraVideo(index){
  const extra = EXTRAS[index];
  if (!extra || !tieneVideo(extra.url)) return;

  const viewer = document.getElementById("extrasViewer");
  const body = document.getElementById("extrasViewerBody");

  document.getElementById("extrasViewerKind").textContent = extra.etiqueta || "Video";
  document.getElementById("extrasViewerTitle").textContent = extra.titulo;
  document.getElementById("extrasViewerDesc").textContent = extra.descripcion || "";
  document.getElementById("extrasViewerOpen").href = extra.url;

  // buildPlayer() ya sabe distinguir YouTube / Dropbox / mp4 directo.
  body.innerHTML = buildPlayer({ titulo: extra.titulo, url: extra.url });

  const video = body.querySelector("video");
  if (video) {
    video.addEventListener("error", () => showVideoFallback(body, extra.url), { once: true });
  }
  if (body.querySelector("#ytLessonFrame")) {
    loadYouTubeApiIfNeeded();
  }

  viewer.hidden = false;

  document.querySelectorAll(".extra-card").forEach((el, i) => {
    el.classList.toggle("is-current", i === index);
  });

  viewer.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Cierra el visor de video y detiene la reproducción.
function closeExtraVideo(){
  const viewer = document.getElementById("extrasViewer");
  document.getElementById("extrasViewerBody").innerHTML = "";
  viewer.hidden = true;
  document.querySelectorAll(".extra-card").forEach(el => el.classList.remove("is-current"));
}

renderDocs();
renderLessons();
renderExtras();