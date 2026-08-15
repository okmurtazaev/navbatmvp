# Navbat MVP

Минимальный MVP электронной очереди.

## Экраны

- `/patient` — пациент получает талон
- `/doctor` — врач вызывает следующего
- `/display` — табло
- `/admin` — сброс очереди

## Запуск

1. Создать проект в Supabase.
2. Открыть SQL Editor и выполнить `supabase/schema.sql`.
3. Скопировать `.env.example` в `.env.local`.
4. Вставить `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Выполнить:
   `npm install`
   `npm run dev`

## Деплой

Импортировать GitHub-репозиторий в Vercel и добавить те же две переменные окружения.
