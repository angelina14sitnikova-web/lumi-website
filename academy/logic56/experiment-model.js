export const apparatus={
  rain:{parameter:'Облако',setting:['Без дождя','Дождь'],results:['Дорожка сухая','Образовалась лужа']},
  lamp:{parameter:'Кнопка',setting:['Отпущена','Нажата'],results:['Лампа выключена','Лампа светится']},
  ball:{parameter:'Направление желоба',setting:['Налево','Направо'],results:['Шарик слева','Шарик справа']},
  incline:{parameter:'Наклон дорожки',setting:['Пологий','Крутой'],results:['Шарик идёт плавно','Шарик идёт быстрее']},
  gate:{parameter:'Заслонка',setting:['Закрыта','Открыта'],results:['Шарик остановится','Шарик пройдёт']},
  water:{parameter:'Бортик желоба',setting:['Ниже слева','Ниже справа'],results:['Вода потечёт налево','Вода потечёт направо']},
  obstacle:{parameter:'Преграда',setting:['Поперёк левой дорожки','Поперёк правой дорожки'],results:['Свободна правая дорожка','Свободна левая дорожка']},
  tower:{parameter:'Опора',setting:['Убрана','Установлена'],results:['Башня упадёт','Башня устоит']},
  aperture:{parameter:'Фигура и отверстие',setting:['Треугольник шире отверстия','Круг такого же размера'],results:['Фигура не пройдёт','Фигура пройдёт']},
  mechanism:{parameter:'Передача',setting:['Шестерёнка снята','Шестерёнка стоит'],results:['Механизм остановится','Механизм заработает']},
  bridge:{parameter:'Длина детали',setting:['Короче пролёта','Достигает обеих опор'],results:['Деталь провалится','Мост готов']},
  key:{parameter:'Форма ключа',setting:['Квадратная','Круглая'],results:['Замок останется закрытым','Замок откроется']},
  box:{parameter:'Размер коробки',setting:['Слишком маленькая','Больше подарка'],results:['Подарок не поместится','Подарок поместится']},
};
export function outcome(kind,setting){
  if(!apparatus[kind]||![0,1].includes(setting))return null;
  switch(kind){
    case 'obstacle':return setting===0?0:1;
    case 'bridge':return [2,4][setting]>=4?1:0;
    case 'aperture':{
      const width=[38,24][setting],opening=26;
      return width<=opening?1:0;
    }
    case 'box':return [25,46][setting]>=37?1:0;
    case 'key':return ['square','circle'][setting]==='circle'?1:0;
    case 'gate':return setting&&1;
    default:return setting;
  }
}
export function investigationAnswer(r,response) {
  if(!Array.isArray(response)||response.length<(r.trials??1)||response.length>12)return false;
  const settings=new Set(), before=new Set();
  for(const entry of response){
    if(!entry||![0,1].includes(entry.guess)||![0,1].includes(entry.setting)||
      outcome(r.apparatus,entry.setting)!==entry.observed||entry.same!==(entry.guess===entry.observed))return false;
    if(r.fixed&&entry.setting!==r.setting)return false;
    settings.add(entry.setting);before.add(entry.observed);
  }
  return (r.goal===undefined||response.some(entry=>entry.observed===r.goal))&&(!r.change||(settings.size>=2&&before.size>=2));
}
export function solutionAnswers(r) {
  const relevant=r.objects.filter(row=>row.reaches&&row.valid);
  if(!relevant.length)return [];
  const best=Math.min(...relevant.map(row=>r.criterion?row[r.criterion]:0));
  return relevant.filter(row=>(r.criterion?row[r.criterion]:0)===best).map(row=>r.objects.indexOf(row));
}
