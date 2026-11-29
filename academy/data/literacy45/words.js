// Среднерусское нормативное произношение. Звуковые признаки заданы вручную.
const rows=[
 ['дом','house',1,'dom',['d','o','m'],1,'om'],
 ['кот','cat',1,'kot',['k','o','t'],1,'ot'],
 ['рот','mouth',1,'rot',['r','o','t'],1,'ot'],
 ['сом','som',1,'som',['s','o','m'],1,'om'],
 ['мяч','ball',1,'mʲætɕ',['mʲ','a','tɕ'],1,'atɕ'],
 ['мама','adult',1,'ˈmamə',['m','a','m','ə'],2,'amə'],
 ['мак','poppy',1,'mak',['m','a','k'],1,'ak'],
 ['бак','bucket',1,'bak',['b','a','k'],1,'ak'],
 ['машина','car',3,'mɐˈʂɨnə',['m','ɐ','ʂ','ɨ','n','ə'],3,'ɨnə'],
 ['сок','juice',1,'sok',['s','o','k'],1,'ok'],
 ['суп','soup',1,'sup',['s','u','p'],1,'up'],
 ['кит','whale',1,'kʲit',['kʲ','i','t'],1,'it'],
 ['мишка','bear',1,'ˈmʲiʂkə',['mʲ','i','ʂ','k','ə'],2,'iʂkə'],
 ['шишка','cone',1,'ˈʂɨʂkə',['ʂ','ɨ','ʂ','k','ə'],2,'iʂkə'],
 ['ложка','spoon',1,'ˈloʂkə',['l','o','ʂ','k','ə'],2,'oʂkə'],
 ['кошка','cat',1,'ˈkoʂkə',['k','o','ʂ','k','ə'],2,'oʂkə'],
 ['дверь','door',2,'dvʲerʲ',['d','vʲ','e','rʲ'],1,'erʲ'],
 ['черепаха','turtle',5,'tɕɪrʲɪˈpaxə',['tɕ','ɪ','rʲ','ɪ','p','a','x','ə'],4,'axə'],
 ['самолёт','plane',5,'səmɐˈlʲɵt',['s','ə','m','ɐ','lʲ','o','t'],3,'ot'],
 ['велосипед','bike',7,'vʲɪləsʲɪˈpʲet',['vʲ','ɪ','l','ə','sʲ','ɪ','pʲ','e','t'],4,'et'],
 ['слон','elephant',2,'slon',['s','l','o','n'],1,'on'],
 ['бабочка','butterfly',1,'ˈbabətɕkə',['b','a','b','ə','tɕ','k','ə'],3,'abətɕkə'],
 ['нос','nose',1,'nos',['n','o','s'],1,'os'],
 ['нога','leg',3,'nɐˈɡa',['n','ɐ','ɡ','a'],2,'a'],
 ['аист','stork',0,'ˈaɪst',['a','ɪ','s','t'],2,'aɪst'],
 ['утка','duck',0,'ˈutkə',['u','t','k','ə'],2,'utkə'],
 ['иглы','needles',0,'ˈiɡlɨ',['i','ɡ','l','ɨ'],2,'iɡlɨ'],
 ['облако','cloud',0,'ˈobləkə',['o','b','l','ə','k','ə'],3,'obləkə'],
 ['мыло','soap',1,'ˈmɨlə',['m','ɨ','l','ə'],2,'ɨlə'],
 ['сумка','bag',1,'ˈsumkə',['s','u','m','k','ə'],2,'umkə'],
 ['ухо','ear',0,'ˈuxə',['u','x','ə'],2,'uxə'],
 ['лук','onion',1,'luk',['l','u','k'],1,'uk'],
 ['люк','hatch',1,'lʲuk',['lʲ','u','k'],1,'uk'],
 ['нёс','carry',1,'nʲɵs',['nʲ','o','s'],1,'os'],
 ['мал','small',1,'mal',['m','a','l'],1,'al'],
 ['мял','crumple',1,'mʲal',['mʲ','a','l'],1,'al'],
 ['том','book',1,'tom',['t','o','m'],1,'om'],
 ['коза','goat',3,'kɐˈza',['k','ɐ','z','a'],2,'a'],
 ['коса','braid',3,'kɐˈsa',['k','ɐ','s','a'],2,'a'],
 ['шок','surprise',1,'ʂok',['ʂ','o','k'],1,'ok'],
];
const vowels=new Set(['a','o','u','e','i','ɨ','ə','ɐ','ɪ']);
const alwaysSoft=new Set(['j','tɕ','ɕː']);
export const lexicon=Object.fromEntries(rows.map(([spelling,art,stress,ipa,sounds,syllables,rhyme])=>{
 const id='word:'+spelling;
 const consonants=sounds.flatMap((sound,index)=>vowels.has(sound)?[]:[{index,soft:sound.endsWith('ʲ')||alwaysSoft.has(sound)}]);
 return [id,Object.freeze({id,spelling,art,audio:id,stress,ipa,sounds,first:sounds[0],last:sounds.at(-1),consonants,
  syllables,rhythm:Array.from({length:syllables},(_,i)=>i),rhyme})];
}));
export const sameRhyme = (a,b) => a!==b&&lexicon[a]?.rhyme===lexicon[b]?.rhyme&&Boolean(lexicon[a]);
export const wordsStartingWith = (signal, options) => options.filter(id=>lexicon[id]?.first===signal);
export const wordsWithSound = (signal, options) => options.filter(id=>lexicon[id]?.sounds.includes(signal));
