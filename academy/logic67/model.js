import {atGoal, pathToGoal, runProgram} from '../logic56/robot-model.js';
import {geometryAnswer} from '../logic56/geometry-model.js';

export const arrows = {up:'↑', right:'→', down:'↓', left:'←'};
export const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const correctSet = (answer,expected) => Array.isArray(answer) && answer.length === expected.length &&
  new Set(answer).size === expected.length && answer.every(index => expected.includes(index));

export function normalizeCells(cells) {
  const x0 = Math.min(...cells.map(([x])=>x));
  const y0 = Math.min(...cells.map(([,y])=>y));
  return cells.map(([x,y])=>[x-x0,y-y0]).sort((a,b)=>a[1]-b[1] || a[0]-b[0]);
}

export function rotateCells(cells,turns) {
  let result = cells;
  for (let turn=0; turn<turns%4; turn++) result = result.map(([x,y])=>[-y,x]);
  return normalizeCells(result);
}

export const mirrorCells = cells => normalizeCells(cells.map(([x,y])=>[-x,y]));
export const steps = program => program.flatMap(({move,count})=>Array(count).fill(move));
const validProgram = (program,allowRepeat) => Array.isArray(program) && program.length>0 &&
  program.length<=24 && program.every(command=>command && Object.hasOwn(arrows,command.move) &&
    Number.isInteger(command.count) && command.count>=1 && command.count<=(allowRepeat?4:1));

function checkOpenSort(round,answer) {
  if (!answer || !round.traits.includes(answer.trait)) return false;
  const values = [...new Set(round.items.map(item=>item[answer.trait]))];
  return values.length>1 && Array.isArray(answer.groups) && answer.groups.length===round.items.length &&
    round.items.every((item,i)=>answer.groups[i]===values.indexOf(item[answer.trait]));
}

function matchesEdit(round,moves) {
  const {edit,initial}=round;
  if(edit==='replace')return initial.length===moves.length && initial.filter((command,i)=>command!==moves[i]).length===1;
  if(edit==='remove')return initial.length===moves.length+1 &&
    initial.some((_,i)=>equal(initial.filter((_,j)=>i!==j),moves));
  if(edit==='reorder')return equal([...initial].sort(),[...moves].sort());
  return true;
}

export function checkRound(round,answer) {
  switch (round.mode) {
    case 'pick':
    case 'observe': return Number.isInteger(answer) && round.correct.includes(answer);
    case 'multi': return correctSet(answer,round.correct);
    case 'sort':
    case 'order':
    case 'pattern':
    case 'mosaic': return Array.isArray(answer) && equal(answer,round.correct);
    case 'openSort': return checkOpenSort(round,answer);
    case 'invent': {
      if (!Array.isArray(answer) || !round.lengths.includes(answer.length) ||
        !answer.every(i=>Number.isInteger(i) && round.items[i])) return false;
      if (round.steps) {
        const counts=answer.map(i=>round.items[i].count);
        return round.steps.includes(counts[1]-counts[0]) &&
          counts.slice(1).every((count,i)=>count-counts[i]===counts[1]-counts[0]);
      }
      return round.blocks.some(size=>answer.length%size===0 && new Set(answer.slice(0,size)).size===size &&
        answer.every((value,i)=>value===answer[i%size]));
    }
    case 'rotate': return Array.isArray(answer) && answer.length===round.pieces.length &&
      answer.every((turn,i)=>Number.isInteger(turn) && turn>=0 && turn<4 &&
        (round.pieces[i].direction ? turn===round.targets[i] :
          equal(rotateCells(round.pieces[i].cells,turn),rotateCells(round.pieces[i].cells,round.targets[i]))));
    case 'assemble': return geometryAnswer(round,answer);
    case 'predict': return Number.isInteger(answer) && answer===runProgram(round.map,round.program).position;
    case 'route': {
      if (!validProgram(answer,round.repeat)) return false;
      const moves = steps(answer);
      return (!round.moves || moves.length===round.moves) && matchesEdit(round,moves) &&
        (!round.repeatRequired || answer.some(command=>command.count>1)) &&
        atGoal(round.map,runProgram(round.map,moves));
    }
    default: return false;
  }
}

export function exampleRound(round) {
  switch (round.mode) {
    case 'pick':
    case 'observe': return round.correct[0];
    case 'openSort': {
      const trait=round.traits[0], values=[...new Set(round.items.map(item=>item[trait]))];
      return {trait,groups:round.items.map(item=>values.indexOf(item[trait]))};
    }
    case 'invent':
      if (round.steps) return Array.from({length:round.lengths[0]},(_,i)=>i*round.steps[0]);
      return Array.from({length:round.lengths[0]},(_,i)=>i%round.blocks[0]);
    case 'rotate': return round.targets;
    case 'assemble': return round.example;
    case 'predict': return runProgram(round.map,round.program).position;
    case 'route': {
      const example = round.program ?? pathToGoal(round.map);
      if (!example) return [];
      if (round.repeatRequired) return [{move:example[0],count:example.length}];
      return example.map(move=>({move,count:1}));
    }
    default: return round.correct;
  }
}

export function ready(task) {
  return task.kind==='logic67' && Boolean(task.id && task.rounds.length &&
    task.rounds.every(round=>round.prompt && round.hint && checkRound(round,exampleRound(round))));
}
export const check = (task,answer) => Array.isArray(answer) && task.rounds.length===answer.length &&
  task.rounds.every((round,i)=>checkRound(round,answer[i]));
