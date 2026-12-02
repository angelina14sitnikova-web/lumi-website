import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {findCourse,practiceIsReady,checkAnswer} from '../../course-model.js';
import {createListeningRound,roundAnswer} from '../../literacy/listening-round.js';

const course=findCourse('literacy-5-6');
const records={lessons:0,scenes:0,exercises:0,rounds:0,clips:0};
for(const [moduleIndex,module] of course.modules.entries()){
  const number=moduleIndex+1;
  assert.equal(module.lessons.length,6);
  const media=new URL('../media/',import.meta.url);
  const clips=JSON.parse(readFileSync(new URL('module-'+number+'.json',media),'utf8'));
  records.clips+=Object.keys(clips).length;
  for(const sample of Object.values(clips)){
    assert(existsSync(new URL(sample.file,media)),sample.file);
    assert(sample.offset==null||sample.offset>=0 && sample.duration>0);
  }
  const sample=id=>assert(Object.hasOwn(clips,id),number+' / '+id);
  for(const [lessonIndex,lesson] of module.lessons.entries()){
    assert.equal(lesson.id,'literacy-56-lesson-'+number+'-'+(lessonIndex+1));
    assert(practiceIsReady(lesson),lesson.id);
    assert.equal(lesson.scenes.length,3);
    assert.equal(lesson.practice.length,5);
    records.lessons++;
    for(const scene of lesson.scenes){
      sample(scene.narration);
      scene.sounds.forEach(sample);
      records.scenes++;
    }
    for(const [taskIndex,task] of lesson.practice.entries()){
      assert.equal(task.id,lesson.id+'-exercise-'+(taskIndex+1));
      assert(task.type&&task.instructionText&&task.educationalGoal&&task.hint&&task.audioSrc);
      sample(task.audioSrc);
      assert(checkAnswer(task,task.rounds.map(round=>round.answer)),task.id);
      assert(!checkAnswer(task,[]));
      records.exercises++;
      for(const round of task.rounds){
        if(round.instruction)sample('voice:'+round.instruction);
        for(const id of [...round.sounds,...round.helpAudio??[],...Object.values(round.choices??{}).flat()])sample(id);
        const state=createListeningRound(round.kind,round,()=>0.5);
        assert.equal(state.select(round.options[0]).status,'wait');
        assert(roundAnswer(round.kind,round,round.answer));
        assert(!roundAnswer(round.kind,round,Array.isArray(round.answer)?[]:'wrong'));
        for(const alternate of round.alternateAnswers??[])assert(roundAnswer(round.kind,round,alternate));
        if(round.strict&&round.type==='soundSchemeBuilder'&&new Set(round.answer).size>1){
          const changed=round.answer.slice();
          const other=changed.findIndex(id=>id!==changed[0]);
          [changed[0],changed[other]]=[changed[other],changed[0]];
          assert(!roundAnswer(round.kind,round,changed));
        }
        records.rounds++;
      }
    }
  }
}
assert.deepEqual([course.modules.length,records.lessons,records.scenes,records.exercises],[7,42,126,210]);
console.log(records);
