import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {findCourse,practiceIsReady,moduleStars,saveCompletion} from '../course-model.js';
import {courseCompleted} from '../activities/celebration.js';
import {checkRound,exampleRound,mirrorCells,rotateCells} from '../logic67/model.js';
import {resultOf} from '../logic67/experiments.js';

const course=findCourse('logic-6-7');

test('seven existing island IDs have 42 lessons, 126 scenes and 210 valid exercises',async()=>{
  let scenes=0, exercises=0;
  assert.equal(course.modules.length,7);
  for(const [i,module] of course.modules.entries()){
    assert.equal(module.id,'logic-67-module-'+(i+1));
    assert.equal(module.lessons.length,6);
    assert.ok((await stat(new URL('../'+module.cover,import.meta.url))).size>5000);
    for(const [j,lesson] of module.lessons.entries()){
      assert.equal(lesson.id,'logic-67-lesson-'+(i+1)+'-'+(j+1));
      assert.ok(practiceIsReady(lesson),lesson.id);
      assert.equal(lesson.scenes.length,3,lesson.id);
      assert.equal(lesson.practice.length,5,lesson.id);
      for(const scene of lesson.scenes){
        assert.ok(scene.text&&scene.kind);
        assert.equal(scene.voiceSrc,null);
      }
      for(const exercise of lesson.practice)for(const round of exercise.rounds){
        assert.ok(checkRound(round,exampleRound(round)),exercise.id);
        assert.equal(checkRound(round,[]),false,exercise.id);
        if(round.unique)assert.equal(round.correct.length,1,exercise.id);
        if(round.mode==='assemble')assert.ok(round.example.every(([x,y])=>Number.isInteger(x*2)&&Number.isInteger(y*2)),exercise.id);
        if(round.mode==='observe')assert.equal(resultOf(round.apparatus,round.parameter),round.correct[0],exercise.id);
      }
      scenes+=lesson.scenes.length;
      exercises+=lesson.practice.length;
    }
  }
  assert.equal(scenes,126);assert.equal(exercises,210);
});

test('route validation accepts different legal routes and rejects collisions and missed crystals',()=>{
  const round=course.modules[2].lessons[4].practice[1].rounds[0];
  const commands=list=>list.map(move=>({move,count:1}));
  assert.ok(checkRound(round,commands(['up','up','right','right'])));
  assert.ok(checkRound(round,commands(['right','up','right','up'])));
  assert.ok(!checkRound(round,commands(['left','up','right','up'])));
  const edit=course.modules[2].lessons[3].practice[2].rounds[0];
  assert.ok(checkRound(edit,commands(['up','right'])));
  assert.ok(!checkRound(edit,commands(['right','up'])));
  const collect=course.modules[6].lessons[5].practice[2].rounds[0];
  assert.ok(!checkRound(collect,commands(['up','up','up','up','right','right','right','right'])));
});

test('invention accepts different complete blocks and rejects broken repeats',()=>{
  const round=course.modules[1].lessons[5].practice[0].rounds[0];
  assert.ok(checkRound(round,[0,1,0,1,0,1]));
  assert.ok(checkRound(round,[2,0,2,0,2,0]));
  assert.ok(!checkRound(round,[2,0,2,0,1,0]));
  const rows=course.modules[1].lessons[5].practice[3].rounds[0];
  assert.ok(checkRound(rows,[1,3,5,7]));
  assert.ok(checkRound(rows,[2,3,4,5]));
  assert.ok(!checkRound(rows,[1,2,4,5]));
});

test('mirroring a chiral shape differs from all rotations and solid pieces may not overlap',()=>{
  const shape=[[0,0],[0,1],[0,2],[1,2]];
  const mirror=mirrorCells(shape);
  assert.ok([0,1,2,3].every(turn=>JSON.stringify(rotateCells(shape,turn))!==JSON.stringify(mirror)));
  const round=course.modules[4].lessons[2].practice[0].rounds[0];
  assert.ok(!checkRound(round,[[1,0,0],[1,0,0]]));
  assert.ok(checkRound(round,exampleRound(round)));
});

test('stars persist once per valid lesson and finish unlocks at all 42',()=>{
  const old='legacy-completion';
  const key='lumi.academy.completed.v1';
  const storage=new Map([[key,JSON.stringify([old])]]);
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  try {
    assert.equal(courseCompleted(course),false);
    for(const module of course.modules) {
      for(const lesson of module.lessons) {
        const answers=lesson.practice.map(task=>task.rounds.map(exampleRound));
        assert.ok(!saveCompletion(course,module,lesson,[]));
        assert.ok(saveCompletion(course,module,lesson,answers));
        assert.ok(saveCompletion(course,module,lesson,answers));
      }
      assert.equal(moduleStars(course,module),6);
    }
    assert.ok(courseCompleted(course));
    const saved=JSON.parse(storage.get(key));
    assert.equal(saved.length,43);
    assert.ok(saved.includes(old));
    assert.ok(![...storage.keys()].some(k=>k!==key));
  } finally {delete globalThis.localStorage;}
});
