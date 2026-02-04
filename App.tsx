
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { AppState, DataCategory, StorageStatus } from './types';
import { CATEGORIES, INITIAL_STORAGE } from './constants.tsx';
import Home from './screens/Home';
import Scanning from './screens/Scanning';
import Report from './screens/Report';
import Cleaning from './screens/Cleaning';
import Results from './screens/Results';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [categories, setCategories] = useState<DataCategory[]>(CATEGORIES);
  const [storage, setStorage] = useState<StorageStatus>(INITIAL_STORAGE);
  const [cleanedAmount, setCleanedAmount] = useState(0);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Dynamic calculation of currently selected reclaimable space
  const currentReclaimable = useMemo(() => {
    return categories
      .filter(c => c.selected)
      .reduce((acc, c) => acc + c.sizeGb, 0);
  }, [categories]);

  const startScan = useCallback(() => {
    setState(AppState.SCANNING);
  }, []);

  const completeScan = useCallback(() => {
    setState(AppState.REPORT);
  }, []);

  const toggleCategory = useCallback((id: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, selected: !cat.selected } : cat
    ));
  }, []);

  const getAiInsight = useCallback(async (category: DataCategory) => {
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Explain in human-friendly, reassuring language why deleting "${category.label}" is safe for a non-technical computer user. Category description: ${category.explanation}. Keep it under 60 words and emphasize that it won't delete personal photos or documents.`,
      });
      
      const insight = response.text || "This data is safely temporary and removing it will help your system run more smoothly.";
      
      setCategories(prev => prev.map(c => 
        c.id === category.id ? { ...c, aiInsight: insight } : c
      ));
    } catch (error) {
      console.error("AI Insight failed", error);
    } finally {
      setIsAiLoading(false);
    }
  }, []);

  const startCleaning = useCallback(() => {
    setState(AppState.CLEANING);
  }, []);

  const completeCleaning = useCallback(() => {
    setCleanedAmount(currentReclaimable);
    setState(AppState.RE_SCANNING);
    
    setTimeout(() => {
      setStorage(prev => ({
        ...prev,
        usedGb: prev.usedGb - currentReclaimable,
        reclaimableGb: 0
      }));
      setState(AppState.FINISHED);
    }, 2000);
  }, [currentReclaimable]);

  const reset = useCallback(() => {
    setCategories(CATEGORIES);
    setStorage(INITIAL_STORAGE);
    setState(AppState.IDLE);
    setCleanedAmount(0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-slate-50 text-slate-900">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-white overflow-hidden transition-all duration-500">
        {state === AppState.IDLE && (
          <Home onScan={startScan} />
        )}

        {(state === AppState.SCANNING || state === AppState.RE_SCANNING) && (
          <Scanning 
            onComplete={state === AppState.SCANNING ? completeScan : () => {}} 
            isReScan={state === AppState.RE_SCANNING}
          />
        )}

        {state === AppState.REPORT && (
          <Report 
            storage={storage} 
            categories={categories} 
            selectedTotalGb={currentReclaimable}
            onToggle={toggleCategory} 
            onClean={startCleaning}
            onGetAiInsight={getAiInsight}
            isAiLoading={isAiLoading}
          />
        )}

        {state === AppState.CLEANING && (
          <Cleaning onComplete={completeCleaning} />
        )}

        {state === AppState.FINISHED && (
          <Results 
            cleanedAmount={cleanedAmount} 
            storage={storage} 
            onReset={reset} 
            onScanAgain={startScan}
          />
        )}
      </div>
      
      <footer className="mt-8 text-slate-400 text-sm font-medium flex items-center gap-6">
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.9L10 .3l7.834 4.6a1 1 0 01.5 1.15l-1.5 6.47a1 1 0 01-.33.54L10 19.7l-6.504-6.64a1 1 0 01-.33-.54l-1.5-6.47a1 1 0 01.5-1.15zM10 2.1L3.5 5.92l1.3 5.58L10 17.5l5.2-5.33 1.3-5.58L10 2.1z" clipRule="evenodd" /></svg>
          Privacy First
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
          No-Tech Language
        </div>
      </footer>
    </div>
  );
};

export default App;
