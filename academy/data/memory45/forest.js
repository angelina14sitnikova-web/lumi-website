import {sound,soundOrder,actions,step,scene as s,task as t,moduleLessons} from './builders.js';
const animals=['cat','dog','duck','bird'];
const instruments=['bell','triangleTone','drum','rattle'];
const natural=['rain','stream','leaves','bird'];
const household=['doorSound','paper','bell'];
const source=(name,choices,prompt='Послушай и покажи, откуда звучит.')=>sound([name],choices,name,prompt);
const compare=(clips,options=['same','different'],prompt='Одинаковые звуки или разные?')=>sound(clips,options,clips[0]===clips[1]?'same':'different',prompt,{reference:[...new Set(clips)]});
const sequence=(clips,prompt='Разложи карточки в том порядке, в котором прозвучали звуки.')=>soundOrder(clips,instruments,clips,prompt,{gap:.44});
const first=(clips,index,prompt)=>sound(clips,instruments,clips[index],prompt,{gap:.44});
const detect=(target,clips)=>sound(clips,['yes','no'],clips.includes(target)?'yes':'no','Сначала познакомься с целевым звуком. Услышишь ли его в цепочке?',{reference:[target],target});
const bells=source('bell',instruments);
const cats=source('cat',animals);
const rainfall=source('rain',natural);
const door=source('doorSound',household);
const triangle={...source('triangleTone',instruments,'Что прозвучало после знакомства с инструментами?'),reference:['bell','triangleTone']};
const forestWater={...source('stream',natural,'Узнай природный звук.'),reference:['rain','stream']};
const bellDrum=sequence(['bell','drum']),drumBell=sequence(['drum','bell']),twoOther=sequence(['rattle','triangleTone']);
const firstBell=first(['bell','drum'],0,'Что прозвучало первым?');
const secondDrum=first(['bell','drum'],1,'Что прозвучало вторым?');
const matchEcho=sound(['triangleTone','bell','triangleTone'],['choice-one','choice-two'],'choice-two','Слушай образец, затем два варианта. Какой вариант звучал так же, как образец?',{gap:.58});
const reversed=sound(['bell','drum','drum','bell'],['same','different'],'different','Изменился ли порядок в двух цепочках?',{gaps:[.36,1,.36]});
const contains=detect('bell',['rattle','bell']);
const canFind=detect('bell',['drum','bell','triangleTone']);
const noBell=detect('bell',['triangleTone','rattle','drum']);
const afterSignal={...source('rattle',instruments,'Послушай сигнал целиком и покажи инструмент.'),reference:['rattle']};
const withVoice=(r,id,text)=>({...r,clips:['instruction:'+id],support:text});
const chooseBall=withVoice(actions('basket',[step('ball','ball','car','bear')],'Выбери мяч.'),'ball','Выбери мяч.');
const chooseRed=withVoice(actions('basket',[step('ball','ball','ball-blue','car')],'Выбери красный мяч.'),'red-ball','Выбери красный мяч.');
const chooseCup=withVoice(actions('basket',[step('cup','cup','apple','bear')],'Выбери чашку.'),'cup','Выбери чашку.');
const basket=withVoice(actions('bear',[{...step('basket','basket','box','shelf'),result:'bear-in-basket'}],'Положи медвежонка в корзину.'),'bear-basket','Положи медвежонка в корзину.');
const shelve=withVoice(actions('car',[{...step('shelf','shelf','basket','box'),result:'car-on-shelf'}],'Поставь машинку на полку.'),'car-shelf','Поставь машинку на полку.');
const open=withVoice(actions('box',[step('open-box','open-box','shelf','tray'),{...step('apple','apple','bear','cup'),result:'apple-in-box'}],'Открой коробку и положи в неё яблоко.'),'apple-box','Сначала открой коробку. Затем положи в неё яблоко.');
const bellBasket=withVoice(actions('bell',[step('open-box','open-box','basket','cup'),{...step('bell','bell','bear','apple'),result:'bell-in-box'}],'Открой коробку и положи в неё колокольчик.'),'bell-box','Сначала открой коробку. Затем положи в неё колокольчик.');
export {source,compare,sequence,detect,bells,cats,rainfall,bellDrum,drumBell,reversed,contains,chooseBall,chooseRed,chooseCup,basket,shelve,open,bellBasket};
export const forest=moduleLessons(3,[
 [[s('На первой ветке звенит колокольчик. Послушаем и посмотрим на источник.',bells),s('Луми слышит мяуканье. В лесной коллекции есть и голос кошки.',cats),s('У окна послышался дождь. Луми узнаёт этот шум.',rainfall)],t('Голос животного',cats),t('Знакомый инструмент',bells),t('Звук у домика',door),t('Звуки природы',rainfall),t('Голоса леса',source('dog',animals),source('paper',household),source('bird',natural),source('rattle',instruments))],
 [[s('Послушаем, как отличаются колокольчик и музыкальный треугольник.',triangle),s('У барабана и погремушки разные голоса. Луми сравнивает их.',compare(['drum','rattle'])),s('Дождь и ручей оба звучат как вода. Послушаем с паузой.',forestWater)],t('Знакомые музыкальные звуки',triangle),t('Похожий на образец',matchEcho),t('Одинаково или по-разному?',compare(['rattle','rattle']),compare(['drum','rattle'])),t('Дождь и ручей',forestWater),t('Лесное эхо',triangle,compare(['rain','stream']),source('drum',instruments))],
 [[s('Сначала колокольчик, потом барабан. Между ними пауза.',bellDrum),s('Луми показывает два инструмента в том же порядке, в каком они прозвучали.',bellDrum),s('Те же звуки можно услышать в обратном порядке.',drumBell)],t('Первый из двух',firstBell),t('Второй из двух',secondDrum),t('Две карточки',bellDrum),t('Услышь другой порядок',reversed),t('Поющие дорожки',bellDrum,drumBell,twoOther)],
 [[s('Сначала Луми знакомится со звоном колокольчика.',bells),s('В цепочке звуков Луми ищет один знакомый звон.',canFind),s('Иногда знакомый звук в цепочке не встречается.',noBell)],t('Есть ли колокольчик?',contains),t('Цепочка из трёх',canFind),t('Кто подал сигнал?',afterSignal),t('Проверим ещё раз',noBell),t('Охота за звуками',detect('drum',['rattle','triangleTone']),detect('rattle',['bell','rattle','drum']),detect('triangleTone',['triangleTone','bell','rattle']))],
 [[s('Луми выслушивает просьбу выбрать красный мяч и показывает его.',chooseRed),s('Луми слышит, куда нужно отнести медвежонка.',basket),s('Иногда сначала нужно открыть коробку, а затем что-то положить.',open)],t('Назови без слов',chooseBall),t('Доставка игрушки',basket),t('Цвет мяча',chooseRed),t('Два связанных шага',open),t('Почта поющего леса',chooseCup,shelve,bellBasket)],
 [[s('Луми узнаёт звон и находит инструмент.',bells),s('Дождь и ручей звучат по-разному.',compare(['rain','stream'])),s('Теперь Луми слушает короткое поручение от лесных жителей.',shelve)],t('Кто звучал?',source('duck',animals)),t('Сравни две записи',compare(['bell','triangleTone'])),t('Два сигнала',drumBell),t('Послушай поручение',shelve),t('Большой концерт леса',rainfall,matchEcho,twoOther,chooseRed)],
]);
