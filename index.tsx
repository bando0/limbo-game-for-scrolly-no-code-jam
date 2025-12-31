// Next, React
import { FC, useState } from 'react';
import pkg from '../../../package.json';
import React from 'react';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  // --- Menu State ---
  const [showMainMenu, setShowMainMenu] = React.useState(true);

  // --- Game State ---
  const [balance, setBalance] = React.useState(20000);
  const [betAmount, setBetAmount] = React.useState(100);
  const [leverage, setLeverage] = React.useState(2.0);
  const [multiplier, setMultiplier] = React.useState(1.0);
  const [status, setStatus] = React.useState<'IDLE' | 'FLYING' | 'CRASHED' | 'CASHED' | 'GAMEOVER'>('IDLE');
  const [history, setHistory] = React.useState<{ val: number; win: boolean }[]>([]);

  // --- Graph State ---
  const [graphPoints, setGraphPoints] = React.useState<number[]>([]);

  // --- Leaderboard State ---
  const [leaderboard, setLeaderboard] = React.useState<{
    id: number;
    name: string;
    bet: number;
    mult: number | null;
    status: 'betting' | 'cashed' | 'crashed';
    time: number;
  }[]>([]);

  // --- Refs ---
  const reqRef = React.useRef<number>();
  const startTimeRef = React.useRef<number>(0);
  const crashPointRef = React.useRef<number>(0);
  const leaderboardIdRef = React.useRef(0);

  // --- Constants ---
  const GAME_SPEED = 0.00006;
  const MIN_BET = 10;
  const PLAYER_NAMES = [
    '🎰 CryptoKing', '💎 DiamondHands', '🚀 MoonShot', '🐋 WhaleAlert',
    '⚡ LightningBet', '🎲 LuckyDice', '🔥 HotStreak', '💰 BigMoney',
    '🌟 StarPlayer', '🎯 Sniper420', '👑 RoyalFlush', '🦊 FoxyGambler',
    '🐺 LoneWolf', '🎪 JackpotJoe', '💸 CashFlow', '🏆 Champion',
    '🌙 NightOwl', '⭐ AllStar', '🎭 MysteryMan', '🔮 Oracle'
  ];

  // Derived State
  const isInsufficientBalance = betAmount > balance;

  // --- Helpers ---
  const getRandomPlayer = () => PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)];
  const getRandomBet = () => Math.floor(Math.random() * 5000) + 50;

  const getShakeIntensity = () => {
    if (status !== 'FLYING') return '';
    if (multiplier > 10) return 'animate-ping';
    if (multiplier > 5) return 'animate-bounce';
    return 'animate-pulse';
  };

  // --- Simulated Players ---
  const addFakePlayer = (currentMult: number) => {
    const shouldAdd = Math.random() < 0.15; // 15% chance each frame
    if (!shouldAdd) return;

    const isCashout = Math.random() < 0.4 && currentMult > 1.2;

    leaderboardIdRef.current += 1;
    const newEntry = {
      id: leaderboardIdRef.current,
      name: getRandomPlayer(),
      bet: getRandomBet(),
      mult: isCashout ? currentMult : null,
      status: isCashout ? 'cashed' as const : 'betting' as const,
      time: Date.now()
    };

    setLeaderboard(prev => [newEntry, ...prev].slice(0, 8));
  };

  const crashAllBettingPlayers = (crashMult: number) => {
    setLeaderboard(prev =>
      prev.map(p => p.status === 'betting'
        ? { ...p, status: 'crashed' as const, mult: crashMult }
        : p
      )
    );
  };

  // --- Game Logic ---
  const startGame = () => {
    if (balance < betAmount || isInsufficientBalance) return;

    setBalance(prev => prev - betAmount);
    setStatus('FLYING');
    setMultiplier(1.0);
    setGraphPoints([1.0]);
    setLeaderboard([]);

    // Add initial fake players
    for (let i = 0; i < 3; i++) {
      leaderboardIdRef.current += 1;
      setLeaderboard(prev => [...prev, {
        id: leaderboardIdRef.current,
        name: getRandomPlayer(),
        bet: getRandomBet(),
        mult: null,
        status: 'betting' as const,
        time: Date.now()
      }]);
    }

    const r = Math.random();
    let crash = 0.99 / (1 - r);
    if (crash < 1) crash = 1;
    crashPointRef.current = crash;

    startTimeRef.current = Date.now();
    loop();
  };

  const loop = () => {
    const now = Date.now();
    const elapsed = now - startTimeRef.current;
    const nextMult = Math.exp(GAME_SPEED * elapsed);

    setMultiplier(nextMult);

    // Update graph (sample every ~100ms worth of frames)
    if (Math.random() < 0.1) {
      setGraphPoints(prev => [...prev, nextMult].slice(-50));
    }

    // Add fake player activity
    addFakePlayer(nextMult);

    if (leverage > 1.0 && nextMult >= leverage) {
      doCashOut(leverage);
      return;
    }

    if (nextMult >= crashPointRef.current) {
      doCrash(nextMult);
    } else {
      reqRef.current = requestAnimationFrame(loop);
    }
  };

  const doCrash = (finalVal: number) => {
    setStatus('CRASHED');
    setHistory(prev => [{ val: finalVal, win: false }, ...prev].slice(0, 5));
    setGraphPoints(prev => [...prev, finalVal]);
    crashAllBettingPlayers(finalVal);
    cancelAnimationFrame(reqRef.current!);
  };

  const doCashOut = (cashoutVal: number) => {
    const winAmount = Math.floor(betAmount * cashoutVal);
    setBalance(prev => prev + winAmount);
    setStatus('CASHED');
    setHistory(prev => [{ val: cashoutVal, win: true }, ...prev].slice(0, 5));
    cancelAnimationFrame(reqRef.current!);
  };

  const handleMainButton = () => {
    if (isInsufficientBalance && status === 'IDLE') return;

    if (status === 'IDLE' || status === 'CRASHED' || status === 'CASHED') {
      startGame();
    } else if (status === 'FLYING') {
      doCashOut(multiplier);
    } else if (status === 'GAMEOVER') {
      setBalance(20000);
      setStatus('IDLE');
    }
  };

  const adjustBet = (amt: number) => {
    if (status === 'FLYING') return;
    setBetAmount(prev => Math.max(MIN_BET, prev + amt));
  };

  const handleEndGame = () => {
    setStatus('GAMEOVER');
  };

  React.useEffect(() => {
    return () => cancelAnimationFrame(reqRef.current!);
  }, []);

  // --- Graph Rendering with Rocket ---
  const renderGraph = () => {
    const width = 280;
    const height = 120;
    const maxMult = Math.max(...graphPoints, 2);
    const minMult = 1;

    // Calculate rocket position
    const getRocketPosition = () => {
      if (graphPoints.length < 1) return { x: 20, y: height - 20, angle: -45 };

      const lastIdx = graphPoints.length - 1;
      const x = graphPoints.length < 2 ? 20 : (lastIdx / Math.max(49, graphPoints.length - 1)) * (width - 40) + 20;
      const y = height - 20 - ((graphPoints[lastIdx] - minMult) / (maxMult - minMult)) * (height - 40);

      // Calculate angle based on slope
      let angle = -45;
      if (graphPoints.length >= 2) {
        const prevY = height - 20 - ((graphPoints[lastIdx - 1] - minMult) / (maxMult - minMult)) * (height - 40);
        const prevX = ((lastIdx - 1) / Math.max(49, graphPoints.length - 1)) * (width - 40) + 20;
        const dx = x - prevX;
        const dy = y - prevY;
        angle = Math.atan2(dy, dx) * (180 / Math.PI);
      }

      return { x, y, angle };
    };

    const rocketPos = getRocketPosition();

    // Trail points for the rocket path
    const trailPoints = graphPoints.map((val, i) => {
      const x = (i / Math.max(49, graphPoints.length - 1)) * (width - 40) + 20;
      const y = height - 20 - ((val - minMult) / (maxMult - minMult)) * (height - 40);
      return `${x},${y}`;
    }).join(' ');

    // Static star positions (pre-generated to avoid hook issues)
    const stars = [
      { x: 45, y: 15, size: 1.5, opacity: 0.4 },
      { x: 120, y: 8, size: 2, opacity: 0.6 },
      { x: 200, y: 25, size: 1, opacity: 0.3 },
      { x: 75, y: 45, size: 1.8, opacity: 0.5 },
      { x: 180, y: 55, size: 1.2, opacity: 0.4 },
      { x: 30, y: 70, size: 2.2, opacity: 0.7 },
      { x: 250, y: 40, size: 1.5, opacity: 0.5 },
      { x: 150, y: 85, size: 1, opacity: 0.35 },
      { x: 90, y: 95, size: 1.8, opacity: 0.45 },
      { x: 220, y: 75, size: 1.3, opacity: 0.55 },
      { x: 60, y: 30, size: 1.6, opacity: 0.4 },
      { x: 130, y: 65, size: 2.1, opacity: 0.6 },
      { x: 270, y: 20, size: 1.4, opacity: 0.5 },
      { x: 15, y: 50, size: 1.9, opacity: 0.45 },
      { x: 240, y: 100, size: 1.1, opacity: 0.35 }
    ];

    return (
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          {/* Trail gradient */}
          <linearGradient id="trailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={status === 'CRASHED' ? '#ef4444' : '#f97316'} stopOpacity="0.1" />
            <stop offset="50%" stopColor={status === 'CRASHED' ? '#ef4444' : '#f97316'} stopOpacity="0.5" />
            <stop offset="100%" stopColor={status === 'CRASHED' ? '#ef4444' : '#fbbf24'} stopOpacity="1" />
          </linearGradient>

          {/* Flame gradient */}
          <linearGradient id="flameGradient" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="30%" stopColor="#fbbf24" />
            <stop offset="60%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </linearGradient>

          {/* Glow filter */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Explosion filter */}
          <filter id="explosion" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Stars background */}
        {stars.map((star, i) => (
          <circle
            key={i}
            cx={star.x}
            cy={star.y}
            r={star.size}
            fill="white"
            opacity={star.opacity}
            className={status === 'FLYING' ? 'animate-pulse' : ''}
          />
        ))}

        {/* Grid lines */}
        {[1, 2, 3, 4].map(i => (
          <line
            key={i}
            x1="0"
            y1={height - (height / 4) * i}
            x2={width}
            y2={height - (height / 4) * i}
            stroke="rgba(255,255,255,0.05)"
            strokeDasharray="4,4"
          />
        ))}

        {/* Ground line */}
        <line x1="0" y1={height - 10} x2={width} y2={height - 10} stroke="rgba(255,255,255,0.2)" strokeWidth="2" />

        {/* Trail path (smoke/fire trail) */}
        {graphPoints.length >= 2 && (
          <polyline
            points={trailPoints}
            fill="none"
            stroke="url(#trailGradient)"
            strokeWidth={status === 'CRASHED' ? '4' : '6'}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
            className={status === 'CRASHED' ? '' : 'drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]'}
          />
        )}

        {/* Crash explosion */}
        {status === 'CRASHED' && (
          <g filter="url(#explosion)">
            {/* Explosion circles */}
            <circle cx={rocketPos.x} cy={rocketPos.y} r="25" fill="#ef4444" opacity="0.6" className="animate-ping" />
            <circle cx={rocketPos.x} cy={rocketPos.y} r="18" fill="#f97316" opacity="0.7" className="animate-pulse" />
            <circle cx={rocketPos.x} cy={rocketPos.y} r="10" fill="#fbbf24" opacity="0.9" />

            {/* Explosion particles */}
            {[...Array(8)].map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              const dist = 20 + Math.random() * 15;
              return (
                <circle
                  key={i}
                  cx={rocketPos.x + Math.cos(angle) * dist}
                  cy={rocketPos.y + Math.sin(angle) * dist}
                  r="4"
                  fill={i % 2 === 0 ? '#ef4444' : '#f97316'}
                  className="animate-ping"
                />
              );
            })}

            {/* CRASH text */}
            <text
              x={rocketPos.x}
              y={rocketPos.y - 35}
              fill="#ef4444"
              fontSize="14"
              fontWeight="bold"
              textAnchor="middle"
              className="drop-shadow-lg"
            >
              💥 CRASHED!
            </text>
          </g>
        )}

        {/* Rocket (only show if not crashed) */}
        {status !== 'CRASHED' && (
          <g transform={`translate(${rocketPos.x}, ${rocketPos.y}) rotate(${rocketPos.angle + 90})`}>
            {/* Flame exhaust */}
            {status === 'FLYING' && (
              <g className="animate-pulse">
                {/* Main flame */}
                <ellipse cx="0" cy="22" rx="5" ry="15" fill="url(#flameGradient)" opacity="0.9" />
                <ellipse cx="0" cy="20" rx="3" ry="10" fill="#fef3c7" opacity="0.8" />

                {/* Flame particles */}
                <circle cx="-3" cy="28" r="2" fill="#f97316" className="animate-bounce" opacity="0.7" />
                <circle cx="3" cy="30" r="1.5" fill="#fbbf24" className="animate-bounce" opacity="0.6" />
                <circle cx="0" cy="32" r="2" fill="#ef4444" className="animate-ping" opacity="0.5" />
              </g>
            )}

            {/* Rocket body */}
            <g filter={status === 'FLYING' ? 'url(#glow)' : ''}>
              {/* Nose cone */}
              <path d="M0,-12 L-5,0 L5,0 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />

              {/* Body */}
              <rect x="-5" y="0" width="10" height="14" rx="1" fill="linear-gradient(#f1f5f9, #cbd5e1)" stroke="#94a3b8" strokeWidth="0.5" />
              <rect x="-5" y="0" width="10" height="14" rx="1" fill="#e2e8f0" />

              {/* Window */}
              <circle cx="0" cy="4" r="3" fill="#0ea5e9" stroke="#0284c7" strokeWidth="0.5" />
              <circle cx="-1" cy="3" r="1" fill="white" opacity="0.6" />

              {/* Fins */}
              <path d="M-5,10 L-10,16 L-5,14 Z" fill="#ef4444" stroke="#dc2626" strokeWidth="0.5" />
              <path d="M5,10 L10,16 L5,14 Z" fill="#ef4444" stroke="#dc2626" strokeWidth="0.5" />

              {/* Bottom engine */}
              <rect x="-4" y="14" width="8" height="3" rx="0.5" fill="#475569" />
              <rect x="-2" y="16" width="4" height="2" fill="#1e293b" />
            </g>
          </g>
        )}

        {/* Cash out success indicator */}
        {status === 'CASHED' && (
          <g>
            <circle cx={rocketPos.x} cy={rocketPos.y} r="20" fill="#22c55e" opacity="0.3" className="animate-ping" />
            <text
              x={rocketPos.x}
              y={rocketPos.y - 30}
              fill="#22c55e"
              fontSize="14"
              fontWeight="bold"
              textAnchor="middle"
            >
              ✅ SAFE!
            </text>
          </g>
        )}

        {/* Multiplier labels on right side */}
        {[1, 2, 3, 4].map(i => {
          const labelMult = minMult + ((maxMult - minMult) / 4) * i;
          return (
            <text
              key={i}
              x={width - 5}
              y={height - (height / 4) * i - 5}
              fill="rgba(255,255,255,0.3)"
              fontSize="8"
              textAnchor="end"
            >
              {labelMult.toFixed(1)}x
            </text>
          );
        })}
      </svg>
    );
  };

  // --- Main Menu Component ---
  const MainMenu = () => (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-black overflow-hidden rounded-3xl">

      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating icons */}
        <div className="absolute top-[10%] left-[10%] text-3xl animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>🎰</div>
        <div className="absolute top-[20%] right-[15%] text-2xl animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '2.5s' }}>💎</div>
        <div className="absolute bottom-[30%] left-[8%] text-2xl animate-bounce" style={{ animationDelay: '1s', animationDuration: '2.8s' }}>🃏</div>
        <div className="absolute bottom-[25%] right-[12%] text-3xl animate-bounce" style={{ animationDelay: '0.3s', animationDuration: '3.2s' }}>🎲</div>
        <div className="absolute top-[40%] left-[5%] text-xl animate-pulse" style={{ animationDelay: '0.7s' }}>✨</div>
        <div className="absolute top-[35%] right-[8%] text-xl animate-pulse" style={{ animationDelay: '1.2s' }}>⭐</div>
        <div className="absolute bottom-[45%] left-[20%] text-lg animate-pulse" style={{ animationDelay: '0.2s' }}>💫</div>
        <div className="absolute top-[60%] right-[20%] text-lg animate-pulse" style={{ animationDelay: '0.9s' }}>🌟</div>

        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-24 h-24 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-amber-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
      </div>

      {/* Scanlines overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none opacity-30" />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">

        {/* Casino Logo */}
        <div className="mb-3 relative">
          <div className="text-5xl mb-1 drop-shadow-[0_0_30px_rgba(251,191,36,0.5)]">🚀</div>
          <div className="absolute inset-0 -z-10 animate-ping opacity-20">
            <div className="w-full h-full bg-amber-400/30 rounded-full blur-xl" />
          </div>
        </div>

        {/* Title with neon effect */}
        <h1 className="text-3xl font-black mb-0.5 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(251,191,36,0.4)]">
          WELCOME
        </h1>
        <h2 className="text-lg font-bold mb-1 bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
          TO THE CASINO
        </h2>

        {/* Tagline */}
        <p className="text-slate-400 text-[10px] mb-4 tracking-widest uppercase">
          🎰 Bet • Watch • Cash Out 🎰
        </p>

        {/* Decorative line */}
        <div className="w-40 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent mb-4" />

        {/* Stats preview */}
        <div className="flex gap-3 mb-5">
          <div className="flex flex-col items-center bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700/50">
            <span className="text-amber-400 text-sm font-bold">$20,000</span>
            <span className="text-[8px] text-slate-500 uppercase">Starting Balance</span>
          </div>
          <div className="flex flex-col items-center bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700/50">
            <span className="text-cyan-400 text-sm font-bold">∞</span>
            <span className="text-[8px] text-slate-500 uppercase">Max Multiplier</span>
          </div>
        </div>

        {/* Enter button with shimmer effect */}
        <button
          onClick={() => setShowMainMenu(false)}
          className="relative group px-8 py-3 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 rounded-xl font-black text-base text-slate-900 uppercase tracking-wider shadow-[0_0_30px_rgba(251,191,36,0.4)] hover:shadow-[0_0_50px_rgba(251,191,36,0.6)] transform hover:scale-105 transition-all duration-300 overflow-hidden"
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />

          <span className="relative flex items-center gap-2">
            🎰 Enter Casino
          </span>
        </button>

        {/* Warning text */}
        <p className="mt-4 text-[8px] text-slate-600 max-w-[180px]">
          🎮 For entertainment purposes only. Play responsibly!
        </p>

        {/* Decorative bottom cards */}
        <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 opacity-30">
          <span className="text-sm">♠️</span>
          <span className="text-sm">♥️</span>
          <span className="text-sm">♦️</span>
          <span className="text-sm">♣️</span>
        </div>
      </div>
    </div>
  );

  // --- Render ---
  return (
    <div className="flex items-center justify-center w-full min-h-screen bg-neutral-900 p-2 font-mono">
      <div className="relative w-full max-w-sm aspect-[9/16] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 flex flex-col">

        {/* Main Menu Overlay */}
        {showMainMenu && <MainMenu />}

        {/* Hyperspace Background */}
        <div className="absolute inset-0 opacity-30 select-none pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0)_0%,rgba(56,189,248,0.1)_50%,rgba(30,41,59,0)_100%)] bg-[length:100%_4px] animate-[pulse_3s_linear_infinite]" />
          <div className={`absolute w-full h-[200%] -top-[100%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-700 via-transparent to-transparent opacity-20 ${status === 'FLYING' ? 'translate-y-1/2 transition-transform duration-[2000ms] ease-linear' : ''}`} />
        </div>

        {/* Header */}
        <div className="relative z-10 flex justify-between items-center p-3 bg-slate-800/80 backdrop-blur-md border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-colors ${isInsufficientBalance ? 'bg-red-500 border-red-300 text-white animate-pulse' : 'bg-yellow-500 border-yellow-300 text-yellow-900'}`}>$</div>
            <span className={`text-lg font-bold tracking-widest transition-colors ${isInsufficientBalance ? 'text-red-500' : 'text-white'}`}>{balance.toLocaleString()}</span>
          </div>
          <button onClick={handleEndGame} className="text-[10px] text-red-400 hover:text-red-300 uppercase font-semibold">End</button>
        </div>

        {/* History */}
        <div className="relative z-10 flex gap-1.5 px-3 py-1.5 overflow-hidden items-center justify-end h-7">
          {history.map((h, i) => (
            <div key={i} className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${h.win ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'bg-rose-500/20 text-rose-400 border border-rose-500/50'}`}>
              {h.val.toFixed(2)}x
            </div>
          ))}
        </div>

        {/* Rocket Launch Pad */}
        <div className="relative z-10 mx-3 mb-2 p-2 bg-gradient-to-b from-slate-900 via-slate-800/80 to-slate-900 rounded-xl border border-slate-700/50 overflow-hidden">
          {/* Starfield background */}
          <div className="absolute inset-0 bg-[radial-gradient(white_1px,transparent_1px)] bg-[size:20px_20px] opacity-10" />

          <div className="relative flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase text-orange-400 font-bold flex items-center gap-1">
              🚀 LAUNCH PAD
            </span>
            <span className="text-[9px] text-slate-500">
              {status === 'FLYING' ? '🔥 FLYING' : status === 'CRASHED' ? '💥 CRASHED' : status === 'CASHED' ? '✅ SAFE' : '⏸️ READY'}
            </span>
          </div>
          <div className="relative flex justify-center items-center h-[130px]">
            {status === 'IDLE' ? (
              <div className="flex flex-col items-center gap-2">
                <div className="text-3xl">🚀</div>
                <span className="text-slate-500 text-[10px]">Place bet to launch</span>
              </div>
            ) : (
              renderGraph()
            )}
          </div>
        </div>

        {/* Game Status Display */}
        <div className="relative z-20 flex-shrink-0 flex flex-col items-center justify-center py-2">
          <div className={`text-4xl font-black tracking-tighter transition-colors duration-100 ${status === 'CRASHED' ? 'text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.6)]' :
            status === 'CASHED' ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]' :
              'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]'
            }`}>
            {status === 'IDLE' ? 'READY' :
              status === 'GAMEOVER' ? 'GAME OVER' :
                status === 'CRASHED' ? `💥 ${multiplier.toFixed(2)}x` :
                  status === 'CASHED' ? `✅ ${multiplier.toFixed(2)}x` :
                    `${multiplier.toFixed(2)}x`}
          </div>

          {status === 'CASHED' && (
            <div className="mt-1 px-3 py-1 bg-emerald-500 text-slate-900 text-sm font-bold rounded-full animate-bounce">
              +${Math.floor(betAmount * multiplier).toLocaleString()}
            </div>
          )}
          {status === 'CRASHED' && (
            <div className="mt-1 px-3 py-1 bg-rose-500 text-white text-sm font-bold rounded-full animate-pulse">
              -${betAmount.toLocaleString()}
            </div>
          )}
        </div>

        {/* Live Leaderboard */}
        <div className="relative z-10 mx-3 mb-2 flex-1 min-h-0 bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
          <div className="flex justify-between items-center px-2 py-1.5 border-b border-slate-700/50">
            <span className="text-[9px] uppercase text-fuchsia-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Live Players
            </span>
            <span className="text-[9px] text-slate-500">{leaderboard.filter(p => p.status === 'betting').length} active</span>
          </div>
          <div className="overflow-y-auto max-h-[120px] scrollbar-thin scrollbar-thumb-slate-700">
            {leaderboard.length === 0 ? (
              <div className="flex items-center justify-center h-16 text-slate-600 text-[10px]">
                Waiting for players...
              </div>
            ) : (
              leaderboard.map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between px-2 py-1.5 border-b border-slate-700/30 text-[10px] transition-all duration-300 ${player.status === 'cashed'
                    ? 'bg-emerald-500/10'
                    : player.status === 'crashed'
                      ? 'bg-rose-500/10'
                      : ''
                    }`}
                >
                  <div className="flex items-center gap-1.5 truncate flex-1">
                    <span className="truncate max-w-[80px]">{player.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 font-semibold">${player.bet.toLocaleString()}</span>
                    {player.status === 'betting' ? (
                      <span className="text-cyan-400 font-bold animate-pulse">🎯</span>
                    ) : player.status === 'cashed' ? (
                      <span className="text-emerald-400 font-bold">✅ {player.mult?.toFixed(2)}x</span>
                    ) : (
                      <span className="text-rose-400 font-bold">💥 {player.mult?.toFixed(2)}x</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="relative z-20 bg-slate-800/90 backdrop-blur-xl border-t border-slate-700 p-3 flex flex-col gap-3 rounded-t-2xl shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">

          <div className="flex gap-2">
            {/* Bet Input */}
            <div className="flex-1 flex flex-col gap-1 relative">
              <label className="text-[9px] uppercase text-cyan-400 font-bold tracking-wider">Bet</label>
              <div className={`bg-slate-900 rounded-lg p-1.5 flex items-center border transition-all ${isInsufficientBalance ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-700 focus-within:border-cyan-500'}`}>
                <span className={`mr-1 text-sm ${isInsufficientBalance ? 'text-red-500' : 'text-slate-500'}`}>$</span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  className={`bg-transparent font-bold w-full outline-none text-right text-sm ${isInsufficientBalance ? 'text-red-500' : 'text-white'}`}
                  disabled={status === 'FLYING'}
                />
              </div>
              {isInsufficientBalance && (
                <div className="absolute -top-5 right-0 bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold animate-bounce">
                  LOW FUNDS
                </div>
              )}
              <div className="flex gap-1 mt-0.5">
                <button onClick={() => adjustBet(betAmount)} disabled={status === 'FLYING'} className="flex-1 bg-slate-700 rounded py-0.5 text-[9px] text-white hover:bg-slate-600 disabled:opacity-50">x2</button>
                <button onClick={() => setBetAmount(Math.floor(betAmount / 2))} disabled={status === 'FLYING'} className="flex-1 bg-slate-700 rounded py-0.5 text-[9px] text-white hover:bg-slate-600 disabled:opacity-50">/2</button>
              </div>
            </div>

            {/* Auto Cashout */}
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[9px] uppercase text-fuchsia-400 font-bold tracking-wider">Auto Cash</label>
              <div className="bg-slate-900 rounded-lg p-1.5 flex items-center border border-slate-700 focus-within:border-fuchsia-500 transition-colors">
                <span className="text-slate-500 mr-1 text-sm">x</span>
                <input
                  type="number"
                  step="0.1"
                  value={leverage}
                  onChange={(e) => setLeverage(Number(e.target.value))}
                  className="bg-transparent text-white font-bold w-full outline-none text-right text-sm"
                  disabled={status === 'FLYING'}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleMainButton}
            disabled={status === 'GAMEOVER' || (isInsufficientBalance && status === 'IDLE')}
            className={`
                    w-full py-3 rounded-xl text-lg font-black uppercase tracking-widest shadow-lg transform transition-all active:scale-95
                    ${isInsufficientBalance && status === 'IDLE'
                ? 'bg-slate-800 text-red-500 border border-red-900/50 cursor-not-allowed opacity-75'
                : status === 'IDLE' || status === 'CRASHED' || status === 'CASHED'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-emerald-500/20'
                  : status === 'FLYING'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white shadow-orange-500/20 animate-[pulse_0.5s_infinite]'
                    : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }
                `}
          >
            {status === 'IDLE' ? (isInsufficientBalance ? 'Low Balance' : '🚀 Place Bet') :
              status === 'FLYING' ? '💰 CASH OUT' :
                status === 'GAMEOVER' ? 'Restart' :
                  '🔁 Rebet'}
          </button>

          {status === 'GAMEOVER' && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm rounded-t-2xl">
              <div className="text-center px-4">
                <div className="text-4xl mb-2">💀</div>
                <h2 className="text-2xl font-black text-rose-500 mb-1">GAME OVER</h2>
                <p className="text-slate-400 text-xs mb-4">Better luck next time!</p>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => { setBalance(20000); setStatus('IDLE'); setLeaderboard([]); setGraphPoints([]); }}
                    className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-full hover:from-emerald-400 hover:to-cyan-400 text-sm transition-all"
                  >
                    🔄 Play Again
                  </button>
                  <button
                    onClick={() => { setBalance(20000); setStatus('IDLE'); setLeaderboard([]); setGraphPoints([]); setShowMainMenu(true); }}
                    className="px-6 py-2 bg-slate-700 text-slate-300 font-bold rounded-full hover:bg-slate-600 text-sm transition-all"
                  >
                    🏠 Main Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};



