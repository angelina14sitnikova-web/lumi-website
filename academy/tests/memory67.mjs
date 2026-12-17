import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {findCourse,moduleStars,practiceIsReady,saveCompletion} from '../course-model.js';
import {courseCompleted} from '../activities/celebration.js';
import {checkRound,example} from '../memory67/model.js';
import {recordings} from '../memory67/audio.js';

const course=findCourse('memory-6-7');
test('all existing memory IDs have three scenes and five valid exercises',async()=>{
 let scenes=0, tasks=0;
 assert.equal(course.modules.length,6);
 for(const [i,module] of course.modules.entries()){
  assert.equal(module.id,'memory-67-module-'+(i+1));
  assert.equal(module.lessons.length,6);
  assert.ok((await stat(new URL('../'+module.cover,import.meta.url))).size>10_000);
  for(const [j,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,'memory-67-lesson-'+(i+1)+'-'+(j+1));
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
   assert.ok(practiceIsReady(lesson));
   for(const entry of lesson.scenes){
    assert.ok(entry.text&&entry.kind);
    assert.equal(entry.voiceSrc,null);
    assert.ok((entry.audio??[]).every(id=>id in recordings));
   }
   for(const {rounds,id} of lesson.practice)for(const round of rounds){
    assert.ok(checkRound(round,example(round)),id);
    assert.ok(!checkRound(round,undefined),id);
    assert.equal(round.voiceSrc,null);
    const choices=round.items?.map(item=>item.id)??[];
    assert.equal(new Set(choices).size,choices.length,id);
    if(round.study?.audio)assert.ok(round.study.audio.every(id=>id in recordings),id);
    if(round.mode==='difference'){
     assert.equal(round.before.length,round.after.length,id);
     assert.deepEqual(round.correct,round.before.flatMap((entry,k)=>entry?.id===round.after[k]?.id?[]:[k]),id);
    }
    if(['pick','order','grid'].includes(round.mode)){
     assert.ok(round.correct.every(id=>id===null||choices.includes(id)),id);
    }
    if(round.mode==='route'){
     const delta={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
     let [x,y]=round.map.start;
     for(const turn of round.correct){
      x+=delta[turn][0];y+=delta[turn][1];
      assert.ok(x>=0&&y>=0&&x<round.map.width&&y<round.map.height,id);
     }
    }
   }
   scenes+=lesson.scenes.length;tasks+=lesson.practice.length;
  }
 }
 assert.equal(scenes,108);assert.equal(tasks,180);
});

test('six different scene changes and concealed visual arrangements are validated independently',()=>{
 const garden=course.modules[0].lessons[2].practice[4].rounds[0];
 assert.equal(garden.correct.length,6);
 assert.ok(!checkRound(garden,garden.correct.slice(1)));
 const memory=course.modules[2].lessons[2].practice[0].rounds[0];
 assert.deepEqual(memory.study.layout,example(memory));
 const reversed=[...example(memory)].reverse();
 assert.ok(!checkRound(memory,reversed));
});

test('sound assets exist, preserve repeated stimuli, and have no dependence on speech synthesis',async()=>{
 for(const file of Object.values(recordings))assert.ok((await stat(new URL(file))).size>500);
 const rhythm=course.modules[3].lessons[1].practice[4].rounds[0];
 assert.deepEqual(rhythm.study.audio,['long','short','short','long','short']);
 assert.ok(!checkRound(rhythm,['short','long','short','long','short']));
 const final=course.modules[5].lessons[5].practice[2].rounds[0];
 assert.ok(checkRound(final,['bell','drum','triangle','bell','drum']));
});

test('creative plans and chosen images accept multiple solutions',()=>{
 const plan=course.modules[4].lessons[3].practice[4].rounds[0];
 assert.ok(checkRound(plan,['balloon-flew','balloon-rescued','balloon-returned']));
 assert.ok(checkRound(plan,['balloon-walk','balloon-seen','balloon-rescued','balloon-returned']));
 assert.ok(!checkRound(plan,['balloon-walk','balloon-flew','balloon-returned']));
 const own=course.modules[5].lessons[2].practice[4].rounds[0];
 const chosen=['umbrella','cup','cat','ball','chair'];
 assert.ok(checkRound(own,{chosen,answer:[...chosen].reverse()}));
 assert.ok(!checkRound(own,{chosen,answer:['umbrella','cup','cat','ball','key']}));
});

test('all 36 first completions give one star each, preserving existing data',()=>{
 const key='lumi.academy.completed.v1',old='already-published-course';
 const state=new Map([[key,JSON.stringify([old])]]);
 globalThis.localStorage={getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)};
 try{
  assert.equal(courseCompleted(course),false);
  for(const module of course.modules){
   for(const lesson of module.lessons){
    const answers=lesson.practice.map(task=>task.rounds.map(example));
    assert.ok(!saveCompletion(course,module,lesson,[]));
    assert.ok(saveCompletion(course,module,lesson,answers));
    assert.ok(saveCompletion(course,module,lesson,answers));
   }
   assert.equal(moduleStars(course,module),6);
  }
  assert.ok(courseCompleted(course));
  assert.equal(JSON.parse(state.get(key)).length,37);
  assert.ok(JSON.parse(state.get(key)).includes(old));
 }finally{delete globalThis.localStorage;}
});
