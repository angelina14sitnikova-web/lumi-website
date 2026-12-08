import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {findCourse, moduleStars, practiceIsReady, saveCompletion} from '../course-model.js';
import {sentences} from '../data/literacy67/messages.js';
import {acceptsRound, example} from '../literacy67/model.js';
import {feedback} from '../literacy67/voice.js';

const course = findCourse('literacy-6-7');
const [world] = course.modules;
const file = path => new URL('../' + path, import.meta.url);

test('the first literacy world preserves lesson IDs and contains 18 scenes and 30 exercises', () => {
  assert.equal(course.modules.length, 9);
  assert.deepEqual(course.modules.filter(module => module.includesReading).map(module => module.id),
    [6, 7, 8].map(n => 'literacy-67-module-' + n));
  assert.equal(world.lessons.length, 6);
  const ids = new Set();
  for (const [index, lesson] of world.lessons.entries()) {
    assert.equal(lesson.id, 'literacy-67-lesson-1-' + (index + 1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length, 3);
    assert.equal(lesson.practice.length, 5);
    for (const scene of lesson.scenes) {
      assert.ok(scene.frames.length);
      assert.ok(scene.frames.every(frame => frame.text && frame.art));
    }
    for (const exercise of lesson.practice) {
      ids.add(exercise.id);
      for (const round of exercise.rounds) {
        ids.add(round.id);
        for (const answer of round.acceptedAnswers) assert.ok(acceptsRound(round, answer), round.id);
        assert.equal(acceptsRound(round, 'missing-card'), false, round.id);
        for (const field of ['instructionText', 'narrationText', 'audioSrc', 'transcript', 'validationRule', 'adultPrompt', 'readingSupportMode']) {
          assert.ok(round[field], field + ' ' + round.id);
        }
      }
    }
  }
  assert.equal(ids.size, 30 + 49);
});

test('sentence validation preserves single-word answers, short service words and multiple suitable channels', () => {
  assert.deepEqual(sentences.space.words, ['Луми', 'летит', 'в', 'космос']);
  assert.deepEqual(sentences.sing.words, ['Луми', 'и', 'Веста', 'поют']);
  assert.deepEqual(sentences.flying.words, ['Летит']);
  const both = world.lessons[0].practice[3].rounds[2];
  assert.ok(acceptsRound(both, 'voice'));
  assert.ok(acceptsRound(both, 'letter'));
  const multi = world.lessons[0].practice[2].rounds[0];
  assert.ok(acceptsRound(multi, ['writing', 'book']));
  assert.ok(!acceptsRound(multi, ['writing', 'book', 'book']));
  const sentence = world.lessons[3].practice[2].rounds[0];
  assert.ok(acceptsRound(sentence, ['word-2', 'word-1', 'word-0']));
  assert.ok(!acceptsRound(sentence, ['word-1', 'word-1', 'word-0']));
  const preposition = world.lessons[4].practice[2].rounds[0];
  assert.ok(!acceptsRound(preposition, ['strip', 'strip', 'strip']));
  assert.ok(acceptsRound(preposition, ['strip', 'strip', 'strip', 'strip']));
});

test('every narrated sample, instruction and frame points to a recorded clip', async () => {
  for (const lesson of world.lessons) {
    const {size} = await stat(file(lesson.audioSrc));
    assert.ok(size > 20_000);
    const index = JSON.parse(await readFile(file(lesson.audioSrc.replace(/\.mp3$/, '.json')), 'utf8'));
    const lines = [...Object.values(feedback), ...lesson.scenes.flatMap(scene => scene.frames.map(frame => frame.text))];
    for (const round of lesson.practice.flatMap(task => task.rounds)) lines.push(...round.transcript, round.hint);
    for (const line of lines) {
      assert.ok(index[line], line);
      const [start, duration] = index[line];
      assert.ok(start >= 0 && duration > .1, line);
    }
  }
});

test('six distinct lessons give six stars even after a repeat', () => {
  const values = new Map();
  globalThis.localStorage = {getItem: key => values.get(key), setItem: (key, value) => values.set(key, value)};
  try {
    assert.equal(moduleStars(course, world), 0);
    for (const lesson of world.lessons) {
      const answers = lesson.practice.map(example);
      assert.equal(saveCompletion(course, world, lesson, answers), true);
      assert.equal(saveCompletion(course, world, lesson, answers), true);
    }
    assert.equal(moduleStars(course, world), 6);
  } finally {
    delete globalThis.localStorage;
  }
});
