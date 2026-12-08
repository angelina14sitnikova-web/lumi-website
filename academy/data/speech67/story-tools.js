import {language} from '../speech34/builders.js';
import {card,select,match,oral,game,frame,scene,picture} from './kit.js';

export const tile=(label,art='voice')=>card(label,label,art);
export const options=entries=>entries.map(entry=>Array.isArray(entry)?tile(...entry):tile(entry));
export const show=(title,lines)=>scene(title,...lines.map(([text,...art])=>frame(text,...art)));
export const choose=(type,prompt,model,correct,entries,context)=>select(type,prompt,model,options(entries),correct,{context});
export const say=(title,type,prompt,model,art,adultPrompt='Выслушайте рассказ. При необходимости задайте один короткий уточняющий вопрос.')=>
 game(title,oral(type,prompt,model,art,{adultPrompt}));
export function sequence(type,prompt,model,entries,orders=[entries.map(([label])=>label)]) {
 const cards=options(entries);
 const slots=orders[0].map((_,i)=>['arrow',[...new Set(orders.map(order=>order[i]))],'Место '+(i+1)]);
 return match(type,prompt,model,[...cards].reverse(),slots,{orders,responseMode:'order'});
}
export const field=(id,label,entries)=>({id,label,options:entries.map(([label,art])=>({label,art}))});
export const plan=(type,prompt,model,groups,{context,adultPrompt,reorder=true,minSelections=2,planValidation}={})=>({
 ...language(prompt,model,'creative',(adultPrompt?{adultPrompt}:{})),type,cards:[],groups,context,reorder,minSelections,planValidation,
});
export {game,frame,picture,scene};
