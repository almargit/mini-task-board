# Мини-доска дел (Task Tracker)

## Обзор проекта

Минималистичное веб-приложение для управления задачами с поддержкой Supabase.

### Функциональность
- Добавление новых задач
- Отметка задач как выполненных
- Удаление задач
- Сортировка по статусу и времени создания
- Фильтрация (все/активные/завершённые)
- Поддержка тёмной темы

## Технологии

- **Frontend:** React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend:** Express.js
- **База данных:** Supabase (PostgreSQL)
- **Роутинг:** Wouter
- **State Management:** TanStack Query

## Структура проекта

```
├── client/src/
│   ├── components/       # React компоненты
│   │   ├── TaskBoard.tsx     # Главный компонент
│   │   ├── TaskInput.tsx     # Ввод новой задачи
│   │   ├── TaskItem.tsx      # Элемент списка задач
│   │   ├── TaskList.tsx      # Список задач
│   │   ├── SortControls.tsx  # Панель сортировки
│   │   └── ThemeToggle.tsx   # Переключатель темы
│   ├── lib/
│   │   ├── taskService.ts    # Сервис работы с задачами
│   │   └── supabase.ts       # Клиент Supabase
│   └── pages/
│       └── home.tsx          # Главная страница
├── server/
│   ├── supabase.ts           # Серверный клиент Supabase
│   └── migrations/           # SQL миграции
└── script/
    ├── setup-supabase-db.ts  # Настройка БД
    ├── test-supabase.ts      # Тест подключения
    └── check-supabase.ts     # Проверка ключей
```

## Переменные окружения

### Секреты (Secrets)
- `SUPABASE_URL` - URL проекта Supabase
- `SUPABASE_ANON_KEY` - Публичный ключ для клиента
- `SUPABASE_SERVICE_ROLE_KEY` - Сервисный ключ для миграций
- `SUPABASE_DB_URL` - Строка подключения к PostgreSQL

### Переменные для Frontend (VITE_*)
- `VITE_SUPABASE_URL` - URL проекта Supabase
- `VITE_SUPABASE_ANON_KEY` - Публичный ключ

## Работа с базой данных

### Скрипты миграций

```bash
# Настройка таблицы tasks
npx tsx script/setup-supabase-db.ts

# Проверка подключения
npx tsx script/check-supabase.ts

# Тест с добавлением данных
npx tsx script/test-supabase.ts
```

### Схема таблицы tasks

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID
);
```

## Архитектура taskService

Сервис `taskService.ts` имеет модульную архитектуру:
- Все методы async для совместимости с Supabase
- Автоматический fallback на LocalStorage если Supabase недоступен
- Готов к расширению для авторизации (поле user_id)

### Методы
- `getAllTasks()` - получить все задачи
- `createTask(title)` - создать задачу
- `updateTask(id, updates)` - обновить задачу
- `deleteTask(id)` - удалить задачу
- `toggleTask(id)` - переключить статус

## Запуск

```bash
npm run dev
```

Приложение доступно на порту 5000.
