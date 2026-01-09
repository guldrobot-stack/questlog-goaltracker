
export type Frequency = 'daily' | 'weekly';
export type SyncProvider = 'google_fit';

export interface Goal {
  id: string;
  title: string;
  target: number;
  unit: string;
  frequency: Frequency;
  icon?: string;
  category?: string;
  provider?: SyncProvider; // To link a quest to an external source
}

export interface ProgressEntry {
  goalId: string;
  date: string; // ISO string
  value: number;
  source?: 'manual' | 'sync';
}

export interface AppData {
  goals: Goal[];
}

export interface UserStats {
  streaks: Record<string, number>;
  totalCompleted: number;
  level: number;
  exp: number;
}
