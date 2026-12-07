const gramota = (word) => 'https://gramota.ru/poisk?mode=slovari&query=' + encodeURIComponent(word);
const noun = (lemma, stress, art, categories, gender) => ({
  lemma, stress, art, categories, gender, source: gramota(lemma),
});
export const categories = {
  fruit: {label: 'фрукты', art: 'apple'},
  furniture: {label: 'мебель', art: 'chair'},
  clothes: {label: 'одежда', art: 'jacket'},
  dishes: {label: 'посуда', art: 'cup'},
  tools: {label: 'инструменты', art: 'hammer67'},
  transport: {label: 'транспорт', art: 'bus67'},
  ground: {label: 'наземный транспорт', art: 'road', parent: 'transport'},
  air: {label: 'воздушный транспорт', art: 'plane67', parent: 'transport'},
  water: {label: 'водный транспорт', art: 'ship67', parent: 'transport'},
};
export const words = {
  apple: noun('яблоко','я́блоко','apple',['fruit'],'neuter'),
  pear: noun('груша','гру́ша','pear',['fruit'],'feminine'),
  plum: noun('слива','сли́ва','plum',['fruit'],'feminine'),
  banana: noun('банан','бана́н','banana',['fruit'],'masculine'),
  chair: noun('стул','стул','chair',['furniture'],'masculine'),
  table: noun('стол','стол','table',['furniture'],'masculine'),
  sofa: noun('диван','дива́н','sofa',['furniture'],'masculine'),
  cupboard: noun('шкаф','шкаф','cupboard',['furniture'],'masculine'),
  dress: noun('платье','пла́тье','dress',['clothes'],'neuter'),
  jacket: noun('куртка','ку́ртка','jacket',['clothes'],'feminine'),
  pants: noun('брюки','брю́ки','pants',['clothes'],null),
  sock: noun('носок','носо́к','sock',['clothes'],'masculine'),
  cup: noun('чашка','ча́шка','cup',['dishes'],'feminine'),
  plate: noun('тарелка','таре́лка','plate',['dishes'],'feminine'),
  bowl: noun('миска','ми́ска','bowl',['dishes'],'feminine'),
  pot: noun('кастрюля','кастрю́ля','pot',['dishes'],'feminine'),
  hammer: noun('молоток','молото́к','hammer67',['tools'],'masculine'),
  saw: noun('пила','пила́','saw67',['tools'],'feminine'),
  bus: noun('автобус','авто́бус','bus67',['transport','ground'],'masculine'),
  car: noun('автомобиль','автомоби́ль','car',['transport','ground'],'masculine'),
  plane: noun('самолёт','самолёт','plane67',['transport','air'],'masculine'),
  ship: noun('корабль','кора́бль','ship67',['transport','water'],'masculine'),
};

function meaning(art, label, explanation, example) {
  return {art, label, explanation, example};
}

export const polysemy = {
  handle: {lemma: 'ручка', stress: 'ру́чка', source: gramota('ручка'), meanings: {
    door: meaning('doorhandle67','ручка двери','Часть двери, за которую берутся рукой.','Луми взялся за ручку и открыл дверь.'),
    cup: meaning('cuphandle67','ручка чашки','Часть чашки, за которую её держат.','Мира держит чашку за ручку.'),
    pen: meaning('pen67','ручка для письма','Предмет, которым пишут чернилами.','Лекс написал записку синей ручкой.'),
  }},
  wing: {lemma: 'крыло', stress: 'крыло́', source: gramota('крыло'), meanings: {
    bird: meaning('birdwing67','крыло птицы','Часть тела птицы, которой она машет при полёте.','Птица расправила крыло.'),
    plane: meaning('planewing67','крыло самолёта','Часть самолёта, которая помогает ему держаться в воздухе.','На крыле самолёта нарисована звезда.'),
  }},
  nose: {lemma: 'нос', stress: 'нос', source: gramota('нос'), meanings: {
    person: meaning('nose','нос человека','Часть лица, которой мы чувствуем запахи.','Лекс увидел, как девочка наморщила нос.'),
    ship: meaning('bow67','нос корабля','Передняя часть корабля.','Нос корабля рассекал волну.'),
  }},
};
