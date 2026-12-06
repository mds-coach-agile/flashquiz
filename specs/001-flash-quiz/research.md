# Research & Technical Decisions: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-06

## Decision 1: Zero-Build Native Web Stack (HTML5 + CSS3 + ES Modules)

- **Decision**: Implement Flash Quiz with semantic HTML5, responsive CSS3 (custom properties, Grid/Flexbox, media queries), and browser-native ES2022 modules (`<script type="module">`) with zero runtime or build dependencies.
- **Rationale**: Satisfies Constitution Principles I and V, requires zero build pipeline on Netlify (`publish = "."`), and lets Node.js import the exact same ES module files during unit testing.
- **Alternatives considered**:
  - *React/Vite*: Adds bundler and dependency overhead disproportionate to a 4-view SPA.
  - *Classic non-module `<script>`*: Complicates pure unit testing in Node.js without a browser harness.

## Decision 2: Local JSON Question Bank with Startup Validation

- **Decision**: Store the 10 curated web development and CS fundamentals questions in `data/questions.json`, loaded via `fetch('./data/questions.json')` and validated by a pure module (`src/engine/validator.js`).
- **Rationale**: Decouples question content from engine and UI code (Constitution Principle III) and enables automated schema checks (`>= 8` questions, `3–4` options, valid `correctIndex`) via `node --test`.
- **Alternatives considered**:
  - *Inline array in UI script*: Tightly couples data to presentation.
  - *External trivia API*: Forbidden by Constitution Principle I (no external runtime API).

## Decision 3: Pure Engine Modules & Node Built-In Test Runner

- **Decision**: Place all quiz domain logic in pure, DOM-free ES modules (`src/engine/validator.js`, `src/engine/quizEngine.js`, `src/engine/timer.js`) tested via `node --test tests/*.test.js` (`package.json` with `"type": "module"`).
- **Rationale**: Enforces Constitution Principle III with zero third-party test packages and deterministic millisecond test execution.
- **Alternatives considered**:
  - *Vitest / Jest*: Unnecessary external dependencies when Node's built-in `node:test` covers every requirement.

## Decision 4: Monotonic Countdown Timer & Single-Resolution Guard

- **Decision**: Drive the 15-second per-question countdown using monotonic elapsed time (`now() - startedAt`) with injectable clock/scheduler hooks for deterministic testing, paired with a strict `status === 'active'` guard in `QuizEngine`.
- **Rationale**: Directly enforces Constitution Principle IV (`FR-005`–`FR-007`, `SC-003`, `SC-004`), preventing double-scoring, post-answer timeout firing, and timer drift across restarts.
- **Alternatives considered**:
  - *Naive `setInterval` decrementing a counter*: Susceptible to drift and stale callbacks after rapid restarts.

## Decision 5: Accessible Multi-Cue Feedback & Standard Keyboard Navigation

- **Decision**: Communicate default, correct, incorrect, and timed-out states using distinct accessible color contrast, status icons, and text labels inside an `aria-live="polite"` feedback region, with native `<button>` keyboard support (`Tab`, `Enter`, `Space`).
- **Rationale**: Satisfies Constitution Principle V, `FR-011`, `SC-002`, and `SC-005` across `360px`–`1440px` viewports without adding out-of-scope complexity.
