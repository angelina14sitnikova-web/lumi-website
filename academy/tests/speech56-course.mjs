import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {findCourse,practiceIsReady,moduleStars,saveCompletion} from '../course-model.js';
import {courseCompleted} from '../activities/celebration.js';
import {accepted,descriptionValid,example} from '../speech/model.js';
import {render} from '../speech/art.js';
import {modes} from '../speech56/workshop.js';

const course=findCourse('speech-5-6');
const file=path=>new URL('../'+path,import.meta.url);
const confirm='continue';
function verifiesArt(art){
 if(!art)return;
 if(art.props){for(const prop of art.props)verifiesArt(Array.isArray(prop)?prop[0]:prop);return;}
 assert.ok(render(art).length>20,String(art));
 if(art!=='question')assert.notEqual(render(art),render('question'),art);
}

test('all Golden Book lessons contain distinct objectives, scenes, exercises and real visuals',()=>{
 let scenes=0,activities=0,rounds=0;
 const ids=new Set(),types=new Set();
 assert.equal(course.modules.length,10);
 for(const [m,module] of course.modules.entries()){
  assert.equal(module.id,`speech-56-module-${m+1}`);
  assert.equal(module.lessons.length,6);
  for(const [l,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,`speech-56-lesson-${m+1}-${l+1}`);
   assert.ok(practiceIsReady(lesson));assert.ok(lesson.goal);
   assert.equal(lesson.scenes.length,3);assert.equal(lesson.practice.length,5);
   for(const scene of lesson.scenes){assert.ok(descriptionValid(scene));scenes++;for(const frame of scene.frames)verifiesArt(frame.art);}
   for(const exercise of lesson.practice){activities++;assert.ok(!ids.has(exercise.id));ids.add(exercise.id);
    for(const round of exercise.rounds){rounds++;types.add(round.type);
     assert.equal(accepted(round,example(round)),true,round.id);assert.equal(accepted(round,null),false);
     verifiesArt(round.context);verifiesArt(round.map);
     for(const card of round.cards)verifiesArt(card.art);
     for(const slot of round.slots??[])verifiesArt(slot.art);
     for(const group of round.groups??[])for(const choice of group.options)verifiesArt(choice.art);
    }
   }
  }
 }
 assert.equal(scenes,180);assert.equal(activities,300);assert.ok(rounds>300);assert.equal(types.size,24);assert.equal(modes.length,10);
});

test('audio indices resolve authored prompts and samples to real media',async()=>{
 let cues=0;
 for(const [m,module] of course.modules.entries()){
  const index=JSON.parse(await readFile(file(`speech56/media/voice-${m+1}.json`),'utf8'));
  const expected=new Set();
  for(const lesson of module.lessons){
   for(const scene of lesson.scenes){expected.add(scene.instructionText);for(const frame of scene.frames)expected.add(frame.voice??frame.says);}
   for(const exercise of lesson.practice)for(const round of exercise.rounds){
    expected.add(round.speechModel);expected.add(round.instructionText);
    for(const sample of round.samples??[])expected.add(typeof sample==='string'?sample:sample.text);
   }
  }
  for(const text of expected){assert.ok(index[text],text);}
  for(const [name,offset,duration] of Object.values(index)){
   assert.ok(name.endsWith('.mp3')&&offset>=0&&duration>0);cues++;
  }
  for(const asset of [...new Set(Object.values(index).map(entry=>entry[0]))])assert.ok((await stat(file(`speech56/media/${asset}`))).size>1000);
  for(const asset of [module.cover,module.speechMedal,module.speechLantern])assert.ok((await stat(file(asset))).size>100);
 }
 assert.ok(cues>=1000);
});

test('grammar allows several complete sentence orders and rejects an incorrect form',()=>{
 const r=course.modules[3].lessons[0].practice[4].rounds[0];
 assert.ok(accepted(r,['who','does','where']));assert.ok(accepted(r,['where','does','who']));
 assert.ok(!accepted(r,['who','incorrect','where']));assert.ok(!accepted(r,['who','does','who']));
 const slots=course.modules[3].lessons[2].practice[3].rounds;
 assert.ok(accepted(slots[0],[null,null,null,'ball',null]));assert.ok(!accepted(slots[0],[null,null,null,null,'ball']));
 assert.ok(accepted(slots[1],[null,null,null,null,'ball']));
});

test('objective listening and confirmation of oral participation use different answers',()=>{
 const lesson=course.modules[4].lessons[1];const listening=lesson.practice[0].rounds[0];
 assert.ok(!accepted(listening,confirm));assert.ok(listening.hideHint);
 const oral=course.modules[4].lessons[0].practice[1].rounds[0];
 assert.ok(accepted(oral,confirm));assert.ok(!accepted(oral,'Синий шар.'));
 const branches=course.modules[5].lessons[0].practice[4].rounds[0];
 const [a,b]=branches.nodes.start.choices;assert.notEqual(branches.nodes[a.next].text,branches.nodes[b.next].text);
});

test('60 unique stars open the Golden Book only after the final lesson',()=>{
 const data=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
 try{
  let count=0;
  for(const module of course.modules){
   for(const lesson of module.lessons){
    assert.ok(!courseCompleted(course));const answers=lesson.practice.map(ex=>ex.rounds.map(example));
    assert.ok(saveCompletion(course,module,lesson,answers));assert.ok(saveCompletion(course,module,lesson,answers));count++;
   }
   assert.equal(moduleStars(course,module),6);
  }
  assert.equal(count,60);assert.ok(courseCompleted(course));
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage;}
});
