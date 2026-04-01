import React, { useEffect, useState } from 'react';

const FinancialScoreCard = ({ income, expenses, savings, savingsRate }) => {
  const [score, setScore] = useState(0);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Simple scoring logic based on savings rate
    let calculated = 0;
    if (savingsRate >= 50) calculated = 95;
    else if (savingsRate >= 40) calculated = 85;
    else if (savingsRate >= 30) calculated = 75;
    else if (savingsRate >= 20) calculated = 62;
    else if (savingsRate >= 10) calculated = 48;
    else if (savingsRate >= 0) calculated = 30;
    else calculated = 15;
    setScore(calculated);
  }, [savingsRate]);

  useEffect(() => {
    let start = 0;
    const step = score / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  const getScoreColor = () => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-violet-400';
    if (score >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  const circumference = 2 * Math.PI * 54;
  const strokeDash = (score / 100) * circumference;

  return (
    <div className="relative bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent pointer-events-none" />
      <p className="text-zinc-400 text-xs font-medium uppercase tracking-widest mb-4">Financial Health</p>
      <div className="flex items-center gap-6">
        {/* Circular progress */}
        <div className="relative w-32 h-32 flex-shrink-0">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="54"
              fill="none"
              stroke={score >= 80 ? '#34d399' : score >= 60 ? '#8b5cf6' : score >= 40 ? '#fbbf24' : '#f87171'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              style={{ transition: 'stroke-dasharray 1s ease-in-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${getScoreColor()}`}>{animatedScore}</span>
            <span className="text-zinc-500 text-xs">/100</span>
          </div>
        </div>
        {/* Score details */}
        <div className="flex-1 space-y-3">
          <div>
            <p className={`text-lg font-semibold ${getScoreColor()}`}>{getScoreLabel()}</p>
            <p className="text-zinc-500 text-xs mt-0.5">Based on your savings rate</p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500">Savings rate</span>
              <span className="text-white font-medium">{savingsRate?.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-zinc-500">Net savings</span>
              <span className={`font-medium ${savings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ₹{savings?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialScoreCard;