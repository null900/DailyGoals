import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  DEFAULT_COLOR_KEY,
  DEFAULT_ICON,
  HABIT_COLORS,
  HABIT_ICONS,
  IconOption,
} from "../../constants/habitCustomization";
import { useStyles, useTheme } from "../../hooks/useStyles";
import { todayKey } from "../../services/dateUtils";
import { Habit, UserState } from "../../types";
import { parseTime24h } from "../../utils/notifications";
import { validateHabitForm } from "../../utils/validation";
import { HabitIcon } from "../HabitIcon";
import { TimePickerField } from "../TimePickerField";
import { UiIcon } from "../UiIcon";

interface HabitModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (habitData: Habit) => void;
  onUpdate?: (habitData: Habit) => void;
  onCreateCategory: (name: string) => void;
  editingHabit?: Habit | null;
  user: UserState;
}

const WEEK_DAYS = [
  { key: 1, label: "L" },
  { key: 2, label: "M" },
  { key: 3, label: "X" },
  { key: 4, label: "J" },
  { key: 5, label: "V" },
  { key: 6, label: "S" },
  { key: 7, label: "D" },
];

type FrequencyUI = "custom" | "once";

const formatDisplayDate = (isoDate: string): string => {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const toIsoDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const HabitModal = ({
  visible,
  onClose,
  onCreate,
  onUpdate,
  onCreateCategory,
  editingHabit,
  user,
}: HabitModalProps) => {
  const s = useStyles();
  const { colors, isDark } = useTheme();
  const isEditing = !!editingHabit;

  const [step, setStep] = useState<1 | 2>(1);

  // ── Paso 1 ──
  const [title, setTitle] = useState(editingHabit?.title ?? "");
  const [category, setCategory] = useState(
    editingHabit?.category ?? user.customCategories[0] ?? "Salud",
  );
  const [icon, setIcon] = useState<IconOption>(
    editingHabit
      ? {
          set: editingHabit.iconSet ?? "fa5",
          name: editingHabit.icon ?? DEFAULT_ICON.name,
          label: "",
        }
      : DEFAULT_ICON,
  );
  const [colorKey, setColorKey] = useState(
    editingHabit?.color ?? DEFAULT_COLOR_KEY,
  );
  const [motivation, setMotivation] = useState(editingHabit?.motivation ?? "");

  // ── Paso 2 ──
  const [type, setType] = useState<"binary" | "counter" | "timer">(
    editingHabit?.type ?? "binary",
  );

  const [frequencyUI, setFrequencyUI] = useState<FrequencyUI>(
    editingHabit?.schedule === "once" ? "once" : "custom",
  );

  const [specificDate, setSpecificDate] = useState<string>(
    editingHabit?.specificDate ?? todayKey(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Si viene de hábitos viejos (daily, weekdays, weekends, custom), los convertimos a días fijos
  const [customDays, setCustomDays] = useState<number[]>(() => {
    const legacy = editingHabit?.schedule;
    if (legacy === "custom" && editingHabit?.customDays?.length) {
      return editingHabit.customDays;
    }
    if (legacy === "weekdays") return [1, 2, 3, 4, 5];
    if (legacy === "weekends") return [6, 7];
    // Por defecto todos los días marcados (equivale a diario)
    return [1, 2, 3, 4, 5, 6, 7];
  });

  const [scheduledTime, setScheduledTime] = useState(
    editingHabit?.scheduledTime ?? "",
  );
  const [notifyAtTime, setNotifyAtTime] = useState(
    editingHabit?.notifyAtTime ?? false,
  );
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    editingHabit
      ? editingHabit.xpReward >= 35
        ? "hard"
        : editingHabit.xpReward >= 20
          ? "medium"
          : "easy"
      : "medium",
  );

  const [goal, setGoal] = useState(String(editingHabit?.goal ?? 2000));
  const [unit, setUnit] = useState(editingHabit?.unit ?? "ml");
  const [counterStep, setCounterStep] = useState(
    String(editingHabit?.step ?? 250),
  );
  const [minutes, setMinutes] = useState(
    String((editingHabit?.totalSeconds ?? 1800) / 60),
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const activeColor =
    HABIT_COLORS.find((c) => c.key === colorKey) ?? HABIT_COLORS[0];

  const handleToggleDay = (day: number) => {
    setCustomDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort(),
    );
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError("Escribe un nombre");
      return;
    }
    if (trimmed.length > 20) {
      setCategoryError("Máximo 20 caracteres");
      return;
    }
    if (
      user.customCategories.some(
        (c) => c.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      setCategoryError("Ya existe esa categoría");
      return;
    }
    onCreateCategory(trimmed);
    setCategory(trimmed);
    setNewCategoryName("");
    setShowCategoryInput(false);
    setCategoryError(null);
  };

  const canGoToStep2 = title.trim().length > 0;

  const handleSubmit = () => {
    setSubmitAttempted(true);
    const nextErrors: Record<string, string> = {};

    const data = { title, type, goal, unit, step: counterStep, minutes };
    const result = validateHabitForm(data);
    if (!result.valid) {
      Object.assign(nextErrors, result.errors);
    }

    if (frequencyUI === "custom" && customDays.length === 0) {
      nextErrors.customDays = "Elige al menos un día";
    }

    let normalizedTime: string | undefined = undefined;
    if (scheduledTime.trim()) {
      const parsed = parseTime24h(scheduledTime);
      if (!parsed) {
        nextErrors.scheduledTime = "Selecciona una hora válida";
      } else {
        normalizedTime = parsed.normalized;
        if (notifyAtTime && frequencyUI === "once") {
          const [y, m, d] = specificDate.split("-").map(Number);
          const target = new Date(
            y,
            m - 1,
            d,
            parsed.hour,
            parsed.minute,
            0,
            0,
          );
          if (target.getTime() <= Date.now()) {
            nextErrors.scheduledTime = "Esa fecha y hora ya pasaron";
          }
        }
      }
    } else if (notifyAtTime) {
      nextErrors.scheduledTime = "Elige una hora para la notificación";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const xpReward =
      difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 35;
    const totalSecs = (parseInt(minutes, 10) || 15) * 60;
    const finalSchedule: Habit["schedule"] =
      frequencyUI === "once" ? "once" : "custom";

    // BUG FIX #13: si el tipo cambia respecto al original, reseteamos el
    // estado de progreso para no arrastrar `completed`/`current`/`secondsLeft`/
    // `lastCompletedDate`/`completionHistory` incoherentes.
    const typeChanged = isEditing && editingHabit?.type !== type;
    const completed = typeChanged ? false : (editingHabit?.completed ?? false);
    const lastCompletedDate = typeChanged
      ? undefined
      : editingHabit?.lastCompletedDate;
    const completionHistory = typeChanged
      ? []
      : (editingHabit?.completionHistory ?? []);

    const base: Habit = {
      id: editingHabit?.id ?? Date.now().toString(),
      title: title.trim(),
      category,
      type,
      completed,
      xpReward,
      order: editingHabit?.order ?? 0,
      icon: icon.name,
      iconSet: icon.set,
      color: colorKey,
      motivation: motivation.trim() || undefined,
      schedule: finalSchedule,
      specificDate: finalSchedule === "once" ? specificDate : undefined,
      customDays: finalSchedule === "custom" ? customDays : undefined,
      scheduledTime: normalizedTime,
      notifyAtTime: Boolean(notifyAtTime && normalizedTime),
      lastCompletedDate,
      completionHistory,
      current:
        type === "counter"
          ? typeChanged
            ? 0
            : (editingHabit?.current ?? 0)
          : undefined,
      goal: type === "counter" ? parseInt(goal, 10) : undefined,
      unit: type === "counter" ? unit.trim() : undefined,
      step: type === "counter" ? parseInt(counterStep, 10) : undefined,
      secondsLeft:
        type === "timer"
          ? typeChanged
            ? totalSecs
            : (editingHabit?.secondsLeft ?? totalSecs)
          : undefined,
      totalSeconds: type === "timer" ? totalSecs : undefined,
      running: false,
      startedAt: undefined,
      modes: editingHabit?.modes ?? [],
      milestone: editingHabit?.milestone,
      planSteps: editingHabit?.planSteps,
      journalEntries: editingHabit?.journalEntries,
      journalHint: editingHabit?.journalHint,
      minVersion: editingHabit?.minVersion,
      reminders: editingHabit?.reminders,
      values: editingHabit?.values,
      resist: editingHabit?.resist,
      tutorialSeen: editingHabit?.tutorialSeen ?? false,
      pausedUntil: editingHabit?.pausedUntil,
      archivedAt: editingHabit?.archivedAt,
      archivedReason: editingHabit?.archivedReason,
    };

    if (isEditing && onUpdate) onUpdate(base);
    else onCreate(base);
    onClose();
    setStep(1);
  };

  const showError = (field: string) =>
    submitAttempted ? (errors[field] ?? null) : null;

  const parsedSpecificDate = (() => {
    const [y, m, d] = specificDate.split("-").map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
  })();

  const frequencySummary =
    frequencyUI === "once"
      ? formatDisplayDate(specificDate)
      : customDays.length === 7
        ? "Todos los días"
        : `${customDays.length} días/sem`;

  const previewHabit: Habit = {
    id: "preview",
    title: title.trim() || "Nuevo hábito",
    category,
    type,
    completed: false,
    xpReward: difficulty === "easy" ? 10 : difficulty === "medium" ? 20 : 35,
    order: 0,
    icon: icon.name,
    iconSet: icon.set,
    color: colorKey,
    motivation: motivation.trim() || undefined,
    schedule: frequencyUI === "once" ? "once" : "custom",
    specificDate: frequencyUI === "once" ? specificDate : undefined,
    customDays: frequencyUI === "custom" ? customDays : undefined,
    modes: [],
    tutorialSeen: false,
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "android" ? "height" : "padding"}
      >
        <View style={s.overlay}>
          <View style={[s.modalCard, { maxHeight: "92%" }]}>
            <View style={s.modalHeader}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: colors.primary,
                  }}
                />
                <Text style={s.modalTitle}>
                  {isEditing ? "Editar Hábito" : "Nuevo Hábito"}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={s.modalCloseBtn}>
                <UiIcon name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", gap: 6, marginBottom: 14 }}>
              <TouchableOpacity
                onPress={() => setStep(1)}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 12,
                  backgroundColor:
                    step === 1 ? colors.primary + "20" : colors.bgApp,
                  borderWidth: 1.5,
                  borderColor: step === 1 ? colors.primary : colors.border,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: step === 1 ? colors.primary : colors.textSecondary,
                  }}
                >
                  1. Información Básica
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (canGoToStep2) setStep(2);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 12,
                  backgroundColor:
                    step === 2 ? colors.primary + "20" : colors.bgApp,
                  borderWidth: 1.5,
                  borderColor: step === 2 ? colors.primary : colors.border,
                  alignItems: "center",
                  opacity: canGoToStep2 ? 1 : 0.5,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: step === 2 ? colors.primary : colors.textSecondary,
                  }}
                >
                  2. Meta y Frecuencia
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
            >
              {/* PREVIEW */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "900",
                    color: colors.textSecondary,
                    letterSpacing: 0.8,
                    marginBottom: 6,
                    textTransform: "uppercase",
                  }}
                >
                  Previsualización en tiempo real
                </Text>
                <View
                  style={{
                    backgroundColor: colors.bgApp,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: activeColor.hex + "30",
                    padding: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: activeColor.hex,
                      borderWidth: 1.5,
                      borderColor: activeColor.hexDark,
                    }}
                  >
                    <HabitIcon habit={previewHabit} size={22} color="#FFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "800",
                        color: colors.textPrimary,
                      }}
                      numberOfLines={1}
                    >
                      {previewHabit.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {category} · +{previewHabit.xpReward} XP ·{" "}
                      {frequencySummary}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      backgroundColor: colors.surface,
                      borderWidth: 1.5,
                      borderColor: colors.border,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <UiIcon
                      name="lockOpen"
                      size={14}
                      color={colors.textSecondary}
                    />
                  </View>
                </View>
              </View>

              {step === 1 && (
                <View>
                  <Text style={s.label}>NOMBRE DEL HÁBITO</Text>
                  <TextInput
                    style={[s.input, showError("title") && s.inputError]}
                    placeholder="Ej. Beber 2L de agua"
                    placeholderTextColor={colors.textSecondary}
                    value={title}
                    onChangeText={setTitle}
                    autoCorrect={false}
                  />
                  {showError("title") && (
                    <Text style={s.errorText}>{showError("title")}</Text>
                  )}

                  <Text style={s.label}>SELECCIONAR ICONO</Text>
                  <TouchableOpacity
                    style={[
                      s.input,
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      },
                    ]}
                    onPress={() => setShowIconPicker(!showIconPicker)}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          justifyContent: "center",
                          alignItems: "center",
                          backgroundColor: activeColor.hex + "20",
                        }}
                      >
                        <HabitIcon
                          habit={{ icon: icon.name, iconSet: icon.set }}
                          size={16}
                          color={activeColor.hex}
                        />
                      </View>
                      <Text
                        style={{ color: colors.textPrimary, fontWeight: "700" }}
                      >
                        {icon.label || icon.name}
                      </Text>
                    </View>
                    <UiIcon
                      name={showIconPicker ? "chevronUp" : "chevronDown"}
                      size={16}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>

                  {showIconPicker && (
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: 8,
                        marginTop: 10,
                        padding: 12,
                        backgroundColor: colors.bgApp,
                        borderRadius: 12,
                      }}
                    >
                      {HABIT_ICONS.map((opt) => {
                        const isSelected =
                          opt.set === icon.set && opt.name === icon.name;
                        return (
                          <TouchableOpacity
                            key={`${opt.set}-${opt.name}`}
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 10,
                              justifyContent: "center",
                              alignItems: "center",
                              backgroundColor: isSelected
                                ? activeColor.hex
                                : colors.surface,
                              borderWidth: 1.5,
                              borderColor: isSelected
                                ? activeColor.hexDark
                                : colors.border,
                            }}
                            onPress={() => {
                              setIcon(opt);
                              setShowIconPicker(false);
                            }}
                          >
                            <HabitIcon
                              habit={{ icon: opt.name, iconSet: opt.set }}
                              size={20}
                              color={isSelected ? "#FFF" : colors.textSecondary}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  <Text style={s.label}>COLOR DEL HÁBITO</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
                  >
                    {HABIT_COLORS.map((c) => {
                      const isSelected = c.key === colorKey;
                      return (
                        <TouchableOpacity
                          key={c.key}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            backgroundColor: c.hex,
                            borderWidth: isSelected ? 3 : 0,
                            borderColor: isDark ? "#FFF" : c.hexDark,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                          onPress={() => setColorKey(c.key)}
                        >
                          {isSelected && (
                            <UiIcon name="check" size={16} color="#FFF" />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <Text style={s.label}>CATEGORÍA</Text>
                  <View
                    style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}
                  >
                    {user.customCategories.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          s.chip,
                          category === cat && s.chipActive,
                          { marginRight: 0 },
                        ]}
                        onPress={() => setCategory(cat)}
                      >
                        <Text
                          style={[
                            s.chipText,
                            category === cat && s.chipTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={[s.chip, { marginRight: 0 }]}
                      onPress={() => setShowCategoryInput(!showCategoryInput)}
                    >
                      <UiIcon
                        name="plus"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <Text style={[s.chipText, { marginLeft: 4 }]}>Nueva</Text>
                    </TouchableOpacity>
                  </View>

                  {showCategoryInput && (
                    <View style={{ marginTop: 10 }}>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <TextInput
                          style={[s.input, { flex: 1 }]}
                          placeholder="Nombre de la categoría"
                          placeholderTextColor={colors.textSecondary}
                          value={newCategoryName}
                          onChangeText={(v) => {
                            setNewCategoryName(v);
                            setCategoryError(null);
                          }}
                          maxLength={20}
                        />
                        <TouchableOpacity
                          style={[
                            s.btnPrimary,
                            { paddingHorizontal: 16, paddingVertical: 10 },
                          ]}
                          onPress={handleAddCategory}
                        >
                          <UiIcon name="check" size={20} color="#FFF" />
                        </TouchableOpacity>
                      </View>
                      {categoryError && (
                        <Text style={s.errorText}>{categoryError}</Text>
                      )}
                    </View>
                  )}

                  <Text style={s.label}>
                    ¿POR QUÉ QUIERES HACERLO? (opcional)
                  </Text>
                  <TextInput
                    style={[
                      s.input,
                      { minHeight: 60, textAlignVertical: "top" },
                    ]}
                    placeholder="Ej. porque me duele la cabeza si no tomo agua"
                    placeholderTextColor={colors.textSecondary}
                    value={motivation}
                    onChangeText={setMotivation}
                    multiline
                    maxLength={120}
                  />
                  <Text
                    style={[
                      s.subtitle,
                      { fontSize: 10, textAlign: "right", marginTop: 2 },
                    ]}
                  >
                    {motivation.length}/120
                  </Text>
                </View>
              )}

              {step === 2 && (
                <View>
                  {/* FRECUENCIA: SOLO DÍAS FIJOS Y FECHA ÚNICA */}
                  <Text style={s.label}>FRECUENCIA</Text>
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    {[
                      {
                        key: "custom",
                        label: "Días fijos",
                        icon: "calendar-outline",
                      },
                      {
                        key: "once",
                        label: "Fecha única",
                        icon: "today-outline",
                      },
                    ].map((opt) => {
                      const active = frequencyUI === opt.key;
                      return (
                        <TouchableOpacity
                          key={opt.key}
                          onPress={() => {
                            setFrequencyUI(opt.key as FrequencyUI);
                            if (opt.key === "once") setShowDatePicker(true);
                          }}
                          style={{
                            flex: 1,
                            paddingVertical: 11,
                            borderRadius: 12,
                            backgroundColor: active
                              ? activeColor.hex
                              : colors.bgApp,
                            borderWidth: 1.5,
                            borderColor: active
                              ? activeColor.hexDark
                              : colors.border,
                            alignItems: "center",
                            flexDirection: "row",
                            justifyContent: "center",
                            gap: 6,
                          }}
                        >
                          <Ionicons
                            name={opt.icon as any}
                            size={15}
                            color={active ? "#FFF" : colors.textSecondary}
                          />
                          <Text
                            style={{
                              fontSize: 12,
                              fontWeight: "800",
                              color: active ? "#FFF" : colors.textSecondary,
                            }}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {frequencyUI === "custom" && (
                    <View style={{ marginBottom: 6 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Text style={s.label}>REPETIR DÍAS</Text>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                          <TouchableOpacity
                            onPress={() => setCustomDays([1, 2, 3, 4, 5])}
                          >
                            <Text
                              style={{
                                fontSize: 10,
                                fontWeight: "800",
                                color: colors.primary,
                              }}
                            >
                              L-V
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setCustomDays([1, 2, 3, 4, 5, 6, 7])}
                          >
                            <Text
                              style={{
                                fontSize: 10,
                                fontWeight: "800",
                                color: colors.primary,
                              }}
                            >
                              Todos
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          gap: 4,
                        }}
                      >
                        {WEEK_DAYS.map((d) => {
                          const active = customDays.includes(d.key);
                          return (
                            <TouchableOpacity
                              key={d.key}
                              onPress={() => handleToggleDay(d.key)}
                              style={{
                                flex: 1,
                                aspectRatio: 1,
                                borderRadius: 999,
                                maxWidth: 38,
                                justifyContent: "center",
                                alignItems: "center",
                                backgroundColor: active
                                  ? activeColor.hex
                                  : colors.bgApp,
                                borderWidth: 1.5,
                                borderColor: active
                                  ? activeColor.hexDark
                                  : colors.border,
                              }}
                            >
                              <Text
                                style={{
                                  fontWeight: "900",
                                  fontSize: 12,
                                  color: active ? "#FFF" : colors.textSecondary,
                                }}
                              >
                                {d.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                      {showError("customDays") && (
                        <Text style={s.errorText}>
                          {showError("customDays")}
                        </Text>
                      )}
                    </View>
                  )}

                  {frequencyUI === "once" && (
                    <View style={{ marginBottom: 8 }}>
                      <Text style={s.label}>DÍA DEL CALENDARIO</Text>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(true)}
                        style={[
                          s.input,
                          {
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                          },
                        ]}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <Ionicons
                            name="calendar"
                            size={18}
                            color={activeColor.hex}
                          />
                          <Text
                            style={{
                              color: colors.textPrimary,
                              fontWeight: "700",
                              textTransform: "capitalize",
                            }}
                          >
                            {formatDisplayDate(specificDate)}
                          </Text>
                        </View>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "800",
                            color: colors.primary,
                          }}
                        >
                          Cambiar
                        </Text>
                      </TouchableOpacity>

                      {showDatePicker && (
                        <DateTimePicker
                          value={parsedSpecificDate}
                          mode="date"
                          display={Platform.OS === "ios" ? "inline" : "default"}
                          minimumDate={new Date()}
                          onChange={(event, selected) => {
                            if (Platform.OS === "android") {
                              setShowDatePicker(false);
                            }
                            if (event.type === "set" && selected) {
                              setSpecificDate(toIsoDate(selected));
                            }
                          }}
                        />
                      )}
                    </View>
                  )}

                  {/* MEDICIÓN DEL OBJETIVO */}
                  <Text style={s.label}>MEDICIÓN</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {[
                      {
                        key: "binary",
                        label: "Sí / No",
                        icon: "checkmark-circle",
                      },
                      { key: "counter", label: "Conteo", icon: "add-circle" },
                      { key: "timer", label: "Tiempo", icon: "timer" },
                    ].map((item) => {
                      const active = type === item.key;
                      return (
                        <TouchableOpacity
                          key={item.key}
                          style={{
                            flex: 1,
                            paddingVertical: 10,
                            borderRadius: 12,
                            backgroundColor: active
                              ? activeColor.hex
                              : colors.bgApp,
                            borderWidth: 1.5,
                            borderColor: active
                              ? activeColor.hexDark
                              : colors.border,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 5,
                          }}
                          onPress={() => setType(item.key as any)}
                        >
                          <Ionicons
                            name={item.icon as any}
                            size={14}
                            color={active ? "#FFF" : colors.textSecondary}
                          />
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: "800",
                              color: active ? "#FFF" : colors.textSecondary,
                            }}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {type === "counter" && (
                    <View
                      style={{ flexDirection: "row", gap: 8, marginTop: 4 }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={s.label}>META</Text>
                        <TextInput
                          style={[s.input, showError("goal") && s.inputError]}
                          keyboardType="numeric"
                          value={goal}
                          onChangeText={setGoal}
                        />
                        {showError("goal") && (
                          <Text style={s.errorText}>{showError("goal")}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.label}>UNIDAD</Text>
                        <TextInput
                          style={[s.input, showError("unit") && s.inputError]}
                          value={unit}
                          onChangeText={setUnit}
                        />
                        {showError("unit") && (
                          <Text style={s.errorText}>{showError("unit")}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.label}>PASO</Text>
                        <TextInput
                          style={[s.input, showError("step") && s.inputError]}
                          keyboardType="numeric"
                          value={counterStep}
                          onChangeText={setCounterStep}
                        />
                        {showError("step") && (
                          <Text style={s.errorText}>{showError("step")}</Text>
                        )}
                      </View>
                    </View>
                  )}

                  {type === "timer" && (
                    <View style={{ marginTop: 4 }}>
                      <Text style={s.label}>DURACIÓN (MINUTOS)</Text>
                      <TextInput
                        style={[s.input, showError("minutes") && s.inputError]}
                        keyboardType="numeric"
                        value={minutes}
                        onChangeText={setMinutes}
                      />
                      {showError("minutes") && (
                        <Text style={s.errorText}>{showError("minutes")}</Text>
                      )}
                    </View>
                  )}

                  {/* DIFICULTAD COMPACTA */}
                  <Text style={s.label}>DIFICULTAD</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {[
                      { key: "easy", label: "Fácil", xp: "+10 XP" },
                      { key: "medium", label: "Medio", xp: "+20 XP" },
                      { key: "hard", label: "Difícil", xp: "+35 XP" },
                    ].map((diff) => {
                      const active = difficulty === diff.key;
                      return (
                        <TouchableOpacity
                          key={diff.key}
                          onPress={() => setDifficulty(diff.key as any)}
                          style={{
                            flex: 1,
                            paddingVertical: 8,
                            borderRadius: 12,
                            alignItems: "center",
                            backgroundColor: active
                              ? colors.accent
                              : colors.bgApp,
                            borderWidth: 1.5,
                            borderColor: active
                              ? colors.accentDark
                              : colors.border,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 12,
                              fontWeight: "800",
                              color: active ? "#FFF" : colors.textPrimary,
                            }}
                          >
                            {diff.label}
                          </Text>
                          <Text
                            style={{
                              fontSize: 10,
                              fontWeight: "700",
                              color: active
                                ? "rgba(255,255,255,0.85)"
                                : colors.textSecondary,
                            }}
                          >
                            {diff.xp}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* RECORDATORIO */}
                  <View
                    style={{
                      marginTop: 14,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: colors.bgApp,
                      borderWidth: 1.5,
                      borderColor: colors.border,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <UiIcon
                        name="reminders"
                        size={18}
                        color={
                          notifyAtTime ? colors.primary : colors.textSecondary
                        }
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={[s.title, { fontSize: 13 }]}>
                          {frequencyUI === "once"
                            ? "Recordatorio ese día"
                            : "Recordatorio en días activos"}
                        </Text>
                        <Text style={[s.subtitle, { fontSize: 10 }]}>
                          {notifyAtTime && scheduledTime
                            ? `Aviso a las ${scheduledTime} hrs`
                            : "Sin notificación"}
                        </Text>
                      </View>
                      <Switch
                        value={notifyAtTime}
                        onValueChange={(val) => {
                          setNotifyAtTime(val);
                          if (val && !scheduledTime) setScheduledTime("09:00");
                          if (!val) setScheduledTime("");
                        }}
                        trackColor={{
                          false: colors.border,
                          true: colors.primary,
                        }}
                        thumbColor="#FFF"
                      />
                    </View>

                    {notifyAtTime && (
                      <View style={{ marginTop: 10 }}>
                        <TimePickerField
                          value={scheduledTime || "09:00"}
                          onChange={(v) => {
                            setScheduledTime(v ?? "");
                            if (!v) setNotifyAtTime(false);
                          }}
                        />
                        {showError("scheduledTime") && (
                          <Text style={s.errorText}>
                            {showError("scheduledTime")}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                </View>
              )}
            </ScrollView>

            <View
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              }}
            >
              {step === 1 ? (
                <TouchableOpacity
                  onPress={() => canGoToStep2 && setStep(2)}
                  disabled={!canGoToStep2}
                  style={[s.btnPrimary, { opacity: canGoToStep2 ? 1 : 0.4 }]}
                >
                  <Text style={s.btnPrimaryText}>
                    Siguiente: Meta y frecuencia
                  </Text>
                  <UiIcon name="arrowRight" size={16} color="#FFF" />
                </TouchableOpacity>
              ) : (
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => setStep(1)}
                    style={[s.btnSecondary, { flex: 1, paddingVertical: 12 }]}
                  >
                    <Text style={s.btnSecondaryText}>Atrás</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    style={[s.btnPrimary, { flex: 2 }]}
                  >
                    <UiIcon name="check" size={18} color="#FFF" />
                    <Text style={s.btnPrimaryText}>
                      {isEditing ? "Guardar cambios" : "Crear hábito"}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
