const questions=[
  'What’s the first problem you’d want me to take off your team’s plate?',
  'If I sat in on your next project handoff, where would I see the team lose time?',
  'Which number would you want me to double-check before your next big decision?',
  'Which campaign looks good in the dashboard but leaves your sales team unconvinced?',
  'At what step do people leave, and what do we still need to learn about why?',
  'Which part of a report would you trust AI to draft, and which number would you always want to verify?'
];
const sectorQuestions=[
  questions[0],
  'Which campaign decision takes the longest to get through review?',
  'Where do prospective students get stuck between exploring a program and applying?',
  'What do new customers try to do first, and where do they need help?',
  'What’s the hardest part of getting a client brief all the way to launch?',
  'Who still has trouble accessing your program, even after signing up?'
];
const stories=[
  'Here’s a question I’d bring to our first conversation.',
  'At Money Group, I worked across five regulated business lines. That taught me to ask where a team needs an extra check.',
  'Working on edX made me curious about what happens between finding a program and deciding to apply.',
  'Advising founders at Novu Works taught me to start with the problem people are trying to solve.',
  'At Viva, I worked with account, creative and web teams. A clear brief could change how all three worked together.',
  'At Link Puerto Rico, we used participant feedback to improve how people joined our programs.'
];
// Indexed by industry, then by hiring focus.
const prompts=[
  [],
  [null,
   'Which approval slows a launch down most, and what could we prepare earlier?',
   'When a campaign report and the application system disagree, which number does the team trust?',
   'Which channel brings in applications that actually meet your criteria?',
   'Where do applicants pause because they’re unsure what information you need?',
   'If AI drafted a performance report today, which figures would a reviewer need to trace back to the source?'],
  [null,
   'When a prospective student asks for information, who owns the next step?',
   'Can your team follow a student from a program search to a completed application?',
   'Which programs attract plenty of interest but few applications?',
   'If we could talk to ten students who started an application but never finished, what would we ask first?',
   'Which questions could we help an admissions team answer faster while keeping a person in charge?'],
  [null,
   'When a customer reports a problem, how many people have to pass it along before it gets fixed?',
   'Which early action tells you a new customer is likely to come back?',
   'Which promise in your ads do customers have the hardest time finding in the product?',
   'What’s the first thing a new user should be able to do without asking for help?',
   'Which recurring task would you automate first if you could see exactly how the system reached its answer?'],
  [null,
   'What detail do you wish every client brief included before the creative team starts?',
   'Which result is hardest to explain when a client asks what their budget bought?',
   'If reach fell but qualified leads rose, which result would matter most to your client?',
   'Where do users hesitate between clicking an ad and taking the next step?',
   'Which line of a client report would you always double-check before sending it?'],
  [null,
   'When several partners run one program, who makes sure each participant hears back?',
   'How do you know whether the people you hoped to reach actually used the service?',
   'Who is missing from the audience you reach today, and where would you look for them?',
   'If someone had only a phone and a weak signal, could they finish signing up?',
   'Which paperwork takes the most time away from the people your team serves?']
];
const esQuestions = [
  '¿Qué problema te gustaría que resolviera primero para tu equipo?',
  'Si estuviera presente cuando un proyecto pasa de un equipo a otro, ¿dónde vería que se pierde tiempo?',
  '¿Qué cifra te gustaría que verificara antes de tomar la próxima decisión importante?',
  '¿Qué campaña se ve bien en los informes, pero no convence al equipo de ventas?',
  '¿En qué paso se van los usuarios y qué nos falta entender sobre sus razones?',
  '¿Qué parte de un informe le confiarías a la IA y qué cifra siempre verificarías?'
];
const esSectors = [
  esQuestions[0],
  '¿Qué decisión de campaña tarda más en aprobarse?',
  '¿Dónde se estancan los futuros estudiantes entre explorar un programa y solicitar admisión?',
  '¿Qué intentan hacer primero los clientes nuevos y dónde necesitan ayuda?',
  '¿Qué es lo más difícil de llevar una idea del cliente hasta el lanzamiento?',
  '¿A quién todavía se le hace difícil acceder al programa aun después de inscribirse?'
];
const esStories = [
  'Esta es una pregunta que llevaría a nuestra primera conversación.',
  'En Money Group trabajé con cinco líneas de negocio reguladas. Aprendí a identificar dónde hacía falta una revisión adicional.',
  'Al trabajar en edX, me interesó entender qué ocurre entre descubrir un programa y solicitar admisión.',
  'Asesorar a fundadores en Novu Works me enseñó a empezar por el problema que quieren resolver.',
  'En Viva trabajé con los equipos de cuentas, diseño y desarrollo web. Unas instrucciones claras podían cambiar el trabajo de los tres.',
  'En Link Puerto Rico usamos los comentarios de los participantes para facilitar la entrada a nuestros programas.'
];
const esPrompts = [
  [],
  [null,
    '¿Qué aprobación retrasa más un lanzamiento y qué podríamos preparar con tiempo?',
    'Cuando el informe de campaña y el sistema de solicitudes no coinciden, ¿en qué cifra confía el equipo?',
    '¿Qué canal atrae solicitudes que cumplen con los criterios del equipo?',
    '¿En qué paso se detienen los solicitantes porque no saben qué información necesitan?',
    'Si la IA preparara un informe hoy, ¿qué cifras tendría que cotejar el equipo con la fuente original?'],
  [null,
    'Cuando alguien pide información sobre un programa, ¿quién se encarga de darle seguimiento?',
    '¿Pueden seguir el recorrido de un estudiante desde que busca un programa hasta que completa su solicitud?',
    '¿Qué programas generan mucho interés pero reciben pocas solicitudes?',
    'Si pudiéramos hablar con diez estudiantes que empezaron una solicitud y no la terminaron, ¿qué les preguntaríamos primero?',
    '¿Qué preguntas podríamos ayudar a contestar más rápido sin quitarle la decisión al personal de admisiones?'],
  [null,
    'Cuando un cliente reporta un problema, ¿por cuántas manos pasa antes de resolverse?',
    '¿Qué hace un cliente nuevo que les indica que probablemente volverá?',
    '¿Qué promesa de los anuncios les cuesta más encontrar a los clientes en el producto?',
    '¿Qué debería poder hacer primero un usuario nuevo sin pedir ayuda?',
    '¿Qué tarea repetitiva automatizarías primero si pudieras ver cómo el sistema llega a cada respuesta?'],
  [null,
    '¿Qué dato quisieras que te diera cada cliente antes de que el equipo creativo comenzara a trabajar?',
    '¿Qué resultado cuesta más explicar cuando un cliente pregunta qué logró con su inversión?',
    'Si baja el alcance pero aumentan los contactos calificados, ¿qué le importaría más a tu cliente?',
    '¿Dónde surgen dudas entre hacer clic en un anuncio y dar el próximo paso?',
    '¿Qué dato siempre verificarías antes de enviar un informe al cliente?'],
  [null,
    'Cuando varias organizaciones coordinan un programa, ¿quién se asegura de que cada participante reciba respuesta?',
    '¿Cómo saben si las personas a quienes querían llegar realmente usaron el servicio?',
    '¿A quién todavía no le llega el mensaje y dónde empezarías a buscar a esas personas?',
    'Con solo un celular y una señal débil, ¿se podría completar la inscripción?',
    '¿Qué trámite le quita más tiempo al equipo para atender a la comunidad?']
];

export function postcard(role, sector, es) {
  const matrix = es ? esPrompts : prompts;
  const byRole = es ? esQuestions : questions;
  const bySector = es ? esSectors : sectorQuestions;
  return {
    story: (es ? esStories : stories)[sector],
    question: matrix[sector][role] || (role ? byRole[role] : bySector[sector])
  };
}
