import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface TaskInputProps {
  onAddTask: (title: string) => void;
  disabled?: boolean;
}

export default function TaskInput({ onAddTask, disabled }: TaskInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) {
      onAddTask(trimmed);
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        data-testid="input-new-task"
        type="text"
        placeholder="Добавить новую задачу..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        className="h-12 flex-1 text-base"
      />
      <Button
        data-testid="button-add-task"
        type="submit"
        disabled={disabled || !value.trim()}
        size="icon"
        className="h-12 w-12"
      >
        <Plus className="h-5 w-5" />
      </Button>
    </form>
  );
}
