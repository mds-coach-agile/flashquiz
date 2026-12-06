# Feature Specification: Flash Quiz (Quiz Relâmpago)

**Feature Branch**: `001-flash-quiz`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Task A — Flash Quiz (Quiz Relâmpago): at least 8 multiple-choice questions; one question shown at a time, each with 3–4 options; a countdown timer per question (15s) where a time-out counts as a wrong answer; a progress indicator (e.g. '3/10' and a progress bar); immediate feedback after answering (correct / incorrect); a final score screen with the number of correct answers and a 'restart' button; visually attractive and responsive. Defaults, no extra features beyond the assignment."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play Multiple-Choice Questions One at a Time (Priority: P1)

As a player, I want to start Flash Quiz, view one multiple-choice question at a time with 3 to 4 answer options, see my progress through the quiz, and receive immediate correct or incorrect feedback as soon as I pick an option, so I can work through the quiz clearly step by step.

**Why this priority**: Displaying one question at a time, accepting a choice, showing progress, and giving immediate feedback form the essential core of Flash Quiz.

**Independent Test**: Open the app, start a quiz session, confirm Question 1 is displayed alone with 3–4 options and a `1 / 10` progress indicator, select a correct option on one question and an incorrect option on another, verify immediate feedback and option locking, and advance to the next question.

**Acceptance Scenarios**:

1. **Given** the player is on the welcome screen, **When** they start the quiz, **Then** Question 1 is shown alone with 3 to 4 selectable options, the progress indicator displays `1 / 10` with a proportional progress bar, and the 15-second timer starts.
2. **Given** a question is active, **When** the player selects the correct option, **Then** the timer stops immediately, all options lock, immediate "Correct" feedback is shown with the chosen option highlighted as correct, the score increments by 1, and a "Next Question" control appears.
3. **Given** a question is active, **When** the player selects an incorrect option, **Then** the timer stops immediately, all options lock, immediate "Incorrect" feedback is shown highlighting both the wrong choice and the correct option, the score does not increment, and a "Next Question" control appears.
4. **Given** feedback is displayed on any question before the last, **When** the player activates "Next Question", **Then** the next question is displayed alone, the progress indicator increments by 1, and a fresh 15-second timer starts.

---

### User Story 2 - Per-Question 15-Second Countdown & Time-Out as Wrong (Priority: P1)

As a player, I want each question to have a visible 15-second countdown that signals urgency in the final 5 seconds and automatically counts the question as wrong if time runs out, so the quiz stays fast-paced and fair.

**Why this priority**: The per-question countdown and time-out-as-wrong-answer rule are explicit acceptance criteria for Flash Quiz.

**Independent Test**: Start a question and wait 15 seconds without selecting an option; confirm the countdown updates every second, shows visual urgency at `<= 5s`, locks all options at `0s`, displays "Time's up" (incorrect) feedback revealing the correct option, does not increment the score, and resets cleanly to `15s` on the next question.

**Acceptance Scenarios**:

1. **Given** a question becomes active, **When** time elapses, **Then** the countdown visibly ticks down from `15s` to `0s` and enters a clear visual warning state when `5` seconds or fewer remain.
2. **Given** a question is active and no option is chosen before `0s`, **When** the timer expires, **Then** the question resolves automatically as a wrong answer, all options lock immediately, time-out feedback is displayed revealing the correct option, and the score remains unchanged.
3. **Given** a player selects an option before `0s`, **When** the answer is recorded, **Then** the countdown stops immediately and cannot trigger a delayed time-out.

---

### User Story 3 - Final Score Screen & Restart (Priority: P2)

As a player, I want to see my final number of correct answers after the last question and restart the quiz with one click so I can replay from Question 1 cleanly.

**Why this priority**: Showing the final score and offering a working Restart button completes the required quiz lifecycle.

**Independent Test**: Finish all 10 questions (including correct, incorrect, and timed-out answers), verify the final score screen displays the exact count of correct answers (`score / 10`) and a "Restart" button, click "Restart", and confirm the quiz resets to Question `1 / 10` with score `0` and a fresh `15s` timer.

**Acceptance Scenarios**:

1. **Given** the player has resolved the final question, **When** they proceed past feedback, **Then** the final score screen displays the exact number of correct answers out of total questions (`score / 10`) and a prominent "Restart" button.
2. **Given** the player is on the final score screen, **When** they activate "Restart", **Then** the score resets to `0`, progress resets to `1 / 10`, prior timers are cleared, and Question 1 starts with a fresh 15-second countdown.

---

### User Story 4 - Visually Attractive, Responsive & Keyboard-Accessible UI (Priority: P3)

As a player on either a phone or a desktop computer, I want the quiz to look clean and modern, fit my screen without horizontal scrolling, and work with both pointer/touch and keyboard controls.

**Why this priority**: Visual attractiveness and responsiveness are explicit acceptance criteria, and keyboard support ensures accessibility under a countdown timer.

**Independent Test**: View all screens (welcome, active question, feedback, final score) at `360px`–`375px` mobile and `1280px`–`1440px` desktop widths with zero horizontal overflow, and complete a full session using `Tab`, `Enter`, and `Space`.

**Acceptance Scenarios**:

1. **Given** a mobile (`360px`+) or desktop (`1280px`+) viewport, **When** any quiz screen is shown, **Then** all elements fit cleanly without horizontal overflow or overlapping controls.
2. **Given** a player navigating by keyboard, **When** they use `Tab`, `Enter`, or `Space`, **Then** focus indicators are clearly visible and every button behaves identically to pointer clicks.

---

### Edge Cases

- **Rapid double-click or click at `0s`**: Only the first resolution (answer selection or timer expiration) is accepted; options lock immediately so a question can never be scored twice.
- **Repeated restarts**: Clicking "Restart" cleanly cancels any previous timer so countdown ticks never double or drift.
- **3-option vs. 4-option questions**: Both 3-option and 4-option questions render cleanly and validate option indices against the question's actual option count.
- **Unavailable or invalid question set**: If the question data fails to load or contains fewer than 8 valid questions, the player sees a clear error message with a Retry action.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST provide a curated set of at least 8 multiple-choice questions (default: `10` questions), each with a prompt, 3 to 4 distinct options, and one designated correct option.
- **FR-002**: The application MUST present a welcome screen so the 15-second timer for Question 1 begins only when the player starts the quiz.
- **FR-003**: The application MUST display exactly one question at a time along with its 3 to 4 answer options.
- **FR-004**: The application MUST display a progress indicator showing both the numeric position (`1 / 10` … `10 / 10`) and a proportional progress bar.
- **FR-005**: The application MUST run a visible 15-second countdown timer per active question with a distinct visual urgency indicator during the last 5 seconds (`<= 5s`).
- **FR-006**: When the countdown reaches `0s` without a selection, the system MUST count the question as wrong, lock all options, display time-out feedback, and highlight the correct option.
- **FR-007**: Immediately upon answer selection, the system MUST stop the timer, lock all options, display immediate correct or incorrect feedback (distinguishable by both color and icon/text), and highlight the correct option.
- **FR-008**: After a question resolves (by answer or time-out), the system MUST provide a clear "Next Question" (or "See Results" on the final question) control to advance.
- **FR-009**: After the final question, the application MUST display a final score screen showing the exact number of correct answers out of total questions (`score / N`) and a "Restart" button.
- **FR-010**: Activating "Restart" MUST reset the score to `0`, reset progress to Question 1, cancel any active timer, and begin a fresh quiz session.
- **FR-011**: The interface MUST be visually attractive, responsive across `360px` to `1440px` viewports without horizontal overflow, maintain accessible color contrast across all states, and support full keyboard operation (`Tab`, `Enter`, `Space`).

### Key Entities

- **Question**: A single multiple-choice item containing an identifier, question text, an ordered list of 3 to 4 option texts, and the index of the single correct option.
- **Quiz Session**: The active playthrough state tracking lifecycle status (`idle`, `active`, `answered-correct`, `answered-incorrect`, `timed-out`, `completed`), current question index, correct-answer score, remaining countdown seconds, selected option index, and resolved question history.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of quiz questions (`N = 10 >= 8`) contain 3 to 4 non-empty options and exactly 1 valid correct option index.
- **SC-002**: Players receive immediate visual and textual feedback within `100ms` of selecting an option or reaching `0s`.
- **SC-003**: Across manual and automated runs, the final displayed score matches the exact number of correct answers in 100% of cases, with timed-out questions never adding to the score and zero duplicate-scoring incidents.
- **SC-004**: Activating "Restart" returns to Question `1 / 10` with score `0` and a full `15s` timer in a single interaction, with zero residual timer drift across repeated restarts.
- **SC-005**: All screens remain readable and usable with zero horizontal overflow across viewports from `360px` to `1440px`.

## Assumptions

- **Question Bank**: `10` curated web development and computer science fundamentals questions (mixing 3-option and 4-option items) in a fixed order for repeatable testing and demos.
- **Timer Duration**: `15` seconds per question, matching the assignment example.
- **Advancement**: Manual advancement via "Next Question" / "See Results" so players can read immediate feedback before the next countdown starts.
- **Strict Assignment Scope**: No extra out-of-scope features (no user accounts, leaderboards, quiz editors, or backend persistence).
