import TaskList from '../TaskList';
import type { Task } from '@/lib/taskService';

export default function TaskListExample() {
  const mockTasks: Task[] = [
    { id: '1', title: 'Купить продукты', completed: false, created_at: new Date().toISOString() },
    { id: '2', title: 'Позвонить маме', completed: true, created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: '3', title: 'Закончить проект', completed: false, created_at: new Date(Date.now() - 7200000).toISOString() },
  ];

  return (
    <div className="p-4 max-w-xl">
      <TaskList
        tasks={mockTasks}
        onToggle={(id) => console.log('Toggle:', id)}
        onDelete={(id) => console.log('Delete:', id)}
      />
    </div>
  );
}
