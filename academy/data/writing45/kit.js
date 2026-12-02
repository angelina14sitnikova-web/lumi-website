export const scene = (title, description, board) => ({title, description, board});
export const task = (instruction, ...rounds) => ({title:instruction.replace(/[.!]$/, ''), instruction, rounds});
export const hand = (type, moves, extra = {}) => ({kind:'hand', type, moves, ...extra});
export const objects = (type, object, count, extra = {}) => ({kind:'objects', type, object, count, ...extra});
export function defineModule(number, lessons) {
  return Object.fromEntries(lessons.map(([goal, scenes, ...practice], index) => {
    const id = `writing-45-lesson-${number}-${index + 1}`;
    return [id, {format:'writing45', world:`world-${number}`, goal, scenes, practice:practice.map((entry, i) => ({
      ...entry, id:`${id}-exercise-${i + 1}`, kind:'writing45', goal,
      type:entry.rounds[0].type,
      completion:entry.rounds.map(board => board.kind === 'hand' || board.mode === 'free' ? 'confirmation' : 'interactive'),
    }))}];
  }));
}

import {samplePath} from '../../writing/geometry.js';
import {arch, curve, item, line, p, ring, routeLine, waves} from '../writing34/shape-kit.js';
export {arch, curve, item, line, p, ring, routeLine, waves};
export const coordinates = (...points) => routeLine(...points);
export const guide = (type, points, extra={}) => {
  const samples=samplePath(points,10);
  const tolerance=extra.tolerance??(type==='strokeLength'?23:type==='continuousPath'?40:34);
  const checkpoints=extra.checkpoints??(extra.closed&&points.length<=10?points.slice(0,-1):[.23,.49,.74].map(t=>samples[Math.round((samples.length-1)*t)]));
  return {type,points,samples,tolerance,checkpoints,start:points[0],end:points.at(-1),...extra};
};
export function trace(type, paths, extra={}) {
  const {tolerance,closed,checkpoints, ...settings}=extra;
  const targets=paths.map(path=>Array.isArray(path)?guide(type,path,{
    ...(tolerance?{tolerance}:{}),...(closed?{closed}:{}),...(checkpoints?{checkpoints}:{}),
  }):path);
  return {kind:'ink',mode:'trace',type,targets,assist:true, ...settings};
}
export const free = (settings={}) => ({kind:'ink',mode:'free',type:'freeDrawing',exportable:true, ...settings});
export const loop = (a,b,y, height=85,count=1) => Array.from({length:121},(_,i)=>{
  const t=i/120,rotation=2*Math.PI*count*t;
  return p(a+(b-a)*t+(b-a)*.31/count*Math.sin(rotation),y-height*(1-Math.cos(rotation)));
});
export const spiral = (x,y,r,turns=1.48,inward=false) => Array.from({length:100},(_,i)=>{
  const t=inward?1-i/99:i/99, a=t*turns*2*Math.PI, radius=11+(r-11)*t;
  return p(x+radius*Math.cos(a),y+radius*Math.sin(a));
});
export const square = (x,y,r) => coordinates([x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r],[x-r,y-r]);
export const triangle = (x,y,r) => coordinates([x,y-r],[x+r,y+r*.73],[x-r,y+r*.73],[x,y-r]);
