import React, { useState, useEffect } from 'react';

const Header = () => {
  const [time, setTime] = useState(new Date());
  const [statusText, setStatusText] = useState('');
  const [statusIndex, setStatusIndex] = useState(0);

  const statusMessages = [
    'NEURAL NETWORK ACTIVE',
    'TASK OPTIMIZATION READY',
    'PRODUCTIVITY ENGINE ONLINE',
    'AI ASSISTANT STANDING BY',
    'QUANTUM SCHEDULER SYNCED',
  ];

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const message = statusMessages[statusIndex];
    let charIndex = 0;
    setStatusText('');

    const typeInterval = setInterval(() => {
      if (charIndex <= message.length) {
        setStatusText(message.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setTimeout(() => {
          setStatusIndex((prev) => (prev + 1) % statusMessages.length);
        }, 3000);
      }
    }, 50);

    return () => clearInterval(typeInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusIndex]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <header className="relative z-10 animate-slideDown">
      <div className="glass-strong rounded-2xl p-6 mb-8">
        {/* Top bar with time */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="font-rajdhani text-xs tracking-widest text-neon-cyan opacity-70 uppercase">
              System Online
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-rajdhani text-xs tracking-wider text-gray-500">
              {formatDate(time)}
            </span>
            <span className="font-orbitron text-sm neon-text tracking-wider">
              {formatTime(time)}
            </span>
          </div>
        </div>

        {/* Main title */}
        <div className="text-center mb-4">
          <h1 className="font-orbitron text-3xl sm:text-4xl md:text-5xl font-bold tracking-wider mb-2">
            <span className="neon-text">AI</span>
            <span className="text-white mx-2">—</span>
            <span className="neon-text-purple">TODO</span>
          </h1>
          <div className="w-48 h-px mx-auto bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-50" />
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex gap-1">
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0s' }} />
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
          <span className="font-orbitron text-xs tracking-[0.3em] text-neon-cyan opacity-70 min-w-[280px] text-center">
            {statusText}
            <span className="animate-pulse">_</span>
          </span>
          <div className="flex gap-1">
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0.4s' }} />
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-1 h-3 bg-neon-cyan opacity-60 animate-pulse" style={{ animationDelay: '0s' }} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
