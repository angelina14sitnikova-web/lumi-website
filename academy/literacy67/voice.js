import {createLessonAudio} from '../literacy/audio.js';

export const feedback = {
  okay: 'Получилось!',
  retry: 'Послушай ещё раз и попробуй снова.',
  complete: 'Урок завершён. Ты помог звёздной почте!',
};

export async function openVoice(lesson) {
  const url = new URL('../' + lesson.audioSrc, import.meta.url);
  const indexUrl = new URL(url.href.replace(/\.mp3$/, '.json'));
  try {
    const response = await fetch(indexUrl);
    if (!response.ok) return null;
    const index = await response.json();
    const files = {lesson: url};
    const clips = Object.fromEntries(Object.entries(index).map(([text, entry]) => {
      if (Array.isArray(entry)) return [text,{sound:'lesson',offset:entry[0],duration:entry[1]}];
      const source = new URL(entry.file, url).href;
      files[source] = source;
      return [text,{sound:source,offset:entry.offset,duration:entry.duration}];
    }));
    const transport = createLessonAudio(files);
    return {
      ...transport,
      play(lines, options) {
        const segments = lines.map(text => {
          const segment = clips[text];
          if (!segment) throw new Error('Нет записи фразы.');
          return segment;
        });
        return transport.play(segments, options);
      },
    };
  } catch {
    return null;
  }
}
