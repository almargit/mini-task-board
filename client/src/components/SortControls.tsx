import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SortBy, FilterBy } from '@/lib/taskService';
import { cn } from '@/lib/utils';

interface SortControlsProps {
  sortBy: SortBy;
  filterBy: FilterBy;
  onSortChange: (sort: SortBy) => void;
  onFilterChange: (filter: FilterBy) => void;
  taskCounts: {
    all: number;
    active: number;
    completed: number;
  };
}

const filterOptions: { value: FilterBy; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
];

const sortOptions: { value: SortBy; label: string }[] = [
  { value: 'date-desc', label: 'Новые → Старые' },
  { value: 'date-asc', label: 'Старые → Новые' },
  { value: 'status', label: 'По статусу' },
];

export default function SortControls({
  sortBy,
  filterBy,
  onSortChange,
  onFilterChange,
  taskCounts,
}: SortControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
      <div className="flex gap-1 flex-wrap">
        {filterOptions.map((option) => {
          const count = taskCounts[option.value];
          return (
            <Button
              key={option.value}
              data-testid={`button-filter-${option.value}`}
              variant={filterBy === option.value ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onFilterChange(option.value)}
              className={cn(
                "text-sm",
                filterBy === option.value && "toggle-elevate toggle-elevated"
              )}
            >
              {option.label}
              <span className="ml-1.5 text-xs opacity-70">({count})</span>
            </Button>
          );
        })}
      </div>
      
      <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortBy)}>
        <SelectTrigger 
          data-testid="select-sort"
          className="w-full sm:w-[180px] h-9"
        >
          <SelectValue placeholder="Сортировка" />
        </SelectTrigger>
        <SelectContent>
          {sortOptions.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              data-testid={`select-sort-option-${option.value}`}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
