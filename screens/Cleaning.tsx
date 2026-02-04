
import React, { useState, useEffect } from 'react';
import { CLEANING_MESSAGES } from '../constants';

interface CleaningProps {
  onComplete: () => void;
}

const Cleaning: React.FC<CleaningProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const duration = 5000;
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          onComplete();
          return 100;
        }
        return prev + increment;
      });
    }, intervalTime);

    const messageTimer = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % CLEANING_MESSAGES.length);
    }, 1000);

    return () => {
      clearInterval(timer);
      clearInterval(messageTimer);
    };
  }, [onComplete]);

  return (
    <div className="p-12 text-center flex flex-col items-center">
      <div className="w-24 h-24 mb-10 text-blue-600">
        <svg className="w-full h-full animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </div>

      <h2 className="text-3xl font-black text-slate-900 mb-2">Reclaiming Space</h2>
      <p className="text-slate-500 font-medium mb-10 italic">
        {CLEANING_MESSAGES[messageIndex]}
      </p>

      <div className="w-full max-w-sm h-3 bg-slate-100 rounded-full overflow-hidden mb-4">
        <div 
          className="h-full bg-blue-600 transition-all duration-300 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>
      <span className="text-slate-400 font-bold text-sm tracking-widest">{Math.round(progress)}% COMPLETE</span>
    </div>
  );
};

export default Cleaning;
