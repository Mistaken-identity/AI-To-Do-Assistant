import React, { useState } from 'react';

const PRIORITIES = [
  { value: 'low', label: 'LOW', color: '#39ff14', className: 'neon-text-green' },
  { value: 'medium', label: 'MED', color: '#00f0ff', className: 'neon-text' },
  { value: 'high', label: 'HIGH', color: '#b026ff', className: 'neon-text-purple' },
  { value: 'critical', label: 'CRIT', color: '#ff2d95', className: 'neon-text-pink' },
];

const TaskInput = ({ onAddTask }) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title: trimmed,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    });

    setTitle('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="animate-slideUp mb-8">
      <div
        className={`glass rounded-2xl p-5 transition-all duration-300 ${
          isFocused ? 'neon-border' : ''
        }`}
      >
        {/* Section label */}
        <div className="flex items-center gap-2 mb-4">
          <span className="font-orbitron text-xs tracking-[0.2em] text-neon-cyan/60 uppercase">
            New Mission
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan/20 to-transparent" />
        </div>

        <form onSubmit={handleSubmit}>
          {/* Input field */}
          <div className="mb-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Enter task directive..."
              className="input-neon rounded-xl w-full"
              maxLength={200}
            />
          </div>

          {/* Priority selector + Submit */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Priority buttons */}
            <div className="flex items-center gap-1 flex-1">
              <span className="font-rajdhani text-xs tracking-wider text-gray-500 mr-2 uppercase">
                Priority:
              </span>
              <div className="flex gap-1">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`px-3 py-1.5 rounded-lg font-orbitron text-xs tracking-wider transition-all duration-200 ${
                      priority === p.value
                        ? `${p.className} glass-strong`
                        : 'text-gray-600 hover:text-gray-400'
                    }`}
                    style={
                      priority === p.value
                        ? {
                            border: `1px solid ${p.color}40`,
                            boxShadow: `0 0 10px ${p.color}20`,
                          }
                        : { border: '1px solid transparent' }
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={!title.trim()}
              className={`btn-neon rounded-xl transition-all duration-300 ${
                !title.trim()
                  ? 'opacity-30 cursor-not-allowed'
                  : 'hover:shadow-neon-cyan'
              }`}
            >
              Deploy Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskInput;
