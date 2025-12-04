import { supabase, isSupabaseConfigured } from './supabase';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
  user_id?: string | null;
}

const STORAGE_KEY = 'mini-task-board-tasks';

function generateUUID(): string {
  return crypto.randomUUID();
}

function getTasksFromStorage(): Task[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTasksToStorage(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createLocalTask(title: string): Task {
  return {
    id: generateUUID(),
    title: title.trim(),
    completed: false,
    created_at: new Date().toISOString(),
  };
}

export const taskService = {
  async getAllTasks(): Promise<Task[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) {
          console.warn('Supabase error, using localStorage:', error.message);
          return getTasksFromStorage();
        }
        
        return data || [];
      } catch (err) {
        console.warn('Supabase unavailable, using localStorage:', err);
        return getTasksFromStorage();
      }
    }
    
    return getTasksFromStorage();
  },

  async createTask(title: string): Promise<Task> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .insert({ title: title.trim(), completed: false })
          .select()
          .single();
        
        if (error) {
          console.warn('Supabase error, using localStorage:', error.message);
          const tasks = getTasksFromStorage();
          const newTask = createLocalTask(title);
          tasks.push(newTask);
          saveTasksToStorage(tasks);
          return newTask;
        }
        
        return data;
      } catch (err) {
        console.warn('Supabase unavailable, using localStorage:', err);
        const tasks = getTasksFromStorage();
        const newTask = createLocalTask(title);
        tasks.push(newTask);
        saveTasksToStorage(tasks);
        return newTask;
      }
    }
    
    const tasks = getTasksFromStorage();
    const newTask = createLocalTask(title);
    tasks.push(newTask);
    saveTasksToStorage(tasks);
    return newTask;
  },

  async updateTask(id: string, updates: Partial<Pick<Task, 'title' | 'completed'>>): Promise<Task | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .update(updates)
          .eq('id', id)
          .select()
          .single();
        
        if (error) {
          console.warn('Supabase error, using localStorage:', error.message);
          const tasks = getTasksFromStorage();
          const index = tasks.findIndex(t => t.id === id);
          if (index === -1) return null;
          tasks[index] = { ...tasks[index], ...updates };
          saveTasksToStorage(tasks);
          return tasks[index];
        }
        
        return data;
      } catch (err) {
        console.warn('Supabase unavailable, using localStorage:', err);
        const tasks = getTasksFromStorage();
        const index = tasks.findIndex(t => t.id === id);
        if (index === -1) return null;
        tasks[index] = { ...tasks[index], ...updates };
        saveTasksToStorage(tasks);
        return tasks[index];
      }
    }
    
    const tasks = getTasksFromStorage();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    tasks[index] = { ...tasks[index], ...updates };
    saveTasksToStorage(tasks);
    return tasks[index];
  },

  async deleteTask(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', id);
        
        if (error) {
          console.warn('Supabase error, using localStorage:', error.message);
          const tasks = getTasksFromStorage();
          const filtered = tasks.filter(t => t.id !== id);
          if (filtered.length === tasks.length) return false;
          saveTasksToStorage(filtered);
          return true;
        }
        
        return true;
      } catch (err) {
        console.warn('Supabase unavailable, using localStorage:', err);
        const tasks = getTasksFromStorage();
        const filtered = tasks.filter(t => t.id !== id);
        if (filtered.length === tasks.length) return false;
        saveTasksToStorage(filtered);
        return true;
      }
    }
    
    const tasks = getTasksFromStorage();
    const filtered = tasks.filter(t => t.id !== id);
    if (filtered.length === tasks.length) return false;
    
    saveTasksToStorage(filtered);
    return true;
  },

  async toggleTask(id: string): Promise<Task | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: task, error: fetchError } = await supabase
          .from('tasks')
          .select('completed')
          .eq('id', id)
          .single();
        
        if (fetchError) {
          console.warn('Supabase error, using localStorage:', fetchError.message);
          const tasks = getTasksFromStorage();
          const localTask = tasks.find(t => t.id === id);
          if (!localTask) return null;
          return this.updateTask(id, { completed: !localTask.completed });
        }
        
        return this.updateTask(id, { completed: !task.completed });
      } catch (err) {
        console.warn('Supabase unavailable, using localStorage:', err);
        const tasks = getTasksFromStorage();
        const localTask = tasks.find(t => t.id === id);
        if (!localTask) return null;
        return this.updateTask(id, { completed: !localTask.completed });
      }
    }
    
    const tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === id);
    if (!task) return null;
    
    return this.updateTask(id, { completed: !task.completed });
  },
};

export type SortBy = 'date-desc' | 'date-asc' | 'status';

export function sortTasks(tasks: Task[], sortBy: SortBy): Task[] {
  const sorted = [...tasks];
  
  switch (sortBy) {
    case 'date-desc':
      return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    case 'date-asc':
      return sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    case 'status':
      return sorted.sort((a, b) => {
        if (a.completed === b.completed) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.completed ? 1 : -1;
      });
    default:
      return sorted;
  }
}

export type FilterBy = 'all' | 'active' | 'completed';

export function filterTasks(tasks: Task[], filterBy: FilterBy): Task[] {
  switch (filterBy) {
    case 'active':
      return tasks.filter(t => !t.completed);
    case 'completed':
      return tasks.filter(t => t.completed);
    default:
      return tasks;
  }
}
