
import React, { useState, useEffect } from 'react';
import { SCANNING_MESSAGES } from '../constants';

interface ScanningProps {
  onComplete: () => void;
  isReScan?: boolean;
}

const Scanning: React.FC<ScanningProps> = ({ onComplete, isReScan = false }) => {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const duration = isReScan ? 2000 : 4000;
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          onComplete();
          return 100;
        }
        return Math.min(prev + increment, 100);
      });
    }, intervalTime);

    const messageTimer = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % SCANNING_MESSAGES.length);
    }, 1200);

    return () => {
      clearInterval(timer);
      clearInterval(messageTimer);
    };
  }, [onComplete, isReScan]);

  return (
    <div className="p-12 text-center flex flex-col items-center">
      <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
        <svg className="w-full h-full animate-spin-slow">
          <circle
            cx="64"
            cy="64"
            r="60"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-100"
          />
          <circle
            cx="64"
            cy="64"
            r="60"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray="377"
            strokeDashoffset={377 - (377 * progress) / 100}
            className="text-blue-600 transition-all duration-300"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-2xl font-bold text-slate-800">{Math.round(progress)}%</span>
      </div>

      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        {isReScan ? 'Updating results...' : 'Analyzing your storage...'}
      </h2>
      <p className="text-slate-500 font-medium italic animate-pulse">
        {SCANNING_MESSAGES[messageIndex]}
      </p>
      
      {!isReScan && (
        <p className="mt-8 text-xs text-slate-400">
          Estimated time: ~15 seconds
        </p>
      )}
    </div>
  );
};

export default Scanning;
