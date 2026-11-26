// ═══════════════════════════════════════════════════════
// MODELO DE DATOS
// ═══════════════════════════════════════════════════════

export type HabitMode = "milestone" | "plan" | "reminders" | "values";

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

export interface Habit {
  id: string;
  title: string;
  category: string;
  type: "binary" | "counter" | "timer";
  completed: boolean;
  xpReward: number;
  order: number;

  icon: string;
  iconSet: "fa5" | "mci";
  color: string;
  motivation?: string;

  schedule:
    | "daily"
    | "weekdays"
    | "weekends"
    | "custom"
    | "times_per_week"
    | "once";
  specificDate?: string;
  customDays?: number[];
  targetPerWeek?: number;
  completionsThisWeek?: number;

  scheduledTime?: string;
  notifyAtTime?: boolean;

  lastCompletedDate?: string;
  completionHistory?: string[];

  current?: number;
  goal?: number;
  unit?: string;
  step?: number;

  secondsLeft?: number;
  totalSeconds?: number;
  running?: boolean;
  startedAt?: number;

  modes: HabitMode[];
  milestone?: Milestone;
  planSteps?: PlanStep[];
  journalEntries?: JournalEntry[];
  reminders?: RemindersConfig;
  values?: ValuesConfig;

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

// ═══════════════════════════════════════════════════════
// NOTIFICACIONES INTERNAS (bandeja de la app)
// ═══════════════════════════════════════════════════════

export type NotificationKind =
  | "achievement" // logro desbloqueado
  | "levelUp" // subida de nivel
  | "streak" // racha en peligro
  | "system" // import/export/reset/errores
  | "bonus"; // bono diario +50 XP

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string; // ISO string
  read: boolean;
  // Ruta opcional a la que navegar al tocar la notificación.
  // Ej: "habit:<id>", "achievements", "settings". Si no, solo marca leída.
  actionRoute?: string;
}

export type ThemePreference =
  | "system"
  | "light"
  | "dark"
  | "cyberBlue"
  | "zen"
  | "forestNight"
  | "sunset"
  | "neonPink";

export interface UserState {
  level: number;
  xp: number;
  totalXp: number;
  streak: number;
  bestStreak: number;
  history: DayLog[];
  lastResetDate: string;

  achievements: Achievement[];
  // Bandeja de notificaciones internas (últimas N).
  notifications: AppNotification[];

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
