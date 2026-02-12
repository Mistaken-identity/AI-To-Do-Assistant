import React, { useState, useMemo } from 'react';
import TaskItem from './TaskItem';

const FILTERS = [
  { value: 'all', label: 'ALL' },
  { value: 'active', label: 'ACTIVE' },
  { value: 'completed', label: 'COMPLETED' },
];

const TaskList = ({ tasks, onToggle, onDelete, onClearCompleted }) => {
  const [filter, setFilter] = useState('all');

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active':
        return tasks.filter((t) => !t.completed);
      case 'completed':
        return tasks.filter((t) => t.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="animate-fadeIn">
      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1 glass rounded-xl p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-lg font-orbitron text-xs tracking-wider transition-all duration-200 ${
                filter === f.value
                  ? 'neon-text glass-strong'
                  : 'text-gray-600 hover:text-gray-400'
              }`}
              style={
                filter === f.value
                  ? {
                      border: '1px solid rgba(0, 240, 255, 0.2)',
                      boxShadow: '0 0 10px rgba(0, 240, 255, 0.1)',
                    }
                  : { border: '1px solid transparent' }
              }
            >
              {f.label}
            </button>
          ))}
        </div>

        {completedCount > 0 && (
          <button
            onClick={onClearCompleted}
            className="btn-danger rounded-xl text-xs px-4 py-2"
          >
            Clear Completed ({completedCount})
          </button>
        )}
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <div className="font-orbitron text-lg neon-text opacity-30 mb-2">
              {filter === 'all'
                ? 'NO MISSIONS DEPLOYED'
                : filter === 'active'
                ? 'ALL MISSIONS COMPLETE'
                : 'NO COMPLETED MISSIONS'}
            </div>
            <p className="font-rajdhani text-sm text-gray-600 tracking-wider">
              {filter === 'all'
                ? 'Deploy your first task above to begin'
                : 'Adjust filters to view tasks'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task, index) => (
            <div
              key={task.id}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <TaskItem
                task={task}
                onToggle={onToggle}
                onDelete={onDelete}
              />
            </div>
          ))
        )}
      </div>

      {/* Bottom info */}
      {tasks.length > 0 && (
        <div className="mt-4 flex items-center justify-center">
          <span className="font-rajdhani text-xs tracking-wider text-gray-600">
            {filteredTasks.length} of {tasks.length} missions displayed
          </span>
        </div>
      )}
    </div>
  );
};

export default TaskList;
