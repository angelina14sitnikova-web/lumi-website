const loaders=[
  ()=>import('./audio-1-2-3.js'),()=>import('./audio-1-2-3.js'),()=>import('./audio-1-2-3.js'),
  ()=>import('./audio-4.js'),()=>import('./audio-5.js'),()=>import('./audio-6-7.js'),()=>import('./audio-6-7.js'),
];
export async function narratedLesson(lesson,number) {
  let clips;
  try{clips=(await loaders[number-1]()).default[lesson.id];}
  catch{return lesson;}
  if(!clips)return lesson;
  const src='logic56/media/'+lesson.id.replace('logic-56-lesson-','speech-')+'.mp3';
  const audioFor=text=>clips[text]?`${src}#t=${clips[text].join(',')}`:null;
  return {...lesson,narration:{src,clips},
    scenes:lesson.scenes.map(scene=>({...scene,audioSrc:audioFor(scene.text)})),
    practice:lesson.practice.map(task=>({...task,audioSrc:audioFor(task.narrationText),
      rounds:task.rounds.map(round=>({...round,audioSrc:audioFor(round.instruction)})),
    })),
  };
}
