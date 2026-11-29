# Луми и тайна хрустальных звуков

Технический отчёт по курсу подготовки к грамоте для 4–5 лет.

Курс собран в [рабочей ветке](https://github.com/angelina14sitnikova-web/lumi-website/tree/lumi/literacy-4-5-course). Релиз ожидает слуховую проверку. Сборку GitHub Pages для этой ветки не запускали. Маршруты ниже предназначены для опубликованной версии. В действующем каталоге уроки курса остаются в статусе «Скоро».

## Состав курса

- 6 модулей, 36 уроков, 108 сцен, 180 упражнений и 278 игровых раундов внутри них.
- 6 фоновых иллюстраций WebP, 6 медалей, 6 кристаллов, 14 специально нарисованных SVG-иллюстраций слов. Дополнительно используются существующие карточки, оригинальный спрайт Луми, новые рисунки управления и анимации.
- 39 декодируемых MP3-файлов, в том числе часть переиспользована. В индексах уроков 459 записей с метаданными. Ещё 6 музыкальных нот индексируются в отдельном [файле органа](organ-audio.js).
- Свободная мастерская из девяти режимов, финал из шести гнёзд, орган с шестью нотами и тремя оригинальными мелодиями, грамота с экспортом PNG и печатью.

## Звуки, фонетика и механики

Источники записей, лицензии, правки аудио и нормативные документы перечислены в [методических материалах](METHOD.md). Индексы каждого мира находятся в папке [media](media). Слова Shtooka записаны носителями, новые инструкции и некоторые реплики синтезированы заранее. Изолированные согласные подготовлены из естественных записей с размеченными границами. Для интонационных упражнений используются отдельные файлы одинаковых фраз, а не системный синтез в браузере.

Первый и последний звуки, слоги, мягкость, звуковой состав и группы рифм заданы в [словаре](../data/literacy45/words.js). Длительность вычислена из PCM после подрезки тишины. Для объективного сравнения используются измеренные интервалы, для поиска звука — словарные звуковые последовательности, для ритма — слоги, для мелодий — порядок нажатий. Пары «лук — люк», «нос — нёс», «мал — мял», «том — дом», «коза — коса» представлены в заданиях. Открытые ответы завершаются действием ребёнка или взрослого. Микрофон не запрашивается.

Слуховые ответы открываются после предъявления образца. В ряде задач также нужно прослушать варианты. Для выбора интонации варианты нейтральны, а сюжет появляется после выбора. При отключённом звуке взрослый может предъявить образцы и явно подтвердить их предъявление. Предыдущий звук останавливается при запуске следующего. Сохраняются прогресс и уникальные звёзды.

## Проверки

- 49 автоматических тестов репозитория, включая структуру, маршруты, корректность ответов, индексы и измеренные длительности.
- Chromium с профилем iPad: пройдены 36 уроков, 108 сцен и 180 упражнений через режим взрослого, чтобы проверить все игровые переходы, ответы и награды. Отдельно проверено воспроизведение аудиосцен во всех шести модулях.
- WebKit с профилями iPhone 13 и iPad Pro 11: проверены запуск звука касанием, блокировка ответа до образца, выключение звука, переход в режим взрослого и ширина экрана.
- Проверены девять режимов мастерской, воспроизведение и повтор мелодии, установка кристаллов, открытие шести клавиш, 36 звёзд, шесть медалей, экспорт PNG и открытие предварительного вида печати.
- FFmpeg декодировал аудиофайлы. Временные интервалы сверены с длительностью дорожек. Отдельные фонетические и интонационные записи требуют слуховой проверки. Физические устройства и занятия с детьми в проверках не участвовали.

## Коммиты и файлы

| Модуль | Полный хеш GitHub |
| --- | --- |
| 1. Лес хрустального эха | [901bb723000f93ef0edf3d6120f2117159dc3d29](https://github.com/angelina14sitnikova-web/lumi-website/commit/901bb723000f93ef0edf3d6120f2117159dc3d29) |
| 2. Железная дорога звучащих слов | [9014b06284dfdf96ab8ab314aa77427f778280cb](https://github.com/angelina14sitnikova-web/lumi-website/commit/9014b06284dfdf96ab8ab314aa77427f778280cb) |
| 3. Пещера первых звуков | [26b71872d19641482ea3d779016fd50c0aa334de](https://github.com/angelina14sitnikova-web/lumi-website/commit/26b71872d19641482ea3d779016fd50c0aa334de) |
| 4. Лаборатория хрустальных секретов | [6554d846a37bbe9a23bb95e5742c73693665cb3e](https://github.com/angelina14sitnikova-web/lumi-website/commit/6554d846a37bbe9a23bb95e5742c73693665cb3e) |
| 5. Театр волшебных мелодий | [b542f9b54287331302ec33137dbe3f9f44dc5ea9](https://github.com/angelina14sitnikova-web/lumi-website/commit/b542f9b54287331302ec33137dbe3f9f44dc5ea9) |
| 6. Дворец хрустального органа | [24babd47004fea8cfe35f1b9c92fb5c36e8d4d19](https://github.com/angelina14sitnikova-web/lumi-website/commit/24babd47004fea8cfe35f1b9c92fb5c36e8d4d19) |

Полный [список изменённых файлов](https://github.com/angelina14sitnikova-web/lumi-website/compare/main...lumi/literacy-4-5-course).

## Маршруты выпуска

[Курс](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5) · [Мастерская](https://angelina14sitnikova-web.github.io/lumi-website/academy/crystal-workshop.html) · [Финал](https://angelina14sitnikova-web.github.io/lumi-website/academy/celebration.html?course=literacy-4-5)

### 1. Мир звуков и слов

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-1)

- [1.1 Вспоминаем слово и звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-1)
- [1.2 Звуки вокруг нас и звуки речи](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-2)
- [1.3 Слова звучат по-разному](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-3)
- [1.4 Слова звучат похоже](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-4)
- [1.5 Слушаем последовательность звуков](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-5)
- [1.6 Звуковые игры Луми](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-1&lesson=literacy-45-lesson-1-6)

### 2. Длинные и короткие слова

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-2)

- [2.1 Как звучит короткое слово?](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-1)
- [2.2 Как звучит длинное слово?](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-2)
- [2.3 Сравниваем слова по длительности](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-3)
- [2.4 Произносим слово протяжно](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-4)
- [2.5 Подбираем короткие и длинные слова](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-5)
- [2.6 Игра «Какое слово длиннее?»](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-2&lesson=literacy-45-lesson-2-6)

### 3. Первый звук в слове

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-3)

- [3.1 Слушаем начало слова](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-1)
- [3.2 Выделяем первый гласный звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-2)
- [3.3 Выделяем первый согласный звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-3)
- [3.4 Произносим первый звук отдельно](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-4)
- [3.5 Находим слова с одинаковым первым звуком](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-5)
- [3.6 Угадываем слово по первому звуку](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-3&lesson=literacy-45-lesson-3-6)

### 4. Различаем звуки

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-4)

- [4.1 Одинаковые и разные звуки](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-1)
- [4.2 Слушаем твёрдое и мягкое звучание](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-2)
- [4.3 Различаем пары согласных на слух](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-3)
- [4.4 Находим слово с заданным звуком](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-4)
- [4.5 Какой звук услышал Луми?](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-5)
- [4.6 Слушаем звуки в знакомых словах](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-4&lesson=literacy-45-lesson-4-6)

### 5. Речевой ритм и интонация

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-5)

- [5.1 Повторяем ритм слова](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-1)
- [5.2 Ритм коротких стихотворений](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-2)
- [5.3 Произносим скороговорки медленно](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-3)
- [5.4 Вопросительная интонация](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-4)
- [5.5 Весёлое и грустное звучание](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-5)
- [5.6 Повторяем звуковые последовательности](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-5&lesson=literacy-45-lesson-5-6)

### 6. Первые звуковые открытия

[Открыть модуль](https://angelina14sitnikova-web.github.io/lumi-website/academy/program.html?course=literacy-4-5#module-literacy-45-module-6)

- [6.1 Узнай слово на заданный звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-1)
- [6.2 Найди лишнее по звучанию](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-2)
- [6.3 Сравни звучание двух слов](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-3)
- [6.4 Назови первый звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-4)
- [6.5 Подбери слово на заданный звук](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-5)
- [6.6 Итоговая игра «Мастер звуков»](https://angelina14sitnikova-web.github.io/lumi-website/academy/lesson.html?course=literacy-4-5&module=literacy-45-module-6&lesson=literacy-45-lesson-6-6)
