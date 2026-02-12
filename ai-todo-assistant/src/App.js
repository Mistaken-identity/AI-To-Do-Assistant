import React, { useState, useEffect, useCallback } from 'react';
import Background from './components/Background';
import Header from './components/Header';
import StatsPanel from './components/StatsPanel';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';

const STORAGE_KEY = 'ai-todo-assistant-tasks';

const loadTasks = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Failed to load tasks from localStorage:', err);
  }
  return [];
};

const saveTasks = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage:', err);
  }
};

function App() {
  const [tasks, setTasks] = useState(loadTasks);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const handleAddTask = useCallback((newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const handleToggleTask = useCallback((id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const handleDeleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const handleClearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }, []);

  return (
    <div className="relative min-h-screen">
      <Background />

      <main className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Header />
        <StatsPanel tasks={tasks} />
        <TaskInput onAddTask={handleAddTask} />
        <TaskList
          tasks={tasks}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onClearCompleted={handleClearCompleted}
        />

        {/* Footer */}
        <footer className="mt-12 text-center">
          <div className="h-px w-32 mx-auto bg-gradient-to-r from-transparent via-neon-cyan/20 to-transparent mb-4" />
          <p className="font-orbitron text-[10px] tracking-[0.4em] text-gray-700 uppercase">
            AI Todo Assistant v1.0
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
