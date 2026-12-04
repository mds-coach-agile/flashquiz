# Feature Specification: Flash Quiz (Quiz Relâmpago)

**Feature Branch**: `main`

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "Build Task A Flash Quiz: a single-page interactive quiz application with at least 8 multiple-choice questions shown one at a time (3–4 options each), a per-question countdown timer where timeout counts as wrong, a progress indicator, immediate answer feedback, a final score screen with a Restart button, and a visually attractive responsive design."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Take a Timed Multiple-Choice Quiz (Priority: P1)

A learner opens Flash Quiz, starts a session, and answers a sequence of at least 8 multiple-choice questions shown one at a time. Each question displays 3 to 4 answer options, a visible progress indicator, and a per-question countdown timer (15 seconds). Selecting an option immediately stops the timer for that question and shows whether the answer was correct or incorrect before the learner moves to the next question.

**Why this priority**: Core quiz flow, single-question presentation, timer behavior, and immediate feedback represent the essential value of Flash Quiz.

**Independent Test**: Can be fully tested by starting a quiz session, answering every question before its countdown reaches zero, verifying progress updates and immediate correct/incorrect feedback on each step, and confirming completion of all questions.

**Acceptance Scenarios**:

1. **Given** the learner is on the quiz welcome screen, **When** they choose to start the quiz, **Then** the first question is displayed with 3 to 4 answer options, a progress indicator showing `1 / N`, and a fresh 15-second countdown timer.
2. **Given** an active question with remaining time, **When** the learner selects the correct option, **Then** the timer stops immediately, all options become locked against further selection, positive "Correct" feedback is shown immediately, and a control to proceed to the next question becomes available.
3. **Given** an active question with remaining time, **When** the learner selects an incorrect option, **Then** the timer stops immediately, all options become locked, clear "Incorrect" feedback is shown while also indicating the right answer, and a control to proceed becomes available.
4. **Given** the learner is viewing feedback on any question before the last, **When** they activate the proceed control, **Then** the next question appears, the progress indicator increments by 1, and a fresh 15-second countdown begins.

---

### User Story 2 - Handle Question Timeouts Fairly (Priority: P1)

When a learner does not select an option before the 15-second countdown reaches zero, the question automatically resolves as an incorrect answer so the quiz stays timed and predictable without manual intervention.

**Why this priority**: Timeout-as-wrong is an explicit acceptance requirement and critical for fair scoring and predictable timer behavior.

**Independent Test**: Can be tested by letting the countdown reach 0 seconds on a question without clicking any option, verifying the question locks, displays timeout/incorrect feedback, reveals the correct answer, and does not increment the score.

**Acceptance Scenarios**:

1. **Given** an active question whose countdown reaches `0`, **When** no option has been selected, **Then** the question is marked incorrect, all answer options are locked immediately, timeout feedback is displayed alongside the correct answer, and the score does not increase.
2. **Given** a question resolved by timeout, **When** the learner activates the proceed control, **Then** the quiz advances normally to the next question (or final score screen if it was the last question) with a fresh countdown.

---

### User Story 3 - View Final Score & Restart Session (Priority: P2)

After resolving the final question, the learner sees a summary score screen showing how many questions they answered correctly out of the total, along with a "Restart" button to replay immediately from question 1.

**Why this priority**: Completes the end-to-end learning loop and supports repeated practice without reloading the page.

**Independent Test**: Can be tested by completing a full quiz run (mixing correct, incorrect, and timed-out answers), verifying the final score count matches actual correct selections, and clicking "Restart" to confirm score, progress, and timer reset cleanly.

**Acceptance Scenarios**:

1. **Given** the learner has resolved the final question and proceeds, **When** the summary screen opens, **Then** it displays the exact count of correct answers out of the total questions (e.g., `6 / 10`) and a prominent "Restart" action.
2. **Given** the learner is on the final score screen, **When** they activate "Restart", **Then** the score resets to `0`, the quiz returns to question `1 / N`, and a fresh 15-second countdown starts cleanly with no leftover timer state from the previous run.

---

### User Story 4 - Use Comfortably Across Devices & Keyboards (Priority: P3)

Learners can read questions, monitor the countdown and progress indicator, and select answers comfortably on both mobile phones and desktop screens, using either pointer/touch or keyboard navigation.

**Why this priority**: Responsive layout and visual clarity ensure usability across devices and satisfy the visual attractiveness and responsiveness criterion.

**Independent Test**: Can be tested by viewing the welcome, active question, feedback, and summary screens at mobile (~375px wide) and desktop (~1280px wide) viewport sizes and navigating controls via keyboard Tab/Enter/Space.

**Acceptance Scenarios**:

1. **Given** a mobile or desktop viewport, **When** any quiz screen is displayed, **Then** text, options, timer, and action buttons fit within the viewport without horizontal overflow or overlapping controls.
2. **Given** a learner using a keyboard, **When** they focus and activate an answer option or navigation button, **Then** focus indicators are clearly visible and activation works identically to pointer clicks.

---

### Edge Cases

- What happens if a user rapidly clicks multiple options or clicks an option at the exact moment the timer reaches zero? Only the first resolution (manual selection or timeout) is accepted; all options lock immediately afterward so a question can never be scored twice.
- What happens if the user clicks "Restart" right after finishing or in rapid succession? Previous timers are cleared completely so countdown speed never doubles or skips seconds.
- What happens if the question bank has more than 8 questions? The progress indicator and final score dynamically reflect the actual total count `N` (with `N >= 8`), and every question has 3 to 4 options and a valid correct option.
- What happens when time is running low (e.g., last 5 seconds)? The countdown display visually signals urgency so the user notices remaining time without obstructing readability.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide a curated question set of at least 8 multiple-choice questions (`N >= 8`), where each question contains a prompt, 3 to 4 answer options, and one designated correct option.
- **FR-002**: The application MUST display a welcome/start view or immediately ready entry point that clearly introduces the quiz and starts the first timed question on user action so the countdown does not expire before the user begins.
- **FR-003**: The application MUST present exactly one question at a time along with its 3 to 4 selectable options.
- **FR-004**: The application MUST display a clear progress indicator throughout the quiz showing the current question position relative to total questions (e.g., `3 / 10` and a proportional progress bar).
- **FR-005**: The application MUST run a visible per-question countdown timer (defaulting to `15` seconds per question) that counts down once per second while the question is active.
- **FR-006**: When the countdown reaches `0` before an option is selected, the system MUST treat the question as answered incorrectly, lock all options, and show timeout feedback identifying the correct option.
- **FR-007**: Immediately upon selecting an option, the system MUST stop the countdown timer, lock all options for that question, and display immediate visual and textual feedback indicating whether the choice was correct or incorrect (and highlighting the correct answer).
- **FR-008**: After a question resolves (by answer or timeout), the system MUST provide a clear action to advance to the next question, or to view the final score screen after the last question.
- **FR-009**: The application MUST display a final score screen showing the total number of correct answers out of the total questions (`score / N`) and a "Restart" button.
- **FR-010**: Activating "Restart" MUST reset the score to `0`, reset question progress to question 1, clear any prior countdown timer, and start a fresh quiz session.
- **FR-011**: The interface MUST adapt cleanly to mobile and desktop screen sizes without horizontal scrolling, maintain accessible color contrast for default, hover/focus, correct, incorrect, and timeout states, and support full keyboard operation.

### Key Entities

- **Question**: Represents a single quiz item with an identifier, question text, an ordered list of 3 to 4 answer option texts, and a reference to the single correct option.
- **Quiz Session**: Represents a single playthrough state, including total question count, current question index, current correct-answer count, remaining countdown seconds, and current question resolution status (`active`, `answered-correct`, `answered-incorrect`, `timed-out`, or `completed`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of quiz questions (`N >= 8`) contain 3 to 4 non-empty options and exactly 1 valid correct answer.
- **SC-002**: Learners receive immediate visual and text feedback within 100 milliseconds of selecting an option or reaching 0 seconds on the timer.
- **SC-003**: Across both manual completion and forced-timeout runs, the displayed final score matches the exact count of correctly answered questions in 100% of test scenarios, and timed-out questions never add to the score.
- **SC-004**: Restarting from the final score screen returns the learner to Question 1 with score `0` and a full `15`-second timer in a single interaction, with zero residual timer drift across repeated restarts.
- **SC-005**: All quiz screens remain fully readable and interactive with zero horizontal overflow across viewports from `360px` to `1440px` wide.

## Assumptions

- **Quiz Topic**: Questions will cover clear, accessible web development and computer science fundamentals (suitable for software engineering students) unless customized later.
- **Timer Duration**: `15` seconds per question is used as the default countdown duration, matching the assignment example.
- **Advancement Mode**: After immediate feedback is displayed, the learner clicks a **Next Question** (or **View Results**) button to proceed rather than auto-advancing after a short delay, ensuring enough time to read feedback on incorrect or timed-out answers.
- **Question Order**: Questions appear in a consistent sequence of `10` questions (`>= 8`) per session so testing and demo comparisons remain repeatable.
- **Single-Session Scope**: Scores are held only in active session state and are not persisted across browser refreshes or shared remotely.
