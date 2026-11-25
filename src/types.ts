// ═══════════════════════════════════════════════════════
// MODELO DE DATOS
// ═══════════════════════════════════════════════════════

export type HabitMode =
  | "milestone"
  | "plan"
  | "journal"
  | "minVersion"
  | "reminders"
  | "values"
  | "resist";

export interface Milestone {
  text: string;
  targetDate?: string;
  completed: boolean;
  completedAt?: string;
}

export interface PlanStep {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
  note?: string;
}

export interface JournalEntry {
  date: string;
  mood?: "bad" | "ok" | "good";
  text: string;
}

export interface RemindersConfig {
  dailyEnabled: boolean;
  dailyTime: string;
  dayBeforeEnabled: boolean;
}

export interface ValuesConfig {
  unit: string;
  lastValue?: number;
}

export interface ResistConfig {
  endHour: number;
}

export interface Habit {
  // Identidad
  id: string;
  title: string;
  category: string;
  type: "binary" | "counter" | "timer";
  completed: boolean;
  xpReward: number;
  order: number;

  // Personalización visual
  icon: string;
  iconSet: "fa5" | "mci";
  color: string;
  motivation?: string;

  // Frecuencia
  // Frecuencia
  schedule:
    | "daily"
    | "weekdays"
    | "weekends"
    | "custom"
    | "times_per_week"
    | "once";
  specificDate?: string; // YYYY-MM-DD para hábitos de un solo día
  customDays?: number[];
  targetPerWeek?: number;
  completionsThisWeek?: number;

  // Hora y notificación
  scheduledTime?: string;
  notifyAtTime?: boolean;

  // Control una vez al día
  lastCompletedDate?: string;

  // ── NUEVO: historial de fechas completadas ──
  completionHistory?: string[];

  // Counter
  current?: number;
  goal?: number;
  unit?: string;
  step?: number;

  // Timer
  secondsLeft?: number;
  totalSeconds?: number;
  running?: boolean;
  startedAt?: number;

  // Herramientas
  modes: HabitMode[];
  milestone?: Milestone;
  planSteps?: PlanStep[];
  journalEntries?: JournalEntry[];
  journalHint?: string;
  minVersion?: number;
  reminders?: RemindersConfig;
  values?: ValuesConfig;
  resist?: ResistConfig;

  // Estado
  tutorialSeen: boolean;
  pausedUntil?: string;
  archivedAt?: string;
  archivedReason?: string;
}

export interface DayLog {
  date: string;
  completed: number;
  total: number;
  xpEarned: number;
  wasRestDay?: boolean;
}

export type AchievementId =
  | "first_habit"
  | "streak_3"
  | "streak_7"
  | "streak_30"
  | "level_5"
  | "level_10"
  | "xp_100_day"
  | "perfect_day"
  | "ten_habits";

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export type ThemePreference = "system" | "light" | "dark";

export interface UserState {
  level: number;
  xp: number;
  totalXp: number;
  streak: number;
  bestStreak: number;
  history: DayLog[];
  lastResetDate: string;

  achievements: Achievement[];

  notificationsEnabled: boolean;
  notificationHour: number;
  notificationMinute: number;
  streakWarningEnabled: boolean;

  lastRestDayDate: string | null;
  restDayAvailable: boolean;

  onboardingDone: boolean;
  userName: string;
  themePreference: ThemePreference;

  customCategories: string[];
  lastBonusDate: string | null;
  lastPauseReturnDate?: string;
}
