
import { StorageCategory, StorageStats } from './types';

export const INITIAL_STORAGE_STATS: StorageStats = {
  totalGB: 512,
  usedGB: 410,
  freeGB: 102,
  reclaimableGB: 0,
  categories: [],
};

export const MOCK_CATEGORIES: StorageCategory[] = [
  {
    id: 'sys_cache',
    label: 'System temporary memory',
    sizeGB: 4.2,
    explanation: 'These files help your system load faster in the short term. Over time, they build up and are safe to remove.',
    consequence: 'Your system will recreate them automatically when needed.',
    isSafe: true,
    isSelected: true,
    status: 'Safe to remove',
    files: ['com.apple.caches.db', 'metadata.storage', 'thumbnails.idx', 'temp_render_v2']
  },
  {
    id: 'app_leftovers',
    label: 'App leftovers',
    sizeGB: 12.8,
    explanation: 'Files created by apps you use daily. They’re no longer needed and often take up a lot of space.',
    consequence: 'No negative impact. Apps will just start fresh.',
    isSafe: true,
    isSelected: true,
    status: 'Safe to remove',
    files: ['Chrome_Crash_Report.log', 'Slack_Cache_02-24', 'Spotify_Offline_Assets', 'Zoom_Meeting_Notes_Old']
  },
  {
    id: 'activity_logs',
    label: 'Old activity records',
    sizeGB: 1.5,
    explanation: 'Notes your computer keeps about past activity. They’re already used and don’t affect how your laptop runs now.',
    consequence: 'It removes history of technical events that happened months ago.',
    isSafe: false,
    isSelected: false,
    status: 'Optional',
    files: ['system_boot.log', 'install_history.plist', 'network_diagnostic.txt']
  },
  {
    id: 'sys_unused',
    label: 'Unused system files',
    sizeGB: 8.4,
    explanation: 'Files created during updates or installs that your system no longer relies on.',
    consequence: 'Reclaims space from old update installers.',
    isSafe: true,
    isSelected: true,
    status: 'Safe to remove',
    files: ['macOS_Update_14.2.pkg', 'Xcode_Components_Unused', 'Driver_Backup_Old']
  }
];

export const SCAN_MESSAGES = [
  'Checking system data...',
  'Looking for unused files...',
  'Identifying app leftovers...',
  'Measuring reclaimable space...',
  'Ensuring safety protocols...'
];

export const CLEAN_MESSAGES = [
  'Removing temporary files...',
  'Purging app leftovers...',
  'Clearing old activity records...',
  'Finalizing storage reclaim...',
  'Almost done...'
];
