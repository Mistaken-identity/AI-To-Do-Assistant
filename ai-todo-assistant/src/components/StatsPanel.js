import React from 'react';

const StatCard = ({ label, value, color, glowClass }) => (
  <div className="glass rounded-xl p-4 flex flex-col items-center justify-center min-w-[120px] transition-all duration-300 hover:scale-105">
    <span
      className={`font-orbitron text-2xl sm:text-3xl font-bold ${glowClass}`}
    >
      {value}
    </span>
    <span className="font-rajdhani text-xs tracking-widest uppercase mt-1 opacity-50">
      {label}
    </span>
    <div
      className="w-full h-px mt-2 opacity-30"
      style={{
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }}
    />
  </div>
);

const StatsPanel = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="animate-fadeIn mb-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan/30 to-transparent" />
        <span className="font-orbitron text-xs tracking-[0.3em] text-neon-cyan/50 uppercase">
          Mission Status
        </span>
        <div className="h-px flex-1 bg-gradient-to-l from-neon-cyan/30 to-transparent" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Total"
          value={total}
          color="#00f0ff"
          glowClass="neon-text"
        />
        <StatCard
          label="Active"
          value={active}
          color="#b026ff"
          glowClass="neon-text-purple"
        />
        <StatCard
          label="Done"
          value={completed}
          color="#39ff14"
          glowClass="neon-text-green"
        />
        <StatCard
          label="Progress"
          value={`${completionRate}%`}
          color="#ff2d95"
          glowClass="neon-text-pink"
        />
      </div>

      {/* Progress bar */}
      <div className="mt-4 glass rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${completionRate}%`,
            background: 'linear-gradient(90deg, #00f0ff, #b026ff, #ff2d95)',
            boxShadow: '0 0 10px rgba(0, 240, 255, 0.5)',
          }}
        />
      </div>
    </div>
  );
};

export default StatsPanel;
