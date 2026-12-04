# Tasks: Flash Quiz (Quiz Relâmpago)

**Input**: Design documents from `/specs/001-flash-quiz/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Required by `.specify/memory/constitution.md` (Principle III: `node --test` covering question integrity, quiz state transitions, timeout-as-wrong handling, scoring, and restart behavior).

**Organization**: Tasks are grouped by user story (`US1`–`US4`) in priority order from [spec.md](./spec.md) so each increment is independently testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps task to user story (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Every task includes exact repository-relative file paths

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize static ES module project configuration and Netlify hosting setup per [plan.md](./plan.md).

- [ ] T001 Create `package.json` with `"type": "module"`, `"test": "node --test tests/*.test.js"`, and `"dev": "python3 -m http.server 8080"`
- [ ] T002 [P] Create `netlify.toml` configuring static publishing (`publish = "."`) with zero build step
- [ ] T003 [P] Add `.netlify/` to `.gitignore` so local Netlify CLI link state is excluded from Git

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the curated question bank and pure schema validator that all user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 [P] Create 10 curated web development and CS fundamentals questions (mixing 3-option and 4-option items) in `data/questions.json` conforming to `data-model.md` (`Question.id`, `Question.prompt`, `Question.options`, `Question.correctIndex`, `Question.category`)
- [ ] T005 [P] Implement pure question-bank schema validator in `src/engine/validator.js` enforcing `data-model.md` invariants for `Question.id`, `Question.prompt`, `Question.options`, `Question.correctIndex`, `Question.category`, and minimum dataset size (`>= 8`)
- [ ] T006 Write unit tests for `data/questions.json` and `src/engine/validator.js` (valid dataset, `< 8` items, `< 3` or `> 4` options, out-of-range `correctIndex`, duplicate IDs) in `tests/questions.test.js`

**Checkpoint**: `node --test tests/questions.test.js` passes; question bank and validator are ready for all user stories.

---

## Phase 3: User Story 1 - Take a Timed Multiple-Choice Quiz (Priority: P1) 🎯 MVP

**Goal**: Deliver the core single-question quiz loop (welcome screen, one question at a time with 3–4 options, progress indicator, immediate correct/incorrect feedback, option locking, and advancing to the next question).

**Independent Test**: Start the quiz from the welcome screen, confirm `1 / 10` progress and 3–4 options, answer correct and incorrect questions, verify immediate feedback and option locking, and advance through all questions.

### Tests for User Story 1

- [ ] T007 [P] [US1] Write unit tests for quiz initialization, `start()`, correct/incorrect `submitAnswer()`, duplicate-submission single-resolution guard, `getProgress()`, and `nextQuestion()` in `tests/quizEngine.test.js`

### Implementation for User Story 1

- [ ] T008 [US1] Implement core `QuizEngine` state machine (`start`, `submitAnswer`, `nextQuestion`, `getCurrentQuestion`, `getProgress`) in `src/engine/quizEngine.js` adhering to `data-model.md` (`QuizSession.questions`, `QuizSession.status`, `QuizSession.currentIndex`, `QuizSession.score`, `QuizSession.selectedIndex`, `QuizSession.history`, `ResolutionRecord.questionId`, `ResolutionRecord.selectedIndex`, `ResolutionRecord.correctIndex`, `ResolutionRecord.outcome`)
- [ ] T009 [P] [US1] Build semantic HTML5 structure for the Welcome screen, Active Question screen (progress label + progress bar, question prompt, 3–4 option container, immediate feedback region, Next Question button), and Error fallback screen in `index.html`
- [ ] T010 [US1] Implement UI controller loading `data/questions.json`, initializing `QuizEngine`, rendering one question at a time, locking options on selection, showing immediate correct/incorrect feedback with the right answer highlighted, and advancing via Next Question in `src/ui/app.js`

**Checkpoint**: User Story 1 works end-to-end as a functional MVP and passes `tests/quizEngine.test.js` US1 cases.

---

## Phase 4: User Story 2 - Handle Question Timeouts Fairly (Priority: P1)

**Goal**: Add the drift-free 15-second per-question countdown timer with `<= 5s` visual urgency, automatic timeout resolution counting as wrong, and clean timer stop on answer.

**Independent Test**: Let a question reach `0s` without clicking; confirm visual urgency in the last 5 seconds, automatic lock at `0s`, timeout feedback revealing the right answer, zero score increment, and a fresh `15s` timer on the next question.

### Tests for User Story 2

- [ ] T011 [P] [US2] Write deterministic unit tests for countdown ticks, `<= 5s` urgency flag, early `stop()` cancellation, and single-fire `onTimeout` callback in `tests/timer.test.js`
- [ ] T012 [P] [US2] Extend `tests/quizEngine.test.js` with unit tests for `handleTimeout()` counting as wrong without incrementing score and ignoring post-answer timeouts

### Implementation for User Story 2

- [ ] T013 [P] [US2] Implement drift-free `CountdownTimer` controller (with injectable clock/scheduler hooks, `<= 5s` warning threshold, and clean teardown) in `src/engine/timer.js` supporting `data-model.md` (`QuizSession.timeLimitSeconds`, `QuizSession.remainingSeconds`)
- [ ] T014 [US2] Add `handleTimeout()` single-resolution transition (`'active'` -> `'timed-out'`) in `src/engine/quizEngine.js` per `data-model.md` (`QuizSession.status`, `QuizSession.selectedIndex`, `ResolutionRecord.outcome`)
- [ ] T015 [US2] Wire `CountdownTimer` into `src/ui/app.js` and add the countdown display HUD in `index.html` (start fresh 15s timer per question, toggle `<= 5s` urgency class, stop immediately on answer, resolve timeout cleanly)

**Checkpoint**: User Stories 1 and 2 pass all automated tests (`tests/timer.test.js`, `tests/quizEngine.test.js`) and handle timeouts deterministically in the browser.

---

## Phase 5: User Story 3 - View Final Score & Restart Session (Priority: P2)

**Goal**: Display the final score summary (`score / N` + outcome breakdown) after the last question and provide a one-click Restart button that resets score, progress, and timers cleanly.

**Independent Test**: Complete all 10 questions (mixing correct, incorrect, and timed-out outcomes), confirm exact `score / 10` on the summary screen, click Restart, and verify return to `1 / 10`, score `0`, and a clean `15s` timer across repeated restarts.

### Tests for User Story 3

- [ ] T016 [P] [US3] Extend `tests/quizEngine.test.js` with unit tests for transitioning to `'completed'`, `getSummary()` accuracy/counts, and `restart()` resetting `QuizSession.score`, `QuizSession.currentIndex`, `QuizSession.history`, and `QuizSession.status`

### Implementation for User Story 3

- [ ] T017 [US3] Implement `getSummary()` and `restart()` methods in `src/engine/quizEngine.js` per `data-model.md` (`QuizSession.status`, `QuizSession.score`, `QuizSession.currentIndex`, `QuizSession.remainingSeconds`, `QuizSession.history`)
- [ ] T018 [P] [US3] Add the Final Score summary screen (total correct out of total, outcome breakdown, prominent Restart button) to `index.html`
- [ ] T019 [US3] Wire summary rendering and Restart lifecycle (stopping any active timer before `engine.restart()`) in `src/ui/app.js`

**Checkpoint**: Full start -> quiz -> timeout/feedback -> final score -> restart loop works cleanly with zero residual timer drift.

---

## Phase 6: User Story 4 - Use Comfortably Across Devices & Keyboards (Priority: P3)

**Goal**: Deliver a visually attractive, mobile-first responsive UI (`360px`–`1440px`) with accessible color+icon+text states and full keyboard operation.

**Independent Test**: Inspect all 4 screens at `375px` and `1280px` with zero horizontal overflow, verify accessible state indicators, and complete an entire session using keyboard (`Tab`, `Enter`, `Space`, `1`–`4`).

### Implementation for User Story 4

- [ ] T020 [P] [US4] Author mobile-first responsive stylesheet with accessible contrast, clear focus rings, distinct default/hover/correct/incorrect/timeout visual states, `<= 5s` timer urgency styling, and `360px`–`1440px` breakpoints in `src/styles.css`
- [ ] T021 [US4] Add `aria-live="polite"` feedback announcements, focus management between screens, and keyboard controls (`Tab`, `Enter`, `Space`, and `1`–`4` option shortcuts) in `src/ui/app.js`

**Checkpoint**: All 4 user stories are independently functional, responsive, and accessible.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final documentation, automated & manual verification, and Netlify deployment readiness.

- [ ] T022 [P] Update `README.md` with Flash Quiz overview, SDD artifact links, local run (`npm run dev`), and test (`npm test`) instructions
- [ ] T023 Run `npm test` and verify 100% of unit tests pass across `tests/questions.test.js`, `tests/quizEngine.test.js`, and `tests/timer.test.js`
- [ ] T024 Execute all 6 manual validation scenarios from `specs/001-flash-quiz/quickstart.md` in a browser across mobile (`375px`) and desktop (`1280px`) viewports and verify live deployment on Netlify

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 (`package.json`) — **blocks** Phases 3–6.
- **User Story 1 (Phase 3, P1 MVP)**: Depends on Phase 2.
- **User Story 2 (Phase 4, P1)**: Depends on Phase 2 (engine timer module `T013` can be built in parallel with US1; UI wiring `T015` integrates after `T010`).
- **User Story 3 (Phase 5, P2)**: Depends on Phase 3 (`QuizEngine` & `app.js` shell).
- **User Story 4 (Phase 6, P3)**: `src/styles.css` (`T020`) can be authored in parallel once `index.html` structure (`T009`, `T018`) is in place; keyboard/ARIA polish (`T021`) follows `T019`.
- **Polish (Phase 7)**: Depends on Phases 3–6 completion.

### Parallel Opportunities (Team Split Friendly)

- **Phase 1**: `T002` (`netlify.toml`) and `T003` (`.gitignore`) run in parallel.
- **Phase 2**: `T004` (`data/questions.json`) and `T005` (`src/engine/validator.js`) run in parallel.
- **Phase 3–4**: One teammate can build `src/engine/timer.js` + `tests/timer.test.js` (`T011`, `T013`) while another builds `src/engine/quizEngine.js` + `index.html` (`T007`–`T009`).
- **Phase 6**: `src/styles.css` (`T020`) and `README.md` (`T022`) can be completed in parallel with UI wiring.

## Implementation Strategy

1. **MVP First (Phases 1–3)**: Complete Setup, Foundational question bank/validator, and User Story 1 -> validate core quiz loop.
2. **Timed Core (Phase 4)**: Add 15s countdown timer and timeout-as-wrong handling -> validate `npm test`.
3. **Complete Loop (Phase 5)**: Add final score summary and clean restart -> validate repeated restarts.
4. **Responsive & Accessible Polish (Phases 6–7)**: Apply `src/styles.css`, keyboard/ARIA support, run `quickstart.md` verification, and deploy to Netlify.
