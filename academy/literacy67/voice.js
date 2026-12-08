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
    const transport = createLessonAudio({lesson: url});
    return {
      ...transport,
      play(lines, options) {
        const clips = lines.map(text => {
          const segment = index[text];
          if (!segment) throw new Error('Нет записи фразы.');
          return {sound: 'lesson', offset: segment[0], duration: segment[1]};
        });
        return transport.play(clips, options);
      },
    };
  } catch {
    return null;
  }
}
