/* =====================================================================
   CONFIGURACIÓN DE LAS PRESENTACIONES · Clases particulares
   Aparece en TODAS las clases de este estudiante: barra superior,
   portada y pie. Lo que quede vacío se completa solo desde plan.js.
   ===================================================================== */
window.CONFIG_PRES = {
  area: "",                                             // barra superior, izquierda (vacío = asignatura · estudiante)
  institucionCorta: "Complemento Matemático",           // barra superior, derecha
  autor: "Prof. Bastiani Calabrano",                    // portada y pie (izquierda)
  institucion: [                                        // portada
    "Complemento Matemático · Clases particulares"
  ],
  pie: "",                                              // pie (centro) (vacío = asignatura · estudiante · período)
  logos: ["IMG/logo-complemento-matematico.png"],      // portada (rutas desde PRESENTACIONES/)
  // Tamaño base de cada tipo de diapositiva (data-escala="…" en una diapositiva lo cambia solo ahí)
  escalas: { normal: 1.6, portada: 1.9, indice: 2, final: 2, "final-ampolleta": 1.6 },
  // Índice por defecto de las diapositivas class="slide indice"
  indice: ["Agenda del día", "Objetivo de aprendizaje", "Activación", "Desarrollo", "Cierre"]
};
