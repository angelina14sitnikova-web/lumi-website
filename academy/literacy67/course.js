import {el, button} from '../writing/ui.js';
import {isComplete, lessonUrl, moduleStars, programUrl, saveCompletion} from '../course-model.js';
import {acceptsRound} from './model.js';
import {art, assembledLetter, header, soundTokens, syllableTokens, wordBlocks} from './art.js';
import {feedback, openVoice} from './voice.js';
import {sounds} from '../data/literacy67/words.js';

function visibleSample(line) {
  if (line.startsWith('@letter:')) return 'Назовите букву «' + line.slice(8) + '»';
  if (line.startsWith('@blend:')) return 'Плавное слияние в слог «' + line.slice(7) + '»';
  if (line.startsWith('@sound:')) return 'Звук [' + sounds[line.slice(7)].label + ']';
  if (line === '@environment:footsteps') return 'Запись шагов';
  if (line === '@environment:rain') return 'Запись дождя';
  if (line.startsWith('@syllable:')) return 'Слог «' + line.slice(10) + '»';
  if (line.startsWith('@contrast:')) return line.slice(10) + ' (контрольный вариант с изменённым ударением)';
  return line;
}

function control(label, onClick) {
  return button(label, onClick);
}

function showArt(panel, id) {
  const view = art(id);
  if (view) panel.append(view);
}

function showButtonLink(label, href) {
  const link = el('a', 'academy-button', label);
  link.href = href;
  return link;
}

function shuffled(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function startLiteracy67({root, course, module, lesson}) {
  root.classList.add('literacy67', 'ym-hide-content');
  const css = el('link');
  css.rel = 'stylesheet';
  css.href = new URL('./course.css', import.meta.url);
  document.head.append(css);

  const voice = await openVoice(lesson);
  window.addEventListener('pagehide', () => void voice?.dispose(), {once: true});
  const answers = [];
  const banner = header(module, lesson.world);
  const panel = el('section', 'lesson-step literacy67-panel');
  const status = el('p', 'literacy67-status');
  status.setAttribute('role', 'status');
  const audioStatus = el('p', 'literacy67-audio-status');
  audioStatus.setAttribute('role', 'status');
  const volume = el('input');
  volume.id = 'literacy67-volume';
  volume.type = 'range';
  volume.min = '0';
  volume.max = '1';
  volume.step = '.05';
  volume.value = '.65';
  volume.addEventListener('input', () => voice?.setVolume(Number(volume.value)));
  const label = el('label', '', 'Громкость');
  label.htmlFor = volume.id;

  let playHead = 0;
  let playing = false;
  let paused = false;
  const pause = control('Пауза', async () => {
    if (!playing) return;
    if (paused) await voice.resume();
    else await voice.pause();
    paused = !paused;
    pause.textContent = paused ? 'Продолжить' : 'Пауза';
  });
  const stop = control('Остановить звук', clearPlayback);
  const transport = el('div', 'literacy67-controls');
  transport.append(label, volume, pause, stop);

  function clearPlayback() {
    playHead++;
    playing = false;
    paused = false;
    pause.textContent = 'Пауза';
    voice?.stop();
  }

  async function play(lines, onClip) {
    clearPlayback();
    const expected = playHead;
    try {
      if (!voice) throw new Error('Нет записи.');
      playing = true;
      audioStatus.textContent = '';
      for (const [index, line] of lines.entries()) {
        if (expected !== playHead) return {status: 'stopped'};
        const played = await voice.play([line], {onClip: onClip ? () => onClip(index) : undefined});
        if (played.status !== 'finished') return played;
      }
      return {status: 'finished'};
    } catch (error) {
      if (expected === playHead) {
        audioStatus.textContent = error.code === 'muted'
          ? 'Звук выключен. Добавьте громкость или выполните задание со взрослым.'
          : 'Запись недоступна. Можно повторить или выполнить задание со взрослым.';
      }
      return {status: 'unavailable'};
    } finally {
      if (expected === playHead) {
        paused = false;
        playing = false;
        pause.textContent = 'Пауза';
      }
    }
  }

  function show(title) {
    clearPlayback();
    panel.replaceChildren(el('h2', '', title));
    status.textContent = '';
    audioStatus.textContent = '';
  }

  function adultHelp(summary, notes, samples = []) {
    const details = el('details', 'literacy67-adult');
    details.append(el('summary', '', summary), el('p', '', notes));
    for (const sample of samples) details.append(el('p', '', sample));
    return details;
  }

  function showScene(sceneIndex) {
    const scene = lesson.scenes[sceneIndex];
    show(scene.title);
    const stage = el('div', 'literacy67-stage');
    const caption = el('p', 'literacy67-caption');
    let index = 0;
    function frame(i, revealed = null) {
      index = i;
      const item = scene.frames[i];
      caption.textContent = item.text;
      stage.replaceChildren();
      showArt(stage, item.art);
      if (item.blocks) stage.append(wordBlocks(item.blocks, {showText: true}));
      if (revealed !== 0) {
        if (item.tokens?.length) stage.append(soundTokens(revealed == null ? item.tokens : item.tokens.slice(0, revealed)));
        if (item.syllables?.length) stage.append(syllableTokens(revealed == null ? item.syllables : item.syllables.slice(0, revealed)));
      }
    }
    frame(0);

    const replay = control('Слушать объяснение', async () => {
      frame(0);
      const playback = scene.frames.flatMap((item, i) => {
        const samples = item.audioExamples ?? [];
        const tracksTokens = (item.tokens ?? item.syllables)?.length === samples.length && samples.length > 0;
        return [{line:item.text,i,revealed:tracksTokens ? 0 : null},
          ...samples.map((line, sampleIndex) => ({line,i,revealed:tracksTokens ? sampleIndex + 1 : null}))];
      });
      await play(playback.map(item => item.line), position => {
        const segment = playback[position];
        frame(segment.i, segment.revealed);
      });
    });
    const advanceFrame = control('Следующий кадр', () => {
      clearPlayback();
      frame((index + 1) % scene.frames.length);
    });
    const next = button(sceneIndex === 2 ? 'К заданиям' : 'Следующая сцена',
      () => sceneIndex === 2 ? showPractice(0, 0) : showScene(sceneIndex + 1), true);
    const sceneControls = el('div', 'literacy67-controls');
    if (lesson.audioMode !== 'adult' && voice.has(scene.frames[0].text)) sceneControls.append(replay);
    if (scene.frames.length > 1) sceneControls.append(advanceFrame);
    sceneControls.append(next);
    const counter = el('p', 'literacy67-step-label', 'Объяснение · сцена ' + (sceneIndex + 1) + ' из 3');
    panel.append(counter, stage, caption, sceneControls);
    if (lesson.audioMode === 'adult') {
      const samples = el('div', 'literacy67-controls');
      const adult = adultHelp('Образцы для взрослого', 'Прочитайте объяснение под кадром. При необходимости произнесите образец.');
      function showSamples() {
        const lines = scene.frames[index].audioExamples ?? [];
        samples.replaceChildren(...lines.filter(line => voice.has(line)).map((line, i) =>
          control('Слушать образец ' + (i + 1), () => void play([line]))));
        adult.querySelectorAll('p + p').forEach(node => node.remove());
        adult.append(...lines.map(line => el('p', '', visibleSample(line))));
      }
      showSamples();
      advanceFrame.addEventListener('click', showSamples);
      panel.append(samples, adult);
    }
  }

  function showPractice(taskIndex, roundIndex) {
    const task = lesson.practice[taskIndex];
    const round = task.rounds[roundIndex];
    const heading = round.instructionText;
    show(heading);
    panel.prepend(el('p', 'literacy67-step-label', 'Задание ' + (taskIndex + 1) + ' из 5' +
      (task.rounds.length > 1 ? ' · часть ' + (roundIndex + 1) + ' из ' + task.rounds.length : '')));
    showArt(panel, round.art);
    const controls = el('div', 'literacy67-controls');
    if (voice.has(round.narrationText)) controls.append(control('Повторить инструкцию', () => void play([round.narrationText])));
    if (round.samples?.length) {
      const pairs = [round.sample, ...round.samples].filter(Boolean);
      if (pairs.every(line => voice.has(line))) controls.append(control('Слушать образцы', () => void play(pairs)));
      pairs.forEach((line, index) => {
        if (voice.has(line)) controls.append(control('Запись ' + (index + 1), () => void play([line])));
      });
    } else if (round.sample && voice.has(round.sample)) controls.append(control('Слушать запись', () => void play([round.sample])));
    const hint = el('p', 'literacy67-hint', round.hint);
    hint.hidden = true;
    controls.append(control('Подсказка', () => {
      hint.hidden = false;
      if (voice.has(round.hint)) void play([round.hint]);
    }));
    panel.append(controls, hint);

    const choices = el('div', 'literacy67-choices');
    const build = el('div', 'literacy67-build');
    const cards = shuffled(round.cards);
    const cardById = new Map(cards.map(item => [item.id, item]));
    const replayText = round.cards.filter(item => item.audio);
    const assisted = [round.sample, ...(round.samples ?? []), ...replayText.map(item => item.audio)]
      .some(line => line && !voice.has(line));
    const adult = adultHelp(assisted ? 'Взрослый читает образец' : 'Для взрослого', round.adultPrompt,
      [round.sample ? visibleSample(round.sample) : null, ...(round.samples ?? []).map(visibleSample), ...replayText.map((item) => {
        const label = round.hideCardIndex || !item.label ? 'Карточка ' + (cards.indexOf(item) + 1) : item.label;
        return label + ' — ' + visibleSample(item.audio);
      })].filter(Boolean));

    let chosen = [...(round.initial ?? [])];
    let confirmed = false;
    function pick(id) {
      if (confirmed) return;
      if (round.mechanic === 'pick') chosen = [id];
      else if (round.mechanic === 'multi' && chosen.includes(id)) chosen = chosen.filter(value => value !== id);
      else if (round.repeatCards ? chosen.length < 8 : !chosen.includes(id)) chosen.push(id);
      redraw();
    }

    function rearrange(index, delta, focus = false) {
      if (confirmed) return;
      const after = index + delta;
      if (after < 0 || after >= chosen.length) return;
      [chosen[index], chosen[after]] = [chosen[after], chosen[index]];
      redraw();
      if (focus) build.querySelectorAll('.literacy67-piece')[after]?.querySelector('button')?.focus();
    }

    function redraw() {
      if (round.type === 'letterConstruction') build.replaceChildren(assembledLetter(chosen));
      if (round.mechanic === 'order') {
        build.replaceChildren();
        build.classList.toggle('literacy67-train', !!round.train);
        build.setAttribute('aria-label', 'Собранная последовательность');
        for (let index = 0; index < chosen.length; index++) {
          const id = chosen[index];
          const item = cardById.get(id);
          const piece = el('div', 'literacy67-piece');
          const caption = id === 'strip' ? wordBlocks(['']) : el('span', '', item.audio && !item.art ? 'Запись' : item.label || 'Кадр');
          if (id !== 'strip') showArt(piece, item.art);
          piece.append(caption);
          if (voice.has(item.audio)) piece.append(control('Слушать', () => void play([item.audio])));
          const left = control('←', () => rearrange(index, -1, true));
          left.setAttribute('aria-label', 'Переместить раньше');
          left.disabled = index === 0;
          const right = control('→', () => rearrange(index, 1, true));
          right.setAttribute('aria-label', 'Переместить позже');
          right.disabled = index === chosen.length - 1;
          const remove = control('Убрать', () => {
            if (confirmed) return;
            chosen.splice(index, 1);
            redraw();
            choices.querySelector('button')?.focus();
          });
          piece.append(left, right, remove);
          build.append(piece);
        }
      }
      for (const choice of choices.querySelectorAll('[data-card]')) {
        const active = !round.repeatCards && chosen.includes(choice.dataset.card);
        choice.setAttribute('aria-pressed', String(active));
        choice.disabled = confirmed || (round.mechanic === 'order' && active);
      }
    }

    for (const [index, item] of cards.entries()) {
      const tile = el('div', 'literacy67-tile');
      const name = round.hideCardIndex || !item.label ? 'Карточка ' + (index + 1) : item.label;
      const letterVisual = item.art?.startsWith('letters:') && item.art.slice(8) === name;
      const choice = control(letterVisual ? '' : name, () => {
        pick(item.id);
        if (voice.has(item.audio) && !round.listenCards) void play([item.audio]);
      });
      if (letterVisual) choice.setAttribute('aria-label', name);
      choice.dataset.card = item.id;
      const picture = round.art && round.listenCards && item.audio ? 'voice' : item.art;
      const visual = item.id === 'strip' ? wordBlocks(['']) : art(picture);
      if (visual) choice.prepend(visual);
      if (round.mechanic === 'order') {
        choice.draggable = true;
        choice.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', item.id));
      }
      tile.append(choice);
      if (voice.has(item.audio)) {
        const hear = control('Слушать', () => void play([item.audio]));
        hear.setAttribute('aria-label', 'Слушать: ' + name);
        tile.append(hear);
      }
      choices.append(tile);
    }
    if (round.mechanic === 'order') {
      build.addEventListener('dragover', event => event.preventDefault());
      build.addEventListener('drop', event => {
        event.preventDefault();
        const id = event.dataTransfer.getData('text/plain');
        if (cardById.has(id)) pick(id);
      });
      panel.append(choices, build);
    } else if (round.type === 'letterConstruction') panel.append(choices, build);
    else if (round.mechanic !== 'oral') panel.append(choices);

    if (round.mechanic === 'oral' && round.type === 'sentenceScheme') {
      let example = wordBlocks(['', '']);
      const exampleControls = el('div', 'literacy67-controls');
      for (const size of [2, 3]) {
        exampleControls.append(control('Полосок: ' + size, () => example.replaceWith(example = wordBlocks(Array(size).fill('')))));
      }
      panel.append(exampleControls, example);
    }

    function proceed(answer) {
      if (confirmed) return;
      if (!acceptsRound(round, answer)) {
        status.textContent = assisted ? 'Проверь образец со взрослым и попробуй ещё раз.' : feedback.retry;
        if (voice.has(feedback.retry)) void play([feedback.retry]);
        return;
      }
      confirmed = true;
      status.textContent = round.mechanic === 'oral' ? 'Готово. Можно продолжать.' : feedback.okay;
      check.disabled = true;
      redraw();
      if (round.mechanic !== 'oral' && voice.has(feedback.okay)) void play([feedback.okay]);
      const continueButton = button('Дальше', () => {
        answers[taskIndex] ??= [];
        answers[taskIndex][roundIndex] = answer;
        if (roundIndex + 1 < task.rounds.length) showPractice(taskIndex, roundIndex + 1);
        else if (taskIndex < 4) showPractice(taskIndex + 1, 0);
        else showResult();
      }, true);
      action.append(continueButton);
      continueButton.focus();
    }

    const check = button(round.mechanic === 'oral' ? 'Я закончил' : 'Проверить', () => {
      proceed(round.mechanic === 'oral' ? 'finished' : round.mechanic === 'pick' ? chosen[0] : [...chosen]);
    }, true);
    const action = el('div', 'literacy67-controls');
    action.append(check);
    panel.append(action, adult);
    redraw();
  }

  function showResult() {
    const completed = isComplete(course, module, lesson);
    const saved = saveCompletion(course, module, lesson, answers);
    show(['Послание доставлено', 'Кристалл восстановлен', 'Ритм восстановлен'][lesson.world - 1] ?? 'Урок завершён');
    panel.append(el('p', '', saved ? (completed ? 'Урок пройден снова.' : 'Получена звезда за урок.') :
      'Урок завершён. Браузер не смог сохранить прогресс.'));
    if (moduleStars(course, module) === 6) {
      panel.append(el('p', '', module.reward + ' · ' + module.crystal));
    }
    const congratulations = lesson.world === 1 ? feedback.complete : feedback.okay;
    if (voice.has(congratulations)) panel.append(control('Прослушать поздравление', () => void play([congratulations])));
    if (course.modules.every(world => moduleStars(course, world) === world.lessons.length)) {
      panel.append(showButtonLink('Великая звёздная азбука', 'celebration.html?course=' + course.id));
    }
    const next = module.lessons[module.lessons.indexOf(lesson) + 1];
    if (next?.format === 'literacy67') panel.append(showButtonLink('Следующий урок', lessonUrl(course, module, next)));
    panel.append(showButtonLink('Вернуться к урокам', programUrl(course, module)));
    panel.append(control('Пройти ещё раз', () => {
      answers.length = 0;
      showScene(0);
    }));
  }

  root.replaceChildren(banner, transport, audioStatus, panel, status);
  if (lesson.audioMode === 'adult') {
    banner.after(el('p', 'literacy67-adult-mode', 'Слушай записи, где они есть. Остальные образцы прочитайте вместе со взрослым.'));
  }
  showScene(0);
}
