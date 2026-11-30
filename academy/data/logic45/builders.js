import { r, picture, diff, spot } from '../logic34/builders.js';
import { trait } from '../../logic/model.js';

export { r, picture, diff, spot };
export const colors = ['red','blue','gold','mint'];
export const shapes = ['circle','square','triangle','oval'];
export const sizes = ['small','medium','big'];
export const shape = (form,color='blue',size='big') => [form,color,size].join(':');
export const blue = shape('circle');
export const red = shape('circle','red');
export const yellow = shape('circle','gold');
export const green = shape('circle','mint');
export const square = shape('square','red');
export const fields = ['color','shape','size'];
export const pick = (sample,rule,items,prompt,extra={}) => r('select',prompt,{sample,rule,items,...extra});
export const collect = (sample,rule,items,prompt) => r('collect',prompt,{sample,rule,items});
export const pair = (items,rule,prompt,count=1) => r('pair',prompt,{items,rule,count});
export const feature = (items,options,prompt) => r('feature',prompt,{items,options});
export const compare = (items,rule,prompt) => r('compare',prompt,{items,rule});
export const odd = (items,rule,prompt,extra={}) => r('odd',prompt,{items,rule,...extra});
export const group = (items,rule,representatives,prompt) => r('group',prompt,{
 items,rule,slots:representatives.map(object=>({value:trait(object,rule),object})),
});
export const scene = (narrationText,example) => ({text:narrationText,narrationText,example,audioSrc:null});
export const task = (title,...rounds) => ({kind:'logic45',title,rounds:rounds.map(round=>({
 ...round,instructionText:round.prompt,feedbackText:round.feedbackText??'Получилось! Посмотри, что изменилось.',
 hintText:round.hintText??'Посмотри на подсвеченный образец и сравни его с карточками.',audioSrc:null,
}))});
export const lesson = (goal,scenes,practice) => ({goal,scenes,practice});
export const moduleLessons = (number,lessons) => Object.fromEntries(lessons.map((entry,index)=>[
 'logic-45-lesson-'+number+'-'+(index+1),{...entry,format:'logic45',world:number},
]));
