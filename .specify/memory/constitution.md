<!--
Sync Impact Report:
- Version change: template (unversioned) -> 1.0.0 (initial ratification)
- Modified principles: Populated I through V for Flash Quiz (Task A)
- Added sections:
  - Technical & Deployment Constraints
  - Spec-Driven Workflow & Evidence Gates
  - Governance
- Removed sections: None
- Follow-up TODOs: None (all placeholders resolved)
-->

# Flash Quiz Constitution

## Core Principles

### I. Static Client-Side Architecture (NON-NEGOTIABLE)
Flash Quiz MUST run entirely in the browser as a static single-page web application with no backend server, no external API dependency at runtime, and no database. All application assets MUST be directly deployable as static files on Netlify.

### II. Focused Assignment Scope
Every feature MUST trace directly to the Assignment 5 Task A ("Flash Quiz") acceptance criteria: at least 8 multiple-choice questions, one question displayed at a time with 3–4 options, a per-question countdown timer where timeout counts as incorrect, a progress indicator, immediate per-question feedback, a final score screen with total correct count and a Restart button, and a visually attractive responsive UI. Out-of-scope features (accounts, leaderboards, persistence backends, multi-quiz editors) MUST NOT be added so development effort remains comparable to Task B.

### III. Testable Logic Separation
Core quiz domain logic (question validation, score calculation, question progression, timer state transitions, and session reset) MUST be implemented in pure JavaScript modules decoupled from DOM manipulation. Core logic MUST be verified with automated unit tests runnable via Node's built-in test runner (`node --test`) without requiring a browser harness.

### IV. Deterministic Timer & Input Integrity
Each question MUST enforce a strict single-resolution rule: either the user selects one option before the countdown reaches zero, or the timer expires and marks the question incorrect. Once a question resolves (answered or timed out), option inputs MUST be locked immediately to prevent double-scoring or race conditions, and restarting the quiz MUST cleanly clear any active timer and reset score and index to zero.

### V. Simplicity, Responsiveness & Accessibility
The implementation MUST favor minimal tooling and zero unnecessary runtime dependencies (plain HTML, CSS, and standard ES modules unless a concrete constraint justifies otherwise). Layouts MUST adapt cleanly across mobile and desktop viewports, provide distinct accessible visual states for default, correct, incorrect, and timed-out outcomes, and support keyboard navigation for all interactive controls.

## Technical & Deployment Constraints

- **Runtime Stack**: Standard HTML5, CSS3, and browser-native ES Modules (`type="module"`), with question data stored in code or a local JSON file (`data/questions.json`).
- **Automated Testing**: Node.js built-in test runner (`node --test`) covering question data integrity (≥8 questions, 3–4 options each, valid answer key), quiz state transitions, timeout-as-wrong handling, scoring, and restart behavior.
- **Hosting & Configuration**: Static deployment on Netlify configured via `netlify.toml` (publish directory `.`, zero required build step).

## Spec-Driven Workflow & Evidence Gates

- **Ordered SDD Pipeline**: Work MUST follow `constitution -> specify -> plan -> tasks -> implement`, with all specification artifacts versioned under `.specify/` and `specs/` in Git history.
- **Constitution Compliance**: `/speckit-plan` and `/speckit-analyze` MUST verify that design choices do not violate any Core Principle before implementation begins.
- **Assignment Telemetry**: Major SDD milestones MUST be committed cleanly to Git, and prompt counts, timestamps, defects, and rework episodes SHOULD be recorded alongside development for the Assignment 5 comparative analysis.

## Governance

This Constitution supersedes ad-hoc implementation decisions during specification, planning, task generation, and coding. Amendments require updating this file with a semantic version bump (`MAJOR` for principle removals or incompatible redefinitions, `MINOR` for new principles or expanded rules, `PATCH` for clarifications) and updating `Last Amended` to the current ISO date. All plans, task lists, and final deliverables MUST pass a compliance check against these principles prior to deployment.

**Version**: 1.0.0 | **Ratified**: 2026-12-04 | **Last Amended**: 2026-12-04
