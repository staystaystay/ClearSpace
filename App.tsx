
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, StorageStats, StorageCategory, TabType, HistoryEntry } from './types';
import { INITIAL_STORAGE_STATS, MOCK_CATEGORIES, SCAN_MESSAGES, CLEAN_MESSAGES } from './constants';
import { StorageBar } from './components/StorageBar';
import { CategoryCard } from './components/CategoryCard';
import { 
  ShieldCheck, 
  Zap, 
  CheckCircle, 
  RefreshCw, 
  Clock, 
  Settings as SettingsIcon, 
  History as HistoryIcon,
  HelpCircle,
  Brush,
  Gauge,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [activeTab, setActiveTab] = useState<TabType | 'dashboard'>('dashboard');
  const [stats, setStats] = useState<StorageStats>(INITIAL_STORAGE_STATS);
  const [scanProgress, setScanProgress] = useState(0);
  const [cleanProgress, setCleanProgress] = useState(0);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [lastFreed, setLastFreed] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Transition Helpers
  const startScan = () => {
    setAppState(AppState.SCANNING);
    setActiveTab('dashboard');
    setScanProgress(0);
    setCurrentMessageIndex(0);
  };

  const finishScan = useCallback(() => {
    const reclaimable = MOCK_CATEGORIES
      .filter(c => c.isSelected)
      .reduce((acc, curr) => acc + curr.sizeGB, 0);
    
    setStats({
      ...INITIAL_STORAGE_STATS,
      reclaimableGB: reclaimable,
      categories: MOCK_CATEGORIES
    });
    setAppState(AppState.REPORT);
  }, []);

  const startCleaning = () => {
    setAppState(AppState.CLEANING);
    setCleanProgress(0);
    setCurrentMessageIndex(0);
  };

  const finishCleaning = useCallback(() => {
    const selectedCategories = stats.categories.filter(c => c.isSelected);
    const freedAmount = selectedCategories.reduce((acc, curr) => acc + curr.sizeGB, 0);
    
    setLastFreed(freedAmount);
    
    // Add to History
    const newHistoryEntry: HistoryEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      amountGB: freedAmount,
      categories: selectedCategories.map(c => c.label)
    };
    setHistory(prev => [newHistoryEntry, ...prev]);

    // Update stats
    setStats(prev => ({
      ...prev,
      usedGB: prev.usedGB - freedAmount,
      freeGB: prev.freeGB + freedAmount,
      reclaimableGB: 0,
      categories: prev.categories.filter(c => !c.isSelected)
    }));
    
    setAppState(AppState.SUCCESS);
  }, [stats]);

  // Effects for Progress
  useEffect(() => {
    let timer: any;
    if (appState === AppState.SCANNING) {
      timer = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(finishScan, 500);
            return 100;
          }
          if (prev % 20 === 0) setCurrentMessageIndex(Math.floor(prev / 20));
          return prev + 2;
        });
      }, 50);
    } else if (appState === AppState.CLEANING) {
      timer = setInterval(() => {
        setCleanProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(finishCleaning, 500);
            return 100;
          }
          if (prev % 20 === 0) setCurrentMessageIndex(Math.floor(prev / 20));
          return prev + 4;
        });
      }, 80);
    }
    return () => clearInterval(timer);
  }, [appState, finishScan, finishCleaning]);

  const toggleCategory = (id: string) => {
    setStats(prev => {
      const newCategories = prev.categories.map(c => 
        c.id === id ? { ...c, isSelected: !c.isSelected } : c
      );
      const newReclaimable = newCategories
        .filter(c => c.isSelected)
        .reduce((acc, curr) => acc + curr.sizeGB, 0);
      
      return {
        ...prev,
        categories: newCategories,
        reclaimableGB: newReclaimable
      };
    });
  };

  const reclaimPercent = stats.usedGB > 0 ? Math.round((stats.reclaimableGB / stats.usedGB) * 100) : 0;

  const NavButton: React.FC<{ tab: TabType | 'dashboard'; icon: React.ReactNode; label: string }> = ({ tab, icon, label }) => (
    <button 
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold transition-all border-b-2 ${
        activeTab === tab 
          ? 'text-blue-600 border-blue-600' 
          : 'text-slate-500 border-transparent hover:text-slate-700'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  const getDashboardBackLabel = () => {
    switch (appState) {
      case AppState.HOME: return "Back to Home";
      case AppState.SCANNING: return "Back to Scan";
      case AppState.REPORT: return "Back to Results";
      case AppState.CLEANING: return "Back to Cleanup";
      case AppState.SUCCESS: return "Back to Summary";
      default: return "Back to Dashboard";
    }
  };

  const DashboardBackButton = () => (
    <button 
      onClick={() => setActiveTab('dashboard')}
      className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold transition-colors group px-4 py-2 rounded-xl hover:bg-blue-50"
    >
      <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
      {getDashboardBackLabel()}
    </button>
  );

  // Determine if we should show the full header
  const showFullHeader = appState !== AppState.HOME;

  return (
    <div className="min-h-screen text-slate-900 flex flex-col">
      {/* Dynamic Header */}
      <header className={`w-full max-w-5xl mx-auto px-6 pt-6 flex flex-col z-20 ${showFullHeader ? 'mb-4' : ''}`}>
        <div className="flex items-center justify-between h-12">
          <div 
            onClick={() => {setAppState(AppState.HOME); setActiveTab('dashboard');}} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-100 group-hover:scale-105 transition-transform">
              <Sparkles fill="currentColor" size={18} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">ClearSpace</h1>
          </div>

          <div className="flex items-center gap-4">
            {showFullHeader && (
              <nav className="hidden md:flex items-center gap-2 mr-4">
                <NavButton tab="history" label="History" icon={<HistoryIcon size={18} />} />
                <NavButton tab="settings" label="Settings" icon={<SettingsIcon size={18} />} />
              </nav>
            )}
            <button className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors">
              <HelpCircle size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Nav for History/Settings */}
        {showFullHeader && (
          <nav className="flex md:hidden mt-4 border-b border-slate-100">
            <NavButton tab="history" label="History" icon={<HistoryIcon size={18} />} />
            <NavButton tab="settings" label="Settings" icon={<SettingsIcon size={18} />} />
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4">
        
        {/* Home Screen - Exact Match for PRD Image */}
        {appState === AppState.HOME && activeTab === 'dashboard' && (
          <div className="w-full max-w-3xl flex flex-col items-center animate-in fade-in duration-700">
            {/* Center Icon */}
            <div className="w-32 h-32 bg-blue-50 rounded-full flex items-center justify-center mb-12 animate-subtle-bounce">
              <Brush size={56} className="text-blue-400 rotate-12" />
            </div>

            {/* Headline */}
            <h2 className="text-6xl font-black text-center text-slate-900 leading-[1.1] mb-6 max-w-2xl">
              Your laptop's breath of <span className="text-blue-600">fresh air.</span>
            </h2>

            {/* Sub-headline */}
            <p className="text-slate-500 text-center text-xl max-w-xl mb-12 leading-relaxed font-medium">
              A simple way to keep your storage tidy. We’ll check for system data and unused files that are safe to remove.
            </p>

            {/* Scan Button */}
            <button 
              onClick={startScan}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 px-14 rounded-2xl shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center gap-3 text-xl mb-6"
            >
              <Gauge size={24} />
              Scan My Laptop
            </button>

            {/* Permission Text */}
            <div className="flex items-center gap-2 text-slate-400 text-sm font-medium mb-16">
              <ShieldCheck size={16} />
              No files will be deleted without your permission
            </div>

            {/* Status Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-blue-50 flex items-center gap-5 w-full max-w-md">
              <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
                <CheckCircle size={28} />
              </div>
              <div className="text-left">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Current Status</p>
                <p className="text-xl font-bold text-slate-800">Ready for optimization</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Overlays (History / Settings) */}
        {activeTab !== 'dashboard' && (
          <div className="w-full max-w-2xl bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/50 border border-slate-100 animate-in zoom-in-95 duration-200">
             {activeTab === 'history' && (
               <div className="animate-in fade-in duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-black text-slate-800">Cleaning History</h2>
                    <DashboardBackButton />
                  </div>
                  {history.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                      <Clock size={48} className="text-slate-200 mx-auto mb-4" />
                      <p className="text-slate-400 font-bold">No cleanup events recorded yet.</p>
                      <button 
                        onClick={() => setActiveTab('dashboard')}
                        className="mt-6 text-blue-600 font-black text-sm uppercase tracking-widest hover:underline"
                      >
                        Start your first scan
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {history.map(entry => (
                        <div key={entry.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-center justify-between">
                          <div className="text-left">
                            <p className="text-lg font-bold text-slate-800">Saved {entry.amountGB.toFixed(1)} GB</p>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{entry.date}</p>
                          </div>
                          <div className="bg-white px-4 py-2 rounded-xl text-xs font-bold text-slate-500 shadow-sm">
                            {entry.categories.length} Categories
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
               </div>
             )}
             {activeTab === 'settings' && (
               <div className="animate-in fade-in duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-black text-slate-800">Settings</h2>
                    <DashboardBackButton />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                      <div className="text-left">
                        <p className="font-bold text-slate-800">Automatic Weekly Scan</p>
                        <p className="text-sm text-slate-500">Keep your system optimized in the background.</p>
                      </div>
                      <div className="w-14 h-7 bg-blue-600 rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full shadow-sm"></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                      <div className="text-left">
                        <p className="font-bold text-slate-800">Safe-Mode Only</p>
                        <p className="text-sm text-slate-500">Only show files that are 100% safe to delete.</p>
                      </div>
                      <div className="w-14 h-7 bg-blue-600 rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full shadow-sm"></div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 text-center">
                    <p className="text-xs text-slate-300 uppercase tracking-[0.2em] font-black">ClearSpace v2.4.0</p>
                  </div>
               </div>
             )}
          </div>
        )}

        {/* Main Operational Container */}
        {activeTab === 'dashboard' && appState !== AppState.HOME && (
          <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative flex flex-col min-h-[550px] animate-in slide-in-from-bottom-8 duration-500">
            
            {/* Scanning State */}
            {appState === AppState.SCANNING && (
              <div className="p-16 text-center animate-in fade-in duration-300 my-auto">
                <div className="w-32 h-32 border-[10px] border-slate-50 border-t-blue-600 rounded-full animate-spin mx-auto mb-10"></div>
                <h3 className="text-3xl font-black mb-3 text-slate-800">
                  {SCAN_MESSAGES[currentMessageIndex] || 'Finishing up...'}
                </h3>
                <p className="text-slate-400 text-lg font-medium">Searching your system for safe-to-delete files</p>
                <div className="mt-12 w-full bg-slate-50 h-4 rounded-full overflow-hidden p-1 border border-slate-100">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(37,99,235,0.3)]" 
                    style={{ width: `${scanProgress}%` }}
                  ></div>
                </div>
                <p className="mt-6 text-sm font-black text-blue-600 uppercase tracking-widest">{scanProgress}% COMPLETE</p>
              </div>
            )}

            {/* Report Screen */}
            {appState === AppState.REPORT && (
              <div className="animate-in fade-in duration-500 flex flex-col h-full overflow-hidden">
                <div className="p-10 bg-slate-50/50 border-b border-slate-100 text-center flex-shrink-0">
                  <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-black mb-4 uppercase tracking-wider">
                    SCAN COMPLETE
                  </span>
                  <h2 className="text-5xl font-black text-slate-900 mb-2">
                    Free up {reclaimPercent}%
                  </h2>
                  <p className="text-slate-500 mb-8 max-w-md mx-auto font-medium">
                    Found {stats.reclaimableGB.toFixed(1)} GB of files your computer no longer needs.
                  </p>
                  
                  <div className="space-y-4 max-w-md mx-auto">
                    <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest">
                      <span>CURRENT STORAGE</span>
                      <span className="text-slate-900">{stats.usedGB} GB USED</span>
                    </div>
                    <StorageBar total={stats.totalGB} used={stats.usedGB} reclaimable={stats.reclaimableGB} />
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-grow overflow-hidden">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 text-left">SAFE TO REMOVE</h3>
                  <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-1">
                    {stats.categories.map(category => (
                      <CategoryCard 
                        key={category.id} 
                        category={category} 
                        onToggle={toggleCategory} 
                      />
                    ))}
                  </div>

                  <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-between flex-shrink-0">
                    <div className="flex flex-col text-left">
                      <span className="text-slate-400 text-xs font-black uppercase tracking-widest">CLEANUP SIZE</span>
                      <span className="text-slate-900 font-black text-3xl">{stats.reclaimableGB.toFixed(1)} GB</span>
                    </div>
                    <button 
                      onClick={startCleaning}
                      disabled={stats.reclaimableGB === 0}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-4 px-10 rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-95 flex items-center gap-3 text-lg"
                    >
                      <Zap size={20} fill="currentColor" />
                      Remove Now
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Cleaning State */}
            {appState === AppState.CLEANING && (
              <div className="p-20 text-center animate-in fade-in duration-300 my-auto">
                <div className="mb-10 relative flex justify-center">
                  <div className="absolute inset-0 bg-blue-100 blur-3xl rounded-full opacity-50 animate-pulse"></div>
                  <RefreshCw size={64} className="text-blue-600 animate-spin-slow relative z-10" />
                </div>
                <h3 className="text-3xl font-black mb-3 text-slate-800">
                  {CLEAN_MESSAGES[currentMessageIndex] || 'Finishing up...'}
                </h3>
                <p className="text-slate-400 text-lg font-medium">Reclaiming your space safely</p>
                <div className="mt-12 w-full bg-slate-50 h-4 rounded-full overflow-hidden p-1 border border-slate-100">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(37,99,235,0.3)]" 
                    style={{ width: `${cleanProgress}%` }}
                  ></div>
                </div>
                <p className="mt-6 text-sm font-black text-blue-600 uppercase tracking-widest">{cleanProgress}% DONE</p>
              </div>
            )}

            {/* Success Screen */}
            {appState === AppState.SUCCESS && (
              <div className="p-12 text-center animate-in zoom-in-95 fade-in duration-500 overflow-y-auto h-full my-auto">
                <div className="w-24 h-24 bg-green-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-green-500 shadow-sm border border-green-100">
                  <CheckCircle size={48} />
                </div>
                <h2 className="text-4xl font-black text-slate-900 mb-4 leading-tight">You've freed up {lastFreed.toFixed(1)} GB 🎉</h2>
                <p className="text-slate-500 mb-12 max-w-sm mx-auto font-medium text-lg leading-relaxed">
                  Your storage is tidy and optimized. Some temporary files may return naturally as you use your laptop.
                </p>

                <div className="bg-slate-50 rounded-[2rem] p-8 mb-12 border border-slate-100 flex flex-col gap-6">
                  <div className="flex justify-between items-end">
                    <div className="text-left">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">PREVIOUS</p>
                      <p className="text-xl font-bold text-slate-500">{ (stats.usedGB + lastFreed).toFixed(1) } GB used</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">CURRENT</p>
                      <p className="text-3xl font-black text-blue-700">{ stats.usedGB.toFixed(1) } GB used</p>
                    </div>
                  </div>
                  <StorageBar total={stats.totalGB} used={stats.usedGB} />
                </div>

                <div className="flex gap-4 justify-center">
                  <button 
                    onClick={startScan}
                    className="bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-black py-4 px-10 rounded-2xl transition-all"
                  >
                    Scan Again
                  </button>
                  <button 
                    onClick={() => {setAppState(AppState.HOME); setActiveTab('dashboard');}}
                    className="bg-slate-900 hover:bg-black text-white font-black py-4 px-12 rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-95"
                  >
                    All Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Global Footer - Home Style */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-8 flex flex-col items-center gap-4 text-slate-400 flex-shrink-0">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]">
          <ShieldCheck size={14} className="text-blue-500" />
          <span>ClearSpace Positioning v2.4.0</span>
          <span className="mx-2 opacity-50">•</span>
          <span>Designed for simplicity and privacy.</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
