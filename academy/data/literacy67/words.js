const soundRows = [
  ['a','а','vowel'], ['o','о','vowel'], ['u','у','vowel'], ['i','и','vowel'], ['y','ы','vowel'], ['e','э','vowel'],
  ['m','м','hard','voiced'], ['m-soft','м’','soft','voiced'],
  ['n','н','hard','voiced'], ['n-soft','н’','soft','voiced'],
  ['l','л','hard','voiced'], ['l-soft','л’','soft','voiced'], ['r','р','hard','voiced'],
  ['b','б','hard','voiced'], ['p','п','hard','voiceless'],
  ['v','в','hard','voiced'], ['f','ф','hard','voiceless'],
  ['g','г','hard','voiced'], ['k','к','hard','voiceless'], ['k-soft','к’','soft','voiceless'],
  ['d','д','hard','voiced'], ['t','т','hard','voiceless'], ['t-soft','т’','soft','voiceless'],
  ['zh','ж','hard','voiced'], ['sh','ш','hard','voiceless'],
  ['z','з','hard','voiced'], ['s','с','hard','voiceless'],
  ['ch','ч','soft','voiceless'], ['shch','щ','soft','voiceless'], ['j','й','soft','voiced'],
  ['ts','ц','hard','voiceless'], ['kh','х','hard','voiceless'],
  ['near-a','приближается к а','vowel'], ['reduced','безударный гласный','vowel'],
];

export const sounds = Object.fromEntries(soundRows.map(([id, label, category, voicing]) =>
  [id, {id, label, category, voicing: voicing ?? null}]));

export const voicingPairs = [['b','p'], ['v','f'], ['g','k'], ['d','t'], ['zh','sh'], ['z','s']];
export const hardnessPairs = [['m','m-soft'], ['n','n-soft'], ['l','l-soft'], ['k','k-soft'], ['t','t-soft']];

// The underlying phoneme sequence, broad phonetic transcription and preschool
// tokens are specified independently. Reduction is recorded separately.
const rows = [
  ['мак','цветок с крупными лепестками','poppy','mak','[mak]','m a k','мак',1],
  ['рак','животное с клешнями','crab','rak','[rak]','r a k','рак',1],
  ['дом','здание, где живут','house','dom','[dom]','d o m','дом',1],
  ['том','одна книга из собрания','book','tom','[tom]','t o m','том',1],
  ['кот','самец домашней кошки','cat','kot','[kot]','k o t','кот',1],
  ['кит','крупное морское млекопитающее','whale','kʲit','[kʲit]','k-soft i t','кит',1],
  ['лук','овощ с луковицей','onion','luk','[ɫuk]','l u k','лук',1],
  ['люк','проём с крышкой','hatch','lʲuk','[lʲuk]','l-soft u k','люк',1],
  ['мяч','круглый предмет для игры','ball','mʲat͡ɕ','[mʲæt͡ɕ]','m-soft a ch','мяч',1],
  ['мел','палочка для рисования на доске','chalk','mʲel','[mʲeɫ]','m-soft e l','мел',1],
  ['нос','часть лица','nose','nos','[nos]','n o s','нос',1],
  ['нить','тонкая длинная прядь','thread','nʲitʲ','[nʲitʲ]','n-soft i t-soft','нить',1],
  ['сок','напиток из плодов','juice','sok','[sok]','s o k','сок',1],
  ['сом','пресноводная рыба с усами','fish','som','[som]','s o m','сом',1],
  ['суп','жидкое первое блюдо','soup','sup','[sup]','s u p','суп',1],
  ['сыр','продукт из молока','cheese','sɨr','[sɨr]','s y r','сыр',1],
  ['шар','круглый объёмный предмет','balloon','ʂar','[ʂar]','sh a r','шар',1],
  ['жар','сильное тепло','fire','ʐar','[ʐar]','zh a r','жар',1],
  ['жук','насекомое с жёсткими надкрыльями','beetle','ʐuk','[ʐuk]','zh u k','жук',1],
  ['зал','большая комната','theatre','zal','[zaɫ]','z a l','зал',1],
  ['сад','место, где выращивают растения','garden','sad','[sat]','s a t','сад',1],
  ['дуб','крупное дерево с желудями','oak','dub','[dup]','d u p','дуб',1],
  ['мост','сооружение для перехода через препятствие','bridge','most','[most]','m o s t','мост',1],
  ['слон','крупное животное с хоботом','elephant','slon','[sɫon]','s l o n','слон',1],
  ['коса','переплетённые пряди волос','braid','kosa','[kɐˈsa]','k near-a s a','ко са',2],
  ['коза','домашнее животное с рогами','goat','koza','[kɐˈza]','k near-a z a','ко за',2],
  ['сосна','хвойное дерево с длинными иголками','pine','sosna','[sɐˈsna]','s near-a s n a','со сна',2],
  ['бочка','круглая ёмкость для хранения','barrel','bot͡ɕka','[ˈbot͡ɕkə]','b o ch k reduced','бо чка',1],
  ['почка','зачаток листа или цветка на ветке','bud','pot͡ɕka','[ˈpot͡ɕkə]','p o ch k reduced','по чка',1],
];
const flexible = new Set(['коса','коза','сосна','бочка','почка','дуб','сад']);

export const words = Object.fromEntries(rows.map(([spelling, meaning, art, phonemeModel, pronunciation, sequence, syllables, stress]) => {
  const preschoolModel = sequence.split(' ');
  const syllableModel = syllables.split(' ');
  return [spelling,{
    spelling, lemma: spelling, meaning, letters: [...spelling], letterCount: [...spelling].length,
    phonemeModel: '/' + phonemeModel + '/', pronunciation, preschoolModel,
    soundCount: preschoolModel.length, syllableModel, stressIndex: stress - 1,
    syllableCount: syllableModel.length, art, audio: spelling,
    consonants: preschoolModel.flatMap((id, index) => {
      const sound = sounds[id];
      return sound.category === 'vowel' ? [] : [{index, hardness: sound.category, voicing: sound.voicing}];
    }),
    uses: flexible.has(spelling) ? ['position','syllables','stress'] :
      ['position','syllables','stress','soundScheme','reading'],
  }];
}));

export function positions(word, sound) {
  return word.preschoolModel.flatMap((id, i) => id === sound ? [i] : []);
}

export function scheme(word) {
  return word.preschoolModel.map(id => sounds[id].category);
}
