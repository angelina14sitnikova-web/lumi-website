import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {findCourse,practiceIsReady,moduleStars,saveCompletion} from '../course-model.js';
import {courseCompleted} from '../activities/celebration.js';
import {trace56,maze56,valid56} from '../writing56/check.js';
import {generate,modes} from '../writing56/generate.js';
import {linesFor} from '../writing56/text.js';
import {samplePath} from '../writing/geometry.js';
import {printable,categories} from '../writing56/print.js';
import {flood} from '../writing56/studio-board.js';
import {boardPoint} from '../writing/canvas.js';
const course=findCourse('writing-5-6'),ids=new Set(),types=new Set();
let sceneCount=0,exerciseCount=0,roundCount=0,voices=0,generated=0;
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const ink=points=>({points,tool:'pencil'});
const walk=(board,depth=0)=>{
 assert(depth<5);assert(!ids.has(board.id),board.id);ids.add(board.id);types.add(board.type);
 assert(valid56(board),board.id);
 if(board.mode==='trace')for(const [i,target] of board.targets.entries()){
  const points=samplePath(target.points,4);
  const mid=Math.floor(points.length/2);
  assert(trace56([ink(points)],target));
  assert(trace56([ink(points.slice(0,mid+1)),ink(points.slice(mid))],target),board.id+' lift '+i);
  assert(trace56([ink(points.map(p=>({x:p.x+7,y:p.y-5})))],target,true),board.id+' deviation '+i);
  assert(!trace56([ink(points.slice(0,1))],target),board.id+' tap');
  assert(!trace56([ink(points.slice(0,Math.floor(points.length*.35)))],target),board.id+' partial');
  assert(!trace56([ink(points.map(p=>({x:p.x+145,y:p.y+113})))],target),board.id+' incorrect');
  if(target.direction)assert(!trace56([ink([...points].reverse())],target),board.id+' direction');
 }
 if(board.mode==='route'){
  assert(maze56([ink(board.solution)],board));
  assert(!maze56([ink([board.start])],board));
  for(const path of board.corridors.slice(1))assert(maze56([ink(path)],board),board.id+' alternate');
  if(board.solution.length>2&&board.type==='mazeDrawing')assert(!maze56([ink([board.start,board.end])],board),board.id+' shortcuts');
 }
 for(const step of board.steps??[])walk(step,depth+1);
};
assert.equal(course.modules.length,7);
assert.equal(courseCompleted(course),false);
for(const [i,module] of course.modules.entries()){
 const m=i+1;assert.equal(module.id,'writing-56-module-'+m);assert.equal(module.lessons.length,6);
 for(const art of [module.cover,module.guideArt,module.writingMedal,module.writingBrushImage,'writing56/media/lumi-'+m+'.webp']){
  assert(existsSync(new URL('../'+art,import.meta.url)),art);
 }
 const {default:audio}=await import('../data/writing56/voice-'+m+'.js');
 for(const [j,lesson] of module.lessons.entries()){
  assert.equal(lesson.id,'writing-56-lesson-'+m+'-'+(j+1));
  assert(practiceIsReady(lesson),lesson.id);
  assert.equal(lesson.scenes.length,3);assert.equal(lesson.practice.length,5);
  assert(existsSync(new URL('../'+lesson.practice[0].audioSrc,import.meta.url)));
  for(const text of linesFor(lesson)){const clip=audio[lesson.id][text];assert(clip?.[1]>clip?.[0],text);voices++;}
  for(const scene of lesson.scenes){sceneCount++;walk(scene.board);}
  const answers=[];
  for(const task of lesson.practice){
   assert(!ids.has(task.id));ids.add(task.id);exerciseCount++;
   for(const round of task.rounds){roundCount++;walk(round);}
   answers.push(task.rounds.map(round=>round.id));
  }
  assert(saveCompletion(course,module,lesson,answers));assert(saveCompletion(course,module,lesson,answers));
  assert.equal(moduleStars(course,module),j+1);
 }
}
assert(courseCompleted(course));assert.equal(exerciseCount,210);assert.equal(sceneCount,126);assert.equal(types.size,30);
for(const kind of [...modes.map(([type])=>type),'strokes','dots','corridor','copy','free'])
 for(let level=1;level<=3;level++)for(let seed=0;seed<400;seed++){
  const board=generate(kind,level,seed);
  if(seed===0)assert.deepEqual(board,generate(kind,level,seed));
  assert(valid56(board));generated++;
 }
assert.equal(categories.length,12);assert.equal(printable.length,70);
const pixels=new Uint8ClampedArray(5*5*4);
for(let y=0;y<5;y++)pixels[(y*5+2)*4+3]=255;
assert.deepEqual(flood(5,5,pixels,0,2),[[0,0,2],[0,1,2],[0,2,2],[0,3,2],[0,4,2]]);
for(const dpr of [1,2,3]){
 const rect={left:34,top:82,width:640/dpr,height:430/dpr};
 const at=boardPoint(rect,rect.left+rect.width/2,rect.top+rect.height/2);assert(Math.abs(at.x-320)<1e-8&&Math.abs(at.y-215)<1e-8);
}
console.log({modules:7,lessons:42,sceneCount,exerciseCount,roundCount,voices,types:types.size,generated,printable:printable.length});
