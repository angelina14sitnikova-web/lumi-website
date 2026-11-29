import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {findCourse,practiceIsReady} from '../course-model.js';
import {roundAnswer} from '../literacy/listening-round.js';
import {worlds} from '../data/literacy45/worlds.js';
import {durations} from '../data/literacy45/durations.js';
import {lexicon,sameRhyme,wordsStartingWith,wordsWithSound} from '../data/literacy45/words.js';

const course=findCourse('literacy-4-5');
const moduleURL=new URL('../literacy45/',import.meta.url);
const metadata=world=>JSON.parse(readFileSync(new URL('media/'+world+'-audio.json',moduleURL),'utf8'));
test('crystal course keeps its catalogue and every lesson references indexed audio',()=>{
 assert.equal(course.modules.length,6);
 let scenes=0,exercises=0;
 for(const [i,mdl] of course.modules.entries()){
  assert.equal(mdl.id,'literacy-45-module-'+(i+1));
  assert.equal(mdl.lessons.length,6);
  const records=metadata(worlds[i][3]);
  for(const item of Object.values(records)){
   for(const key of ['id','file','source','type','text','rights','review'])assert.ok(item[key],item.id+' '+key);
   assert.ok(item.duration>0);
   assert.ok(existsSync(new URL(item.file,moduleURL)),item.file);
  }
  function available(ids){
   for(const id of ids.flat(Infinity))assert.ok(records[id],worlds[i][3]+' lacks '+id);
  }
  for(const [j,lesson] of mdl.lessons.entries()){
   assert.equal(lesson.id,'literacy-45-lesson-'+(i+1)+'-'+(j+1));
   assert.ok(practiceIsReady(lesson));
   assert.equal(lesson.scenes.length,3);
   assert.equal(lesson.practice.length,5);
   scenes+=lesson.scenes.length;
   exercises+=lesson.practice.length;
   for(const scene of lesson.scenes)available([scene.narration,scene.sounds]);
   for(const task of lesson.practice)for(const round of task.rounds){
    available(['voice:'+(round.instruction??task.instruction),round.sounds,Object.values(round.choices??{})]);
    assert.ok(roundAnswer(round.kind,round,round.answer),task.name);
   }
  }
 }
 assert.equal(scenes,108);
 assert.equal(exercises,180);
});
test('initial sound, internal sound and rhyme are driven by authored phonetics',()=>{
 assert.equal(lexicon['word:мяч'].first,'mʲ');
 assert.equal(lexicon['word:велосипед'].last,'t');
 assert.equal(lexicon['word:ложка'].sounds[2],'ʂ');
 assert.deepEqual(wordsStartingWith('m',['word:мак','word:мяч','word:мыло']),['word:мак','word:мыло']);
 assert.deepEqual(wordsWithSound('m',['word:мак','word:сумка','word:дом','word:мяч']),['word:мак','word:сумка','word:дом']);
 assert.ok(sameRhyme('word:кот','word:рот'));
 assert.ok(sameRhyme('word:дом','word:сом'));
 assert.ok(!sameRhyme('word:мяч','word:том'));
});
test('duration comparison uses the length of the actual trimmed recording',()=>{
 const station=metadata('station');
 for(const [word,length] of Object.entries(durations))assert.equal(station['word:'+word].duration,length);
 for(const [signal,word] of [['long-mak','мак'],['long-som','сом'],['long-dom','дом']]){
  assert.ok(station['sample:'+signal].duration-station['word:'+word].duration>.1);
 }
});
