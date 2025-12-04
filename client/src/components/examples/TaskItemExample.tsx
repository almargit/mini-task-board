import TaskItem from '../TaskItem';
import type { Task } from '@/lib/taskService';

export default function TaskItemExample() {
  const mockTask: Task = {
    id: 'example-1',
    title: 'Пример задачи для демонстрации',
    completed: false,
    created_at: new Date().toISOString(),
  };

  const completedTask: Task = {
    id: 'example-2',
    title: 'Завершённая задача',
    completed: true,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  };

  return (
    <div className="p-4 max-w-xl space-y-2">
      <TaskItem
        task={mockTask}
        onToggle={(id) => console.log('Toggle:', id)}
        onDelete={(id) => console.log('Delete:', id)}
      />
      <TaskItem
        task={completedTask}
        onToggle={(id) => console.log('Toggle:', id)}
        onDelete={(id) => console.log('Delete:', id)}
      />
    </div>
  );
}
