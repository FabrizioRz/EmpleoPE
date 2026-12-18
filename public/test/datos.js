// Contenido del test: dimensiones, ítems y escala de respuesta.
// Basado en Arnold & Randall, Psicología del Trabajo (5.ª ed.).
/**
 * BASE DE DATOS PSICOMÉTRICA (30 ÍTEMS - 5 DIMENSIONES)
 * Fundamentada en Arnold & Randall (Psicología del Trabajo, 5.ª Ed.):
 * - Big Five (Costa & McCrae; Barrick & Mount)
 * - Inteligencia Emocional (Salovey, Mayer, Goleman, Bar-On)
 * - Trabajo en equipo y orientación al servicio
 * - Innovación y creatividad en el trabajo (West, Amabile)
 * - Autoeficacia (Bandura) y Estilo Atribucional (Silvester)
 */
const DIMENSIONS = [
  {
    id: 'conciencia',
    shortTitle: 'Responsabilidad',
    title: 'Responsabilidad y Escrupulosidad',
    subtitle: 'Conciencia (Modelo de los Cinco Grandes): orden, tenacidad, sentido del deber y autodisciplina.',
    theoryRef: 'En el metaanálisis de Barrick y Mount citado por Arnold y Randall, la Conciencia (Conscientiousness) es el predictor disposicional más consistente del desempeño laboral transversal a múltiples ocupaciones.',
    highDesc: 'Evidencia alta autodisciplina, planificación metódica, orientación al logro y cumplimiento riguroso de compromisos y estándares de calidad.',
    midDesc: 'Muestra un nivel funcional de organización y cumplimiento de deberes, aunque bajo alta carga de trabajo puede requerir estructuras externas de seguimiento.',
    lowDesc: 'Tiende a operar con flexibilidad espontánea por encima de la planificación sistemática, pudiendo experimentar dispersión ante tareas rutinarias o plazos estrictos.',
    behavioralIndicators: [
      'Establece cronogramas verificables y anticipa cuellos de botella antes de las fechas límite.',
      'Mantiene precisión documental y verifica la calidad de sus entregables sin supervisión estrecha.',
      'Asume responsabilidad directa por errores operativos y documenta acciones correctivas.'
    ],
    improvementTips: [
      'Aplique la técnica de bloques de tiempo (Time-Blocking) y listas de verificación (checklists) antes de cerrar cualquier entregable crítico.',
      'Divida proyectos complejos en hitos semanales medibles con fechas límite internas 24 horas antes de la entrega oficial.',
      'Realice una auditoría breve de 10 minutos al final de cada jornada para ordenar pendientes y priorizar las 3 tareas de mayor impacto del día siguiente.'
    ],
    interviewQuestion: '«Cuénteme sobre un proyecto complejo con múltiples plazos simultáneos en el que tuvo que organizar su propio método de trabajo. ¿Cómo estructuró las prioridades y qué resultados obtuvo?»'
  },
  {
    id: 'estabilidad',
    shortTitle: 'Estabilidad Emocional',
    title: 'Estabilidad Emocional y Manejo del Estrés',
    subtitle: 'Neuroticismo invertido e Inteligencia Emocional (Salovey, Mayer, Goleman y Bar-On): regulación emocional y tolerancia a la presión.',
    theoryRef: 'Integra el polo positivo de Estabilidad Emocional del Big Five con los modelos de Inteligencia Emocional de capacidad (Mayer-Salovey) y mixtos (Goleman y Bar-On) sobre autorregulación ante estresores laborales.',
    highDesc: 'Conserva la serenidad cognitiva bajo presión, regula eficazmente impulsos ante críticas o crisis y recupera rápidamente el equilibrio tras contratiempos.',
    midDesc: 'Gestiona adecuadamente las demandas cotidianas, si bien episodios prolongados de ambigüedad o conflicto interpersonal pueden generar desgaste emocional.',
    lowDesc: 'Presenta mayor reactividad emocional frente a la incertidumbre, la crítica o la sobrecarga, beneficiándose de estrategias estructuradas de afrontamiento.',
    behavioralIndicators: [
      'Mantiene un tono comunicativo pausado y objetivo durante incidentes críticos o reclamos.',
      'Separa la retroalimentación técnica sobre su trabajo de su valía personal.',
      'Toma decisiones ponderadas sin precipitación cuando dispone de información incompleta.'
    ],
    improvementTips: [
      'Practique la reevaluación cognitiva (Gross / Mayer-Salovey): ante una crítica o imprevisto, identifique el hecho objetivo separado de la interpretación emocional antes de responder.',
      'Incorpore pausas estratégicas de respiración diafragmática (60 segundos) antes de reuniones tensas o entregas bajo presión.',
      'Lleve un registro breve de detonantes de estrés laboral para anticipar respuestas planificadas frente a sobrecargas de trabajo.'
    ],
    interviewQuestion: '«Describa una situación laboral de alta presión o crisis inesperada en la que otras personas perdieron la calma. ¿Cómo gestionó sus propias emociones y qué hizo para estabilizar la situación?»'
  },
  {
    id: 'interpersonal',
    shortTitle: 'Habilidades Sociales',
    title: 'Habilidades Interpersonales y Trabajo en Equipo',
    subtitle: 'Amabilidad, Extroversión e Inteligencia Interpersonal: cooperación, empatía, escucha activa y orientación al servicio.',
    theoryRef: 'Combina los factores de Amabilidad y Extroversión con las competencias de empatía, cohesión grupal (Belbin / West) y orientación al cliente descritas en el texto.',
    highDesc: 'Facilita la cohesión del equipo, practica la escucha activa, demuestra empatía genuina hacia colegas y usuarios, y resuelve desacuerdos de manera constructiva.',
    midDesc: 'Colabora eficazmente en entornos estructurados, equilibrando el trabajo independiente con la interacción grupal según las exigencias del rol.',
    lowDesc: 'Prefiere el trabajo autónomo e individual; puede mostrarse reservado o excesivamente directo al abordar discrepancias interpersonales o demandas de servicio.',
    behavioralIndicators: [
      'Integra perspectivas diversas en reuniones de equipo antes de cerrar acuerdos.',
      'Identifica necesidades implícitas de clientes internos o externos y da seguimiento hasta su resolución.',
      'Media en desacuerdos buscando intereses comunes en lugar de imponer su postura.'
    ],
    improvementTips: [
      'Aplique la regla de escucha activa: parafrasee el punto clave de su interlocutor antes de exponer su argumento o solución.',
      'Solicite retroalimentación periódica de 360° a compañeros cercanos sobre su estilo de comunicación y apertura al diálogo.',
      'En reuniones de coordinación, dedique los primeros minutos a alinear objetivos comunes antes de debatir diferencias operativas.'
    ],
    interviewQuestion: '«Relate una ocasión en la que debió colaborar con un compañero o cliente difícil para alcanzar un objetivo común. ¿Cómo abordó las diferencias y cuál fue el desenlace?»'
  },
  {
    id: 'apertura',
    shortTitle: 'Apertura e Innovación',
    title: 'Apertura a la Experiencia e Innovación',
    subtitle: 'Apertura, Pensamiento Divergente e Iniciativa: creatividad, adaptación al cambio y generación de ideas.',
    theoryRef: 'Basado en la dimensión Apertura a la Experiencia del Big Five y los modelos de creatividad e innovación organizacional (Amabile; West) analizados por Arnold y Randall.',
    highDesc: 'Demuestra curiosidad intelectual, cuestiona procedimientos obsoletos, propone mejoras originales y se adapta con agilidad a transformaciones tecnológicas u organizacionales.',
    midDesc: 'Acepta cambios justificados y aporta mejoras incrementales dentro de marcos conocidos, combinando prudencia operativa con apertura conceptual.',
    lowDesc: 'Valora los métodos probados, la estabilidad procedimental y las rutinas predecibles, pudiendo mostrar cautela frente a cambios disruptivos o ambiguos.',
    behavioralIndicators: [
      'Propone mejoras concretas en procesos existentes sin que se le solicite explícitamente.',
      'Incorpora nuevas herramientas o metodologías con rapidez durante transiciones organizacionales.',
      'Explora enfoques alternativos cuando las soluciones convencionales resultan insuficientes.'
    ],
    improvementTips: [
      'Reserve 1 hora semanal para explorar nuevas herramientas digitales, tendencias o mejores prácticas aplicadas en su sector.',
      'Ante un problema recurrente, oblíguese a redactar al menos 3 soluciones alternativas distintas al método habitual antes de elegir una.',
      'Participe en proyectos piloto o mesas interdisciplinarias para ejercitar la flexibilidad cognitiva fuera de su zona de confort.'
    ],
    interviewQuestion: '«Hábleme de alguna mejora, idea o cambio de proceso que usted haya propuesto e implementado en su trabajo o estudios. ¿Qué resistencia encontró y cómo la superó?»'
  },
  {
    id: 'autoeficacia',
    shortTitle: 'Autoeficacia',
    title: 'Autoeficacia y Estilo de Atribución',
    subtitle: 'Enfoque sociocognitivo de Bandura y Silvester: locus de control interno, perseverancia e iniciativa personal.',
    theoryRef: 'Fundamentado en la teoría de la autoeficacia percibida de Albert Bandura y los estudios de Jo Silvester sobre estilo atribucional en selección y desempeño laboral.',
    highDesc: 'Posee sólidas creencias en su capacidad para ejecutar acciones eficaces, atribuye los resultados a su propio esfuerzo y estrategia, y persiste con iniciativa ante obstáculos.',
    midDesc: 'Confía en sus competencias en dominios familiares, aunque ante retos inéditos puede requerir validación externa o referentes claros para desplegar plena iniciativa.',
    lowDesc: 'Tiende a atribuir dificultades a factores externos incontrolables, lo que puede reducir su persistencia o iniciativa proactiva frente a barreras complejas.',
    behavioralIndicators: [
      'Analiza sus propios márgenes de acción tras un revés en lugar de centrarse en excusas externas.',
      'Emprende acciones preventivas ante problemas emergentes sin esperar instrucciones detalladas.',
      'Mantiene el esfuerzo sostenido en metas exigentes de mediano y largo plazo.'
    ],
    improvementTips: [
      'Cultive un estilo atribucional interno y controlable (Silvester): tras cada resultado, pregúntese «¿qué variable bajo mi control puedo ajustar la próxima vez?».',
      'Fortalezca su autoeficacia mediante experiencias de dominio gradual (Bandura): fije metas desafiantes pero alcanzables y documente sus logros semanales.',
      'Anticipe riesgos potenciales en sus tareas y presente propuestas de solución junto con los problemas detectados.'
    ],
    interviewQuestion: '«Recuerde un objetivo profesional o académico que inicialmente parecía fuera de su alcance o en el que sufrió un revés importante. ¿A qué atribuyó lo ocurrido y qué acciones concretas tomó después?»'
  }
];

/**
 * 30 ÍTEMS (6 por dimensión)
 * reverse: true indica ítems formulados de manera inversa para controlar el sesgo de aquiescencia.
 */
const QUESTIONS = [
  // DIMENSIÓN 1: Responsabilidad y Escrupulosidad (1 - 6)
  { id: 1, dimIndex: 0, reverse: false, text: 'Planifico mis tareas con antelación y establezco prioridades claras para cumplir los plazos acordados.' },
  { id: 2, dimIndex: 0, reverse: true,  text: 'Con frecuencia dejo para último momento las actividades que requieren mayor concentración o detalle.' },
  { id: 3, dimIndex: 0, reverse: false, text: 'Reviso minuciosamente mi trabajo antes de entregarlo para asegurarme de que no contenga errores.' },
  { id: 4, dimIndex: 0, reverse: true,  text: 'Me cuesta mantener el orden y la constancia cuando debo realizar tareas administrativas o rutinarias.' },
  { id: 5, dimIndex: 0, reverse: false, text: 'Cumplo rigurosamente mis compromisos laborales, incluso cuando surgen imprevistos que exigen esfuerzo adicional.' },
  { id: 6, dimIndex: 0, reverse: false, text: 'Me esfuerzo por alcanzar estándares de excelencia elevados en cada responsabilidad que asumo.' },

  // DIMENSIÓN 2: Estabilidad Emocional y Manejo del Estrés (7 - 12)
  { id: 7,  dimIndex: 1, reverse: false, text: 'Mantengo la calma y la claridad mental cuando debo tomar decisiones bajo fuerte presión de tiempo.' },
  { id: 8,  dimIndex: 1, reverse: true,  text: 'Suelo sentirme abrumado o excesivamente tenso cuando se acumulan múltiples demandas urgentes.' },
  { id: 9,  dimIndex: 1, reverse: false, text: 'Cuando recibo críticas sobre mi desempeño, logro analizarlas objetivamente sin reaccionar a la defensiva.' },
  { id: 10, dimIndex: 1, reverse: true,  text: 'Los contratiempos inesperados en el trabajo suelen afectar mi estado de ánimo durante el resto del día.' },
  { id: 11, dimIndex: 1, reverse: false, text: 'Identifico con facilidad mis propias emociones en situaciones tensas y regulo mis impulsos antes de actuar.' },
  { id: 12, dimIndex: 1, reverse: false, text: 'Me recupero con rapidez después de enfrentar una situación laboral frustrante o exigente.' },

  // DIMENSIÓN 3: Habilidades Interpersonales y Trabajo en Equipo (13 - 18)
  { id: 13, dimIndex: 2, reverse: false, text: 'Escucho activamente las opiniones de mis compañeros antes de proponer mi propio punto de vista.' },
  { id: 14, dimIndex: 2, reverse: true,  text: 'Prefiero trabajar de forma aislada porque coordinar criterios con otras personas suele retrasar mis resultados.' },
  { id: 15, dimIndex: 2, reverse: false, text: 'Me resulta natural percibir las preocupaciones o necesidades de clientes y colegas para ofrecerles apoyo oportuno.' },
  { id: 16, dimIndex: 2, reverse: false, text: 'Cuando surge un conflicto en el equipo, busco acuerdos conciliadores que preserven la relación y los objetivos.' },
  { id: 17, dimIndex: 2, reverse: true,  text: 'Me resulta difícil mantener la paciencia cuando debo atender solicitudes reiteradas de usuarios o clientes.' },
  { id: 18, dimIndex: 2, reverse: false, text: 'Comparto conocimientos y recursos con mi equipo para potenciar el rendimiento colectivo por encima del individual.' },

  // DIMENSIÓN 4: Apertura a la Experiencia e Innovación (19 - 24)
  { id: 19, dimIndex: 3, reverse: false, text: 'Disfruto explorando nuevas metodologías o herramientas tecnológicas que puedan optimizar mi trabajo.' },
  { id: 20, dimIndex: 3, reverse: true,  text: 'Prefiero seguir procedimientos tradicionales y conocidos antes que experimentar con formas distintas de hacer las cosas.' },
  { id: 21, dimIndex: 3, reverse: false, text: 'Ante un problema complejo, suelo generar varias alternativas creativas y poco convencionales.' },
  { id: 22, dimIndex: 3, reverse: false, text: 'Me adapto con rapidez y curiosidad cuando la organización implementa cambios estructurales o estratégicos.' },
  { id: 23, dimIndex: 3, reverse: true,  text: 'Los entornos laborales cambiantes o con reglas poco definidas me generan incomodidad y resistencia.' },
  { id: 24, dimIndex: 3, reverse: false, text: 'Cuestiono de forma constructiva las rutinas establecidas cuando detecto oportunidades de innovación.' },

  // DIMENSIÓN 5: Autoeficacia y Estilo de Atribución (25 - 30)
  { id: 25, dimIndex: 4, reverse: false, text: 'Confío en mi capacidad para resolver con éxito tareas profesionales complejas, incluso si nunca las he realizado antes.' },
  { id: 26, dimIndex: 4, reverse: true,  text: 'Cuando un proyecto no sale según lo esperado, considero que se debe principalmente a factores externos fuera de mi control.' },
  { id: 27, dimIndex: 4, reverse: false, text: 'Tomo la iniciativa para anticipar problemas y actuar sin esperar a que alguien me indique qué hacer.' },
  { id: 28, dimIndex: 4, reverse: false, text: 'Cuando enfrento un obstáculo difícil, redoblo mi esfuerzo y busco nuevas estrategias en lugar de desistir.' },
  { id: 29, dimIndex: 4, reverse: true,  text: 'Dudo de mis habilidades cuando debo asumir responsabilidades nuevas con alto nivel de exigencia.' },
  { id: 30, dimIndex: 4, reverse: false, text: 'Considero que mis logros profesionales dependen directamente de mi preparación, perseverancia y decisiones.' }
];

const LIKERT_OPTIONS = [
  { value: 1, short: '1', label: 'Totalmente en desacuerdo' },
  { value: 2, short: '2', label: 'En desacuerdo' },
  { value: 3, short: '3', label: 'Neutral' },
  { value: 4, short: '4', label: 'De acuerdo' },
  { value: 5, short: '5', label: 'Totalmente de acuerdo' }
];
