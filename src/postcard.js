// Keep each example tied to the named project, including when the skill
// transfers to an industry where Fabián has no direct experience.
const examples = {
  handoffs: [
    ['At Viva, I clarified who owned each handoff for a team of 15. We completed 40% more work, measured by projects delivered and tasks closed.', 'the handoffs at Viva'],
    ['En Viva definí quién se encargaba de cada entrega en un equipo de 15 personas. Completamos un 40% más de trabajo, contando proyectos entregados y tareas cerradas.', 'la coordinación del equipo de Viva']
  ],
  pacing: [
    ['At Money Group, I compared actual spending with campaign budgets across five regulated business lines.', 'campaign budgets at Money Group'],
    ['En Money Group comparé el gasto de las campañas con el presupuesto de cinco líneas de negocio reguladas.', 'los presupuestos de campañas en Money Group']
  ],
  pages: [
    ['At Money Group, I built 20+ landing pages. I used campaign results to revise the copy while meeting brand and compliance requirements.', 'the landing pages at Money Group'],
    ['En Money Group creé más de 20 páginas de destino. Ajusté los textos según los resultados de las campañas y los requisitos de marca y cumplimiento.', 'las páginas de destino en Money Group']
  ],
  reports: [
    ['At Money Group, I linked each figure in an AI report to its source field so teammates could check the numbers before adjusting a campaign.', 'the reporting checks at Money Group'],
    ['En Money Group vinculé cada cifra de un informe de IA con su campo de origen para que el equipo pudiera verificarla antes de ajustar la campaña.', 'la verificación de informes en Money Group']
  ],
  workflows: [
    ['At Money Group, I built 20+ AI skills and workflows with Claude and Python for campaign reporting and quality checks. I trained 15 teammates.', 'the AI workflows at Money Group'],
    ['En Money Group creé más de 20 herramientas y flujos de trabajo con Claude y Python para preparar y revisar informes de campañas. Capacité a 15 compañeros.', 'los flujos de trabajo de IA en Money Group']
  ],
  degree: [
    ['For the edX Degree Hub redesign, I helped prioritize changes with designers and engineers, wrote requirements in Jira and tested the updates before launch.', 'the edX Degree Hub redesign'],
    ['Para rediseñar Degree Hub de edX, definí prioridades con Diseño e Ingeniería, documenté los requisitos en Jira y probé los cambios antes del lanzamiento.', 'el rediseño de Degree Hub de edX']
  ],
  student: [
    ['At Red Ventures, I built Looker and Tableau dashboards to show where prospective students stopped on their way through edX.', 'the edX dashboards'],
    ['En Red Ventures creé paneles en Looker y Tableau para identificar en qué paso los estudiantes se detenían en edX.', 'los paneles de edX']
  ],
  tracking: [
    ['At Red Ventures, I used SQL and Python in Databricks to reconcile GA4 reports with data spanning 40M+ edX sessions.', 'the edX measurement work'],
    ['En Red Ventures usé SQL y Python en Databricks para cotejar los informes de GA4 con datos de más de 40 millones de sesiones de edX.', 'la medición en edX']
  ],
  seo: [
    ['During the edX migration, I helped engineers investigate why search engines couldn’t find certain pages. I also worked with editors on search strategy for degree programs.', 'the edX migration'],
    ['Durante la migración de edX ayudé a investigar por qué los buscadores no encontraban ciertas páginas. También trabajé con el equipo editorial en la estrategia de búsqueda de los programas académicos.', 'la migración de edX']
  ],
  founders: [
    ['At Novu Works, I helped founders decide which features to build first and what infrastructure they would need as their products grew.', 'product planning at Novu Works'],
    ['En Novu Works ayudé a fundadores a decidir qué funciones desarrollar primero y qué infraestructura necesitarían a medida que creciera su producto.', 'la planificación de productos en Novu Works']
  ],
  automation: [
    ['At Novu Works, I walked through everyday tasks with teams to identify what they could automate with software they already had or with AI.', 'the automation work at Novu Works'],
    ['En Novu Works revisé las tareas diarias con distintos equipos para identificar cuáles podían automatizar con las herramientas que ya tenían o con IA.', 'la automatización en Novu Works']
  ],
  leads: [
    ['At Viva, I connected lead capture and follow-up in HubSpot and Salesforce so account teams could see which prospects were waiting for a response.', 'lead follow-up at Viva'],
    ['En Viva conecté el registro y seguimiento de prospectos en HubSpot y Salesforce para que el equipo de cuentas pudiera ver quién esperaba una respuesta.', 'el seguimiento de prospectos en Viva']
  ],
  audience: [
    ['At Viva, I showed a client why narrowing their campaign audience reduced reach and what to measure before changing the targeting again.', 'campaign targeting at Viva'],
    ['En Viva le expliqué a un cliente por qué reducir el público de su campaña limitó el alcance y qué medir antes de volver a ajustar la segmentación.', 'la segmentación de campañas en Viva']
  ],
  web: [
    ['At Viva, I coordinated copy, design and quality checks for 100+ WordPress pages, from the client brief through launch.', 'web delivery at Viva'],
    ['En Viva coordiné los textos, el diseño y la revisión de más de 100 páginas de WordPress, desde la solicitud del cliente hasta la publicación.', 'los proyectos web de Viva']
  ],
  loiza: [
    ['In Loíza, I coordinated inventory records, training materials and feedback for Link Puerto Rico as our partners distributed laptops and mobile hotspots.', 'the broadband project in Loíza'],
    ['En Loíza coordiné el registro de inventario, los materiales de capacitación y los comentarios de participantes para Link Puerto Rico mientras nuestros aliados distribuían computadoras y puntos de acceso móvil.', 'el proyecto de conectividad en Loíza']
  ],
  members: [
    ['At Link Puerto Rico, I used participant feedback to improve how we welcomed new members to a community of 2,000+ developers and innovators.', 'member feedback at Link Puerto Rico'],
    ['En Link Puerto Rico usé los comentarios de participantes para mejorar la bienvenida a una comunidad de más de 2,000 desarrolladores e innovadores.', 'los comentarios de participantes en Link Puerto Rico']
  ]
};

// Rows follow the industry choices. Columns follow the role choices.
const selection = [
  ['handoffs', 'handoffs', 'tracking', 'audience', 'degree', 'workflows'],
  ['pacing', 'pacing', 'reports', 'pages', 'pages', 'workflows'],
  ['student', 'degree', 'student', 'seo', 'degree', 'tracking'],
  ['founders', 'founders', 'tracking', 'seo', 'founders', 'automation'],
  ['audience', 'handoffs', 'audience', 'leads', 'web', 'reports'],
  ['loiza', 'loiza', 'members', 'members', 'members', 'automation']
];

function clampIndex(value, length) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || length <= 0) return 0;
  return Math.max(0, Math.min(length - 1, Math.round(parsed)));
}

export function postcard(role, sector, es, focus) {
  const safeSector = clampIndex(sector, selection.length);
  const safeRole = clampIndex(role, selection[safeSector].length);
  const useEs = Boolean(es);
  const cleanFocus = typeof focus === 'string' ? focus.trim() : '';
  const [story, topic] = examples[selection[safeSector][safeRole]][Number(useEs)];
  function email(subject, message) {
    const title = [subject, cleanFocus].filter(Boolean).join(' · ');
    const body = (useEs ? 'Hola Fabián,' : 'Hi Fabián,') + '\n\n' + message + '\n\n';
    return 'mailto:fabianvvicente1@gmail.com?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
  }
  return {
    story,
    example: useEs
      ? email('Sobre tu proyecto', `Vi tu ejemplo sobre ${topic}. ¿Me podrías contar cómo lo hiciste y qué aprendiste?`)
      : email('About your project', `I saw your example about ${topic}. Could you tell me more about how you approached it and what you learned?`),
    schedule: useEs
      ? email('Coordinemos una llamada', 'Me gustaría hablar contigo sobre una oportunidad en nuestro equipo. ¿Qué disponibilidad tienes esta semana?')
      : email('Scheduling a conversation', 'I’d like to talk with you about an opening on our team. What times work for you this week?')
  };
}
