import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {findCourse, moduleStars, practiceIsReady, saveCompletion} from '../course-model.js';
import {accepted, example, isSpoken} from '../speech/model.js';
import {art67} from '../speech67/art.js';
import {render} from '../speech/art.js';
import {words, polysemy} from '../data/speech67/lexicon.js';

const course = findCourse('speech-6-7');
const file = path => new URL('../speech67/media/' + path, import.meta.url);

function verifyArt(art) {
  if (typeof art !== 'string') {
    for (const [nested] of art.props) verifyArt(nested);
    return;
  }
  assert.ok(render(art).length > 20, art);
  if (art !== 'question') assert.notEqual(render(art), render('question'), art);
}

test('the first module has six route-compatible lessons, eighteen scenes, and thirty games', () => {
  assert.equal(course.modules.length,9);
  const [module] = course.modules;
  assert.equal(module.id,'speech-67-module-1');
  const ids = new Set();
  for (const [index,lesson] of module.lessons.entries()) {
    assert.equal(lesson.id,'speech-67-lesson-1-' + (index + 1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    for (const scene of lesson.scenes) for (const frame of scene.frames) {
      verifyArt(frame.art);
      assert.ok(frame.says);
    }
    for (const exercise of lesson.practice) {
      ids.add(exercise.id);
      for (const round of exercise.rounds) {
        assert.ok(accepted(round,example(round)),round.id);
        assert.equal(accepted(round,'made-up-answer'),false,round.id);
        for (const art of round.visualAssets) verifyArt(art);
        for (const slot of round.slots ?? []) verifyArt(slot.art);
        if (isSpoken(round)) assert.deepEqual(round.acceptedAnswers,[]);
        for (const field of ['educationalGoal','instructionText','narrationText','speechModel','adultPrompt','audioSrc','transcript','hint','validationRule']) {
          assert.ok(round[field],field + ' ' + round.id);
        }
      }
    }
  }
  assert.equal(ids.size,30);
  assert.ok(art67.owl67[1].length > 20);
});

test('transport classification accepts all overlapping membership and all intended two-card subsets',()=>{
  assert.deepEqual(words.bus.categories,['transport','ground']);
  const [all,ground] = course.modules[0].lessons[0].practice[3].rounds;
  for (const pair of [['bus','ship'],['bus','plane'],['plane','ship']]) assert.ok(accepted(all,pair));
  assert.ok(!accepted(all,['bus','bus']));
  assert.ok(accepted(ground,['car','bus']));
  assert.ok(!accepted(ground,['bus','plane']));
  assert.equal(Object.keys(polysemy.handle.meanings).length,3);
});

test('each lesson has a real voice file with the exact written lines indexed',async()=>{
  for (const lesson of course.modules.flatMap(module => module.lessons).filter(practiceIsReady)) {
    const expected = 'voice-' + lesson.id.slice('speech-67-lesson-'.length);
    const clips = JSON.parse(await readFile(file(expected + '.json'),'utf8'));
    for (const [name, offset, duration] of Object.values(clips)) {
      assert.equal(name,expected + '.mp3');
      assert.ok(offset >= 0);
      assert.ok(duration > 0);
    }
    const audio = await stat(file(expected + '.mp3'));
    assert.ok(audio.size > 20000);
    for (const scene of lesson.scenes) {
      assert.ok(clips[scene.instructionText]);
      for (const frame of scene.frames) assert.ok(clips[frame.voice??frame.says]);
    }
    for (const round of lesson.practice.flatMap(exercise => exercise.rounds)) {
      assert.ok(clips[round.instructionText]);
      assert.ok(clips[round.speechModel]);
      for (const card of round.cards) if (card.label) assert.ok(clips[card.label]);
    }
  }
});

test('a repeated first module lesson does not duplicate its star',()=>{
  const storage = new Map();
  globalThis.localStorage = {getItem: key => storage.get(key), setItem:(key,value) => storage.set(key,value)};
  try {
    const [module] = course.modules;
    for (const lesson of module.lessons) {
      const answers = lesson.practice.map(exercise => exercise.rounds.map(example));
      assert.ok(saveCompletion(course,module,lesson,answers));
      assert.ok(saveCompletion(course,module,lesson,answers));
    }
    assert.equal(moduleStars(course,module),6);
  } finally {
    delete globalThis.localStorage;
  }
});


test('word formation has 18 illustrated scenes and 30 distinct exercises with validated variants',()=>{
  const module=course.modules[1];
  assert.equal(module.id,'speech-67-module-2');
  const ids=new Set();
  for(const [index,lesson] of module.lessons.entries()){
    assert.equal(lesson.id,'speech-67-lesson-2-'+(index+1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    for(const scene of lesson.scenes)for(const frame of scene.frames)verifyArt(frame.art);
    for(const exercise of lesson.practice){
      ids.add(exercise.id);
      for(const round of exercise.rounds){
        assert.ok(accepted(round,example(round)),round.id);
        for(const art of round.visualAssets)verifyArt(art);
        for(const slot of round.slots??[])verifyArt(slot.art);
        if(round.motion){
          assert.notEqual(round.motion.start,example(round));
          assert.ok(!accepted(round,round.motion.start));
          assert.equal(round.validationRule,'move-from-start-to-destination');
          verifyArt(round.motion.actor);
        }
      }
    }
  }
  assert.equal(ids.size,30);
  const variants=module.lessons[1].practice[1].rounds[1];
  assert.ok(accepted(variants,'книжка'));
  assert.ok(accepted(variants,'книжечка'));
  assert.ok(!accepted(variants,'книга'));
  const profession=module.lessons[2].practice[1].rounds[0];
  assert.ok(accepted(profession,'садовник'));
  assert.ok(accepted(profession,'садовница'));
});

test('grammar lessons preserve routes and accept whole sentence variants and spatial destinations',()=>{
  const module=course.modules[2];
  const ids=new Set();
  for(const [index,lesson] of module.lessons.entries()){
    assert.equal(lesson.id,'speech-67-lesson-3-'+(index+1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    for(const scene of lesson.scenes)for(const frame of scene.frames)verifyArt(frame.art);
    for(const exercise of lesson.practice){
      ids.add(exercise.id);
      for(const round of exercise.rounds){
        assert.ok(accepted(round,example(round)),round.id);
        for(const art of round.visualAssets)verifyArt(art);
        if(round.motion){
          assert.notEqual(round.motion.start,example(round));
          assert.ok(!accepted(round,round.motion.start));
          assert.ok(round.motion.positions[example(round)].x>=0);
          verifyArt(round.motion.actor);
          verifyArt(round.motion.backdrop);
        }
      }
    }
  }
  assert.equal(ids.size,30);
  const wordOrder=module.lessons[0].practice[3].rounds[0];
  assert.ok(accepted(wordOrder,['красная','лента','лежит','на столе']));
  assert.ok(accepted(wordOrder,['на столе','лежит','красная','лента']));
  assert.ok(!accepted(wordOrder,['красные','лента','лежит','на столе']));
  const paradigm=module.lessons[1].practice[2].rounds[0];
  assert.ok(accepted(paradigm,'носков'));
  assert.ok(accepted(paradigm,'носок'));
  assert.ok(!accepted(paradigm,'носки'));
  const [under,on]=module.lessons[2].practice[0].rounds.slice(1);
  assert.ok(accepted(under,'under'));
  assert.ok(!accepted(under,'above'));
  assert.ok(accepted(on,'above'));
  const causal=module.lessons[4].practice[3].rounds[0];
  assert.ok(accepted(causal,['её полили','поэтому земля стала влажной']));
  assert.ok(!accepted(causal,['её полили','потому что её полили']));
});

test('theatre samples are present and referenced, and digital feedback has no oral assessment',async()=>{
  for(const [index,lesson] of course.modules[3].lessons.entries()){
    assert.equal(lesson.id,'speech-67-lesson-4-'+(index+1));
    assert.ok(practiceIsReady(lesson));
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    const clips=JSON.parse(await readFile(file('voice-4-'+(index+1)+'.json'),'utf8'));
    for(const frame of lesson.scenes.flatMap(scene=>scene.frames)){
      verifyArt(frame.art);
      assert.ok(clips[frame.voice??frame.says]);
    }
    for(const round of lesson.practice.flatMap(exercise=>exercise.rounds)){
      assert.ok(accepted(round,example(round)));
      for(const src of round.samples??[])assert.ok(clips[src],src);
      if(round.hideHint)assert.ok(round.adultPrompt);
      if(isSpoken(round))assert.ok(!round.correct);
    }
  }
});
