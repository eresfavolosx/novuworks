// ─────────────────────────────────────────────────────────────
//  Novu Works — Full Bilingual Internationalization (EN / ES)
//  Default Experience: English ('en')
//  Authentic Creative Technologist Spanish: 'es' (San Juan, Puerto Rico)
// ─────────────────────────────────────────────────────────────

import { PROFILE } from './data.js';

export const SUPPORTED_LANGS = ['en', 'es'];
export const DEFAULT_LANG = 'en';
export const I18N_HTML_ALLOWED_ELEMENTS = ['br', 'code', 'em', 'kbd', 'span', 'strong'];
export const I18N_HTML_ALLOWED_ATTRS = ['class'];

const ALLOWED_ELEMENT_SET = new Set(I18N_HTML_ALLOWED_ELEMENTS);
const ALLOWED_ATTR_SET = new Set(I18N_HTML_ALLOWED_ATTRS);
const UNSAFE_MERGE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function cloneValue(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch (_) {
      // Fall back to recursive data clone if host structuredClone rejects a value
    }
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneValue(item));
  }
  if (isPlainObject(value)) {
    const copy = {};
    for (const key of Object.keys(value)) {
      copy[key] = cloneValue(value[key]);
    }
    return copy;
  }
  return value;
}

// Capture Pristine English Snapshot at module evaluation time
let PROFILE_EN = null;

function ensureSnapshots() {
  if (!PROFILE_EN) {
    PROFILE_EN = cloneValue(PROFILE);
  }
}

// ─────────────────────────────────────────────────────────────
// Spanish Profile Translations (Creative Technologist & Frontier Maker)
// ─────────────────────────────────────────────────────────────
export const PROFILE_ES = {
  role: 'Tecnólogo Creativo y Líder de Sistemas de IA de Frontera',
  level: 'Creador y Líder ICS4',
  tenure: '8+ Años (Modelos de Frontera, Experiencias Interactivas y Diseño Centrado en el Ser Humano)',
  location: 'Trujillo Alto, PR (Remoto en EE.UU. / Global)',
  workAuthorization: 'Ciudadano de EE.UU. (Nacido en Puerto Rico · No Requiere Patrocinio de Visa)',
  summary:
    'Tecnólogo creativo híbrido, diseñador narrativo y creador práctico de sistemas con más de 8 años de experiencia transformando preguntas humanas abiertas en prototipos generativos funcionales, experiencias interactivas y herramientas expresivas impulsadas por modelos de frontera. Combina un promedio de 4.0 GPA en Ingeniería de Computadoras y una beca Stanford University Innovation Fellowship con dominio profundo en orquestación multi-modelo, tool-calling, física WebGL en tiempo real y síntesis conductual a gran escala.',
  status: 'Disponible para Roles de Tecnólogo Creativo, Experimentos de Frontera, Prototipado Interactivo con IA y Sistemas Centrados en el Usuario.',

  headlineStats: [
    { label: 'Prototipos Generativos', value: '20+', sub: 'Money Group (Tiempo Completo) · Orquestación de Modelos de Frontera' },
    { label: 'Conciliación de informes', value: 'GA4', sub: 'Red Ventures (edX)' },
    { label: 'Sistemas Interactivos', value: '110+', sub: 'Link Puerto Rico y Viva Studio · Comunidad y Tecnología Creativa' },
    { label: 'Continuidad de Colaboración', value: '+83%', sub: 'Síntesis predictiva de señales humanas en más de 150 equipos' },
    { label: 'Sesiones incluidas', value: '40M+', sub: 'SQL y Python en Databricks' },
  ],

  roleVariants: {
    master: {
      id: 'master',
      label: '✨ Tecnólogo Creativo (Maestro)',
      shortTitle: 'Tecnólogo Creativo y Prototipador de Frontera',
      headline: 'Tecnólogo Creativo, Diseñador Narrativo y Creador de Sistemas de Frontera',
      summary:
        'Tecnólogo Creativo multidisciplinario y Arquitecto de Sistemas con más de 8 años de experiencia uniendo diseño centrado en las personas, orquestación de modelos de frontera, experimentos interactivos en WebGL/WebRTC e ingeniería en la nube. Apasionado por construir prototipos expresivos, objetos físico-digitales e historias que invitan a las personas a participar, reflexionar e imaginar.',
      skills: [
        {
          title: 'Modelos de Frontera y Orquestación Agéntica',
          items: 'Modelos de Frontera (OpenAI GPT-4o / o3 / Codex, Anthropic Claude, Gemini) | Tool-Calling y Síntesis de Funciones | Orquestación Multi-Agente | Rúbricas JSON Estructuradas',
        },
        {
          title: 'Experiencias Interactivas y Cómputo Creativo',
          items: 'Shaders Three.js y WebGL | Física Procedural de Partículas | Visión Computarizada WebRTC en Tiempo Real | Puentes de Hardware Web NFC | Síntesis de Voz y Audio Web | Diseño Accesible WCAG AAA',
        },
        {
          title: 'Prototipado Full-Stack y Síntesis de Datos',
          items: 'Python y FastAPI | JavaScript y TypeScript (React, Next.js, Node.js, Vite) | Síntesis Conductual en Databricks y SQL | Cloud Run, Docker y Firebase | APIs REST',
        },
        {
          title: 'Narrativa, Comunidad y Design Thinking',
          items: 'Stanford University Innovation Fellow (d.school) | Diseño Narrativo Interactivo | Liderazgo de Hackathons Cívicos | Narrativa Bilingüe (Inglés / Español)',
        },
      ],
      experiences: [
        {
          company: 'Money Group',
          employmentType: 'Tiempo Completo',
          role: 'Tecnólogo Creativo y Prototipador de IA de Frontera — Tiempo Completo',
          period: 'Marzo 2026 – Octubre 2026',
          bullets: [
            'Prototipos Generativos y Orquestación de Modelos de Frontera: Concibió y desarrolló **más de 20 habilidades de IA interactivas y flujos autónomos** utilizando **modelos de frontera, tool-calling y síntesis estructurada**, transformando días de análisis manual en **exploración creativa en menos de 4 horas** para una organización de más de 100 personas.',
            'Constructor de Experiencias Interactivas y Síntesis de APIs: Colaboró con Ingeniería de Software en **más de 30 sprints de prototipado rápido** para construir un **generador de experiencias web asistido por IA**, conectando **APIs REST y tool-calling en vivo** en 5 dominios.',
            'Evaluación Centrada en las Personas: Diseñó **rúbricas deterministas con supervisión humana** para lograr un **100% de fidelidad** y lideró **talleres prácticos de IA creativa** para un **equipo multidisciplinario de 15 personas**.',
          ],
        },
        {
          company: 'Red Ventures',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Descubrimiento Interactivo y Síntesis Conductual (edX) — Tiempo Completo',
          period: 'Agosto 2024 – Enero 2026',
          bullets: [
            'Plataforma edX: Colaboré con los equipos de Producto e Ingeniería en el desarrollo de experiencias de búsqueda de cursos.',
            'Conciliación de informes: Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
            'Observabilidad Interactiva y Claridad Visual: Creó **lienzos visuales de telemetría** en Looker y Tableau que brindaron claridad inmediata a educadores, escritores e ingenieros.',
          ],
        },
        {
          company: 'Viva Advertising',
          employmentType: 'Mi Empresa / Fundador',
          url: 'https://viva-advertising.com/',
          urlDisplay: 'viva-advertising.com',
          role: 'Fundador y Director Creativo (Estudio de Narrativa Interactiva e IA) — Mi Empresa / Fundador',
          period: 'Enero 2018 – Presente',
          bullets: [
            'Narrativa Interactiva a Gran Escala: Fundó un estudio creativo dedicado a diseñar **experiencias digitales expresivas, historias visuales y campañas interactivas** que alcanzaron **más de 1,000 millones de vistas humanas** en **más de 150 organizaciones aliadas**.',
            'Flujos Creativos Generativos: Integró **OpenAI Codex, modelos de lenguaje de frontera y tool-calling** en el oficio diario del estudio, permitiendo a un **equipo de 15 diseñadores, escritores y programadores** prototipar conceptos interactivos un **40% más rápido**.',
            'Síntesis de Señales con Empatía: Construyó un **sintetizador predictivo de salud colaborativa** en Python y Power BI que detectó momentos tempranos de fricción, cultivando un **95% de relaciones creativas duraderas (+83% en continuidad)**.',
          ],
        },
        {
          company: 'Link Puerto Rico',
          employmentType: 'Mi Empresa / Co-Fundador',
          url: 'https://linkpuertorico.org/',
          urlDisplay: 'linkpuertorico.org',
          role: 'Co-Fundador y Líder de Tecnología Creativa (Prototipos Cívicos y Ecosistema Maker) — Mi Empresa / Co-Fundador',
          period: 'Noviembre 2017 – Presente',
          bullets: [
            'Prototipos Cívicos y Orquestación en la Nube: Dirigió a un **equipo de más de 10 creadores** para diseñar y lanzar **más de 100 plataformas interactivas, servicios en Docker y herramientas web accesibles** para **más de 80 organizaciones comunitarias**, impulsando **más de 50,000 interacciones ciudadanas**.',
            'Bibliotecas Digitales Puente a Puente (Municipio de Loíza): Lideró una intervención rápida de conectividad y hardware durante los cierres escolares globales—adquiriendo **más de 100 computadoras y 50 tabletas en menos de 30 días**, instalando **internet satelital** y transformando **3 centros comunitarios en bibliotecas digitales para más de 1,000 residentes**.',
            'Comunidad Maker de Base: Fundó un **colectivo de más de 2,000 desarrolladores y creadores**, organizando **más de 50 talleres abiertos para 5,000+ participantes** y **4 hackathons cívicos (más de 6,000 horas de creación colaborativa)**.',
          ],
        },
      ],
      resumeProjects: [
        {
          name: 'JobHelper (Prototipo de Síntesis Profesional con Modelos de Frontera)',
          description: '**El Concepto:** Buscar empleo suele sentirse como gritar en un vacío algorítmico; JobHelper reimagina el descubrimiento profesional como una conversación transparente y alentadora con un mentor de IA honesto. **La Tecnología:** Construido con **Python, Next.js 16, Docker y orquestación LLM multi-modelo (OpenAI, Claude y Gemini)** mediante **tool-calling determinista**, una **rúbrica JSON de 100 puntos** y una Extensión de Chrome Manifest V3. **El Impacto:** Reemplaza la ansiedad laboral con claridad constructiva instantánea en menos de dos segundos.',
        },
        {
          name: 'FavoBot (Compañero Conversacional Multi-Agente de Bolsillo)',
          description: '**El Concepto:** ¿Y si la orquestación de sistemas y la lluvia de ideas creativa se sintieran tan naturales como enviarle un mensaje a un amigo ingenioso? **La Tecnología:** Agente autónomo en Telegram creado en **Python** con **tool-calling de modelos de frontera, webhooks asíncronos y síntesis de eventos en tiempo real**. **El Impacto:** Convierte el monitoreo técnico pesado en una experiencia conversacional fluida desde cualquier lugar.',
        },
      ],
      proofPoints: [
        { metric: '20+', title: 'Prototipos Generativos Lanzados', sub: 'Money Group (Orquestación de Modelos de Frontera)', desc: 'Concibió y desplegó más de 20 habilidades de IA interactivas y agentes con tool-calling que redujeron días de síntesis a menos de 4 horas.' },
        { metric: 'GA4', title: 'Conciliación de informes', sub: 'Red Ventures (edX)', desc: 'Comparé los informes de GA4 con los datos de sesiones en Databricks.' },
        { metric: '110+', title: 'Sistemas Interactivos Creados', sub: 'Link Puerto Rico y Ecosistema Cívico', desc: 'Lideró equipos multidisciplinarios para lanzar más de 110 plataformas web, puentes físico-digitales NFC y herramientas accesibles para 4,000+ vidas.' },
        { metric: '40M+', title: 'Sesiones incluidas', sub: 'Red Ventures (edX)', desc: 'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.' },
      ]
    },

    ai_engineering: {
      id: 'ai_engineering',
      label: '🤖 Modelos de Frontera y Orquestación',
      shortTitle: 'Prototipador de IA de Frontera e Ingeniero de Orquestación',
      headline: 'Prototipador de IA de Frontera, Orquestación Multi-Agente e Ingeniero de Sistemas Interactivos',
      summary:
        'Prototipador práctico de IA e Ingeniero de Sistemas Creativos con más de 8 años de experiencia convirtiendo modelos de frontera en experiencias interactivas confiables, expresivas y centradas en las personas.',
      skills: [
        {
          title: 'Modelos de Frontera y Tool-Calling',
          items: 'OpenAI API y Codex | Anthropic Claude | Google Gemini | Orquestación Multi-Agente | Tool-Calling Determinista | Síntesis JSON Estructurada',
        },
        {
          title: 'Prototipado Interactivo y Lienzo Creativo',
          items: 'Next.js y React | Shaders Three.js y WebGL | Visión Computarizada WebRTC | Síntesis de Voz y Audio Web | UI Liquid Glass',
        },
        {
          title: 'Síntesis de Datos y Telemetría',
          items: 'Python y PySpark | SQL y Databricks | Síntesis de Flujos en Tiempo Real | Reconocimiento de Patrones Conductuales | Looker y Tableau',
        },
        {
          title: 'Arquitectura de Sistemas y Código Abierto',
          items: 'FastAPI y Node.js | Docker y Cloud Run | Firebase y Firestore | Suites de QA Automatizadas | GitHub Actions CI/CD',
        },
      ],
      experiences: [
        {
          company: 'Money Group',
          employmentType: 'Tiempo Completo',
          role: 'Prototipador de IA de Frontera y Líder de Orquestación — Tiempo Completo',
          period: 'Marzo 2026 – Octubre 2026',
          bullets: [
            'Orquestación Multi-Agente: Desarrolló más de 20 habilidades de IA autónomas y prototipos generativos usando APIs de modelos de frontera y tool-calling, reduciendo ciclos de síntesis a menos de 4 horas.',
            'Herramientas de Experiencias Interactivas: Co-arquitectó un generador web interactivo impulsado por IA utilizado en 5 dominios de consumo.',
            'Guardrails con Supervisión Humana: Diseñó rúbricas deterministas de evaluación en más de 20 experiencias interactivas en vivo.',
          ],
        },
        {
          company: 'Red Ventures',
          employmentType: 'Tiempo Completo',
          role: 'Ingeniero de Descubrimiento Generativo y Síntesis Conductual (edX) — Tiempo Completo',
          period: 'Agosto 2024 – Enero 2026',
          bullets: [
            'Personalización Generativa de UI: Desplegó síntesis con IA de frontera en más de 1,250 portales educativos en edX.',
            'Conciliación de informes: Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
          ],
        },
        {
          company: 'Viva Advertising',
          employmentType: 'Mi Empresa / Fundador',
          url: 'https://viva-advertising.com/',
          urlDisplay: 'viva-advertising.com',
          role: 'Fundador y Director de Tecnología Creativa — Mi Empresa / Fundador',
          period: 'Enero 2018 – Presente',
          bullets: [
            'Flujos de Narrativa Generativa: Integró OpenAI Codex y modelos de frontera en la producción creativa de un estudio de 15 personas a través de más de 150 colaboraciones.',
            'Modelado Predictivo de Empatía: Desarrolló modelos de síntesis de señales en Python y Power BI que fortalecieron la continuidad de relaciones en un 83%.',
          ],
        },
        {
          company: 'Link Puerto Rico',
          employmentType: 'Mi Empresa / Co-Fundador',
          url: 'https://linkpuertorico.org/',
          urlDisplay: 'linkpuertorico.org',
          role: 'Co-Fundador y Director Técnico — Mi Empresa / Co-Fundador',
          period: 'Noviembre 2017 – Presente',
          bullets: [
            'Prototipado Cívico y Código Abierto: Dirigió un equipo de más de 10 ingenieros para lanzar más de 100 aplicaciones web y experiencias físico-digitales NFC.',
            'Comunidad de Creadores: Fundó una comunidad de más de 2,000 desarrolladores e impartió más de 50 talleres prácticos para 5,000+ participantes.',
          ],
        },
      ],
      proofPoints: [
        { metric: '20+', title: 'Habilidades de IA de Frontera', sub: 'Money Group (Orquestación Multi-Agente)', desc: 'Desarrolló más de 20 habilidades autónomas y flujos con tool-calling que comprimieron días de síntesis a menos de 4 horas.' },
        { metric: '<4 Horas', title: 'Ritmo de Concepto a Prototipo', sub: 'Prototipado Generativo Rápido', desc: 'Aceleró la ideación creativa y el despliegue de prototipos en 3x usando cadenas de modelos de frontera y esquemas JSON.' },
        { metric: '40M+', title: 'Sesiones incluidas', sub: 'Red Ventures (edX)', desc: 'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.' },
        { metric: '50+', title: 'Talleres Maker Impartidos', sub: 'Link PR (Colectivo de 2,000+ Miembros)', desc: 'Empoderó a más de 5,000 estudiantes y creadores en Puerto Rico con talleres prácticos de IA, nube y programación creativa.' }
      ]
    },

    revops_analytics: {
      id: 'revops_analytics',
      label: '🎨 Narrativa Interactiva y Síntesis',
      shortTitle: 'Líder de Narrativa Interactiva y Síntesis de Audiencias',
      headline: 'Líder de Narrativa Interactiva, Experimentos Creativos y Síntesis Conductual',
      summary:
        'Estratega Creativo, Sintetizador de Datos Conductuales y Creador Técnico con más de 8 años de experiencia conectando la curiosidad humana con experiencias digitales expresivas.',
      skills: [
        {
          title: 'Narrativa Interactiva y Experimentos Creativos',
          items: 'Ejecución de Concepto a Prototipo | Arquitectura Narrativa | Experimentación Multimodal | Iteración Rápida | Mapas de Empatía',
        },
        {
          title: 'Síntesis Conductual y Lienzos de Datos',
          items: 'SQL y T-SQL | Databricks Lakehouse | Python y PySpark | Tableau, Looker y Power BI | Telemetría de Interacción en Tiempo Real',
        },
        {
          title: 'IA de Frontera y Herramientas Creativas',
          items: 'Síntesis Generativa Visual y de Texto | Orquestación de Prompts | Plataformas Internas de Estudio IA | APIs REST',
        },
        {
          title: 'Diseño de Experiencias Centrado en el Usuario',
          items: 'WebGL y Canvas Interactivo | Ergonomía Móvil | Accesibilidad Universal (WCAG AAA) | Matiz Cultural Bilingüe (EN/ES)',
        },
      ],
      experiences: [
        {
          company: 'Money Group',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Sistemas Creativos y Síntesis con IA — Tiempo Completo',
          period: 'Marzo 2026 – Octubre 2026',
          bullets: [
            'Lanzamiento de Estudio Interno de IA: Desarrolló más de 20 habilidades de IA y lideró el despliegue creativo de HeyMoney, capacitando a un equipo de 15 personas para crear prototipos en horas.',
            'Claridad de Señales y Telemetría: Reconcilió señales de extremo a extremo garantizando el 100% de fidelidad en 5 dominios de consumo.',
          ],
        },
        {
          company: 'Red Ventures',
          employmentType: 'Tiempo Completo',
          role: 'Analista de Curiosidad y Descubrimiento (edX) — Tiempo Completo',
          period: 'Agosto 2024 – Enero 2026',
          bullets: [
            'Lienzos Visuales de Curiosidad: Diseñó tableros interactivos en Looker y Tableau siguiendo cómo 100M+ de estudiantes exploran nuevos temas.',
            'Conciliación de informes: Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
          ],
        },
        {
          company: 'Viva Advertising',
          employmentType: 'Mi Empresa / Fundador',
          url: 'https://viva-advertising.com/',
          urlDisplay: 'viva-advertising.com',
          role: 'Fundador y Director Creativo — Mi Empresa / Fundador',
          period: 'Enero 2018 – Presente',
          bullets: [
            'Experiencias Digitales Expresivas: Dirigió narrativa y medios interactivos en más de 150 colaboraciones, superando 1,000 millones de impresiones humanas.',
            'Síntesis Predictiva de Relaciones: Diseñó un modelo predictivo que fortaleció las alianzas creativas a largo plazo en un 83%.',
          ],
        },
        {
          company: 'Link Puerto Rico',
          employmentType: 'Mi Empresa / Co-Fundador',
          url: 'https://linkpuertorico.org/',
          urlDisplay: 'linkpuertorico.org',
          role: 'Co-Fundador y Líder de Arquitectura Comunitaria — Mi Empresa / Co-Fundador',
          period: 'Noviembre 2017 – Presente',
          bullets: [
            'Innovación Cívica Sostenible: Aseguró y dirigió una subvención global de más de $100k para infraestructura solar y digital comunitaria.',
            'Hackathons Colaborativos: Organizó 4 hackathons cívicos (6,000+ horas de creación) y más de 50 talleres para 2,000+ creadores locales.',
          ],
        },
      ],
      proofPoints: [
        { metric: '1B+ Vistas', title: 'Historias Humanas Compartidas', sub: 'Viva Creative Studio (150+ Colaboraciones)', desc: 'Creó narrativas digitales expresivas y experiencias interactivas que resonaron en más de 1,000 millones de impresiones.' },
        { metric: '3x Velocidad', title: 'Ritmo de Ideación Generativa', sub: 'Orquestación de Prompts de Frontera', desc: 'Construyó cadenas de síntesis que triplicaron la velocidad de exploración creativa preservando la calidez humana y el humor.' },
        { metric: '100%', title: 'Fidelidad en Síntesis de Telemetría', sub: 'Money Group y Red Ventures', desc: 'Unificó señales conductuales fragmentadas en historias visuales claras con cero pérdida de datos.' },
        { metric: '+83%', title: 'Salud Colaborativa Duradera', sub: 'Síntesis Predictiva de Señales', desc: 'Utilizó modelado conductual proactivo para cultivar relaciones creativas de confianza (95% de continuidad).' }
      ]
    },

    data_governance: {
      id: 'data_governance',
      label: '📊 Síntesis Conductual y Telemetría',
      shortTitle: 'Líder de Síntesis de Datos Conductuales y Sistemas',
      headline: 'Líder de Síntesis de Datos Conductuales, Arquitectura de Telemetría y Ciencia de Decisiones',
      summary:
        'Sintetizador de Datos Conductuales y Arquitecto de Sistemas con más de 8 años de experiencia transformando flujos masivos de eventos (más de 40M de sesiones) en hallazgos confiables y centrados en las personas.',
      skills: [
        {
          title: 'Síntesis Conductual e Integridad',
          items: 'Normalización de Flujos de Eventos | Validación de Esquemas | Reconciliación de Verdad Fundamental | Modelado Dimensional',
        },
        {
          title: 'Ingeniería de Datos y Lienzo Lakehouse',
          items: 'SQL Avanzado (CTEs, Funciones de Ventana) | Databricks Lakehouse | Python y PySpark | Power BI, Tableau y Looker',
        },
        {
          title: 'Observabilidad de Modelos de Frontera',
          items: 'Rúbricas de Evaluación de Salidas LLM | Centinelas Automatizados de Anomalías | Validación JSON Estructurada',
        },
        {
          title: 'Sistemas Cívicos y Accesibles',
          items: 'Telemetría Educativa y de Salud Accesible | Transparencia en el Sector Público | Arquitectura Privada y Segura',
        },
      ],
      experiences: [
        {
          company: 'Red Ventures',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Síntesis de Datos Conductuales (edX) — Tiempo Completo',
          period: 'Agosto 2024 – Enero 2026',
          bullets: [
            'Conciliación de informes: Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
            'Continuidad de Trayectorias Humanas: Analizó registros de servidores para reconstruir caminos de exploración educativa en más de 1,250 páginas (+50% en descubrimiento).',
          ],
        },
        {
          company: 'Money Group',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Síntesis de Telemetría y Evaluación de IA — Tiempo Completo',
          period: 'Marzo 2026 – Octubre 2026',
          bullets: [
            'Verificación de Modelos de Frontera: Diseñó rúbricas deterministas para verificar salidas de LLMs frente a telemetría real.',
            'Centinelas en Tiempo Real: Desarrolló más de 20 flujos autónomos de IA que inspeccionan flujos de APIs en vivo en menos de 4 horas.',
          ],
        },
        {
          company: 'Viva Advertising',
          employmentType: 'Mi Empresa / Fundador',
          url: 'https://viva-advertising.com/',
          urlDisplay: 'viva-advertising.com',
          role: 'Fundador y Narrador Principal de Datos — Mi Empresa / Fundador',
          period: 'Enero 2018 – Presente',
          bullets: [
            'Lienzos Unificados de Telemetría: Arquitectó ecosistemas en Looker y Power BI para más de 150 organizaciones aliadas.',
            'Modelos Predictivos de Continuidad: Desarrolló algoritmos en PySpark que preservaron el 95% de continuidad colaborativa.',
          ],
        },
        {
          company: 'Link Puerto Rico',
          employmentType: 'Mi Empresa / Co-Fundador',
          url: 'https://linkpuertorico.org/',
          urlDisplay: 'linkpuertorico.org',
          role: 'Co-Fundador y Líder de Arquitectura Relacional — Mi Empresa / Co-Fundador',
          period: 'Noviembre 2017 – Presente',
          bullets: [
            'Más de 100 Arquitecturas Relacionales: Diseñó e implementó más de 110 bases de datos relacionales y en la nube soportando 50,000+ interacciones comunitarias.',
            'Alfabetización de Datos Abiertos: Impartió más de 50 talleres sobre SQL, Python y narrativa de datos a miles de estudiantes.',
          ],
        },
      ],
      proofPoints: [
        { metric: '40M+', title: 'Sesiones incluidas', sub: 'Red Ventures (edX)', desc: 'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.' },
        { metric: '100%', title: 'Paridad de Evaluación', sub: 'Rúbricas de Modelos de Frontera', desc: 'Estableció protocolos automatizados de verificación sin pérdida de eventos críticos.' },
        { metric: '110+', title: 'Bases de Datos Arquitectadas', sub: 'Link Puerto Rico', desc: 'Construyó más de 110 esquemas relacionales y en tiempo real optimizados para comunidades.' },
        { metric: '+83%', title: 'Continuidad Colaborativa', sub: 'Síntesis Predictiva', desc: 'Fortaleció relaciones a largo plazo mediante modelado estadístico empático.' }
      ]
    },

    tech_ops: {
      id: 'tech_ops',
      label: '⚙️ Prototipado Rápido y Hardware Cívico',
      shortTitle: 'Líder de Sistemas Creativos y Prototipado Rápido',
      headline: 'Arquitecto de Sistemas Creativos, Prototipador Rápido y Creador Físico-Digital',
      summary:
        'Creador práctico de sistemas y estudiante de Ingeniería de Computadoras (promedio 4.0), becario de Innovación en Stanford con más de 8 años de experiencia lanzando prototipos funcionales en software, nube y hardware físico.',
      skills: [
        {
          title: 'Prototipado Físico-Digital y Rápido',
          items: 'Programación de Hardware Web NFC (NTAG213/215/216) | Flujos de Cámara WebRTC | Giroscopio 6DoF y Háptica | Gestión MDM | Conectividad Satelital WAN',
        },
        {
          title: 'Orquestación de Nube y Contenedores',
          items: 'Docker y Multi-Stage Builds | Microsoft Azure y Google Cloud | Firebase Hosting y Firestore | APIs REST y Webhooks | CI/CD',
        },
        {
          title: 'Ingeniería de Flujos con IA de Frontera',
          items: 'Agentes Autónomos en Python | Tool-Calling Multi-Modelo | Suites Headless de QA en Python | Rúbricas de Prompts',
        },
        {
          title: 'Liderazgo Maker y Entrega Centrada en el Usuario',
          items: 'Stanford University Innovation Fellow | Lean Six Sigma White Belt | Liderazgo de Equipos Multidisciplinarios (15 Personas) | Logística de Hardware en Crisis',
        },
      ],
      experiences: [
        {
          company: 'Link Puerto Rico',
          employmentType: 'Mi Empresa / Co-Fundador',
          url: 'https://linkpuertorico.org/',
          urlDisplay: 'linkpuertorico.org',
          role: 'Co-Fundador y Arquitecto Líder de Sistemas — Mi Empresa / Co-Fundador',
          period: 'Noviembre 2017 – Presente',
          bullets: [
            'Bibliotecas Digitales Puente a Puente: Adquirió 100+ computadoras y 50+ tabletas en menos de 30 días, desplegando internet satelital y seguridad MDM en 3 centros comunitarios de Loíza.',
            'Más de 100 Despliegues Full-Stack: Lideró a un equipo de 10+ ingenieros para lanzar más de 100 plataformas web y en la nube.',
          ],
        },
        {
          company: 'Viva Advertising',
          employmentType: 'Mi Empresa / Fundador',
          url: 'https://viva-advertising.com/',
          urlDisplay: 'viva-advertising.com',
          role: 'Fundador y Director Técnico de Estudio — Mi Empresa / Fundador',
          period: 'Enero 2018 – Presente',
          bullets: [
            'Liderazgo de Estudio Multidisciplinario: Dirigió a un equipo de 15 desarrolladores, diseñadores y narradores en más de 150 proyectos interactivos (+40% en velocidad).',
          ],
        },
        {
          company: 'Red Ventures',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Arquitectura de Plataforma y Entrega Técnica (edX) — Tiempo Completo',
          period: 'Agosto 2024 – Enero 2026',
          bullets: [
            'Modernización de Plataforma Global: Coordinó sprints de ingeniería en Jira para desplegar módulos de descubrimiento con IA generativa en más de 1,250 páginas de edX.',
          ],
        },
        {
          company: 'Money Group',
          employmentType: 'Tiempo Completo',
          role: 'Líder de Automatización de Sistemas y Prototipado IA — Tiempo Completo',
          period: 'Marzo 2026 – Octubre 2026',
          bullets: [
            'Prototipado Rápido de Flujos: Diseñó más de 20 flujos autónomos de IA y scripts en Python que redujeron configuraciones de días a menos de 4 horas.',
          ],
        },
      ],
      proofPoints: [
        { metric: '150+ Equipos', title: 'Bibliotecas Digitales en <30 Días', sub: 'Puente a Puente · Municipio de Loíza', desc: 'Adquirió 100+ PCs y 50+ tabletas durante la escasez global, instalando internet satelital y MDM en 3 centros de Loíza.' },
        { metric: '4.0 GPA', title: 'Rigor en Ingeniería de Computadoras', sub: 'UPPR y Stanford Innovation Fellow', desc: 'Combina fundamentos de hardware y software (4.0 GPA) con pensamiento de diseño humano de Stanford d.school.' },
        { metric: '110+', title: 'Prototipos y Plataformas en Vivo', sub: 'Nube, WebGL, WebRTC y NFC', desc: 'Dirigió el diseño e implementación de más de 110 plataformas de software y puentes de hardware en producción.' },
        { metric: '4,000+', title: 'Vidas Impulsadas en Puerto Rico', sub: 'Liderazgo en Ecosistema Maker', desc: 'Impulsó el talento creativo y técnico en la isla mediante talleres gratuitos, becas y hackathons.' }
      ]
    }
  },

  caseStudies: [
    {
      id: 'money-group-scale',
      company: 'Money Group (Tiempo Completo)',
      badge: 'Orquestación de Modelos de Frontera (Tiempo Completo)',
      title: 'Orquestación Multi-Agente y Estudio de Prototipos Generativos',
      concept:
        'Los equipos creativos y analíticos pasaban días enterrados en recopilación manual de datos y configuraciones repetitivas en lugar de explorar ideas audaces. Nos preguntamos: ¿cómo pueden los modelos de frontera y el tool-calling actuar como un copiloto colaborativo que asuma el trabajo pesado para que los humanos se concentren en el juicio creativo?',
      technology:
        'Desarrolló más de 20 flujos autónomos de IA utilizando Anthropic Claude y tool-calling de OpenAI, junto con un constructor interno de experiencias web asistido por IA, orquestación de APIs REST y centinelas automatizados de telemetría.',
      impact:
        'Comprimió ciclos de síntesis y prototipado de varios días a menos de 4 horas en una organización de más de 100 personas—devolviendo el enfoque creativo a más de 15 compañeros con un 100% de precisión factual.',
      summary:
        'El Concepto: Liberar a los equipos humanos del trabajo repetitivo convirtiendo los modelos de frontera en copilotos creativos. La Tecnología: Más de 20 flujos autónomos con Claude y OpenAI tool-calling, APIs REST y un constructor web interactivo con IA. El Impacto: Redujo los ciclos de concepto a prototipo de días a menos de 4 horas.',
      challenge:
        'El Concepto: Los equipos en 5 dominios de consumo perdían días en síntesis manual de datos y ensamblaje repetitivo de páginas.',
      strategy:
        'La Tecnología (Parte 1 — Orquestación): Diseñó un estudio interno de IA ("HeyMoney") y más de 20 habilidades de modelos de frontera usando tool-calling estructurado y rúbricas deterministas.',
      execution:
        'La Tecnología (Parte 2 — Constructor Interactivo): Colaboró con Ingeniería de Software en más de 30 sprints para lanzar un generador de experiencias web asistido por IA.',
      metrics: {
        'Prototipos IA': '20+ Habilidades',
        'Ritmo Síntesis': '<4 Horas',
        'Lanzamientos': '30+ Funciones'
      }
    },
    {
      id: 'red-ventures-edx',
      company: 'Red Ventures / edX (Tiempo Completo)',
      badge: 'Descubrimiento IA Centrado en el Usuario (Tiempo Completo)',
      title: 'Descubrimiento de Aprendizaje Generativo y Síntesis Conductual (edX)',
      concept:
        'Elegir qué aprender a continuación en un catálogo de miles de cursos universitarios puede resultar abrumador. Nos propusimos hacer que el descubrimiento educativo en edX se sintiera cercano, alentador e intuitivo—ayudando a millones de mentes curiosas a encontrar el curso ideal.',
      technology:
        'SQL y Python en Databricks para contrastar los informes de GA4 con los datos de sesiones.',
      impact:
        'La comparación abarcó conjuntos de datos con más de 40 millones de sesiones.',
      summary:
        'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
      challenge:
        'El Concepto: Millones de estudiantes potenciales enfrentaban fatiga de decisión al explorar miles de programas universitarios.',
      strategy:
        'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
      execution:
        'La Tecnología (Parte 2 — Interfaces Generativas): Desplegó síntesis de IA generativa y guía adaptativa en más de 1,250 portales de cursos.',
      metrics: {
        'Informes': 'GA4',
        'Herramientas': 'SQL y Python en Databricks',
        'Sesiones': '40M+'
      }
    },
    {
      id: 'viva-advertising',
      company: 'Viva Creative Studio (Mi Empresa / Fundador)',
      url: 'https://viva-advertising.com/',
      urlText: 'Visitar Viva Studio en Vivo (viva-advertising.com) →',
      urlDisplay: 'viva-advertising.com',
      badge: 'Estudio Creativo y Síntesis IA (Fundador)',
      title: 'Estudio de Narrativa Interactiva y Síntesis Predictiva de Empatía',
      concept:
        'El gran trabajo creativo requiere profundidad emocional, calidez cultural y confianza—pero los estudios suelen agotarse en tareas mecánicas repetitivas. Fundé Viva para unir el arte humano con el prototipado generativo y el cuidado proactivo de cada colaboración.',
      technology:
        'Arquitectó cadenas de prompts con OpenAI Codex y Claude para prototipado creativo rápido, junto con lienzos visuales de telemetría en Looker/Power BI y un modelo predictivo de salud colaborativa en PySpark.',
      impact:
        'Permitió a un equipo multidisciplinario de 15 personas en Puerto Rico crear historias vistas más de 1,000 millones de veces en 150+ organizaciones, elevando la velocidad de prototipado en un 40% y manteniendo un 95% de continuidad (+83%).',
      summary:
        'El Concepto: Unir el arte humano, el humor y la calidez cultural con prototipado generativo en un estudio creativo de 15 personas. La Tecnología: Cadenas creativas con OpenAI Codex y Claude, telemetría visual en Looker/Power BI y síntesis predictiva en PySpark. El Impacto: Más de 1B de vistas de historias humanas en 150+ colaboraciones y +83% en continuidad.',
      challenge:
        'El Concepto: Los equipos creativos pierden su chispa cuando quedan atrapados en tareas manuales repetitivas y fricciones inesperadas.',
      strategy:
        'La Tecnología (Parte 1 — Oficio Generativo): Integró flujos con OpenAI Codex y Claude en el diseño y redacción del estudio, triplicando el ritmo de experimentación.',
      execution:
        'La Tecnología (Parte 2 — Empatía Predictiva): Construyó un modelo en PySpark que detectó señales tempranas de fatiga colaborativa con 45 días de anticipación.',
      metrics: {
        'Colaboraciones': '150+ Proyectos',
        'Vistas de Historias': '1,000M+',
        'Continuidad': '+83% (95% Total)'
      }
    },
    {
      id: 'link-puerto-rico',
      company: 'Link Puerto Rico (Mi Empresa / Co-Fundador)',
      url: 'https://linkpuertorico.org/',
      urlText: 'Visitar Link Puerto Rico en Vivo (linkpuertorico.org) →',
      urlDisplay: 'linkpuertorico.org',
      badge: 'Tecnología Cívica y Comunidad Maker (Co-Fundador)',
      title: 'Ecosistema Maker de Base y Prototipos de Tecnología Cívica',
      concept:
        'La tecnología cobra verdadero sentido cuando eleva a la comunidad que te rodea. Co-fundamos Link Puerto Rico para convertir nuestra isla en un laboratorio participativo donde estudiantes, organizaciones sin fines de lucro y creadores construyen soluciones reales para sus propios vecindarios.',
      technology:
        'Dirigió a un equipo de más de 10 ingenieros para arquitectar más de 100 bases de datos relacionales y en la nube, despliegues en Azure/Docker, plataformas NFC sin contacto y bibliotecas digitales satelitales en más de 80 organizaciones.',
      impact:
        'Impactó positivamente más de 4,000 vidas en Puerto Rico, impartió más de 50 talleres técnicos gratuitos para 5,000+ participantes, otorgó más de $100K en subvenciones comunitarias y lanzó más de 110 plataformas cívicas y creativas.',
      summary:
        'El Concepto: Convertir a Puerto Rico en un laboratorio maker participativo donde el talento local construye tecnología para sus propias comunidades. La Tecnología: 100+ bases de datos, despliegues en Azure y Docker, puentes de hardware Web NFC y bibliotecas digitales satelitales. El Impacto: Más de 4,000 vidas impulsadas, 5,000+ estudiantes capacitados y 110+ soluciones creadas.',
      challenge:
        'El Concepto: Las organizaciones comunitarias, estudiantes y municipios necesitaban tecnología accesible y mentoría práctica para resolver retos cívicos urgentes.',
      strategy:
        'La Tecnología (Parte 1 — Nube y Datos): Movilizó a un equipo de 10+ creadores y una red de 2,000+ desarrolladores para construir plataformas escalables en Azure, Docker y SQL/Firestore.',
      execution:
        'La Tecnología (Parte 2 — Prototipos de Campo): Lanzó más de 110 soluciones a medida—desde redes de mentoría juvenil hasta las bibliotecas digitales satelitales de Loíza.',
      metrics: {
        'Vidas Impulsadas': '4,000+',
        'Becas y Fondos': '$100K+',
        'Prototipos Creados': '110+',
        'Talleres y Cumbres': '50+'
      }
    }
  ],

  standaloneProjects: [
    {
      id: 'teslagas',
      name: 'Tesla Gas',
      organization: 'Novu Works',
      role: 'Creador',
      period: '2026',
      metrics: 'Seis perfiles de autos · Cambios manuales y automáticos',
      githubUrl: 'https://github.com/eresfavolosx/revsix',
      subdomainUrl: 'https://teslagas.novu.works/',
      subdomainLabel: 'teslagas.novu.works',
      direct: true,
      summary: 'Usé Web Audio para que las grabaciones de motores respondan a la aceleración y los cambios de marcha. Puedes escuchar cada grabación y comparar el sonido durante una prueba de manejo simulada.',
      tags: ['Web Audio', 'JavaScript', 'GPS'],
    },
    {
      id: 'tokenfund',
      name: 'TokenFund',
      organization: 'Puerto Rico',
      role: 'Cofundador y desarrollador principal voluntario',
      period: '2017 – 2018',
      metrics: 'Prototipo de financiamiento colectivo',
      githubUrl: 'https://github.com/eresfavolosx/TokenFund',
      subdomainUrl: 'https://tokenfund-b4986.web.app/',
      subdomainLabel: 'tokenfund-b4986.web.app',
      direct: true,
      summary: 'Tras el huracán María, cofundé una iniciativa voluntaria para explorar cómo la comunidad podía apoyar proyectos de recuperación mediante el financiamiento colectivo.',
      tags: ['HTML', 'JavaScript', 'Firebase'],
    },
    {
      id: 'jobhelper',
      name: 'JobHelper: Prototipo de Síntesis Profesional y Evaluación Interactiva con Modelos de Frontera',
      role: 'Creador e Ingeniero de Sistemas de Frontera',
      organization: 'Experimento Abierto de IA Creativa',
      period: '2026',
      metrics: 'Rúbrica de Síntesis de 100 Puntos · Tool-Calling Multi-Modelo · Extensión Chrome',
      githubUrl: 'https://github.com/eresfavolosx/JobHelper',
      subdomainUrl: 'https://jobhelper.novu.works?from=novuworks',
      mirrorUrl: 'https://jobhelper-c3cd7.web.app?from=novuworks',
      subdomainLabel: 'jobhelper.novu.works',
      concept:
        'Buscar empleo suele sentirse como gritar en un vacío algorítmico donde filtros rígidos de palabras clave ignoran el matiz humano. JobHelper pregunta: ¿y si el descubrimiento profesional se sintiera como conversar con un mentor honesto y optimista que te ayuda a reconocer tus fortalezas y contar tu historia con claridad?',
      technology:
        'Orquesta modelos de frontera (OpenAI, Claude 3.5 y Gemini 2.0 Flash) mediante Python, Next.js 16 y Docker. Utiliza tool-calling determinista, una rúbrica JSON estructurada de 100 puntos, una Extensión de Chrome Manifest V3 de 1 clic y sincronización en tiempo real con Cloud Firestore.',
      impact:
        'Transforma el estrés solitario de buscar trabajo en un diálogo interactivo y libre de sesgos—brindando a creadores e ingenieros claridad constructiva e historias personalizadas en menos de dos segundos.',
      summary:
        'El Concepto: Convierte la evaluación laboral opaca en un diálogo optimista y transparente entre creadores humanos e inteligencia de frontera. La Tecnología: Orquestación LLM multi-modelo (OpenAI, Claude, Gemini), Python, Next.js 16, Docker, Extensión de Chrome Manifest V3 y tool-calling con rúbrica JSON de 100 puntos. El Impacto: Reemplaza la ansiedad de postular con claridad constructiva en menos de dos segundos.',
      tags: ['Modelos de Frontera', 'Tool-Calling', 'Python y Next.js', 'Docker', 'Diseño Humano', 'Prototipos Generativos']
    },
    {
      id: 'picta',
      name: 'Picta: Cámara de Visión Asistiva y Síntesis Perceptual del Color en Tiempo Real',
      role: 'Creador y Arquitecto de Visión Computarizada',
      organization: 'Tecnología Creativa Asistiva / Código Abierto',
      period: '2024 – 2025',
      metrics: 'Daltonización · 6 Modos Perceptuales · Cuentagotas con Voz',
      githubUrl: 'https://github.com/eresfavolosx/Picta',
      subdomainUrl: 'https://picta.novu.works?from=novuworks',
      mirrorUrl: 'https://picta-novuworks.web.app?from=novuworks',
      subdomainLabel: 'picta.novu.works',
      concept:
        'Para 300 millones de personas con Deficiencia en la Percepción del Color (Protanopía, Deuteranopía, Tritanopía), momentos cotidianos—elegir fruta madura, leer un mapa o combinar ropa—pueden traer frustración silenciosa. Picta nació de la curiosidad: ¿podemos usar visión computarizada en el navegador para que las personas vean y escuchen el contraste perdido, y que sus seres queridos vean el mundo a través de sus ojos?',
      technology:
        'Procesa video en vivo vía WebRTC (getUserMedia) y aplica convoluciones matriciales de Daltonización en tiempo real mediante shaders acelerados por hardware en SVG y HTML5 Canvas, junto con clasificación perceptual Delta-E y síntesis de voz Web Speech API.',
      impact:
        'Convierte cualquier teléfono o computadora en un compañero visual empático e inmediato—pronunciando en voz alta el nombre exacto de cada color al tocar la pantalla y fomentando la empatía familiar.',
      summary:
        'El Concepto: Invita a las personas con daltonismo—y a sus familias—a ver, escuchar y compartir la calidez emocional del color en tiempo real. La Tecnología: Flujo de cámara WebRTC, matrices de Daltonización, muestreo Delta-E y síntesis de voz Web Speech. El Impacto: Transforma cualquier navegador en un lente asistivo guiado por voz para más de 300M de personas.',
      tags: ['Visión Computarizada', 'WebRTC', 'Shaders de Daltonización', 'Síntesis de Voz', 'Accesibilidad Humana']
    },
    {
      id: 'nfc-platform',
      name: 'Tocaito: Puente Físico-Digital NFC y Prototipo de Experiencias en Vivo',
      role: 'Creador e Ingeniero Full-Stack de Hardware',
      organization: 'Link Puerto Rico · Experimento Físico-Digital',
      period: '2025',
      metrics: 'Toque sin Contacto < 0.4s · API Web NFC · Suite QA en Python',
      githubUrl: 'https://github.com/eresfavolosx/NFC',
      subdomainUrl: 'https://nfc.novu.works?from=novuworks',
      mirrorUrl: 'https://nfc-novuworks.web.app?from=novuworks',
      subdomainLabel: 'nfc.novu.works',
      concept:
        'Los encuentros comunitarios en vivo deberían girar en torno a la conexión humana, no a filas de papel ni gafetes estáticos que quedan obsoletos cuando cambia el programa. Tocaito explora cómo objetos físicos—pulseras, tarjetas y fichas de estudio—pueden convertirse en portales digitales vivos.',
      technology:
        'Programa y lee microchips físicos NTAG213/215/216 directamente desde el navegador con la API Web NFC (NDEFReader), puentes nativos en Capacitor, TypeScript, Vite y Cloud Firestore en tiempo real, respaldados por una suite automatizada de pruebas en Python y Service Workers offline.',
      impact:
        'Lleva magia táctil a los eventos comunitarios—permitiendo actualizar en el aire qué hace una pulsera física en tiempo real y conectando a los asistentes con un toque de 0.4 segundos incluso sin señal celular.',
      summary:
        'El Concepto: Transforma pulseras y objetos físicos en portales digitales vivos mediante un simple toque ("Tocaito"). La Tecnología: Programación de hardware Web NFC (NDEFReader), Capacitor, TypeScript, Vite, Cloud Firestore, Service Workers offline y suite QA en Python. El Impacto: Elimina filas y permite que los objetos físicos se adapten dinámicamente en tiempo real.',
      tags: ['Objetos Físico-Digitales', 'API Web NFC', 'Suite QA en Python', 'Capacitor y Vite', 'Experiencias Interactivas']
    },
    {
      id: 'bizpay',
      name: 'BizPay: Experiencia Humana de Pagos Locales y Liquidación Instantánea',
      role: 'Diseñador Líder de Experiencia y Arquitecto de Sistemas',
      organization: 'Prototipo FinTech Caribeño / Código Abierto',
      period: '2024 – 2025',
      metrics: 'Liquidación Local en 1.2s · API ATH Móvil · Cero Fricción',
      githubUrl: 'https://github.com/eresfavolosx/BizPay',
      subdomainUrl: 'https://bizpay.novu.works?from=novuworks',
      mirrorUrl: 'https://bizpay-novuworks.web.app?from=novuworks',
      subdomainLabel: 'bizpay.novu.works',
      concept:
        'Los creadores independientes, pequeños estudios y trabajadores autónomos en Puerto Rico suelen esperar semanas por cheques en papel o perder ingresos en comisiones internacionales opacas. BizPay reimagina el momento de recibir un pago como un gesto inmediato, transparente y humano de confianza mutua.',
      technology:
        'Construido con JavaScript modular, integración directa con la API de ATH Móvil, matemática de división de tarifas en tiempo real, listeners de webhooks y una interfaz móvil táctil en Material Design.',
      impact:
        'Brinda tranquilidad inmediata a trabajadores independientes y pequeños equipos creativos—convirtiendo cálculos complejos y demoras bancarias de días en una confirmación móvil transparente de 1.2 segundos.',
      summary:
        'El Concepto: Reimagina los pagos a creadores y trabajadores independientes en Puerto Rico como un momento instantáneo y transparente de confianza. La Tecnología: Integración directa con API de ATH Móvil, cálculo matemático en tiempo real, webhooks y diseño móvil Material Design. El Impacto: Reemplaza semanas de espera por cheques con una liquidación transparente en 1.2 segundos.',
      tags: ['Diseño Centrado en el Usuario', 'API ATH Móvil', 'Webhooks en Tiempo Real', 'Prototipo Interactivo', 'JavaScript']
    },
    {
      id: 'hackeaporunacausa',
      name: 'Hackea por una Causa: Descubrimiento de Mentoría Juvenil y Conexión Cívica',
      role: 'Creador Líder y Co-Fundador',
      organization: 'Boys & Girls Clubs de PR · Ganador de Hackathon Cívico',
      period: '2017 – Presente',
      metrics: 'Ganador de Hackathon · 120+ Horas de Mentoría · 6 Centros Comunitarios',
      githubUrl: 'https://github.com/eresfavolosx/hackeaporunacausa',
      subdomainUrl: 'https://hackea.novu.works?from=novuworks',
      mirrorUrl: 'https://hackea-novuworks.web.app?from=novuworks',
      subdomainLabel: 'hackea.novu.works',
      concept:
        'El talento está en cada rincón de Puerto Rico, pero el acceso a mentores no siempre se distribuye por igual. Nacido durante un hackathon cívico, Hackea por una Causa preguntó: ¿cómo podemos hacer que sea sencillo para un joven curioso en un Boys & Girls Club reservar una sesión 1 a 1 con un ingeniero, científico o artista?',
      technology:
        'Desarrollado con React, Node.js, APIs REST de calendarización y un motor de emparejamiento por aspiraciones que conecta los intereses de los estudiantes con mentores verificados, optimizado para conexiones móviles rurales de bajo ancho de banda.',
      impact:
        'Conectó 6 centros regionales de Boys & Girls Clubs con profesionales locales apasionados, desbloqueando más de 120 horas de mentoría humana directa, talleres de programación e imaginación vocacional.',
      summary:
        'El Concepto: Conecta a jóvenes curiosos en comunidades de Puerto Rico con mentores inspiradores en tecnología, ciencia y artes. La Tecnología: React, Node.js, APIs REST y un motor de emparejamiento por aspiraciones optimizado para bajo ancho de banda. El Impacto: Unió 6 centros de Boys & Girls Clubs y brindó más de 120 horas de mentoría juvenil 1 a 1.',
      tags: ['Prototipo Cívico', 'React y Node.js', 'Conexión Humana', 'Síntesis de Mentoría', 'Impacto Social']
    },
    {
      id: 'liza-project',
      name: 'Puente a Puente (Municipio de Loíza): Bibliotecas Digitales Comunitarias y Conectividad Rápida',
      role: 'Director de Proyecto y Arquitecto Líder de Sistemas',
      organization: 'Link Puerto Rico · Municipio de Loíza',
      period: '2020 – 2023',
      metrics: '100+ PCs y 50+ Tabletas (<30 Días) · 3 Bibliotecas Digitales · 1,000+ Residentes',
      githubUrl: null,
      subdomainUrl: 'https://linkpuertorico.org',
      mirrorUrl: 'https://linkpuertorico.org',
      subdomainLabel: 'linkpuertorico.org',
      concept:
        'Cuando los cierres globales clausuraron las escuelas, las familias del municipio costero de Loíza enfrentaron un apagón digital repentino—sin computadoras ni internet en casa, los niños no podían tomar clases y los adultos mayores no tenían telemedicina. Puente a Puente fue una carrera contra el tiempo para construir santuarios digitales comunitarios seguros.',
      technology:
        'Ejecutó logística internacional rápida para adquirir más de 100 computadoras y 50 tabletas en menos de 30 días, diseñó enlaces WAN satelitales y de microondas redundantes, instaló perfiles de seguridad MDM y configuró firewalls de protección estudiantil a nivel DNS.',
      impact:
        'Transformó 3 centros comunitarios en bibliotecas digitales resilientes al servicio de más de 1,000 residentes de Loíza diariamente durante 3 años continuos—restaurando el acceso a la educación, herramientas creativas y conexión humana.',
      summary:
        'El Concepto: Construyó bibliotecas digitales comunitarias en Loíza para que más de 1,000 estudiantes y familias no quedaran atrás durante los cierres escolares. La Tecnología: Aprovisionamiento internacional rápido (150+ equipos en <30 días), red WAN satelital, gestión de flotas MDM y firewalls de seguridad estudiantil. El Impacto: Mantuvo conectados a más de 1,000 residentes en 3 centros comunitarios durante 3 años.',
      tags: ['Infraestructura Física', 'Municipio de Loíza', 'WAN Satelital y MDM', 'Impulso Comunitario', 'Ejecución Rápida']
    },
    {
      id: 'viva-advertising',
      name: 'Viva Creative Studio: Plataforma de Narrativa Generativa y Empatía Predictiva',
      role: 'Fundador y Director de Tecnología Creativa',
      organization: 'Viva Creative Studio (Mi Empresa / Fundador)',
      period: '2018 – Presente',
      metrics: '1B+ Vistas de Historias · 150+ Colaboraciones · +83% Continuidad',
      githubUrl: null,
      subdomainUrl: 'https://viva-advertising.com/',
      mirrorUrl: 'https://viva-advertising.com/',
      subdomainLabel: 'viva-advertising.com',
      concept:
        'La comunicación digital suele sentirse ruidosa, repetitiva y desconectada de la emoción humana real. Fundé Viva para explorar cómo la síntesis de datos y las herramientas generativas podían liberar a un colectivo creativo de 15 personas del trabajo mecánico para enfocarse en el humor, la calidez, el matiz cultural y las historias inolvidables.',
      technology:
        'Combina orquestación de modelos de frontera (cadenas de tool-calling con OpenAI Codex y Claude) con almacenes visuales de telemetría en Looker y Power BI y un modelo predictivo de salud colaborativa en PySpark.',
      impact:
        'Permitió a un estudio creativo de 15 personas en Puerto Rico compartir historias que superaron 1,000 millones de vistas en más de 150 organizaciones aliadas, manteniendo un 95% de continuidad colaborativa a largo plazo (+83%).',
      summary:
        'El Concepto: Libera a los equipos creativos del trabajo repetitivo para que puedan crear historias interactivas cálidas y culturalmente resonantes a escala global. La Tecnología: Orquestación LLM de frontera (OpenAI Codex y Claude), telemetría visual en Looker/Power BI y síntesis predictiva en PySpark. El Impacto: Alcanzó más de 1B de vistas humanas en 150+ colaboraciones con un 95% de continuidad.',
      tags: ['Narrativa Generativa', 'Cadenas de Modelos de Frontera', 'Síntesis en PySpark', 'Dirección Creativa', 'viva-advertising.com']
    }
  ],

  education: [
    {
      degree: 'B.S., Ingeniería de Computadoras (Promedio 4.0)',
      institution: 'Universidad Politécnica de Puerto Rico',
      status: 'En Curso',
      coursework:
        'Ingeniería de Software, Estructuras de Datos y Algoritmos, Sistemas de Bases de Datos, Sistemas Operativos, Circuitos Lógicos, Probabilidad y Estadística',
    },
  ],

  certifications: [
    {
      name: 'Microsoft Certified: Power BI Data Analyst Associate',
      issuer: 'Microsoft',
      badge: 'Síntesis de Datos',
    },
    {
      name: 'Estrategia Basada en Datos: Planificación, Reportes y Control con Power BI para Salud e Industrias Reguladas',
      issuer: 'Universidad Politécnica de Puerto Rico',
      badge: 'Sistemas de Salud',
    },
    {
      name: 'Implementación Avanzada de Herramientas de Análisis de Datos con Power BI',
      issuer: 'Universidad Politécnica de Puerto Rico',
      badge: 'Telemetría Visual',
    },
    {
      name: 'CompTIA IT Fundamentals+ (ITF+) Certified',
      issuer: 'CompTIA',
      badge: 'Sistemas Base',
    },
    {
      name: 'Lean Six Sigma White Belt',
      issuer: 'Management & Strategy Institute / UPPR',
      badge: 'Calidad de Procesos',
    },
    {
      name: 'Herramientas y Técnicas de Gestión de Proyectos en la Práctica',
      issuer: 'Universidad Politécnica de Puerto Rico',
      badge: 'Agile Maker',
    },
    {
      name: 'Administración de Fondos Federales',
      issuer: 'Universidad de Puerto Rico (UPR)',
      badge: 'Gobernanza Cívica',
    },
    {
      name: 'Programa University Innovation Fellows (Design Thinking y Estrategia Creativa)',
      issuer: 'Stanford University',
      badge: 'Becario Stanford',
    },
  ],

  awards: [
    {
      title: 'Ganador Premio Red Ventures "Most Likely to say Awesome"',
      year: '2025',
      organization: 'Red Ventures / edX',
      description: 'Otorgado por su optimismo contagioso, curiosidad creativa, excelencia técnica e impacto positivo en los equipos de edX.',
    },
    {
      title: '1er Lugar: Hackatón Include-a-thon por Microsoft',
      year: '2016',
      organization: 'Microsoft',
      description: 'Primer lugar entre decenas de equipos de ingeniería por prototipar software accesible y tecnología asistiva centrada en el ser humano.',
    },
    {
      title: '3er Lugar: American Society for Engineering Education (ASEE)',
      year: '2017',
      organization: 'Conferencia ASEE Zona 2',
      description: 'Reconocido por innovar en el currículo interactivo de ingeniería y la enseñanza técnica práctica.',
    },
    {
      title: 'Mentor de Tecnología Creativa y Startups',
      year: 'Continuo',
      organization: 'Grupo Guayacán',
      description: 'Mentoría a fundadores y creadores emergentes en prototipado rápido, diseño centrado en las personas y arquitectura técnica.',
    },
    {
      title: 'Juez Global de Innovación',
      year: 'Continuo',
      organization: 'Enactus',
      description: 'Evaluación de prototipos universitarios de impacto social e innovaciones comunitarias sostenibles a nivel internacional.',
    },
    {
      title: 'Representante de la Comunidad de Desarrolladores en San Juan',
      year: 'Continuo',
      organization: 'Facebook / Meta Developer Circles',
      description: 'Lideró la comunidad de desarrolladores en San Juan, organizando talleres de programación creativa, hackathons y sesiones de código abierto.',
    },
  ],

  coreCompetencyMatrix: [
    {
      category: 'Modelos de Frontera y Orquestación',
      skills: [
        'OpenAI Codex / GPT-4o, Claude 3.5 y Gemini 2.0',
        'Tool-Calling Determinista y Rúbricas JSON',
        'Orquestación Multi-Agente y Centinelas Autónomos',
        'Cadenas de Narrativa Generativa (3x Velocidad)',
        'Evaluación con Supervisión Humana y Guardrails'
      ]
    },
    {
      category: 'Experiencias Interactivas y Lienzo',
      skills: [
        'Shaders Three.js WebGL y Física',
        'Visión Computarizada WebRTC y Daltonización',
        'Puentes de Hardware Web NFC y Giroscopio 6DoF',
        'Síntesis de Voz Web Speech y Audio Táctil',
        'Diseño Universal Accesible WCAG 2.2 AAA (EN/ES)'
      ]
    },
    {
      category: 'Sistemas y Síntesis Conductual',
      skills: [
        'Python, FastAPI, Next.js 16, React y TypeScript',
        'SQL, PySpark y Databricks (40M+ Trayectorias)',
        'Docker, Cloud Run, Azure y Firebase Edge',
        '100+ Bases de Datos Relacionales y en Tiempo Real',
        'Ingeniería de Computadoras (4.0 GPA) y Stanford Fellow'
      ]
    }
  ]
};

// ─────────────────────────────────────────────────────────────
// UI Text Translations Dictionary
// ─────────────────────────────────────────────────────────────
export const I18N_STRINGS = {
  en: {
    // Nav tabs
    intro_enter_btn: 'ENTER EXPERIENCE',
    intro_shortcut_hint: 'Press <kbd class="intro-kbd">ENTER</kbd> anytime to explore creative atelier',
    intro_kicker: 'NOVU.WORKS // THE RARE HYBRID',
    intro_close: 'Close',
    intro_headline: 'The Creative Technologist.<br /><span class="intro-gradient-text">Storytelling × Design × Frontier Tech.</span>',
    intro_apply: 'Apply Lens & Continue',
    intro_card_all_badge: 'UNIFIED MAKER',
    intro_card_all_title: 'The Hybrid Maker',
    intro_card_all_sub: 'Synthesis of Storytelling, Design & Code',
    intro_card_design_badge: 'HUMAN-CENTRIC DESIGN',
    intro_card_design_title: 'Design & Sensory Craft',
    intro_card_design_sub: 'Shaders, Tactile UI & Accessibility',
    intro_card_marketing_badge: 'NARRATIVE & SYNTHESIS',
    intro_card_marketing_title: 'Interactive Storytelling',
    intro_card_marketing_sub: '40M+ sessions, SQL and Python in Databricks',
    intro_card_eng_badge: 'FRONTIER ORCHESTRATION',
    intro_card_eng_title: 'Computer Engineering',
    intro_card_eng_sub: '4.0 GPA, Stanford Fellow & Agentic AI',
    btn_3d_atelier: '3D studio',
    btn_replay_intro: '🎬 Replay Intro & Sign-Off',
    sig_replay_btn: 'Replay Signature',
    sig_verified_stamp: 'VERIFIED CREATIVE SIGN-OFF',
    intro_auth_stamp: 'TRUJILLO ALTO, PUERTO RICO · US CITIZEN',
    intro_dialog_label: 'Fabián Vélez Vicente Executive Intro and Sign-Off',
    intro_enter_aria: 'Enter Experience · Novu Works Portfolio',
    sig_kicker: 'EXECUTIVE VERIFIED SIGN-OFF',
    sig_geo: 'TRUJILLO ALTO, PR',
    sig_title: 'Creative Technologist · Computer Engineering (4.0 GPA)',
    sig_cred_stanford: 'Stanford Innovation Fellow',
    sig_cred_alum: 'Money Group & Red Ventures Alum',
    sig_cred_founder: 'NovuWorks Founder',
    sig_svg_label: 'Authentic handwritten signature of Fabián Vélez Vicente',
    sig_replay_title: 'Replay calligraphic signature animation',
    sig_status_replaying: 'Replaying handwritten signature of Fabián Vélez Vicente.',
    sig_status_verified: 'Verified executive signature of Fabián Vélez Vicente displayed.',
    nav_overview: 'Portfolio',
    nav_cases: 'Selected work',
    nav_projects: 'Live Prototypes',
    nav_ai_lab: 'Live Prototypes',
    nav_planner: 'System Scoper',
    nav_dossier: 'Experience',
    nav_intel: 'Lab Notes',
    dock_nav_projects: 'Prototypes',
    dock_nav_ai: 'Prototypes',

    // Header controls
    tailor_tag: 'Tailor',
    tools_label: 'Tools',
    status_available: 'Available',
    pr_roots_label: 'San Juan, PR',
    spatial_gyro_label: 'Spatial Gyro',
    visualizer_label: 'View 3D',
    theme_label: 'Theme',
    audio_label: 'Sound',
    cmd_text_label: 'Search',
    menu_label: 'Menu',
    nav_drawer_controls: 'CREATIVE ATELIER UTILITIES & SETTINGS:',
    tesla_label: 'Telemetry HUD',
    lang_btn_title: 'Switch language / Cambiar idioma (EN / ES)',

    // Hero Kicker
    hero_kicker_lead: 'CREATIVE TECHNOLOGIST · AI PRODUCT & GROWTH · SYSTEMS ARCHITECT',
    hero_kicker_companies: 'MONEY GROUP · RED VENTURES (edX)',
    hero_kicker_degree: 'COMPUTER ENGINEERING (4.0 GPA)',
    hero_kicker_fellow: 'STANFORD INNOVATION FELLOW',
    hero_kicker_auth: 'US work authorization · No sponsorship required',
    hero_kicker_pr: 'TRUJILLO ALTO, PUERTO RICO',

    // The Hybrid Trifecta Banner
    hybrid_badge_title: 'WHERE FRONTIER INTELLIGENCE, PRODUCT STRATEGY & HUMAN DESIGN CONVERGE',
    hybrid_badge_subtitle: 'A hybrid creative technologist, AI product leader, and systems architect building prototypes, interactive experiences, and high-scale growth platforms.',
    pill_trifecta: '✨ The Unified Leader & Maker',
    pill_design: '🎨 Human-Centric Design & Storytelling',
    pill_marketing: '📈 AI Product, Growth & Decision Science',
    pill_engineering: '⚡ Computer Engineering (4.0 GPA)',

    // Hero Title & Lead
    hero_title: 'Creative Technologist<br /><span class="editorial-serif">AI products &amp; analytics</span>',
    hero_resumes: 'Download a résumé (PDF)',
    resume_ai: 'AI product',
    resume_data: 'Decision science',
    resume_pm: 'Technical product management',
    hero_lead: '<strong>Money Group</strong> — Built 20+ AI workflows and partnered with engineers to develop a tool for creating interactive web experiences.<br /><strong>Red Ventures (edX)</strong> — Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.',

    // Hero Buttons
    btn_recruiter: 'Recruiter overview',
    btn_cases: 'Case studies',
    btn_projects: 'Live prototypes',
    btn_ai_lab: 'Interactive Prototypes & Subdomains',
    btn_resume_card: 'Full résumé',
    btn_intel: 'Lab notes',
    btn_view_bg: 'View 3D Background',
    btn_lets_chat: 'Contact me',

    // Shipped Systems & Subdomains Showcase
    projects_kicker: 'NOVU WORKS',
    projects_title: 'Interactive projects',
    projects_sub: 'Explore tools I built for job seekers, small businesses and community groups.',
    featured_subdomains_kicker: 'CONCEPT · TECHNOLOGY · HUMAN IMPACT',
    featured_subdomains_title: 'Interactive Prototypes on Live Subdomains',
    featured_subdomains_sub: 'Working creative technology experiments engineered by Fabián—each structured around The Concept, The Technology, and The Impact.',
    view_all_projects_btn: 'Explore All Interactive Prototypes',

    // Executive Chat & Communications Suite (WhatsApp + Direct Email)
    chat_header_badge: 'Creative Technologist & Maker',
    chat_status_online: '🟢 WhatsApp Direct · Usually replies in minutes',
    chat_status_email: '✉️ Direct Inbox · Response within 2 hours',
    chat_tab_wa_title: 'WhatsApp Live Chat',
    chat_tab_wa_sla: 'Instant',
    chat_tab_wa_sub: 'Direct mobile · Replies in minutes',
    chat_tab_email_title: 'Direct Email',
    chat_tab_email_sla: '< 2h SLA',
    chat_tab_email_sub: 'Priority maker inbox',
    chat_starters_title: 'CHOOSE A CONVERSATION TOPIC (OPENS WHATSAPP DIRECTLY):',
    chat_custom_title: 'OR TYPE A CUSTOM MESSAGE:',
    chat_btn_send_wa: 'Open in WhatsApp',
    chat_nudge_to_email_text: 'Prefer formal written correspondence?',
    chat_nudge_to_email_btn: 'Switch to Direct Email →',
    chat_email_card_label: 'OFFICIAL MAKER INBOX',
    chat_email_verified_tag: '✓ Verified',
    chat_email_response_sla: '⚡ Typical response within 2 hours',
    chat_btn_copy_email: 'Copy Address',
    chat_btn_open_mailto: 'Open Mail Client',
    chat_email_starters_title: 'CHOOSE AN EMAIL TOPIC TEMPLATE:',
    chat_email_composer_title: 'OR COMPOSE DIRECT EMAIL DRAFT:',
    chat_btn_send_email: 'Send via Email Client',
    chat_btn_send_gmail: 'Draft in Gmail Web',
    chat_nudge_to_wa_text: 'Need an immediate answer?',
    chat_nudge_to_wa_btn: 'Switch to WhatsApp Live Chat →',
    chat_alt_phone_label: 'Direct Phone / SMS',
    chat_alt_linkedin_label: 'LinkedIn InMail',
    chat_alt_title: 'OTHER DIRECT CHANNELS:',
    chat_floating_title: 'Chat with Fabián',
    chat_floating_sub: 'WhatsApp & Email',
    chat_copy_email_title: 'Copy email address to clipboard',
    chat_gmail_web_title: 'Open directly in Gmail Web',
    chat_btn_copied: '✓ Copied!',
    chat_btn_copy_failed: 'Copy failed',
    chat_copy_success_status: 'Email address copied to clipboard',
    chat_copy_failed_status: 'Unable to copy automatically. Email address: fabianvvicente1@gmail.com',
    chat_toast_copy_success: '✓ Email address copied to clipboard',
    chat_placeholder_message: 'Write your message here...',
    chat_placeholder_subject: 'Subject: Strategic Role / Advisory Inquiry...',
    chat_label_email_subject: 'Executive Email Subject',
    chat_label_email_body: 'Executive Email Message Body',
    chat_default_subject: 'Strategic Role Inquiry — Fabián Vélez Vicente',
    chat_gmail_default_subject: 'Strategic Executive Inquiry — Fabián Vélez Vicente',
    chat_gmail_default_body: 'Hi Fabián, reaching out from your portfolio on novu.works.',
    chat_default_wa_message: 'Hi Fabián, saw your portfolio on novu.works and would love to chat.',
    chat_default_email_body: 'Hi Fabián,\n\nI explored your portfolio on novu.works and would love to connect.\n\nBest regards,',
    chat_status_template_loaded: 'Email template loaded into draft',
    chat_toast_template_loaded: '📋 Email template loaded',
    chat_status_opening_wa: 'Connecting to WhatsApp...',
    chat_toast_opening_wa: '🟢 Connecting to WhatsApp...',
    chat_status_opening_gmail: 'Opening Gmail Web...',
    chat_toast_opening_gmail: '✉️ Opening Gmail Web...',
    chat_status_opening_mailto: 'Opening email client...',
    chat_toast_opening_mailto: '✉️ Opening email client...',

    // Metrics Ribbon
    metric_1_label: 'AI workflows',
    metric_1_detail: 'Money Group',
    metric_2_label: 'Reporting reconciliation',
    metric_2_detail: 'Red Ventures (edX)',
    metric_3_label: 'Interactive Systems Built',
    metric_3_detail: 'Viva · Link PR · Novu Works',
    metric_4_label: 'Real-time graphics',
    metric_4_detail: 'WebGL and WebRTC',
    metric_5_label: 'Sessions covered',
    metric_5_detail: 'SQL and Python in Databricks',

    // Sculpture Dock
    dock_caption: '3D Art Direction:',
    dock_btn_0: '01 · Novu Works Monogram',
    dock_btn_1: '02 · Möbius Flow Ribbon',
    dock_btn_2: '03 · Quantum AI Prism',
    dock_btn_view: '✨ View 3D Background',
    dock_btn_arcade: '✨ 3D Perspective',

    // Case Studies View
    catalog_kicker: 'THE CONCEPT · THE TECHNOLOGY · THE HUMAN IMPACT',
    catalog_title: 'Creative Technology & Frontier AI Case Studies',
    catalog_sub: 'How open-ended human questions became working generative prototypes, empathetic learning journeys, and participatory community infrastructure.',

    // Dossier View
    dossier_auth_pill: 'US Citizen (No Sponsorship Needed)',
    dossier_download_pdf: 'Download Official PDF',
    dossier_heritage_text: 'Puerto Rico Heritage · San Juan · 18.4655° N, 66.1057° W',
    dossier_chime_hint: '(Chime Coquí)',
    role_lens_bar_label: 'TAILOR PORTFOLIO BY TARGET ROLE LENS:',
    role_lens_master: 'Overview',
    role_lens_ai: 'Creative AI',
    role_lens_revops: 'Product marketing',
    role_lens_data: 'Analytics',
    role_lens_tech: 'Technical PM',
    section_exp_heading: 'Professional Maker & Creative Technology Experience',
    section_proj_heading: 'Signature Interactive Prototypes & Civic Experiments',
    section_github_heading: 'Open-Source Creative Technology Experiments (Live GitHub API)',
    section_github_sub: 'Live REST sync via GitHub API (<code>@eresfavolosx</code>) · Working open-source prototypes, shaders, computer vision, and tool-calling agents.',
    section_edu_heading: 'Computer Engineering Education & Stanford Fellowship',
    section_awards_heading: 'Honors, Hackathon Wins & Community Leadership',
    section_matrix_heading: 'Creative Technology & Engineering Matrix',
    btn_export_resume: 'Export Maker Resume & Composite Card',
    btn_schedule_chat: 'Schedule a Creative Jam',
    colophon_tag: 'HECHO CON ORGULLO EN PUERTO RICO 🇵🇷',
    colophon_desc: 'Crafted in Trujillo Alto, Puerto Rico · Building human-centric frontier AI prototypes and interactive experiences from Puerto Rico for the world.',

    // Recruiter Modal
    rec_kicker: 'FABIÁN VÉLEZ VICENTE',
    rec_heading: 'Recruiter overview',
    rec_btn_download: 'Résumé (PDF)',
    rec_btn_copy: 'Copy notes',
    rec_target_prefix: 'Focus:',
    rec_workauth: 'Authorized to work in the US without sponsorship',
    rec_verdict: 'HYBRID MAKER',
    rec_grade: 'Concept → Prototype',
    rec_checklist_title: 'Selected work and recognition',
    rec_check_1: '<strong>Frontier Model Prototyping:</strong> Shipped 20+ autonomous Claude, OpenAI, and Gemini tool-calling workflows and interactive web builders.',
    rec_check_2: '<strong>Expressive Interactive Canvas:</strong> Custom Three.js WebGL shaders, procedural particle physics, WebRTC computer vision, and Web NFC hardware bridges.',
    rec_check_3: '<strong>Red Ventures (edX)</strong> — Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.',
    rec_check_4: '<strong>Physical-to-Digital Execution:</strong> Sourced 150+ devices and satellite WAN in &lt;30 days to build 3 community digital libraries in Loíza for 1,000+ residents.',
    rec_check_5: '<strong>Humor, Optimism & Storytelling:</strong> Red Ventures "Most Likely to say Awesome" winner, Stanford University Innovation Fellow, and 1st Place Microsoft Include-a-thon winner.',
    rec_btn_view_full: 'View full résumé',
    rec_btn_email: 'Email Fabián Directly',
    rec_btn_call: 'Call +1 (347) 815-8054',

    // Resume Modal
    res_kicker: 'MAKER COMPOSITE CARD',
    res_heading: 'Creative Technologist Resume Brief',
    res_btn_download: 'Download PDF',
    res_btn_print: 'Print / Save Clean PDF',
    res_btn_copy: 'Copy Text',
    res_sec_summary: 'SUMMARY',
    res_sec_skills: 'SKILLS & CREATIVE CANVAS',
    res_sec_exp: 'EXPERIENCE',
    res_sec_proj: 'SELECTED PROTOTYPES (CONCEPT · TECHNOLOGY · IMPACT)',
    res_sec_edu: 'EDUCATION & FELLOWSHIPS',
    res_sec_awards: 'HONORS, HACKATHONS & COMMUNITY LEADERSHIP',
    res_cta_badge: "LET'S BUILD TOGETHER",
    res_cta_heading: "Ready to turn open-ended questions into working prototypes?",
    res_cta_desc: 'Operating at the convergence of frontier models, human-centric design, and full-stack computer engineering. Excited to build expressive, optimistic interactive experiences.',
    res_cta_btn_chat: 'Start a Conversation',
    res_cta_btn_linkedin: 'Connect on LinkedIn',

    // Visitor Area-of-Interest Concierge Survey Modal
    survey_kicker: 'EXECUTIVE CONCIERGE · TAILORED LENS',
    survey_step: '1-Click Lens Calibration',
    survey_title: "How would you like to explore Fabián's work?",
    survey_desc: 'Select a target lens to dynamically highlight the prototypes, metrics, and case studies most relevant to your team:',
    survey_opt_1_title: 'Product Marketing, Growth & Storytelling',
    survey_opt_1_badge: 'Growth & Storytelling',
    survey_opt_1_desc: 'Go-To-Market strategy, interactive brand storytelling, and 1B+ audience views across 150+ organizations.',
    survey_opt_2_title: 'Creative Technologist & Frontier AI',
    survey_opt_2_badge: 'Creative Tech & AI',
    survey_opt_2_desc: '20+ autonomous Claude & OpenAI tool-calling skills, 100-point structured JSON rubrics, and interactive generative prototypes.',
    survey_opt_3_title: 'Decision Science & Behavioral Analytics',
    survey_opt_3_badge: 'Decision Science',
    survey_opt_3_desc: 'Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.',
    survey_opt_4_title: 'Technical PM, Cloud & Full-Stack Systems',
    survey_opt_4_badge: 'TPM & Full-Stack',
    survey_opt_4_desc: '30+ cross-functional engineering sprints, 110+ full-stack & cloud platforms, WebRTC/WebGL, and Web NFC hardware bridges.',
    survey_btn_skip: '🚀 Explore All-Round Executive & Maker Portfolio (Default)',

    // Mobile Dock
    dock_nav_overview: 'Overview',
    dock_nav_cases: 'Cases',
    dock_nav_roi: 'Scoper',
    dock_nav_dossier: 'Dossier',
    dock_nav_intel: 'Lab Notes',

    // Cyber Arcade 3D Easter Egg
    arcade_dialog_label: 'Cyber Growth Racer: 88 MPH DeLorean',
    arcade_tag: '⚡ 1.21 GIGAWATTS · TIME DISPLACEMENT ACTIVE',
    arcade_title: 'CYBER GROWTH RACER: 88 MPH DELOREAN',
    arcade_stage_label: 'Cyber Growth Racer 3D highway canvas',
    arcade_tc_dest_label: 'DESTINATION',
    arcade_tc_dest_val: 'edX',
    arcade_tc_present_label: 'PRESENT',
    arcade_tc_era_fmt: 'ERA {era} · {mult}X',
    arcade_tc_status_label: 'TIME CIRCUITS',
    arcade_tc_standby: 'STANDBY',
    arcade_tc_active: '88 MPH ⚡ ACTIVE',
    arcade_stat_speed: 'SPEEDOMETER',
    arcade_stat_score: 'EXPERIENCES SYNTHESIZED',
    arcade_stat_velocity: 'CREATIVE VELOCITY',
    arcade_stat_velocity_unit: 'FLOW',
    arcade_stat_shields: 'CHRONO SHIELDS',
    arcade_shields_aria: '{current} of {max} Chrono Shields remaining',
    arcade_btn_pause: 'Pause',
    arcade_btn_resume: 'Resume',
    arcade_btn_pause_title: 'Pause or resume simulation (P)',
    arcade_btn_sound: 'Sound',
    arcade_btn_sound_title: 'Toggle engine synthesizer audio (M)',
    arcade_btn_exit: 'Exit Arcade',
    arcade_btn_exit_title: 'Exit to Portfolio (Esc)',
    arcade_paused_title: 'TIME CIRCUITS PAUSED',
    arcade_paused_sub: 'Press P or click Resume to continue driving.',
    arcade_key_left: 'Steer Left',
    arcade_key_right: 'Steer Right',
    arcade_key_boost: 'Accelerate to 88 MPH ⚡',
    arcade_key_brake: 'Regenerative Brake',
    arcade_key_pause: 'Pause',
    arcade_key_sound: 'Audio',
    arcade_touch_left: '◄ STEER L',
    arcade_touch_brake: 'BRAKE',
    arcade_touch_boost: '⚡ 88 MPH',
    arcade_touch_right: 'STEER R ►',
    arcade_touch_left_aria: 'Steer left',
    arcade_touch_brake_aria: 'Regenerative brake',
    arcade_touch_boost_aria: 'Accelerate to 88 MPH boost',
    arcade_touch_right_aria: 'Steer right',
    arcade_cp_prefix: 'CHECKPOINT',
    arcade_cp_mg_name: 'Money Group (Full-Time)',
    arcade_cp_mg_metric: '20+ Frontier AI & Tool-Calling Prototypes Shipped',
    arcade_cp_rv_name: 'Red Ventures / edX (Full-Time)',
    arcade_cp_rv_metric: '40M+ Human Learning Journeys Synthesized in Databricks',
    arcade_cp_va_name: 'Viva Advertising (Founder)',
    arcade_cp_va_metric: '150+ Interactive Stories & Creative Systems Shipped',
    arcade_cp_lp_name: 'Link Puerto Rico (Co-Founder)',
    arcade_cp_lp_metric: '100+ Community Systems & Satellite Networks Restored',
    arcade_cp_st_name: 'Stanford University',
    arcade_cp_st_metric: 'Stanford University Innovation Fellow (Design Thinking)',
    arcade_cp_up_name: 'Univ. Politécnica PR',
    arcade_cp_up_metric: 'B.S. in Computer Engineering, in progress · 4.0 GPA',
    arcade_toast_shield_title: '⚡ CHRONO SHIELD RECHARGED!',
    arcade_toast_shield_desc: 'Shield integrity restored to {lives} of 4',
    arcade_toast_era_title: '⚡ MAXIMUM GROWTH VELOCITY ACHIEVED!',
    arcade_toast_era_desc: 'Entering Temporal Era {era} ({mult}x Multiplier Active)',
    arcade_debrief_kicker: 'TEMPORAL MISSION DEBRIEF',
    arcade_debrief_victory_title: 'GREAT SCOTT! MAXIMUM GROWTH VELOCITY ACHIEVED!',
    arcade_debrief_victory_sub: 'All corporate and academic milestones unlocked: Money Group, Red Ventures (edX), Viva Advertising, Link PR, Stanford, and UPPR 4.0 GPA.',
    arcade_debrief_loss_title: 'TEMPORAL DISPLACEMENT COLLAPSED',
    arcade_debrief_loss_sub: 'Chrono Shields depleted! Re-ignite the Flux Capacitor to restore +200% creative velocity.',
    arcade_debrief_score_key: 'TOTAL EXPERIENCES SYNTHESIZED',
    arcade_debrief_class_key: 'MAKER CLASSIFICATION',
    arcade_debrief_class_val: 'Creative Technologist · Frontier Prototyper',
    arcade_debrief_note: 'Fabián engineered this entire Back to the Future DeLorean 3D simulation, physical shaders, procedural Web Audio synth, and delta-time game loop. Ready to hire a visionary who builds the impossible?',
    arcade_debrief_play_again: 'Engage Time Circuits Again',
    arcade_debrief_hire: 'Hire Fabián / Interview',
    arcade_debrief_exit: 'Return to Executive Portfolio',
    arcade_webgl_title: 'WebGL Acceleration Unavailable',
    arcade_webgl_desc: 'Cyber Growth Racer 3D requires a hardware or software WebGL context. Enable WebGL in your browser settings or exit back to the portfolio.',
    arcade_sr_88mph: '88 miles per hour reached. Time circuits active.',
    arcade_sr_shield_hit: 'Shield impact. {lives} of 4 Chrono Shields remaining.',
    arcade_sr_paused: 'Game paused.',
    arcade_sr_resumed: 'Game resumed.',
    arcade_sr_sound_on: 'Engine synthesizer audio enabled.',
    arcade_sr_sound_off: 'Engine synthesizer audio muted.',
    arcade_sr_gameover: 'Run ended. Final score: {score} experiences synthesized in Era {era}.',

    // NovuWorks Quantum Particle Matrix
    ep_kicker: 'CREATIVE COMPUTING & GRAPHICS ENGINEERING',
    ep_status_live: 'LIVE',
    ep_status_paused: 'PAUSED · STATIC',
    ep_title: 'NovuWorks Quantum Particle Matrix',
    ep_desc: 'Minimalist procedural particle constellation inspired by the NovuWorks emblem. Hover, tap, or warp the particle field to experience real-time spring physics, harmonic wave drift, and dynamic filament connections.',
    ep_toolbar_label: 'Particle matrix controls',
    ep_group_sim: 'Particle simulation',
    ep_group_view: '3D mode',
    ep_btn_warp: 'Pulse Energy',
    ep_btn_warp_title: 'Emit kinetic shockwave across particle matrix',
    ep_btn_palette: 'Palette',
    ep_btn_palette_title: 'Cycle color spectrum (Novu Signature / Champagne Gold / Cyber Emerald)',
    ep_btn_pause: 'Pause Motion',
    ep_btn_pause_title: 'Pause or resume particle matrix motion',
    ep_btn_3d: 'Full 3D Visualizer',
    ep_btn_3d_title: 'Launch Fullscreen 3D Spatial Visualizer Mode',
    ep_canvas_hint: 'Touch or drag anywhere to perturb the field · Click for kinetic shockwave',
    ep_canvas_label_live: 'Interactive NovuWorks NW monogram particle constellation, animating in {palette} palette',
    ep_canvas_label_paused: 'NovuWorks NW monogram particle constellation, paused in {palette} palette',
    ep_palette_novu: 'Novu Signature',
    ep_palette_gold: 'Champagne Gold',
    ep_palette_emerald: 'Cyber Emerald',
    ep_sr_warp: 'Kinetic shockwave emitted across the particle matrix.',
    ep_sr_warp_paused: 'Particle matrix motion is paused. Turn off Pause Motion to animate shockwaves.',
    ep_sr_palette: 'Particle palette changed to {palette}.',
    ep_sr_paused: 'Particle matrix motion paused.',
    ep_sr_resumed: 'Particle matrix motion resumed.',

    // Spatial Immersion & Geodesic Telemetry HUD
    spatial_gyro_readout: 'Spatial {roll}° / {pitch}°',
    spatial_gyro_aria: 'Spatial orientation: roll {roll} degrees, pitch {pitch} degrees',
    spatial_gps_local: 'San Juan',
    spatial_gps_local_aria: 'San Juan, Puerto Rico',
    spatial_gps_distance: '{miles} mi to San Juan ({bearing}° {cardinal})',
    spatial_gps_tooltip: 'Great-Circle Distance: {miles} miles ({km} km) · Heading: {bearing}° {cardinal} · Theoretical Fiber Transit: ~{latency}ms. Click to recalculate via GPS.',
    spatial_gps_aria: '{miles} miles ({km} kilometers) to San Juan, heading {bearing} degrees {cardinal}, theoretical fiber transit {latency} milliseconds',

    // Document, Landmarks, Header & Modal Accessibility
    page_title: 'Fabián Vélez Vicente — Creative Technologist, AI Product Leader & Systems Architect',
    skip_to_main: 'Skip to main content',
    nav_primary_label: 'Primary',
    nav_drawer_label: 'Quick access drawer',
    brand_home_aria: 'Fabián Vélez Vicente Home',
    brand_role_tagline: 'Creative Technologist · Frontier Experiments',
    loading_progress_aria: 'Initializing Novu Works 3D portfolio experience',
    pts_dialog_aria: 'Project Subsystem Transition Gateway',
    tools_aria: 'Tools · Open interactive creative tech utilities',
    tools_title: 'Open Interactive Creative Tech Utilities (Event Deduplication Lab, Synthesis Simulator, Resume Export)',
    status_available_title: 'Available for Creative Technologist & Frontier Experiments Roles',
    pr_roots_aria: 'San Juan, PR · Puerto Rico heritage, click for Coquí chime',
    pr_roots_title: 'San Juan, Puerto Rico (18.4655° N, 66.1057° W) · Click for Coquí chime & live atmospheric report',
    visualizer_aria: 'View 3D · Background visualization',
    visualizer_title: 'View 3D Background Visualization (Zen Mode · Press ESC to exit)',
    theme_aria: 'Theme · Toggle dark and light mode',
    theme_title: 'Switch Theme (Dark / Light)',
    cmd_aria: 'Search ⌘K · Open command palette',
    audio_aria: 'Sound · Toggle tactile audio effects',
    audio_title: 'Unmute Tactile Audio (Muted by Default)',
    menu_aria: 'Menu · Toggle quick access drawer',
    menu_title: 'Open Quick Access Menu',
    nav_drawer_desc_core: 'Creative Thesis & Prototypes',
    nav_drawer_desc_cases: 'Money Group · edX · Viva · Link PR',
    nav_drawer_desc_projects: 'Interactive Experiments',
    nav_drawer_desc_planner: 'Orchestration & Telemetry',
    nav_drawer_desc_dossier: 'Verified Resume & Craft',
    nav_drawer_desc_intel: 'Creative AI & Research',
    nav_drawer_subdomains: 'LAUNCH PLATFORM SHOWCASES:',
    nav_drawer_lang: 'Language (EN / ES)',
    portal_kicker: 'SECONDARY SCREEN',
    portal_tag: 'FULLSCREEN 3D ATELIER',
    portal_title: 'NovuWorks 3D Sculpture Studio',
    portal_desc: 'Separated from the reading experience into a dedicated full-screen interactive space. 360° orbit rotation, 3D particle monogram morphing, and tactile audio chime.',
    portal_launch_btn: 'Launch 3D Secondary Screen (ESC to Exit) →',
    viz_hud_aria: '3D Background Visualization Controls',
    viz_title: '3D SPATIAL ENGINE · IMMERSIVE VIEW',
    viz_subtitle: 'Three.js WebGL · Drag to Orbit · Scroll to Zoom',
    viz_morph_group_aria: 'Select 3D Sculpture Morph',
    viz_audio_aria: 'Toggle Soundscape',
    viz_coqui_aria: 'Puerto Rico Coquí Chime',
    viz_exit_btn: 'Show Portfolio',
    viz_exit_aria: 'Show Portfolio · Exit 3D visualizer',
    viz_exit_title: 'Restore Portfolio View (Shortcut: ESC)',
    modal_close_aria: 'Close dialog',
    survey_close_aria: 'Close onboarding survey',
    chat_close_aria: 'Close chat dialog',
    chat_close_title: 'Close (ESC)',
    chat_channels_aria: 'Select communications channel',
    floating_wa_aside_aria: 'Direct WhatsApp concierge',
    floating_wa_btn_title: 'Chat directly with Fabián on WhatsApp',
    floating_wa_close_aria: 'Dismiss chat concierge',
    floating_wa_close_title: 'Dismiss',
    gh_skeleton_region_aria: 'Loading GitHub Codebase Radar',
    gh_skeleton_progress_aria: 'Loading GitHub repositories and telemetry',
    sr_opens_new_tab: ' (opens in a new tab)',
    res_print_title: 'Print or Save as PDF',
    res_copy_title: 'Copy text resume to clipboard',
    res_download_title: 'Download Official PDF Resume',
    rec_copy_title: 'Copy ATS pre-formatted sourcing notes',
    coqui_kicker_title: 'Hecho en Puerto Rico (Click for Coquí chime)',
    colophon_title: 'Sol de Jayuya · Click for Coquí chime',
    dossier_proj_sub: 'Agentic LLM orchestration, WebRTC Daltonization, human-centric financial clarity, and tactile Web NFC hardware.',
    dossier_particle_btn: '✦ NovuWorks Particle Matrix',
    dossier_particle_title: 'Inspect Interactive NovuWorks Particle Matrix & 3D Visualizer',

    // Live Behavioral Synthesis & Agent Terminal
    revops_kicker: 'ENGINEERING CANVAS · TELEMETRY & AGENT ORCHESTRATION',
    revops_heading: 'Live Behavioral Synthesis & Agent Terminal',
    revops_sub: "Inspect and run the SQL synthesis queries, Python health models, and frontier tool-calling agents that power Fabián's interactive experiences.",
    revops_tablist_aria: 'Behavioral synthesis runtimes',
    revops_run_btn: 'Run Synthesis',
    revops_running_btn: 'Executing...',
    revops_executed_btn: 'Executed in {time}',
    revops_copy_btn: 'Copy Code',
    revops_copied_btn: 'Copied',
    revops_copy_failed_btn: 'Copy Failed',
    revops_code_region_aria: 'Source code for {title}',
    revops_metric_scope: 'DATASET SCOPE',
    revops_metric_speed: 'EXECUTION SPEED',
    revops_metric_fidelity: 'SIGNAL FIDELITY',
    revops_metric_impact: 'HUMAN IMPACT',
    revops_output_heading: 'Live Synthesis Output (Sample Telemetry)',
    revops_sr_executed: '{label} executed in {time}. Sample telemetry refreshed.',
    revops_sr_copied: 'Copied code for {title} to clipboard.',
    revops_sr_copy_failed: 'Could not copy code for {title}. Select and copy manually.',

    // Command Palette (Cmd/Ctrl + K)
    cmdp_dialog_aria: 'Command Palette',
    cmdp_input_placeholder: 'Type a command or search (e.g. "hire", "planner", "tesla")...',
    cmdp_input_aria: 'Search commands',
    cmdp_close_aria: 'Close command palette (ESC)',
    cmdp_results_aria: 'Available commands',
    cmdp_footer_navigate: 'to navigate',
    cmdp_footer_execute: 'to execute',
    cmdp_footer_dismiss: 'to dismiss',
    cmdp_empty: 'No matching commands found.',
    cmdp_count_one: '1 command available.',
    cmdp_count_many: '{count} commands available.',
    cmdp_cat_recruiter: 'Recruiter & Careers',
    cmdp_cat_direct: 'Direct Connection',
    cmdp_cat_shipped: 'Shipped Systems',
    cmdp_cat_subdomain: 'Live Subdomain App',
    cmdp_cat_productivity: 'Productivity Tool',
    cmdp_cat_leadership: 'Thought Leadership',
    cmdp_cat_personalization: 'Personalization',
    cmdp_cat_tools: 'Interactive Tools',
    cmdp_cat_easter_egg: 'Interactive Easter Egg',
    cmdp_cat_language: 'Language / Idioma',
    cmdp_cat_appearance: 'Appearance',
    cmdp_cat_telemetry: 'Telemetry & HUD',
    cmdp_cat_graphics: '3D Graphics',
    cmdp_cat_audio: 'Audio',
    cmdp_cat_culture: 'Culture & Heritage',
    cmdp_cat_contact: 'Contact',
    cmdp_cat_disciplines: 'Disciplines',
    cmdp_title_hire: 'Hire Fabian Velez / View Executive Dossier',
    cmdp_title_whatsapp: "Let's Chat: Direct WhatsApp & Executive Communications",
    cmdp_title_projects: 'View Shipped Systems & Live Subdomains (*.novu.works)',
    cmdp_title_bizpay: 'Launch BizPay (bizpay.novu.works) — Human-Centric Financial Clarity & Operations',
    cmdp_title_picta: 'Launch Picta (picta.novu.works) — Assistive CVD WebGL Camera & Daltonization',
    cmdp_title_nfc: 'Launch NFC Platform (nfc.novu.works) — Tactile Physical-Digital Web NFC Bridge',
    cmdp_title_hackea: 'Launch Hackea PR (hackea.novu.works) — Civic Innovation & Hackathon Platform',
    cmdp_title_jobhelper: 'Launch JobHelper (jobhelper.novu.works) — Autonomous LLM Career Coach & Tool-Calling',
    cmdp_title_planner: 'Open Interactive Prototype & Architecture Scoper',
    cmdp_title_feed: 'Open Frontier Pulse & Live Creative AI Radar',
    cmdp_title_survey: 'Tailor Portfolio Experience (Creative Lens Selector)',
    cmdp_title_tools_suite: 'Open Interactive Maker Utilities (Event Deduplication, Synthesis Simulator, JSON Resume)',
    cmdp_title_tools_capi: 'Visitor Tool: First-Party Event Deduplication & Clean URL Builder',
    cmdp_title_tools_roas: 'Visitor Tool: Interactive Prototype Velocity & Impact Simulator',
    cmdp_title_tools_ats: 'Visitor Tool: Structured JSON Resume & schema.org Export',
    cmdp_title_tools_telemetry: 'Visitor Tool: Live Edge POP Latency & Client Hardware Diagnostics',
    cmdp_title_lens_growth: 'Tailor Lens: Interactive Storytelling & Synthesis (edX, Viva Studio)',
    cmdp_title_lens_ai: 'Tailor Lens: Frontier Models & Agentic Prototypes (OpenAI, Claude, Tool-Calling)',
    cmdp_title_lens_data: 'Tailor Lens: Behavioral Telemetry & Synthesis (40M+ Databricks Sessions, SQL)',
    cmdp_title_lens_leadership: 'Tailor Lens: Physical Computing & Civic Resilience (WebRTC, Web NFC, 4.0 GPA)',
    cmdp_title_lens_master: 'Tailor Lens: All-Round Master View (Holistic Overview)',
    cmdp_title_arcade: 'Play Cyber Growth Racer (3D Easter Egg Game)',
    cmdp_title_lang_es: 'Switch Language to Spanish / Cambiar a Español',
    cmdp_title_lang_en: 'Switch Language to English / Cambiar a Inglés (Default)',
    cmdp_title_theme_toggle: 'Toggle Dark / Light Theme',
    cmdp_title_theme_light: 'Switch to Light Theme',
    cmdp_title_theme_dark: 'Switch to Dark Theme',
    cmdp_title_theme_system: 'Reset Theme to System Default (Auto)',
    cmdp_title_tesla: 'Toggle Executive Telemetry & Systems HUD (Tesla Viewport)',
    cmdp_title_visualizer: 'View 3D Background Visualization (Zen Mode / Canvas View)',
    cmdp_title_morph: 'Cycle 3D Morph (Monogram → Topology → Quantum Core)',
    cmdp_title_audio: 'Toggle Ambient Focus Soundscape',
    cmdp_title_mute: 'Toggle Master Audio Mute',
    cmdp_title_coqui: 'Chime Puerto Rico Coquí (Authentic Island Two-Tone Sound)',
    cmdp_title_contact: 'Email Fabian directly ({email})',
    cmdp_mail_subject: "Executive Inquiry - Let's Chat",
    cmdp_toast_ambient_on: 'Focus Ambient Audio: ON',
    cmdp_toast_ambient_off: 'Focus Ambient Audio: OFF',
    cmdp_toast_muted: 'Audio Muted',
    cmdp_toast_unmuted: 'Audio Enabled',
    cmdp_toast_coqui: '🇵🇷 San Juan, Puerto Rico · 18°28′N 66°06′W · Puerto Rico Heritage',

    // Interactive Prototype & Architecture Scoper
    planner_badge: 'Creative Lab Scoper',
    planner_title: 'Interactive Prototype & Architecture Scoper',
    planner_desc: 'Configure your creative technology pillars to scope prototype topology, iteration velocity, and engineering orchestration.',
    planner_presets_label: 'Templates:',
    planner_preset_b2b_revops: 'Frontier AI Prototype & Tool-Calling Lab',
    planner_preset_ai_automation: 'Interactive WebGL & Computer Vision Experience',
    planner_preset_enterprise_analytics: 'Behavioral Synthesis & Discovery Engine',
    planner_stage_label: 'Company Stage & Scope',
    planner_stage_seed_label: 'Pre-Seed / Seed',
    planner_stage_seed_sub: 'Fast MVP & Launch',
    planner_stage_series_a_label: 'Series A / Growth',
    planner_stage_series_a_sub: 'Scale & Reliability',
    planner_stage_enterprise_label: 'Enterprise / Scale',
    planner_stage_enterprise_sub: 'Optimization & FinOps',
    planner_pillars_label: 'Select Consulting & Technical Pillars',
    planner_pillar_count: '({count} of {total} selected)',
    planner_pillar_growth: 'Interactive Storytelling & Discovery',
    planner_pillar_data: 'Behavioral Synthesis & Data Canvas',
    planner_pillar_crm: 'Human-in-the-Loop Signal Synthesis',
    planner_pillar_ai: 'Frontier Models & Orchestration',
    planner_pillar_seo: 'Knowledge Discovery & Learning UX',
    planner_pillar_systems: 'Creative Computing & Physical-Digital Systems',
    planner_pillar_governance: 'Universal Accessibility & Craft',
    planner_pillar_fellowship: 'Stanford Design Thinking & Civic Impact',
    planner_metric_velocity_kicker: 'Deployment Velocity',
    planner_metric_velocity_sub: 'Faster sprint delivery',
    planner_metric_savings_kicker: 'Est. Annual Value',
    planner_metric_savings_sub: 'Saved in infra & manual ops',
    planner_metric_timeline_kicker: 'Target Schedule',
    planner_metric_timeline_weeks: '{weeks} Weeks',
    planner_metric_timeline_sub: 'From kickoff to production',
    planner_metric_sla_kicker: 'Architecture Target',
    planner_metric_sla_sub: 'Zero single points of failure',
    planner_blueprint_title: 'System Architecture Topology (Interactive Blueprint)',
    planner_copy_btn: 'Copy Architectural Spec',
    planner_copied: 'Copied',
    planner_copy_failed: 'Copy failed',
    planner_cta_btn: 'Prototype This Architecture with Fabián',
    planner_cta_subject: 'Creative Prototype Architecture Inquiry - Fabian Velez',
    planner_guarantee_note: '8+ years · 80+ founders mentored · Trujillo Alto, PR & Remote',
    planner_more_pillars: '(+{count} more)',
    planner_diagram_client: '[ Client Traffic & Touch Interfaces · {stage} ]',
    planner_diagram_edge_note: '▼ (Edge Caching, Security & Sub-50ms Routing)',
    planner_diagram_cdn: '[ Cloudflare / Global Anycast CDN ]',
    planner_diagram_apps: '[ Edge SSR App ]    [ High-Concurrency API ]',
    planner_diagram_infra: '[ Resilient Infrastructure & AI Orchestration ]',
    planner_diagram_services: '├── Containerized Microservices ({pillars})',
    planner_diagram_webhooks: '├── Real-Time Webhook Fabric & Event Brokers',
    planner_diagram_vector: '└── Vector Index & LLM Safety Guards',
    planner_diagram_storage: '[ Scalable Storage Layer ]',
    planner_diagram_db: '└── PostgreSQL + Multi-region Replicas ({sla} SLA)',
    planner_blueprint_sr: 'Four-tier system architecture for {stage} covering {pillars}: Client touch interfaces route through Cloudflare global CDN to Edge SSR and high-concurrency APIs, then into containerized microservices, webhook event brokers, and vector/LLM safety guards, backed by multi-region PostgreSQL targeting {sla} SLA.',
    planner_sr_stage: 'Stage set to {stage}: {velocity} velocity, ${savings} estimated annual value, {weeks} weeks schedule.',
    planner_sr_preset: 'Applied {preset} template: {count} pillars selected, {velocity} velocity, ${savings} estimated annual value.',
    planner_sr_min_pillar: 'At least one technical pillar must remain selected.',
    planner_sr_pillar_added: '{pillar} selected: {count} pillars active, {velocity} velocity, ${savings} estimated annual value.',
    planner_sr_pillar_removed: '{pillar} deselected: {count} pillars active, {velocity} velocity, ${savings} estimated annual value.',
    planner_md_header: '# NOVU WORKS — ARCHITECTURAL SPECIFICATION & BLUEPRINT',
    planner_md_prepared: 'Prepared by: Fabián Vélez Vicente (Technical Consultant & Senior Software Engineer)',
    planner_md_scope: 'Scope: {stage} ({stageId}) Engineering Roadmap',
    planner_md_pillars: 'Selected Pillars ({count}): {pillars}',
    planner_md_value_heading: 'PROJECTED VALUE & IMPACT:',
    planner_md_velocity: '• Delivery Velocity:   {velocity}',
    planner_md_savings: '• Est. Annual Savings: ${savings}',
    planner_md_timeline: '• Delivery Timeline:   {weeks} Weeks',
    planner_md_sla: '• Target SLA:          {sla}',
    planner_md_topology: 'SYSTEM TOPOLOGY:',
    planner_md_contact: 'Contact: {email} | {website}',
    planner_md_footer: 'Novu Works · Trujillo Alto, PR · Remote Worldwide',

    // Tesla Executive Cockpit HUD
    tesla_hud_title: 'Tesla Executive Cockpit Dashboard',
    tesla_os_tag: 'TELEMETRY OS · 2026',
    tesla_fsd_label: 'EXECUTIVE HUD · LIVE',
    tesla_clock_zone: 'AST · Trujillo Alto, PR',
    tesla_gps_hq: '0 mi away (HQ)',
    tesla_gps_distance: '{miles} mi away ({cardinal})',
    tesla_batt_default: '98% Charged',
    tesla_batt_charging: '{pct}% Charged (Charging)',
    tesla_batt_discharging: '{pct}% Charged (Discharging)',
    tesla_batt_range: '310 mi range',
    tesla_exit_btn: 'EXIT COCKPIT',
    tesla_exit_title: 'Exit Tesla Fullscreen HUD (ESC)',
    tesla_exit_aria: 'Exit Cockpit (Tesla HUD)',
    tesla_panel_about_title: 'EXECUTIVE TELEMETRY · FABIÁN VÉLEZ',
    tesla_degree_badge: 'B.S. COMP ENG (IN PROGRESS) · 4.0 GPA',
    tesla_gauge_label: 'Interactive Systems & Stories',
    tesla_cluster_agents_lbl: 'Frontier Agent Workflows',
    tesla_cluster_agents_sub: 'Money Group (Tool-Calling)',
    tesla_cluster_ga4_lbl: 'Reporting reconciliation',
    tesla_cluster_ga4_sub: 'Red Ventures (edX)',
    tesla_cluster_picta_lbl: 'WebRTC & WebGL',
    tesla_cluster_picta_sub: 'Sensory & Assistive Craft',
    tesla_cluster_sessions_lbl: 'Sessions covered',
    tesla_cluster_sessions_sub: 'SQL and Python in Databricks',
    tesla_bio_title: 'Creative Technologist · Frontier Prototypes · Interactive Experiences',
    tesla_bio_auth: 'US Citizen (Born in Puerto Rico · No Visa Sponsorship Required)',
    tesla_bio_summary: 'Operating at the nexus of storytelling, human-centric design, and frontier AI orchestration. Stanford University Innovation Fellow (UIF) and Computer Engineering student (4.0 GPA).',
    tesla_pedal_brief: '60s Maker Brief',
    tesla_pedal_wa: 'WhatsApp Direct',
    tesla_pedal_pdf: 'Executive PDF',
    tesla_panel_spatial_title: '6DoF ARTIFICIAL HORIZON & DYNAMICS',
    tesla_gyro_active: 'GYRO ACTIVE',
    tesla_gyro_live: '6DoF GYRO LIVE',
    tesla_gyro_cursor: 'CURSOR PARALLAX',
    tesla_readout_pitch: 'PITCH (X)',
    tesla_readout_roll: 'ROLL (Y)',
    tesla_readout_g: 'INERTIAL G',
    tesla_sys_databricks_name: 'Databricks SQL Engine',
    tesla_sys_databricks_status: '40M+ Sessions Queryable · Operational',
    tesla_sys_agents_name: 'Agentic Workflows (Claude/GPT)',
    tesla_sys_agents_status: '20+ Tool-Calling Agents · Autonomous',
    tesla_sys_sensory_name: 'Sensory WebRTC & Web NFC',
    tesla_sys_sensory_status: 'Shaders & NTAG215 Hardware Active',
    tesla_sys_i18n_name: 'Bilingual Internationalization',
    tesla_sys_i18n_status: 'EN & ES Live · UTF-8 Binary Stream Active',
    tesla_panel_news_title: 'LIVE FRONTIER RADAR & RESEARCH',
    tesla_refresh_title: 'Refresh Live News Stream',
    tesla_sync_idle: 'Sync',
    tesla_sync_busy: 'Syncing...',
    tesla_tablist_aria: 'Live Frontier Radar Topics',
    tesla_topic_all: 'All Signals',
    tesla_topic_ai: 'Frontier AI',
    tesla_topic_growth: 'Interactive Design',
    tesla_topic_tech: 'Creative Code',
    tesla_news_live_source: 'Hacker News Live',
    tesla_news_live_summary: 'Trending discussion with {points} points and {comments} engineer comments.',
    tesla_news_badge_live: 'LIVE STREAM',
    tesla_news_badge_curated: 'CURATED ARCHIVE',
    tesla_news_no_matches: 'No live matches for {topic} — showing curated signal archive.',
    tesla_news_http_error: 'Live radar returned HTTP {status} — showing curated signal archive.',
    tesla_news_offline: 'Showing curated signal archive (live radar offline).',
    tesla_status_opened: 'Tesla Executive Cockpit opened. Press Escape to exit.',
    tesla_toast_closed: '✓ Tesla Cockpit Closed · Standard Viewport Restored',
    tesla_status_synced: '{topic} radar synced with {count} signals.',
    tesla_status_curated: '{topic} showing {count} curated signals.',
    tesla_time_just_now: 'Just now',
    tesla_time_sec: '{n}s ago',
    tesla_time_min: '{n}m ago',
    tesla_time_hr: '{n}h ago',
    tesla_time_day: '{n}d ago',

    // Intel Feed / Lab Notes & Frontier Pulse
    intel_kicker: 'CREATIVE TECHNOLOGY LAB NOTES & FRONTIER PULSE',
    intel_live_badge: 'Live Feed Active',
    intel_heading: 'Frontier Experiments & Creative Tech Notes',
    intel_subtitle: 'An open notebook of interactive prototyping playbooks, frontier model tool-calling architectures, sensory WebGL/WebRTC experiments, and live research signals.',
    intel_adv_title: 'THE OPEN NOTEBOOK ADVANTAGE',
    intel_adv_tag: '100% Craft · 0% Noise',
    intel_adv_1_strong: 'Working Prototypes First:',
    intel_adv_1_body: 'Open-source architectures and interactive sandboxes instead of surface-level buzzwords.',
    intel_adv_2_strong: 'Executable Code & Shaders:',
    intel_adv_2_body: 'Real Databricks SQL synthesis, GLSL Daltonization matrices, and TypeScript agents rendered natively.',
    intel_adv_3_strong: 'Direct Maker Access:',
    intel_adv_3_body: 'Instant collaboration and creative brainstorming with zero gatekeeping.',
    intel_adv_4_strong: 'Live Research Signals:',
    intel_adv_4_body: 'Continuous telemetry across frontier LLMs, WebGPU/WebGL graphics, and assistive computing.',
    intel_pulse_label: 'LIVE FRONTIER PROTOTYPE TELEMETRY:',
    intel_pulse_region_aria: 'Live Frontier Prototype Telemetry',
    intel_linkedin_region_aria: 'LinkedIn Verified Stream',
    intel_linkedin_verified_title: 'LinkedIn Verified Profile',
    intel_linkedin_mirror_active: 'Live LinkedIn Feed Mirror Active',
    intel_linkedin_headline: 'Creative Technologist · Frontier AI Prototypes & Interactive Experiences · 8+ Years',
    intel_linkedin_network_label: 'Maker & Research Network',
    intel_linkedin_location: 'Trujillo Alto, PR (US Remote)',
    intel_linkedin_connect_btn: 'Connect on LinkedIn',
    intel_linkedin_connect_title: 'Open Fabian\'s LinkedIn profile in a new tab',
    intel_stream_aria: 'Fabián\'s Creative Technology Feed',
    intel_filter_group_aria: 'Filter lab notes by topic',
    intel_filter_all: 'All Lab Notes ({count})',
    intel_filter_frontier: 'Frontier Models',
    intel_filter_design: 'Human-Centric Design',
    intel_filter_tools: 'Tool-Calling',
    intel_filter_synthesis: 'Synthesis',
    intel_search_label: 'Search creative technology notes, SQL, and prototypes',
    intel_search_placeholder: 'Search prototypes, shaders, SQL, agents...',
    intel_search_clear_aria: 'Clear search query',
    intel_empty_title: 'No matching playbooks found',
    intel_empty_desc: 'Try clearing your search query or selecting "All Lab Notes".',
    intel_empty_reset_btn: 'Reset Filters',
    intel_verified_nw_title: 'Novu Works Verified',
    intel_verified_track_title: 'Verified Track Record',
    intel_post_linkedin_title: 'Mirrored from Fabian\'s verified LinkedIn feed',
    intel_post_linkedin_badge: 'LinkedIn Post',
    intel_post_expand_btn: 'Read Full Playbook & Code',
    intel_post_collapse_btn: 'Collapse Full Playbook',
    intel_react_insightful_label: 'Insight',
    intel_react_insightful_title: 'Insightful Framework',
    intel_react_applaud_label: 'Applaud',
    intel_react_applaud_title: 'Applaud Execution',
    intel_react_scale_label: 'Scale',
    intel_react_scale_title: 'Ready to Scale',
    intel_react_bookmarked_label: 'Save',
    intel_react_bookmarked_title: 'Bookmark Insight',
    intel_action_linkedin_label: 'LinkedIn',
    intel_action_linkedin_title: 'View & discuss on LinkedIn',
    intel_action_copy_label: 'Copy',
    intel_action_copy_title: 'Copy clean playbook text to clipboard',
    intel_action_copied_label: 'Copied',
    intel_action_copy_failed_label: 'Copy failed',
    intel_action_discuss_label: 'Discuss with Fabián',
    intel_action_discuss_title: 'Discuss this playbook directly with Fabián',
    intel_discuss_subject_prefix: 'Strategic Discussion:',
    intel_copy_byline: 'By Fabián Vélez Vicente ({badge})',
    intel_copy_footer: 'Read more frameworks at https://novu.works',
    intel_sidebar_aria: 'Real-Time Creative Technology News and Telemetry',
    intel_radar_badge: 'LIVE FRONTIER RADAR',
    intel_radar_heading: 'Creative AI & Systems Stream',
    intel_radar_synced: 'Synced: {time}',
    intel_radar_curated: 'Curated: {time}',
    intel_radar_refresh_title: 'Fetch latest live Frontier AI & Creative Tech updates',
    intel_radar_sync_btn: 'Sync API',
    intel_radar_syncing_btn: 'Syncing...',
    intel_radar_tablist_aria: 'Live Frontier Radar Topics',
    intel_radar_topic_growth: 'Design',
    intel_radar_stream_growth: 'Interactive Design Stream',
    intel_radar_topic_ai: 'Frontier AI',
    intel_radar_stream_ai: 'Frontier AI & Agents Stream',
    intel_radar_topic_data: 'Synthesis',
    intel_radar_stream_data: 'Behavioral Synthesis Stream',
    intel_radar_topic_tech: 'WebGL/Code',
    intel_radar_stream_tech: 'Creative Coding & WebGL Stream',
    intel_radar_loading_aria: 'Syncing Live Frontier AI and Creative Tech stream',
    intel_news_live_source: 'Hacker News Live',
    intel_news_live_summary: 'Live trending discussion with {points} points and {comments} engineer comments.',
    intel_news_no_matches: 'No live Algolia stories matched "{topic}" — showing curated signal archive.',
    intel_news_http_error: 'Live stream unavailable (HTTP {status}) — showing curated signal archive.',
    intel_news_offline: 'Offline or API timeout — showing curated signal archive.',
    intel_time_recently: 'Recently',
    intel_time_just_now: 'Just now',
    intel_time_min: '{n}m ago',
    intel_time_hr: '{n}h ago',
    intel_time_day: '{n}d ago',
    intel_sla_badge: 'PROTOTYPE TELEMETRY',
    intel_sla_heading: 'Creative Subdomains & Runtime SLA',
    intel_sla_row1_name: 'JobHelper LLM Rubric Engine',
    intel_sla_row1_metric: '99.98% · 24ms',
    intel_sla_row2_name: 'Picta WebRTC Shader Lens',
    intel_sla_row2_metric: 'On-Device',
    intel_sla_row3_name: 'Databricks Delta Lake Synthesis',
    intel_sla_row3_metric: '142ms Execution',
    intel_sla_row4_name: 'Tocaito Web NFC Hardware Bridge',
    intel_sla_row4_metric: '<300ms Tap',
    intel_sla_row5_name: 'BizPay & Hackea Cloud Run Nodes',
    intel_sla_row5_metric: '100% Uptime',
    intel_nl_kicker: 'MONTHLY MAKER DISPATCH',
    intel_nl_title: 'The Creative Experiments Memo',
    intel_nl_desc: 'Open-source generative prototypes, tool-calling patterns, and human-centric interface experiments shared once a month.',
    intel_nl_email_label: 'Email address for monthly creative tech notes',
    intel_nl_email_hint: 'Format: you@example.com',
    intel_nl_email_placeholder: 'your.email@domain.com',
    intel_nl_email_error: 'Enter an email address in the format you@example.com.',
    intel_nl_error_icon_aria: 'Error',
    intel_nl_submit_btn: 'Subscribe',
    intel_nl_follow_linkedin: 'Follow on LinkedIn',
    intel_nl_mailto_subject: 'Creative Experiments Memo Subscription Request',
    intel_nl_mailto_body: 'Hi Fabián,\n\nPlease add {email} to the monthly Creative Experiments Memo.\n\nSent from novu.works',
    intel_nl_toast_opening: 'Static preview: opening email client to request Memo delivery for {email}',
    intel_nl_status_opening: 'Opening email client to request Creative Experiments Memo delivery for {email}.',
    intel_note_singular: 'lab note',
    intel_note_plural: 'lab notes',
    intel_status_filter_shown: 'Showing {count} {noun} for {topic}.',
    intel_status_search_matches: '{count} {noun} matching "{query}".',
    intel_status_search_all: 'Showing {count} {noun}.',
    intel_status_search_cleared: 'Search cleared. Showing {count} {noun}.',
    intel_status_filters_reset: 'Filters reset. Showing all {count} {noun}.',
    intel_status_reaction_added: '{label} reaction added. Total {count}.',
    intel_status_reaction_removed: '{label} reaction removed. Total {count}.',
    intel_toast_copy_ok: 'Playbook copied to clipboard',
    intel_status_copy_ok: 'Playbook copied to clipboard.',
    intel_toast_copy_fail: 'Clipboard permission unavailable in this browser context',
    intel_status_copy_fail: 'Clipboard permission unavailable in this browser context.',
    intel_toast_radar_synced: 'Live Frontier AI & Creative Tech radar synchronized',
    intel_status_radar_synced: '{topic} updated with {count} stories.',
    intel_toast_radar_empty: 'No live hits returned — displaying curated archive',
    intel_status_radar_empty: 'No live hits for {topic}; displaying {count} curated stories.',
    intel_toast_radar_offline: 'Live feed unreachable — displaying curated offline archive',
    intel_status_radar_offline: 'Live feed unreachable; displaying {count} curated archive stories.',

    // Toasts
    toast_lang_switched: 'Language switched to English (Default)',
  },

  es: {
    // Nav tabs
    intro_enter_btn: 'ENTRAR A LA EXPERIENCIA',
    intro_shortcut_hint: 'Presiona <kbd class="intro-kbd">ENTER</kbd> en cualquier momento para explorar',
    intro_kicker: 'NOVU.WORKS // EL CREADOR HÍBRIDO',
    intro_close: 'Cerrar',
    intro_headline: 'El Tecnólogo Creativo.<br /><span class="intro-gradient-text">Narrativa × Diseño × Tecnología de Frontera.</span>',
    intro_apply: 'Aplicar Enfoque y Continuar',
    intro_card_all_badge: 'CREADOR UNIFICADO',
    intro_card_all_title: 'El Creador Híbrido',
    intro_card_all_sub: 'Síntesis de Narrativa, Diseño y Código',
    intro_card_design_badge: 'DISEÑO HUMANO',
    intro_card_design_title: 'Diseño y Artesanía Sensorial',
    intro_card_design_sub: 'Shaders, UI Táctil y Accesibilidad',
    intro_card_marketing_badge: 'NARRATIVA Y SÍNTESIS',
    intro_card_marketing_title: 'Narrativa Interactiva',
    intro_card_marketing_sub: 'Más de 40 millones de sesiones, SQL y Python en Databricks',
    intro_card_eng_badge: 'ORQUESTACIÓN DE FRONTERA',
    intro_card_eng_title: 'Ingeniería de Computadoras',
    intro_card_eng_sub: '4.0 GPA, Becario Stanford e IA Agéntica',
    btn_3d_atelier: 'Estudio 3D',
    btn_replay_intro: '🎬 Repetir Introducción y Firma',
    sig_replay_btn: 'Repetir Firma',
    sig_verified_stamp: 'FIRMA CREATIVA VERIFICADA',
    intro_auth_stamp: 'TRUJILLO ALTO, PUERTO RICO · CIUDADANO DE EE. UU.',
    intro_dialog_label: 'Introducción Ejecutiva y Firma de Fabián Vélez Vicente',
    intro_enter_aria: 'Entrar a la Experiencia · Portafolio Novu Works',
    sig_kicker: 'FIRMA EJECUTIVA VERIFICADA',
    sig_geo: 'TRUJILLO ALTO, PR',
    sig_title: 'Tecnólogo Creativo · Ingeniería de Computadoras (4.0 GPA)',
    sig_cred_stanford: 'Becario de Innovación Stanford',
    sig_cred_alum: 'Exalumno de Money Group y Red Ventures',
    sig_cred_founder: 'Fundador de NovuWorks',
    sig_svg_label: 'Firma manuscrita auténtica de Fabián Vélez Vicente',
    sig_replay_title: 'Repetir animación caligráfica de la firma',
    sig_status_replaying: 'Repitiendo la firma manuscrita de Fabián Vélez Vicente.',
    sig_status_verified: 'Firma ejecutiva verificada de Fabián Vélez Vicente mostrada.',
    nav_overview: 'Portafolio',
    nav_cases: 'Proyectos destacados',
    nav_projects: 'Prototipos en Vivo',
    nav_ai_lab: 'Prototipos en Vivo',
    nav_planner: 'Arquitectura',
    nav_dossier: 'Experiencia',
    nav_intel: 'Notas de Lab',
    dock_nav_projects: 'Prototipos',
    dock_nav_ai: 'Prototipos',

    // Header controls
    tailor_tag: 'Enfoque',
    tools_label: 'Sandbox',
    status_available: 'Disponible',
    pr_roots_label: 'San Juan, PR',
    spatial_gyro_label: 'Giroscopio',
    visualizer_label: 'Ver 3D',
    theme_label: 'Tema',
    audio_label: 'Sonido',
    cmd_text_label: 'Buscar',
    menu_label: 'Menú',
    nav_drawer_controls: 'UTILIDADES Y CONFIGURACIÓN DEL TALLER:',
    tesla_label: 'HUD Telemetría',
    lang_btn_title: 'Cambiar idioma / Switch language (ES / EN)',

    // Hero Kicker
    hero_kicker_lead: 'TECNÓLOGO CREATIVO · NARRATIVA × DISEÑO × IA DE FRONTERA',
    hero_kicker_companies: 'MONEY GROUP · RED VENTURES (edX)',
    hero_kicker_degree: 'INGENIERÍA EN COMPUTADORAS (4.0 GPA)',
    hero_kicker_fellow: 'BECARIO STANFORD INNOVATION',
    hero_kicker_auth: 'Autorizado para trabajar en EE. UU. sin patrocinio',
    hero_kicker_pr: 'TRUJILLO ALTO, PUERTO RICO',

    // The Hybrid Trifecta Banner
    hybrid_badge_title: 'DONDE LA INTELIGENCIA DE FRONTERA SE ENCUENTRA CON EL MUNDO HUMANO',
    hybrid_badge_subtitle: 'Pensador creativo híbrido y creador práctico de sistemas construyendo prototipos, experiencias interactivas e historias que invitan a participar.',
    pill_trifecta: '✨ El Creador Unificado',
    pill_design: '🎨 Diseño Humano y Narrativa',
    pill_marketing: '🤖 Modelos de Frontera y Orquestación',
    pill_engineering: '⚡ Ingeniería de Computadoras (4.0 GPA)',

    // Hero Title & Lead
    hero_title: 'Tecnólogo creativo<br /><span class="editorial-serif">Productos de IA y analítica</span>',
    hero_resumes: 'Descarga un résumé (PDF en inglés)',
    resume_ai: 'Producto de IA',
    resume_data: 'Ciencia de decisiones',
    resume_pm: 'Gestión técnica de producto',
    hero_lead: '<strong>Money Group</strong> — Creé más de 20 flujos de trabajo con IA y colaboré con ingeniería en una herramienta para crear experiencias web interactivas.<br /><strong>Red Ventures (edX)</strong> — Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',

    // Hero Buttons
    btn_recruiter: 'Resumen para reclutadores',
    btn_cases: 'Casos de estudio',
    btn_projects: 'Prototipos interactivos',
    btn_ai_lab: 'Prototipos Interactivos y Subdominios',
    btn_resume_card: 'Résumé completo',
    btn_intel: 'Notas del laboratorio',
    btn_view_bg: 'Ver Fondo 3D',
    btn_lets_chat: 'Contáctame',

    // Shipped Systems & Subdomains Showcase
    projects_kicker: 'NOVU WORKS',
    projects_title: 'Proyectos interactivos',
    projects_sub: 'Explora herramientas que desarrollé para quienes buscan empleo, pequeños negocios y organizaciones comunitarias.',
    featured_subdomains_kicker: 'EL CONCEPTO · LA TECNOLOGÍA · EL IMPACTO HUMANO',
    featured_subdomains_title: 'Prototipos Interactivos en Subdominios en Vivo',
    featured_subdomains_sub: 'Experimentos de tecnología creativa desarrollados por Fabián—estructurados en torno a El Concepto, La Tecnología y El Impacto.',
    view_all_projects_btn: 'Explorar Todos los Prototipos',

    // Executive Chat & Communications Suite (WhatsApp + Direct Email)
    chat_header_badge: 'Tecnólogo Creativo y Creador',
    chat_status_online: '🟢 WhatsApp Directo · Suele responder en minutos',
    chat_status_email: '✉️ Bandeja Directa · Respuesta en menos de 2 horas',
    chat_tab_wa_title: 'Chat en Vivo de WhatsApp',
    chat_tab_wa_sla: 'Instantáneo',
    chat_tab_wa_sub: 'Móvil directo · Responde en minutos',
    chat_tab_email_title: 'Correo Directo',
    chat_tab_email_sla: '< 2h SLA',
    chat_tab_email_sub: 'Bandeja prioritaria',
    chat_starters_title: 'ELIGE UN TEMA DE CONVERSACIÓN (ABRE WHATSAPP DIRECTO):',
    chat_custom_title: 'O ESCRIBE UN MENSAJE PERSONALIZADO:',
    chat_btn_send_wa: 'Abrir en WhatsApp',
    chat_nudge_to_email_text: '¿Prefieres correspondencia formal por escrito?',
    chat_nudge_to_email_btn: 'Cambiar a Correo Directo →',
    chat_email_card_label: 'BANDEJA OFICIAL',
    chat_email_verified_tag: '✓ Verificado',
    chat_email_response_sla: '⚡ Respuesta típica en menos de 2 horas',
    chat_btn_copy_email: 'Copiar Correo',
    chat_btn_open_mailto: 'Abrir Cliente de Correo',
    chat_email_starters_title: 'ELIGE UNA PLANTILLA DE CORREO:',
    chat_email_composer_title: 'O REDACTA UN BORRADOR DE CORREO:',
    chat_btn_send_email: 'Enviar con Cliente de Correo',
    chat_btn_send_gmail: 'Redactar en Gmail Web',
    chat_nudge_to_wa_text: '¿Necesitas una respuesta inmediata?',
    chat_nudge_to_wa_btn: 'Cambiar a WhatsApp en Vivo →',
    chat_alt_phone_label: 'Teléfono Directo / SMS',
    chat_alt_linkedin_label: 'LinkedIn InMail',
    chat_alt_title: 'OTROS CANALES DIRECTOS:',
    chat_floating_title: 'Chatea con Fabián',
    chat_floating_sub: 'WhatsApp y Correo',
    chat_copy_email_title: 'Copiar correo electrónico al portapapeles',
    chat_gmail_web_title: 'Abrir directamente en Gmail Web',
    chat_btn_copied: '✓ ¡Copiado!',
    chat_btn_copy_failed: 'Error al copiar',
    chat_copy_success_status: 'Correo copiado al portapapeles',
    chat_copy_failed_status: 'No se pudo copiar automáticamente. Correo: fabianvvicente1@gmail.com',
    chat_toast_copy_success: '✓ Correo copiado al portapapeles',
    chat_placeholder_message: 'Escribe tu mensaje aquí...',
    chat_placeholder_subject: 'Asunto: Consulta de Rol Estratégico / Colaboración...',
    chat_label_email_subject: 'Asunto del correo',
    chat_label_email_body: 'Cuerpo del correo',
    chat_default_subject: 'Consulta de Rol Estratégico — Fabián Vélez Vicente',
    chat_gmail_default_subject: 'Consulta Ejecutiva — Fabián Vélez Vicente',
    chat_gmail_default_body: 'Hola Fabián, me comunico contigo desde tu portafolio novu.works.',
    chat_default_wa_message: 'Hola Fabián, vi tu portafolio en novu.works y me gustaría conversar.',
    chat_default_email_body: 'Hola Fabián,\n\nExploré tu portafolio en novu.works y me gustaría conversar.\n\nSaludos cordiales,',
    chat_status_template_loaded: 'Plantilla de correo cargada en el borrador',
    chat_toast_template_loaded: '📋 Plantilla de correo cargada',
    chat_status_opening_wa: 'Abriendo WhatsApp...',
    chat_toast_opening_wa: '🟢 Abriendo WhatsApp...',
    chat_status_opening_gmail: 'Abriendo Gmail Web...',
    chat_toast_opening_gmail: '✉️ Abriendo Gmail Web...',
    chat_status_opening_mailto: 'Abriendo cliente de correo...',
    chat_toast_opening_mailto: '✉️ Abriendo cliente de correo...',

    // Metrics Ribbon
    metric_1_label: 'Flujos de trabajo con IA',
    metric_1_detail: 'Money Group',
    metric_2_label: 'Conciliación de informes',
    metric_2_detail: 'Red Ventures (edX)',
    metric_3_label: 'Sistemas Interactivos',
    metric_3_detail: 'Viva · Link PR · Novu Works',
    metric_4_label: 'Gráficos en tiempo real',
    metric_4_detail: 'WebGL y WebRTC',
    metric_5_label: 'Sesiones incluidas',
    metric_5_detail: 'SQL y Python en Databricks',

    // Sculpture Dock
    dock_caption: 'Dirección de Arte 3D:',
    dock_btn_0: '01 · Monograma Novu Works',
    dock_btn_1: '02 · Cinta de Flujo Möbius',
    dock_btn_2: '03 · Prisma Cuántico IA',
    dock_btn_view: '✨ Ver Fondo 3D',
    dock_btn_arcade: '✨ Perspectiva 3D',

    // Case Studies View
    catalog_kicker: 'EL CONCEPTO · LA TECNOLOGÍA · EL IMPACTO HUMANO',
    catalog_title: 'Casos de Estudio de Tecnología Creativa e IA de Frontera',
    catalog_sub: 'Cómo preguntas humanas abiertas se convirtieron en prototipos generativos funcionales, viajes de aprendizaje empáticos e infraestructura comunitaria participativa.',

    // Dossier View
    dossier_auth_pill: 'Ciudadano EE.UU. (No Requiere Patrocinio)',
    dossier_download_pdf: 'Descargar PDF Oficial',
    dossier_heritage_text: 'Herencia Puertorriqueña · San Juan · 18.4655° N, 66.1057° W',
    dossier_chime_hint: '(Cantar Coquí)',
    role_lens_bar_label: 'PERSONALIZAR PORTAFOLIO POR ROL OBJETIVO:',
    role_lens_master: 'Perfil general',
    role_lens_ai: 'IA creativa',
    role_lens_revops: 'Marketing de producto',
    role_lens_data: 'Analítica',
    role_lens_tech: 'Gestión técnica de producto',
    section_exp_heading: 'Experiencia Profesional en Tecnología Creativa y Sistemas',
    section_proj_heading: 'Prototipos Interactivos Emblemáticos y Experimentos Cívicos',
    section_github_heading: 'Experimentos de Código Abierto en Vivo (API de GitHub)',
    section_github_sub: 'Sincronización REST vía API de GitHub (<code>@eresfavolosx</code>) · Prototipos abiertos, shaders, visión computarizada y agentes con tool-calling.',
    section_edu_heading: 'Ingeniería de Computadoras y Beca Stanford',
    section_awards_heading: 'Honores, Premios de Hackathon y Liderazgo Cívico',
    section_matrix_heading: 'Matriz de Tecnología Creativa e Ingeniería',
    btn_export_resume: 'Exportar Hoja de Vida y Tarjeta Compuesta',
    btn_schedule_chat: 'Agendar Sesión de Co-Creación',
    colophon_tag: 'HECHO CON ORGULLO EN PUERTO RICO 🇵🇷',
    colophon_desc: 'Creado en Trujillo Alto, Puerto Rico · Construyendo prototipos de IA de frontera y experiencias interactivas centradas en el ser humano desde Puerto Rico para el mundo.',

    // Recruiter Modal
    rec_kicker: 'FABIÁN VÉLEZ VICENTE',
    rec_heading: 'Resumen para reclutadores',
    rec_btn_download: 'Résumé (PDF)',
    rec_btn_copy: 'Copiar notas',
    rec_target_prefix: 'Enfoque:',
    rec_workauth: 'Autorizado para trabajar en EE. UU. sin patrocinio',
    rec_verdict: 'CREADOR HÍBRIDO',
    rec_grade: 'Concepto → Prototipo',
    rec_checklist_title: 'Proyectos y reconocimientos',
    rec_check_1: '<strong>Prototipado con Modelos de Frontera:</strong> Más de 20 flujos autónomos con Claude, OpenAI y Gemini usando tool-calling y constructores web interactivos.',
    rec_check_2: '<strong>Lienzo Interactivo Expresivo:</strong> Shaders Three.js WebGL, física de partículas, visión computarizada WebRTC y puentes de hardware Web NFC.',
    rec_check_3: '<strong>Red Ventures (edX)</strong> — Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
    rec_check_4: '<strong>Ejecución Físico-Digital:</strong> Adquirió 150+ equipos e internet satelital en &lt;30 días para construir 3 bibliotecas digitales comunitarias en Loíza para 1,000+ residentes.',
    rec_check_5: '<strong>Humor, Optimismo y Narrativa:</strong> Ganador del premio "Most Likely to say Awesome" en Red Ventures, Stanford University Innovation Fellow y 1er Lugar en Microsoft Include-a-thon.',
    rec_btn_view_full: 'Ver résumé completo',
    rec_btn_email: 'Enviar Correo a Fabián',
    rec_btn_call: 'Llamar al +1 (347) 815-8054',

    // Resume Modal
    res_kicker: 'TARJETA COMPUESTA DE CREADOR',
    res_heading: 'Hoja de Vida de Tecnólogo Creativo',
    res_btn_download: 'Descargar PDF',
    res_btn_print: 'Imprimir / Guardar PDF Limpio',
    res_btn_copy: 'Copiar Texto',
    res_sec_summary: 'RESUMEN',
    res_sec_skills: 'HABILIDADES Y LIENZO TÉCNICO',
    res_sec_exp: 'EXPERIENCIA PROFESIONAL',
    res_sec_proj: 'PROTOTIPOS DESTACADOS (CONCEPTO · TECNOLOGÍA · IMPACTO)',
    res_sec_edu: 'EDUCACIÓN Y BECAS',
    res_sec_awards: 'HONORES, HACKATHONS Y LIDERAZGO COMUNITARIO',
    res_cta_badge: 'CONSTRUYAMOS JUNTOS',
    res_cta_heading: '¿Listo para convertir preguntas abiertas en prototipos vivos?',
    res_cta_desc: 'Operando en la convergencia de modelos de frontera, diseño centrado en las personas e ingeniería de computadoras full-stack.',
    res_cta_btn_chat: 'Iniciar Conversación',
    res_cta_btn_linkedin: 'Conectar en LinkedIn',

    // Visitor Area-of-Interest Concierge Survey Modal
    survey_kicker: 'CONSERJE INTERACTIVO · ENFOQUE PERSONALIZADO',
    survey_step: 'Calibración en 1 Clic',
    survey_title: '¿Cómo te gustaría explorar los experimentos de Fabián?',
    survey_desc: 'Selecciona un lente creativo para destacar los prototipos, la ingeniería y las historias más relevantes para tu equipo:',
    survey_opt_1_title: 'Narrativa Interactiva y Síntesis',
    survey_opt_1_badge: 'Narrativa y Empatía',
    survey_opt_1_desc: 'Más de 1B de vistas de historias, análisis de datos en edX y experiencias centradas en las personas.',
    survey_opt_2_title: 'Modelos de Frontera y Orquestación',
    survey_opt_2_badge: 'IA de Frontera',
    survey_opt_2_desc: 'Más de 20 habilidades con Claude y OpenAI tool-calling, rúbricas JSON de 100 puntos y prototipado rápido.',
    survey_opt_3_title: 'Síntesis Conductual y Telemetría',
    survey_opt_3_badge: 'Datos y Conducta',
    survey_opt_3_desc: 'Usé SQL y Python en Databricks para conciliar los informes de GA4 con conjuntos de datos que abarcan más de 40 millones de sesiones.',
    survey_opt_4_title: 'Diseño Humano y Programación Creativa',
    survey_opt_4_badge: 'Diseño y WebGL',
    survey_opt_4_desc: 'Shaders Three.js WebGL, visión Daltonizada WebRTC, objetos Web NFC y accesibilidad universal WCAG AAA.',
    survey_btn_skip: 'Omitir · Explorar Perfil Completo de Tecnólogo Creativo',

    // Mobile Dock
    dock_nav_overview: 'Resumen',
    dock_nav_cases: 'Casos',
    dock_nav_roi: 'Arquitectura',
    dock_nav_dossier: 'Expediente',
    dock_nav_intel: 'Notas Lab',

    // Cyber Arcade 3D Easter Egg
    arcade_dialog_label: 'Cyber Growth Racer: DeLorean a 88 MPH',
    arcade_tag: '⚡ 1.21 GIGAVATIOS · DESPLAZAMIENTO TEMPORAL ACTIVO',
    arcade_title: 'CYBER GROWTH RACER: DELOREAN 88 MPH',
    arcade_stage_label: 'Lienzo 3D de autopista Cyber Growth Racer',
    arcade_tc_dest_label: 'DESTINO',
    arcade_tc_dest_val: 'edX',
    arcade_tc_present_label: 'PRESENTE',
    arcade_tc_era_fmt: 'ERA {era} · {mult}X',
    arcade_tc_status_label: 'CIRCUITOS',
    arcade_tc_standby: 'EN ESPERA',
    arcade_tc_active: '88 MPH ⚡ ACTIVO',
    arcade_stat_speed: 'VELOCÍMETRO',
    arcade_stat_score: 'EXPERIENCIAS SINTETIZADAS',
    arcade_stat_velocity: 'VELOCIDAD CREATIVA',
    arcade_stat_velocity_unit: 'FLUJO',
    arcade_stat_shields: 'ESCUDOS CRONO',
    arcade_shields_aria: '{current} de {max} Escudos Crono restantes',
    arcade_btn_pause: 'Pausar',
    arcade_btn_resume: 'Reanudar',
    arcade_btn_pause_title: 'Pausar o reanudar simulación (P)',
    arcade_btn_sound: 'Audio',
    arcade_btn_sound_title: 'Activar o silenciar sintetizador del motor (M)',
    arcade_btn_exit: 'Salir',
    arcade_btn_exit_title: 'Volver al Portafolio (Esc)',
    arcade_paused_title: 'CIRCUITOS EN PAUSA',
    arcade_paused_sub: 'Presiona P o haz clic en Reanudar para continuar.',
    arcade_key_left: 'Girar Izq.',
    arcade_key_right: 'Girar Der.',
    arcade_key_boost: 'Acelerar a 88 MPH ⚡',
    arcade_key_brake: 'Freno Regenerativo',
    arcade_key_pause: 'Pausa',
    arcade_key_sound: 'Audio',
    arcade_touch_left: '◄ IZQ.',
    arcade_touch_brake: 'FRENO',
    arcade_touch_boost: '⚡ 88 MPH',
    arcade_touch_right: 'DER. ►',
    arcade_touch_left_aria: 'Girar a la izquierda',
    arcade_touch_brake_aria: 'Freno regenerativo',
    arcade_touch_boost_aria: 'Acelerar a impulso de 88 MPH',
    arcade_touch_right_aria: 'Girar a la derecha',
    arcade_cp_prefix: 'PUNTO DE CONTROL',
    arcade_cp_mg_name: 'Money Group (Tiempo Completo)',
    arcade_cp_mg_metric: 'Más de 20 Prototipos de IA de Frontera y Tool-Calling Lanzados',
    arcade_cp_rv_name: 'Red Ventures / edX (Tiempo Completo)',
    arcade_cp_rv_metric: 'Más de 40M de Trayectorias de Aprendizaje Sintetizadas en Databricks',
    arcade_cp_va_name: 'Viva Advertising (Fundador)',
    arcade_cp_va_metric: 'Más de 150 Historias Interactivas y Sistemas Creativos Lanzados',
    arcade_cp_lp_name: 'Link Puerto Rico (Co-Fundador)',
    arcade_cp_lp_metric: 'Más de 100 Sistemas Comunitarios y Redes Satelitales Restauradas',
    arcade_cp_st_name: 'Universidad de Stanford',
    arcade_cp_st_metric: 'Becario de Innovación en Stanford (Design Thinking)',
    arcade_cp_up_name: 'Univ. Politécnica de PR',
    arcade_cp_up_metric: 'B.S. en Ingeniería de Computadoras, en curso · 4.0 GPA',
    arcade_toast_shield_title: '⚡ ¡ESCUDO CRONO RECARGADO!',
    arcade_toast_shield_desc: 'Integridad de escudos restaurada a {lives} de 4',
    arcade_toast_era_title: '⚡ ¡VELOCIDAD CREATIVA MÁXIMA ALCANZADA!',
    arcade_toast_era_desc: 'Entrando a la Era Temporal {era} (Multiplicador {mult}x activo)',
    arcade_debrief_kicker: 'INFORME DE MISIÓN TEMPORAL',
    arcade_debrief_victory_title: '¡GRAN SCOTT! ¡VELOCIDAD CREATIVA MÁXIMA ALCANZADA!',
    arcade_debrief_victory_sub: 'Todos los hitos profesionales y académicos desbloqueados: Money Group, Red Ventures (edX), Viva Advertising, Link PR, Stanford y UPPR 4.0 GPA.',
    arcade_debrief_loss_title: 'DESPLAZAMIENTO TEMPORAL INTERRUMPIDO',
    arcade_debrief_loss_sub: '¡Escudos Crono agotados! Reactiva el Condensador de Flujo para restaurar +200% de velocidad creativa.',
    arcade_debrief_score_key: 'EXPERIENCIAS SINTETIZADAS',
    arcade_debrief_class_key: 'CLASIFICACIÓN DE CREADOR',
    arcade_debrief_class_val: 'Tecnólogo Creativo · Prototipador de Frontera',
    arcade_debrief_note: 'Fabián diseñó toda esta simulación 3D del DeLorean de Volver al Futuro, sus shaders físicos, sintetizador Web Audio procedural y bucle de física. ¿Listo para sumar a un creador que construye lo imposible?',
    arcade_debrief_play_again: 'Activar Circuitos de Nuevo',
    arcade_debrief_hire: 'Contactar a Fabián',
    arcade_debrief_exit: 'Volver al Portafolio',
    arcade_webgl_title: 'Aceleración WebGL No Disponible',
    arcade_webgl_desc: 'Cyber Growth Racer 3D requiere un contexto WebGL por hardware o software. Habilita WebGL en tu navegador o regresa al portafolio.',
    arcade_sr_88mph: '88 millas por hora alcanzadas. Circuitos temporales activos.',
    arcade_sr_shield_hit: 'Impacto en escudo. Quedan {lives} de 4 Escudos Crono.',
    arcade_sr_paused: 'Juego en pausa.',
    arcade_sr_resumed: 'Juego reanudado.',
    arcade_sr_sound_on: 'Audio del sintetizador del motor activado.',
    arcade_sr_sound_off: 'Audio del sintetizador del motor silenciado.',
    arcade_sr_gameover: 'Partida finalizada. Puntuación final: {score} experiencias sintetizadas en la Era {era}.',

    // NovuWorks Quantum Particle Matrix
    ep_kicker: 'CÓMPUTO CREATIVO E INGENIERÍA GRÁFICA',
    ep_status_live: 'EN VIVO',
    ep_status_paused: 'PAUSADO · ESTÁTICO',
    ep_title: 'Matriz Cuántica de Partículas NovuWorks',
    ep_desc: 'Constelación procedural minimalista inspirada en el emblema de NovuWorks. Desliza, toca o emite un pulso en el campo de partículas para explorar física de resortes en tiempo real, deriva armónica y filamentos dinámicos.',
    ep_toolbar_label: 'Controles de la matriz de partículas',
    ep_group_sim: 'Simulación de partículas',
    ep_group_view: 'Modo 3D',
    ep_btn_warp: 'Pulso Cinético',
    ep_btn_warp_title: 'Emitir onda de choque cinética en la matriz de partículas',
    ep_btn_palette: 'Paleta',
    ep_btn_palette_title: 'Alternar espectro de color (Firma Novu / Oro Champán / Esmeralda Cibernético)',
    ep_btn_pause: 'Pausar Movimiento',
    ep_btn_pause_title: 'Pausar o reanudar el movimiento de la matriz de partículas',
    ep_btn_3d: 'Visualizador 3D Completo',
    ep_btn_3d_title: 'Abrir el Visualizador Espacial 3D en pantalla completa',
    ep_canvas_hint: 'Toca o arrastra para perturbar el campo · Haz clic para emitir un pulso cinético',
    ep_canvas_label_live: 'Constelación interactiva de partículas del monograma NW de NovuWorks, animándose con paleta {palette}',
    ep_canvas_label_paused: 'Constelación de partículas del monograma NW de NovuWorks, en pausa con paleta {palette}',
    ep_palette_novu: 'Firma Novu',
    ep_palette_gold: 'Oro Champán',
    ep_palette_emerald: 'Esmeralda Cibernético',
    ep_sr_warp: 'Onda de choque cinética emitida en la matriz de partículas.',
    ep_sr_warp_paused: 'El movimiento de la matriz de partículas está en pausa. Desactiva Pausar Movimiento para animar ondas de choque.',
    ep_sr_palette: 'Paleta de partículas cambiada a {palette}.',
    ep_sr_paused: 'Movimiento de la matriz de partículas en pausa.',
    ep_sr_resumed: 'Movimiento de la matriz de partículas reanudado.',

    // Spatial Immersion & Geodesic Telemetry HUD
    spatial_gyro_readout: 'Espacial {roll}° / {pitch}°',
    spatial_gyro_aria: 'Orientación espacial: alabeo {roll} grados, cabeceo {pitch} grados',
    spatial_gps_local: 'San Juan',
    spatial_gps_local_aria: 'San Juan, Puerto Rico',
    spatial_gps_distance: '{miles} mi a San Juan ({bearing}° {cardinal})',
    spatial_gps_tooltip: 'Distancia Ortodrómica: {miles} millas ({km} km) · Rumbo: {bearing}° {cardinal} · Tránsito Teórico en Fibra: ~{latency}ms. Clic para recalcular con GPS.',
    spatial_gps_aria: '{miles} millas ({km} kilómetros) hasta San Juan, rumbo {bearing} grados {cardinal}, tránsito teórico en fibra {latency} milisegundos',

    // Document, Landmarks, Header & Modal Accessibility
    page_title: 'Fabián Vélez Vicente — Tecnólogo Creativo, Líder de Producto IA y Arquitecto de Sistemas',
    skip_to_main: 'Saltar al contenido principal',
    nav_primary_label: 'Principal',
    nav_drawer_label: 'Panel de acceso rápido',
    brand_home_aria: 'Inicio de Fabián Vélez Vicente',
    brand_role_tagline: 'Tecnólogo Creativo · Experimentos de Frontera',
    loading_progress_aria: 'Inicializando la experiencia 3D de Novu Works',
    pts_dialog_aria: 'Puerta de transición del subsistema del proyecto',
    tools_aria: 'Sandbox · Abrir utilidades interactivas de tecnología creativa',
    tools_title: 'Abrir utilidades interactivas (Laboratorio de Deduplicación, Simulador de Síntesis y Exportación de Currículum)',
    status_available_title: 'Disponible para roles de Tecnólogo Creativo y Experimentos de Frontera',
    pr_roots_aria: 'San Juan, PR · Herencia de Puerto Rico, clic para escuchar el coquí',
    pr_roots_title: 'San Juan, Puerto Rico (18.4655° N, 66.1057° W) · Clic para escuchar el coquí y ver el clima en vivo',
    visualizer_aria: 'Ver 3D · Visualización de fondo',
    visualizer_title: 'Ver visualización 3D de fondo (Modo Zen · Presiona ESC para salir)',
    theme_aria: 'Tema · Cambiar entre modo oscuro y claro',
    theme_title: 'Cambiar tema (Oscuro / Claro)',
    cmd_aria: 'Buscar ⌘K · Abrir paleta de comandos',
    audio_aria: 'Sonido · Activar o silenciar efectos de audio táctil',
    audio_title: 'Activar audio táctil (silenciado por defecto)',
    menu_aria: 'Menú · Abrir o cerrar panel de acceso rápido',
    menu_title: 'Abrir menú de acceso rápido',
    nav_drawer_desc_core: 'Tesis Creativa y Prototipos',
    nav_drawer_desc_cases: 'Money Group · edX · Viva · Link PR',
    nav_drawer_desc_projects: 'Experimentos Interactivos',
    nav_drawer_desc_planner: 'Orquestación y Telemetría',
    nav_drawer_desc_dossier: 'Currículum Verificado y Oficio',
    nav_drawer_desc_intel: 'IA Creativa e Investigación',
    nav_drawer_subdomains: 'EXPLORAR PLATAFORMAS EN VIVO:',
    nav_drawer_lang: 'Idioma (EN / ES)',
    portal_kicker: 'PANTALLA SECUNDARIA',
    portal_tag: 'TALLER 3D PANTALLA COMPLETA',
    portal_title: 'Estudio Escultórico 3D NovuWorks',
    portal_desc: 'Separado de la lectura en un espacio interactivo a pantalla completa. Órbita 360°, transformación de monograma en partículas 3D y audio táctil.',
    portal_launch_btn: 'Abrir Pantalla Secundaria 3D (ESC para salir) →',
    viz_hud_aria: 'Controles de visualización 3D de fondo',
    viz_title: 'MOTOR ESPACIAL 3D · VISTA INMERSIVA',
    viz_subtitle: 'Three.js WebGL · Arrastra para orbitar · Rueda para acercar',
    viz_morph_group_aria: 'Seleccionar forma de escultura 3D',
    viz_audio_aria: 'Activar o silenciar paisaje sonoro',
    viz_coqui_aria: 'Sonido del coquí de Puerto Rico',
    viz_exit_btn: 'Mostrar Portafolio',
    viz_exit_aria: 'Mostrar Portafolio · Salir del visualizador 3D',
    viz_exit_title: 'Restaurar vista del portafolio (Atajo: ESC)',
    modal_close_aria: 'Cerrar diálogo',
    survey_close_aria: 'Cerrar encuesta de bienvenida',
    chat_close_aria: 'Cerrar diálogo de chat',
    chat_close_title: 'Cerrar (ESC)',
    chat_channels_aria: 'Seleccionar canal de comunicación',
    floating_wa_aside_aria: 'Asistente directo por WhatsApp',
    floating_wa_btn_title: 'Chatea directamente con Fabián por WhatsApp',
    floating_wa_close_aria: 'Ocultar botón de chat',
    floating_wa_close_title: 'Ocultar',
    gh_skeleton_region_aria: 'Cargando radar de repositorios de GitHub',
    gh_skeleton_progress_aria: 'Cargando repositorios y telemetría de GitHub',
    sr_opens_new_tab: ' (se abre en una pestaña nueva)',
    res_print_title: 'Imprimir o guardar como PDF',
    res_copy_title: 'Copiar currículum en texto al portapapeles',
    res_download_title: 'Descargar currículum oficial en PDF',
    rec_copy_title: 'Copiar notas ATS formateadas',
    coqui_kicker_title: 'Hecho en Puerto Rico (Clic para escuchar el coquí)',
    colophon_title: 'Sol de Jayuya · Clic para escuchar el coquí',
    dossier_proj_sub: 'Orquestación agéntica de LLMs, daltonización WebRTC, claridad financiera centrada en las personas y hardware táctil Web NFC.',
    dossier_particle_btn: '✦ Matriz de Partículas NovuWorks',
    dossier_particle_title: 'Explorar la matriz interactiva de partículas NovuWorks y el visualizador 3D',

    // Terminal de Síntesis Conductual y Agentes en Vivo
    revops_kicker: 'LIENZO DE INGENIERÍA · TELEMETRÍA Y ORQUESTACIÓN AGÉNTICA',
    revops_heading: 'Terminal de Síntesis Conductual y Agentes en Vivo',
    revops_sub: 'Explora y ejecuta las consultas SQL de síntesis, modelos de salud en Python y agentes autónomos de tool-calling que impulsan las experiencias interactivas de Fabián.',
    revops_tablist_aria: 'Entornos de ejecución de síntesis conductual',
    revops_run_btn: 'Ejecutar Síntesis',
    revops_running_btn: 'Ejecutando...',
    revops_executed_btn: 'Ejecutado en {time}',
    revops_copy_btn: 'Copiar Código',
    revops_copied_btn: 'Copiado',
    revops_copy_failed_btn: 'Error al Copiar',
    revops_code_region_aria: 'Código fuente de {title}',
    revops_metric_scope: 'ALCANCE DEL DATASET',
    revops_metric_speed: 'VELOCIDAD DE EJECUCIÓN',
    revops_metric_fidelity: 'FIDELIDAD DE SEÑAL',
    revops_metric_impact: 'IMPACTO HUMANO',
    revops_output_heading: 'Salida de Síntesis en Vivo (Telemetría de Muestra)',
    revops_sr_executed: '{label} ejecutado en {time}. Telemetría de muestra actualizada.',
    revops_sr_copied: 'Código de {title} copiado al portapapeles.',
    revops_sr_copy_failed: 'No se pudo copiar el código de {title}. Selecciónalo y cópialo manualmente.',

    // Paleta de Comandos (Cmd/Ctrl + K)
    cmdp_dialog_aria: 'Paleta de comandos',
    cmdp_input_placeholder: 'Escribe un comando o busca (ej. "contratar", "planificador", "tesla")...',
    cmdp_input_aria: 'Buscar comandos',
    cmdp_close_aria: 'Cerrar la paleta de comandos (ESC)',
    cmdp_results_aria: 'Comandos disponibles',
    cmdp_footer_navigate: 'para navegar',
    cmdp_footer_execute: 'para ejecutar',
    cmdp_footer_dismiss: 'para cerrar',
    cmdp_empty: 'No hay comandos que coincidan.',
    cmdp_count_one: '1 comando disponible.',
    cmdp_count_many: '{count} comandos disponibles.',
    cmdp_cat_recruiter: 'Reclutamiento y Carreras',
    cmdp_cat_direct: 'Contacto Directo',
    cmdp_cat_shipped: 'Sistemas Lanzados',
    cmdp_cat_subdomain: 'App de Subdominio en Vivo',
    cmdp_cat_productivity: 'Herramienta de Productividad',
    cmdp_cat_leadership: 'Liderazgo de Pensamiento',
    cmdp_cat_personalization: 'Personalización',
    cmdp_cat_tools: 'Herramientas Interactivas',
    cmdp_cat_easter_egg: 'Easter Egg Interactivo',
    cmdp_cat_language: 'Idioma / Language',
    cmdp_cat_appearance: 'Apariencia',
    cmdp_cat_telemetry: 'Telemetría y HUD',
    cmdp_cat_graphics: 'Gráficos 3D',
    cmdp_cat_audio: 'Audio',
    cmdp_cat_culture: 'Cultura y Herencia',
    cmdp_cat_contact: 'Contacto',
    cmdp_cat_disciplines: 'Disciplinas',
    cmdp_title_hire: 'Contratar a Fabián Vélez / Ver dossier ejecutivo',
    cmdp_title_whatsapp: 'Hablemos: WhatsApp directo y comunicaciones ejecutivas',
    cmdp_title_projects: 'Ver sistemas lanzados y subdominios en vivo (*.novu.works)',
    cmdp_title_bizpay: 'Abrir BizPay (bizpay.novu.works) — Claridad financiera y operaciones centradas en las personas',
    cmdp_title_picta: 'Abrir Picta (picta.novu.works) — Cámara WebGL asistiva para daltonismo y daltonización',
    cmdp_title_nfc: 'Abrir Plataforma NFC (nfc.novu.works) — Puente táctil físico-digital con Web NFC',
    cmdp_title_hackea: 'Abrir Hackea PR (hackea.novu.works) — Plataforma de innovación cívica y hackatones',
    cmdp_title_jobhelper: 'Abrir JobHelper (jobhelper.novu.works) — Coach de carrera autónomo con LLM y tool-calling',
    cmdp_title_planner: 'Abrir el planificador interactivo de prototipos y arquitectura',
    cmdp_title_feed: 'Abrir Frontier Pulse y el radar de IA creativa en vivo',
    cmdp_title_survey: 'Personalizar la experiencia del portafolio (selector de enfoque creativo)',
    cmdp_title_tools_suite: 'Abrir utilidades interactivas (deduplicación de eventos, simulador de síntesis, JSON Resume)',
    cmdp_title_tools_capi: 'Herramienta: Deduplicación de eventos first-party y generador de URLs limpias',
    cmdp_title_tools_roas: 'Herramienta: Simulador de velocidad e impacto de prototipos',
    cmdp_title_tools_ats: 'Herramienta: Currículum JSON estructurado y exportación schema.org',
    cmdp_title_tools_telemetry: 'Herramienta: Latencia del POP edge en vivo y diagnóstico del dispositivo',
    cmdp_title_lens_growth: 'Enfoque: Narrativa interactiva y síntesis (edX, Viva Studio)',
    cmdp_title_lens_ai: 'Enfoque: Modelos de frontera y prototipos agénticos (OpenAI, Claude, tool-calling)',
    cmdp_title_lens_data: 'Enfoque: Telemetría conductual y síntesis (más de 40M sesiones en Databricks, SQL)',
    cmdp_title_lens_leadership: 'Enfoque: Computación física y resiliencia cívica (WebRTC, Web NFC, GPA 4.0)',
    cmdp_title_lens_master: 'Enfoque: Vista general completa',
    cmdp_title_arcade: 'Jugar Cyber Growth Racer (juego Easter Egg en 3D)',
    cmdp_title_lang_es: 'Cambiar a Español / Switch Language to Spanish',
    cmdp_title_lang_en: 'Cambiar a Inglés (predeterminado) / Switch Language to English',
    cmdp_title_theme_toggle: 'Alternar tema oscuro / claro',
    cmdp_title_theme_light: 'Cambiar a tema claro',
    cmdp_title_theme_dark: 'Cambiar a tema oscuro',
    cmdp_title_theme_system: 'Usar el tema del sistema (automático)',
    cmdp_title_tesla: 'Alternar HUD de telemetría y sistemas (vista Tesla)',
    cmdp_title_visualizer: 'Ver la visualización 3D de fondo (modo Zen / lienzo)',
    cmdp_title_morph: 'Cambiar forma 3D (monograma → topología → núcleo cuántico)',
    cmdp_title_audio: 'Alternar ambiente sonoro de enfoque',
    cmdp_title_mute: 'Silenciar / activar todo el audio',
    cmdp_title_coqui: 'Sonar el coquí de Puerto Rico (canto auténtico de dos tonos)',
    cmdp_title_contact: 'Escribirle a Fabián directamente ({email})',
    cmdp_mail_subject: 'Consulta ejecutiva - Hablemos',
    cmdp_toast_ambient_on: 'Audio ambiental de enfoque: ACTIVADO',
    cmdp_toast_ambient_off: 'Audio ambiental de enfoque: DESACTIVADO',
    cmdp_toast_muted: 'Audio silenciado',
    cmdp_toast_unmuted: 'Audio activado',
    cmdp_toast_coqui: '🇵🇷 San Juan, Puerto Rico · 18°28′N 66°06′W · Herencia puertorriqueña',

    // Planificador Interactivo de Prototipos y Arquitectura
    planner_badge: 'Alcance de Laboratorio Creativo',
    planner_title: 'Planificador Interactivo de Prototipos y Arquitectura',
    planner_desc: 'Configura los pilares de tecnología creativa para estimar la topología del prototipo, la velocidad de iteración y la orquestación de ingeniería.',
    planner_presets_label: 'Plantillas:',
    planner_preset_b2b_revops: 'Laboratorio de Prototipos de IA y Tool-Calling',
    planner_preset_ai_automation: 'Experiencia Interactiva WebGL y Visión Computacional',
    planner_preset_enterprise_analytics: 'Motor de Síntesis Conductual y Descubrimiento',
    planner_stage_label: 'Etapa de la Empresa y Alcance',
    planner_stage_seed_label: 'Pre-Semilla / Semilla',
    planner_stage_seed_sub: 'MVP rápido y lanzamiento',
    planner_stage_series_a_label: 'Serie A / Crecimiento',
    planner_stage_series_a_sub: 'Escala y confiabilidad',
    planner_stage_enterprise_label: 'Empresa / Escala',
    planner_stage_enterprise_sub: 'Optimización y FinOps',
    planner_pillars_label: 'Selecciona Pilares Técnicos y de Consultoría',
    planner_pillar_count: '({count} de {total} seleccionados)',
    planner_pillar_growth: 'Narrativa Interactiva y Descubrimiento',
    planner_pillar_data: 'Síntesis Conductual y Lienzo de Datos',
    planner_pillar_crm: 'Síntesis de Señales con Criterio Humano',
    planner_pillar_ai: 'Modelos de Frontera y Orquestación',
    planner_pillar_seo: 'Descubrimiento de Conocimiento y UX de Aprendizaje',
    planner_pillar_systems: 'Computación Creativa y Sistemas Físico-Digitales',
    planner_pillar_governance: 'Accesibilidad Universal y Precisión',
    planner_pillar_fellowship: 'Design Thinking de Stanford e Impacto Cívico',
    planner_metric_velocity_kicker: 'Velocidad de Entrega',
    planner_metric_velocity_sub: 'Sprints más ágiles',
    planner_metric_savings_kicker: 'Valor Anual Estimado',
    planner_metric_savings_sub: 'Ahorro en infraestructura y operación manual',
    planner_metric_timeline_kicker: 'Cronograma Estimado',
    planner_metric_timeline_weeks: '{weeks} semanas',
    planner_metric_timeline_sub: 'Del arranque a producción',
    planner_metric_sla_kicker: 'Objetivo de Arquitectura',
    planner_metric_sla_sub: 'Sin puntos únicos de fallo',
    planner_blueprint_title: 'Topología de Arquitectura del Sistema (Plano Interactivo)',
    planner_copy_btn: 'Copiar Especificación',
    planner_copied: 'Copiado',
    planner_copy_failed: 'Error al copiar',
    planner_cta_btn: 'Prototipar Esta Arquitectura con Fabián',
    planner_cta_subject: 'Consulta de Arquitectura de Prototipo Creativo - Fabián Vélez',
    planner_guarantee_note: '8+ años · 80+ fundadores mentorizados · Trujillo Alto, PR y Remoto',
    planner_more_pillars: '(+{count} más)',
    planner_diagram_client: '[ Tráfico de Clientes e Interfaces Táctiles · {stage} ]',
    planner_diagram_edge_note: '▼ (Caché en el borde, seguridad y enrutamiento <50ms)',
    planner_diagram_cdn: '[ Cloudflare / CDN Anycast Global ]',
    planner_diagram_apps: '[ App Edge SSR ]    [ API de Alta Concurrencia ]',
    planner_diagram_infra: '[ Infraestructura Resiliente y Orquestación de IA ]',
    planner_diagram_services: '├── Microservicios en Contenedores ({pillars})',
    planner_diagram_webhooks: '├── Red de Webhooks en Tiempo Real y Brokers de Eventos',
    planner_diagram_vector: '└── Índice Vectorial y Controles de Seguridad LLM',
    planner_diagram_storage: '[ Capa de Almacenamiento Escalable ]',
    planner_diagram_db: '└── PostgreSQL + Réplicas Multirregión (SLA {sla})',
    planner_blueprint_sr: 'Arquitectura de cuatro capas para {stage} que cubre {pillars}: las interfaces táctiles pasan por Cloudflare CDN global hacia Edge SSR y APIs de alta concurrencia, luego a microservicios en contenedores, brokers de eventos y controles de seguridad LLM, respaldados por PostgreSQL multirregión con objetivo SLA {sla}.',
    planner_sr_stage: 'Etapa actualizada a {stage}: velocidad {velocity}, valor anual estimado de ${savings}, cronograma de {weeks} semanas.',
    planner_sr_preset: 'Plantilla {preset} aplicada: {count} pilares seleccionados, velocidad {velocity}, valor anual estimado de ${savings}.',
    planner_sr_min_pillar: 'Debe permanecer seleccionado al menos un pilar técnico.',
    planner_sr_pillar_added: '{pillar} seleccionado: {count} pilares activos, velocidad {velocity}, valor anual estimado de ${savings}.',
    planner_sr_pillar_removed: '{pillar} deseleccionado: {count} pilares activos, velocidad {velocity}, valor anual estimado de ${savings}.',
    planner_md_header: '# NOVU WORKS — ESPECIFICACIÓN Y PLANO DE ARQUITECTURA',
    planner_md_prepared: 'Preparado por: Fabián Vélez Vicente (Consultor Técnico e Ingeniero de Software)',
    planner_md_scope: 'Alcance: Hoja de Ruta de Ingeniería {stage} ({stageId})',
    planner_md_pillars: 'Pilares Seleccionados ({count}): {pillars}',
    planner_md_value_heading: 'VALOR E IMPACTO PROYECTADO:',
    planner_md_velocity: '• Velocidad de entrega: {velocity}',
    planner_md_savings: '• Ahorro anual est.:    ${savings}',
    planner_md_timeline: '• Cronograma estimado:  {weeks} semanas',
    planner_md_sla: '• SLA objetivo:         {sla}',
    planner_md_topology: 'TOPOLOGÍA DEL SISTEMA:',
    planner_md_contact: 'Contacto: {email} | {website}',
    planner_md_footer: 'Novu Works · Trujillo Alto, PR · Remoto Global',

    // Tesla Executive Cockpit HUD
    tesla_hud_title: 'Panel Ejecutivo Tesla HUD',
    tesla_os_tag: 'OS DE TELEMETRÍA · 2026',
    tesla_fsd_label: 'HUD EJECUTIVO · EN VIVO',
    tesla_clock_zone: 'AST · Trujillo Alto, PR',
    tesla_gps_hq: '0 mi de distancia (Base)',
    tesla_gps_distance: '{miles} mi de distancia ({cardinal})',
    tesla_batt_default: '98% Cargada',
    tesla_batt_charging: '{pct}% Cargada (Cargando)',
    tesla_batt_discharging: '{pct}% Cargada (Descargando)',
    tesla_batt_range: '310 mi de autonomía',
    tesla_exit_btn: 'SALIR DEL HUD',
    tesla_exit_title: 'Salir del HUD Ejecutivo Tesla (ESC)',
    tesla_exit_aria: 'Salir del HUD (Panel Tesla)',
    tesla_panel_about_title: 'TELEMETRÍA EJECUTIVA · FABIÁN VÉLEZ',
    tesla_degree_badge: 'B.S. ING. COMPUTADORAS (EN CURSO) · 4.0 GPA',
    tesla_gauge_label: 'Sistemas Interactivos e Historias',
    tesla_cluster_agents_lbl: 'Flujos Agénticos de Frontera',
    tesla_cluster_agents_sub: 'Money Group (Tool-Calling)',
    tesla_cluster_ga4_lbl: 'Reconciliación de reportes',
    tesla_cluster_ga4_sub: 'Red Ventures (edX)',
    tesla_cluster_picta_lbl: 'WebRTC y WebGL',
    tesla_cluster_picta_sub: 'Diseño Sensorial y Asistivo',
    tesla_cluster_sessions_lbl: 'Sesiones analizadas',
    tesla_cluster_sessions_sub: 'SQL y Python en Databricks',
    tesla_bio_title: 'Tecnólogo Creativo · Prototipos de Frontera · Experiencias Interactivas',
    tesla_bio_auth: 'Ciudadano de EE.UU. (Nacido en Puerto Rico · No Requiere Patrocinio)',
    tesla_bio_summary: 'Operando en la intersección de narrativa, diseño centrado en las personas y orquestación de IA de frontera. Becario Stanford University Innovation Fellow (UIF) y estudiante de Ingeniería de Computadoras (4.0 GPA).',
    tesla_pedal_brief: 'Resumen en 60s',
    tesla_pedal_wa: 'WhatsApp Directo',
    tesla_pedal_pdf: 'PDF Ejecutivo',
    tesla_panel_spatial_title: 'HORIZONTE ARTIFICIAL 6DoF Y DINÁMICA',
    tesla_gyro_active: 'GIROSCOPIO ACTIVO',
    tesla_gyro_live: 'GIROSCOPIO 6DoF EN VIVO',
    tesla_gyro_cursor: 'PARALAJE DE CURSOR',
    tesla_readout_pitch: 'CABECEO (X)',
    tesla_readout_roll: 'ALABEO (Y)',
    tesla_readout_g: 'FUERZA G',
    tesla_sys_databricks_name: 'Motor Databricks SQL',
    tesla_sys_databricks_status: '40M+ Sesiones Consultables · Operativo',
    tesla_sys_agents_name: 'Flujos Agénticos (Claude/GPT)',
    tesla_sys_agents_status: '20+ Agentes con Tool-Calling · Autónomos',
    tesla_sys_sensory_name: 'WebRTC Sensorial y Web NFC',
    tesla_sys_sensory_status: 'Shaders y Hardware NTAG215 Activos',
    tesla_sys_i18n_name: 'Internacionalización Bilingüe',
    tesla_sys_i18n_status: 'EN y ES en Vivo · Flujo Binario UTF-8 Activo',
    tesla_panel_news_title: 'RADAR DE FRONTERA E INVESTIGACIÓN EN VIVO',
    tesla_refresh_title: 'Actualizar Flujo de Noticias en Vivo',
    tesla_sync_idle: 'Sincronizar',
    tesla_sync_busy: 'Sincronizando...',
    tesla_tablist_aria: 'Temas del Radar de Frontera en Vivo',
    tesla_topic_all: 'Todas las Señales',
    tesla_topic_ai: 'IA de Frontera',
    tesla_topic_growth: 'Diseño Interactivo',
    tesla_topic_tech: 'Código Creativo',
    tesla_news_live_source: 'Hacker News en Vivo',
    tesla_news_live_summary: 'Conversación destacada con {points} puntos y {comments} comentarios de ingeniería.',
    tesla_news_badge_live: 'EN VIVO',
    tesla_news_badge_curated: 'ARCHIVO CURADO',
    tesla_news_no_matches: 'Sin resultados en vivo para {topic} — mostrando archivo curado.',
    tesla_news_http_error: 'El radar en vivo devolvió HTTP {status} — mostrando archivo curado.',
    tesla_news_offline: 'Mostrando archivo curado de señales (radar en vivo sin conexión).',
    tesla_status_opened: 'Panel Ejecutivo Tesla abierto. Presiona Escape para salir.',
    tesla_toast_closed: '✓ Panel Tesla Cerrado · Vista Estándar Restaurada',
    tesla_status_synced: 'Radar de {topic} sincronizado con {count} señales.',
    tesla_status_curated: '{topic} mostrando {count} señales curadas.',
    tesla_time_just_now: 'Ahora mismo',
    tesla_time_sec: 'hace {n}s',
    tesla_time_min: 'hace {n}m',
    tesla_time_hr: 'hace {n}h',
    tesla_time_day: 'hace {n}d',

    // Intel Feed / Notas de Laboratorio y Pulso de Frontera
    intel_kicker: 'NOTAS DE LABORATORIO Y PULSO DE TECNOLOGÍA CREATIVA',
    intel_live_badge: 'Feed en Vivo Activo',
    intel_heading: 'Experimentos de Frontera y Notas Técnicas',
    intel_subtitle: 'Un cuaderno abierto con guías de prototipado interactivo, arquitecturas de tool-calling para modelos de frontera, experimentos sensoriales en WebGL/WebRTC y señales de investigación en vivo.',
    intel_adv_title: 'VENTAJA DEL CUADERNO ABIERTO',
    intel_adv_tag: '100% Oficio · 0% Ruido',
    intel_adv_1_strong: 'Prototipos Funcionando Primero:',
    intel_adv_1_body: 'Arquitecturas de código abierto y entornos interactivos en lugar de frases vacías.',
    intel_adv_2_strong: 'Código y Shaders Ejecutables:',
    intel_adv_2_body: 'Síntesis real en Databricks SQL, matrices GLSL de daltonización y agentes en TypeScript renderizados de forma nativa.',
    intel_adv_3_strong: 'Acceso Directo al Creador:',
    intel_adv_3_body: 'Colaboración inmediata e intercambio creativo sin intermediarios.',
    intel_adv_4_strong: 'Señales de Investigación en Vivo:',
    intel_adv_4_body: 'Telemetría continua sobre LLMs de frontera, gráficos WebGPU/WebGL y computación asistiva.',
    intel_pulse_label: 'TELEMETRÍA DE PROTOTIPOS EN VIVO:',
    intel_pulse_region_aria: 'Telemetría de prototipos de frontera en vivo',
    intel_linkedin_region_aria: 'Perfil verificado de LinkedIn',
    intel_linkedin_verified_title: 'Perfil verificado en LinkedIn',
    intel_linkedin_mirror_active: 'Espejo de LinkedIn Activo',
    intel_linkedin_headline: 'Tecnólogo Creativo · Prototipos de IA de Frontera y Experiencias Interactivas · 8+ Años',
    intel_linkedin_network_label: 'Red de Creadores e Investigación',
    intel_linkedin_location: 'Trujillo Alto, PR (Remoto EE.UU.)',
    intel_linkedin_connect_btn: 'Conectar en LinkedIn',
    intel_linkedin_connect_title: 'Abrir el perfil de LinkedIn de Fabián en una pestaña nueva',
    intel_stream_aria: 'Publicaciones de Tecnología Creativa de Fabián',
    intel_filter_group_aria: 'Filtrar notas de laboratorio por tema',
    intel_filter_all: 'Todas las Notas ({count})',
    intel_filter_frontier: 'Modelos de Frontera',
    intel_filter_design: 'Diseño Centrado en Personas',
    intel_filter_tools: 'Tool-Calling',
    intel_filter_synthesis: 'Síntesis',
    intel_search_label: 'Buscar notas de tecnología creativa, SQL y prototipos',
    intel_search_placeholder: 'Buscar prototipos, shaders, SQL, agentes...',
    intel_search_clear_aria: 'Limpiar búsqueda',
    intel_empty_title: 'No se encontraron guías que coincidan',
    intel_empty_desc: 'Intenta limpiar la búsqueda o seleccionar "Todas las Notas".',
    intel_empty_reset_btn: 'Restablecer Filtros',
    intel_verified_nw_title: 'Verificado por Novu Works',
    intel_verified_track_title: 'Historial Verificado',
    intel_post_linkedin_title: 'Sincronizado desde el perfil verificado de Fabián en LinkedIn',
    intel_post_linkedin_badge: 'Publicación en LinkedIn',
    intel_post_expand_btn: 'Leer Guía y Código Completo',
    intel_post_collapse_btn: 'Contraer Guía Completa',
    intel_react_insightful_label: 'Perspectiva',
    intel_react_insightful_title: 'Marco con buena perspectiva',
    intel_react_applaud_label: 'Aplaudir',
    intel_react_applaud_title: 'Aplaudir ejecución',
    intel_react_scale_label: 'Escalar',
    intel_react_scale_title: 'Listo para escalar',
    intel_react_bookmarked_label: 'Guardar',
    intel_react_bookmarked_title: 'Guardar nota',
    intel_action_linkedin_label: 'LinkedIn',
    intel_action_linkedin_title: 'Ver y comentar en LinkedIn',
    intel_action_copy_label: 'Copiar',
    intel_action_copy_title: 'Copiar texto limpio de la guía al portapapeles',
    intel_action_copied_label: 'Copiado',
    intel_action_copy_failed_label: 'Error al copiar',
    intel_action_discuss_label: 'Hablar con Fabián',
    intel_action_discuss_title: 'Conversar sobre esta guía directamente con Fabián',
    intel_discuss_subject_prefix: 'Conversación estratégica:',
    intel_copy_byline: 'Por Fabián Vélez Vicente ({badge})',
    intel_copy_footer: 'Más marcos y prototipos en https://novu.works',
    intel_sidebar_aria: 'Noticias y Telemetría de Tecnología Creativa en Tiempo Real',
    intel_radar_badge: 'RADAR DE FRONTERA EN VIVO',
    intel_radar_heading: 'Flujo de IA Creativa y Sistemas',
    intel_radar_synced: 'Sincronizado: {time}',
    intel_radar_curated: 'Curado: {time}',
    intel_radar_refresh_title: 'Obtener las últimas señales de IA de Frontera y Tecnología Creativa',
    intel_radar_sync_btn: 'Sincronizar API',
    intel_radar_syncing_btn: 'Sincronizando...',
    intel_radar_tablist_aria: 'Temas del Radar de Frontera en Vivo',
    intel_radar_topic_growth: 'Diseño',
    intel_radar_stream_growth: 'Flujo de Diseño Interactivo',
    intel_radar_topic_ai: 'IA de Frontera',
    intel_radar_stream_ai: 'Flujo de IA de Frontera y Agentes',
    intel_radar_topic_data: 'Síntesis',
    intel_radar_stream_data: 'Flujo de Síntesis Conductual',
    intel_radar_topic_tech: 'WebGL/Código',
    intel_radar_stream_tech: 'Flujo de Código Creativo y WebGL',
    intel_radar_loading_aria: 'Sincronizando flujo de IA de Frontera y Tecnología Creativa en vivo',
    intel_news_live_source: 'Hacker News en Vivo',
    intel_news_live_summary: 'Discusión destacada en vivo con {points} puntos y {comments} comentarios de ingeniería.',
    intel_news_no_matches: 'No hubo resultados en vivo en Algolia para "{topic}" — mostrando archivo curado.',
    intel_news_http_error: 'Flujo en vivo no disponible (HTTP {status}) — mostrando archivo curado.',
    intel_news_offline: 'Sin conexión o tiempo agotado — mostrando archivo curado.',
    intel_time_recently: 'Reciente',
    intel_time_just_now: 'Ahora mismo',
    intel_time_min: 'hace {n}m',
    intel_time_hr: 'hace {n}h',
    intel_time_day: 'hace {n}d',
    intel_sla_badge: 'TELEMETRÍA DE PROTOTIPOS',
    intel_sla_heading: 'Subdominios Creativos y SLA de Ejecución',
    intel_sla_row1_name: 'Motor de Rúbrica LLM de JobHelper',
    intel_sla_row1_metric: '99.98% · 24ms',
    intel_sla_row2_name: 'Lente de Shaders WebRTC de Picta',
    intel_sla_row2_metric: 'En el dispositivo',
    intel_sla_row3_name: 'Síntesis Databricks Delta Lake',
    intel_sla_row3_metric: '142ms ejecución',
    intel_sla_row4_name: 'Puente de Hardware Web NFC Tocaito',
    intel_sla_row4_metric: '<300ms toque',
    intel_sla_row5_name: 'Nodos Cloud Run BizPay y Hackea',
    intel_sla_row5_metric: '100% disponibilidad',
    intel_nl_kicker: 'DESPACHO MENSUAL DEL CREADOR',
    intel_nl_title: 'El Memo de Experimentos Creativos',
    intel_nl_desc: 'Prototipos generativos de código abierto, patrones de tool-calling y experimentos de interfaz centrados en las personas, una vez al mes.',
    intel_nl_email_label: 'Correo electrónico para notas mensuales de tecnología creativa',
    intel_nl_email_hint: 'Formato: tu@ejemplo.com',
    intel_nl_email_placeholder: 'tu.correo@dominio.com',
    intel_nl_email_error: 'Ingresa un correo válido con el formato tu@ejemplo.com.',
    intel_nl_error_icon_aria: 'Error',
    intel_nl_submit_btn: 'Suscribirme',
    intel_nl_follow_linkedin: 'Seguir en LinkedIn',
    intel_nl_mailto_subject: 'Solicitud de suscripción al Memo de Experimentos Creativos',
    intel_nl_mailto_body: 'Hola Fabián,\n\nPor favor añade {email} al Memo mensual de Experimentos Creativos.\n\nEnviado desde novu.works',
    intel_nl_toast_opening: 'Vista estática: abriendo cliente de correo para solicitar el Memo para {email}',
    intel_nl_status_opening: 'Abriendo cliente de correo para solicitar el Memo de Experimentos Creativos para {email}.',
    intel_note_singular: 'nota de laboratorio',
    intel_note_plural: 'notas de laboratorio',
    intel_status_filter_shown: 'Mostrando {count} {noun} para {topic}.',
    intel_status_search_matches: '{count} {noun} que coinciden con "{query}".',
    intel_status_search_all: 'Mostrando {count} {noun}.',
    intel_status_search_cleared: 'Búsqueda limpiada. Mostrando {count} {noun}.',
    intel_status_filters_reset: 'Filtros restablecidos. Mostrando las {count} {noun}.',
    intel_status_reaction_added: 'Reacción {label} añadida. Total {count}.',
    intel_status_reaction_removed: 'Reacción {label} quitada. Total {count}.',
    intel_toast_copy_ok: 'Guía copiada al portapapeles',
    intel_status_copy_ok: 'Guía copiada al portapapeles.',
    intel_toast_copy_fail: 'Permiso del portapapeles no disponible en este navegador',
    intel_status_copy_fail: 'Permiso del portapapeles no disponible en este navegador.',
    intel_toast_radar_synced: 'Radar en vivo de IA de Frontera y Tecnología Creativa sincronizado',
    intel_status_radar_synced: '{topic} actualizado con {count} historias.',
    intel_toast_radar_empty: 'Sin resultados en vivo — mostrando archivo curado',
    intel_status_radar_empty: 'Sin resultados en vivo para {topic}; mostrando {count} historias curadas.',
    intel_toast_radar_offline: 'Feed en vivo sin conexión — mostrando archivo curado',
    intel_status_radar_offline: 'Feed en vivo sin conexión; mostrando {count} historias del archivo curado.',

    // Toasts
    toast_lang_switched: 'Idioma cambiado a Español (Puerto Rico / EE.UU.)',
  }
};

let currentLang = DEFAULT_LANG;

/**
 * Returns the currently active language ('en' | 'es')
 */
export function getLanguage() {
  return currentLang;
}

/**
 * Determines initial language:
 * 1. URL search param ?lang= (if 'en' or 'es')
 * 2. localStorage 'nov_lang' (if 'en' or 'es')
 * 3. Default: 'en' (Strictly English as requested by user)
 */
export function resolveInitialLanguage() {
  ensureSnapshots();
  try {
    if (typeof window !== 'undefined' && typeof window.location?.search === 'string') {
      const urlParams = new URLSearchParams(window.location.search);
      const queryLang = urlParams.get('lang')?.toLowerCase();
      if (queryLang && SUPPORTED_LANGS.includes(queryLang)) {
        currentLang = queryLang;
        return currentLang;
      }
    }
  } catch (e) {
    // ignore
  }

  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      const saved = localStorage.getItem('nov_lang')?.toLowerCase();
      if (saved && SUPPORTED_LANGS.includes(saved)) {
        currentLang = saved;
        return currentLang;
      }
    }
  } catch (e) {
    // ignore
  }

  currentLang = DEFAULT_LANG;
  return currentLang;
}

/**
 * Translates a given key or returns fallback
 */
export function t(key, fallback = '') {
  const dict = I18N_STRINGS[currentLang] || I18N_STRINGS.en;
  return dict[key] !== undefined ? dict[key] : (I18N_STRINGS.en[key] !== undefined ? I18N_STRINGS.en[key] : fallback);
}

/**
 * Applies deep properties into target in-place while isolating snapshots and guarding prototype keys
 */
function mergeDeep(target, source) {
  if (!isPlainObject(target) || !isPlainObject(source)) return target;
  for (const key of Object.keys(source)) {
    if (UNSAFE_MERGE_KEYS.has(key)) continue;
    const sourceVal = source[key];
    if (isPlainObject(sourceVal)) {
      if (!isPlainObject(target[key])) {
        target[key] = {};
      }
      mergeDeep(target[key], sourceVal);
    } else {
      target[key] = cloneValue(sourceVal);
    }
  }
  return target;
}

function sanitizeFragmentNodes(sourceParent, targetParent, doc) {
  const children = sourceParent?.childNodes;
  if (!children) return;
  for (const node of children) {
    if (node.nodeType === 3) {
      targetParent.appendChild(doc.createTextNode(node.nodeValue ?? ''));
      continue;
    }
    if (node.nodeType !== 1) continue;
    const tag = (node.localName || node.tagName || '').toLowerCase();
    // Match native Sanitizer API behavior: drop disallowed elements along with their content
    if (!ALLOWED_ELEMENT_SET.has(tag)) continue;

    const cleanEl = doc.createElement(tag);
    for (const attr of ALLOWED_ATTR_SET) {
      if (typeof node.hasAttribute === 'function' && node.hasAttribute(attr)) {
        cleanEl.setAttribute(attr, node.getAttribute(attr));
      }
    }
    sanitizeFragmentNodes(node, cleanEl, doc);
    targetParent.appendChild(cleanEl);
  }
}

/**
 * Inserts allowlisted inline i18n markup via native Sanitizer API (`setHTML`)
 * when available, or an inert `<template>` allowlist + `replaceChildren` fallback.
 */
export function setSafeI18nHtml(el, html) {
  if (!el) return;
  const rawHtml = html == null ? '' : String(html);

  if (typeof Element !== 'undefined' && 'setHTML' in Element.prototype && typeof el.setHTML === 'function') {
    el.setHTML(rawHtml, {
      sanitizer: {
        elements: I18N_HTML_ALLOWED_ELEMENTS,
        attributes: I18N_HTML_ALLOWED_ATTRS,
      },
    });
    return;
  }

  const doc = el.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (doc && typeof doc.createElement === 'function' && typeof doc.createDocumentFragment === 'function') {
    const template = doc.createElement('template');
    if (template && 'content' in template && template.content) {
      template.innerHTML = rawHtml;
      const fragment = doc.createDocumentFragment();
      sanitizeFragmentNodes(template.content, fragment, doc);
      if (typeof el.replaceChildren === 'function') {
        el.replaceChildren(fragment);
      } else {
        while (el.firstChild) {
          el.removeChild(el.firstChild);
        }
        el.appendChild(fragment);
      }
      return;
    }
  }

  el.textContent = rawHtml.replace(/<[^>]*>/g, '');
}

/**
 * Updates PROFILE and DISCIPLINES in-place to reflect language
 */
export function updateProfileDataForLanguage(lang) {
  ensureSnapshots();
  if (lang === 'es') {
    mergeDeep(PROFILE, PROFILE_ES);
  } else {
    // Revert to pristine English
    mergeDeep(PROFILE, PROFILE_EN);
  }
}

/**
 * Updates all DOM elements that have data-i18n attributes or targeted IDs
 */
export function updateDomTranslations(lang) {
  const resolvedLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  currentLang = resolvedLang;
  if (typeof document === 'undefined') {
    return resolvedLang;
  }
  const dict = I18N_STRINGS[resolvedLang] || I18N_STRINGS.en;

  // 1. Elements with explicit data-i18n attribute
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      if (el.getAttribute('data-i18n-html') === 'true') {
        setSafeI18nHtml(el, dict[key]);
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // 2. Elements with explicit data-i18n-title attribute
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (dict[key] !== undefined) {
      el.setAttribute('title', dict[key]);
    }
  });

  // 2b. Elements with explicit data-i18n-aria-label attribute
  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (dict[key] !== undefined) {
      el.setAttribute('aria-label', dict[key]);
    }
  });

  // 2c. Elements with explicit data-i18n-placeholder attribute
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  // 3. Document language & title
  if (document.documentElement) {
    document.documentElement.lang = resolvedLang;
  }
  if (dict.page_title) {
    document.title = dict.page_title;
  }

  // 4. Update Language toggle pill states in header
  const btnToggle = document.getElementById('btn-lang-toggle');
  if (btnToggle) {
    const enCode = btnToggle.querySelector('.lang-code-en');
    const esCode = btnToggle.querySelector('.lang-code-es');
    if (enCode && esCode) {
      if (resolvedLang === 'en') {
        enCode.classList.add('active');
        esCode.classList.remove('active');
      } else {
        enCode.classList.remove('active');
        esCode.classList.add('active');
      }
    }
    btnToggle.setAttribute('title', dict.lang_btn_title || 'Switch language / Cambiar idioma (EN / ES)');
    btnToggle.setAttribute(
      'aria-label',
      `EN / ES · ${resolvedLang === 'es' ? 'Idioma: Español. Clic para cambiar a Inglés' : 'Switch Language (Current: English)'}`
    );
  }

  return resolvedLang;
}

/**
 * Main application language switcher method
 */
export function switchLanguage(lang, appInstance, showNotification = true) {
  if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;
  currentLang = lang;

  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem('nov_lang', lang);
    }
  } catch (e) {
    // ignore
  }

  // Update data layers in-place
  updateProfileDataForLanguage(lang);

  // Update static DOM labels
  updateDomTranslations(lang);

  // If app instance provided, re-render dynamic sections
  if (appInstance) {
    try {
      if (typeof appInstance.renderCaseStudies === 'function') appInstance.renderCaseStudies();
      if (typeof appInstance.renderCompetencyMatrix === 'function') appInstance.renderCompetencyMatrix();
      if (typeof appInstance.renderProjects === 'function') appInstance.renderProjects();
      if (typeof appInstance.setRoleLens === 'function') {
        appInstance.setRoleLens(appInstance.activeRoleLens || 'master', { silent: true });
      } else {
        if (typeof appInstance.renderDossier === 'function') appInstance.renderDossier();
        if (typeof appInstance.renderPrintableResume === 'function') appInstance.renderPrintableResume();
        if (typeof appInstance.updateRecruiterScorecard === 'function') appInstance.updateRecruiterScorecard();
      }
      if (appInstance.bilingualHero && typeof appInstance.bilingualHero.setLanguage === 'function') {
        appInstance.bilingualHero.setLanguage(lang);
      }
    } catch (err) {
      console.warn('Re-rendering error upon language switch:', err);
    }

    if (showNotification && typeof appInstance.showToast === 'function') {
      const dict = I18N_STRINGS[lang] || I18N_STRINGS.en;
      appInstance.showToast(dict.toast_lang_switched);
    }
  }

  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent('novu:language-changed', { detail: { lang } }));
  }

  return currentLang;
}
