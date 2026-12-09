# Spotlight 11 · Module 3 — Infinitive vs Gerund (Responsibility)

Интерактивный тренажёр по грамматике **Infinitive (to + verb) vs Gerund (verb + -ing)** для 11 класса, учебник Spotlight 11, Module 3 — **Responsibility** (права и обязанности, преступление и закон).

## Разделы

| Раздел | Содержание |
| --- | --- |
| **Start** | Главная с меню: LEARN, WHICH ONE, LISTENING, Open Cloze Reading, OPEN QUESTIONS, Correct or Wrong, TEST, BATTLE ROUND, PDF DOWNLOAD |
| **Learn** | Таблицы из учебника: формы infinitive/gerund, списки глаголов (29 + 30), глаголы с изменением смысла (forget, need, regret, remember, stop, try), глаголы с одинаковым смыслом, лексика Module 3 (30 слов) с озвучкой |
| **Which One** | 24 вопроса «to find или finding?» — выбор формы по контексту |
| **LISTENING** | 3 аудирования × 6 вопросов (At the Police Station, My Rights and Duties, Bernardo's New Life) + Listen & Choose (8) = **26 заданий**; диалоги показаны отдельными репликами и получают разные английские голоса по ролям, если браузер предоставляет несколько; иначе реплики озвучиваются отдельно с паузами. Есть расшифровки, настройка скорости и выбор английского голоса (natural/UK — по доступности устройства) |
| **Open Cloze Reading** | 3 текста (Bernardo's Diet, Rights and Duties, Pip's Dream) — 29 пропусков |
| **OPEN QUESTIONS** | 16 устных вопросов с таймером 30 сек и модельными ответами |
| **Correct or Wrong** | 16 предложений «найди и исправь ошибку» с REVEAL ANSWER |
| **Test** | Финальный тест 20 вопросов с разбором и оценкой |
| **Battle Round** | Батл для Spotlight 11 Module 3: 24 вопроса (Grammar + Vocabulary + Listening + Reading), 2 команды или против компьютера, таймер 15 сек, стрики, 50/50 |
| **HTML DOWNLOAD** | Однофайловый HTML: стили, логика, задания и иллюстрация встроены; задания доступны офлайн, озвучка зависит от голосов браузера |
| **PDF DOWNLOAD** | Печатная версия: теория, списки, лексика и worksheet на 16 заданий без ответов |

Каждый игровой раунд — **не меньше 16 вопросов**. Прогресс (звёзды, пройденные раунды) сохраняется в localStorage.

Автономный файл `infinitive-vs-gerund.html` распространяется отдельно от главной страницы и хабов. Чтобы пересобрать его после изменения тренажёра, запусти `npm run build:spotlight-11`.

## Запуск

```bash
python3 -m http.server 8000
# http://localhost:8000/spotlight-11-module3/
```

## Файлы

- `index.html` — структура и навигация
- `style.css` — стили (розовый = infinitive, бирюзовый = gerund)
- `data.js` — все задания и лексика (`window.TRAINER_DATA`)
- `app.js` — логика раундов, озвучка (Web Speech API), звуки, батл, печать
