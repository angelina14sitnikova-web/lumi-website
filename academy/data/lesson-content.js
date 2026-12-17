import { valley as literacy56Valley } from './literacy56/valley.js';
import { detectives as literacy56Detectives } from './literacy56/detectives.js';
import { kingdom as literacy56Kingdom } from './literacy56/kingdom.js';
import { islands as literacy56Islands } from './literacy56/islands.js';
import { observatory as literacy56Observatory } from './literacy56/observatory.js';
import { palace as literacy56Palace } from './literacy56/palace.js';
import { forest as literacy56Forest } from './literacy56/forest.js';
import { temple as memory45temple } from './memory45/temple.js';
import { railway as memory45railway } from './memory45/railway.js';
import { music as memory45music } from './memory45/music.js';
import { forest as memory45forest } from './memory45/forest.js';
import { palace as memory45palace } from './memory45/palace.js';
import { valley as islandValley } from './memory45/valley.js';
import { palace } from './logic45/palace.js';
import { lab } from './logic45/lab.js';
import { mosaic as emeraldMosaic } from './logic45/mosaic.js';
import { tower } from './logic45/tower.js';
import { patterns as emeraldPatterns } from './logic45/patterns.js';
import { collections } from './logic45/collections.js';
import { observatory } from './logic45/observatory.js';
import {palaceLessons as crystalPalace} from './literacy45/palace.js';
import {theatreLessons as crystalTheatre} from './literacy45/theatre.js';
import {labLessons as crystalLab} from './literacy45/lab.js';
import {caveLessons as crystalCave} from './literacy45/cave.js';
import {stationLessons as crystalStation} from './literacy45/station.js';
import {forestLessons as crystalForest} from './literacy45/forest.js';
import { storycastle as speech45Castle } from "./speech45/storycastle.js";
import { islands as speech45Islands } from "./speech45/islands.js";
import { meetings as speech45Meetings } from "./speech45/meetings.js";
import { theatre as speech45Theatre } from "./speech45/theatre.js";
import { factory as speech45Factory } from "./speech45/factory.js";
import { palace as speech45Palace } from "./speech45/palace.js";
import { mirrors as speech45Mirrors } from './speech45/mirrors.js';
import { garden as speech45Garden } from './speech45/garden.js';
import { masters as speech45Masters } from "./speech45/masters.js";
import { town as speech45Town } from './speech45/town.js';
import { library as speechLibrary } from './speech34/library.js';
import { stories as speechStories } from './speech34/stories.js';
import { theatre as speechTheatre } from './speech34/theatre.js';
import { talk as speechTalk } from './speech34/talk.js';
import { train as speechTrain } from './speech34/train.js';
import { village as speechVillage } from './speech34/village.js';
import { actions as speechActions } from './speech34/actions.js';
import { parts as speechParts } from './speech34/parts.js';
import { traits as speechTraits } from './speech34/traits.js';
import { town as speechTown } from './speech34/town.js';
import { academy as logicAcademy } from './logic34/academy.js';
import { railway as logicRailway } from './logic34/railway.js';
import { castle as logicCastle } from './logic34/castle.js';
import { detectives as logicDetectives } from './logic34/detectives.js';
import { garden as logicGarden } from './logic34/garden.js';
import { factory as logicFactory } from './logic34/factory.js';
import { museum } from './logic34/museum.js';
import { comparisonLessons } from './comparison-3-4.js';

import { colorLessons } from './colors-3-4.js';

import { colorWorldLessons } from './color-world-3-4.js';
import { sizeLessons } from './sizes-3-4.js';

import { dimensionsLessons } from './dimensions-3-4.js';
import { shapesLessons } from './shapes-3-4.js';

import { shapeWorldLessons } from './shape-world-3-4.js';
import { quantityLessons } from './quantity-3-4.js';

import { finalLessons } from './final-3-4.js';

import { properties } from './math45/properties.js';

import { countFive } from './math45/counting.js';
import { quantityNumber } from './math45/quantity.js';
import { ordinal } from './math45/ordinal.js';
import { geometry, mosaic } from './math45/geometry.js';
import { magnitude } from './math45/magnitude.js';
import { routes } from './math45/routes.js';
import { calendar } from './math45/calendar.js';
import { journey } from './math45/journey.js';

import { countTen } from './math56/counting.js';

import { digitLow, digitHigh } from './math56/digits.js';

import { orderTen } from './math56/order.js';
import { comparing, unitHouses } from './math56/groups.js';

import { geometry56 } from './math56/geometry.js';

import { measurement } from './math56/measure.js';

import { spatial56 } from './math56/spatial.js';

import { time56 } from './math56/time.js';

// Add completed scene and practice definitions by their permanent lesson IDs.
import { numberPortals } from './math67/numbers.js';
import { numberHouses } from './math67/parts.js';
import { addition, subtraction } from './math67/arithmetic.js';
import { detectives } from './math67/stories.js';
import { engineering } from './math67/engineering.js';
import { geometry67 } from './math67/geometry.js';
import { spatial67 } from './math67/spatial.js';
import { time67 } from './math67/time.js';
import { workshop67 } from './math67/workshop.js';
import { observers } from './memory34/observers.js';
import { castle } from './memory34/castle.js';
import { valley } from './memory34/valley.js';
import { railway } from './memory34/railway.js';
import { town } from './memory34/town.js';
import { island } from './memory34/island.js';

import { valley45 } from './writing45/valley.js';
import { garden45 } from './writing45/garden.js';
import { castle45 } from './writing45/castle.js';
import { maps45 } from './writing45/maps.js';
import { palace45 } from './writing45/palace.js';
import { makers45 } from './writing45/makers.js';
import { makers } from './writing34/makers.js';
import { garden } from './writing34/garden.js';
import { pencils } from './writing34/pencils.js';
import { clouds } from './writing34/clouds.js';
import { patterns } from './writing34/patterns.js';
import { artists } from './writing34/artists.js';

import { forest } from './literacy34/forest.js';
import { city } from './literacy34/city.js';

import { echo as literacyEcho } from './literacy34/echo.js';

import { rhythm as literacyRhythm } from './literacy34/rhythm.js';

import { island as literacyIsland } from './literacy34/island.js';

const listeningLessons = Object.fromEntries(Object.entries({forest,city,echo:literacyEcho,rhythm:literacyRhythm,island:literacyIsland}).flatMap(([world,program]) =>
  Object.entries(program.lessons).map(([id, lesson]) => [
    id, { ...lesson, format: 'literacy34', world,
      practice: lesson.practice.map(task => ({ ...task, activity: task.kind, kind: 'literacy34' })) },
  ])));

import { town56 } from './speech56/town.js';

import { mirrors56 } from './speech56/mirrors.js';

import { factory56 } from './speech56/factory.js';

import { castle56 } from './speech56/castle.js';

import { theatre56 } from './speech56/theatre.js';

import { dialogue56 } from './speech56/dialogue.js';

import { museum56 } from './speech56/museum.js';

import { gallery56 } from './speech56/gallery.js';

import { island56 } from './speech56/island.js';

import { palace56 } from './speech56/palace.js';

import { research } from './logic56/research.js';
import { archive } from './logic56/archive.js';
import { valley as logic56Valley } from './logic56/valley.js';
import { mechanisms as logic56Mechanisms } from './logic56/mechanisms.js';
import { mosaics as logic56Mosaics } from './logic56/mosaics.js';
import { inventions as logic56Inventions } from './logic56/inventions.js';
import { palace as logic56Palace } from './logic56/palace.js';

import {island as memory56Island} from './memory56/island.js';
import {valley as memory56Valley} from './memory56/valley.js';
import {station as memory56Station} from './memory56/station.js';
import {vault as memory56Vault} from './memory56/vault.js';
import {wind as memory56Wind} from './memory56/wind.js';
import {library as memory56Library} from './memory56/library.js';
import {lighthouse as memory56Lighthouse} from './memory56/lighthouse.js';

import {hands as writing56Hands} from './writing56/hands.js';
import {roads as writing56Roads} from './writing56/roads.js';
import {curves as writing56Curves} from './writing56/curves.js';
import {shapes as writing56Shapes} from './writing56/shapes.js';
import {maps as writing56Maps} from './writing56/maps.js';
import {ornaments as writing56Ornaments} from './writing56/ornaments.js';
import {academy as writing56Academy} from './writing56/academy.js';

import {kingdom as speech67Kingdom} from './speech67/words.js';
import {factory as speech67Factory} from './speech67/formation.js';
import {grammar as speech67Grammar} from './speech67/grammar.js';
import {voiceTheatre as speech67Theatre} from './speech67/voice-theatre.js';
import {conversations as speech67Dialogue} from './speech67/dialogue.js';
import {observations as speech67Observatory} from './speech67/observatory.js';
import {stories as speech67Narrative} from './speech67/archipelago.js';
import {retelling as speech67Retelling} from './speech67/archive.js';
import {storytellers as speech67Authors} from './speech67/storytellers.js';

import {firstWorld as literacy67Messages} from './literacy67/messages.js';

import {secondWorld as literacy67Nebula} from './literacy67/nebula.js';

import {thirdWorld as literacy67Rhythm} from './literacy67/rhythm.js';

import {symbolsWorldLessons} from './literacy67/symbols.js';
import {consonantWorld} from './literacy67/empire.js';
import {railwayWorld} from './literacy67/railway.js';
import {wordWorld} from './literacy67/city.js';
import {bookWorld} from './literacy67/library.js';
import {finaleWorld} from './literacy67/citadel.js';

import {garden as logic67Garden} from './logic67/garden.js';
import {valley as logic67Valley} from './logic67/valley.js';
import {workshop as logic67Workshop} from './logic67/workshop.js';
import {castle as logic67Castle} from './logic67/castle.js';
import {mirror as logic67Mirror} from './logic67/mirror.js';
import {lab as logic67Lab} from './logic67/lab.js';
import {observatory as logic67Observatory} from './logic67/observatory.js';

import {attentionGarden} from './memory67/garden.js';
import {changingCity} from './memory67/city.js';
import {disappearingGallery} from './memory67/gallery.js';
import {soundValley} from './memory67/sounds.js';
import {storyLibrary} from './memory67/library.js';
import {memoryObservatory} from './memory67/observatory.js';

import { motors as writing671 } from './writing67/motors.js';
import { lines as writing672 } from './writing67/lines.js';
import { grids as writing673 } from './writing67/grids.js';
import { ornaments as writing674 } from './writing67/ornaments.js';
import { gallery as writing675 } from './writing67/gallery.js';
import { signs as writing676 } from './writing67/signs.js';
import { academy as writing677 } from './writing67/academy.js';

export const lessonContent = {
  ...writing671,
  ...writing672,
  ...writing673,
  ...writing674,
  ...writing675,
  ...writing676,
  ...writing677,
  ...attentionGarden,
  ...changingCity,
  ...disappearingGallery,
  ...soundValley,
  ...storyLibrary,
  ...memoryObservatory,
  ...logic67Garden,
  ...logic67Valley,
  ...logic67Workshop,
  ...logic67Castle,
  ...logic67Mirror,
  ...logic67Lab,
  ...logic67Observatory,
  ...symbolsWorldLessons,
  ...consonantWorld,
  ...railwayWorld,
  ...wordWorld,
  ...bookWorld,
  ...finaleWorld,
  ...literacy67Rhythm,
  ...literacy67Nebula,
  ...literacy67Messages,
  ...speech67Kingdom,
  ...speech67Factory,
  ...speech67Grammar,
  ...speech67Theatre,
  ...speech67Dialogue,
  ...speech67Observatory,
  ...speech67Narrative,
  ...speech67Retelling,
  ...speech67Authors,
  ...writing56Hands,
  ...writing56Roads,
  ...writing56Curves,
  ...writing56Shapes,
  ...writing56Maps,
  ...writing56Ornaments,
  ...writing56Academy,

  ...memory56Island,
  ...memory56Valley,
  ...memory56Station,
  ...memory56Vault,
  ...memory56Wind,
  ...memory56Library,
  ...memory56Lighthouse,
  ...research,
  ...archive,
  ...logic56Valley,
  ...logic56Mechanisms,
  ...logic56Mosaics,
  ...logic56Inventions,
  ...logic56Palace,
  ...palace56,
  ...island56,
  ...gallery56,
  ...museum56,
  ...dialogue56,
  ...theatre56,
  ...castle56,
  ...factory56,
  ...mirrors56,
  ...town56,
  ...valley45,
  ...garden45,
  ...castle45,
  ...maps45,
  ...palace45,
  ...makers45,
  ...islandValley,
  ...memory45temple,
  ...memory45railway,
  ...memory45music,
  ...memory45forest,
  ...memory45palace,
  ...observatory,
  ...palace,
  ...lab,
  ...emeraldMosaic,
  ...tower,
  ...emeraldPatterns,
  ...collections, ...speech45Town, ...speech45Masters, ...speech45Garden, ...speech45Mirrors, ...speech45Palace, ...speech45Factory, ...speech45Theatre, ...speech45Meetings, ...speech45Islands, ...speech45Castle, ...speechLibrary, ...speechStories, ...speechTheatre, ...speechTalk, ...speechTrain, ...speechVillage, ...speechActions, ...speechParts, ...speechTraits, ...speechTown, ...logicAcademy, ...logicRailway, ...logicCastle, ...logicDetectives, ...logicGarden, ...logicFactory, ...museum, ...listeningLessons, ...crystalForest,
  ...literacy56Forest, ...literacy56Valley, ...literacy56Detectives, ...literacy56Kingdom, ...literacy56Islands, ...literacy56Observatory, ...literacy56Palace, ...crystalStation, ...crystalCave, ...crystalLab, ...crystalTheatre, ...crystalPalace, ...makers, ...garden, ...pencils, ...clouds, ...patterns, ...artists, ...observers, ...castle, ...valley, ...railway, ...town, ...island, ...comparisonLessons, ...colorLessons, ...colorWorldLessons, ...sizeLessons, ...dimensionsLessons, ...shapesLessons, ...shapeWorldLessons, ...quantityLessons, ...finalLessons, ...properties, ...countFive, ...quantityNumber, ...ordinal, ...geometry, ...mosaic, ...magnitude, ...routes, ...calendar, ...journey, ...countTen, ...digitLow, ...digitHigh, ...orderTen, ...comparing, ...unitHouses, ...geometry56, ...measurement, ...spatial56, ...time56, ...numberPortals, ...numberHouses, ...addition, ...subtraction, ...detectives, ...engineering, ...geometry67, ...spatial67, ...time67, ...workshop67 };
