# Flash Quiz (Quiz Relâmpago)

A static, responsive multiple-choice quiz single-page web application built strictly following **Spec-Driven Development (SDD)** with **GitHub Spec Kit** for Assignment 5 (Task A).

## Acceptance Criteria Covered
- **10 multiple-choice questions** (`>= 8`) stored in `data/questions.json`, each with **3–4 options**.
- **One question at a time** with a clear progress indicator (`1 / 10` + progress bar).
- **15-second countdown timer** per question with `<= 5s` urgency styling; time-out automatically counts as a wrong answer.
- **Immediate feedback** after answering or timing out (distinct color, icon, and text + highlighted correct answer).
- **Final score screen** with exact correct count (`score / 10`), outcome breakdown, and a **Restart Quiz** button.
- **Visually attractive, responsive (`360px`–`1440px`), and keyboard-accessible (`Tab`, `Enter`, `Space`)** with zero external dependencies.

## Spec-Driven Development Artifacts
- **Constitution**: `.specify/memory/constitution.md`
- **Specification**: `specs/001-flash-quiz/spec.md`
- **Quality Checklist**: `specs/001-flash-quiz/checklists/requirements.md`
- **Technical Plan**: `specs/001-flash-quiz/plan.md`
- **Research**: `specs/001-flash-quiz/research.md`
- **Data Model & State Machine**: `specs/001-flash-quiz/data-model.md`
- **Quickstart**: `specs/001-flash-quiz/quickstart.md`
- **Tasks**: `specs/001-flash-quiz/tasks.md`

## Running Locally

```bash
npm run dev
```

Open `http://localhost:8080` in your browser.

## Running Automated Tests

```bash
npm test
```
