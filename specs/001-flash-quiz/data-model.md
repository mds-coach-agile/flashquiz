# Data Model & State Machine: Flash Quiz (Quiz Relâmpago)

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-06

## 1. Entities

### 1.1 `Question` (stored in `data/questions.json`)

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `id` | `string` | Yes | Non-empty trimmed string; unique across the question bank. |
| `prompt` | `string` | Yes | Non-empty trimmed question text. |
| `options` | `string[]` | Yes | Array of **3 to 4** non-empty trimmed strings (`FR-001`, `SC-001`). |
| `correctIndex` | `number` | Yes | Integer where `0 <= correctIndex < options.length`. |

**Dataset-level invariants (`src/engine/validator.js`)**:
- Root value MUST be an array with `length >= 8` (default: `10` questions).
- Every item MUST satisfy all field constraints above; invalid data throws a descriptive error handled by the UI error screen.

---

### 1.2 `QuizSession` (managed by `src/engine/quizEngine.js`)

| Field | Type | Initial Value | Description |
|-------|------|---------------|-------------|
| `questions` | `Question[]` | Validated copy | Immutable sequence of quiz questions (`N >= 8`). |
| `timeLimitSeconds` | `number` | `15` | Per-question countdown duration (`FR-005`). |
| `status` | `SessionStatus` | `'idle'` | Lifecycle state (`'idle'`, `'active'`, `'answered-correct'`, `'answered-incorrect'`, `'timed-out'`, `'completed'`). |
| `currentIndex` | `number` | `0` | Zero-based index of the current question (`0 .. N-1`). |
| `score` | `number` | `0` | Count of questions resolved as `'answered-correct'`. |
| `remainingSeconds` | `number` | `15` | Remaining countdown seconds (`0 .. timeLimitSeconds`). |
| `selectedIndex` | `number \| null` | `null` | Selected option index for the current question (`null` when active or timed out). |
| `history` | `ResolutionRecord[]` | `[]` | Ordered list of resolved question records for the active session. |

### 1.3 `ResolutionRecord`

| Field | Type | Description |
|-------|------|-------------|
| `questionId` | `string` | Identifier of the resolved question. |
| `selectedIndex` | `number \| null` | Selected option index, or `null` on timeout. |
| `correctIndex` | `number` | Index of the correct option. |
| `outcome` | `'answered-correct' \| 'answered-incorrect' \| 'timed-out'` | Final outcome for the question. |

---

## 2. Session State Machine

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

## 3. State Invariants

1. **Single-Resolution Guard**: `submitAnswer(optionIndex)` and `handleTimeout()` MUST only execute when `status === 'active'`. Calls in any other state MUST be ignored without mutating `score` or `history`.
2. **Timeout Counts as Wrong**: `handleTimeout()` sets `status = 'timed-out'`, `selectedIndex = null`, appends a `'timed-out'` `ResolutionRecord`, and leaves `score` unchanged (`FR-006`, `SC-003`).
3. **Progress Calculation**: `current = currentIndex + 1`, `total = questions.length`, `label = "${current} / ${total}"`, `percentage = Math.round((current / total) * 100)` (`FR-004`).
4. **Clean Restart**: `restart()` resets `score = 0`, `currentIndex = 0`, `selectedIndex = null`, `history = []`, `remainingSeconds = timeLimitSeconds`, and transitions to `'active'`. The UI controller MUST stop any active timer before calling `restart()` (`FR-010`, `SC-004`).
