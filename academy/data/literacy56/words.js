// Фонетические примеры заданы вручную. IPA описывает нормативное произношение.
const soundRows = [
 ['a','а','a','vowel'],['o','о','o','vowel'],['u','у','u','vowel'],['i','и','i','vowel'],
 ['e','э','e','vowel'],['ɨ','ы','y','vowel'],
 ['m','м','m','hard'],['mʲ','м’','m-soft','soft'],['l','л','l','hard'],['lʲ','л’','l-soft','soft'],
 ['n','н','n','hard'],['nʲ','н’','n-soft','soft'],['s','с','s','hard'],['ʂ','ш','sh','hard'],
 ['k','к','k','hard'],['kʲ','к’','k-soft','soft'],['t','т','t','hard'],['tʲ','т’','t-soft','soft'],
 ['d','д','d','hard'],['r','р','r','hard'],['b','б','b','hard'],['x','х','kh','hard'],
 ['p','п','p','hard'],['j','й','j','soft'],['tɕ','ч','ch','soft'],
];
export const sounds = Object.fromEntries(soundRows.map(([id,label,recording,category])=>
 [id,{id,label,audio:'sample:'+recording,category}]));
const rows = [
 ['мак','poppy','mak','m a k','мак',1],
 ['дом','house','dom','d o m','дом',1],
 ['кот','cat','kot','k o t','кот',1],
 ['кит','whale','kʲit','kʲ i t','кит',1],
 ['мел','chalk','mʲel','mʲ e l','мел',1],
 ['сом','som','som','s o m','сом',1],
 ['нос','nose','nos','n o s','нос',1],
 ['лук','onion','luk','l u k','лук',1],
 ['люк','hatch','lʲuk','lʲ u k','люк',1],
 ['лак','varnish','lak','l a k','лак',1],
 ['лес','forest','lʲes','lʲ e s','лес',1],
 ['нить','thread','nʲitʲ','nʲ i tʲ','нить',1],
 ['нёс','carry','nʲɵs','nʲ o s','нёс',1],
 ['рот','mouth','rot','r o t','рот',1],
 ['сок','juice','sok','s o k','сок',1],
 ['суп','soup','sup','s u p','суп',1],
 ['сыр','cheese','sɨr','s ɨ r','сыр',1],
 ['мост','bridge','most','m o s t','мост',1],
 ['мышь','mouse','mɨʂ','m ɨ ʂ','мышь',1],
 ['шар','balloon','ʂar','ʂ a r','шар',1],
 ['лист','leaf','lʲist','lʲ i s t','лист',1],
 ['лом','crowbar','lom','l o m','лом',1],
 ['аист','stork','ˈaɪst','a ɪ s t','а ист',1],
 ['утка','duck','ˈutkə','u t k ə','у тка',1],
 ['мама','adult','ˈmamə','m a m ə','ма ма',1],
 ['рыба','fish','ˈrɨbə','r ɨ b ə','ры ба',1],
 ['луна','moon','lʊˈna','l ʊ n a','лу на',2],
 ['кошка','cat','ˈkoʂkə','k o ʂ k ə','ко шка',1],
 ['машина','car','mɐˈʂɨnə','m ɐ ʂ ɨ n ə','ма ши на',2],
 ['малина','raspberry','mɐˈlʲinə','m ɐ lʲ i n ə','ма ли на',2],
 ['облако','cloud','ˈobləkə','o b l ə k ə','о бла ко',1],
 ['самолёт','plane','səmɐˈlʲɵt','s ə m ɐ lʲ o t','са мо лёт',3],
 ['угол','corner','ˈuɡəl','u ɡ ə l','у гол',1],
 ['уголь','coal','ˈuɡəlʲ','u ɡ ə lʲ','у голь',1],
 ['брат','brother','brat','b r a t','брат',1],
 ['брать','take','bratʲ','b r a tʲ','брать',1],
 ['шишка','cone','ˈʂɨʂkə','ʂ ɨ ʂ k ə','ши шка',1],
 ['книга','book','ˈknʲiɡə','k nʲ i ɡ ə','кни га',1],
 ['сумка','bag','ˈsumkə','s u m k ə','су мка',1],
];
const extraVowels = new Set(['ɪ','ə','ʊ','ɐ']);
export const words = Object.fromEntries(rows.map(([spelling,art,ipa,segments,syllables,stress])=>{
  const id='word:'+spelling;
  const pronunciation=segments.split(' ');
  const syllableSequence=syllables.split(' ');
  const consonants=pronunciation.flatMap((sound,index)=>{
    const category=sounds[sound]?.category;
    return category==='vowel'||extraVowels.has(sound)?[]:[{index,hardness:category==='soft'?'soft':'hard'}];
  });
  const soundCategories=pronunciation.map((sound,index)=>consonants.find(entry=>entry.index===index)?.hardness??'vowel');
  return [id,{id,spelling,art,ipa,audio:id,sounds:pronunciation,first:pronunciation[0],last:pronunciation.at(-1),
    middle:pronunciation.length===3?pronunciation[1]:null,soundCount:pronunciation.length,syllableSequence,
    syllables:syllableSequence.length,stress,consonants,soundCategories,review:'Редакторская транскрипция, без автоматического вывода из написания.'}];
}));
