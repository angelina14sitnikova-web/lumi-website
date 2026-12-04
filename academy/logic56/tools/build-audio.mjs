import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {findCourse,practiceIsReady} from '../../course-model.js';
import {spokenLines} from '../audio-text.js';

// Offline narration, original course texts. Install espeak-ng@1.0.2 outside the repository.
const [synthPath,...modules]=process.argv.slice(2);
if(!synthPath||!modules.length)throw Error('Usage: node build-audio.mjs path/to/espeak-ng/dist 1 [2 …]');
const voiceDir=resolve(synthPath);
const {default:synthesize}=await import(pathToFileURL(join(voiceDir,'espeak-ng.js')));
const wasmBinary=readFileSync(join(voiceDir,'espeak-ng.wasm'));
const dir=new URL('../media/',import.meta.url);
const scratch=mkdtempSync(join(tmpdir(),'lumi-narration-'));
const empty=Buffer.alloc(2*Math.ceil(22050*.4));
const course=findCourse('logic-5-6');
const result={};
function convert(args,input){
  const ff=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{input,maxBuffer:16000000});
  if(ff.status!==0)throw Error(ff.stderr.toString());
  return ff.stdout;
}
try{
  for(const number of modules){
    for(const entry of course.modules[Number(number)-1].lessons.filter(practiceIsReady)){
      const lines=[...new Set(spokenLines(entry))], buffers=[];
      const starts={};
      let offset=0;
      for(const line of lines){
        const engine=await synthesize({wasmBinary,arguments:['-w','speech.wav','-b','1','-v','ru+f2','-s','136',line]});
        const wav=Buffer.from(engine.FS.readFile('speech.wav'));
        const pcm=convert(['-i','pipe:0','-f','s16le','-ar','22050','-ac','1','pipe:1'],wav);
        if(pcm.length<2000)throw Error('Empty narration '+line);
        starts[line]=[Number((offset/44100).toFixed(3)),Number(((offset+pcm.length)/44100).toFixed(3))];
        buffers.push(pcm,empty);offset+=pcm.length+empty.length;
      }
      const basename=entry.id.replace('logic-56-lesson-','speech-');
      const raw=join(scratch,'track.raw');
      writeFileSync(raw,Buffer.concat(buffers));
      const data=convert(['-f','s16le','-ar','22050','-ac','1','-i',raw,'-c:a','libmp3lame','-b:a','24k','-f','mp3','pipe:1']);
      writeFileSync(new URL(basename+'.mp3',dir),data);
      result[entry.id]=starts;
      console.log(entry.id,lines.length,data.length);
    }
  }
  writeFileSync(new URL('../../data/logic56/audio-'+modules.join('-')+'.js',import.meta.url),
    'export default '+JSON.stringify(result,null,2)+';\n');
} finally{rmSync(scratch,{recursive:true,force:true});}
