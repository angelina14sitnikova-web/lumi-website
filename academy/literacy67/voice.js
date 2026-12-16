import {createLessonAudio} from '../literacy/audio.js';

export const feedback = {
  okay: 'Получилось!',
  retry: 'Послушай ещё раз и попробуй снова.',
  complete: 'Урок завершён. Ты помог звёздной почте!',
};

const media = new URL('./media/', import.meta.url);

async function readIndex(url) {
  try {
    const response = await fetch(url);
    return response.ok ? response.json().catch(() => ({})) : {};
  } catch {
    return {};
  }
}

export async function openVoice(lesson) {
  const track = lesson.audioSrc ? new URL('../' + lesson.audioSrc, import.meta.url) : null;
  const [index, shared] = await Promise.all([
    track ? readIndex(new URL(track.href.replace(/\.mp3$/, '.json'))) : {},
    readIndex(new URL('recordings.json', media)),
  ]);
  const files = {};
  const clips = new Map();
  for (const [text, entry] of Object.entries({...shared, ...index})) {
    const source = Array.isArray(entry) ? track?.href : new URL(entry.file, media).href;
    if (!source) continue;
    files[source] = source;
    const [offset, duration] = Array.isArray(entry) ? entry : [entry.offset, entry.duration];
    clips.set(text, {sound:source, offset, duration});
  }
  const transport = createLessonAudio(files);
  return {
    ...transport,
    has(line) { return clips.has(line); },
    play(lines, options) {
      const segments = lines.map(text => {
        const segment = clips.get(text);
        if (!segment) throw new Error('Нет записи фразы.');
        return segment;
      });
      return transport.play(segments, options);
    },
  };
}
