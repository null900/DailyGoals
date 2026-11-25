import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_COLOR_KEY,
  DEFAULT_ICON,
} from "../constants/habitCustomization";
import {
  Achievement,
  DayLog,
  Habit,
  ThemePreference,
  UserState,
} from "../types";
import {
  getNewlyUnlockedAchievements,
  materializeAchievements,
} from "../services/achievements";
import {
  canUseRestDay,
  todayKey,
  upsertTodayLog,
  xpForLevel,
  yesterdayKey,
} from "../services/dateUtils";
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

  return {
    id: String(raw.id ?? Date.now() + index),
    title: String(raw.title ?? "Hábito").trim(),
    category: raw.category ?? "Salud",
    type: raw.type ?? "binary",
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
    current: raw.type === "counter" ? (raw.current ?? 0) : undefined,
    goal: raw.type === "counter" ? (raw.goal ?? 100) : undefined,
    unit: raw.type === "counter" ? (raw.unit ?? "") : undefined,
    step: raw.type === "counter" ? (raw.step ?? 1) : undefined,
    secondsLeft: raw.secondsLeft ?? undefined,
    totalSeconds: raw.totalSeconds ?? undefined,
    running: Boolean(raw.running),
    startedAt: raw.startedAt ?? undefined,
    modes: Array.isArray(raw.modes) ? raw.modes : [],
    milestone: raw.milestone ?? undefined,
    planSteps: raw.planSteps ?? undefined,
    journalEntries: raw.journalEntries ?? undefined,
    journalHint: raw.journalHint ?? undefined,
    minVersion: raw.minVersion ?? undefined,
    reminders: raw.reminders ?? undefined,
    values: raw.values ?? undefined,
    resist: raw.resist ?? undefined,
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

export function useHabitsManager() {
  const [user, setUser] = useState<UserState>(DEFAULT_USER);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<"habits" | "stats">("habits");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [levelUpVisible, setLevelUpVisible] = useState(false);
  const [focusHabit, setFocusHabit] = useState<Habit | null>(null);
  const [counterHabitId, setCounterHabitId] = useState<string | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [notificationSettingsVisible, setNotificationSettingsVisible] =
    useState(false);
  const [dataModalVisible, setDataModalVisible] = useState(false);
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);

  const [xpToast, setXpToast] = useState<{
    amount: number;
    key: number;
  } | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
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
          if (
            h.type === "timer" &&
            h.running &&
            h.startedAt &&
            h.secondsLeft !== undefined
          ) {
            const elapsed = Math.floor((Date.now() - h.startedAt) / 1000);
            const remaining = Math.max(0, h.secondsLeft - elapsed);
            if (remaining === 0) {
              return {
                ...h,
                secondsLeft: 0,
                running: false,
                completed: true,
                startedAt: undefined,
                lastCompletedDate: today,
                completionHistory: appendTodayHistory(
                  h.completionHistory,
                  today,
                ),
              };
            }
            return { ...h, secondsLeft: remaining };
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
      while (xp >= xpForLevel(level)) {
        xp -= xpForLevel(level);
        level += 1;
        leveledUp = true;
      }
      if (leveledUp) {
        setTimeout(() => {
          setLevelUpVisible(true);
          hapticSuccess();
        }, 50);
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
    const activeToday = nextHabits.filter(isHabitForToday);
    if (activeToday.length === 0) return;
    const allDone = activeToday.every((h) => h.completed);
    if (!allDone) return;
    setTimeout(() => {
      awardXp(50, nextHabits);
      setUser((prev) => ({ ...prev, lastBonusDate: today }));
      hapticSuccess();
    }, 120);
  };

  const toggleHabit = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    const today = todayKey();

    if (habit.type === "timer" && !habit.completed) {
      setFocusHabit(habit);
      return;
    }
    const nextCompleted = !habit.completed;

    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      const newCompletions =
        h.schedule === "times_per_week"
          ? (h.completionsThisWeek ?? 0) + (nextCompleted ? 1 : -1)
          : h.completionsThisWeek;
      const weeklyGoalMet =
        h.schedule === "times_per_week" &&
        (newCompletions ?? 0) >= (h.targetPerWeek ?? 1);

      const history = nextCompleted
        ? appendTodayHistory(h.completionHistory, today)
        : (h.completionHistory ?? []).filter((d) => d !== today);

      return {
        ...h,
        completed:
          h.schedule === "times_per_week" ? weeklyGoalMet : nextCompleted,
        completionsThisWeek: Math.max(0, newCompletions ?? 0),
        running: false,
        startedAt: undefined,
        lastCompletedDate: nextCompleted ? today : undefined,
        completionHistory: history,
      };
    });

    setHabits(nextHabits);

    if (nextCompleted) {
      awardXp(habit.xpReward, nextHabits);
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
    } else {
      removeXp(habit.xpReward, nextHabits);
    }
  };

  const handleCompleteMini = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.completed) return;
    if (habit.minVersion === undefined) return;

    const today = todayKey();
    const xpMini = Math.floor(habit.xpReward / 2);

    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      return {
        ...h,
        completed: true,
        lastCompletedDate: today,
        running: false,
        startedAt: undefined,
        completionHistory: appendTodayHistory(h.completionHistory, today),
      };
    });

    setHabits(nextHabits);
    awardXp(xpMini, nextHabits);
    cancelStreakWarning().catch(() => {});
    checkDailyBonus(nextHabits, user);
    setDetailHabitId(null);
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
      return {
        ...h,
        current: nextVal,
        completed: isDone,
        lastCompletedDate: isDone ? today : h.lastCompletedDate,
        completionHistory: isDone
          ? appendTodayHistory(h.completionHistory, today)
          : h.completionHistory,
      };
    });

    setHabits(nextHabits);
    hapticLight();
    if (isDone && !habit.completed) {
      awardXp(habit.xpReward, nextHabits);
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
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
      const history = (h.completionHistory ?? []).filter((d) => d !== today);
      return {
        ...h,
        current: nextVal,
        completed: false,
        lastCompletedDate: undefined,
        completionHistory: history,
      };
    });
    setHabits(nextHabits);
    if (wasCompleted) {
      removeXp(habit.xpReward, nextHabits);
    }
    hapticLight();
  };

  const handleCounterComplete = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit || habit.completed) {
      setCounterHabitId(null);
      return;
    }
    const today = todayKey();
    const nextHabits = habits.map((h) => {
      if (h.id !== id) return h;
      return {
        ...h,
        current: h.goal ?? h.current,
        completed: true,
        lastCompletedDate: today,
        completionHistory: appendTodayHistory(h.completionHistory, today),
      };
    });
    setHabits(nextHabits);
    awardXp(habit.xpReward, nextHabits);
    cancelStreakWarning().catch(() => {});
    checkDailyBonus(nextHabits, user);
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
      return {
        ...h,
        completed: true,
        running: false,
        startedAt: undefined,
        secondsLeft: 0,
        lastCompletedDate: today,
        completionsThisWeek:
          h.schedule === "times_per_week"
            ? (h.completionsThisWeek ?? 0) + 1
            : h.completionsThisWeek,
        completionHistory: appendTodayHistory(h.completionHistory, today),
      };
    });
    setHabits(nextHabits);
    if (!habit.completed) {
      awardXp(habit.xpReward, nextHabits);
      cancelStreakWarning().catch(() => {});
      checkDailyBonus(nextHabits, user);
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
        themePreference: user.themePreference,
        customCategories: user.customCategories,
      });
      setSettingsVisible(false);
    } catch {
      setErrorMessage("No se pudo reiniciar el progreso.");
    }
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
    xpToast,
    newAchievement,
    setNewAchievement,
    errorMessage,
    setErrorMessage,
    todayHabits,
    filteredHabits,
    completedCount,
    isTodayRestDay,
    toggleHabit,
    handleCompleteMini,
    handleIncrement,
    handleDecrement,
    handleCounterComplete,
    handleDeleteHabit,
    handleCreateHabit,
    handleUpdateHabit,
    handleCompleteFocus,
    handleSaveTimerProgress,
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
