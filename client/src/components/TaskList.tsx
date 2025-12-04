import { ClipboardList } from 'lucide-react';
import type { Task } from '@/lib/taskService';
import TaskItem from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div 
        data-testid="empty-state"
        className="flex flex-col items-center justify-center py-16 text-muted-foreground"
      >
        <ClipboardList className="h-12 w-12 mb-4 opacity-40" />
        <p className="text-base">Нет задач</p>
        <p className="text-sm mt-1">Начните добавлять задачи</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2" data-testid="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
