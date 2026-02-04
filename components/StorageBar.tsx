
import React from 'react';

interface StorageBarProps {
  total: number;
  used: number;
  reclaimable?: number;
}

export const StorageBar: React.FC<StorageBarProps> = ({ total, used, reclaimable = 0 }) => {
  const usedPercent = (used / total) * 100;
  const reclaimablePercent = (reclaimable / total) * 100;
  const remainingUsedPercent = usedPercent - reclaimablePercent;

  return (
    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden flex">
      {/* Used but kept */}
      <div 
        className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
        style={{ width: `${remainingUsedPercent}%` }}
      />
      {/* Reclaimable */}
      <div 
        className="h-full bg-emerald-400 transition-all duration-1000 ease-out"
        style={{ width: `${reclaimablePercent}%` }}
      />
      {/* Free */}
      <div 
        className="h-full bg-gray-200 transition-all duration-1000 ease-out flex-grow"
      />
    </div>
  );
};
