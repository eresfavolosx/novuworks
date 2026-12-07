// ─────────────────────────────────────────────────────────────
//  Spatial Immersion & Hardware Sensor Suite — Novu Works
//  Engineers 6DoF Gyroscope, Precision GPS Geodesic Telemetry,
//  Tactile Haptics & Environmental Hardware Awareness
// ─────────────────────────────────────────────────────────────

import { logCandidateEvent } from './firebase.js';
import { t, getLanguage } from './i18n.js';

// San Juan, Puerto Rico Headquarters Benchmark
export const SAN_JUAN_COORDS = {
  lat: 18.4655,
  lon: -66.1057,
  label: 'San Juan, Puerto Rico (HQ)',
  timezone: 'America/Puerto_Rico',
};

const TILT_EPSILON = 0.001;
const DOM_WRITE_THRESHOLD = 0.005;
const DOM_WRITE_INTERVAL_MS = 50;
const GYRO_DAMPING_RATE = 5.6;
const POINTER_DAMPING_RATE = 3.7;
const MAX_DT_SECONDS = 0.1;
const GYRO_PROBE_TIMEOUT_MS = 350;

const TIMEZONE_FALLBACK_COORDS = [
  ['Puerto_Rico', 18.4655, -66.1057],
  ['Santo_Domingo', 18.4861, -69.9312],
  ['New_York', 40.7128, -74.0060],
  ['Eastern', 40.7128, -74.0060],
  ['Miami', 25.7617, -80.1918],
  ['Detroit', 42.3314, -83.0458],
  ['Toronto', 43.6532, -79.3832],
  ['Chicago', 41.8781, -87.6298],
  ['Central', 41.8781, -87.6298],
  ['Mexico_City', 19.4326, -99.1332],
  ['Denver', 39.7392, -104.9903],
  ['Mountain', 39.7392, -104.9903],
  ['Los_Angeles', 34.0522, -118.2437],
  ['Pacific', 34.0522, -118.2437],
  ['Bogota', 4.7110, -74.0721],
  ['Lima', -12.0464, -77.0428],
  ['Sao_Paulo', -23.5505, -46.6333],
  ['Buenos_Aires', -34.6037, -58.3816],
  ['London', 51.5074, -0.1278],
  ['Madrid', 40.4168, -3.7038],
  ['Paris', 48.8566, 2.3522],
  ['Berlin', 52.5200, 13.4050],
  ['Europe', 51.5074, -0.1278],
  ['Tokyo', 35.6762, 139.6503],
  ['Singapore', 1.3521, 103.8198],
  ['Sydney', -33.8688, 151.2093],
];

const CARDINALS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatTemplate(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) =>
    Object.hasOwn(vars, key) ? String(vars[key]) : `{${key}}`
  );
}

/**
 * Coordinates 6DoF gyroscope/pointer parallax, GPS geodesic telemetry,
 * tactile haptics, and battery/network environmental awareness.
 */
export class SpatialImmersionEngine {
  constructor(canvas3d = null) {
    this.canvas3d = canvas3d;

    // Gyroscope & Orientation state
    this.hasGyro = false;
    this.gyroActive = false;
    this.requiresPermission = false;
    this.prefersReducedMotion = false;
    this.rawPitch = 0; // beta: -180 to 180
    this.rawRoll = 0;  // gamma: -90 to 90
    this.tiltX = 0;    // normalized: -1 to 1
    this.tiltY = 0;    // normalized: -1 to 1
    this.targetTiltX = 0;
    this.targetTiltY = 0;

    // GPS & Geodesic Telemetry state
    this.visitorLocation = null;
    this.geodesicTelemetry = null;
    this.gpsPermission = 'prompt'; // 'prompt' | 'granted' | 'denied' | 'unavailable'

    // Environmental state
    this.battery = null;
    this.isLowPowerMode = false;
    this.networkInfo = null;

    // Listeners & animation loop lifecycle
    this.rafId = null;
    this.listenersAttached = false;
    this.initialized = false;
    this.isDestroyed = false;
    this._abortController = null;
    this._lastFrameTime = 0;
    this._lastAppliedX = null;
    this._lastAppliedY = null;
    this._lastDomWriteTime = 0;
    this._lastBadgeRoll = null;
    this._lastBadgePitch = null;
    this._gpsPromise = null;
    this._gyroPermissionPromise = null;
  }

  /**
   * Initializes motion preferences, sensors, geodesic fallback, and listeners.
   */
  init() {
    if (this.initialized) return;
    this.isDestroyed = false;
    this.initialized = true;
    this._abortController = new AbortController();

    this.initMotionPreference();
    this.initGyroscope();
    this.initDesktopParallaxFallback();
    this.initEnvironmentalSensors();
    this.initGeodesicFallback();
    this.startInterpolationLoop();

    if (typeof window !== 'undefined') {
      window.addEventListener(
        'novu:language-changed',
        () => {
          this.updateHudGyroBadge(true);
          this.updateHudGpsBadge();
        },
        { signal: this._abortController.signal }
      );
    }
  }

  initMotionPreference() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = Boolean(mql.matches);

    const onChange = (e) => {
      this.prefersReducedMotion = Boolean(e.matches);
      if (this.prefersReducedMotion) {
        this._settleNeutralTilt();
      } else {
        this._scheduleInterpolation();
      }
      this.updateHudGyroBadge(true);
    };

    try {
      mql.addEventListener('change', onChange, { signal: this._abortController?.signal });
    } catch (_) {
      if (typeof mql.addListener === 'function') {
        mql.addListener(onChange);
      }
    }

    if (this.prefersReducedMotion) {
      this._settleNeutralTilt();
    }
  }

  _settleNeutralTilt() {
    if (this.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._lastFrameTime = 0;
    this.targetTiltX = 0;
    this.targetTiltY = 0;
    this.tiltX = 0;
    this.tiltY = 0;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._applyTiltOutputs(now, true);
  }

  // ─────────────────────────────────────────────────────────────
  // 1. Spatial Gyroscope & DeviceOrientation
  // ─────────────────────────────────────────────────────────────
  initGyroscope() {
    if (typeof window === 'undefined') return;

    if ('DeviceOrientationEvent' in window) {
      // Check if permission API exists (iOS 13+)
      if (typeof window.DeviceOrientationEvent?.requestPermission === 'function') {
        this.requiresPermission = true;
      } else {
        // Android, Chrome, and standard devices listen directly
        this.attachGyroListener();
      }
    }
  }

  /**
   * Requests gyroscope permission on iOS 13+ or verifies live orientation telemetry.
   * @returns {Promise<boolean>}
   */
  async requestGyroPermission() {
    if (this._gyroPermissionPromise) {
      return this._gyroPermissionPromise;
    }

    const run = async () => {
      if (
        typeof window !== 'undefined' &&
        typeof window.DeviceOrientationEvent?.requestPermission === 'function'
      ) {
        try {
          const response = await window.DeviceOrientationEvent.requestPermission();
          if (response === 'granted') {
            this.attachGyroListener();
            logCandidateEvent('spatial_gyro_permission', { status: 'granted' });
            this.hapticSuccess();
            return true;
          }
          logCandidateEvent('spatial_gyro_permission', { status: 'denied' });
          return false;
        } catch (err) {
          console.debug('[Spatial Gyro] Permission error:', err.message);
          return false;
        }
      }

      if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
        return false;
      }

      this.attachGyroListener();
      if (this.hasGyro) {
        return true;
      }

      return this._probeGyroAvailability();
    };

    this._gyroPermissionPromise = run().finally(() => {
      this._gyroPermissionPromise = null;
    });
    return this._gyroPermissionPromise;
  }

  _probeGyroAvailability() {
    if (typeof window === 'undefined' || this.isDestroyed) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      let settled = false;
      let timeoutId = null;

      const controllerSignal = this._abortController?.signal;
      const supportsCompositeTimeout =
        typeof AbortSignal !== 'undefined' &&
        typeof AbortSignal.timeout === 'function' &&
        typeof AbortSignal.any === 'function';

      const probeSignal = supportsCompositeTimeout
        ? AbortSignal.any(
            controllerSignal
              ? [controllerSignal, AbortSignal.timeout(GYRO_PROBE_TIMEOUT_MS)]
              : [AbortSignal.timeout(GYRO_PROBE_TIMEOUT_MS)]
          )
        : controllerSignal;

      const cleanup = () => {
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        window.removeEventListener('deviceorientation', onProbeEvent);
        probeSignal?.removeEventListener('abort', onAbort);
      };

      const finish = (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      };

      const onProbeEvent = (e) => {
        const hasBeta = typeof e.beta === 'number' && Number.isFinite(e.beta);
        const hasGamma = typeof e.gamma === 'number' && Number.isFinite(e.gamma);
        if (hasBeta || hasGamma) {
          finish(true);
        }
      };

      const onAbort = () => finish(false);

      if (probeSignal?.aborted) {
        finish(false);
        return;
      }

      window.addEventListener('deviceorientation', onProbeEvent, { passive: true });
      probeSignal?.addEventListener('abort', onAbort, { once: true });

      if (!supportsCompositeTimeout) {
        timeoutId = setTimeout(() => finish(false), GYRO_PROBE_TIMEOUT_MS);
      }
    });
  }

  attachGyroListener() {
    if (typeof window === 'undefined' || this.listenersAttached || this.isDestroyed) return;
    this.listenersAttached = true;

    window.addEventListener(
      'deviceorientation',
      (e) => {
        const hasBeta = typeof e.beta === 'number' && Number.isFinite(e.beta);
        const hasGamma = typeof e.gamma === 'number' && Number.isFinite(e.gamma);
        if (!hasBeta && !hasGamma) return;

        this.hasGyro = true;
        this.gyroActive = true;

        if (hasBeta) this.rawPitch = e.beta;
        if (hasGamma) this.rawRoll = e.gamma;

        if (!this.prefersReducedMotion) {
          // Normalize roll (-45° to +45° typical hand-tilt range)
          const clampedRoll = clamp(this.rawRoll, -45, 45);
          this.targetTiltX = clampedRoll / 45;

          // Normalize pitch (assuming 35° resting reading angle)
          const adjustedPitch = (hasBeta ? this.rawPitch : 35) - 35;
          const clampedPitch = clamp(adjustedPitch, -45, 45);
          this.targetTiltY = clampedPitch / 45;

          this._scheduleInterpolation();
        }

        this.updateHudGyroBadge();
      },
      { passive: true, signal: this._abortController?.signal }
    );

    logCandidateEvent('spatial_gyro_active', { source: 'deviceorientation' });
  }

  initDesktopParallaxFallback() {
    if (typeof window === 'undefined') return;

    // On non-gyro devices, pointer coordinates drive demand-based spatial parallax
    window.addEventListener(
      'pointermove',
      (e) => {
        if (this.hasGyro || this.prefersReducedMotion || e.pointerType === 'touch') return;

        const vw = window.innerWidth || 1;
        const vh = window.innerHeight || 1;
        const normX = clamp((e.clientX / vw) * 2 - 1, -1, 1);
        const normY = clamp(-(e.clientY / vh) * 2 + 1, -1, 1);

        this.targetTiltX = normX;
        this.targetTiltY = -normY;
        this._scheduleInterpolation();
      },
      { passive: true, signal: this._abortController?.signal }
    );
  }

  startInterpolationLoop() {
    if (typeof document !== 'undefined') {
      document.addEventListener(
        'visibilitychange',
        () => {
          if (document.hidden) {
            if (this.rafId && typeof cancelAnimationFrame === 'function') {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
            this._lastFrameTime = 0;
          } else {
            this._scheduleInterpolation();
          }
        },
        { signal: this._abortController?.signal }
      );
    }

    this._scheduleInterpolation();
  }

  _scheduleInterpolation() {
    if (typeof requestAnimationFrame !== 'function') return;
    if (this.isDestroyed || this.prefersReducedMotion || this.rafId) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    const needsStep =
      Math.abs(this.targetTiltX - this.tiltX) > TILT_EPSILON ||
      Math.abs(this.targetTiltY - this.tiltY) > TILT_EPSILON;

    if (!needsStep) {
      this.tiltX = this.targetTiltX;
      this.tiltY = this.targetTiltY;
      return;
    }

    this.rafId = requestAnimationFrame((now) => this._stepInterpolation(now));
  }

  _stepInterpolation(now) {
    this.rafId = null;
    if (this.isDestroyed || this.prefersReducedMotion || (typeof document !== 'undefined' && document.hidden)) {
      this._lastFrameTime = 0;
      return;
    }

    const dt =
      this._lastFrameTime > 0
        ? clamp((now - this._lastFrameTime) / 1000, 0, MAX_DT_SECONDS)
        : 1 / 60;
    this._lastFrameTime = now;

    // Frame-rate-independent exponential damping
    const rate = this.hasGyro ? GYRO_DAMPING_RATE : POINTER_DAMPING_RATE;
    const alpha = 1 - Math.exp(-rate * dt);

    this.tiltX += (this.targetTiltX - this.tiltX) * alpha;
    this.tiltY += (this.targetTiltY - this.tiltY) * alpha;

    const converged =
      Math.abs(this.targetTiltX - this.tiltX) <= TILT_EPSILON &&
      Math.abs(this.targetTiltY - this.tiltY) <= TILT_EPSILON;

    if (converged) {
      this.tiltX = this.targetTiltX;
      this.tiltY = this.targetTiltY;
      this._lastFrameTime = 0;
      this._applyTiltOutputs(now, true);
      return;
    }

    this._applyTiltOutputs(now, false);
    this.rafId = requestAnimationFrame((ts) => this._stepInterpolation(ts));
  }

  _applyTiltOutputs(now, force = false) {
    if (this.canvas3d && typeof this.canvas3d.setSpatialTilt === 'function') {
      this.canvas3d.setSpatialTilt(this.tiltX, this.tiltY);
    }

    const dx = Math.abs(this.tiltX - (this._lastAppliedX ?? 999));
    const dy = Math.abs(this.tiltY - (this._lastAppliedY ?? 999));
    const shouldWrite =
      (force && (dx > 0.0005 || dy > 0.0005)) ||
      ((dx > DOM_WRITE_THRESHOLD || dy > DOM_WRITE_THRESHOLD) &&
        now - this._lastDomWriteTime >= DOM_WRITE_INTERVAL_MS);

    if (!shouldWrite) return;

    this._lastAppliedX = this.tiltX;
    this._lastAppliedY = this.tiltY;
    this._lastDomWriteTime = now;

    if (typeof document !== 'undefined') {
      // Scope --tilt-x strictly to the spatial gyro button instead of document.documentElement
      const gyroBtn = document.getElementById('btn-spatial-gyro');
      if (gyroBtn) {
        gyroBtn.style.setProperty('--tilt-x', this.tiltX.toFixed(3));
      }
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('novu:spatial-tilt', {
          detail: { tiltX: this.tiltX, tiltY: this.tiltY },
        })
      );
    }
  }

  _setAccessibleLabelIfAllowed(el, label) {
    if (typeof el?.matches === 'function' && el.matches('button, a[href], [role]')) {
      el.setAttribute('aria-label', label);
    }
  }

  updateHudGyroBadge(force = false) {
    if (typeof document === 'undefined') return;
    const badge = document.getElementById('hud-spatial-gyro-badge');
    if (!badge) return;

    const rollDeg = Math.round(this.rawRoll);
    const pitchDeg = Math.round(this.rawPitch);
    if (!force && rollDeg === this._lastBadgeRoll && pitchDeg === this._lastBadgePitch) {
      return;
    }
    this._lastBadgeRoll = rollDeg;
    this._lastBadgePitch = pitchDeg;

    const rollSigned = `${rollDeg > 0 ? '+' : ''}${rollDeg}`;
    const pitchSigned = `${pitchDeg > 0 ? '+' : ''}${pitchDeg}`;

    let iconEl = badge.querySelector('.gyro-icon');
    let textEl = badge.querySelector('.gyro-readout');
    if (!iconEl || !textEl) {
      iconEl = document.createElement('span');
      iconEl.className = 'gyro-icon';
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.textContent = '🧭';

      textEl = document.createElement('span');
      textEl.className = 'gyro-readout';
      badge.replaceChildren(iconEl, textEl);
    }

    iconEl.style.transform = this.prefersReducedMotion ? 'none' : `rotate(${rollDeg}deg)`;
    textEl.textContent = formatTemplate(
      t('spatial_gyro_readout', 'Spatial {roll}° / {pitch}°'),
      { roll: rollSigned, pitch: pitchSigned }
    );

    this._setAccessibleLabelIfAllowed(
      badge,
      formatTemplate(
        t('spatial_gyro_aria', 'Spatial orientation: roll {roll} degrees, pitch {pitch} degrees'),
        { roll: rollSigned, pitch: pitchSigned }
      )
    );
    badge.classList.add('active');
  }

  // ─────────────────────────────────────────────────────────────
  // 2. Precision GPS & Geodesic Telemetry to San Juan HQ
  // ─────────────────────────────────────────────────────────────
  async requestPrecisionGps() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return this.geodesicTelemetry;
    }

    if (this._gpsPromise) {
      return this._gpsPromise;
    }

    this.hapticTick();

    this._gpsPromise = new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.gpsPermission = 'granted';
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const accuracy = Math.round(pos.coords.accuracy);

          this.visitorLocation = { lat, lon, accuracy, source: 'gps' };
          this.geodesicTelemetry = this.calculateGeodesicToSanJuan(lat, lon);

          logCandidateEvent('gps_precision_telemetry', {
            distance_mi: this.geodesicTelemetry.distanceMiles,
            bearing_deg: this.geodesicTelemetry.bearingDeg,
            accuracy_m: accuracy,
          });

          this.hapticSuccess();
          this.updateHudGpsBadge();
          resolve(this.geodesicTelemetry);
        },
        (err) => {
          if (err?.code === 1) {
            this.gpsPermission = 'denied';
          } else if (this.gpsPermission !== 'granted') {
            this.gpsPermission = 'unavailable';
          }
          console.debug('[GPS] Geolocation prompt declined:', err?.message || 'unavailable');
          if (!this.geodesicTelemetry) {
            this.initGeodesicFallback();
          }
          resolve(this.geodesicTelemetry);
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
      );
    }).finally(() => {
      this._gpsPromise = null;
    });

    return this._gpsPromise;
  }

  async initGeodesicFallback() {
    // If GPS is not yet requested, probe timezone to estimate baseline coordinates
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const matched = TIMEZONE_FALLBACK_COORDS.find(([token]) => tz.includes(token));
      const estLat = matched ? matched[1] : 37.7749;
      const estLon = matched ? matched[2] : -122.4194;

      this.visitorLocation = { lat: estLat, lon: estLon, source: 'timezone_estimate' };
      this.geodesicTelemetry = this.calculateGeodesicToSanJuan(estLat, estLon);
      this.updateHudGpsBadge();
    } catch (_) {}
  }

  /**
   * Great-Circle Distance (Haversine Formula) & Forward Azimuth Heading
   */
  calculateGeodesicToSanJuan(lat1, lon1) {
    const safeLat1 = Number.isFinite(lat1) ? lat1 : SAN_JUAN_COORDS.lat;
    const safeLon1 = Number.isFinite(lon1) ? lon1 : SAN_JUAN_COORDS.lon;
    const lat2 = SAN_JUAN_COORDS.lat;
    const lon2 = SAN_JUAN_COORDS.lon;

    const R_km = 6371.0;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;

    const dLat = toRad(lat2 - safeLat1);
    const dLon = toRad(lon2 - safeLon1);
    const rLat1 = toRad(safeLat1);
    const rLat2 = toRad(lat2);

    // Clamp haversine term to [0, 1] so antipodal rounding cannot yield NaN
    const sinHalfLat = Math.sin(dLat / 2);
    const sinHalfLon = Math.sin(dLon / 2);
    const rawA =
      sinHalfLat * sinHalfLat +
      Math.cos(rLat1) * Math.cos(rLat2) * sinHalfLon * sinHalfLon;
    const a = clamp(rawA, 0, 1);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const rawKm = R_km * c;
    const distanceKm = Math.round(rawKm);
    const distanceMiles = Math.round(rawKm * 0.621371);
    const distanceNautical = Math.round(rawKm * 0.539957);

    // Forward Azimuth (Bearing)
    const y = Math.sin(dLon) * Math.cos(rLat2);
    const x =
      Math.cos(rLat1) * Math.sin(rLat2) -
      Math.sin(rLat1) * Math.cos(rLat2) * Math.cos(dLon);
    const bearingDeg = Math.round((toDeg(Math.atan2(y, x)) + 360) % 360);
    const cardinal = CARDINALS[Math.round(bearingDeg / 22.5) % 16];

    // Speed of Light in Fiber Transit Delay (200,000 km/s)
    const fiberLatencyMs = Math.round((rawKm / 200000) * 1000 * 2);

    return {
      distanceMiles,
      distanceKm,
      distanceNautical,
      bearingDeg,
      cardinal,
      fiberLatencyMs,
      target: SAN_JUAN_COORDS.label,
    };
  }

  updateHudGpsBadge() {
    if (typeof document === 'undefined') return;
    const badge = document.getElementById('hud-geodesic-badge');
    if (!badge || !this.geodesicTelemetry) return;

    const { distanceMiles, distanceKm, cardinal, bearingDeg, fiberLatencyMs } = this.geodesicTelemetry;
    const locale = getLanguage() === 'es' ? 'es-PR' : 'en-US';
    const milesStr = distanceMiles.toLocaleString(locale);
    const kmStr = distanceKm.toLocaleString(locale);

    const iconEl = document.createElement('span');
    iconEl.setAttribute('aria-hidden', 'true');

    const textEl = document.createElement('span');

    if (distanceMiles < 10) {
      iconEl.className = 'geo-flag';
      iconEl.textContent = '🇵🇷';
      textEl.textContent = t('spatial_gps_local', 'San Juan Local HQ');
      this._setAccessibleLabelIfAllowed(
        badge,
        t('spatial_gps_local_aria', 'San Juan Local HQ, Puerto Rico')
      );
    } else {
      iconEl.className = 'geo-icon';
      iconEl.textContent = '🧭';
      textEl.textContent = formatTemplate(
        t('spatial_gps_distance', '{miles} mi to San Juan HQ ({bearing}° {cardinal})'),
        { miles: milesStr, bearing: bearingDeg, cardinal }
      );
      this._setAccessibleLabelIfAllowed(
        badge,
        formatTemplate(
          t(
            'spatial_gps_aria',
            '{miles} miles ({km} kilometers) to San Juan HQ, heading {bearing} degrees {cardinal}, theoretical fiber transit {latency} milliseconds'
          ),
          {
            miles: milesStr,
            km: kmStr,
            bearing: bearingDeg,
            cardinal,
            latency: fiberLatencyMs,
          }
        )
      );
    }

    badge.replaceChildren(iconEl, ' ', textEl);
    badge.setAttribute(
      'title',
      formatTemplate(
        t(
          'spatial_gps_tooltip',
          'Great-Circle Distance: {miles} miles ({km} km) · Heading: {bearing}° {cardinal} · Theoretical Fiber Transit: ~{latency}ms. Click to recalculate via GPS.'
        ),
        {
          miles: milesStr,
          km: kmStr,
          bearing: bearingDeg,
          cardinal,
          latency: fiberLatencyMs,
        }
      )
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 3. Tactile Haptic Micro-Engine
  // ─────────────────────────────────────────────────────────────
  _vibrate(pattern) {
    if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try {
      navigator.vibrate(pattern);
    } catch (_) {}
  }

  hapticTick() {
    this._vibrate(4);
  }

  hapticClick() {
    this._vibrate(8);
  }

  hapticSuccess() {
    this._vibrate([10, 30, 15]);
  }

  hapticChime() {
    this._vibrate([12, 40, 16]);
  }

  // ─────────────────────────────────────────────────────────────
  // 4. Environmental Hardware Awareness (Battery & Network)
  // ─────────────────────────────────────────────────────────────
  async initEnvironmentalSensors() {
    if (typeof navigator === 'undefined') return;

    const signal = this._abortController?.signal;

    // Network Telemetry (sync immediately + stay updated on connection changes)
    if ('connection' in navigator && navigator.connection) {
      const conn = navigator.connection;
      const syncNetworkInfo = () => {
        this.networkInfo = {
          effectiveType: conn.effectiveType,
          downlink: conn.downlink,
          rtt: conn.rtt,
          saveData: conn.saveData,
        };
      };
      syncNetworkInfo();
      conn.addEventListener?.('change', syncNetworkInfo, { signal });
    }

    // Battery Awareness
    if ('getBattery' in navigator && typeof navigator.getBattery === 'function') {
      try {
        const battery = await navigator.getBattery();
        if (this.isDestroyed || signal?.aborted) return;
        this.battery = battery;
        this.checkBatteryHealth(battery);

        battery.addEventListener('levelchange', () => this.checkBatteryHealth(battery), { signal });
        battery.addEventListener('chargingchange', () => this.checkBatteryHealth(battery), { signal });
      } catch (_) {}
    }
  }

  checkBatteryHealth(battery) {
    if (!battery || this.isDestroyed) return;
    // If battery is < 18% and discharging, engage eco power optimizations
    const isCritical = battery.level < 0.18 && !battery.charging;
    if (isCritical !== this.isLowPowerMode) {
      this.isLowPowerMode = isCritical;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('device-eco-power', isCritical);
      }
      logCandidateEvent('device_power_state', {
        level: Math.round(battery.level * 100),
        charging: battery.charging,
        eco_mode: isCritical,
      });
    }
  }

  /**
   * Stops pending animation frames, aborts tracked listeners, and clears eco state.
   */
  destroy() {
    this.isDestroyed = true;
    this.initialized = false;
    this.listenersAttached = false;
    this._lastFrameTime = 0;

    if (this.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;

    if (this._abortController) {
      this._abortController.abort();
      this._abortController = null;
    }

    this._gpsPromise = null;
    this._gyroPermissionPromise = null;

    if (this.isLowPowerMode && typeof document !== 'undefined') {
      document.documentElement.classList.remove('device-eco-power');
      this.isLowPowerMode = false;
    }
  }
}
