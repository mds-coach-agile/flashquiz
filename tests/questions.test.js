import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { validateQuestions, MIN_QUESTIONS } from '../src/engine/validator.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const questionsPath = resolve(__dirname, '../data/questions.json');
const rawQuestions = JSON.parse(readFileSync(questionsPath, 'utf-8'));

describe('Question Bank & Validator (data/questions.json)', () => {
  it('validates the curated 10-question dataset (>= 8 questions, 3–4 options)', () => {
    const validated = validateQuestions(rawQuestions);
    assert.ok(validated.length >= MIN_QUESTIONS);
    assert.equal(validated.length, 10);

    for (const q of validated) {
      assert.ok(q.id.length > 0);
      assert.ok(q.prompt.length > 0);
      assert.ok(q.options.length >= 3 && q.options.length <= 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
  });

  it('rejects datasets with fewer than 8 questions', () => {
    assert.throws(() => validateQuestions(rawQuestions.slice(0, 7)), /at least 8/);
  });

  it('rejects questions with fewer than 3 or more than 4 options', () => {
    const tooFew = structuredClone(rawQuestions);
    tooFew[0].options = ['A', 'B'];
    assert.throws(() => validateQuestions(tooFew), /between 3 and 4/);

    const tooMany = structuredClone(rawQuestions);
    tooMany[0].options = ['A', 'B', 'C', 'D', 'E'];
    assert.throws(() => validateQuestions(tooMany), /between 3 and 4/);
  });

  it('rejects out-of-range correctIndex and duplicate IDs', () => {
    const badIndex = structuredClone(rawQuestions);
    badIndex[0].correctIndex = 99;
    assert.throws(() => validateQuestions(badIndex), /invalid correctIndex/);

    const dupId = structuredClone(rawQuestions);
    dupId[1].id = dupId[0].id;
    assert.throws(() => validateQuestions(dupId), /Duplicate question id/);
  });
});
