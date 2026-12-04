# Implementation Plan: Flash Quiz (Quiz Relâmpago)

**Branch**: `main` | **Date**: 2026-12-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-flash-quiz/spec.md`

## Summary

Build **Flash Quiz (Quiz Relâmpago)** as a zero-dependency, static client-side single-page web application using semantic HTML5, modern responsive CSS3, and native ES2022 modules. Core quiz logic (question validation, state machine transitions, single-resolution scoring, and drift-free 15-second countdown timer) lives in pure, DOM-free modules under `src/engine/`, verified by Node's built-in `node --test` runner. Question content (10 curated web development and CS fundamentals questions, 3–4 options each) lives in `data/questions.json`, and the entire app deploys directly to Netlify with `publish = "."` and no build step.

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2022 Native Modules), Node.js 20+ (test runner only)

**Primary Dependencies**: None (zero external runtime or dev dependencies; standard browser APIs and Node.js built-in `node:test` + `node:assert/strict`)

**Storage**: Static local JSON file (`data/questions.json`) for the question bank; in-memory session state only (no persistence across refreshes)

**Testing**: Node.js built-in test runner (`node --test tests/*.test.js`) for pure domain modules + manual cross-viewport browser verification (`360px`–`1440px`)

**Target Platform**: Modern evergreen desktop and mobile browsers (Chrome, Safari, Firefox, Edge), hosted as static files on Netlify

**Project Type**: Client-side single-page web application (SPA)

**Performance Goals**: Immediate feedback within `< 100ms` of selection or timeout (`SC-002`), smooth 1-second timer updates with zero drift across restarts (`SC-004`)

**Constraints**: Static client-side only (no backend, no external APIs), zero build step, WCAG AA accessible contrast, full keyboard navigation (`Tab`, `Enter`, `Space`), zero horizontal overflow from `360px` to `1440px` (`SC-005`)

**Scale/Scope**: Single-page 4-state UI (Welcome → Active Question / Feedback → Final Score + Error fallback) with 10 curated questions (`N >= 8`), strictly bounded to Assignment 5 Task A acceptance criteria

## Constitution Check

*GATE: Verified against `.specify/memory/constitution.md` (v1.0.0) before Phase 0 research and re-verified after Phase 1 design.*

- [x] **I. Static Client-Side Architecture (NON-NEGOTIABLE)**: Pure static HTML/CSS/ES Modules + local `data/questions.json`; no backend, no external runtime APIs, deploys directly on Netlify via `netlify.toml` (`publish = "."`).
- [x] **II. Focused Assignment Scope**: Every planned component traces directly to `FR-001`–`FR-011` and Task A acceptance criteria. Out-of-scope features (accounts, leaderboards, persistence, quiz editors) are explicitly excluded.
- [x] **III. Testable Logic Separation**: Pure domain logic (`validator.js`, `quizEngine.js`, `timer.js`) is completely decoupled from DOM rendering (`src/ui/app.js`) and covered by `node --test` unit tests.
- [x] **IV. Deterministic Timer & Input Integrity**: `QuizEngine` enforces a strict single-resolution guard (`status === 'active'`) so neither rapid clicks nor boundary timeouts can double-score; `CountdownTimer` cleanly cancels intervals on answer or restart.
- [x] **V. Simplicity, Responsiveness & Accessibility**: Zero third-party dependencies, mobile-first responsive CSS (`360px`–`1440px`), distinct color + icon + text states for default/correct/incorrect/timeout, and full keyboard accessibility.

*Post-Design Re-Check*: **PASS** — Zero constitution violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-flash-quiz/
├── spec.md                  # Feature specification (committed in 3811274)
├── checklists/
│   └── requirements.md      # Spec quality checklist
├── plan.md                  # This file (/speckit-plan output)
├── research.md              # Phase 0 technical decisions & rationale
├── data-model.md            # Phase 1 entities, validation & state machine
├── quickstart.md            # Phase 1 run, test & manual validation guide
└── tasks.md                 # Phase 2 output (/speckit-tasks — not yet created)
```

### Source Code (repository root)

```text
flashquiz/
├── index.html               # Semantic HTML5 SPA shell (Welcome, Quiz, Results, Error views)
├── netlify.toml             # Netlify static hosting config (publish = ".")
├── package.json             # "type": "module", "test": "node --test tests/*.test.js", "dev" script
├── README.md                # Project overview, SDD workflow summary, run/test instructions
├── data/
│   └── questions.json       # 10 curated multiple-choice questions (3–4 options each)
├── src/
│   ├── styles.css           # Mobile-first responsive stylesheet (360px–1440px) & accessible states
│   ├── engine/
│   │   ├── validator.js     # Pure question-bank schema validator (>= 8 items, 3–4 options)
│   │   ├── quizEngine.js    # Pure quiz state machine (start, submitAnswer, handleTimeout, next, restart)
│   │   └── timer.js         # Drift-free countdown timer with <= 5s urgency signal & clean teardown
│   └── ui/
│       └── app.js           # DOM controller binding QuizEngine, CountdownTimer, and keyboard/pointer events
└── tests/
    ├── questions.test.js    # Validates data/questions.json and validator edge cases
    ├── quizEngine.test.js   # Tests progression, scoring, timeout-as-wrong, race guard, and restart
    └── timer.test.js        # Tests tick callbacks, urgency threshold, stop cancellation, and single-fire timeout
```

**Structure Decision**: Single-project static web application at repository root with a strict split between pure domain modules (`src/engine/`), presentation (`index.html`, `src/styles.css`, `src/ui/app.js`), static data (`data/questions.json`), and Node unit tests (`tests/`). This layout requires zero build step for Netlify while keeping 100% of business logic directly testable via `node --test`.

## Complexity Tracking

No constitution violations — no justifications required.
