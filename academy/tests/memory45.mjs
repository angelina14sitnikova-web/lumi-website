import {test} from 'node:test';
import assert from 'node:assert/strict';
import { access,readFile } from 'node:fs/promises';
import {findCourse,practiceIsReady,moduleStars,saveCompletion} from '../course-model.js';
import {checkRound,expected,sameGroup,rhythmMatches,validRound} from '../memory45/model.js';

test('memory course keeps stable routes and validates all authored examples and rounds',()=>{
 const course=findCourse('memory-4-5');
 const ids=new Set();
 let scenes=0,games=0;
 assert.equal(course.modules.length,6);
 for(const [i,module] of course.modules.entries()){
  assert.equal(module.id,'memory-45-module-'+(i+1));
  assert.equal(module.lessons.length,6);
  for(const [j,lesson] of module.lessons.entries()){
   assert.equal(lesson.id,'memory-45-lesson-'+(i+1)+'-'+(j+1));
   assert.equal(lesson.format,'memory45');
   assert.ok(practiceIsReady(lesson),lesson.id);
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
   scenes+=lesson.scenes.length;games+=lesson.practice.length;
   for(const scene of lesson.scenes)assert.ok(validRound(scene.example),scene.text);
   for(const task of lesson.practice)for(const r of task.rounds){
    assert.ok(r.id&&r.hint&&!ids.has(r.id));
    ids.add(r.id);
    assert.ok(checkRound(r,expected(r)),r.id);
   }
  }
 }
 assert.equal(scenes,108);assert.equal(games,180);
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

test('all targets and spoken prompts resolve to a local audio source with attribution',async()=>{
 const indexUrl=new URL('../memory45/media/sounds.json',import.meta.url);
 const manifest=JSON.parse(await readFile(indexUrl,'utf8'));
 const used=new Set();
 for(const lesson of findCourse('memory-4-5').modules.flatMap(module=>module.lessons)){
  for(const round of [...lesson.scenes.map(scene=>scene.example),...lesson.practice.flatMap(task=>task.rounds)]){
   for(const id of round.reference??[])used.add(id);
   if(!round.clips)continue;
   for(const id of round.clips)used.add(id);
   if(!round.support)used.add('cue:'+round.prompt);
  }
 }
 for(const id of used){
  const record=manifest[id];
  assert.ok(record,id);
  assert.equal(record.id,id);
  assert.ok(record.name&&record.source&&record.rights&&record.image,id);
  assert.ok(record.duration>0&&record.offset>=0,id);
  await access(new URL(record.file,indexUrl));
 }
});

test('a memory lesson grants one star even when replayed',()=>{
 const values=new Map();
 globalThis.localStorage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 const course=findCourse('memory-4-5'),module=course.modules[1],lesson=module.lessons[0];
 const answers=lesson.practice.map(task=>task.rounds.map(expected));
 assert.equal(saveCompletion(course,module,lesson,answers.slice(1)),false);
 assert.equal(moduleStars(course,module),0);
 assert.ok(saveCompletion(course,module,lesson,answers));
 assert.ok(saveCompletion(course,module,lesson,answers));
 assert.equal(moduleStars(course,module),1);
});
