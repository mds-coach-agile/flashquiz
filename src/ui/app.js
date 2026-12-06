import { QuizEngine, DEFAULT_TIME_LIMIT_SECONDS } from '../engine/quizEngine.js';
import { CountdownTimer } from '../engine/timer.js';

const TIMER_CIRCUMFERENCE = 2 * Math.PI * 18; // r = 18

const dom = {
  screenWelcome: document.getElementById('screen-welcome'),
  screenQuiz: document.getElementById('screen-quiz'),
  screenResults: document.getElementById('screen-results'),
  screenError: document.getElementById('screen-error'),

  welcomeTotal: document.getElementById('welcome-total'),
  ruleCount: document.getElementById('rule-count'),
  btnStart: document.getElementById('btn-start'),

  progressLabel: document.getElementById('progress-label'),
  progressTrack: document.getElementById('progress-track'),
  progressFill: document.getElementById('progress-fill'),
  timerBadge: document.getElementById('timer-badge'),
  timerProgress: document.getElementById('timer-progress'),
  timerSeconds: document.getElementById('timer-seconds'),

  questionPrompt: document.getElementById('question-prompt'),
  optionsList: document.getElementById('options-list'),
  feedbackBanner: document.getElementById('feedback-banner'),
  feedbackIcon: document.getElementById('feedback-icon'),
  feedbackText: document.getElementById('feedback-text'),
  nextWrap: document.getElementById('next-wrap'),
  btnNext: document.getElementById('btn-next'),

  finalScore: document.getElementById('final-score'),
  finalPercent: document.getElementById('final-percent'),
  statCorrect: document.getElementById('stat-correct'),
  statIncorrect: document.getElementById('stat-incorrect'),
  statTimeout: document.getElementById('stat-timeout'),
  btnRestart: document.getElementById('btn-restart'),

  errorMessage: document.getElementById('error-message'),
  btnRetry: document.getElementById('btn-retry'),
};

/** @type {QuizEngine | null} */
let engine = null;

const timer = new CountdownTimer({
  durationMs: DEFAULT_TIME_LIMIT_SECONDS * 1000,
  warningThresholdMs: 5_000,
  intervalMs: 100,
  onTick: handleTimerTick,
  onTimeout: handleTimeout,
});

function showScreen(activeScreen) {
  for (const el of [dom.screenWelcome, dom.screenQuiz, dom.screenResults, dom.screenError]) {
    el.classList.toggle('hidden', el !== activeScreen);
  }
}

function handleTimerTick({ remainingSeconds, progress, isWarning }) {
  if (engine && engine.status === 'active') {
    engine.setRemainingSeconds(remainingSeconds);
  }
  dom.timerSeconds.textContent = `${remainingSeconds}s`;
  const clamped = Math.max(0, Math.min(1, progress));
  dom.timerProgress.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - clamped));
  dom.timerBadge.classList.toggle('is-warning', isWarning);
}

function renderActiveQuestion() {
  if (!engine) return;
  const snap = engine.getSnapshot();
  const { question, progress } = snap;
  if (!question) return;

  dom.progressLabel.textContent = progress.label;
  dom.progressTrack.setAttribute('aria-valuenow', String(progress.percentage));
  dom.progressFill.style.width = `${progress.percentage}%`;
  dom.questionPrompt.textContent = question.prompt;

  dom.feedbackBanner.className = 'feedback-banner hidden';
  dom.feedbackIcon.textContent = '';
  dom.feedbackText.textContent = '';
  dom.nextWrap.classList.add('hidden');
  dom.timerBadge.classList.remove('is-warning');

  dom.optionsList.innerHTML = '';
  question.options.forEach((optionText, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = optionText;

    const statusSpan = document.createElement('span');
    statusSpan.className = 'option-status';
    statusSpan.setAttribute('aria-hidden', 'true');

    btn.append(labelSpan, statusSpan);
    btn.addEventListener('click', () => handleOptionSelect(index));
    dom.optionsList.append(btn);
  });

  timer.start(engine.timeLimitSeconds * 1000);

  const firstOption = dom.optionsList.querySelector('button');
  if (firstOption instanceof HTMLButtonElement) {
    firstOption.focus();
  }
}

function renderResolution(record) {
  if (!engine || !record) return;

  const buttons = dom.optionsList.querySelectorAll('.option-btn');
  buttons.forEach((btn, idx) => {
    if (btn instanceof HTMLButtonElement) {
      btn.disabled = true;
    }
    const statusEl = btn.querySelector('.option-status');

    if (idx === record.correctIndex) {
      btn.classList.add('is-correct');
      if (statusEl) statusEl.textContent = '✓ Correct';
    } else if (idx === record.selectedIndex) {
      btn.classList.add('is-incorrect');
      if (statusEl) statusEl.textContent = '✕ Wrong';
    } else {
      btn.classList.add('is-dimmed');
    }
  });

  if (record.outcome === 'answered-correct') {
    dom.feedbackBanner.className = 'feedback-banner feedback-correct';
    dom.feedbackIcon.textContent = '✓';
    dom.feedbackText.textContent = 'Correct answer!';
  } else if (record.outcome === 'timed-out') {
    dom.feedbackBanner.className = 'feedback-banner feedback-timeout';
    dom.feedbackIcon.textContent = '⏱';
    dom.feedbackText.textContent = "Time's up! Counted as a wrong answer.";
  } else {
    dom.feedbackBanner.className = 'feedback-banner feedback-incorrect';
    dom.feedbackIcon.textContent = '✕';
    dom.feedbackText.textContent = 'Incorrect answer. The right option is highlighted above.';
  }

  dom.btnNext.textContent = engine.isLastQuestion() ? 'See Results' : 'Next Question';
  dom.nextWrap.classList.remove('hidden');
  dom.btnNext.focus();
}

function handleOptionSelect(optionIndex) {
  if (!engine || engine.status !== 'active') return;
  timer.stop();
  dom.timerBadge.classList.remove('is-warning');
  const record = engine.submitAnswer(optionIndex);
  renderResolution(record);
}

function handleTimeout() {
  if (!engine || engine.status !== 'active') return;
  dom.timerBadge.classList.remove('is-warning');
  const record = engine.handleTimeout();
  renderResolution(record);
}

function renderResults() {
  if (!engine) return;
  const summary = engine.getSummary();

  dom.finalScore.textContent = `${summary.score} / ${summary.total}`;
  dom.finalPercent.textContent = `${summary.percentage}% correct`;
  dom.statCorrect.textContent = String(summary.correctCount);
  dom.statIncorrect.textContent = String(summary.incorrectCount);
  dom.statTimeout.textContent = String(summary.timeoutCount);

  showScreen(dom.screenResults);
  dom.btnRestart.focus();
}

function startSession() {
  if (!engine) return;
  timer.stop();
  engine.start();
  showScreen(dom.screenQuiz);
  renderActiveQuestion();
}

function restartSession() {
  if (!engine) return;
  timer.stop();
  engine.restart();
  showScreen(dom.screenQuiz);
  renderActiveQuestion();
}

function advanceSession() {
  if (!engine) return;
  const snap = engine.nextQuestion();
  if (snap.status === 'completed') {
    timer.stop();
    renderResults();
  } else if (snap.status === 'active') {
    renderActiveQuestion();
  }
}

async function init() {
  try {
    const response = await fetch('./data/questions.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while loading questions.`);
    }
    const rawQuestions = await response.json();
    engine = new QuizEngine(rawQuestions, { timeLimitSeconds: DEFAULT_TIME_LIMIT_SECONDS });
    dom.welcomeTotal.textContent = String(engine.questions.length);
    dom.ruleCount.textContent = String(engine.questions.length);
    showScreen(dom.screenWelcome);
    dom.btnStart.focus();
  } catch (err) {
    dom.errorMessage.textContent =
      err instanceof Error ? err.message : 'Unable to load the quiz question bank.';
    showScreen(dom.screenError);
    dom.btnRetry.focus();
  }
}

dom.btnStart.addEventListener('click', startSession);
dom.btnNext.addEventListener('click', advanceSession);
dom.btnRestart.addEventListener('click', restartSession);
dom.btnRetry.addEventListener('click', init);

init();
