
import React, { useState, useEffect, useMemo } from 'react';
import { LayoutDashboard, History as HistoryIcon, Settings, Swords, Sparkles, Trash2, Calendar, BrainCircuit, X, Wand2, Shield, Gem, ScrollText, Lock, KeyRound, Smartphone, Terminal, ChevronRight, Zap } from 'lucide-react';
import { Goal, ProgressEntry, AppData } from './types';
import GoalCard from './components/GoalCard';
import FileUploader from './components/FileUploader';
import PlayerAvatar from './components/PlayerAvatar';
import { getCategoryAdvice } from './services/geminiService';
import { initGoogleFitAuth } from './services/googleFitService';

const SECRET_WORD = "ADVENTURE"; 

const App: React.FC = () => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [passAttempt, setPassAttempt] = useState<string>("");
  const [authError, setAuthError] = useState<boolean>(false);
  const [isFitLinked, setIsFitLinked] = useState<boolean>(false);
  const [showDebug, setShowDebug] = useState<boolean>(false);

  const [appData, setAppData] = useState<AppData | null>(null);
  const [history, setHistory] = useState<ProgressEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'settings'>('dashboard');
  
  const [categoryAdvice, setCategoryAdvice] = useState<{category: string, text: string} | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState<string | null>(null);

  // Persistence and Logging for Learning
  useEffect(() => {
    const auth = localStorage.getItem('questlog_auth');
    if (auth === 'true') setIsAuthorized(true);
    
    const savedAppData = localStorage.getItem('questlog_goals');
    const savedHistory = localStorage.getItem('questlog_history');
    if (savedAppData) setAppData(JSON.parse(savedAppData));
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const fitStatus = localStorage.getItem('questlog_fit_linked');
    if (fitStatus === 'true') setIsFitLinked(true);
  }, []);

  // Professional Tip: Always log state updates when learning a new framework
  useEffect(() => {
    if (appData) {
      console.log("%c[QuestLog] Quests Updated", "color: #3b82f6; font-weight: bold;", appData);
      localStorage.setItem('questlog_goals', JSON.stringify(appData));
    }
  }, [appData]);

  useEffect(() => {
    console.log("%c[QuestLog] History Logged", "color: #a855f7; font-weight: bold;", history);
    localStorage.setItem('questlog_history', JSON.stringify(history));
  }, [history]);

  const handleLinkFit = () => {
    initGoogleFitAuth((token) => {
      setIsFitLinked(true);
      localStorage.setItem('questlog_fit_linked', 'true');
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passAttempt.toUpperCase() === SECRET_WORD.toUpperCase()) {
      setIsAuthorized(true);
      localStorage.setItem('questlog_auth', 'true');
      setAuthError(false);
    } else {
      setAuthError(true);
      setPassAttempt("");
      setTimeout(() => setAuthError(false), 2000);
    }
  };

  const handleLogout = () => {
    if (confirm("Sign out of this terminal?")) {
      setIsAuthorized(false);
      localStorage.removeItem('questlog_auth');
    }
  };

  const handleUpload = (data: AppData) => setAppData(data);

  const handleLogProgress = (goalId: string, value: number, source: 'manual' | 'sync' = 'manual') => {
    const newEntry: ProgressEntry = { goalId, value, date: new Date().toISOString(), source };
    setHistory(prev => [newEntry, ...prev]);
  };

  const handleCheatXP = () => {
    // Hidden testing function to bump level
    const fakeEntry: ProgressEntry = { 
      goalId: 'dev_cheat', 
      value: 10, 
      date: new Date().toISOString(), 
      source: 'manual' 
    };
    setHistory(prev => [fakeEntry, ...prev]);
  };

  const handleClearData = (onlyHistory = false) => {
    if (confirm(onlyHistory ? "Wipe current progress?" : "Reset character and all quests?")) {
      setHistory([]);
      if (!onlyHistory) {
        setAppData(null);
        localStorage.removeItem('questlog_goals');
      }
      localStorage.removeItem('questlog_history');
    }
  };

  const handleGetCategorySupport = async (category: string, goals: Goal[]) => {
    setLoadingAdvice(category);
    const advice = await getCategoryAdvice(category, goals);
    setCategoryAdvice({ category, text: advice });
    setLoadingAdvice(null);
  };

  const userStats = useMemo(() => {
    // Gold is calculated from number of entries
    const gold = history.length * 50;
    // Level is every 500 Gold
    const level = Math.floor(gold / 500) + 1;
    const currentLevelGold = gold % 500;
    const progress = (currentLevelGold / 500) * 100;
    return { gold, level, progress };
  }, [history]);

  const groupedGoals = useMemo(() => {
    if (!appData) return {};
    return appData.goals.reduce((acc, goal) => {
      const cat = goal.category || 'General Quests';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(goal);
      return acc;
    }, {} as Record<string, Goal[]>);
  }, [appData]);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#050510] relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="max-w-md w-full space-y-8 animate-in zoom-in duration-500 relative z-10">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 pixel-border bg-slate-900 mb-6 group">
              <Lock className={`text-blue-500 w-10 h-10 ${authError ? 'animate-shake text-red-500' : 'group-hover:scale-110 transition-transform'}`} />
            </div>
            <h1 className="text-3xl font-pixel mb-2 text-slate-100 crt-glow">IDENTIFY YOURSELF</h1>
            <p className="font-pixel text-[8px] text-slate-500 tracking-[0.2em] mb-8 uppercase">LEARNING MODE ACTIVE</p>
          </div>
          <form onSubmit={handleLogin} className="pixel-border p-8 bg-slate-900/50 backdrop-blur-md">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="font-pixel text-[10px] text-blue-400 block mb-3">SECRET WORD (ADVENTURE):</label>
                <input type="password" value={passAttempt} onChange={(e) => setPassAttempt(e.target.value)} className={`w-full bg-black border-2 ${authError ? 'border-red-500' : 'border-slate-800'} p-4 font-pixel text-[12px] text-white focus:outline-none focus:border-blue-500 uppercase`} placeholder="********" />
              </div>
              <button type="submit" className={`w-full pixel-button ${authError ? 'bg-red-900' : 'pixel-button-primary'} py-4 font-pixel text-[10px] text-white`}>
                {authError ? "INVALID" : "[ ACCESS ]"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!appData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950">
        <div className="max-w-md w-full space-y-8 animate-in zoom-in duration-500">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 pixel-border bg-blue-600 mb-6 crt-glow">
              <Swords className="text-white w-12 h-12" />
            </div>
            <h1 className="text-4xl font-pixel mb-4 text-blue-400 crt-glow">QUEST LOG</h1>
          </div>
          <FileUploader onUpload={handleUpload} />
          <button onClick={handleLogout} className="w-full font-pixel text-[8px] text-slate-600 hover:text-white transition-colors mt-4">[ LOGOUT ]</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24">
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-24 bg-black border-r-4 border-slate-800 flex-col items-center py-10 gap-10 z-50">
        <div className="w-16 h-16 pixel-border bg-blue-600 flex items-center justify-center"><Swords className="text-white w-8 h-8" /></div>
        {[
          { id: 'dashboard', icon: LayoutDashboard, label: 'QUESTS' },
          { id: 'history', icon: ScrollText, label: 'LOG' },
          { id: 'settings', icon: Shield, label: 'GEAR' }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex flex-col items-center gap-2 p-2 transition-all ${activeTab === tab.id ? 'text-blue-400' : 'text-slate-600 hover:text-white'}`}>
            <tab.icon size={28} />
            <span className="font-pixel text-[8px]">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Advice and Debug Overlays omitted for brevity, same logic as before */}

      <main className="max-w-5xl mx-auto p-6 md:p-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-8">
            <div className="space-y-2">
              <h2 className="font-pixel text-[10px] text-blue-500 uppercase">HERO PROFILE</h2>
              <h1 className="text-3xl font-pixel crt-glow">HERO JOURNEY</h1>
            </div>
            <PlayerAvatar level={userStats.level} />
          </div>
          <div className="pixel-border p-4 min-w-[280px] bg-slate-900/80">
            <div className="flex justify-between font-pixel text-[10px] mb-2">
              <span className="text-blue-400">LV.{userStats.level}</span>
              <span className="text-yellow-400 flex items-center gap-1"><Gem size={10} /> {userStats.gold}G</span>
            </div>
            <div className="pixel-progress"><div className="pixel-progress-bar transition-all" style={{ width: `${userStats.progress}%` }} /></div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-16">
            {Object.entries(groupedGoals).map(([category, goals]) => (
              <section key={category} className="space-y-8">
                <div className="flex items-center justify-between border-b-4 border-slate-800 pb-4">
                  <h2 className="text-2xl font-pixel flex items-center gap-4 text-slate-100">{category}</h2>
                  <button onClick={() => handleGetCategorySupport(category, goals)} className="pixel-button bg-slate-800 text-[10px] font-pixel text-white flex items-center gap-2"><BrainCircuit size={14} /> ADVICE</button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {goals.map(goal => (<GoalCard key={goal.id} goal={goal} history={history} onLogProgress={handleLogProgress} />))}
                </div>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-12 max-w-2xl mx-auto">
            <section className="pixel-border p-8 bg-blue-900/10 border-blue-900/30">
              <h3 className="font-pixel text-lg text-blue-400 mb-6 flex items-center gap-4"><Smartphone size={24} /> GOOGLE FIT</h3>
              <button onClick={handleLinkFit} className="w-full pixel-button pixel-button-primary py-4 font-pixel text-[10px]">{isFitLinked ? "[ LINKED ]" : "[ LINK ]"}</button>
            </section>

            {/* Learning/Debug Section */}
            <section className="pixel-border p-8 bg-yellow-900/10 border-yellow-600/30">
              <h3 className="font-pixel text-lg text-yellow-500 mb-6 flex items-center gap-4"><Terminal size={24} /> ACADEMY TOOLS</h3>
              <div className="space-y-4">
                <button onClick={() => setShowDebug(!showDebug)} className="w-full pixel-button bg-slate-800 text-slate-300 font-pixel text-[10px] flex items-center justify-between">
                  <span>[ INSPECT WORLD STATE ]</span>
                  <ChevronRight size={16} className={showDebug ? 'rotate-90' : ''} />
                </button>
                <button onClick={handleCheatXP} className="w-full pixel-button bg-blue-800 text-white font-pixel text-[10px] flex items-center justify-center gap-2">
                  <Zap size={16} /> [ INJECT TRAINING XP ]
                </button>
                
                {showDebug && (
                  <div className="bg-black p-4 border-2 border-slate-800 max-h-48 overflow-y-auto font-mono text-[8px] text-green-500">
                    <pre>{JSON.stringify({ userStats, historyCount: history.length, goalsCount: appData.goals.length }, null, 2)}</pre>
                  </div>
                )}
              </div>
            </section>

            <section className="pixel-border p-8">
              <h3 className="font-pixel text-lg text-red-500 mb-6"><Trash2 size={24} /> RESET</h3>
              <div className="flex gap-4">
                <button onClick={() => handleClearData(true)} className="pixel-button bg-red-900/50 text-red-400 font-pixel text-[10px] flex-1">CLEAR LOG</button>
                <button onClick={() => handleClearData(false)} className="pixel-button bg-slate-800 text-slate-400 font-pixel text-[10px] flex-1">FULL RESET</button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
