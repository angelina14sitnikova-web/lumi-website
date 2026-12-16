import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {findCourse, moduleStars, practiceIsReady, saveCompletion} from '../course-model.js';
import {sentences} from '../data/literacy67/messages.js';
import {acceptsRound, example} from '../literacy67/model.js';
import {feedback} from '../literacy67/voice.js';
import {courseCompleted} from '../activities/celebration.js';
import {alphabet} from '../data/literacy67/activities.js';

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

test('the nebula uses explicit sound positions, valid contrasts and complete exercise routes', async () => {
  const {words, positions, scheme, voicingPairs, hardnessPairs} = await import('../data/literacy67/words.js');
  const nebula = course.modules[1];
  assert.equal(nebula.lessons.length, 6);
  assert.deepEqual(positions(words['сосна'], 's'), [0,2]);
  assert.deepEqual(positions(words['сад'], 'd'), []);
  assert.deepEqual(positions(words['дуб'], 'p'), [2]);
  assert.notDeepEqual(scheme(words['лук']), scheme(words['люк']));
  assert.equal(voicingPairs.length, 6);
  assert.ok(!hardnessPairs.flat().some(id => ['zh','sh','ts','ch','shch','j'].includes(id)));
  const ids = new Set();
  for (const [index,lesson] of nebula.lessons.entries()) {
    assert.equal(lesson.id, 'literacy-67-lesson-2-' + (index + 1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length, 3);
    assert.equal(lesson.practice.length, 5);
    const audio = file(lesson.audioSrc);
    const manifest = JSON.parse(await readFile(file(lesson.audioSrc.replace(/\.mp3$/, '.json')), 'utf8'));
    for (const line of [...lesson.scenes.flatMap(x=>x.frames.flatMap(frame=>[frame.text,...frame.audioExamples])),
      ...Object.values(feedback)]) assert.ok(manifest[line], line);
    for (const exercise of lesson.practice) {
      ids.add(exercise.id);
      for (const round of exercise.rounds) {
        for (const line of [...round.transcript, round.hint]) assert.ok(manifest[line],line);
        for (const answer of round.acceptedAnswers) assert.ok(acceptsRound(round,answer),round.id);
        assert.equal(acceptsRound(round, 'missing-card'), false, round.id);
      }
    }
    for (const segment of Object.values(manifest)) {
      if (!Array.isArray(segment)) assert.ok((await stat(new URL(segment.file, audio))).size > 500,segment.file);
    }
  }
  assert.equal(ids.size, 30);
});

test('syllable routes, repeated syllables and authored stress contrasts', async () => {
  const { syllableWords } = await import('../data/literacy67/rhythm.js');
  const rhythm = course.modules[2];
  assert.equal(rhythm.lessons.length,6);
  assert.deepEqual(syllableWords['ма́ма'].syllableModel,['ма','ма']);
  assert.equal(syllableWords['черепа́ха'].syllableCount,4);
  for(const [first,second] of [['за́мок','замо́к'],['му́ка','мука́']]) {
    assert.equal(syllableWords[first].spelling,syllableWords[second].spelling);
    assert.deepEqual(syllableWords[first].syllableModel,syllableWords[second].syllableModel);
    assert.equal(syllableWords[first].stressIndex,0);
    assert.equal(syllableWords[second].stressIndex,1);
  }
  for(const [index,lesson] of rhythm.lessons.entries()) {
    assert.equal(lesson.id,'literacy-67-lesson-3-'+(index+1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    const manifest=JSON.parse(await readFile(file(lesson.audioSrc.replace(/\.mp3$/,'.json')),'utf8'));
    for(const frame of lesson.scenes.flatMap(x=>x.frames))
      for(const line of [frame.text,...frame.audioExamples]) assert.ok(manifest[line],line);
    for(const round of lesson.practice.flatMap(x=>x.rounds)) {
      for(const line of [...round.transcript,round.hint]) assert.ok(manifest[line],line);
      for(const value of round.acceptedAnswers) assert.ok(acceptsRound(round,value),round.id);
      assert.ok(!acceptsRound(round,'missing-card'),round.id);
    }
  }
  const comparison=rhythm.lessons[3].practice[3].rounds[0];
  assert.ok(acceptsRound(comparison,'norm'));
  assert.ok(!acceptsRound(comparison,'altered'));
});

test('the symbols world retains its catalog IDs and validates graphic construction and sound counts', async () => {
  const {symbolsWorldLessons} = await import('../data/literacy67/symbols.js');
  const {ready} = await import('../literacy67/model.js');
  const module = course.modules[3];
  assert.deepEqual(Object.keys(symbolsWorldLessons), module.lessons.map(lesson => lesson.id));
  for (const lesson of Object.values(symbolsWorldLessons)) {
    assert.equal(lesson.scenes.length, 3);
    assert.equal(lesson.practice.length, 5);
    for (const exercise of lesson.practice) {
      assert.ok(ready(exercise), exercise.id);
      for (const round of exercise.rounds) {
        assert.ok(acceptsRound(round, round.acceptedAnswers[0]), round.id);
        assert.equal(acceptsRound(round, 'missing-card'), false, round.id);
      }
    }
  }
  const construction = symbolsWorldLessons['literacy-67-lesson-4-2'].practice[2].rounds[0];
  assert.ok(acceptsRound(construction, ['a-cross', 'a-right', 'a-left']));
  assert.ok(!acceptsRound(construction, ['a-cross', 'top', 'a-left']));
  const comparison = symbolsWorldLessons['literacy-67-lesson-4-6'].practice[3].rounds.at(-1);
  assert.ok(acceptsRound(comparison, '4/3'));
  assert.ok(!acceptsRound(comparison, '4/4'));
  assert.ok(module.lessons.every(practiceIsReady));
});

test('all 54 lessons keep stable IDs, valid combinations and all nine rewards', async () => {
  const values = new Map();
  globalThis.localStorage = {getItem: key => values.get(key), setItem: (key, value) => values.set(key, value)};
  try {
    assert.equal(courseCompleted(course), false);
    let scenes = 0;
    let exercises = 0;
    for (const [moduleIndex, module] of course.modules.entries()) {
      assert.equal(module.id, 'literacy-67-module-' + (moduleIndex + 1));
      assert.equal(module.lessons.length, 6);
      for (const path of [module.literacyMedal,module.literacyCrystal,'literacy67/media/world-' + (moduleIndex + 1) + '.webp']) {
        assert.ok((await stat(file(path))).size > 1000, path);
      }
      for (const [index, lesson] of module.lessons.entries()) {
        assert.equal(lesson.id, 'literacy-67-lesson-' + (moduleIndex + 1) + '-' + (index + 1));
        assert.ok(practiceIsReady(lesson), lesson.id);
        assert.equal(lesson.scenes.length, 3);
        assert.equal(lesson.practice.length, 5);
        scenes += lesson.scenes.length;
        exercises += lesson.practice.length;
        assert.ok(lesson.scenes.every(scene => scene.frames.every(frame => frame.text && frame.art)));
        assert.ok(!saveCompletion(course, module, lesson, []));
        assert.ok(saveCompletion(course, module, lesson, lesson.practice.map(example)));
      }
      assert.equal(moduleStars(course,module),6);
    }
    assert.equal(scenes, 162);
    assert.equal(exercises, 270);
    assert.ok(courseCompleted(course));
  } finally {
    delete globalThis.localStorage;
  }
});

test('recorded reference clips distinguish all letter names from phonemes', async () => {
  const base = file('literacy67/media/recordings.json');
  const index = JSON.parse(await readFile(base,'utf8'));
  const keys = Object.keys(index).filter(line => line.startsWith('@letter:'));
  assert.deepEqual(keys, alphabet.map(glyph => '@letter:' + glyph));
  assert.notDeepEqual(index['@letter:А'],index['@sound:a']);
  assert.ok(keys.every(line => index[line].offset >= 0 && index[line].duration > .3));
  for (const clip of Object.values(index)) assert.ok((await stat(new URL(clip.file,base))).size > 1000);
});
