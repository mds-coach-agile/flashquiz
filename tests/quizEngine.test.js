import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { QuizEngine, DEFAULT_TIME_LIMIT_SECONDS } from '../src/engine/quizEngine.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const questions = JSON.parse(readFileSync(resolve(__dirname, '../data/questions.json'), 'utf-8'));

describe('QuizEngine', () => {
  it('initializes in idle state and starts at Question 1 with score 0 and progress 1 / N', () => {
    const engine = new QuizEngine(questions);
    assert.equal(engine.status, 'idle');

    const snap = engine.start();
    assert.equal(snap.status, 'active');
    assert.equal(snap.currentIndex, 0);
    assert.equal(snap.score, 0);
    assert.equal(snap.remainingSeconds, DEFAULT_TIME_LIMIT_SECONDS);
    assert.equal(snap.progress.label, '1 / 10');
    assert.equal(snap.progress.percentage, 10);
    assert.equal(snap.question?.id, 'q1');
  });

  it('increments score on correct answer and enforces single-resolution guard', () => {
    const engine = new QuizEngine(questions);
    engine.start();
    const first = engine.getCurrentQuestion();
    assert.ok(first);

    const record = engine.submitAnswer(first.correctIndex);
    assert.ok(record);
    assert.equal(record.outcome, 'answered-correct');
    assert.equal(engine.status, 'answered-correct');
    assert.equal(engine.score, 1);

    // Duplicate click and post-answer timeout must be ignored
    assert.equal(engine.submitAnswer(first.correctIndex), null);
    assert.equal(engine.handleTimeout(), null);
    assert.equal(engine.score, 1);
    assert.equal(engine.history.length, 1);
  });

  it('does not increment score on incorrect answer and reveals correctIndex', () => {
    const engine = new QuizEngine(questions);
    engine.start();
    const first = engine.getCurrentQuestion();
    assert.ok(first);

    const wrongIndex = (first.correctIndex + 1) % first.options.length;
    const record = engine.submitAnswer(wrongIndex);
    assert.ok(record);
    assert.equal(record.outcome, 'answered-incorrect');
    assert.equal(record.selectedIndex, wrongIndex);
    assert.equal(record.correctIndex, first.correctIndex);
    assert.equal(engine.status, 'answered-incorrect');
    assert.equal(engine.score, 0);
  });

  it('counts timeout as a wrong answer without incrementing score', () => {
    const engine = new QuizEngine(questions);
    engine.start();
    const first = engine.getCurrentQuestion();
    assert.ok(first);

    const record = engine.handleTimeout();
    assert.ok(record);
    assert.equal(record.outcome, 'timed-out');
    assert.equal(record.selectedIndex, null);
    assert.equal(record.correctIndex, first.correctIndex);
    assert.equal(engine.status, 'timed-out');
    assert.equal(engine.remainingSeconds, 0);
    assert.equal(engine.score, 0);

    // Subsequent click after timeout must be ignored
    assert.equal(engine.submitAnswer(first.correctIndex), null);
    assert.equal(engine.score, 0);
  });

  it('progresses through all questions, computes final summary, and resets cleanly on restart', () => {
    const engine = new QuizEngine(questions);
    engine.start();

    // Mix: 5 correct, 3 incorrect, 2 timed-out
    for (let i = 0; i < questions.length; i++) {
      const q = engine.getCurrentQuestion();
      assert.ok(q);
      if (i < 5) {
        engine.submitAnswer(q.correctIndex);
      } else if (i < 8) {
        engine.submitAnswer((q.correctIndex + 1) % q.options.length);
      } else {
        engine.handleTimeout();
      }
      engine.nextQuestion();
    }

    assert.equal(engine.status, 'completed');
    assert.equal(engine.getCurrentQuestion(), null);

    const summary = engine.getSummary();
    assert.equal(summary.score, 5);
    assert.equal(summary.total, 10);
    assert.equal(summary.correctCount, 5);
    assert.equal(summary.incorrectCount, 3);
    assert.equal(summary.timeoutCount, 2);
    assert.equal(summary.percentage, 50);

    // Clean restart
    const restarted = engine.restart();
    assert.equal(restarted.status, 'active');
    assert.equal(restarted.score, 0);
    assert.equal(restarted.currentIndex, 0);
    assert.equal(restarted.progress.label, '1 / 10');
    assert.equal(restarted.remainingSeconds, DEFAULT_TIME_LIMIT_SECONDS);
    assert.equal(engine.history.length, 0);
  });
});
