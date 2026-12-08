import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

let caseSeq = 0;
const savedGlobals = new Map();

function setGlobal(key, value) {
  if (!savedGlobals.has(key)) {
    savedGlobals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  }
  if (value === undefined) {
    delete globalThis[key];
  } else {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
}

function restoreGlobals() {
  for (const [key, descriptor] of savedGlobals.entries()) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      delete globalThis[key];
    }
  }
  savedGlobals.clear();
}

async function loadFreshFirebaseModule() {
  caseSeq += 1;
  return import(`../src/firebase.js?case=${caseSeq}`);
}

function createMockWindow(overrides = {}) {
  const dispatched = [];
  const win = {
    location: {
      pathname: '/portfolio',
      hostname: 'novu.works',
    },
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 2,
    performance: globalThis.performance,
    dispatchEvent(event) {
      dispatched.push(event);
      return true;
    },
    ...overrides,
  };
  return { win, dispatched };
}

class MockCustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
}

describe('firebase telemetry module', () => {
  afterEach(() => {
    restoreGlobals();
  });

  it('safely records events in SSR/Node without window and caps recentEvents at 20', async () => {
    setGlobal('window', undefined);
    const { TELEMETRY_STATE, initFirebase, logCandidateEvent } = await loadFreshFirebaseModule();

    assert.equal(await initFirebase(), null);

    logCandidateEvent('', { ignored: true });
    logCandidateEvent('   ', { ignored: true });
    assert.equal(TELEMETRY_STATE.eventsLogged, 0);

    logCandidateEvent('node_safe_event', null);
    assert.equal(TELEMETRY_STATE.eventsLogged, 1);
    assert.equal(TELEMETRY_STATE.recentEvents[0].name, 'node_safe_event');
    assert.equal(TELEMETRY_STATE.recentEvents[0].url, '/');

    for (let i = 0; i < 25; i += 1) {
      logCandidateEvent(`evt_${i}`, { index: i });
    }
    assert.equal(TELEMETRY_STATE.eventsLogged, 26);
    assert.equal(TELEMETRY_STATE.recentEvents.length, 20);
    assert.equal(TELEMETRY_STATE.recentEvents[0].name, 'evt_24');
  });

  it('skips loading Firebase SDK completely when no API key is configured', async () => {
    const { win, dispatched } = createMockWindow();
    setGlobal('window', win);
    setGlobal('CustomEvent', MockCustomEvent);

    const { TELEMETRY_STATE, initFirebase, logCandidateEvent } = await loadFreshFirebaseModule();

    let loadCalled = 0;
    const result = await initFirebase({
      loadModules: async () => {
        loadCalled += 1;
        return {};
      },
    });

    assert.deepEqual(result, { app: null, analytics: null, performance: null });
    assert.equal(loadCalled, 0);
    assert.equal(TELEMETRY_STATE.initialized, true);
    assert.equal(TELEMETRY_STATE.analyticsActive, false);
    assert.equal(TELEMETRY_STATE.perfActive, false);

    const readyEvent = dispatched.find((evt) => evt.type === 'novu:firebase-ready');
    assert.ok(readyEvent);
    assert.deepEqual(readyEvent.detail, {
      analyticsActive: false,
      perfActive: false,
      mode: 'client',
    });

    logCandidateEvent('client_only_click', { lens: 'master' });
    assert.equal(TELEMETRY_STATE.eventsLogged, 1);
    const eventNotice = dispatched.find((evt) => evt.type === 'novu:firebase-event');
    assert.equal(eventNotice?.detail.name, 'client_only_click');
  });

  it('defers SDK dynamic import until idle when immediate is false', async () => {
    let idleCallback = null;
    const { win } = createMockWindow({
      requestIdleCallback(cb, opts) {
        idleCallback = { cb, opts };
        return 1;
      },
    });
    setGlobal('window', win);
    setGlobal('document', { referrer: 'https://google.com' });
    setGlobal('CustomEvent', MockCustomEvent);

    const { initFirebase, TELEMETRY_STATE } = await loadFreshFirebaseModule();

    let loadCalls = 0;
    const promise = initFirebase({
      apiKey: 'mock-firebase-key',
      loadModules: async () => {
        loadCalls += 1;
        return {
          appMod: {
            getApps: () => [],
            initializeApp: (cfg) => ({ cfg }),
          },
          analyticsMod: {
            isSupported: async () => true,
            getAnalytics: (app) => ({ app }),
            logEvent: () => {},
          },
          perfMod: {
            getPerformance: () => ({}),
            trace: () => ({ start() {}, stop() {} }),
          },
        };
      },
    });

    // Yield microtasks; SDK must still wait for requestIdleCallback
    await Promise.resolve();
    assert.equal(loadCalls, 0);
    assert.ok(idleCallback);
    assert.equal(idleCallback.opts.timeout, 1500);

    idleCallback.cb();
    await promise;

    assert.equal(loadCalls, 1);
    assert.equal(TELEMETRY_STATE.initialized, true);
    assert.equal(TELEMETRY_STATE.analyticsActive, true);
    assert.equal(TELEMETRY_STATE.perfActive, true);
  });

  it('enforces single-flight init, flushes buffered early events in order, and sanitizes GA4 payloads', async () => {
    const { win, dispatched } = createMockWindow();
    setGlobal('window', win);
    setGlobal('document', { referrer: '' });
    setGlobal('CustomEvent', MockCustomEvent);

    const { initFirebase, logCandidateEvent, TELEMETRY_STATE } = await loadFreshFirebaseModule();

    let resolveLoad;
    let loadCalls = 0;
    const loggedCalls = [];

    const loadModules = () => {
      loadCalls += 1;
      return new Promise((resolve) => {
        resolveLoad = () =>
          resolve({
            appMod: {
              getApps: () => [],
              initializeApp: (cfg) => ({ name: '[DEFAULT]', cfg }),
            },
            analyticsMod: {
              isSupported: async () => true,
              getAnalytics: (app) => ({ app }),
              logEvent: (_analytics, name, params) => {
                loggedCalls.push({ name, params });
              },
            },
            perfMod: {
              getPerformance: () => ({ perf: true }),
              trace: () => ({ start() {}, stop() {} }),
            },
          });
      });
    };

    const p1 = initFirebase({ apiKey: 'mock-firebase-key', immediate: true, loadModules });
    const p2 = initFirebase({ apiKey: 'mock-firebase-key', immediate: true, loadModules });

    logCandidateEvent('99-invalid event name with way too many characters overall', {
      'bad-key': 'x'.repeat(140),
      nested: { drop: true },
      nanNum: Number.NaN,
      okBool: true,
      okNum: 42,
    });
    logCandidateEvent('second_early_event', { step: 2 });

    resolveLoad();
    const [r1, r2] = await Promise.all([p1, p2]);

    assert.equal(loadCalls, 1);
    assert.equal(r1, r2);
    assert.equal(TELEMETRY_STATE.initialized, true);
    assert.equal(loggedCalls.length, 3);

    const [first, second, sessionStart] = loggedCalls;
    assert.match(first.name, /^[A-Za-z][A-Za-z0-9_]{0,39}$/);
    assert.ok(first.name.length <= 40);
    assert.equal(first.params.bad_key.length, 100);
    assert.equal('nested' in first.params, false);
    assert.equal('nanNum' in first.params, false);
    assert.equal(first.params.okBool, true);
    assert.equal(first.params.okNum, 42);

    assert.equal(second.name, 'second_early_event');
    assert.equal(second.params.step, 2);

    assert.equal(sessionStart.name, 'portfolio_session_start');
    assert.equal(sessionStart.params.referrer, 'direct');

    const readyEvents = dispatched.filter((evt) => evt.type === 'novu:firebase-ready');
    assert.equal(readyEvents.length, 1);
  });

  it('isolates analytics unsupported/failure from performance init and allows recovery after module load failure', async () => {
    const { win } = createMockWindow();
    setGlobal('window', win);
    setGlobal('CustomEvent', MockCustomEvent);

    // Case A: analytics unsupported while performance initializes
    const modA = await loadFreshFirebaseModule();
    const resA = await modA.initFirebase({
      apiKey: 'mock-firebase-key',
      immediate: true,
      loadModules: async () => ({
        appMod: {
          getApps: () => [{ existing: true }],
          initializeApp: () => {
            throw new Error('should reuse existing app');
          },
        },
        analyticsMod: {
          isSupported: async () => false,
          getAnalytics: () => ({}),
          logEvent: () => {},
        },
        perfMod: {
          getPerformance: () => ({ ok: true }),
          trace: () => ({ start() {}, stop() {} }),
        },
      }),
    });

    assert.deepEqual(resA.app, { existing: true });
    assert.equal(resA.analytics, null);
    assert.deepEqual(resA.performance, { ok: true });
    assert.equal(modA.TELEMETRY_STATE.initialized, true);
    assert.equal(modA.TELEMETRY_STATE.analyticsActive, false);
    assert.equal(modA.TELEMETRY_STATE.perfActive, true);

    // Case B: module loader rejects, degrades gracefully, and allows retry
    const modB = await loadFreshFirebaseModule();
    const failed = await modB.initFirebase({
      apiKey: 'mock-firebase-key',
      immediate: true,
      loadModules: async () => {
        throw new Error('network failed');
      },
    });
    assert.equal(failed, null);
    assert.equal(modB.TELEMETRY_STATE.initialized, false);

    const recovered = await modB.initFirebase({
      apiKey: 'mock-firebase-key',
      immediate: true,
      loadModules: async () => ({
        appMod: {
          getApps: () => [],
          initializeApp: () => ({ recovered: true }),
        },
        analyticsMod: null,
        perfMod: null,
      }),
    });
    assert.deepEqual(recovered?.app, { recovered: true });
    assert.equal(modB.TELEMETRY_STATE.initialized, true);
  });

  it('creates unique fallback User Timing marks, cleans them up, and guards double-stop on both fallback and native traces', async () => {
    const marks = [];
    const measures = [];
    const cleared = [];
    const mockPerf = {
      mark(name) {
        marks.push(name);
      },
      measure(name, startMark) {
        measures.push({ name, startMark });
      },
      clearMarks(name) {
        cleared.push(name);
      },
    };
    setGlobal('performance', mockPerf);

    const { win } = createMockWindow({ performance: mockPerf });
    setGlobal('window', win);
    setGlobal('CustomEvent', MockCustomEvent);

    const { initFirebase, startPerfTrace } = await loadFreshFirebaseModule();

    // Fallback User Timing traces
    const t1 = startPerfTrace('webgl_init');
    const t2 = startPerfTrace('webgl_init');
    assert.equal(marks.length, 2);
    assert.notEqual(marks[0], marks[1]);

    t1.stop();
    t1.stop();
    t2.stop();

    assert.equal(measures.length, 2);
    assert.deepEqual(cleared, marks);

    // Native Firebase Performance trace after init
    let nativeStarts = 0;
    let nativeStops = 0;
    await initFirebase({
      apiKey: 'mock-firebase-key',
      immediate: true,
      loadModules: async () => ({
        appMod: {
          getApps: () => [],
          initializeApp: () => ({}),
        },
        analyticsMod: null,
        perfMod: {
          getPerformance: () => ({ nativePerf: true }),
          trace: (_perf, traceName) => {
            assert.equal(traceName, 'native_op');
            return {
              start() {
                nativeStarts += 1;
              },
              stop() {
                nativeStops += 1;
              },
            };
          },
        },
      }),
    });

    const nativeTrace = startPerfTrace('native_op');
    nativeTrace.stop();
    nativeTrace.stop();
    assert.equal(nativeStarts, 1);
    assert.equal(nativeStops, 1);
  });
});
