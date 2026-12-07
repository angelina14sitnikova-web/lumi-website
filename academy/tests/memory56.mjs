import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {findCourse,practiceIsReady,saveCompletion,moduleStars} from '../course-model.js';
import {answerFor,check,correct,valid,difference} from '../memory56/model.js';
import {generated} from '../memory56/generate.js';
import {spokenLines} from '../memory56/text.js';
import {courseCompleted} from '../activities/celebration.js';
import {makeClock} from '../memory56/clock.js';

const course=findCourse('memory-5-6'), ids=new Set(), types=new Set();
let scenes=0,exercises=0,rounds=0,narrations=0;
const storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
assert.equal(course.modules.length,7);
assert.equal(courseCompleted(course),false);
const manifest=JSON.parse(readFileSync(new URL('../memory45/media/sounds.json',import.meta.url)));
const additionalSounds=['sticks','xylophone','tambourine'];
const exists=path=>existsSync(new URL(path,import.meta.url));
for(const sound of additionalSounds)assert(exists('../memory56/media/'+sound+'.mp3'));
for(const [i,module] of course.modules.entries()){
 const m=i+1;
 assert.equal(module.id,'memory-56-module-'+m);
 assert.equal(module.lessons.length,6);
 for(const art of [module.cover,module.guideArt,module.memoryMedal,module.crystalArt,'memory56/media/lumi-'+m+'.webp'])assert(exists('../'+art),art);
 const {default:voices}=await import('../data/memory56/voice-'+m+'.js');
 assert.equal(moduleStars(course,module),0);
 for(const [j,lesson] of module.lessons.entries()){
  assert.equal(lesson.id,'memory-56-lesson-'+m+'-'+(j+1));
  assert.equal(lesson.scenes.length,3,lesson.id);
  assert.equal(lesson.practice.length,5,lesson.id);
  assert(practiceIsReady(lesson),lesson.id);
  const take=voices[lesson.id];
  assert(exists('../'+lesson.practice[0].audioSrc));
  for(const line of new Set(spokenLines(lesson))){
   assert(take[line]?.[1]>take[line]?.[0],lesson.id+' · '+line);
   narrations++;
  }
  for(const scene of lesson.scenes){
   scenes++;assert(valid(scene.example),scene.id);
   assert(!ids.has(scene.id));ids.add(scene.id);
  }
  const attempt=[];
  for(const task of lesson.practice){
   exercises++;assert(!ids.has(task.id));ids.add(task.id);
   const answer=[];
   for(const round of task.rounds){
    rounds++;types.add(round.type);assert(valid(round),round.id);
    for(const field of ['id','type','goal','instructionText','narrationText','audioSrc','visualAssets','targetObjects','distractors','presentationOrder',
     'presentationMode','exposureMode','delayDuration','acceptedAnswers','validationRule','difficulty','hint','responseMode','requiresAdult'])assert(Object.hasOwn(round,field),round.id+' '+field);
    const expected=answerFor(round);
    assert.deepEqual(round.acceptedAnswers,expected);
    assert(!correct(round,[...expected,'incorrect']));
    assert(correct(round,expected));
    if(round.mode==='compare')assert.equal(difference(round.before,round.after).length,round.count);
    for(const clip of round.clips??[])assert(manifest[clip]||additionalSounds.includes(clip)||take[clip],round.id+' '+clip);
    answer.push(expected);
   }
   assert(check(task,answer));attempt.push(answer);
  }
  assert(saveCompletion(course,module,lesson,attempt));
  assert.equal(moduleStars(course,module),j+1);
  assert(saveCompletion(course,module,lesson,attempt));
  assert.equal(moduleStars(course,module),j+1);
 }
}
assert(courseCompleted(course));
assert.equal(scenes,126);
assert.equal(exercises,210);
assert.equal(types.size,30);
let generatedCount=0;
for(const kind of ['search','room','change','route'])for(const level of [1,2,3])for(let seed=0;seed<1000;seed++){
 const round=generated(kind,level,seed);
 assert(correct(round,answerFor(round)));
 if(seed<3)assert.deepEqual(round,generated(kind,level,seed));
 generatedCount++;
}
let hidden=false,frame,displayed=0;
const clock=makeClock({hidden:()=>hidden,request:callback=>{frame=callback;return 1;},cancel:()=>{frame=null;}});
const completed=clock.play(200,progress=>displayed=progress);
frame(0);frame(50);assert.equal(displayed,.25);
hidden=true;frame(5000);frame(10000);assert.equal(displayed,.25);
hidden=false;frame(10050);assert.equal(displayed,.25);
frame(10100);clock.pause();frame(15000);assert.equal(displayed,.5);
clock.resume();frame(15050);frame(15100);frame(15150);assert(await completed);
console.log({modules:course.modules.length,scenes,exercises,rounds,narrations,types:types.size,generatedCount,stars:42});
