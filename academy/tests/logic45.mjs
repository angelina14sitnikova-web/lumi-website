import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { findCourse, practiceIsReady, checkAnswer, moduleStars, saveCompletion } from '../course-model.js';
import { validRound, expected, answer, matches } from '../logic/model.js';

const course = findCourse('logic-4-5');

test('the catalogue retains all stable routes and playable modules have checked scenes and games',async()=>{
 assert.equal(course.modules.length,7);
 for(const [index,module] of course.modules.entries()){
  assert.equal(module.id,'logic-45-module-'+(index+1));
  assert.equal(module.lessons.length,6);
  if(module.cover)await Promise.all([module.cover,module.logicMedal,module.logicKeyArt].map(path=>access(new URL('../'+path,import.meta.url))));
  for(const [lessonIndex,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,'logic-45-lesson-'+(index+1)+'-'+(lessonIndex+1));
   if(!lesson.format)continue;
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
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
