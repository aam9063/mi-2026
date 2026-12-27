// Fichas escritas a mano. Las fechas, el lenguaje y los enlaces vienen de github.json (npm run sync).
// Solo aparece en la web lo que esté en esta lista.
export const themes = {
  ia: 'IA y agentes',
  publico: 'Sector público y datos abiertos',
  deporte: 'Deporte',
  empresa: 'Trabajo y empresa',
  dia: 'Día a día',
};

export const projects = [
  { repo: 'Training-Track', name: 'TrainingTrack', theme: 'deporte', text: 'Plataforma para entrenadores de running y atletas: planes, calendario, competiciones y actividad de Strava.' },
  { repo: 'factu-scan', name: 'FactuScan', theme: 'empresa', text: 'Haces una foto a un albarán de mensajería hospitalaria, revisas los campos leídos y a fin de mes descargas el Excel.' },
  { repo: 'CycloAI', name: 'CycloAI', theme: 'deporte', text: 'Planes de ciclismo, gimnasio y nutrición a partir de tus datos. Si un plan no pasa la validación, no se entrega.' },
  { repo: 'Shift-Rescue', more: 'Alguien avisa de que no puede ir a trabajar. El agente busca quién puede cubrir el turno, lo pregunta por WhatsApp y avisa al encargado cuando hace falta una decisión.', name: 'Shift Rescue', theme: 'empresa', text: 'Agente que cubre por WhatsApp las ausencias de última hora en negocios que trabajan por turnos.' },
  { repo: 'challenge-banana-candidate', name: 'Banana Bank', theme: 'ia', text: 'Mi solución a una prueba técnica: revisar y mejorar el asistente de un banco ficticio antes de su lanzamiento.' },
  { repo: 'AI-Coach', name: 'Tri Coach', theme: 'deporte', text: 'Entrenador personal de triatlón en WhatsApp. Un motor en Python hace los cálculos y el agente los explica.' },
  { repo: 'firstshift', name: 'FirstShift', theme: 'empresa', text: 'Caso práctico con un cliente ficticio: agentes que acompañan a un candidato desde el primer mensaje hasta su primer turno.' },
  { repo: 'Agentlog-Review', name: 'Agentlog Review', theme: 'ia', state: 'En marcha', text: 'Evaluador de pruebas técnicas hechas con IA: leerá la sesión completa con el agente y puntuará citando cada turno.' },
  { repo: 'hipoteca-cli', name: 'hipoteca-cli', theme: 'publico', text: 'Índices oficiales del Banco de España, revisiones de cuota, amortización y comparativas desde la terminal.' },
  { repo: 'trafico-cli', name: 'trafico-cli', theme: 'publico', text: 'Incidencias, obras, paneles y radares de la DGT en la terminal, con avisos cuando cambia algo en tu ruta.' },
  { repo: 'Energy-Ops-Hub', name: 'Energy Ops Hub', theme: 'empresa', text: 'Lee facturas de luz en PDF, detecta anomalías con reglas y pasa los datos a HubSpot. Funciona con datos sintéticos.' },
  { repo: 'Radar-de-Pliegos', more: '¿Merece la pena presentarse a esta obra pública? Compara el pliego con el perfil de tu empresa y enseña la página exacta de la que sale cada dato.', name: 'Radar de Pliegos', theme: 'publico', text: 'Lee los pliegos de una obra pública y ayuda a decidir si presentarse, con la página que respalda cada dato.' },
  { repo: 'Consultor-LCSP', name: 'Consultor LCSP', theme: 'publico', text: 'Responde sobre la Ley de Contratos del Sector Público citando el artículo. Si la ley no da base, no contesta.' },
  { repo: 'nan-auto', more: 'Cambias la dirección de la API y listo: decide qué modelo responde a cada petición y cuánto debe razonar. Lo hice en la hackathon «Decide con Clef» de NaN.', name: 'NaN Auto', theme: 'ia', text: 'Un único endpoint que elige, petición a petición, qué modelo responde y cuánto debe razonar.' },
  { repo: 'Lector-de-encuestas', name: 'Ficha Técnica', theme: 'publico', text: 'Lee una noticia sobre una encuesta electoral y señala qué información falta para poder interpretarla.' },
  { repo: 'NaN-Usage', name: 'NaN Usage', theme: 'ia', text: 'Extensión para Chrome y Firefox con el consumo, el ritmo de gasto y los créditos de tu cuenta de NaN.' },
  { repo: 'Pinza', more: 'Tus capturas de pantalla, colgadas de una cuerda en el borde de Windows. Sin cuentas, sin red y sin telemetría. Reinterpreta Tendedero, la app para Mac de Alejandro Buján.', name: 'Pinza', theme: 'dia', text: 'Cuelga tus capturas de pantalla de una cuerda en el borde superior de Windows.' },
  { repo: 'Dorsal', name: 'Dorsal', theme: 'deporte', text: 'Convierte tu exportación de Strava en ocho historias y un dorsal para compartir, sin que el archivo salga del navegador.' },
  { repo: 'iberdrola-cli', name: 'iberdrola-cli', theme: 'dia', state: 'En diseño', text: 'Tu consumo eléctrico desde la terminal. De momento es un documento de diseño, todavía sin código.' },
  { repo: 'abliterated-whatsapp-bot', name: 'colega-bot', theme: 'ia', text: 'Bot para un grupo de amigos en WhatsApp, con un modelo sin censura que se ejecuta en local.' },
  { repo: 'claude-wrapped', name: 'Claude Wrapped', theme: 'ia', text: 'Skill que resume tu año con Claude en historias animadas, con música propia y exportación a vídeo.' },
  { repo: 'Sonda', more: 'Para entrar en un repositorio que no conoces. Dibuja un mapa del código, enlaza cada afirmación con su prueba y la marca como caducada cuando el código cambia.', name: 'Sonda', theme: 'ia', text: 'Te lleva de un repositorio que no conoces a tu primer cambio seguro, con pruebas para cada afirmación.' },
  { repo: 'alicante-cli', more: 'El Ayuntamiento de Alicante desde la terminal y desde cualquier agente. Reúne trámites, oposiciones, normativa, plenos o el estado de las playas, y siempre indica la fuente. Es un proyecto independiente, sin relación oficial con el Ayuntamiento.', name: 'alicante-cli', web: 'https://alicante-cli.vercel.app', theme: 'publico', text: 'Lo que publica el Ayuntamiento de Alicante, desde la terminal o desde cualquier agente. Proyecto no oficial.' },
  { repo: 'factory-kit', name: 'factory-kit', theme: 'ia', text: 'Mi fábrica de software: agentes que planifican, programan, verifican y entregan cambios en cualquier proyecto.' },
];
