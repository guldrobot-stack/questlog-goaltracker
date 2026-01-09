
import React, { useState, useMemo } from 'react';
import { Flame, Trophy, MessageSquareQuote, Calendar, RefreshCcw, Smartphone, Square, CheckSquare } from 'lucide-react';
import { Goal, ProgressEntry } from '../types';
import { getGamifiedFeedback } from '../services/geminiService';
import { fetchTodaySteps } from '../services/googleFitService';

interface GoalCardProps {
  goal: Goal;
  history: ProgressEntry[];
  onLogProgress: (goalId: string, value: number, source?: 'manual' | 'sync') => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, history, onLogProgress }) => {
  const [feedback, setFeedback] = useState<string>('');
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const goalHistory = useMemo(() => history.filter(h => h.goalId === goal.id), [history, goal.id]);

  const stats = useMemo(() => {
    const now = new Date();
    const getWeekKey = (date: Date) => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + 4 - (d.getDay() || 7));
      const yearStart = new Date(d.getFullYear(), 0, 1);
      const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
      return `${d.getFullYear()}-W${weekNo}`;
    };
    const getDayKey = (date: Date) => date.toISOString().split('T')[0];

    const periodData: Record<string, number> = {};
    goalHistory.forEach(h => {
      const date = new Date(h.date);
      const key = goal.frequency === 'daily' ? getDayKey(date) : getWeekKey(date);
      periodData[key] = (periodData[key] || 0) + h.value;
    });

    const totalAccomplished = Object.values(periodData).filter(val => val >= goal.target).length;
    let currentStreak = 0;
    let checkDate = new Date(now);
    let active = true;

    while (active) {
      const key = goal.frequency === 'daily' ? getDayKey(checkDate) : getWeekKey(checkDate);
      const val = periodData[key] || 0;
      if (val >= goal.target) {
        currentStreak++;
        if (goal.frequency === 'daily') checkDate.setDate(checkDate.getDate() - 1);
        else checkDate.setDate(checkDate.getDate() - 7);
      } else {
        const isCurrent = goal.frequency === 'daily' 
          ? getDayKey(checkDate) === getDayKey(now)
          : getWeekKey(checkDate) === getWeekKey(now);
        if (isCurrent) {
          if (goal.frequency === 'daily') checkDate.setDate(checkDate.getDate() - 1);
          else checkDate.setDate(checkDate.getDate() - 7);
        } else {
          active = false;
        }
      }
      if (currentStreak > 366) active = false;
    }

    return {
      totalAccomplished,
      currentStreak,
      totalPossible: goal.frequency === 'daily' ? 365 : 52,
      currentProgress: periodData[goal.frequency === 'daily' ? getDayKey(now) : getWeekKey(now)] || 0
    };
  }, [goalHistory, goal.target, goal.frequency]);

  const percentage = Math.min(100, (stats.currentProgress / goal.target) * 100);
  const isDone = stats.currentProgress >= goal.target;

  const handleSync = async () => {
    const token = sessionStorage.getItem('google_fit_token');
    if (!token) {
      alert("PLEASE LINK GOOGLE FIT IN THE ARMORY (SETTINGS) FIRST.");
      return;
    }

    setIsSyncing(true);
    try {
      const stepsToday = await fetchTodaySteps(token);
      const delta = stepsToday - stats.currentProgress;
      if (delta > 0) {
        onLogProgress(goal.id, delta, 'sync');
      }
    } catch (err) {
      console.error(err);
      alert("COMMUNICATION WITH THE FITNESS ORACLE FAILED.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCheckManual = (amount: number = 1) => {
    onLogProgress(goal.id, amount, 'manual');
    if (!feedback) {
      // Small delay to allow log to propagate for context
      setTimeout(handleFetchFeedback, 500);
    }
  };

  const handleFetchFeedback = async () => {
    setIsLoadingFeedback(true);
    const msg = await getGamifiedFeedback(goal, goalHistory, stats.currentStreak);
    setFeedback(msg);
    setIsLoadingFeedback(false);
  };

  // Logic for rendering checkboxes
  const renderCheckboxes = () => {
    if (goal.frequency === 'daily') {
      // Daily goals: Always 1 checkbox. If checked, it means target reached.
      return (
        <button 
          onClick={() => !isDone && handleCheckManual(goal.target - stats.currentProgress)}
          disabled={isDone}
          className={`w-full pixel-border p-4 flex items-center justify-center gap-4 transition-all ${isDone ? 'bg-green-900/20 border-green-500/50' : 'bg-slate-800 hover:bg-slate-700'}`}
        >
          {isDone ? <CheckSquare className="text-green-400" size={32} /> : <Square className="text-slate-500" size={32} />}
          <span className={`font-pixel text-[10px] ${isDone ? 'text-green-400' : 'text-slate-300'}`}>
            {isDone ? "DAILY QUEST COMPLETE" : `MARK AS COMPLETE (${goal.target} ${goal.unit})`}
          </span>
        </button>
      );
    } else {
      // Weekly goals:
      // If target is small (<= 10), show multiple checkboxes (e.g., 5 days of sugar free)
      if (goal.target <= 10) {
        const completedUnits = Math.floor(stats.currentProgress);
        return (
          <div className="space-y-3">
            <div className="text-[8px] font-pixel text-slate-500 mb-2">WEEKLY PROGRESS ({completedUnits}/{goal.target})</div>
            <div className="flex flex-wrap gap-3">
              {Array.from({ length: goal.target }).map((_, i) => {
                const checked = i < completedUnits;
                return (
                  <button
                    key={i}
                    disabled={checked || isDone}
                    onClick={() => handleCheckManual(1)}
                    className={`w-12 h-12 pixel-border flex items-center justify-center transition-all ${checked ? 'bg-blue-600/30 border-blue-400' : 'bg-slate-800 hover:bg-slate-700'}`}
                  >
                    {checked ? <CheckSquare size={24} className="text-blue-400" /> : <Square size={24} className="text-slate-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        );
      } else {
        // High target weekly goals (e.g. 70k steps per week): Single checkbox for "Goal Reached" or "Log Milestone"
        return (
          <button 
            onClick={() => !isDone && handleCheckManual(goal.target - stats.currentProgress)}
            disabled={isDone}
            className={`w-full pixel-border p-4 flex items-center justify-center gap-4 transition-all ${isDone ? 'bg-green-900/20 border-green-500/50' : 'bg-slate-800 hover:bg-slate-700'}`}
          >
            {isDone ? <CheckSquare className="text-green-400" size={32} /> : <Square className="text-slate-500" size={32} />}
            <span className={`font-pixel text-[10px] ${isDone ? 'text-green-400' : 'text-slate-300'}`}>
              {isDone ? "WEEKLY QUEST COMPLETE" : `COMPLETE ENTIRE QUEST`}
            </span>
          </button>
        );
      }
    }
  };

  return (
    <div className={`pixel-border p-5 transition-transform hover:-translate-y-1 ${isDone ? 'opacity-90' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="text-[10px] font-pixel text-blue-400">QUEST: {goal.frequency}</div>
            {goal.provider === 'google_fit' && (
              <div className="bg-white px-1 flex items-center shadow-[2px_2px_0_0_#000]">
                <img src="https://www.gstatic.com/images/branding/product/1x/gfit_512dp.png" className="w-3 h-3" alt="Fit" />
              </div>
            )}
          </div>
          <h3 className="text-xl font-pixel leading-tight crt-glow">{goal.title}</h3>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1 text-orange-500 font-pixel text-[10px] bg-black p-1 border border-orange-500/30">
            <Flame size={12} />
            <span>STK:{stats.currentStreak}</span>
          </div>
          <div className="flex items-center gap-1 text-purple-400 font-pixel text-[8px] bg-black p-1 border border-purple-500/30">
            <Calendar size={10} />
            <span>ACC:{stats.totalAccomplished}/{stats.totalPossible}</span>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex justify-between font-pixel text-[8px] tracking-tighter">
          <span className="text-slate-400">PROGRESS XP</span>
          <span className={isDone ? 'text-green-400' : 'text-slate-300'}>
            {Math.floor(stats.currentProgress)}/{goal.target} {goal.unit}
          </span>
        </div>
        
        <div className="pixel-progress">
          <div 
            className={`pixel-progress-bar transition-all duration-500 ease-step ${isDone ? 'bg-green-500' : ''}`}
            style={{ width: `${percentage}%`, background: isDone ? '#4ade80' : undefined }}
          />
        </div>

        {feedback && (
          <div className="bg-black/50 p-3 border-l-4 border-blue-500 font-pixel text-[8px] leading-relaxed text-blue-200 animate-in fade-in zoom-in">
            <div className="flex gap-2 items-start">
              <MessageSquareQuote size={12} className="shrink-0" />
              <p>{feedback}</p>
            </div>
          </div>
        )}

        <div className="pt-2">
          {goal.provider === 'google_fit' && !isDone && (
            <button 
              onClick={handleSync}
              disabled={isSyncing}
              className="w-full pixel-button pixel-button-primary mb-4 py-3 flex items-center justify-center gap-3 font-pixel text-[10px]"
            >
              <RefreshCcw size={16} className={isSyncing ? 'animate-spin-pixel' : ''} />
              {isSyncing ? "SYNCING..." : "SYNC GOOGLE FIT"}
            </button>
          )}

          {renderCheckboxes()}
        </div>

        {!feedback && !isDone && (
          <button onClick={handleFetchFeedback} disabled={isLoadingFeedback} className="w-full text-[8px] font-pixel text-slate-500 hover:text-white transition-colors py-1">
            {isLoadingFeedback ? "COMMUNING WITH SAGE..." : "[ CONSULT SAGE ]"}
          </button>
        )}
      </div>
    </div>
  );
};

export default GoalCard;
