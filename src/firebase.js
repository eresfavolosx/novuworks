// ─────────────────────────────────────────────────────────────
//  Firebase Suite Integration — Novu Works
//  Official Web App: 1:907589381358:web:1f25bbc0f33d7c36e197ff
//  Project: novuworks (https://novu.works)
//  Services: Firebase Analytics & Performance Monitoring Telemetry
// ─────────────────────────────────────────────────────────────

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const MAX_RECENT_EVENTS = 20;
const MAX_PENDING_ANALYTICS_EVENTS = 20;
const IDLE_INIT_TIMEOUT_MS = 1500;
const MAX_GA_EVENT_NAME_LENGTH = 40;
const MAX_GA_STRING_VALUE_LENGTH = 100;

// Firebase client configuration loaded safely via Vite env variables or dynamic detection
// Note: Never hardcode API keys in source repository.
export const firebaseConfig = {
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'novuworks',
  appId: env.VITE_FIREBASE_APP_ID || '1:907589381358:web:1f25bbc0f33d7c36e197ff',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'novuworks.firebasestorage.app',
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'novuworks.firebaseapp.com',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '907589381358',
  projectNumber: '907589381358',
};

let app = null;
let analytics = null;
let performance = null;
let logEventFn = null;
let createPerfTraceFn = null;
let initPromise = null;
let perfTraceSeq = 0;
const pendingAnalyticsQueue = [];

// Telemetry session state
export const TELEMETRY_STATE = {
  initialized: false,
  analyticsActive: false,
  perfActive: false,
  eventsLogged: 0,
  recentEvents: [],
};

function getSafePathname() {
  if (
    typeof window !== 'undefined' &&
    window.location &&
    typeof window.location.pathname === 'string'
  ) {
    return window.location.pathname;
  }
  return '/';
}

function sanitizeAnalyticsEventName(eventName) {
  const cleaned = String(eventName)
    .trim()
    .replace(/[^A-Za-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const prefixed = cleaned
    ? (/^[A-Za-z]/.test(cleaned) ? cleaned : `e_${cleaned}`)
    : 'custom_event';
  return prefixed.slice(0, MAX_GA_EVENT_NAME_LENGTH);
}

function sanitizeAnalyticsParams(payload) {
  const sanitized = {};
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return sanitized;
  }
  for (const [rawKey, value] of Object.entries(payload)) {
    const key = String(rawKey)
      .trim()
      .replace(/[^A-Za-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, MAX_GA_EVENT_NAME_LENGTH);
    if (!key) continue;

    if (typeof value === 'string') {
      sanitized[key] = value.slice(0, MAX_GA_STRING_VALUE_LENGTH);
    } else if (typeof value === 'number') {
      if (Number.isFinite(value)) {
        sanitized[key] = value;
      }
    } else if (typeof value === 'boolean') {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function waitForIdle(timeoutMs = IDLE_INIT_TIMEOUT_MS) {
  return new Promise((resolve) => {
    try {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => resolve(), { timeout: timeoutMs });
        return;
      }
      if (
        typeof globalThis !== 'undefined' &&
        globalThis.scheduler &&
        typeof globalThis.scheduler.yield === 'function'
      ) {
        Promise.resolve(globalThis.scheduler.yield()).then(
          () => resolve(),
          () => resolve()
        );
        return;
      }
    } catch (_) {
      // Fall through to setTimeout fallback
    }
    setTimeout(resolve, 0);
  });
}

function dispatchWindowEvent(name, detail) {
  if (
    typeof window !== 'undefined' &&
    typeof window.dispatchEvent === 'function' &&
    typeof CustomEvent === 'function'
  ) {
    try {
      window.dispatchEvent(new CustomEvent(name, { detail }));
    } catch (_) {
      // Non-blocking event dispatch
    }
  }
}

function flushPendingAnalytics() {
  if (!analytics || typeof logEventFn !== 'function') {
    pendingAnalyticsQueue.length = 0;
    return;
  }
  const queued = pendingAnalyticsQueue.splice(0);
  for (const item of queued) {
    try {
      logEventFn(
        analytics,
        sanitizeAnalyticsEventName(item.name),
        sanitizeAnalyticsParams(item.payload)
      );
    } catch (_) {
      // Non-blocking telemetry
    }
  }
}

async function defaultLoadFirebaseModules() {
  const [appResult, analyticsResult, perfResult] = await Promise.allSettled([
    import('firebase/app'),
    import('firebase/analytics'),
    import('firebase/performance'),
  ]);

  if (appResult.status !== 'fulfilled') {
    throw appResult.reason;
  }

  return {
    appMod: appResult.value,
    analyticsMod: analyticsResult.status === 'fulfilled' ? analyticsResult.value : null,
    perfMod: perfResult.status === 'fulfilled' ? perfResult.value : null,
  };
}

/**
 * Initializes Firebase Analytics & Performance Monitoring lazily off the critical path.
 * In environments without an API key, runs in zero-download client telemetry mode.
 * @param {{ immediate?: boolean, apiKey?: string, loadModules?: () => Promise<any> }} [options]
 */
export async function initFirebase(options = {}) {
  if (typeof window === 'undefined') return null;
  if (initPromise) return initPromise;

  const {
    immediate = false,
    apiKey,
    loadModules = defaultLoadFirebaseModules,
  } = options && typeof options === 'object' ? options : {};

  const resolvedApiKey = typeof apiKey === 'string' ? apiKey : firebaseConfig.apiKey;

  initPromise = (async () => {
    try {
      if (!resolvedApiKey) {
        // In-app telemetry HUD active with local event bus (zero SDK download)
        pendingAnalyticsQueue.length = 0;
        TELEMETRY_STATE.initialized = true;
        TELEMETRY_STATE.analyticsActive = false;
        TELEMETRY_STATE.perfActive = false;
        console.debug(
          '[Firebase Telemetry] Running in client telemetry mode (env key not set). Telemetry HUD operational.'
        );
        dispatchWindowEvent('novu:firebase-ready', {
          analyticsActive: false,
          perfActive: false,
          mode: 'client',
        });
        return { app: null, analytics: null, performance: null };
      }

      if (!immediate) {
        await waitForIdle();
      }

      const { appMod, analyticsMod, perfMod } = await loadModules();
      if (!appMod || typeof appMod.initializeApp !== 'function') {
        throw new Error('Firebase App module unavailable');
      }

      const existingApps = typeof appMod.getApps === 'function' ? appMod.getApps() : [];
      if (existingApps.length > 0) {
        app = existingApps[0];
      } else {
        app = appMod.initializeApp({
          ...firebaseConfig,
          apiKey: resolvedApiKey,
        });
      }

      // 1. Initialize Analytics (Guarded for environment / CORS support)
      if (analyticsMod && typeof analyticsMod.getAnalytics === 'function') {
        try {
          const analyticsAvailable =
            typeof analyticsMod.isSupported === 'function'
              ? await analyticsMod.isSupported().catch(() => false)
              : true;
          if (analyticsAvailable) {
            analytics = analyticsMod.getAnalytics(app);
            logEventFn = typeof analyticsMod.logEvent === 'function' ? analyticsMod.logEvent : null;
            if (analytics && logEventFn) {
              TELEMETRY_STATE.analyticsActive = true;
            } else {
              analytics = null;
              logEventFn = null;
            }
          }
        } catch (e) {
          analytics = null;
          logEventFn = null;
          console.debug('[Firebase Analytics] Handled:', e?.message || e);
        }
      }

      // 2. Initialize Performance Monitoring
      if (perfMod && typeof perfMod.getPerformance === 'function' && 'performance' in window) {
        try {
          performance = perfMod.getPerformance(app);
          createPerfTraceFn = typeof perfMod.trace === 'function' ? perfMod.trace : null;
          TELEMETRY_STATE.perfActive = Boolean(performance);
        } catch (e) {
          performance = null;
          createPerfTraceFn = null;
          console.debug('[Firebase Perf] Handled:', e?.message || e);
        }
      }

      TELEMETRY_STATE.initialized = true;

      if (TELEMETRY_STATE.analyticsActive) {
        flushPendingAnalytics();
        logCandidateEvent('portfolio_session_start', {
          domain: window.location?.hostname || '',
          referrer: (typeof document !== 'undefined' && document.referrer) || 'direct',
          viewport_w: window.innerWidth || 0,
          viewport_h: window.innerHeight || 0,
          dpr: window.devicePixelRatio || 1,
        });
      } else {
        pendingAnalyticsQueue.length = 0;
      }

      dispatchWindowEvent('novu:firebase-ready', {
        analyticsActive: TELEMETRY_STATE.analyticsActive,
        perfActive: TELEMETRY_STATE.perfActive,
        mode: 'firebase',
      });

      return { app, analytics, performance };
    } catch (err) {
      pendingAnalyticsQueue.length = 0;
      initPromise = null;
      console.debug('[Firebase Init] Gracefully degraded:', err?.message || err);
      return null;
    }
  })();

  return initPromise;
}

/**
 * Log structured executive & recruiter interactions to Firebase Analytics
 * @param {string} eventName
 * @param {Record<string, any>} params
 */
export function logCandidateEvent(eventName, params = {}) {
  const normalizedName = typeof eventName === 'string' ? eventName.trim() : '';
  if (!normalizedName) return;

  const safeParams =
    params && typeof params === 'object' && !Array.isArray(params) ? params : {};

  const payload = {
    ...safeParams,
    timestamp: Date.now(),
    url: getSafePathname(),
  };

  TELEMETRY_STATE.eventsLogged += 1;
  TELEMETRY_STATE.recentEvents.unshift({ name: normalizedName, ...payload });
  if (TELEMETRY_STATE.recentEvents.length > MAX_RECENT_EVENTS) {
    TELEMETRY_STATE.recentEvents.pop();
  }

  if (analytics && typeof logEventFn === 'function') {
    try {
      logEventFn(
        analytics,
        sanitizeAnalyticsEventName(normalizedName),
        sanitizeAnalyticsParams(payload)
      );
    } catch (_) {
      // Non-blocking telemetry
    }
  } else if (!TELEMETRY_STATE.initialized && (firebaseConfig.apiKey || initPromise)) {
    pendingAnalyticsQueue.push({ name: normalizedName, payload });
    if (pendingAnalyticsQueue.length > MAX_PENDING_ANALYTICS_EVENTS) {
      pendingAnalyticsQueue.shift();
    }
  }

  // Dispatch custom event for in-app telemetry HUD
  dispatchWindowEvent('novu:firebase-event', { name: normalizedName, payload });
}

/**
 * Start a custom Performance trace
 * @param {string} traceName
 * @returns {{ stop: () => void }}
 */
export function startPerfTrace(traceName) {
  const name =
    typeof traceName === 'string' && traceName.trim() ? traceName.trim() : 'unnamed_trace';

  if (performance && typeof createPerfTraceFn === 'function') {
    try {
      const perfTrace = createPerfTraceFn(performance, name);
      perfTrace.start();
      let stopped = false;
      return {
        stop: () => {
          if (stopped) return;
          stopped = true;
          try {
            perfTrace.stop();
          } catch (_) {}
        },
      };
    } catch (_) {}
  }

  // Fallback high-resolution User Timing measure with unique mark cleanup
  perfTraceSeq += 1;
  const startMark = `${name}_start_${perfTraceSeq}`;
  const perfApi = typeof globalThis !== 'undefined' ? globalThis.performance : undefined;
  let hasMark = false;
  try {
    if (perfApi && typeof perfApi.mark === 'function') {
      perfApi.mark(startMark);
      hasMark = true;
    }
  } catch (_) {}

  let stopped = false;
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        if (hasMark && perfApi && typeof perfApi.measure === 'function') {
          perfApi.measure(name, startMark);
        }
      } catch (_) {
      } finally {
        try {
          if (hasMark && perfApi && typeof perfApi.clearMarks === 'function') {
            perfApi.clearMarks(startMark);
          }
        } catch (_) {}
      }
    },
  };
}
