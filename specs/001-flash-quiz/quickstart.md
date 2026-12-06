# Quickstart & Validation Guide: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Data Model**: [data-model.md](./data-model.md)

## Prerequisites

- **Node.js 20+** (for `node --test`)
- **Python 3** (or any static HTTP server for local ES module serving)
- Modern desktop or mobile browser

## 1. Run Automated Unit Tests

```bash
npm test
```

**Expected outcome**: All unit tests in `tests/` pass (dataset schema, quiz engine state machine & single-resolution guard, countdown timer & timeout handling, restart reset).

## 2. Run Locally

```bash
npm run dev
```

Open `http://localhost:8080` in your browser.

## 3. Manual End-to-End Validation Scenarios

1. **Welcome Screen (`US1`, `FR-002`)**: Verify the quiz waits on the welcome screen with no running timer until **Start Quiz** is clicked.
2. **Active Question & Progress (`US1`, `FR-003`, `FR-004`)**: Verify only Question `1 / 10` is shown with 3–4 options, a progress bar, and a `15s` timer.
3. **Immediate Feedback & Locking (`US1`, `FR-007`, `SC-002`)**: Pick one correct and one incorrect option on separate questions; confirm timer stops immediately, all options lock, visual + text feedback appears, the correct answer is highlighted, and **Next Question** advances with a fresh `15s` timer.
4. **Timeout-as-Wrong (`US2`, `FR-005`, `FR-006`)**: Let a question expire to `0s`; confirm urgency styling at `<= 5s`, automatic lock at `0s`, time-out feedback revealing the correct answer, and no score increase.
5. **Final Score & Restart (`US3`, `FR-009`, `FR-010`, `SC-003`, `SC-004`)**: Finish all 10 questions, confirm exact `score / 10`, click **Restart**, and verify Question `1 / 10`, score `0`, and clean `15s` countdown across repeated restarts.
6. **Responsive & Keyboard (`US4`, `FR-011`, `SC-005`)**: Verify zero horizontal overflow at `360px`–`375px` and `1280px`–`1440px`, and complete a full run using `Tab`, `Enter`, and `Space`.

## 4. Static Deployment (Netlify)

`netlify.toml` sets `publish = "."` with zero build step for static deployment.
