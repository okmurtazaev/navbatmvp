# Navbat MVP v2

Добавлено:
- QR-код для пациентов в `/admin`
- 3 врача: Терапевт, Педиатр, УЗИ
- отдельная очередь для каждого врача
- общее табло по 3 кабинетам

## Обновление базы
В Supabase SQL Editor выполнить `supabase/migration_v2.sql`.

## Экраны
- `/patient`
- `/doctor?doctor=1`
- `/doctor?doctor=2`
- `/doctor?doctor=3`
- `/display`
- `/admin`
