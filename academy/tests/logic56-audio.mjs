import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {findCourse} from '../course-model.js';
import {narratedLesson} from '../data/logic56/narration.js';
import {spokenLines} from '../logic56/audio-text.js';

const course=findCourse('logic-5-6');
let tracks=0,clips=0;
for(const [index,module] of course.modules.entries()){
  for(const entry of module.lessons){
    const lesson=await narratedLesson(entry,index+1);
    const media=lesson.narration;
    assert(media,entry.id);
    const path=fileURLToPath(new URL('../'+media.src,import.meta.url));
    const stream=spawnSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,duration','-of','json',path]);
    assert.equal(stream.status,0,path);
    const [info]=JSON.parse(stream.stdout).streams;
    assert.equal(info.codec_name,'mp3');
    let prior=0;
    for(const [text,[start,end]] of Object.entries(media.clips)){
      assert(start>=prior&&end>start&&end<=Number(info.duration)+0.01,text);
      prior=end;clips++;
    }
    for(const text of spokenLines(entry)){
      assert(media.clips[text],entry.id+' '+text);
    }
    for(const scene of lesson.scenes)assert(scene.audioSrc,scene.id);
    for(const task of lesson.practice){
      assert(task.audioSrc,task.id);
      for(const round of task.rounds)assert(round.audioSrc,round.instruction);
    }
    tracks++;
  }
}
assert.equal(tracks,42);
console.log({tracks,clips});
