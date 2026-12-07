export const congratulations='Готово! Можно переходить дальше.';
export const journey='Камни Золотого пера погасли. Луми отправляется в семь мастерских, чтобы вернуть им свет.';
export function linesFor(lesson){
 const boards=board=>[board.instructionText,board.hint,...(board.steps??[]).flatMap(boards)];
 return [...new Set([congratulations,journey,lesson.goal,...lesson.scenes.flatMap(s=>[s.description,...boards(s.board)]),
  ...lesson.practice.flatMap(t=>t.rounds.flatMap(boards))])];
}
