# Implementation Plan: Flash Quiz (Quiz Relâmpago)

**Branch**: `001-flash-quiz` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-flash-quiz/spec.md`

## Summary

Build **Flash Quiz (Quiz Relâmpago)** as a zero-dependency, static client-side single-page web application using semantic HTML5, responsive CSS3, and native ES2022 modules. Core quiz logic (question validation, state machine transitions, single-resolution scoring, and monotonic 15-second countdown timer) lives in pure, DOM-free modules under `src/engine/`, verified via Node's built-in `node --test`. Question data (`10` curated web development and CS fundamentals questions, 3–4 options each) lives in `data/questions.json`, and the app deploys statically to Netlify via `netlify.toml` (`publish = "."`).

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2022 Native Modules), Node.js 20+ (built-in test runner only)

**Primary Dependencies**: None (zero external runtime or dev dependencies; standard browser APIs and Node.js `node:test` + `node:assert/strict`)

**Storage**: Static local JSON file (`data/questions.json`); in-memory session state only

**Testing**: Node.js built-in test runner (`node --test tests/*.test.js`) + manual cross-viewport browser verification (`360px`–`1440px`)

**Target Platform**: Modern evergreen desktop and mobile browsers, hosted statically on Netlify

**Project Type**: Client-side single-page web application (SPA)

**Performance Goals**: Immediate feedback `< 100ms` (`SC-002`), drift-free 15-second per-question countdown across repeated restarts (`SC-004`)

**Constraints**: Static client-side only (no backend, no external APIs), zero build step, WCAG AA color contrast, keyboard navigation (`Tab`, `Enter`, `Space`), zero horizontal overflow from `360px` to `1440px` (`SC-005`)

**Scale/Scope**: 4-view SPA (Welcome → Active Question / Feedback → Final Score + Error fallback) with 10 curated questions, strictly bounded to Assignment 5 Task A acceptance criteria

## Constitution Check

*GATE: Verified against `.specify/memory/constitution.md` (v1.0.0) before Phase 0 research and re-verified after Phase 1 design.*

- [x] **I. Static Client-Side Architecture (NON-NEGOTIABLE)**: Pure static HTML/CSS/ES Modules + `data/questions.json`; no backend, no external runtime APIs, deploys to Netlify via `netlify.toml` (`publish = "."`).
- [x] **II. Focused Assignment Scope**: Every planned module traces directly to `FR-001`–`FR-011`; no out-of-scope features added.
- [x] **III. Decoupled Logic & Automated Testing (NON-NEGOTIABLE)**: Pure modules (`validator.js`, `quizEngine.js`, `timer.js`) decoupled from DOM (`src/ui/app.js`) and covered by `node --test`.
- [x] **IV. Deterministic Timer & Single-Resolution Integrity**: Strict `status === 'active'` guard prevents double-scoring or click/timeout races; timer cleanly cancels on answer or restart.
- [x] **V. Simplicity, Responsiveness & Accessibility**: Zero dependencies, mobile-first CSS (`360px`–`1440px`), color + icon + text states, `aria-live="polite"`, and `Tab`/`Enter`/`Space` keyboard operation.

*Post-Design Re-Check*: **PASS** — Zero constitution violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-flash-quiz/
├── spec.md                  # Feature specification (committed in 4f49802)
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
├── README.md                # Project overview, SDD artifact links, run/test instructions
├── data/
│   └── questions.json       # 10 curated multiple-choice questions (3–4 options each)
├── src/
│   ├── styles.css           # Mobile-first responsive stylesheet (360px–1440px) & accessible states
│   ├── engine/
│   │   ├── validator.js     # Pure question-bank schema validator (>= 8 items, 3–4 options)
│   │   ├── quizEngine.js    # Pure quiz state machine (start, submitAnswer, handleTimeout, next, restart)
│   │   └── timer.js         # Monotonic 15s countdown timer with <= 5s urgency signal & clean teardown
│   └── ui/
│       └── app.js           # DOM controller binding QuizEngine, CountdownTimer, and pointer/keyboard events
└── tests/
    ├── questions.test.js    # Validates data/questions.json and validator edge cases
    ├── quizEngine.test.js   # Tests progression, scoring, timeout-as-wrong, race guard, and restart
    └── timer.test.js        # Tests ticks, <= 5s warning, early stop, and single-fire timeout
```

**Structure Decision**: Single-project static web application at repository root cleanly separating pure domain modules (`src/engine/`), presentation (`index.html`, `src/styles.css`, `src/ui/app.js`), static data (`data/questions.json`), and Node unit tests (`tests/`).

## Complexity Tracking

No constitution violations — no justifications required.
