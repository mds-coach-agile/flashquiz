# Research & Technical Decisions: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-04

## Decision 1: Zero-Build Native Web Stack (HTML5 + CSS3 + ES Modules)

- **Decision**: Implement the application using semantic HTML5, modern CSS3 (custom properties, Grid/Flexbox, responsive media queries), and browser-native ES2022 modules (`<script type="module">`) with zero runtime or build dependencies.
- **Rationale**: Directly satisfies Constitution Principle I (Static Client-Side Architecture) and Principle V (Simplicity, Responsiveness & Accessibility). Eliminates bundler complexity, enables instant static deployment on Netlify (`publish = "."`), and allows the exact same ES module engine files to be imported directly in Node.js unit tests.
- **Alternatives considered**:
  - *Vite + React/Vue*: Adds build pipeline, `node_modules` overhead, and extra configuration not justified by a 4-screen single-page quiz.
  - *Single bundled non-module `<script>`*: Makes pure unit testing in Node.js harder without a browser harness or custom globals, conflicting with Constitution Principle III.

## Decision 2: Local JSON Question Bank with Schema Validation

- **Decision**: Store the 10 curated web development and computer science questions in `data/questions.json`, loaded via `fetch('./data/questions.json')` in the browser and validated at startup by a pure validator module (`src/engine/validator.js`).
- **Rationale**: Keeps question data cleanly decoupled from engine and UI code (Constitution Principle III), allows easy auditing of `N >= 8` and `3–4` options per question (`FR-001`, `SC-001`), and enables automated dataset validation in `node --test`.
- **Alternatives considered**:
  - *Hardcoded array inside UI script*: Couples content to presentation and makes data-integrity testing less transparent.
  - *External Trivia API*: Explicitly prohibited by Constitution Principle I (no external runtime API dependency).

## Decision 3: Pure Engine Modules Tested with Node.js Built-In Test Runner

- **Decision**: Separate all domain logic into three pure, DOM-free ES modules (`src/engine/validator.js`, `src/engine/quizEngine.js`, `src/engine/timer.js`) tested via `node --test tests/*.test.js` (`package.json` with `"type": "module"`).
- **Rationale**: Satisfies Constitution Principle III (no browser harness required, zero third-party test packages) and verifies `SC-001`, `SC-003`, and `SC-004` deterministically in milliseconds.
- **Alternatives considered**:
  - *Vitest / Jest*: Requires installing external npm packages and configuration for functionality already built into Node.js 22+.
  - *Manual-only browser testing*: Cannot reliably verify timing race conditions or regression safety on refactors.

## Decision 4: Drift-Free Countdown Timer with Single-Resolution Guard

- **Decision**: Drive the 15-second per-question countdown using monotonic elapsed time (`now() - startedAt`) with injectable clock/scheduler hooks for deterministic unit tests, paired with an explicit state guard in `QuizEngine` so only the first resolution (answer selection or timeout) is accepted per question.
- **Rationale**: Directly enforces Constitution Principle IV (Deterministic Timer & Input Integrity) and `FR-005`–`FR-007`, preventing double-scoring, post-answer timeout firing, and timer drift across rapid restarts (`SC-004`).
- **Alternatives considered**:
  - *Naive `setInterval` decrementing a counter every 1000ms*: Prone to drift, stale callbacks after restart, and harder to test deterministically.

## Decision 5: Accessible Multi-Cue Feedback & Keyboard Navigation

- **Decision**: Communicate question outcomes (`answered-correct`, `answered-incorrect`, `timed-out`) using distinct color contrast, status icons, and text labels inside an `aria-live="polite"` feedback region, alongside full keyboard operation (`Tab`, `Enter`, `Space`, plus optional `1`–`4` shortcuts).
- **Rationale**: Satisfies Constitution Principle V and `FR-011` / `SC-002` / `SC-005` across viewports from `360px` to `1440px`.
- **Alternatives considered**:
  - *Color-only highlights*: Fails accessibility contrast and non-color differentiation requirements.
