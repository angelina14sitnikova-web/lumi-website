import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { findCourse, practiceIsReady, checkAnswer, moduleStars, saveCompletion } from '../course-model.js';
import { validRound, expected, answer, matches } from '../logic/model.js';

const course = findCourse('logic-4-5');

test('all seven modules retain their stable routes and contain 126 checked scenes and 210 checked games',async()=>{
 assert.equal(course.modules.length,7);
 let scenes=0,games=0;
 for(const [index,module] of course.modules.entries()){
  assert.equal(module.id,'logic-45-module-'+(index+1));
  assert.equal(module.lessons.length,6);
  await Promise.all([module.cover,module.logicMedal,module.logicKeyArt,'logic45/media/lumi-'+(index+1)+'.webp','logic45/media/guide-'+(index+1)+'.webp'].map(path=>access(new URL('../'+path,import.meta.url))));
  for(const [lessonIndex,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,'logic-45-lesson-'+(index+1)+'-'+(lessonIndex+1));
   assert.equal(lesson.format,'logic45');
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
   scenes+=lesson.scenes.length;games+=lesson.practice.length;
   assert.ok(practiceIsReady(lesson),lesson.id);
   for(const scene of lesson.scenes){
    assert.ok(scene.narrationText);
    assert.ok(validRound(scene.example),scene.narrationText);
    assert.ok(answer(scene.example,expected(scene.example)),scene.narrationText);
   }
   for(const task of lesson.practice){
    for(const round of task.rounds)assert.ok(round.instructionText&&round.hintText&&round.feedbackText,task.title);
    assert.ok(checkAnswer(task,task.rounds.map(expected)),task.title);
   }
  }
 }
 assert.equal(scenes,126);assert.equal(games,210);
});

test('two-property comparison ignores size and rejects an incorrect required trait',()=>{
 const sample='circle:red:small';
 assert.ok(matches(sample,'circle:red:big',['color','shape']));
 assert.ok(!matches(sample,'circle:red:big',['color','shape','size']));
 assert.ok(!matches(sample,'circle:blue:small',['color','shape']));
 assert.ok(!matches(sample,'square:red:small',['color','shape']));
});

test('an already completed lesson earns exactly one Academy star',()=>{
 const storage = new Map();
 globalThis.localStorage = {getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
 const module=course.modules[0],lesson=module.lessons[0];
 const answers=lesson.practice.map(task=>task.rounds.map(expected));
 assert.equal(saveCompletion(course,module,lesson,answers.slice(1)),false);
 assert.equal(moduleStars(course,module),0);
 assert.ok(saveCompletion(course,module,lesson,answers));
 assert.ok(saveCompletion(course,module,lesson,answers));
 assert.equal(moduleStars(course,module),1);
});

test('each experiment reacts to changes in its inputs in both directions', async()=>{
 const {observe}=await import('../logic45/experiment-model.js');
 const round=world=>({world});
 assert.equal(observe(round('rain'),{weather:'rain'}).wet,true);
 for(const input of [{position:'under'},{shelter:'umbrella'},{shelter:'canopy'}]){
  assert.equal(observe(round('rain'),{weather:'rain',...input}).wet,false);
  assert.equal(observe(round('rain'),{weather:'rain',...input}).roadWet,true);
 }
 assert.equal(observe(round('rain'),{weather:'dry'}).roadWet,false);
 assert.deepEqual(observe(round('plant'),{water:'none'}),{soil:'dry',growth:false,toolWorks:true});
 assert.deepEqual(observe(round('plant'),{water:'extra'}),{soil:'soggy',growth:false,toolWorks:true});
 assert.equal(observe(round('plant'),{water:'enough'}).growth,true);
 assert.equal(observe(round('plant'),{water:'enough',light:'dim'}).growth,false);
 assert.equal(observe(round('plant'),{water:'enough',tool:'brush'}).soil,'dry');
 assert.deepEqual(observe(round('light'),{lamp:'on'}),{left:true,right:true,visibility:true});
 assert.deepEqual(observe(round('light'),{beam:'left'}),{left:true,right:false,visibility:false});
 assert.deepEqual(observe(round('light'),{beam:'right'}),{left:false,right:true,visibility:true});
 assert.deepEqual(observe(round('light'),{}),{left:false,right:false,visibility:false});
 assert.deepEqual(observe(round('motion'),{support:'base',ramp:'flat'}),{stable:true,rolled:false});
 assert.deepEqual(observe(round('motion'),{support:'none',ramp:'slope'}),{stable:false,rolled:true});
 assert.equal(observe(round('bridge'),{span:'short'}).success,false);
 assert.equal(observe(round('bridge'),{span:'arch'}).success,true);
 assert.equal(observe(round('bridge'),{span:'plank'}).success,true);
});

test('an inaccurate prediction can advance after checking the requested conditions', async()=>{
 const {experimentAnswer,experimentExample}=await import('../logic45/experiment-model.js');
 const {lab}=await import('../data/logic45/lab.js');
 const round=lab['logic-45-lesson-6-1'].practice[0].rounds[0];
 const [trial]=experimentExample(round);
 assert.ok(experimentAnswer(round,[{...trial,guess:'no'}]));
 assert.ok(!experimentAnswer(round,[{...trial,guess:null}]));
 assert.ok(!experimentAnswer(round,[{...trial,inputs:{...trial.inputs,weather:'dry'}}]));
});

test('alternative experiments require distinct solutions and accept either order', async()=>{
 const {twoBridges,twiceDry,twoPanels}=await import('../data/logic45/palace.js');
 const bridge=expected(twoBridges);
 const rain=expected(twiceDry);
 assert.ok(answer(twoBridges,[...bridge].reverse()));
 assert.ok(!answer(twoBridges,[bridge[0],bridge[0]]));
 assert.ok(answer(twiceDry,[...rain].reverse()));
 assert.ok(!answer(twiceDry,[rain[0],rain[0]]));
 const builds=expected(twoPanels);
 assert.ok(answer(twoPanels,[...builds].reverse()));
 assert.ok(!answer(twoPanels,[builds[0],builds[0]]));
});

test('creative patterns accept different blocks and reject a broken repetition', async()=>{
 const {patterns}=await import('../data/logic45/patterns.js');
 const weave=patterns['logic-45-lesson-3-5'].practice[0].rounds[0];
 assert.ok(answer(weave,[2,3,2,3]));
 assert.ok(answer(weave,[3,0,3,0]));
 assert.ok(!answer(weave,[2,3,3,2]));
 assert.ok(!answer(weave,[2,2,2,2]));
});
