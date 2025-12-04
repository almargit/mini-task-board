import { useState } from 'react';
import SortControls from '../SortControls';
import type { SortBy, FilterBy } from '@/lib/taskService';

export default function SortControlsExample() {
  const [sortBy, setSortBy] = useState<SortBy>('date-desc');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');

  return (
    <div className="p-4 max-w-xl">
      <SortControls
        sortBy={sortBy}
        filterBy={filterBy}
        onSortChange={setSortBy}
        onFilterChange={setFilterBy}
        taskCounts={{ all: 5, active: 3, completed: 2 }}
      />
    </div>
  );
}
