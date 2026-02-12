import React, { useState } from 'react';

const priorityConfig = {
  low: {
    label: 'LOW',
    color: '#39ff14',
    className: 'priority-low',
    textClass: 'neon-text-green',
  },
  medium: {
    label: 'MED',
    color: '#00f0ff',
    className: 'priority-medium',
    textClass: 'neon-text',
  },
  high: {
    label: 'HIGH',
    color: '#b026ff',
    className: 'priority-high',
    textClass: 'neon-text-purple',
  },
  critical: {
    label: 'CRIT',
    color: '#ff2d95',
    className: 'priority-critical',
    textClass: 'neon-text-pink',
  },
};

const TaskItem = ({ task, onToggle, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const config = priorityConfig[task.priority] || priorityConfig.medium;

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => onDelete(task.id), 300);
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return (
    <div
      className={`glass rounded-xl ${config.className} transition-all duration-300 animate-fadeIn ${
        isDeleting ? 'opacity-0 scale-95 translate-x-4' : ''
      } ${task.completed ? 'opacity-60' : 'hover:scale-[1.01]'}`}
      style={{
        transitionProperty: 'all',
      }}
    >
      <div className="flex items-center gap-4 p-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className="relative flex-shrink-0 w-6 h-6 rounded-md transition-all duration-300 cursor-pointer"
          style={{
            border: `2px solid ${task.completed ? config.color : config.color + '50'}`,
            background: task.completed ? config.color + '20' : 'transparent',
            boxShadow: task.completed ? `0 0 10px ${config.color}30` : 'none',
          }}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.completed && (
            <span
              className="absolute inset-0 flex items-center justify-center font-bold text-xs"
              style={{ color: config.color }}
            >
              ✓
            </span>
          )}
        </button>

        {/* Task content */}
        <div className="flex-1 min-w-0">
          <p
            className={`font-rajdhani text-lg tracking-wide leading-tight ${
              task.completed
                ? 'task-completed text-gray-500'
                : 'text-gray-200'
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-3 mt-1">
            <span
              className={`font-orbitron text-[10px] tracking-widest ${config.textClass} opacity-70`}
            >
              {config.label}
            </span>
            <span className="text-gray-600 text-[10px]">
              {formatDate(task.createdAt)}
            </span>
          </div>
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          className="btn-danger rounded-lg text-xs px-3 py-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity duration-200"
          aria-label="Delete task"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
