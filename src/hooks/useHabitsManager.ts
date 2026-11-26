import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_COLOR_KEY,
  DEFAULT_ICON,
} from "../constants/habitCustomization";
import { getRewardForLevel, ThemeReward } from "../constants/rewards";
import {
  getNewlyUnlockedAchievements,
  materializeAchievements,
} from "../services/achievements";
import {
  canUseRestDay,
  daysOfWeek,
  lastNDays,
  startOfLastWeekKey,
  startOfWeekKey,
  todayKey,
  upsertTodayLog,
  xpForLevel,
  yesterdayKey,
} from "../services/dateUtils";
import {
  Achievement,
  AppNotification,
  DayLog,
  Habit,
  JournalEntry,
  NotificationKind,
  ThemePreference,
  UserState,
} from "../types";
import { hapticLight, hapticSuccess } from "../utils/haptics";
import {
  cancelAllHabitNotifications,
  cancelDailyReminder,
  cancelHabitNotification,
  cancelStreakWarning,
  configureNotifications,
  parseTime24h,
  scheduleDailyReminder,
  scheduleHabitNotification,
  scheduleStreakWarning,
} from "../utils/notifications";
import { weekStartKey } from "../utils/weekUtils";

const STORAGE_KEYS = {
  HABITS: "@dailygoals_habits",
  USER: "@dailygoals_user",
};

const MAX_NOTIFICATIONS = 50;

const DEFAULT_HABITS: Habit[] = [
  {
    id: "1",
    title: "Hacer ejercicio",
    category: "Salud",
    type: "binary",
    completed: false,
    xpReward: 20,
    order: 0,
    icon: "running",
    iconSet: "fa5",
    color: "green",
    schedule: "custom",
    customDays: [1, 2, 3, 4, 5, 6, 7],
    modes: [],
    tutorialSeen: false,
    completionHistory: [],
  },
  {
    id: "2",
    title: "Beber Agua",
    category: "Salud",
    type: "counter",
    current: 0,
    goal: 2000,
    unit: "ml",
    step: 250,
    completed: false,
    xpReward: 10,
    order: 1,
    icon: "water",
    iconSet: "mci",
    color: "blue",
    schedule: "custom",
    customDays: [1, 2, 3, 4, 5, 6, 7],
    modes: [],
    tutorialSeen: false,
    completionHistory: [],
  },
  {
    id: "3",
    title: "Estudiar React Native",
    category: "Estudio",
    type: "timer",
    secondsLeft: 1200,
    totalSeconds: 1200,
    running: false,
    completed: false,
    xpReward: 35,
    order: 2,
    icon: "language-python",
    iconSet: "mci",
    color: "purple",
    schedule: "custom",
    customDays: [1, 2, 3, 4, 5],
    modes: [],
    tutorialSeen: false,
    completionHistory: [],
  },
];

const DEFAULT_USER: UserState = {
  level: 1,
  xp: 0,
  totalXp: 0,
  streak: 0,
  bestStreak: 0,
  history: [],
  lastResetDate: todayKey(),
  achievements: [],
  notifications: [],
  notificationsEnabled: false,
  notificationHour: 20,
  notificationMinute: 0,
  streakWarningEnabled: true,
  lastRestDayDate: null,
  restDayAvailable: true,
  onboardingDone: false,
  userName: "Campeón",
  themePreference: "system",
  customCategories: DEFAULT_CATEGORIES,
  lastBonusDate: null,
  lastPauseReturnDate: undefined,
};

const sanitizeHabit = (raw: any, index: number): Habit => {
  const validTime = raw.scheduledTime
    ? parseTime24h(raw.scheduledTime)?.normalized
    : undefined;

  let schedule: Habit["schedule"] = raw.schedule ?? "custom";
  let customDays: number[] | undefined = raw.customDays;

  if (schedule === "daily") {
    schedule = "custom";
    customDays = [1, 2, 3, 4, 5, 6, 7];
  } else if (schedule === "weekdays") {
    schedule = "custom";
    customDays = [1, 2, 3, 4, 5];
  } else if (schedule === "weekends") {
    schedule = "custom";
    customDays = [6, 7];
  } else if (
    schedule === "custom" &&
    (!customDays || customDays.length === 0)
  ) {
    customDays = [1, 2, 3, 4, 5, 6, 7];
  }

  const validType: Habit["type"] =
    raw.type === "counter" || raw.type === "timer" || raw.type === "binary"
      ? raw.type
      : "binary";

  return {
    id: String(raw.id ?? Date.now() + index),
    title: String(raw.title ?? "Hábito").trim(),
    category: raw.category ?? "Salud",
    type: validType,
    completed: Boolean(raw.completed),
    xpReward: Number(raw.xpReward) || 20,
    order: typeof raw.order === "number" ? raw.order : index,
    icon: raw.icon ?? DEFAULT_ICON.name,
    iconSet: raw.iconSet ?? DEFAULT_ICON.set,
    color: raw.color ?? DEFAULT_COLOR_KEY,
    motivation: raw.motivation ?? undefined,
    schedule,
    specificDate: schedule === "once" ? raw.specificDate : undefined,
    customDays: schedule === "custom" ? customDays : undefined,
    targetPerWeek: raw.targetPerWeek ?? undefined,
    completionsThisWeek: raw.completionsThisWeek ?? 0,
    scheduledTime: validTime,
    notifyAtTime: Boolean(raw.notifyAtTime && validTime),
    lastCompletedDate: raw.lastCompletedDate ?? undefined,
    completionHistory: Array.isArray(raw.completionHistory)
      ? raw.completionHistory
      : [],
    current: validType === "counter" ? (raw.current ?? 0) : undefined,
    goal: validType === "counter" ? (raw.goal ?? 100) : undefined,
    unit: validType === "counter" ? (raw.unit ?? "") : undefined,
    step: validType === "counter" ? (raw.step ?? 1) : undefined,
    secondsLeft: raw.secondsLeft ?? undefined,
    totalSeconds: raw.totalSeconds ?? undefined,
    running: Boolean(raw.running),
    startedAt: raw.startedAt ?? undefined,
    modes: Array.isArray(raw.modes)
      ? raw.modes.filter(
          (m: string) =>
            m !== "minVersion" && m !== "resist" && m !== "journal",
        )
      : [],
    milestone: raw.milestone ?? undefined,
    planSteps: raw.planSteps ?? undefined,
    journalEntries: Array.isArray(raw.journalEntries)
      ? raw.journalEntries
      : undefined,
    reminders: raw.reminders ?? undefined,
    values: raw.values ?? undefined,
    tutorialSeen: Boolean(raw.tutorialSeen),
    pausedUntil: raw.pausedUntil ?? undefined,
    archivedAt: raw.archivedAt ?? undefined,
    archivedReason: raw.archivedReason ?? undefined,
  };
};

const isHabitForToday = (h: Habit): boolean => {
  const today = todayKey();
  if (h.archivedAt) return false;
  if (h.pausedUntil && h.pausedUntil > today) return false;
  if (h.schedule === "once") return h.specificDate === today;
  const day = new Date().getDay();
  const isoDay = day === 0 ? 7 : day;
  if (h.schedule === "weekdays") return isoDay >= 1 && isoDay <= 5;
  if (h.schedule === "weekends") return isoDay === 6 || isoDay === 7;
  if (h.schedule === "custom") return (h.customDays ?? []).includes(isoDay);
  return true;
};

const appendTodayHistory = (
  history: string[] | undefined,
  today: string,
): string[] => {
  const list = history ?? [];
  return list.includes(today) ? list : [...list, today];
};

const removeTodayHistory = (
  history: string[] | undefined,
  today: string,
): string[] => (history ?? []).filter((d) => d !== today);

const applyCompletion = (
  habit: Habit,
  nextCompleted: boolean,
  today: string,
): Habit => {
  const history = nextCompleted
    ? appendTodayHistory(habit.completionHistory, today)
    : removeTodayHistory(habit.completionHistory, today);

  if (habit.schedule === "times_per_week") {
    const delta = nextCompleted ? 1 : -1;
    const completionsThisWeek = Math.max(
      0,
      (habit.completionsThisWeek ?? 0) + delta,
    );
    const completed = completionsThisWeek >= (habit.targetPerWeek ?? 1);
    return {
      ...habit,
      completionsThisWeek,
      completed,
      completionHistory: history,
      lastCompletedDate: completed ? today : undefined,
    };
  }

  return {
    ...habit,
    completed: nextCompleted,
    completionHistory: history,
    lastCompletedDate: nextCompleted ? today : undefined,
  };
};

// Crea una AppNotification con id único y timestamp actual.
const buildNotification = (
  kind: NotificationKind,
  title: string,
  message: string,
  actionRoute?: string,
): AppNotification => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  kind,
  title,
  message,
  createdAt: new Date().toISOString(),
  read: false,
  actionRoute,
});

export function useHabitsManager() {
  const [user, setUser] = useState<UserState>(DEFAULT_USER);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<"habits" | "stats">("habits");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [levelUpVisible, setLevelUpVisible] = useState(false);
  const [levelUpReward, setLevelUpReward] = useState<ThemeReward | null>(null);
  const [focusHabit, setFocusHabit] = useState<Habit | null>(null);
  const [counterHabitId, setCounterHabitId] = useState<string | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [notificationSettingsVisible, setNotificationSettingsVisible] =
    useState(false);
  const [dataModalVisible, setDataModalVisible] = useState(false);
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);

  const [journalPromptHabitId, setJournalPromptHabitId] = useState<
    string | null
  >(null);

  const [xpToast, setXpToast] = useState<{
    amount: number;
    key: number;
  } | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bonusClaimedRef = useRef<string | null>(null);

  const journalPromptedRef = useRef<{ date: string; ids: Set<string> }>({
    date: todayKey(),
    ids: new Set(),
  });

  // Ref para evitar generar más de una notificación de "racha en peligro" al día.
  const streakNotifDateRef = useRef<string | null>(null);

  const [newAchievement, setNewAchievement] = useState<Achievement | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    configureNotifications();
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [rawHabits, rawUser] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.HABITS),
          AsyncStorage.getItem(STORAGE_KEYS.USER),
        ]);

        let loadedHabits: Habit[] = rawHabits
          ? JSON.parse(rawHabits).map(sanitizeHabit)
          : DEFAULT_HABITS;

        let loadedUser: UserState = rawUser
          ? { ...DEFAULT_USER, ...JSON.parse(rawUser) }
          : DEFAULT_USER;

        if (
          !loadedUser.customCategories ||
          loadedUser.customCategories.length === 0
        ) {
          loadedUser.customCategories = DEFAULT_CATEGORIES;
        }
        if (!Array.isArray(loadedUser.notifications)) {
          loadedUser.notifications = [];
        }

        const today = todayKey();
        const currentWeek = weekStartKey();

        if (loadedUser.lastResetDate !== today) {
          const prevDate = loadedUser.lastResetDate;
          if (prevDate) {
            const completedThatDay = loadedHabits.filter(
              (h) => h.completed,
            ).length;
            const alreadyLogged = loadedUser.history.find(
              (h) => h.date === prevDate,
            );
            if (!alreadyLogged) {
              const log: DayLog = {
                date: prevDate,
                completed: completedThatDay,
                total: loadedHabits.length,
                xpEarned: 0,
              };
              loadedUser.history = [...loadedUser.history, log];
            }
          }

          const yLog = loadedUser.history.find(
            (h) => h.date === yesterdayKey(),
          );
          const keptStreak =
            yLog && (yLog.completed > 0 || yLog.wasRestDay === true);
          const newStreak = keptStreak ? loadedUser.streak + 1 : 0;
          loadedUser.streak = newStreak;
          loadedUser.bestStreak = Math.max(loadedUser.bestStreak, newStreak);

          loadedHabits = loadedHabits.map((h) => {
            if (h.schedule === "times_per_week" || h.schedule === "once") {
              return h;
            }
            return {
              ...h,
              completed: false,
              current: h.type === "counter" ? 0 : undefined,
              secondsLeft: h.type === "timer" ? h.totalSeconds : undefined,
              running: false,
              startedAt: undefined,
            };
          });

          loadedUser.lastResetDate = today;
          loadedUser.restDayAvailable = canUseRestDay(
            loadedUser.lastRestDayDate,
          );

          const prevWeek = weekStartKey(new Date(prevDate + "T12:00:00"));
          if (prevWeek !== currentWeek) {
            loadedHabits = loadedHabits.map((h) => {
              if (h.schedule === "times_per_week") {
                return {
                  ...h,
                  completed: false,
                  completionsThisWeek: 0,
                  current: h.type === "counter" ? 0 : undefined,
                  secondsLeft: h.type === "timer" ? h.totalSeconds : undefined,
                  running: false,
                  startedAt: undefined,
                };
              }
              return h;
            });
          }
        }

        loadedHabits = loadedHabits.map((h) => {
          if (h.type === "timer" && h.running) {
            return {
              ...h,
              secondsLeft: h.totalSeconds ?? h.secondsLeft,
              running: false,
              startedAt: undefined,
            };
          }
          return h;
        });

        setHabits(loadedHabits);
        setUser(loadedUser);

        if (loadedUser.notificationsEnabled) {
          await scheduleDailyReminder(
            loadedUser.notificationHour,
            loadedUser.notificationMinute,
          );
        }
        for (const h of loadedHabits) {
          if (h.notifyAtTime && h.scheduledTime && !h.archivedAt) {
            await scheduleHabitNotification(h);
          }
        }
      } catch (e) {
        console.error("Error al cargar datos:", e);
        setErrorMessage("No se pudieron cargar tus datos guardados.");
      } finally {
        setIsLoaded(true);
      }
    };
    bootstrap();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits)).catch(
      (e) => {
        console.error("Error guardando hábitos:", e);
        setErrorMessage(
          "No se pudieron guardar tus hábitos. Inténtalo de nuevo.",
        );
      },
    );
  }, [habits, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)).catch((e) => {
      console.error("Error guardando usuario:", e);
      setErrorMessage("No se pudo guardar tu progreso. Inténtalo de nuevo.");
    });
  }, [user, isLoaded]);

  // Helper interno: añade una notificación a la bandeja (máx 50, al inicio).
  const addNotification = (
    kind: NotificationKind,
    title: string,
    message: string,
    actionRoute?: string,
  ) => {
    const notif = buildNotification(kind, title, message, actionRoute);
    setUser((prev) => {
      const next = [notif, ...(prev.notifications ?? [])].slice(
        0,
        MAX_NOTIFICATIONS,
      );
      return { ...prev, notifications: next };
    });
  };

  useEffect(() => {
    if (!isLoaded) return;
    const newIds = getNewlyUnlockedAchievements(user, habits);
    if (newIds.length > 0) {
      const newAchvs = materializeAchievements(newIds);
      setUser((prev) => ({
        ...prev,
        achievements: [...prev.achievements, ...newAchvs],
      }));
      setNewAchievement(newAchvs[0]);
      hapticSuccess();
      // Registrar cada logro desbloqueado en la bandeja.
      newAchvs.forEach((a) => {
        addNotification(
          "achievement",
          "¡Logro desbloqueado!",
          a.title,
          "achievements",
        );
      });
    }
  }, [habits, user.level, user.streak, user.totalXp, isLoaded]);

  const showXpToast = (amount: number) => {
    setXpToast({ amount, key: Date.now() });
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setXpToast(null), 1800);
  };

  const awardXp = (amount: number, nextHabitsSnapshot?: Habit[]) => {
    const sourceHabits = nextHabitsSnapshot ?? habits;
    setUser((prev) => {
      let { level, xp, totalXp } = prev;
      totalXp += amount;
      xp += amount;
      let leveledUp = false;
      let finalLevel = level;
      while (xp >= xpForLevel(level)) {
        xp -= xpForLevel(level);
        level += 1;
        finalLevel = level;
        leveledUp = true;
      }
      if (leveledUp) {
        setLevelUpReward(getRewardForLevel(finalLevel));
        setTimeout(() => {
          setLevelUpVisible(true);
          hapticSuccess();
        }, 50);
        // Registrar subida de nivel en la bandeja.
        const reward = getRewardForLevel(finalLevel);
        addNotification(
          "levelUp",
          "Subida de nivel",
          reward
            ? `Alcanzaste el Nivel ${finalLevel} y desbloqueaste "${reward.title}".`
            : `Alcanzaste el Nivel ${finalLevel}.`,
          undefined,
        );
      }
      const todayLog = prev.history.find((h) => h.date === todayKey());
      const activeToday = sourceHabits.filter(isHabitForToday);
      const history = upsertTodayLog(
        prev.history,
        activeToday.filter((h) => h.completed).length,
        activeToday.length,
        (todayLog?.xpEarned ?? 0) + amount,
      );
      return { ...prev, level, xp, totalXp, history };
    });
    showXpToast(amount);
    hapticLight();
  };

  const removeXp = (amount: number, nextHabitsSnapshot?: Habit[]) => {
    const sourceHabits = nextHabitsSnapshot ?? habits;
    setUser((prev) => {
      let { xp, totalXp } = prev;
      totalXp = Math.max(0, totalXp - amount);
      xp = Math.max(0, xp - amount);
      const todayLog = prev.history.find((h) => h.date === todayKey());
      const activeToday = sourceHabits.filter(isHabitForToday);
      const history = upsertTodayLog(
        prev.history,
        activeToday.filter((h) => h.completed).length,
        activeToday.length,
        Math.max(0, (todayLog?.xpEarned ?? 0) - amount),
      );
      return { ...prev, xp, totalXp, history };
    });
  };

  const checkDailyBonus = (nextHabits: Habit[], currentUser: UserState) => {
    const today = todayKey();
    if (currentUser.lastBonusDate === today) return;
    if (bonusClaimedRef.current === today) return;
    const activeToday = nextHabits.filter(isHabitForToday);
    if (activeToday.length === 0) return;
    const allDone = activeToday.every((h) => h.completed);
    if (!allDone) return;

    bonusClaimedRef.current = today;
    setTimeout(() => {
      awardXp(50, nextHabits);
      setUser((prev) => ({ ...prev, lastBonusDate: today }));
      hapticSuccess();
      addNotification(
        "bonus",
        "¡Día perfecto!",
        "Completaste todos tus hábitos de hoy. +50 XP de bono.",
        undefined,
      );
    }, 120);
  };

  const maybeOpenJournalPrompt = (habit: Habit, justCompleted: boolean) => {
    if (!justCompleted) return;
    const today = todayKey();
    if (journalPromptedRef.current.date !== today) {
      journalPromptedRef.current = { date: today, ids: new Set() };
    }
    if (journalPromptedRef.current.ids.has(habit.id)) return;
    const hasEntryToday = (habit.journalEntries ?? []).some(
      (e) => e.date === today,
    );
    if (hasEntryToday) return;
    setJournalPromptHabitId(habit.id);
  };

  const handleSaveJournalEntry = (
    text: string,
    mood?: JournalEntry["mood"],
  ) => {
    const id = journalPromptHabitId;
    if (!id) return;
    const today = todayKey();
    if (journalPromptedRef.current.date !== today) {
      journalPromptedRef.current = { date: today, ids: new Set() };
    }
    journalPromptedRef.current.ids.add(id);

    const trimmed = text.trim();
    if (!trimmed) {
      setJournalPromptHabitId(null);
      return;
    }
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              journalEntries: [
                { date: today, mood, text: trimmed },
                ...(h.journalEntries ?? []),
              ],
            }
          : h,
      ),
    );
    setJournalPromptHabitId(null);
    hapticLight();
  };

  const handleSkipJournalPrompt = () => {
    if (journalPromptHabitId) {
      const today = todayKey();
      if (journalPromptedRef.current.date !== today) {
        journalPromptedRef.current = { date: today, ids: new Set() };
      }
      journalPromptedRef.current.ids.add(journalPromptHabitId);
    }
    setJournalPromptHabitId(null);
  };

  const handleApplyLevelUpReward = () => {
    if (levelUpReward) {
      setUser((prev) => ({
        ...prev,
        themePreference: levelUpReward.themeKey,
      }));
    }
    setLevelUpReward(null);
    setLevelUpVisible(false);
    hapticSuccess();
  };

  const toggleHabit = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    const today = todayKey();

    if (habit.type === "timer" && !habit.completed) {
      setFocusHabit(habit);
      return;
    }
    if (habit.type === "counter" && !habit.completed) {
      setCounterHabitId(habit.id);
      return;
    }
    const nextCompleted = !habit.completed;

    const nextHabits = habits.map((h) =>
      h.id === id ? applyCompletion(h, nextCompleted, today) : h,
    );

    setHabits(nextHabits);

    if (nextCompleted) {
      awardXp(habit.xpReward, nextHabits);
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
      maybeOpenJournalPrompt(habit, true);
    } else {
      removeXp(habit.xpReward, nextHabits);
    }
  };

  const handleIncrement = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.type !== "counter") return;
    const today = todayKey();
    const goal = habit.goal ?? 100;
    const step = habit.step ?? 1;
    const current = habit.current ?? 0;
    const nextVal = Math.min(goal, current + step);
    const isDone = nextVal >= goal;

    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      const withProgress: Habit = { ...h, current: nextVal };
      if (isDone && !h.completed) {
        return applyCompletion(withProgress, true, today);
      }
      if (!isDone && h.completed) {
        return applyCompletion(withProgress, false, today);
      }
      return withProgress;
    });

    setHabits(nextHabits);
    hapticLight();
    if (isDone && !habit.completed) {
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
      maybeOpenJournalPrompt(habit, true);
    }
  };

  const handleDecrement = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.type !== "counter") return;
    const today = todayKey();
    const step = habit.step ?? 1;
    const current = habit.current ?? 0;
    const nextVal = Math.max(0, current - step);
    const wasCompleted = habit.completed;

    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      const withProgress: Habit = { ...h, current: nextVal };
      if (wasCompleted) {
        return applyCompletion(withProgress, false, today);
      }
      return withProgress;
    });
    setHabits(nextHabits);
    if (wasCompleted) {
      removeXp(habit.xpReward, nextHabits);
    }
    hapticLight();
  };

  const handleCounterComplete = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) {
      setCounterHabitId(null);
      return;
    }
    if (!habit.completed) {
      setCounterHabitId(null);
      return;
    }
    awardXp(habit.xpReward, habits);
    setCounterHabitId(null);
  };

  const handleDeleteHabit = async (id: string) => {
    await cancelHabitNotification(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
    if (detailHabitId === id) setDetailHabitId(null);
    if (counterHabitId === id) setCounterHabitId(null);
  };

  const handleCreateHabit = async (newHabit: Habit) => {
    const maxOrder = habits.reduce((m, h) => Math.max(m, h.order ?? 0), 0);
    const created = sanitizeHabit(
      { ...newHabit, order: maxOrder + 1 },
      habits.length,
    );
    setHabits((prev) => [...prev, created]);
    setSelectedCategory("Todos");

    if (created.notifyAtTime && created.scheduledTime) {
      const res = await scheduleHabitNotification(created);
      if (!res.ok && res.error) {
        setErrorMessage(res.error);
      }
    }
  };

  const handleUpdateHabit = async (updated: Habit) => {
    const clean = sanitizeHabit(updated, updated.order ?? 0);
    setHabits((prev) => prev.map((h) => (h.id === clean.id ? clean : h)));

    if (clean.notifyAtTime && clean.scheduledTime && !clean.archivedAt) {
      const res = await scheduleHabitNotification(clean);
      if (!res.ok && res.error) {
        setErrorMessage(res.error);
      }
    } else {
      await cancelHabitNotification(clean.id);
    }
  };

  const handleCompleteFocus = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) {
      setFocusHabit(null);
      return;
    }
    const today = todayKey();
    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      const applied = applyCompletion(h, true, today);
      return {
        ...applied,
        running: false,
        startedAt: undefined,
        secondsLeft: 0,
      };
    });
    setHabits(nextHabits);
    if (!habit.completed) {
      awardXp(habit.xpReward, nextHabits);
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
      maybeOpenJournalPrompt(habit, true);
    }
    setFocusHabit(null);
  };

  const handleSaveTimerProgress = (
    id: string,
    secondsLeft: number,
    running: boolean,
  ) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              secondsLeft,
              running,
              startedAt: running ? Date.now() : undefined,
            }
          : h,
      ),
    );
  };

  const moveHabit = (id: string, direction: "up" | "down") => {
    hapticLight();
    setHabits((prev) => {
      const visible = prev
        .filter(isHabitForToday)
        .filter(
          (h) =>
            selectedCategory === "Todos" || h.category === selectedCategory,
        )
        .sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return a.order - b.order;
        });

      const idx = visible.findIndex((h) => h.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= visible.length) return prev;

      const currentHabit = visible[idx];
      const swapHabit = visible[targetIdx];

      return prev.map((h) => {
        if (h.id === currentHabit.id) return { ...h, order: swapHabit.order };
        if (h.id === swapHabit.id) return { ...h, order: currentHabit.order };
        return h;
      });
    });
  };

  const handleUseRestDay = () => {
    if (!user.restDayAvailable) return;
    const today = todayKey();
    const activeToday = habits.filter(isHabitForToday);
    setUser((prev) => ({
      ...prev,
      lastRestDayDate: today,
      restDayAvailable: false,
      history: upsertTodayLog(
        prev.history,
        activeToday.filter((h) => h.completed).length,
        activeToday.length,
        prev.history.find((h) => h.date === today)?.xpEarned ?? 0,
        true,
      ),
    }));
    hapticSuccess();
    cancelStreakWarning().catch(() => {});
  };

  const isTodayRestDay =
    user.lastRestDayDate === todayKey() &&
    user.history.find((h) => h.date === todayKey())?.wasRestDay === true;

  const handleNotificationChange = async (settings: {
    enabled: boolean;
    hour: number;
    minute: number;
    streakWarningEnabled: boolean;
  }) => {
    setUser((prev) => ({
      ...prev,
      notificationsEnabled: settings.enabled,
      notificationHour: settings.hour,
      notificationMinute: settings.minute,
      streakWarningEnabled: settings.streakWarningEnabled,
    }));
    if (settings.enabled) {
      const ok = await scheduleDailyReminder(settings.hour, settings.minute);
      if (!ok) {
        setErrorMessage(
          "Permiso de notificaciones denegado. Actívalo en los ajustes del sistema.",
        );
      }
    } else {
      await cancelDailyReminder();
    }
  };

  useEffect(() => {
    if (!isLoaded || !user.streakWarningEnabled) return;
    const activeToday = habits.filter(isHabitForToday);
    const completedToday = activeToday.filter((h) => h.completed).length;
    if (completedToday === 0 && activeToday.length > 0 && !isTodayRestDay) {
      scheduleStreakWarning().catch(() => {});
      // Notificación interna de racha en peligro (máx 1 al día).
      const today = todayKey();
      if (streakNotifDateRef.current !== today) {
        streakNotifDateRef.current = today;
        addNotification(
          "streak",
          "Racha en peligro",
          "Aún no has completado ningún hábito hoy. ¡Mantén tu racha!",
          undefined,
        );
      }
    } else {
      cancelStreakWarning().catch(() => {});
    }
  }, [habits, isLoaded, user.streakWarningEnabled, isTodayRestDay]);

  const handleImport = async (
    importedHabits: Habit[],
    importedUser: UserState,
  ) => {
    const mergedUser: UserState = {
      ...DEFAULT_USER,
      ...importedUser,
      onboardingDone: true,
    };
    const mergedHabits = importedHabits.map(sanitizeHabit);
    setUser(mergedUser);
    setHabits(mergedHabits);

    await cancelAllHabitNotifications();
    for (const h of mergedHabits) {
      if (h.notifyAtTime && h.scheduledTime && !h.archivedAt) {
        await scheduleHabitNotification(h);
      }
    }
    addNotification(
      "system",
      "Datos importados",
      `Se importaron ${mergedHabits.length} hábitos correctamente.`,
      undefined,
    );
  };

  const handleFinishOnboarding = (name: string) => {
    setUser((prev) => ({ ...prev, onboardingDone: true, userName: name }));
  };

  const handleUpdateName = (name: string) => {
    setUser((prev) => ({ ...prev, userName: name }));
  };

  const handleUpdateTheme = (pref: ThemePreference) => {
    setUser((prev) => ({ ...prev, themePreference: pref }));
  };

  const handleCreateCategory = (name: string) => {
    setUser((prev) => ({
      ...prev,
      customCategories: [...prev.customCategories, name],
    }));
  };

  const handleDeleteCategory = (name: string) => {
    const remaining = user.customCategories.filter((c) => c !== name);
    if (remaining.length === 0) return;
    const fallbackCategory = remaining[0];

    setUser((prev) => ({
      ...prev,
      customCategories: remaining,
    }));

    setHabits((prev) =>
      prev.map((h) =>
        h.category === name ? { ...h, category: fallbackCategory } : h,
      ),
    );

    if (selectedCategory === name) {
      setSelectedCategory("Todos");
    }
  };

  const handleResetProgress = async () => {
    try {
      await cancelAllHabitNotifications();
      await cancelDailyReminder();
      await cancelStreakWarning();
      await AsyncStorage.multiRemove([STORAGE_KEYS.HABITS, STORAGE_KEYS.USER]);
      setHabits(DEFAULT_HABITS);
      setUser({
        ...DEFAULT_USER,
        onboardingDone: true,
        userName: user.userName,
        themePreference: "system",
        customCategories: user.customCategories,
        notifications: [],
      });
      setSettingsVisible(false);
    } catch {
      setErrorMessage("No se pudo reiniciar el progreso.");
    }
  };

  // ── Helpers de la bandeja ──
  const markNotificationRead = (id: string) => {
    setUser((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setUser((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).map((n) => ({
        ...n,
        read: true,
      })),
    }));
  };

  const clearReadNotifications = () => {
    setUser((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).filter((n) => !n.read),
    }));
  };

  const todayHabits = useMemo(() => habits.filter(isHabitForToday), [habits]);

  const filteredHabits = useMemo(() => {
    const base =
      selectedCategory === "Todos"
        ? todayHabits
        : todayHabits.filter((h) => h.category === selectedCategory);
    return [...base].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.order - b.order;
    });
  }, [todayHabits, selectedCategory]);

  const completedCount = todayHabits.filter((h) => h.completed).length;
  const notifications = user.notifications ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  // ═══════════════════════════════════════════════════════
  // ESTADÍSTICAS — Bloque A
  // ═══════════════════════════════════════════════════════
  const stats = useMemo(() => {
    const today = todayKey();
    const thisWeekStart = startOfWeekKey();
    const lastWeekStart = startOfLastWeekKey();
    const thisWeekDays = daysOfWeek(thisWeekStart);
    const lastWeekDays = daysOfWeek(lastWeekStart);

    const byDate = new Map(user.history.map((h) => [h.date, h]));

    const sumWeek = (days: string[]) => {
      let completed = 0;
      let total = 0;
      days.forEach((d) => {
        const log = byDate.get(d);
        if (log) {
          completed += log.completed;
          total += log.total;
        }
      });
      return { completed, total, ratio: total > 0 ? completed / total : 0 };
    };

    const thisWeek = sumWeek(thisWeekDays);
    const lastWeek = sumWeek(lastWeekDays);

    // Días de la semana (lunes=0 ... domingo=6) con su % completado
    // en los últimos 28 días.
    const last28 = lastNDays(28);
    const dayBuckets: { completed: number; total: number }[] = Array.from(
      { length: 7 },
      () => ({ completed: 0, total: 0 }),
    );
    last28.forEach((d) => {
      const log = byDate.get(d);
      if (!log || log.total === 0) return;
      const [y, m, day] = d.split("-").map(Number);
      const dow = (new Date(y, m - 1, day).getDay() + 6) % 7; // lunes=0
      dayBuckets[dow].completed += log.completed;
      dayBuckets[dow].total += log.total;
    });
    const dayRatios = dayBuckets.map((b) =>
      b.total > 0 ? b.completed / b.total : 0,
    );
    const bestDayIdx = dayRatios.indexOf(Math.max(...dayRatios));
    const worstDayIdx = dayRatios.indexOf(Math.min(...dayRatios));
    const DAY_NAMES = [
      "lunes",
      "martes",
      "miércoles",
      "jueves",
      "viernes",
      "sábado",
      "domingo",
    ];

    // Hábito más constante y más abandonado (últimos 28 días).
    const habitStats = habits
      .filter((h) => !h.archivedAt)
      .map((h) => {
        const history = h.completionHistory ?? [];
        const count = history.filter((d) => last28.includes(d)).length;
        return { habit: h, count };
      })
      .sort((a, b) => b.count - a.count);

    const mostConsistent = habitStats[0] ?? null;
    const leastConsistent =
      habitStats.length > 0 ? habitStats[habitStats.length - 1] : null;

    return {
      thisWeek,
      lastWeek,
      weekDelta: thisWeek.ratio - lastWeek.ratio,
      bestDay: {
        index: bestDayIdx,
        name: DAY_NAMES[bestDayIdx],
        ratio: dayRatios[bestDayIdx],
      },
      worstDay: {
        index: worstDayIdx,
        name: DAY_NAMES[worstDayIdx],
        ratio: dayRatios[worstDayIdx],
      },
      mostConsistent,
      leastConsistent,
      thisWeekDays,
      lastWeekDays,
    };
  }, [user.history, habits]);

  return {
    user,
    habits,
    isLoaded,
    currentView,
    setCurrentView,
    selectedCategory,
    setSelectedCategory,
    modalVisible,
    setModalVisible,
    editingHabit,
    setEditingHabit,
    levelUpVisible,
    setLevelUpVisible,
    levelUpReward,
    handleApplyLevelUpReward,
    focusHabit,
    setFocusHabit,
    counterHabitId,
    setCounterHabitId,
    settingsVisible,
    setSettingsVisible,
    notificationSettingsVisible,
    setNotificationSettingsVisible,
    dataModalVisible,
    setDataModalVisible,
    detailHabitId,
    setDetailHabitId,
    journalPromptHabitId,
    setJournalPromptHabitId,
    xpToast,
    newAchievement,
    setNewAchievement,
    errorMessage,
    setErrorMessage,
    todayHabits,
    filteredHabits,
    completedCount,
    stats,
    isTodayRestDay,
    notifications,
    unreadCount,
    toggleHabit,
    handleIncrement,
    handleDecrement,
    handleCounterComplete,
    handleDeleteHabit,
    handleCreateHabit,
    handleUpdateHabit,
    handleCompleteFocus,
    handleSaveTimerProgress,
    handleSaveJournalEntry,
    handleSkipJournalPrompt,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    moveHabit,
    handleUseRestDay,
    handleNotificationChange,
    handleImport,
    handleFinishOnboarding,
    handleUpdateName,
    handleUpdateTheme,
    handleCreateCategory,
    handleDeleteCategory,
    handleResetProgress,
  };
}
