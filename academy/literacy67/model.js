function sameOrder(left, right) {
  return Array.isArray(left) && left.length === right.length && left.every((value, i) => value === right[i]);
}

export function acceptsRound(round, answer) {
  const {mechanic, acceptedAnswers} = round;
  if (mechanic === 'multi') {
    return Array.isArray(answer) && new Set(answer).size === answer.length &&
      acceptedAnswers.some(variant => sameOrder([...answer].sort(), [...variant].sort()));
  }
  if (mechanic === 'order') return acceptedAnswers.some(variant => sameOrder(answer, variant));
  return acceptedAnswers.includes(answer);
}

export function example(task) {
  return task.rounds.map(round => round.acceptedAnswers[0]);
}

function readyRound(round) {
  const {mechanic, cards, acceptedAnswers, repeatCards, initial} = round;
  if (!round.instructionText || !round.hint || !acceptedAnswers?.length || !Array.isArray(cards)) return false;
  const ids = new Set(cards.map(card => card.id));
  if (ids.size !== cards.length) return false;
  if (mechanic === 'oral') return Boolean(round.adultPrompt && acceptedAnswers.length === 1 && acceptedAnswers[0] === 'finished');
  if (mechanic === 'pick') return acceptedAnswers.every(answer => ids.has(answer));
  if (mechanic !== 'order' && mechanic !== 'multi') return false;
  if (initial && (!Array.isArray(initial) || !initial.every(id => ids.has(id)))) return false;
  return acceptedAnswers.every(answer => Array.isArray(answer) && answer.length &&
    answer.every(id => ids.has(id)) && (repeatCards || new Set(answer).size === answer.length));
}

export function ready(task) {
  return Boolean(task.id && task.rounds?.length && task.rounds.every(readyRound));
}

export function check(task, answers) {
  return Array.isArray(answers) && task.rounds.length === answers.length &&
    task.rounds.every((round, i) => acceptsRound(round, answers[i]));
}
