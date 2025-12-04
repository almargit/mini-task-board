import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Task } from '@/lib/taskService';
import { cn } from '@/lib/utils';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const formattedDate = format(new Date(task.created_at), 'd MMM, HH:mm', { locale: ru });

  return (
    <div
      data-testid={`task-item-${task.id}`}
      className={cn(
        "group flex items-center gap-3 p-3 rounded-lg border bg-card hover-elevate transition-colors",
        task.completed && "opacity-60"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Checkbox
        data-testid={`checkbox-task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggle(task.id)}
        className="h-5 w-5"
      />
      
      <div className="flex-1 min-w-0">
        <p
          data-testid={`text-task-title-${task.id}`}
          className={cn(
            "text-base truncate",
            task.completed && "line-through text-muted-foreground"
          )}
        >
          {task.title}
        </p>
      </div>
      
      <span
        data-testid={`text-task-date-${task.id}`}
        className="text-sm text-muted-foreground shrink-0"
      >
        {formattedDate}
      </span>
      
      <Button
        data-testid={`button-delete-task-${task.id}`}
        variant="ghost"
        size="icon"
        onClick={() => onDelete(task.id)}
        className={cn(
          "shrink-0 text-muted-foreground hover:text-destructive md:opacity-0 md:group-hover:opacity-100 transition-opacity",
          isHovered && "md:opacity-100"
        )}
        aria-label="Удалить задачу"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
