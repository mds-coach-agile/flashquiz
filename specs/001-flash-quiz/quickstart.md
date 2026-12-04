# Quickstart & Validation Guide: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Data Model**: [data-model.md](./data-model.md)

## Prerequisites

- **Node.js 20+** (for running automated unit tests via built-in `node --test`)
- **Python 3** or any static HTTP server (to serve ES modules locally without CORS issues)
- A modern desktop or mobile browser (Chrome, Safari, Firefox, Edge)

## 1. Run Automated Unit Tests

From the repository root:

```bash
npm test
```

**Expected outcome**: All test suites under `tests/` pass with zero failures, validating:
- Question bank schema integrity (`>= 8` questions, `3–4` options each, valid `correctIndex`)
- Quiz state machine transitions, scoring, single-resolution guard, and clean restart
- Countdown timer ticks, `<= 5s` warning threshold, early stop cancellation, and single-fire timeout

## 2. Run Locally in the Browser

Start a local static server from the repository root:

```bash
npm run dev
```

Open `http://localhost:8080` in your browser.

## 3. End-to-End Manual Validation Scenarios

Verify each scenario against [spec.md](./spec.md):

1. **Welcome & Start (`US1`, `FR-002`)**: Confirm the start screen appears and no timer counts down until **Start Quiz** is activated.
2. **Active Question & Progress (`US1`, `FR-003`, `FR-004`)**: Confirm only Question `1 / 10` is shown with 3–4 options, a proportional progress bar, and a live `15s` countdown.
3. **Correct & Incorrect Feedback (`US1`, `FR-007`, `SC-002`)**: Select one correct answer and one incorrect answer on separate questions; confirm the timer stops immediately, all options lock, visual + textual feedback appears immediately, the correct option is highlighted, and **Next Question** advances with a fresh `15s` timer.
4. **Timeout-as-Wrong (`US2`, `FR-005`, `FR-006`)**: Let a question count down to `0s`; confirm visual urgency in the last 5 seconds, automatic lock at `0s`, timeout feedback revealing the right answer, and no score increase.
5. **Final Score & Restart (`US3`, `FR-009`, `FR-010`, `SC-003`, `SC-004`)**: Complete all 10 questions, verify `score / 10` matches exact correct answers, click **Restart**, and confirm Question `1 / 10`, score `0`, and a clean `15s` timer with no double-speed ticks.
6. **Responsive & Keyboard Check (`US4`, `FR-011`, `SC-005`)**: Test at `375px` (mobile) and `1280px` (desktop) widths with zero horizontal overflow, and complete a run using `Tab`, `Enter`, and `Space`.

## 4. Static Deployment (Netlify)

`netlify.toml` configures `publish = "."` with zero build step. Deploying the repository root publishes `index.html`, `src/`, and `data/questions.json` directly as static assets.
