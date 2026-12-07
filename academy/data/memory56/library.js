import {moduleOf,storyOrder,r,perform,action as a} from './make-module.js';
const animals=['fox','bunny','dog','duck','bird','cat'];
const toys=['train','doll','ball','drum','kite','boat'];
const mixed=['shell','lamp','pear','book','flag','cup','plant'];
const seq=(prompt,items,n,options=items)=>storyOrder(prompt,items.slice(0,n),options);
const pictures=(prompt,sample,distractors,solution,extra={})=>r('eventOrderMemory','recall',prompt,{
 sample,options:[...new Set([...distractors,...sample])],solution,sequential:true,study:true,ordered:true,...extra,
});
const action=(prompt,steps)=>perform(prompt,steps,{type:'actionSequenceMemory',study:true,sequential:true,
 extra:['key','ball','book','cup','lamp'],placementVerb:'put'});
const show=action('Посмотри, что Луми сделал сначала, потом и в конце.',[
 a('press','switch'),a('put','cup','shelf'),a('choose','shell')]);
const stage=action('Посмотри и повтори ровно тот порядок действий.',[
 a('put','ball','box'),a('put','bell','shelf'),a('activate','lamp'),a('choose','book')]);
const shelter={sample:['cloud','umbrella','bird'],who:'fox',where:'garden',
 line:'Лисёнок Флик гулял в саду. Сначала над дорожкой появилось облако. Затем Флик раскрыл зонтик. Под зонтиком укрылась мокрая птичка.'};
const reading={sample:['book','lamp','boat'],who:'hedgehog',where:'library',
 line:'Ёжик Архивариус был в библиотеке. Он открыл книгу о кораблях. Затем зажёг лампу. Под светом лампы он сделал бумажную лодку и поставил её рядом с книгой.'};
const gift={sample:['flower','basket','bell','flag'],who:'bunny',where:'harbor',
 line:'Зайчик пришёл на пристань. Он нашёл цветок и положил его в корзинку. Потом на пристани прозвенел колокольчик. Зайчик поднял флажок, чтобы лодка заметила причал.'};
function tale(prompt,story,answer='sequence'){
 const retell=answer==='retell',solution=['sequence','retell'].includes(answer)?story.sample:[story[answer]];
 const options=answer==='who'?['fox','hedgehog','bunny','cat']:answer==='where'?['garden','library','harbor','station']:[...story.sample,'cup','leaf'].reverse();
 return r('storyMemory','story',prompt,{sample:story.sample,options,solution,retell,ordered:true,study:true,clips:[story.line],voiceContent:[story.line]});
}
const arbitrary=['shell','lamp','pear','book'];
const before=(prompt,sample,index)=>pictures(prompt,sample,[...mixed,'garden'],[sample[index-1]]);
const after=(prompt,sample,index)=>pictures(prompt,sample,[...mixed,'garden'],[sample[index+1]]);
export const library=moduleOf(6,[
 ['Запоминать порядок трёх изображений.',[
  ['Карточки появляются одна за другой. Посмотри все три.',seq('Три карточки с животными',animals,3)],
  ['Я назову их про себя в порядке появления: лиса, заяц, собака.',seq('Называем увиденное',animals,3)],
  ['Когда будешь готов, закрой альбом и восстанови тот же порядок.',seq('Закрываем альбом',animals,3)]],
  [seq('Запомни порядок трёх животных.',animals,3),seq('Восстанови порядок трёх игрушек.',toys,3),
   seq('Запомни порядок трёх знакомых предметов.',mixed,3),storyOrder('Одна карточка появится дважды. Повтори показ.',['boat','ball','boat'],toys),
   [seq('Три страницы альбома. Запомни первую тройку.',animals.slice(2),3,animals),seq('Запомни вторую тройку.',mixed.slice(3),3,mixed)]]],
 ['Запоминать порядок четырёх изображений.',[
  ['Сегодня в альбоме четыре картинки. Посмотри на каждую.',seq('Четыре предмета',mixed,4)],
  ['Ракушка, лампа, груша, книга. Можно придумать историю из всех четырёх.',seq('Связываем картинки',mixed,4)],
  ['Прокручу картинки в уме и разложу их по местам.',seq('Восстанавливаем порядок',mixed,4)]],
  [seq('Запомни четыре предмета.',mixed,4),seq('Восстанови порядок четырёх животных.',animals.slice(1),4,animals),
   storyOrder('Одна игрушка появится два раза. Вспомни, на каких местах.',['train','doll','train','ball'],toys),
   storyOrder('Запомни порядок предметов из четырёх разных групп.',['dog','cup','flag','pear'],[...mixed,'fox']),
   [seq('Альбом путешественника. Запомни четыре картинки первой страницы.',toys,4),seq('Теперь запомни четыре картинки второй страницы.',mixed.slice(2),4,mixed)]]],
 ['Восстанавливать именно показанный порядок.',[
  ['Запомни порядок из четырёх картинок. Он сегодня получился случайным.',seq('Смотрим порядок',arbitrary,4)],
  ['Страницы перемешались. Я могу вспомнить местоположение каждой.',seq('Картинки перемешались',arbitrary,4,[...arbitrary,'cup'])],
  ['Теперь одна страница пропала. Я вспоминаю, что было на третьем месте.',pictures('Пропавшая страница',arbitrary,mixed,['pear'])]],
  [seq('Восстанови порядок трёх ранее показанных изображений.',mixed.slice(2),3,mixed),
   pictures('Назови карточку, которая была второй.',arbitrary,mixed,['lamp']),
   seq('Разложи четыре карточки в том порядке, как видел.',[...arbitrary].reverse(),4,mixed),
   pictures('После показа отметь две карточки, которые поменялись местами.',arbitrary,mixed,['lamp','pear'],{ordered:false,changedOrder:['shell','pear','lamp','book']}),
   [seq('Перепутанные страницы. Собери первую страницу по показу.',toys.slice(1),4,toys),
    seq('Собери вторую страницу по показу.',animals.slice(1),4,animals)]]],
 ['Воспроизводить порядок наблюдавшихся действий.',[
  ['Смотри, что делает Луми. Сначала он нажимает кнопку.',show],
  ['Второе действие с чашкой, последнее с ракушкой. Попробуем вспомнить их.',show],
  ['Теперь повторю увиденный план на игровом поле.',stage]],
  [show,action('Запомни и повтори, куда Луми переставлял игрушку.',[a('put','ball','shelf'),a('put','ball','box'),a('put','ball','basket')]),stage,
   action('Повтори четыре действия именно в порядке показа.',[a('choose','bell'),a('put','book','box'),a('press','switch'),a('put','cup','shelf')]),
   [action('Театр воспоминаний. Повтори действия с игрушками.',[a('put','train','basket'),a('choose','ball'),a('put','ball','shelf')]),
    action('Повтори действия во второй сцене.',[a('put','flower','shelf'),a('activate','lamp'),a('put','flower','basket')])]]],
 ['Вспоминать события до и после выбранного момента.',[
  ['Сначала поднялось облако. Затем появился зонт. Последней прилетела птица.',seq('Три события в саду',shelter.sample,3)],
  ['Вспомним, что случилось прямо перед появлением зонта.',before('Событие перед зонтом',shelter.sample,1)],
  ['Вспомним, что случилось сразу после появления зонта.',after('После зонта',shelter.sample,1)]],
  [pictures('Какая картинка в истории была первой?',gift.sample,mixed,['flower']),
   before('Что появилось прямо перед зонтом?',shelter.sample,1),after('Что появилось сразу после лампы?',reading.sample,1),
   pictures('Когда откроешь страницы с ответами, вспомни событие на третьей странице.',gift.sample,mixed,['bell']),
   [before('Часы воспоминаний. Что было прямо перед колокольчиком?',gift.sample,2),after('Что появилось сразу после открытия книги?',reading.sample,0)]]],
 ['Воспроизводить основные события истории своими словами.',[
  ['Послушай историю про Флика и мокрую птичку.',tale('История про дождь',shelter)],
  ['Можно отдельно вспомнить героя, место и главные события.',tale('Кто был в центре истории?',shelter,'who')],
  ['Я перескажу историю своими словами и покажу события на картинках.',tale('Рассказываем своими словами',shelter,'retell')]],
  [tale('Прослушай историю. Кто в ней главный герой?',reading,'who'),
   tale('Прослушай историю. Где она происходила?',shelter,'where'),tale('Восстанови три главных события по картинкам.',reading),
   tale('Расскажи своими словами, что случилось в саду.',shelter,'retell'),
   [tale('Книга живых воспоминаний. Восстанови события на пристани.',gift),tale('Перескажи историю о зайчике своими словами.',gift,'retell')]]],
]);
