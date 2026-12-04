# Data Model & State Machine: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-04

## 1. Entities

### 1.1 `Question` (stored in `data/questions.json`)

Represents a single multiple-choice question in the curated question bank.

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `id` | `string` | Yes | Non-empty trimmed string; unique across the entire question bank. |
| `prompt` | `string` | Yes | Non-empty trimmed question text. |
| `options` | `string[]` | Yes | Array of **3 to 4** non-empty trimmed strings (`FR-001`, `SC-001`). |
| `correctIndex` | `number` | Yes | Integer where `0 <= correctIndex < options.length`. |
| `category` | `string` | No | Optional short topic label (e.g., `"Web"`, `"CS Fundamentals"`). |

**Dataset-level invariants (`validator.js`)**:
- Root value MUST be an array with length `>= 8` (default dataset: `10` questions).
- Every item MUST satisfy all field validation rules above; invalid data throws a descriptive error handled by the UI error state.

---

### 1.2 `QuizSession` (managed by `src/engine/quizEngine.js`)

Represents the in-memory state of a single quiz playthrough.

| Field | Type | Initial Value | Description |
|-------|------|---------------|-------------|
| `questions` | `Question[]` | Validated copy | Immutable sequence of quiz questions (`N >= 8`). |
| `timeLimitSeconds` | `number` | `15` | Per-question countdown duration (`FR-005`). |
| `status` | `SessionStatus` | `'idle'` | Current lifecycle status (see State Machine below). |
| `currentIndex` | `number` | `0` | Zero-based index of the active question (`0 .. N-1`). |
| `score` | `number` | `0` | Count of questions resolved as `'answered-correct'`. |
| `remainingSeconds` | `number` | `15` | Current displayed countdown value (`0 .. timeLimitSeconds`). |
| `selectedIndex` | `number \| null` | `null` | Option index selected for the current question (`null` if active or timed out). |
| `history` | `ResolutionRecord[]` | `[]` | Ordered list of resolved question outcomes for the session. |

### 1.3 `ResolutionRecord`

| Field | Type | Description |
|-------|------|-------------|
| `questionId` | `string` | ID of the resolved question. |
| `selectedIndex` | `number \| null` | Selected option index, or `null` on timeout. |
| `correctIndex` | `number` | Index of the correct option. |
| `outcome` | `'answered-correct' \| 'answered-incorrect' \| 'timed-out'` | Final resolution outcome. |

---

## 2. Session State Machine

Aligned directly with `spec.md` Key Entities and Constitution Principle IV (Single-Resolution Rule):

```text
  [idle] ──start()──▶ [active]
                         │
        ┌────────────────┼────────────────┐
        │                │                │
  submitAnswer()   submitAnswer()   handleTimeout()
   (correct)        (incorrect)      (remaining = 0)
        │                │                │
        ▼                ▼                ▼
 [answered-correct] [answered-incorrect] [timed-out]
        │                │                │
        └────────────────┼────────────────┘
                         │
                   nextQuestion()
                         │
              ┌──────────┴──────────┐
              │                     │
      (index < N - 1)        (index == N - 1)
              │                     │
              ▼                     ▼
          [active]             [completed]
                                    │
                                restart()
                                    │
                                    ▼
                                [active] (index=0, score=0, history=[])
```

## 3. State Transition Rules & Invariants

1. **Single-Resolution Guard**: `submitAnswer(optionIndex)` and `handleTimeout()` MUST only execute when `status === 'active'`. Any duplicate call while in `'answered-correct'`, `'answered-incorrect'`, `'timed-out'`, `'idle'`, or `'completed'` MUST be ignored without modifying `score` or `history`.
2. **Timeout Counts as Wrong**: `handleTimeout()` transitions `status` to `'timed-out'`, sets `selectedIndex = null`, records the outcome in `history`, and leaves `score` unchanged (`FR-006`, `SC-003`).
3. **Progress Calculation**: `current = currentIndex + 1`, `total = questions.length`, `label = "${current} / ${total}"`, `percentage = Math.round((current / total) * 100)` (`FR-004`).
4. **Clean Restart**: `restart()` resets `score = 0`, `currentIndex = 0`, `selectedIndex = null`, `history = []`, `remainingSeconds = timeLimitSeconds`, and transitions directly to `'active'`. The UI controller MUST stop any running timer instance before calling `restart()` (`FR-010`, `SC-004`).
