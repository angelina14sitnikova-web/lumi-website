import {choose, multi, place, say, task, token} from '../speech34/builders.js';
import {demo, step} from '../speech45/builders.js';

export const card = (id, label, art = id, action) => token(id, art, {label, action});
export const picture = (...items) => ({
  props: items.map((item, index) => Array.isArray(item) ? item : [
    item, (index + .2) * 174 / items.length, 60 - 36 / items.length,
    Math.min(.9, .92 / items.length), 'show',
  ]),
});
export const frame = (line, ...art) => step(
  art.length === 1 ? art[0] : picture(...art), line, 'show',
);
export const scene = (title, ...frames) => demo(title, ...frames);
export const game = task;

export function select(type, prompt, model, options, accepted, extra) {
  return {...choose(prompt, model, options, accepted, extra), type};
}

export function multiple(type, prompt, model, options, accepted, count, extra) {
  return {...multi(prompt, model, options, accepted, count, extra), type};
}

export function match(type, prompt, model, options, slots, extra) {
  return {...place(prompt, model, options, slots, extra), type};
}

export function oral(type, prompt, model, pictures, extra) {
  return {...say(prompt, model, pictures.map((art, index) => token('visual-' + index, art)), 'speak', extra), type};
}

export function define(world, lessons) {
  return Object.fromEntries(lessons.map(([goal, scenes, ...practice], index) => {
    const id = 'speech-67-lesson-' + world + '-' + (index + 1);
    const audioSrc = 'speech67/media/voice-' + world + '-' + (index + 1) + '.json';
    return [id, {
      format: 'speech67', world, goal,
      scenes: scenes.map(scene => ({...scene, audioSrc, audioIndex: true})),
      practice: practice.map((activity, exerciseIndex) => {
        const exerciseId = id + '-exercise-' + (exerciseIndex + 1);
        const rounds = activity.rounds.map((round, index) => ({
          ...round,
          id: exerciseId + '-round-' + (index + 1),
          educationalGoal: goal,
          audioSrc,
          audioIndex: true,
          difficulty: Math.min(3, 1 + Math.floor(exerciseIndex / 2)),
          visualAssets: [...round.cards.map(card => card.art), ...[round.context].filter(Boolean)],
          vocabularyItems: [...new Set(round.cards.map(card => card.label).filter(Boolean))],
          grammaticalFeatures: round.grammaticalFeatures ?? [],
          semanticRelations: round.semanticRelations ?? [round.type],
          acceptedAnswers: round.correct ?? round.slots?.map(slot => slot.accept) ?? [],
          acceptedVariants: round.orders ?? [],
          validationRule: round.motion ? 'move-from-start-to-destination' : round.correct ? 'accepted-cards' : round.slots ? 'card-placement' : 'self-confirmation',
          hint: round.hint ?? round.adultPrompt,
        }));
        return {...rounds[0], ...activity, id: exerciseId, kind: 'speech67', audioSrc, rounds};
      }),
    }];
  }));
}
