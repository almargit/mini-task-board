import { useState, useEffect, useCallback } from 'react';
import { taskService, sortTasks, filterTasks, type Task, type SortBy, type FilterBy } from '@/lib/taskService';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import SortControls from './SortControls';
import ThemeToggle from './ThemeToggle';
import { useToast } from '@/hooks/use-toast';
import { CheckSquare } from 'lucide-react';

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>('date-desc');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadTasks = useCallback(async () => {
    try {
      const loaded = await taskService.getAllTasks();
      setTasks(loaded);
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить задачи',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleAddTask = async (title: string) => {
    try {
      const newTask = await taskService.createTask(title);
      setTasks((prev) => [...prev, newTask]);
      toast({
        title: 'Задача добавлена',
        description: title,
      });
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось добавить задачу',
        variant: 'destructive',
      });
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const updated = await taskService.toggleTask(id);
      if (updated) {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? updated : t))
        );
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось обновить задачу',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const deleted = await taskService.deleteTask(id);
      if (deleted) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        toast({
          title: 'Задача удалена',
        });
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось удалить задачу',
        variant: 'destructive',
      });
    }
  };

  const taskCounts = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const filteredTasks = filterTasks(tasks, filterBy);
  const sortedTasks = sortTasks(filteredTasks, sortBy);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-3xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-semibold" data-testid="text-app-title">
              Мини-доска дел
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="space-y-6">
          <TaskInput onAddTask={handleAddTask} disabled={isLoading} />
          
          <SortControls
            sortBy={sortBy}
            filterBy={filterBy}
            onSortChange={setSortBy}
            onFilterChange={setFilterBy}
            taskCounts={taskCounts}
          />

          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-lg bg-muted animate-pulse"
                />
              ))}
            </div>
          ) : (
            <TaskList
              tasks={sortedTasks}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          )}
        </div>
      </main>
    </div>
  );
}
