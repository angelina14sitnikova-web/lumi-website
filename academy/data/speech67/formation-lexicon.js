const source = word => 'https://gramota.ru/poisk?mode=slovari&query=' + encodeURIComponent(word);
const term = (label, art) => Object.freeze({label, art, dictionary: source(label)});
export const families = {
  forest: {
    base: term('лес','tree'),
    words: [term('лесник','adult'),term('лесной','tree'),term('лесок','sapling67')],
    relation: 'Лесник следит за лесом. Лесной — связанный с лесом. Лесок — небольшой лес.',
  },
  garden: {
    base: term('сад','garden'),
    words: [term('садовник','watering'),term('садовый','flower'),term('садик','sapling67')],
    relation: 'Садовник ухаживает за садом. Садовый — относящийся к саду. Садиком можно назвать небольшой сад.',
  },
  water: {
    base: term('вода','water'),
    words: [term('водный','boat'),term('водичка','cup'),term('подводный','fish')],
    relation: 'Водный связан с водой. Водичка — ласковое название воды. Подводный находится под водой.',
  },
  snow: {
    base: term('снег','winter'),
    words: [term('снежок','snowball67'),term('снежный','winter'),term('снежинка','snowball67')],
    relation: 'Снежинка — частица снега. Снежный день богат снегом. Снежок — небольшая порция снега или лёгкий снег.',
  },
};

export const diminutives = {
  house: {base:term('дом','low67'),forms:[term('домик','low67')]},
  cat: {base:term('кот','cat'),forms:[term('котик','cat')]},
  spoon: {base:term('ложка','spoon'),forms:[term('ложечка','spoon')]},
  cup: {base:term('чашка','cup'),forms:[term('чашечка','cup')]},
  ball: {base:term('мяч','ball'),forms:[term('мячик','ball')]},
  book: {base:term('книга','book'),forms:[term('книжка','book'),term('книжечка','book')]},
  bell: {base:term('колокол','bell'),forms:[term('колокольчик','bell')]},
};

export const professions = {
  builder: {names:[term('строитель','helmet67'),term('строительница','helmet67')], action:'строит дома', art:'low67'},
  teacher: {names:[term('учитель','board67'),term('учительница','board67')], action:'учит детей в школе', art:'book'},
  gardener: {names:[term('садовник','watering'),term('садовница','watering')], action:'ухаживает за растениями в саду', art:'garden'},
  forester: {names:[term('лесник','tree')],action:'следит за порядком в лесу',art:'tree'},
};

export const adjectives = {
  wood: {base:term('дерево','wood'),forms:['деревянный','деревянная','деревянное'], example:'деревянная ложка', art:'spoon'},
  glass: {base:term('стекло','glassy67'),forms:['стеклянный','стеклянная','стеклянное'],example:'стеклянная ваза',art:'glassy67'},
  brick: {base:term('кирпич','brick67'),forms:['кирпичный','кирпичная','кирпичное'],example:'кирпичный дом',art:'low67'},
  forest: {base:term('лес','tree'),forms:['лесной','лесная','лесное'],example:'лесная тропа',art:'road'},
  winter: {base:term('зима','winter'),forms:['зимний','зимняя','зимнее'],example:'зимнее утро',art:'winter'},
  apple: {base:term('яблоко','apple'),forms:['яблочный','яблочная','яблочное'],example:'яблочный сок',art:'apple'},
  pear: {base:term('груша','pear'),forms:['грушевый','грушевая','грушевое'],example:'грушевый сок',art:'pear'},
  plum: {base:term('слива','plum'),forms:['сливовый','сливовая','сливовое'],example:'сливовый сок',art:'plum'},
};
