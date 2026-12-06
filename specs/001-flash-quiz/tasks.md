# Tasks: Flash Quiz (Quiz Relâmpago)

**Input**: Design documents from `/specs/001-flash-quiz/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Required by `.specify/memory/constitution.md` (Principle III: `node --test` covering dataset schema, quiz state transitions, timeout-as-wrong handling, single-resolution guard, and clean restart).

**Organization**: Tasks are grouped by user story (`US1`–`US4`) in priority order from [spec.md](./spec.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps task to user story (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Every task includes exact repository-relative file paths

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize static ES module project configuration and Netlify hosting setup per [plan.md](./plan.md).

- [x] T001 Create `package.json` with `"type": "module"`, `"test": "node --test tests/*.test.js"`, and `"dev": "python3 -m http.server 8080"`
- [x] T002 [P] Create `netlify.toml` configuring static publishing (`publish = "."`) with zero build step
- [x] T003 [P] Add `.netlify/` to `.gitignore` so local Netlify CLI link state is excluded from Git

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the curated question bank and pure schema validator required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T004 [P] Create 10 curated web development and CS fundamentals questions (mixing 3-option and 4-option items) in `data/questions.json` conforming to `data-model.md` (`Question.id`, `Question.prompt`, `Question.options`, `Question.correctIndex`)
- [x] T005 [P] Implement pure question-bank schema validator in `src/engine/validator.js` enforcing `data-model.md` invariants for `Question.id`, `Question.prompt`, `Question.options`, `Question.correctIndex`, and minimum dataset size (`>= 8`)
- [x] T006 Write unit tests for `data/questions.json` and `src/engine/validator.js` (valid 10-item dataset, `< 8` items, `< 3` or `> 4` options, out-of-range `correctIndex`, duplicate IDs) in `tests/questions.test.js`

**Checkpoint**: `node --test tests/questions.test.js` passes; question bank and validator are ready.

---

## Phase 3: User Story 1 - Play Multiple-Choice Questions One at a Time (Priority: P1) 🎯 MVP

**Goal**: Deliver the core quiz loop (welcome screen, one question at a time with 3–4 options, progress indicator + bar, immediate correct/incorrect feedback, option locking, and Next Question progression).

**Independent Test**: Start the quiz from the welcome screen, confirm `1 / 10` progress and 3–4 options, select a correct and an incorrect option on separate questions, verify immediate feedback and option locking, and advance via Next Question.

### Tests for User Story 1

- [x] T007 [P] [US1] Write unit tests for initialization (`'idle'`), `start()`, correct/incorrect `submitAnswer()`, single-resolution guard, `getProgress()`, and `nextQuestion()` in `tests/quizEngine.test.js`

### Implementation for User Story 1

- [x] T008 [US1] Implement core `QuizEngine` state machine (`start`, `submitAnswer`, `nextQuestion`, `getCurrentQuestion`, `getProgress`) in `src/engine/quizEngine.js` adhering to `data-model.md` (`QuizSession.questions`, `QuizSession.status`, `QuizSession.currentIndex`, `QuizSession.score`, `QuizSession.selectedIndex`, `QuizSession.history`, `ResolutionRecord.questionId`, `ResolutionRecord.selectedIndex`, `ResolutionRecord.correctIndex`, `ResolutionRecord.outcome`)
- [x] T009 [P] [US1] Build semantic HTML5 structure for the Welcome screen, Active Question screen (progress indicator + bar, question prompt, 3–4 option buttons container, immediate feedback region, Next Question button), and Error fallback screen in `index.html`
- [x] T010 [US1] Implement UI controller loading `data/questions.json`, initializing `QuizEngine`, rendering one question at a time, locking options immediately on selection, displaying correct/incorrect feedback with the right answer highlighted, and advancing via Next Question in `src/ui/app.js`

**Checkpoint**: User Story 1 works end-to-end as a functional MVP and passes `tests/quizEngine.test.js` US1 cases.

---

## Phase 4: User Story 2 - Per-Question 15-Second Countdown & Time-Out as Wrong (Priority: P1)

**Goal**: Add the monotonic 15-second countdown timer with `<= 5s` urgency indicator, automatic timeout counting as wrong, and immediate timer stop on answer.

**Independent Test**: Let a question count down to `0s`; confirm visual urgency at `<= 5s`, automatic lock at `0s`, time-out feedback revealing the correct option, no score increment, and a fresh `15s` timer on the next question.

### Tests for User Story 2

- [x] T011 [P] [US2] Write deterministic unit tests for countdown ticks, `<= 5s` warning flag, early `stop()` cancellation, and single-fire `onTimeout` callback in `tests/timer.test.js`
- [x] T012 [P] [US2] Extend `tests/quizEngine.test.js` with unit tests for `handleTimeout()` counting as wrong without incrementing score and ignoring post-answer timeouts

### Implementation for User Story 2

- [x] T013 [P] [US2] Implement monotonic `CountdownTimer` controller (injectable clock/scheduler hooks, `<= 5s` urgency threshold, clean teardown) in `src/engine/timer.js` supporting `data-model.md` (`QuizSession.timeLimitSeconds`, `QuizSession.remainingSeconds`)
- [x] T014 [US2] Add `handleTimeout()` single-resolution transition (`'active'` -> `'timed-out'`) in `src/engine/quizEngine.js` per `data-model.md` (`QuizSession.status`, `QuizSession.selectedIndex`, `ResolutionRecord.outcome`)
- [x] T015 [US2] Wire `CountdownTimer` into `src/ui/app.js` and add the countdown display HUD to `index.html` (start fresh 15s timer per question, toggle `<= 5s` urgency class, stop immediately on answer, handle timeout cleanly)

**Checkpoint**: User Stories 1 and 2 pass all automated tests (`tests/timer.test.js`, `tests/quizEngine.test.js`) and handle timeouts deterministically.

---

## Phase 5: User Story 3 - Final Score Screen & Restart (Priority: P2)

**Goal**: Display the final score screen (`score / 10`) after the final question and provide a one-click Restart button that resets score, progress, and timers cleanly.

**Independent Test**: Complete all 10 questions (mixing correct, incorrect, and timed-out answers), verify exact `score / 10`, activate Restart, and verify return to `1 / 10`, score `0`, and a clean `15s` timer across repeated restarts.

### Tests for User Story 3

- [x] T016 [P] [US3] Extend `tests/quizEngine.test.js` with unit tests for transitioning to `'completed'`, `getSummary()` counts, and `restart()` resetting `QuizSession.score`, `QuizSession.currentIndex`, `QuizSession.history`, and `QuizSession.status`

### Implementation for User Story 3

- [x] T017 [US3] Implement `getSummary()` and `restart()` methods in `src/engine/quizEngine.js` per `data-model.md` (`QuizSession.status`, `QuizSession.score`, `QuizSession.currentIndex`, `QuizSession.remainingSeconds`, `QuizSession.history`)
- [x] T018 [P] [US3] Add the Final Score summary screen (`score / N` display, outcome summary, Restart button) to `index.html`
- [x] T019 [US3] Wire summary rendering and Restart lifecycle (stopping any active timer before `engine.restart()`) in `src/ui/app.js`

**Checkpoint**: Full welcome -> quiz -> timeout/feedback -> final score -> restart loop works cleanly with zero timer drift.

---

## Phase 6: User Story 4 - Visually Attractive, Responsive & Keyboard-Accessible UI (Priority: P3)

**Goal**: Deliver a polished, mobile-first responsive interface (`360px`–`1440px`) with accessible color + icon + text states and full keyboard operation (`Tab`, `Enter`, `Space`).

**Independent Test**: Inspect all 4 screens at `360px`–`375px` and `1280px`–`1440px` with zero horizontal overflow, verify accessible state cues, and complete a full run using `Tab`, `Enter`, and `Space`.

### Implementation for User Story 4

- [x] T020 [P] [US4] Author mobile-first responsive stylesheet with accessible contrast, clear focus indicators, distinct default/hover/correct/incorrect/timeout visual states, `<= 5s` timer urgency styling, and `360px`–`1440px` layout support in `src/styles.css`
- [x] T021 [US4] Add `aria-live="polite"` feedback announcements and clean focus management between screens (`Tab`, `Enter`, `Space`) in `src/ui/app.js`

**Checkpoint**: All 4 user stories are independently functional, responsive, and keyboard-accessible.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final documentation, full automated & manual verification, and Netlify deployment.

- [x] T022 [P] Update `README.md` with Flash Quiz overview, SDD artifact links, local run (`npm run dev`), and test (`npm test`) instructions
- [x] T023 Run `npm test` and verify 100% of unit tests pass across `tests/questions.test.js`, `tests/quizEngine.test.js`, and `tests/timer.test.js`
- [ ] T024 Execute all 6 manual validation scenarios from `specs/001-flash-quiz/quickstart.md` across mobile (`375px`) and desktop (`1280px`) viewports and deploy statically to Netlify

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phases 3–6 (US1 → US2 → US3 → US4)** → **Phase 7 (Polish & Verification)**.
- **MVP Scope**: Phases 1–3 (`T001`–`T010`).
- **Parallel Opportunities**: `T002`/`T003`, `T004`/`T005`, `T007`/`T009`/`T011`/`T013`, `T020`/`T022`.
