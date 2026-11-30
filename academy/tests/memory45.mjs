import {test} from 'node:test';
import assert from 'node:assert/strict';
import {findCourse,practiceIsReady} from '../course-model.js';
import {checkRound,expected,sameGroup,rhythmMatches,validRound} from '../memory45/model.js';

test('memory course keeps stable routes and validates all authored examples and rounds',()=>{
 const course=findCourse('memory-4-5');
 assert.equal(course.modules.length,6);
 for(const [i,module] of course.modules.entries()){
  assert.equal(module.id,'memory-45-module-'+(i+1));
  assert.equal(module.lessons.length,6);
  for(const [j,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,'memory-45-lesson-'+(i+1)+'-'+(j+1));
   if(!lesson.format)continue;
   assert.ok(practiceIsReady(lesson),lesson.id);
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
   for(const scene of lesson.scenes)assert.ok(validRound(scene.example),scene.text);
   for(const task of lesson.practice)for(const r of task.rounds){
    assert.ok(r.id&&r.hint);
    assert.ok(checkRound(r,expected(r)),r.id);
   }
  }
 }
});
test('group matching keeps multiplicity while ignoring order',()=>{
 assert.ok(sameGroup(['a','b','a'],['a','a','b']));
 assert.ok(!sameGroup(['a','b','b'],['a','a','b']));
});
test('rhythm matching compares relative intervals and accepts a broad tempo range',()=>{
 assert.ok(rhythmMatches([300,700],[0,400,1200]));
 assert.ok(rhythmMatches([300,700],[100,150,250]));
 assert.ok(!rhythmMatches([300,700],[0,700,1000]));
 assert.ok(!rhythmMatches([300,700],[0,300,300]));
 assert.ok(rhythmMatches([400,400],[0,300,750]));
});
