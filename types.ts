
export enum AppState {
  HOME = 'HOME',
  SCANNING = 'SCANNING',
  REPORT = 'REPORT',
  CLEANING = 'CLEANING',
  SUCCESS = 'SUCCESS'
}

export type TabType = 'dashboard' | 'history' | 'settings';

export interface StorageCategory {
  id: string;
  label: string;
  sizeGB: number;
  explanation: string;
  consequence: string;
  isSafe: boolean;
  isSelected: boolean;
  status: 'Safe to remove' | 'Optional';
  files: string[];
}

export interface StorageStats {
  totalGB: number;
  usedGB: number;
  freeGB: number;
  reclaimableGB: number;
  categories: StorageCategory[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  amountGB: number;
  categories: string[];
}
