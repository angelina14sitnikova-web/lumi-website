import assert from 'node:assert/strict';
import {findCourse,practiceIsReady,saveCompletion,moduleStars} from '../course-model.js';
import {base,solutions,stageAnswer} from '../logic56/model.js';
import {generateRiddle,randomMaze,spatialAnswers} from '../logic56/riddles-model.js';
import {pathToGoal,runProgram,robotAnswer} from '../logic56/robot-model.js';

const course=findCourse('logic-5-6');
const stored=new Map();
globalThis.localStorage={getItem:key=>stored.get(key)??null,setItem:(key,value)=>stored.set(key,value)};
assert.equal(course.modules.length,7);
assert.equal(course.modules.flatMap(module=>module.lessons).length,42);
const ids=new Set();
function solve(r,previous){
  const valid=solutions(r);
  switch(r.mode){
    case 'choose':case 'compare':return r.all?valid:valid[0];
    case 'split':case 'rotation':case 'jigsaw':case 'investigate':case 'cause':case 'solution':return valid[0];
    case 'geometry':return r.free?{layout:valid[0],saved:true}:valid[0];
    case 'features':case 'group':case 'patternBlock':return valid;
    case 'pattern':return r.correction?r.visible.map((id,i)=>r.positions.includes(i)?r.block[i%r.block.length]:id):valid;
    case 'patternBuild': {
      const available=r.twoTraits?[0,3,4,5]:[0,1,2,3];
      const block=[...r.signatures[0]].map(digit=>available[Number(digit)]);
      return {block,row:[...block,...block],saved:true};
    }
    case 'rule':return valid[0];
    case 'pairs':case 'order':case 'spatial':case 'sequence':case 'robot':case 'mapRoute':case 'robotPrediction':return valid[0];
    case 'commandMatch':return valid;
    case 'slots': {
      function assign(index,used) {
        if(index===valid.length)return [...used];
        for(const candidate of valid[index]) if(!used.includes(candidate)){
          const result=assign(index+1,[...used,candidate]);if(result)return result;
        }
      }
      return assign(0,[]);
    }
    case 'builder':return {...(r.target??base),confirmed:true};
    case 'openGroup': {
      const key=r.rules.find(key=>!r.distinct||key!==previous?.key);
      const values=r.objects.map(o=>o[key]), unique=[...new Set(values)];
      return {key,groups:values.map(value=>unique.indexOf(value)),confirmed:true};
    }
    case 'ownRule': {
      const key=r.options[0], objects=r.objects;
      for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++)if(objects[i][key]===objects[j][key])
        return {key,pair:[i,j],confirmed:true};
    }
  }
}
let lessons=0,scenes=0,tasks=0,rounds=0;
for(const module of course.modules){
  for(const entry of module.lessons){
    if(!practiceIsReady(entry))continue;
    lessons++;
    assert.equal(entry.scenes.length,3,entry.id);
    assert.equal(entry.practice.length,5,entry.id);
    scenes+=entry.scenes.length;
    tasks+=entry.practice.length;
    for(const scene of entry.scenes){
      assert(!ids.has(scene.id));
      ids.add(scene.id);
      assert(stageAnswer(scene.example,solve(scene.example)),scene.id);
    }
    const responses=entry.practice.map(task=>{
      assert(!ids.has(task.id));ids.add(task.id);
      let previous;
      return task.rounds.map(round=>{
        rounds++;
        const answer=solve(round,previous);
        previous=answer;
        assert(stageAnswer(round,answer),task.id+' '+round.instruction);
        assert(!stageAnswer(round,false),task.id);
        if(round.mode==='builder'&&round.target){
          for(const key of round.keys)assert(!stageAnswer(round,{...answer,[key]:'invalid'}));
        }
        if(round.mode==='choose'&&round.all)assert(!stageAnswer(round,answer.concat(answer[0])));
        return answer;
      });
    });
    const stars=moduleStars(course,module);
    assert(!saveCompletion(course,module,entry,[]));
    assert(saveCompletion(course,module,entry,responses));
    assert(saveCompletion(course,module,entry,responses));
    assert.equal(moduleStars(course,module),stars+1);
  }
}
assert.equal(lessons,42);
assert.equal(scenes,126);
assert.equal(tasks,210);
const gate={width:4,height:3,start:8,goal:3,walls:[5,9],keys:{4:'gold'},doors:{2:'gold'},needKeys:['gold']};
assert(robotAnswer({map:gate},pathToGoal(gate)));
assert.equal(runProgram(gate,['right']).failure,'На пути препятствие.');
assert.equal(pathToGoal({...gate,keys:{}}),null);
const optional={width:3,height:3,start:6,goal:2};
assert(robotAnswer({map:optional},['right','right','up','up']));
assert(robotAnswer({map:optional},['up','up','right','right']));
for(let seed=0;seed<2000;seed++)for(let level=1;level<=3;level++){
  const riddle=generateRiddle(seed,level);
  assert.equal(solutions(riddle).length,1);
  assert.deepEqual(riddle,generateRiddle(seed,level));
  const route=randomMaze(seed,level);
  assert(robotAnswer(route,route.example));
  assert.deepEqual(route,randomMaze(seed,level));
}
assert.deepEqual(spatialAnswers({objects:[{id:'a'},{id:'b'}],cells:[[0,0],[1,0]],
  relations:[['a','left','b'],['b','left','a']]}),[]);
console.log({lessons,scenes,tasks,rounds,generatedRiddles:6000,generatedRoutes:6000});
