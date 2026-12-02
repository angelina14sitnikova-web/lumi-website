import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {findCourse, lessonUrl, moduleStars, practiceIsReady, saveCompletion, writingCompletionDate} from '../course-model.js';
import {writingBoardReady} from '../writing/model.js';
import {traceWriting45, spatialDrawing45} from '../writing45/check.js';
import {coordinates, guide, line, ring, spiral, square} from '../data/writing45/kit.js';
import {modes45} from '../writing45/studio.js';

const course = findCourse('writing-4-5');
const brush = points => ({tool:'brush',points});
const typeOf = board => board.type;

test('all 36 existing course routes contain three valid scenes and five independently identified exercises', async () => {
  const ids = new Set(), modes = new Set();
  const artwork = [];
  assert.equal(course.modules.length,6);
  for(const [m,module] of course.modules.entries()){
    assert.equal(module.id,`writing-45-module-${m+1}`);
    assert.equal(module.lessons.length,6);
    artwork.push(module.cover,module.writingMedal,module.writingBrushImage,`writing45/media/lumi-world-${m+1}.webp`);
    for(const [n,lesson] of module.lessons.entries()){
      assert.equal(lesson.id,`writing-45-lesson-${m+1}-${n+1}`);
      assert.match(lessonUrl(course,module,lesson),new RegExp(`lesson=${lesson.id}$`));
      assert.equal(lesson.scenes.length,3);
      assert.equal(lesson.practice.length,5);
      assert.ok(lesson.scenes.every(scene=>scene.title&&scene.description&&writingBoardReady(scene.board)));
      assert.ok(practiceIsReady(lesson));
      for(const task of lesson.practice){
        assert.ok(task.id&&task.goal&&task.instruction);
        ids.add(task.id);
        for(const type of task.rounds.map(typeOf))modes.add(type);
      }
    }
  }
  assert.equal(ids.size,180);
  assert.equal(modes.size,21);
  assert.equal(modes45.length,10);
  await Promise.all(artwork.map(async path=>assert.ok((await readFile(new URL('../'+path,import.meta.url))).length>100,path)));
});

test('an example stroke passes every guide while a tap cannot pass any guide', () => {
  let checked=0;
  for(const module of course.modules)for(const lesson of module.lessons)for(const task of lesson.practice)for(const round of task.rounds){
    for(const target of round.targets??[]){
      if(target.region)continue;
      assert.equal(traceWriting45([brush(target.samples)],target).done,true,task.id);
      assert.equal(traceWriting45([brush([target.start,target.start])],target).done,false,task.id);
      checked++;
    }
  }
  assert.equal(checked,187);
});

test('continuous paths tolerate an interrupted and offset stroke, but reject a straight shortcut',()=>{
  const target=guide('continuousPath',coordinates([70,300],[230,300],[230,115],[560,115]));
  const shifted=target.samples.map(p=>({x:p.x+9,y:p.y-9}));
  const mid=Math.floor(shifted.length/2);
  assert.ok(traceWriting45([brush(shifted.slice(0,mid)),brush(shifted.slice(mid+1))],target).done);
  assert.equal(traceWriting45([brush([target.start,target.end])],target).done,false);
});

test('spiral requires sequential coverage, and a square can be drawn in separate strokes',()=>{
  const target=guide('spiral',spiral(320,210,165,1.45,true),{tolerance:26});
  assert.ok(traceWriting45([brush(target.samples)],target).done);
  assert.equal(traceWriting45([brush([target.start,target.end])],target).done,false);
  assert.equal(traceWriting45([brush([...target.samples].reverse())],target).done,false);
  const outline=square(320,207,122);
  const closed=guide('shapeTracing',outline,{closed:true});
  assert.ok(traceWriting45(outline.slice(1).map((p,i)=>brush([p,outline[i]])),closed).done);
  assert.equal(traceWriting45([brush(outline.slice(0,-1))],closed).done,false);
});

test('spatial figures allow variation but require both the region and the broad geometric form',()=>{
  const target={region:{x:395,y:60,w:199,h:300},figure:'circle'};
  assert.ok(spatialDrawing45([brush(ring(488,229,60,74))],target));
  assert.equal(spatialDrawing45([brush(ring(148,229,60))],target),false);
  assert.equal(spatialDrawing45([brush(line(488,112,488,300))],target),false);
});

test('Academy awards one star per lesson and stores an independent graduation date',()=>{
  const saved=new Map();
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)}});
  try{
    for(const module of course.modules){
      assert.equal(moduleStars(course,module),0);
      for(const lesson of module.lessons){
        assert.equal(saveCompletion(course,module,lesson,[]),false);
        const answers=lesson.practice.map(task=>task.rounds.map(board=>board.kind));
        assert.ok(saveCompletion(course,module,lesson,answers));
        assert.ok(saveCompletion(course,module,lesson,answers));
      }
      assert.equal(moduleStars(course,module),6);
    }
    assert.ok(writingCompletionDate(course.id));
    assert.equal(writingCompletionDate('writing-3-4'),null);
  }finally{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  }
});
