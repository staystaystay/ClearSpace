
import React from 'react';
import { StorageStatus, DataCategory } from '../types';
import StorageBar from '../components/StorageBar';

interface ReportProps {
  storage: StorageStatus;
  categories: DataCategory[];
  selectedTotalGb: number;
  onToggle: (id: string) => void;
  onClean: () => void;
  onGetAiInsight: (cat: DataCategory) => void;
  isAiLoading: boolean;
}

const Report: React.FC<ReportProps> = ({ 
  storage, 
  categories, 
  selectedTotalGb,
  onToggle, 
  onClean,
  onGetAiInsight,
  isAiLoading
}) => {
  const reclaimableMax = categories.reduce((acc, c) => acc + c.sizeGb, 0);

  return (
    <div className="flex flex-col h-[85vh] max-h-[800px]">
      <div className="p-8 md:p-10 border-b border-slate-100 bg-slate-50/30">
        <div className="flex items-center gap-2 mb-4">
           <span className="px-2 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase rounded tracking-wider">Analysis Complete</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-2">
              Found {reclaimableMax.toFixed(1)} GB
            </h1>
            <p className="text-slate-500 text-lg font-medium">
              We've identified several areas to reclaim space safely.
            </p>
          </div>
          <div className="text-left md:text-right bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <span className="block text-3xl font-black text-blue-600">-{selectedTotalGb.toFixed(1)} GB</span>
            <span className="text-slate-400 font-bold text-[10px] uppercase tracking-tighter">Current Selection</span>
          </div>
        </div>
        <StorageBar 
          usedGb={storage.usedGb} 
          totalGb={storage.totalGb} 
          reclaimableGb={selectedTotalGb} 
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-10 space-y-6">
        {categories.map((cat) => (
          <div 
            key={cat.id} 
            className={`group p-6 rounded-3xl border-2 transition-all duration-300 ${
              cat.selected ? 'border-blue-500 bg-white shadow-xl shadow-blue-100/50' : 'border-slate-100 bg-white hover:border-slate-200'
            }`}
          >
            <div className="flex items-start gap-5">
              <button 
                onClick={() => onToggle(cat.id)}
                className={`mt-1 flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  cat.selected ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-100 text-slate-300 hover:bg-slate-200'
                }`}
              >
                {cat.selected && <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
              </button>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-900 text-xl">{cat.label}</h3>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      cat.safety === 'safe' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {cat.safety === 'safe' ? '✅ Safe' : '🟡 Optional'}
                    </span>
                  </div>
                  <span className="font-black text-slate-900 text-lg">{cat.sizeGb.toFixed(1)} GB</span>
                </div>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  {cat.explanation}
                </p>
                
                {cat.aiInsight ? (
                  <div className="mb-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 text-sm text-blue-800 leading-relaxed italic">
                    <div className="flex items-center gap-2 mb-1 font-bold text-[10px] uppercase text-blue-600">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                      AI Safety Advisor
                    </div>
                    {cat.aiInsight}
                  </div>
                ) : (
                  <button 
                    onClick={() => onGetAiInsight(cat)}
                    disabled={isAiLoading}
                    className="mb-4 text-xs font-bold text-blue-600 hover:text-blue-800 underline flex items-center gap-1 disabled:opacity-50"
                  >
                    {isAiLoading ? 'Analyzing...' : 'Why is this safe? Ask AI Advisor'}
                  </button>
                )}

                <div className="flex items-start gap-2 text-xs font-semibold p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-500">
                  <svg className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>{cat.impact}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-8 md:p-10 border-t border-slate-100 bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <span className="block text-slate-400 font-bold text-xs uppercase mb-1">Total Savings</span>
            <span className="text-3xl font-black text-slate-900">{selectedTotalGb.toFixed(1)} GB</span>
          </div>
          <button
            onClick={onClean}
            disabled={selectedTotalGb === 0}
            className="w-full sm:w-auto px-12 py-5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-black text-xl rounded-2xl shadow-2xl shadow-blue-200 hover:shadow-blue-300 transition-all active:scale-95"
          >
            Clear Selected Space
          </button>
        </div>
      </div>
    </div>
  );
};

export default Report;
