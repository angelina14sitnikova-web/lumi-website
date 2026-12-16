export function defineModule(world, lessons, {audioMode = 'recorded'} = {}) {
  return Object.fromEntries(lessons.map(({goal, scenes, practice}, lessonIndex) => {
    const id = 'literacy-67-lesson-' + world + '-' + (lessonIndex + 1);
    const audioSrc = audioMode === 'recorded'
      ? 'literacy67/media/voice-' + world + '-' + (lessonIndex + 1) + '.mp3'
      : null;
    return [id, {
      format: 'literacy67', world, goal, scenes, audioSrc, audioMode,
      practice: practice.map((rounds, index) => {
        const exerciseId = id + '-exercise-' + (index + 1);
        const enriched = rounds.map((item, roundIndex) => {
          const {art, cards, sentence, sample, type, mechanic, acceptedAnswers, adultPrompt} = item;
          return {...item, id: exerciseId + '-round-' + (roundIndex + 1), educationalGoal: goal,
            audioSrc, transcript: [item.narrationText, sample, ...(item.samples ?? []), ...cards.map(option => option.audio)].filter(Boolean),
            visualAssets: [...new Set([art, ...cards.map(option => option.art)].filter(Boolean))],
            vocabularyItems: item.vocabularyItems ?? sentence?.words ?? [], targetSound: item.targetSound ?? null,
            targetLetter: item.targetLetter ?? null, targetPosition: item.targetPosition ?? null,
            phoneticModel: item.phoneticModel ?? null, syllableModel: item.syllableModel ?? null, stressIndex: item.stressIndex ?? null,
            acceptedVariants: acceptedAnswers.slice(1), validationRule: mechanic, difficulty: Math.min(3, index + 1),
            responseMode: mechanic === 'oral' ? 'oral' : 'digital', requiresAdult: audioMode === 'adult' || mechanic === 'oral', readingSupportMode: audioMode === 'adult' ? 'adult' : 'listen',
            adultPrompt: adultPrompt ?? 'При необходимости прочитайте инструкцию. Дайте ребёнку время подумать.',
          };
        });
        return {...enriched[0], id: exerciseId, kind: 'literacy67', rounds: enriched};
      }),
    }];
  }));
}
