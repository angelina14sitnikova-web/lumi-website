import test from 'node:test';
import assert from 'node:assert/strict';
import {findCourse,isComplete,lessonUrl,moduleStars,practiceIsReady,saveCompletion} from '../course-model.js';
import {courseCompleted} from '../activities/celebration.js';
import {hatchSample,check,ruleBoard} from '../writing67/model.js';
import {box,directions,poly} from '../writing67/paths.js';

const course=findCourse('writing-6-7');
const strokes=paths=>paths.map(points=>({points,tool:'pencil',color:'#617ab2',width:7}));
const creativity=spec=>{
  if(spec.axis)return spec.areas?.flatMap(area=>[poly([area[0].x+20,150],[area[0].x+83,159]),
    poly([area[0].x+20,237],[area[0].x+83,242])]);
  return [poly([110,145],[247,190]),poly([218,210],[412,304]),poly([319,193],[501,143])];
};
function example(spec){
  switch(spec.type){
    case 'trace':return {strokes:strokes(spec.paths)};
    case 'hatch':return {angle:spec.regions[0].angle,strokes:strokes(spec.regions.flatMap(hatchSample))};
    case 'hand':return {tried:true};
    case 'order':return {order:spec.items,tried:true};
    case 'tap':return {order:spec.points.map((_,i)=>i)};
    case 'grid':return {matrix:spec.free?[Array(spec.cols).fill('B'),...Array.from({length:spec.rows-1},()=>Array(spec.cols).fill(''))]:spec.matrix};
    case 'mosaic':return {slots:spec.pieces.map((_,i)=>i)};
    case 'steps':return {parts:spec.parts.map(example)};
    case 'free':return {strokes:strokes(creativity(spec))};
    case 'rule':{
      const rule=spec.choices.slice(0,spec.size);
      return {...example(ruleBoard(spec,rule)),rule};
    }
  }
}

for(const [i,module] of course.modules.entries())test('Writing 6–7 module '+(i+1)+' contains six complete lessons and thirty solvable exercises',()=>{
  assert.equal(module.id,'writing-67-module-'+(i+1));
  assert.equal(module.lessons.length,6);
  for(const [j,lesson] of module.lessons.entries()){
    assert.equal(lesson.id,'writing-67-lesson-'+(i+1)+'-'+(j+1));
    assert.match(lessonUrl(course,module,lesson),new RegExp('lesson='+lesson.id));
    assert.ok(practiceIsReady(lesson),lesson.id);
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    for(const [k,scene] of lesson.scenes.entries()){
      assert.equal(scene.audioId,lesson.id+'-scene-'+(k+1));
      assert.ok(scene.text&&scene.action?.type);
    }
    for(const task of lesson.practice){
      assert.ok(check(task,example(task)),task.id+' · '+task.prompt);
      assert.ok(!check(task,{}),task.id);
    }
  }
});

test('dictations stay in bounds and both long stepped outlines close',()=>{
  const long=[];
  for(const module of course.modules)for(const lesson of module.lessons)for(const task of lesson.practice){
    if(task.type!=='trace'||!task.moves)continue;
    let [x,y]=task.start;
    const vertices=[task.start];
    for(const [key,n] of task.moves)for(let i=0;i<n;i++){
      const delta=directions[key];
      x+=delta.x;y+=delta.y;
      assert.ok(x>=0&&x<=task.grid.cols&&y>=0&&y<=task.grid.rows,task.id);
      vertices.push([x,y]);
    }
    assert.deepEqual(vertices,task.vertices);
    if(task.moves.length>=6)long.push(task);
  }
  assert.equal(long.length,2);
  for(const spec of long)assert.deepEqual(spec.vertices.at(-1),spec.start);
});

test('routes measure real movement and direction, with tolerance and pen lifts',()=>{
  const route=course.modules[1].lessons[5].practice[2];
  const path=route.paths[0];
  const offset=path.map(({x,y})=>({x:x+6,y:y-6}));
  assert.ok(check(route,{strokes:strokes([offset.slice(0,20),offset.slice(19)])}));
  assert.equal(check(route,{strokes:strokes([[path[0],path.at(-1)]])}),false);
  assert.equal(check(route,{strokes:strokes([path.slice().reverse()])}),false);
  const blind=course.modules[2].lessons[4].practice[0];
  const vertices=blind.paths[0];
  assert.equal(check(blind,{strokes:strokes([[vertices[0],vertices.at(-1)]])}),false);
  assert.equal(check(blind,{strokes:strokes([vertices,box(55,55,120,100)])}),false);
});

test('pixel art matrices reject both extra cells and wrong colours',()=>{
  const pixel=course.modules[2].lessons[5].practice[4];
  assert.deepEqual([pixel.rows,pixel.cols],[8,8]);
  const extra=structuredClone(pixel.matrix);extra[0][0]='R';
  const wrong=structuredClone(pixel.matrix);wrong[0][3]='B';
  assert.equal(check(pixel,{matrix:extra}),false);
  assert.equal(check(pixel,{matrix:wrong}),false);
});

test('hatching checks direction, distribution and boundaries',()=>{
  const spec=course.modules[4].lessons[3].practice[0];
  const wrong={...spec,regions:spec.regions.map(region=>({...region,angle:region.angle+90}))};
  assert.equal(check(spec,example(wrong)),false);
  const one=example(spec).strokes[0];
  assert.equal(check(spec,{strokes:Array(14).fill(one)}),false);
  assert.equal(check(spec,{strokes:strokes([poly([28,40],[30,415]),poly([45,40],[47,415])])}),false);
});

test('creative exercises accept another rule and genuine different drawings',()=>{
  const rule=course.modules[3].lessons[2].practice[4];
  const other=['wave','oval','hook'];
  assert.ok(check(rule,{...example(ruleBoard(rule,other)),rule:other}));
  assert.equal(check(rule,{...example(ruleBoard(rule,other)),rule:['wave','wave','hook']}),false);
  const free=course.modules[6].lessons[5].practice[4].parts[3];
  assert.ok(check(free,{strokes:strokes([poly([225,310],[330,180]),poly([300,182],[472,207]),poly([412,242],[512,313])])}));
});

test('storage awards one star per lesson and never stores drawings',()=>{
  const storage=new Map();
  globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
  try{
    assert.equal(courseCompleted(course),false);
    for(const module of course.modules){
      for(const lesson of module.lessons){
        const answers=lesson.practice.map(example);
        assert.equal(saveCompletion(course,module,lesson,[]),false);
        assert.ok(saveCompletion(course,module,lesson,answers),lesson.id);
        assert.ok(saveCompletion(course,module,lesson,answers),lesson.id);
        assert.ok(isComplete(course,module,lesson));
      }
      assert.equal(moduleStars(course,module),6);
    }
    const saved=JSON.parse(storage.get('lumi.academy.completed.v1'));
    assert.equal(saved.length,42);
    assert.ok(saved.every(key=>JSON.parse(key).length===3));
    assert.ok(courseCompleted(course));
  }finally{delete globalThis.localStorage;}
});
