import { Achievement, AchievementId, Habit, UserState } from "../types";

// Catálogo de logros disponibles
export const ACHIEVEMENT_CATALOG: Record<AchievementId, Achievement> = {
  first_habit: {
    id: "first_habit",
    title: "Primer paso",
    description: "Completa tu primer hábito",
    icon: "footsteps",
  },
  streak_3: {
    id: "streak_3",
    title: "En racha",
    description: "3 días seguidos",
    icon: "flame",
  },
  streak_7: {
    id: "streak_7",
    title: "Semana perfecta",
    description: "7 días seguidos",
    icon: "flame",
  },
  streak_30: {
    id: "streak_30",
    title: "Imparable",
    description: "30 días seguidos",
    icon: "flame",
  },
  level_5: {
    id: "level_5",
    title: "Constante",
    description: "Alcanza el nivel 5",
    icon: "star",
  },
  level_10: {
    id: "level_10",
    title: "Veterano",
    description: "Alcanza el nivel 10",
    icon: "star",
  },
  xp_100_day: {
    id: "xp_100_day",
    title: "Día productivo",
    description: "Gana 100 XP en un día",
    icon: "flash",
  },
  perfect_day: {
    id: "perfect_day",
    title: "Día perfecto",
    description: "Completa todos los hábitos en un día",
    icon: "checkmark-done-circle",
  },
  ten_habits: {
    id: "ten_habits",
    title: "Coleccionista",
    description: "Crea 10 hábitos",
    icon: "list",
  },
};

/**
 * Comprueba qué logros deberían estar desbloqueados según el estado actual.
 * Devuelve los IDs nuevos que aún no están en `user.achievements`.
 */
export const getNewlyUnlockedAchievements = (
  user: UserState,
  habits: Habit[],
): AchievementId[] => {
  const already = new Set(user.achievements.map((a) => a.id));
  const newlyUnlocked: AchievementId[] = [];

  const completedTotal = habits.filter((h) => h.completed).length;
  const totalHabits = habits.length;
  const todayLog = user.history.find(
    (h) => h.date === new Date().toISOString().slice(0, 10),
  );

  const check = (id: AchievementId, condition: boolean) => {
    if (condition && !already.has(id)) newlyUnlocked.push(id);
  };

  // first_habit: al menos un hábito completado alguna vez
  const hasAnyCompletion =
    user.history.some((h) => h.completed > 0) || completedTotal > 0;
  check("first_habit", hasAnyCompletion);

  check("streak_3", user.streak >= 3 || user.bestStreak >= 3);
  check("streak_7", user.streak >= 7 || user.bestStreak >= 7);
  check("streak_30", user.streak >= 30 || user.bestStreak >= 30);
  check("level_5", user.level >= 5);
  check("level_10", user.level >= 10);

  check("xp_100_day", (todayLog?.xpEarned ?? 0) >= 100);

  check(
    "perfect_day",
    totalHabits > 0 &&
      completedTotal === totalHabits &&
      (todayLog?.completed ?? 0) === totalHabits,
  );

  check("ten_habits", totalHabits >= 10);

  return newlyUnlocked;
};

/**
 * Convierte IDs nuevos en objetos Achievement completos con fecha.
 */
export const materializeAchievements = (
  ids: AchievementId[],
): Achievement[] => {
  const now = new Date().toISOString();
  return ids.map((id) => ({
    ...ACHIEVEMENT_CATALOG[id],
    unlockedAt: now,
  }));
};
