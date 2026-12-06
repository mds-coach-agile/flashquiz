import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CountdownTimer } from '../src/engine/timer.js';

function createFakeClock() {
  let currentTime = 1_000;
  /** @type {(() => void) | null} */
  let scheduledCallback = null;
  let clearedCount = 0;

  return {
    now: () => currentTime,
    setIntervalFn: (fn) => {
      scheduledCallback = fn;
      return /** @type {any} */ (1);
    },
    clearIntervalFn: () => {
      clearedCount += 1;
      scheduledCallback = null;
    },
    advance(ms) {
      currentTime += ms;
      if (scheduledCallback) {
        scheduledCallback();
      }
    },
    getClearedCount: () => clearedCount,
  };
}

describe('CountdownTimer', () => {
  it('emits ticks, toggles warning state at <= 5s, and fires onTimeout exactly once at 0', () => {
    const clock = createFakeClock();
    const ticks = [];
    let timeoutCount = 0;

    const timer = new CountdownTimer({
      durationMs: 15_000,
      warningThresholdMs: 5_000,
      onTick: (state) => ticks.push(state),
      onTimeout: () => {
        timeoutCount += 1;
      },
      now: clock.now,
      setIntervalFn: clock.setIntervalFn,
      clearIntervalFn: clock.clearIntervalFn,
    });

    timer.start();
    assert.equal(ticks[0].remainingSeconds, 15);
    assert.equal(ticks[0].isWarning, false);

    clock.advance(10_000); // 5s left -> warning active
    assert.equal(ticks[ticks.length - 1].remainingSeconds, 5);
    assert.equal(ticks[ticks.length - 1].isWarning, true);
    assert.equal(timeoutCount, 0);

    clock.advance(5_000); // 0s left -> timeout fires once
    assert.equal(ticks[ticks.length - 1].remainingSeconds, 0);
    assert.equal(timeoutCount, 1);

    // Advancing further must not fire timeout again
    clock.advance(2_000);
    assert.equal(timeoutCount, 1);
  });

  it('cancels timeout cleanly when stopped early or restarted', () => {
    const clock = createFakeClock();
    let timeoutCount = 0;

    const timer = new CountdownTimer({
      durationMs: 15_000,
      onTimeout: () => {
        timeoutCount += 1;
      },
      now: clock.now,
      setIntervalFn: clock.setIntervalFn,
      clearIntervalFn: clock.clearIntervalFn,
    });

    timer.start();
    clock.advance(4_000);
    timer.stop();
    clock.advance(20_000);

    assert.equal(timeoutCount, 0);
    assert.ok(clock.getClearedCount() >= 1);
  });
});
