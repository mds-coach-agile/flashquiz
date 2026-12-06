export const MIN_QUESTIONS = 8;
export const MIN_OPTIONS = 3;
export const MAX_OPTIONS = 4;

/**
 * @typedef {{
 *   id: string,
 *   prompt: string,
 *   options: string[],
 *   correctIndex: number
 * }} Question
 */

/**
 * Validates a question bank against data-model.md invariants.
 *
 * @param {unknown} rawQuestions
 * @returns {Question[]}
 */
export function validateQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions)) {
    throw new Error('Question bank must be an array.');
  }

  if (rawQuestions.length < MIN_QUESTIONS) {
    throw new Error(
      `Question bank must contain at least ${MIN_QUESTIONS} questions (received ${rawQuestions.length}).`
    );
  }

  const seenIds = new Set();

  return rawQuestions.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Question at index ${idx} must be an object.`);
    }

    const { id, prompt, options, correctIndex } = /** @type {Record<string, unknown>} */ (item);

    if (typeof id !== 'string' || id.trim().length === 0) {
      throw new Error(`Question at index ${idx} must have a non-empty string id.`);
    }

    const normalizedId = id.trim();
    if (seenIds.has(normalizedId)) {
      throw new Error(`Duplicate question id "${normalizedId}" found.`);
    }
    seenIds.add(normalizedId);

    if (typeof prompt !== 'string' || prompt.trim().length === 0) {
      throw new Error(`Question "${normalizedId}" must have a non-empty prompt.`);
    }

    if (!Array.isArray(options) || options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
      throw new Error(
        `Question "${normalizedId}" must have between ${MIN_OPTIONS} and ${MAX_OPTIONS} options.`
      );
    }

    const normalizedOptions = options.map((opt, optIdx) => {
      if (typeof opt !== 'string' || opt.trim().length === 0) {
        throw new Error(`Question "${normalizedId}" option ${optIdx} must be a non-empty string.`);
      }
      return opt.trim();
    });

    if (
      typeof correctIndex !== 'number' ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex >= normalizedOptions.length
    ) {
      throw new Error(
        `Question "${normalizedId}" has invalid correctIndex ${String(correctIndex)}.`
      );
    }

    return {
      id: normalizedId,
      prompt: prompt.trim(),
      options: normalizedOptions,
      correctIndex,
    };
  });
}
