import { validateQuestions } from './validator.js';

export const DEFAULT_TIME_LIMIT_SECONDS = 15;

/**
 * @typedef {'idle' | 'active' | 'answered-correct' | 'answered-incorrect' | 'timed-out' | 'completed'} SessionStatus
 * @typedef {'answered-correct' | 'answered-incorrect' | 'timed-out'} ResolutionOutcome
 * @typedef {{
 *   questionId: string,
 *   selectedIndex: number | null,
 *   correctIndex: number,
 *   outcome: ResolutionOutcome
 * }} ResolutionRecord
 */

/**
 * Pure, DOM-free state machine for Flash Quiz (Quiz Relâmpago).
 */
export class QuizEngine {
  /**
   * @param {import('./validator.js').Question[]} rawQuestions
   * @param {{ timeLimitSeconds?: number }} [options]
   */
  constructor(rawQuestions, options = {}) {
    const validated = validateQuestions(rawQuestions);
    const timeLimitSeconds = options.timeLimitSeconds ?? DEFAULT_TIME_LIMIT_SECONDS;

    if (!Number.isFinite(timeLimitSeconds) || timeLimitSeconds <= 0) {
      throw new Error('timeLimitSeconds must be a positive number.');
    }

    /** @type {import('./validator.js').Question[]} */
    this.questions = validated.map((q) => ({
      ...q,
      options: [...q.options],
    }));

    this.timeLimitSeconds = timeLimitSeconds;
    this.resetToIdle();
  }

  resetToIdle() {
    /** @type {SessionStatus} */
    this.status = 'idle';
    this.currentIndex = 0;
    this.score = 0;
    this.remainingSeconds = this.timeLimitSeconds;
    /** @type {number | null} */
    this.selectedIndex = null;
    /** @type {ResolutionRecord[]} */
    this.history = [];
  }

  /**
   * Starts a fresh quiz session from Question 1.
   */
  start() {
    this.status = 'active';
    this.currentIndex = 0;
    this.score = 0;
    this.remainingSeconds = this.timeLimitSeconds;
    this.selectedIndex = null;
    this.history = [];
    return this.getSnapshot();
  }

  /**
   * Resets all session state and immediately starts a new run from Question 1.
   */
  restart() {
    return this.start();
  }

  /**
   * Updates remaining countdown seconds while a question is active.
   *
   * @param {number} seconds
   */
  setRemainingSeconds(seconds) {
    if (this.status !== 'active') return;
    this.remainingSeconds = Math.max(0, Math.min(this.timeLimitSeconds, Math.ceil(seconds)));
  }

  /**
   * Returns the current question or null when completed.
   */
  getCurrentQuestion() {
    if (this.status === 'completed') {
      return null;
    }
    return this.questions[this.currentIndex] ?? null;
  }

  /**
   * Resolves the active question with a player's answer.
   * Single-resolution guard: ignored outside the 'active' state.
   *
   * @param {number} optionIndex
   * @returns {ResolutionRecord | null}
   */
  submitAnswer(optionIndex) {
    if (this.status !== 'active') {
      return null;
    }

    const question = this.getCurrentQuestion();
    if (!question) {
      return null;
    }

    if (
      !Number.isInteger(optionIndex) ||
      optionIndex < 0 ||
      optionIndex >= question.options.length
    ) {
      throw new Error(`Invalid optionIndex ${optionIndex} for question ${question.id}.`);
    }

    const isCorrect = optionIndex === question.correctIndex;
    /** @type {ResolutionOutcome} */
    const outcome = isCorrect ? 'answered-correct' : 'answered-incorrect';

    if (isCorrect) {
      this.score += 1;
    }

    this.selectedIndex = optionIndex;
    this.status = outcome;

    /** @type {ResolutionRecord} */
    const record = {
      questionId: question.id,
      selectedIndex: optionIndex,
      correctIndex: question.correctIndex,
      outcome,
    };

    this.history.push(record);
    return record;
  }

  /**
   * Resolves the active question as timed out (counts as wrong).
   * Single-resolution guard: ignored outside the 'active' state.
   *
   * @returns {ResolutionRecord | null}
   */
  handleTimeout() {
    if (this.status !== 'active') {
      return null;
    }

    const question = this.getCurrentQuestion();
    if (!question) {
      return null;
    }

    this.remainingSeconds = 0;
    this.selectedIndex = null;
    this.status = 'timed-out';

    /** @type {ResolutionRecord} */
    const record = {
      questionId: question.id,
      selectedIndex: null,
      correctIndex: question.correctIndex,
      outcome: 'timed-out',
    };

    this.history.push(record);
    return record;
  }

  /**
   * Advances to the next question or transitions to 'completed' after the last question.
   */
  nextQuestion() {
    if (
      this.status !== 'answered-correct' &&
      this.status !== 'answered-incorrect' &&
      this.status !== 'timed-out'
    ) {
      return this.getSnapshot();
    }

    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex += 1;
      this.selectedIndex = null;
      this.remainingSeconds = this.timeLimitSeconds;
      this.status = 'active';
    } else {
      this.status = 'completed';
    }

    return this.getSnapshot();
  }

  /**
   * Returns 1-based progress metadata.
   */
  getProgress() {
    const total = this.questions.length;
    const current = Math.min(this.currentIndex + 1, total);
    const percentage = Math.round((current / total) * 100);
    return {
      current,
      total,
      label: `${current} / ${total}`,
      percentage,
    };
  }

  isLastQuestion() {
    return this.currentIndex === this.questions.length - 1;
  }

  /**
   * Returns final score summary and outcome breakdown.
   */
  getSummary() {
    const total = this.questions.length;
    const correctCount = this.history.filter((r) => r.outcome === 'answered-correct').length;
    const incorrectCount = this.history.filter((r) => r.outcome === 'answered-incorrect').length;
    const timeoutCount = this.history.filter((r) => r.outcome === 'timed-out').length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return {
      score: this.score,
      total,
      percentage,
      correctCount,
      incorrectCount,
      timeoutCount,
      history: [...this.history],
    };
  }

  getSnapshot() {
    return {
      status: this.status,
      currentIndex: this.currentIndex,
      score: this.score,
      timeLimitSeconds: this.timeLimitSeconds,
      remainingSeconds: this.remainingSeconds,
      selectedIndex: this.selectedIndex,
      question: this.getCurrentQuestion(),
      progress: this.getProgress(),
      lastRecord: this.history[this.history.length - 1] ?? null,
      isLastQuestion: this.isLastQuestion(),
    };
  }
}
