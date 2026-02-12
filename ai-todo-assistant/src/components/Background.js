import React, { useMemo } from 'react';

const Background = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 15 + 10,
      delay: Math.random() * 10,
      color: ['#00f0ff', '#b026ff', '#ff2d95', '#39ff14'][Math.floor(Math.random() * 4)],
      opacity: Math.random() * 0.4 + 0.1,
    }));
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Animated grid */}
      <div className="grid-bg" />

      {/* Gradient orbs */}
      <div
        className="absolute w-96 h-96 rounded-full opacity-10 animate-pulse-slow"
        style={{
          background: 'radial-gradient(circle, #00f0ff 0%, transparent 70%)',
          top: '-10%',
          right: '-5%',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute w-80 h-80 rounded-full opacity-10 animate-pulse-slow"
        style={{
          background: 'radial-gradient(circle, #b026ff 0%, transparent 70%)',
          bottom: '-5%',
          left: '-5%',
          filter: 'blur(60px)',
          animationDelay: '1.5s',
        }}
      />
      <div
        className="absolute w-64 h-64 rounded-full opacity-5 animate-pulse-slow"
        style={{
          background: 'radial-gradient(circle, #ff2d95 0%, transparent 70%)',
          top: '40%',
          left: '50%',
          filter: 'blur(50px)',
          animationDelay: '3s',
        }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Horizontal scan line */}
      <div
        className="absolute left-0 w-full h-px opacity-20"
        style={{
          background: 'linear-gradient(90deg, transparent, #00f0ff, transparent)',
          animation: 'scan 4s linear infinite',
        }}
      />
    </div>
  );
};

export default Background;
