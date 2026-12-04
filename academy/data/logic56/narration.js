export function narrate(content,pack){
  return Object.fromEntries(Object.entries(content).map(([id,lesson])=>{
    const clips=pack[id];
    if(!clips)return [id,lesson];
    const src='logic56/media/'+id.replace('logic-56-lesson-','speech-')+'.mp3';
    const audioFor=text=>clips[text]?`${src}#t=${clips[text].join(',')}`:null;
    return [id,{...lesson,narration:{src,clips},
      scenes:lesson.scenes.map(scene=>({...scene,audioSrc:audioFor(scene.text)})),
      practice:lesson.practice.map(task=>({...task,audioSrc:audioFor(task.narrationText),
        rounds:task.rounds.map(round=>({...round,audioSrc:audioFor(round.instruction)})),
      })),
    }];
  }));
}
