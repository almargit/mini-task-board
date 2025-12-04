# Архитектура приложения "Мини-доска дел"

## Трёхслойная архитектура

```mermaid
graph TB
    subgraph PresentationLayer["🎨 Presentation Layer (UI)"]
        direction TB
        App["App.tsx<br/>Точка входа"]
        Home["Home.tsx<br/>Главная страница"]
        
        subgraph Components["React Components"]
            TaskBoard["TaskBoard.tsx<br/>Главный контейнер"]
            TaskInput["TaskInput.tsx<br/>Ввод задачи"]
            TaskList["TaskList.tsx<br/>Список задач"]
            TaskItem["TaskItem.tsx<br/>Элемент задачи"]
            SortControls["SortControls.tsx<br/>Фильтры и сортировка"]
            ThemeToggle["ThemeToggle.tsx<br/>Тема"]
        end
    end

    subgraph BusinessLayer["⚙️ Business Logic Layer"]
        direction TB
        TaskService["taskService.ts<br/>CRUD операции"]
        
        subgraph Utils["Утилиты"]
            SortFn["sortTasks()<br/>Сортировка"]
            FilterFn["filterTasks()<br/>Фильтрация"]
        end
    end

    subgraph DataLayer["💾 Data Access Layer"]
        direction TB
        SupabaseClient["supabase.ts<br/>Supabase Client"]
        
        subgraph Storage["Хранилища"]
            Supabase[("Supabase<br/>PostgreSQL")]
            LocalStorage[("LocalStorage<br/>Fallback")]
        end
    end

    %% Связи между слоями
    App --> Home
    Home --> TaskBoard
    TaskBoard --> TaskInput
    TaskBoard --> TaskList
    TaskBoard --> SortControls
    TaskBoard --> ThemeToggle
    TaskList --> TaskItem

    %% Presentation -> Business
    TaskBoard -.->|"getAllTasks()"| TaskService
    TaskInput -.->|"createTask()"| TaskService
    TaskItem -.->|"toggleTask()<br/>deleteTask()"| TaskService
    SortControls -.->|"sortTasks()<br/>filterTasks()"| Utils

    %% Business -> Data
    TaskService -->|"Primary"| SupabaseClient
    TaskService -->|"Fallback"| LocalStorage
    SupabaseClient --> Supabase

    %% Стили
    classDef presentation fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef business fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef data fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    classDef storage fill:#f3e5f5,stroke:#4a148c,stroke-width:2px

    class App,Home,TaskBoard,TaskInput,TaskList,TaskItem,SortControls,ThemeToggle presentation
    class TaskService,SortFn,FilterFn business
    class SupabaseClient data
    class Supabase,LocalStorage storage
```

## Поток данных

```mermaid
sequenceDiagram
    participant UI as 🎨 UI Component
    participant Service as ⚙️ taskService
    participant Client as 💾 Supabase Client
    participant DB as 🗄️ Supabase DB
    participant LS as 📦 LocalStorage

    Note over UI,LS: Создание задачи

    UI->>Service: createTask(title)
    
    alt Supabase доступен
        Service->>Client: insert({ title })
        Client->>DB: INSERT INTO tasks
        DB-->>Client: { id, title, ... }
        Client-->>Service: data
        Service-->>UI: Task
    else Supabase недоступен
        Service->>LS: saveToStorage(task)
        LS-->>Service: success
        Service-->>UI: Task (local)
    end

    UI->>UI: Обновить список
```

## Структура файлов по слоям

```mermaid
graph LR
    subgraph Files["Файловая структура"]
        direction TB
        
        subgraph P["📁 Presentation"]
            P1["client/src/App.tsx"]
            P2["client/src/pages/home.tsx"]
            P3["client/src/components/*.tsx"]
        end
        
        subgraph B["📁 Business Logic"]
            B1["client/src/lib/taskService.ts"]
        end
        
        subgraph D["📁 Data Access"]
            D1["client/src/lib/supabase.ts"]
            D2["server/supabase.ts"]
        end
        
        subgraph I["📁 Infrastructure"]
            I1["script/setup-supabase-db.ts"]
            I2["server/migrations/*.sql"]
        end
    end

    P --> B --> D
    I -.->|"Миграции"| D
```
