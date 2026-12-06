# Flash Quiz Constitution

## Core Principles

### I. Static Client-Side Architecture (NON-NEGOTIABLE)
Flash Quiz MUST run entirely in the browser as a static single-page web application with no backend server, no database, and no external runtime API dependency. All application assets MUST deploy directly to Netlify as static files with zero required build step.

### II. Focused Assignment Scope
Every feature MUST trace directly to Assignment 5 Task A ("Flash Quiz" / Quiz Relâmpago) acceptance criteria: at least 8 multiple-choice questions stored in code or a local JSON file, one question shown at a time with 3–4 options, a per-question countdown timer where time-out counts as a wrong answer, a progress indicator, immediate per-question feedback, a final score screen with total correct count and a Restart button, and a visually attractive responsive UI. Out-of-scope features (user accounts, leaderboards, backend persistence, quiz editors) MUST NOT be added so development effort remains comparable to Task B.

### III. Decoupled Logic & Automated Testing (NON-NEGOTIABLE)
Core quiz domain logic (question bank validation, progression, answer evaluation, timeout handling, score summary, and session reset) MUST live in pure JavaScript ES modules decoupled from DOM manipulation. All core domain rules MUST be verified by automated unit tests runnable via Node's built-in test runner (`node --test`) without requiring third-party test frameworks or a browser harness.

### IV. Deterministic Timer & Single-Resolution Integrity
Each active question MUST resolve strictly once—either by a user selecting an option before the countdown reaches zero, or by timer expiration marking the question as wrong. Once resolved, all option inputs MUST lock immediately to prevent double-scoring or click/timeout race conditions. Restarting the quiz MUST cancel any active timer and reset score, progress, and answer history cleanly to initial state.

### V. Simplicity, Responsiveness & Accessibility
The implementation MUST use standard web platform technologies (semantic HTML5, modern CSS3, native ES2022 modules) with zero unnecessary runtime dependencies. Layouts MUST adapt cleanly across mobile (`360px`) and desktop (`1440px`) viewports without horizontal overflow, communicate default/correct/incorrect/timed-out states using both accessible color contrast and text/icon cues, and support full keyboard operation (`Tab`, `Enter`, `Space`).

## Technical & Deployment Constraints

- **Runtime Stack**: Semantic HTML5, CSS3, browser-native ES Modules (`type="module"`), and local JSON question bank (`data/questions.json`).
- **Automated Verification**: `package.json` with `"type": "module"` and `"test": "node --test tests/*.test.js"` verifying dataset schema (`>= 8` questions, `3–4` options, valid answer index), quiz state transitions, timeout-as-wrong handling, single-resolution guard, and clean restart.
- **Hosting**: Static deployment on Netlify configured via `netlify.toml` (`publish = "."`).

## Spec-Driven Workflow & Quality Gates

- **Ordered SDD Pipeline**: Development MUST follow `constitution -> specify -> plan -> tasks -> implement` with human review gates after `constitution`, `specify`, and `plan`, and all artifacts versioned under `.specify/` and `specs/` in Git.
- **Pre-Code Compliance Check**: `/speckit-plan` and `/speckit-analyze` MUST confirm zero constitution violations before implementation starts.
- **Process Telemetry**: Each SDD phase SHOULD be committed cleanly to Git and tracked (time spent, prompt count, rework episodes, defects) for the Assignment 5 comparative analysis.

## Governance

This Constitution supersedes ad-hoc implementation decisions across specification, planning, task generation, and coding. Amendments require updating `.specify/memory/constitution.md` with a semantic version bump (`MAJOR` for incompatible principle removals/redefinitions, `MINOR` for new principles or expanded guidance, `PATCH` for clarifications) and updating `Last Amended` to the current ISO date (`YYYY-MM-DD`). All plans, task lists, and final deliverables MUST pass a compliance review against these principles prior to deployment.

**Version**: 1.0.0 | **Ratified**: 2026-12-06 | **Last Amended**: 2026-12-06
