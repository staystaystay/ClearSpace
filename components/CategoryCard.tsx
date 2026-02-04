
import React, { useState } from 'react';
import { StorageCategory } from '../types';
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

interface CategoryCardProps {
  category: StorageCategory;
  onToggle: (id: string) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, onToggle }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-100 mb-3 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <input
            type="checkbox"
            checked={category.isSelected}
            onChange={() => onToggle(category.id)}
            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
          />
          <div>
            <h3 className="font-semibold text-gray-800">{category.label}</h3>
            <span className="text-sm font-medium text-gray-500">{category.sizeGB} GB</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 ${
            category.isSafe ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {category.isSafe ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
            {category.status}
          </span>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-0 border-t border-gray-50 bg-gray-50/50">
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">What is this?</p>
                <p className="text-sm text-gray-600 leading-relaxed">{category.explanation}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">If deleted...</p>
                <p className="text-sm text-gray-600 leading-relaxed italic">{category.consequence}</p>
              </div>
            </div>
            
            <div className="bg-white/50 p-3 rounded-lg border border-gray-200/50">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Files included ({category.files.length})</p>
              <div className="grid grid-cols-1 gap-1.5">
                {category.files.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-500 font-mono overflow-hidden">
                    <FileText size={12} className="text-gray-300 flex-shrink-0" />
                    <span className="truncate">{file}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
