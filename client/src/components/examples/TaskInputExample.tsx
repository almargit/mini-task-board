import TaskInput from '../TaskInput';

export default function TaskInputExample() {
  const handleAddTask = (title: string) => {
    console.log('Task added:', title);
  };

  return (
    <div className="p-4 max-w-xl">
      <TaskInput onAddTask={handleAddTask} />
    </div>
  );
}
