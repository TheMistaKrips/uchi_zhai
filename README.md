# УчиЗнай — сайт

React 19 + Vite + Tailwind v4 + framer-motion. Деплой: Vercel.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # сборка в dist/
```

## Где что лежит

- `src/data/content.js` — **весь контент сайта** (тексты, контакты, мастер-классы, курсы, промо-блок, преподаватели, FAQ). Это контракт с будущей админкой: она будет отдавать JSON той же формы с `GET /api/content`.
- `src/data/ContentContext.jsx` — если задан `VITE_CONTENT_URL`, ответ API накладывается поверх `content.js`.
- `src/lib/api.js` — отправка заявок. Без `VITE_LEADS_URL` работает демо-режим (заявки в `localStorage.demoLeads`).
- `src/sections/*` — блоки главной, `src/components/*` — шапка, меню, окно записи, снег, гирлянда.

## Автоматика

- Мастер-классы с прошедшими `startsAt` скрываются сами (проверка раз в минуту, время Калининграда).
- Снег, гирлянда и ёлочные ветки показываются с `season.from` по `season.to` (по умолчанию 1 дек – 28 фев).
- Промо-блок «Новый курс» прячется флагом `promo.visible`.
- Окно записи всплывает через `popup.delaySeconds` секунд, один раз за визит.

## Секреты

Токен Telegram-бота хранится **только** в переменных окружения Vercel (`TELEGRAM_BOT_TOKEN`), не в коде и не в git. См. `.env.example`.
