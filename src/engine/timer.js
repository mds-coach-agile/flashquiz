export const DEFAULT_DURATION_MS = 15_000;
export const DEFAULT_WARNING_THRESHOLD_MS = 5_000;
export const DEFAULT_INTERVAL_MS = 100;

/**
 * Monotonic, drift-free countdown timer with injectable clock/scheduler hooks
 * for deterministic unit testing and clean teardown on answer or restart.
 */
export class CountdownTimer {
  /**
   * @param {{
   *   durationMs?: number,
   *   warningThresholdMs?: number,
   *   intervalMs?: number,
   *   onTick?: (state: { remainingMs: number, remainingSeconds: number, progress: number, isWarning: boolean }) => void,
   *   onTimeout?: () => void,
   *   now?: () => number,
   *   setIntervalFn?: typeof setInterval,
   *   clearIntervalFn?: typeof clearInterval
   * }} [options]
   */
  constructor(options = {}) {
    this.durationMs = options.durationMs ?? DEFAULT_DURATION_MS;
    this.warningThresholdMs = options.warningThresholdMs ?? DEFAULT_WARNING_THRESHOLD_MS;
    this.intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;
    this.onTick = options.onTick ?? (() => {});
    this.onTimeout = options.onTimeout ?? (() => {});
    this.now = options.now ?? (() => Date.now());
    this.setIntervalFn = options.setIntervalFn ?? ((fn, ms) => setInterval(fn, ms));
    this.clearIntervalFn = options.clearIntervalFn ?? ((id) => clearInterval(id));

    /** @type {ReturnType<typeof setInterval> | null} */
    this.intervalId = null;
    this.startedAt = 0;
    this.activeDurationMs = this.durationMs;
    this.running = false;
  }

  /**
   * Starts (or restarts) the countdown cleanly.
   *
   * @param {number} [durationMs]
   */
  start(durationMs = this.durationMs) {
    this.stop();
    this.activeDurationMs = durationMs;
    this.startedAt = this.now();
    this.running = true;

    this.emitTick(durationMs);

    this.intervalId = this.setIntervalFn(() => {
      if (!this.running) return;
      const elapsed = Math.max(0, this.now() - this.startedAt);
      const remainingMs = Math.max(0, this.activeDurationMs - elapsed);

      this.emitTick(remainingMs);

      if (remainingMs <= 0) {
        this.stop();
        this.onTimeout();
      }
    }, this.intervalMs);
  }

  /**
   * Stops the countdown immediately and prevents any pending timeout callback.
   */
  stop() {
    this.running = false;
    if (this.intervalId !== null) {
      this.clearIntervalFn(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * @param {number} remainingMs
   */
  emitTick(remainingMs) {
    const remainingSeconds = Math.ceil(remainingMs / 1000);
    const progress = this.activeDurationMs > 0 ? remainingMs / this.activeDurationMs : 0;
    const isWarning = remainingMs <= this.warningThresholdMs && remainingMs > 0;
    this.onTick({ remainingMs, remainingSeconds, progress, isWarning });
  }
}
