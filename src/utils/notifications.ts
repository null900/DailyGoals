import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { Habit } from "../types";

const CHANNEL_ID = "habit-reminders";

// ═══════════════════════════════════════════════
// PARSER ROBUSTO DE HORA (24H / 12H / AM-PM)
// ═══════════════════════════════════════════════
export interface ParsedTime {
  hour: number; // 0 - 23
  minute: number; // 0 - 59
  normalized: string; // "HH:mm"
}

export const parseTime24h = (raw?: string): ParsedTime | null => {
  if (!raw || typeof raw !== "string") return null;

  const cleaned = raw.trim().toLowerCase();
  // Detecta AM o PM en inglés o español ("am", "pm", "a. m.", "p. m.")
  const isPM = /p\s*\.?\s*m\.?/.test(cleaned);
  const isAM = /a\s*\.?\s*m\.?/.test(cleaned);

  const match = cleaned.match(/(\d{1,2})\s*:\s*(\d{1,2})/);
  if (!match) return null;

  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  if (minute < 0 || minute > 59) return null;

  if (isPM || isAM) {
    if (hour < 1 || hour > 12) return null;
    if (isPM && hour !== 12) hour += 12;
    if (isAM && hour === 12) hour = 0;
  } else {
    if (hour < 0 || hour > 23) return null;
  }

  const normalized = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  return { hour, minute, normalized };
};

// Convierte día ISO (1=Lun ... 7=Dom) al formato Expo/iOS (1=Dom, 2=Lun ... 7=Sáb)
const isoDayToExpoWeekday = (isoDay: number): number => {
  return isoDay === 7 ? 1 : isoDay + 1;
};

// ═══════════════════════════════════════════════
// CONFIGURACIÓN GLOBAL
// ═══════════════════════════════════════════════
export const configureNotifications = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

// ═══════════════════════════════════════════════
// PERMISOS Y CANAL ANDROID
// ═══════════════════════════════════════════════
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Recordatorios de Hábitos",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#8B5CF6",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
};

// ═══════════════════════════════════════════════
// RECORDATORIO DIARIO GLOBAL
// ═══════════════════════════════════════════════
const DAILY_REMINDER_ID = "daily-reminder";

export const scheduleDailyReminder = async (
  hour: number,
  minute: number,
): Promise<boolean> => {
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return false;
  }

  const granted = await requestNotificationPermissions();
  if (!granted) return false;

  await cancelDailyReminder();

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: "¡No olvides tus hábitos! 🔥",
      body: "Tienes objetivos pendientes hoy. Cada día cuenta.",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });

  return true;
};

export const cancelDailyReminder = async (): Promise<void> => {
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID);
  } catch {}
};

// ═══════════════════════════════════════════════
// AVISO DE RACHA EN PELIGRO (hoy a las 20:00)
// ═══════════════════════════════════════════════
export const scheduleStreakWarning = async (): Promise<void> => {
  const granted = await requestNotificationPermissions();
  if (!granted) return;

  await cancelStreakWarning();

  const now = new Date();
  const target = new Date();
  target.setHours(20, 0, 0, 0);
  if (target.getTime() <= now.getTime()) return;

  await Notifications.scheduleNotificationAsync({
    identifier: `streak-warning-${Date.now()}`,
    content: {
      title: "🔥 Tu racha está en peligro",
      body: "Aún no has completado ningún hábito hoy. ¡Quedan pocas horas!",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: target,
      channelId: CHANNEL_ID,
    },
  });
};

export const cancelStreakWarning = async (): Promise<void> => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notif of scheduled) {
    if (notif.identifier.startsWith("streak-warning")) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  }
};

// ═══════════════════════════════════════════════
// NOTIFICACIONES POR HÁBITO (CON FRECUENCIA REAL)
// ═══════════════════════════════════════════════
export const scheduleHabitNotification = async (
  habit: Habit,
): Promise<{ ok: boolean; error?: string }> => {
  if (!habit.id) return { ok: false, error: "Hábito sin ID válido" };

  // Siempre limpiamos las notificaciones anteriores de este hábito primero
  await cancelHabitNotification(habit.id);

  if (!habit.notifyAtTime || !habit.scheduledTime) {
    return { ok: true };
  }

  const parsed = parseTime24h(habit.scheduledTime);
  if (!parsed) {
    return {
      ok: false,
      error: `Hora inválida en "${habit.title}": "${habit.scheduledTime}"`,
    };
  }

  const granted = await requestNotificationPermissions();
  if (!granted) {
    return { ok: false, error: "Permiso de notificaciones denegado" };
  }

  const { hour, minute } = parsed;
  const content: Notifications.NotificationContentInput = {
    title: `⏰ ${habit.title}`,
    body: habit.motivation
      ? habit.motivation
      : `Es tu hora de "${habit.title}". ¡Vamos!`,
    sound: true,
  };

  // 1. Fecha única (YYYY-MM-DD)
  if (habit.schedule === "once") {
    if (!habit.specificDate) {
      return { ok: false, error: "Falta la fecha específica del hábito" };
    }
    const dateMatch = habit.specificDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!dateMatch) {
      return { ok: false, error: `Fecha inválida: ${habit.specificDate}` };
    }

    const y = parseInt(dateMatch[1], 10);
    const m = parseInt(dateMatch[2], 10);
    const d = parseInt(dateMatch[3], 10);
    const targetDate = new Date(y, m - 1, d, hour, minute, 0, 0);

    // Validar que el calendario no desbordó (ej. 31 de febrero)
    if (
      targetDate.getFullYear() !== y ||
      targetDate.getMonth() !== m - 1 ||
      targetDate.getDate() !== d
    ) {
      return { ok: false, error: "Fecha inexistente en el calendario" };
    }

    if (targetDate.getTime() <= Date.now()) {
      return { ok: false, error: "La fecha y hora elegidas ya pasaron" };
    }

    await Notifications.scheduleNotificationAsync({
      identifier: `habit-${habit.id}`,
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate,
        channelId: CHANNEL_ID,
      },
    });
    return { ok: true };
  }

  // 2. Días específicos de la semana (weekdays, weekends, custom)
  let isoDays: number[] | null = null;
  if (habit.schedule === "weekdays") isoDays = [1, 2, 3, 4, 5];
  else if (habit.schedule === "weekends") isoDays = [6, 7];
  else if (habit.schedule === "custom" && habit.customDays?.length) {
    isoDays = habit.customDays;
  }

  if (isoDays && isoDays.length > 0) {
    for (const isoDay of isoDays) {
      await Notifications.scheduleNotificationAsync({
        identifier: `habit-${habit.id}-day-${isoDay}`,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: isoDayToExpoWeekday(isoDay),
          hour,
          minute,
          channelId: CHANNEL_ID,
        },
      });
    }
    return { ok: true };
  }

  // 3. Diario o X veces por semana
  await Notifications.scheduleNotificationAsync({
    identifier: `habit-${habit.id}`,
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });

  return { ok: true };
};

export const cancelHabitNotification = async (
  habitId: string,
): Promise<void> => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notif of scheduled) {
    if (
      notif.identifier === `habit-${habitId}` ||
      notif.identifier.startsWith(`habit-${habitId}-day-`)
    ) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  }
};

export const cancelAllHabitNotifications = async (): Promise<void> => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notif of scheduled) {
    if (notif.identifier.startsWith("habit-")) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  }
};
