import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getHabitColorHex,
  getHabitColorLight,
} from "../constants/habitCustomization";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Habit, HabitMode, PlanStep } from "../types";
import { todayKey } from "../services/dateUtils";
import { CollapsibleSection } from "../components/CollapsibleSection";
import { HabitIcon } from "../components/HabitIcon";
import { JournalSection } from "../components/JournalSection";
import { ResistSection } from "../components/ResistSection";
import { UiIcon } from "../components/UiIcon";
import { ValuesSection } from "../components/ValuesSection";
import { AddPlanStepModal } from "../components/modals/AddPlanStepModal";
import { EditJournalModal } from "../components/modals/EditJournalModal";
import { EditMilestoneModal } from "../components/modals/EditMilestoneModal";
import { EditMinVersionModal } from "../components/modals/EditMinVersionModal";
import { EditPlanStepModal } from "../components/modals/EditPlanStepModal";
import { EditValuesModal } from "../components/modals/EditValuesModal";

interface HabitDetailScreenProps {
  habit: Habit;
  onClose: () => void;
  onToggle: () => void;
  onCompleteMini: () => void;
  onEdit: () => void;
  onUpdate: (updated: Habit) => void;
}

const formatShortDate = (s: string) => {
  const d = new Date(s + "T00:00:00");
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  return `${d.getDate()} ${months[d.getMonth()]}`;
};

const daysBetween = (a: string, b: string) =>
  Math.floor(
    (new Date(b + "T00:00:00").getTime() -
      new Date(a + "T00:00:00").getTime()) /
      (1000 * 60 * 60 * 24),
  );

export const HabitDetailScreen = ({
  habit,
  onClose,
  onToggle,
  onCompleteMini,
  onEdit,
  onUpdate,
}: HabitDetailScreenProps) => {
  const s = useStyles();
  const { colors, isDark } = useTheme();

  const habitColor = getHabitColorHex(habit.color, isDark);
  const habitColorLight = getHabitColorLight(habit.color, isDark);

  const today = todayKey();
  const planDone = habit.planSteps?.filter((st) => st.completed).length ?? 0;
  const planTotal = habit.planSteps?.length ?? 0;

  // Stats reales
  const completionHistory = habit.completionHistory ?? [];
  const totalDays = completionHistory.length;

  const activeDays = (() => {
    if (completionHistory.length === 0) return 1;
    const sorted = [...completionHistory].sort();
    const first = sorted[0];
    const diff = Math.floor(
      (new Date(today + "T00:00:00").getTime() -
        new Date(first + "T00:00:00").getTime()) /
        (1000 * 60 * 60 * 24),
    );
    return Math.max(1, diff + 1);
  })();

  const successRate =
    activeDays > 0
      ? Math.min(100, Math.round((totalDays / activeDays) * 100))
      : 0;

  const [toolsSheetVisible, setToolsSheetVisible] = useState(false);
  const [showEditMilestone, setShowEditMilestone] = useState(false);
  const [showAddPlanStep, setShowAddPlanStep] = useState(false);
  const [editingStep, setEditingStep] = useState<PlanStep | null>(null);
  const [showEditMinVersion, setShowEditMinVersion] = useState(false);
  const [showEditJournal, setShowEditJournal] = useState(false);
  const [showEditValues, setShowEditValues] = useState(false);
  const [journalForceOpen, setJournalForceOpen] = useState(false);

  const updateHabit = (patch: Partial<Habit>) => {
    onUpdate({ ...habit, ...patch });
  };

  const activateMode = (mode: HabitMode) => {
    setToolsSheetVisible(false);
    setTimeout(() => {
      if (mode === "milestone") setShowEditMilestone(true);
      else if (mode === "plan") setShowAddPlanStep(true);
      else if (mode === "minVersion") setShowEditMinVersion(true);
      else if (mode === "journal") setShowEditJournal(true);
      else if (mode === "values") setShowEditValues(true);
      else if (mode === "resist") {
        updateHabit({
          modes: [...habit.modes, "resist"],
          resist: { endHour: 24 },
        });
      }
    }, 200);
  };

  const deactivateMode = (mode: HabitMode) => {
    Alert.alert(
      "Desactivar herramienta",
      "Se perderán los datos asociados. ¿Continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Desactivar",
          style: "destructive",
          onPress: () => {
            const patch: Partial<Habit> = {
              modes: habit.modes.filter((m) => m !== mode),
            };
            if (mode === "milestone") patch.milestone = undefined;
            if (mode === "plan") patch.planSteps = undefined;
            if (mode === "minVersion") patch.minVersion = undefined;
            if (mode === "journal") {
              patch.journalEntries = undefined;
              patch.journalHint = undefined;
            }
            if (mode === "values") patch.values = undefined;
            if (mode === "resist") patch.resist = undefined;
            updateHabit(patch);
          },
        },
      ],
    );
  };

  const handleSaveMilestone = (text: string, targetDate?: string) => {
    const modes = habit.modes.includes("milestone")
      ? habit.modes
      : [...habit.modes, "milestone" as HabitMode];
    updateHabit({
      modes,
      milestone: {
        text,
        targetDate,
        completed: habit.milestone?.completed ?? false,
      },
    });
    setShowEditMilestone(false);
  };

  const toggleMilestoneComplete = () => {
    if (!habit.milestone) return;
    const nextCompleted = !habit.milestone.completed;
    updateHabit({
      milestone: {
        ...habit.milestone,
        completed: nextCompleted,
        completedAt: nextCompleted ? today : undefined,
      },
    });
  };

  const handleAddPlanStep = (
    title: string,
    dueDate?: string,
    note?: string,
  ) => {
    const modes = habit.modes.includes("plan")
      ? habit.modes
      : [...habit.modes, "plan" as HabitMode];
    updateHabit({
      modes,
      planSteps: [
        ...(habit.planSteps ?? []),
        { id: Date.now().toString(), title, completed: false, dueDate, note },
      ],
    });
    setShowAddPlanStep(false);
  };

  const handleEditPlanStep = (step: PlanStep) => {
    updateHabit({
      planSteps: (habit.planSteps ?? []).map((st) =>
        st.id === step.id ? step : st,
      ),
    });
    setEditingStep(null);
  };

  const handleDeletePlanStep = (id: string) => {
    Alert.alert("Eliminar paso", "¿Eliminar este paso?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          updateHabit({
            planSteps: (habit.planSteps ?? []).filter((st) => st.id !== id),
          });
        },
      },
    ]);
  };

  const handleToggleStep = (id: string) => {
    updateHabit({
      planSteps: (habit.planSteps ?? []).map((st) =>
        st.id === id
          ? {
              ...st,
              completed: !st.completed,
              completedAt: !st.completed ? today : undefined,
            }
          : st,
      ),
    });
  };

  const handleMoveStep = (id: string, direction: "up" | "down") => {
    const steps = [...(habit.planSteps ?? [])];
    const idx = steps.findIndex((st) => st.id === id);
    if (idx === -1) return;
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= steps.length) return;
    [steps[idx], steps[target]] = [steps[target], steps[idx]];
    updateHabit({ planSteps: steps });
  };

  const handleSaveMinVersion = (minutes: number) => {
    const modes = habit.modes.includes("minVersion")
      ? habit.modes
      : [...habit.modes, "minVersion" as HabitMode];
    updateHabit({ modes, minVersion: minutes });
    setShowEditMinVersion(false);
  };

  const handleSaveJournal = (hint: string) => {
    const modes = habit.modes.includes("journal")
      ? habit.modes
      : [...habit.modes, "journal" as HabitMode];
    updateHabit({
      modes,
      journalEntries: habit.journalEntries ?? [],
      journalHint: hint,
    });
    setShowEditJournal(false);
  };

  const handleSaveValues = (unit: string) => {
    const modes = habit.modes.includes("values")
      ? habit.modes
      : [...habit.modes, "values" as HabitMode];
    updateHabit({
      modes,
      values: { unit, lastValue: habit.values?.lastValue },
    });
    setShowEditValues(false);
  };

  const openStepMenu = (step: PlanStep) => {
    Alert.alert(step.title, "Opciones del paso", [
      { text: "Editar", onPress: () => setEditingStep(step) },
      { text: "Mover arriba", onPress: () => handleMoveStep(step.id, "up") },
      { text: "Mover abajo", onPress: () => handleMoveStep(step.id, "down") },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => handleDeletePlanStep(step.id),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const milestoneStatus = (() => {
    if (!habit.milestone || habit.milestone.completed) return "normal";
    if (!habit.milestone.targetDate) return "normal";
    const days = daysBetween(today, habit.milestone.targetDate);
    if (days < 0) return "danger";
    if (days <= 7) return "warning";
    return "normal";
  })();

  const milestoneDays =
    habit.milestone && !habit.milestone.completed && habit.milestone.targetDate
      ? daysBetween(today, habit.milestone.targetDate)
      : null;

  const allModes: {
    key: HabitMode;
    iconName:
      | "milestone"
      | "plan"
      | "journal"
      | "minVersion"
      | "values"
      | "resist";
    title: string;
    desc: string;
    color: string;
  }[] = [
    {
      key: "milestone",
      iconName: "milestone",
      title: "Meta final",
      desc: "Tu gran objetivo a largo plazo",
      color: colors.accent,
    },
    {
      key: "plan",
      iconName: "plan",
      title: "Lista de pasos",
      desc: "Divide el hábito en tareas",
      color: colors.primary,
    },
    {
      key: "journal",
      iconName: "journal",
      title: "Bitácora",
      desc: "Anota avances y cómo te sientes",
      color: colors.primary,
    },
    {
      key: "minVersion",
      iconName: "minVersion",
      title: "Modo rápido",
      desc: "Versión exprés para días ocupados",
      color: colors.success,
    },
    {
      key: "values",
      iconName: "values",
      title: "Métricas",
      desc: "Registra peso, tiempo o repeticiones",
      color: "#F59E0B",
    },
    {
      key: "resist",
      iconName: "resist",
      title: "Modo abstinencia",
      desc: "Resiste tentaciones hasta medianoche",
      color: colors.danger,
    },
  ];

  const inactiveModes = allModes.filter((m) => !habit.modes.includes(m.key));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgApp }}>
      {/* HEADER */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: colors.surface,
          borderBottomWidth: 2,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 12,
            marginBottom: 10,
          }}
        >
          <TouchableOpacity
            onPress={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: colors.bgApp,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <UiIcon name="arrowLeft" size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: habitColorLight,
              flexShrink: 0,
            }}
          >
            <HabitIcon habit={habit} size={22} color={habitColor} />
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "900",
                color: colors.textPrimary,
              }}
              numberOfLines={1}
            >
              {habit.title}
            </Text>
            {habit.motivation && (
              <Text
                style={{
                  fontSize: 12,
                  fontStyle: "italic",
                  color: colors.textSecondary,
                  marginTop: 3,
                }}
                numberOfLines={2}
              >
                "{habit.motivation}"
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={onEdit}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: colors.bgApp,
              borderWidth: 2,
              borderColor: colors.border,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <UiIcon name="pencil" size={16} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", gap: 6 }}>
          {[
            { label: "DÍAS", value: String(totalDays) },
            { label: "PLAN", value: `${planDone}/${planTotal}` },
            { label: "ÉXITO", value: `${successRate}%` },
            { label: "XP", value: String(habit.xpReward) },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                padding: 8,
                backgroundColor: colors.bgApp,
                borderRadius: 10,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "900",
                  color: colors.primary,
                  lineHeight: 18,
                }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontSize: 8,
                  fontWeight: "700",
                  color: colors.textSecondary,
                  marginTop: 2,
                  letterSpacing: 0.3,
                }}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HOY */}
        <View style={s.card}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginBottom: 12,
            }}
          >
            <UiIcon name="check" size={14} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 10,
                fontWeight: "900",
                color: colors.textSecondary,
                letterSpacing: 0.5,
              }}
            >
              HOY
            </Text>
          </View>

          {habit.completed ? (
            <View
              style={[
                s.btnPrimary,
                {
                  backgroundColor: colors.success,
                  borderBottomColor: colors.successDark,
                },
              ]}
            >
              <UiIcon name="check" size={20} color="#FFF" />
              <Text style={s.btnPrimaryText}>Completado</Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={onToggle}
              style={[
                s.btnPrimary,
                { backgroundColor: habitColor, borderBottomColor: habitColor },
              ]}
            >
              <UiIcon name="check" size={20} color="#FFF" />
              <Text style={s.btnPrimaryText}>
                Completar · +{habit.xpReward} XP
              </Text>
            </TouchableOpacity>
          )}

          {!habit.completed && habit.minVersion !== undefined && (
            <TouchableOpacity
              onPress={onCompleteMini}
              style={{
                marginTop: 8,
                padding: 12,
                borderRadius: 12,
                backgroundColor: habitColorLight,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <UiIcon name="minVersion" size={14} color={habitColor} />
              <Text
                style={{ fontSize: 12, fontWeight: "900", color: habitColor }}
              >
                Versión corta {habit.minVersion} min · +
                {Math.floor(habit.xpReward / 2)} XP
              </Text>
            </TouchableOpacity>
          )}

          {habit.modes.includes("journal") && (
            <TouchableOpacity
              onPress={() => setJournalForceOpen(true)}
              activeOpacity={0.9}
              style={{
                marginTop: 10,
                padding: 12,
                borderRadius: 12,
                backgroundColor: colors.bgApp,
                borderWidth: 1.5,
                borderColor: colors.border,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <UiIcon name="journal" size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: colors.textPrimary,
                  }}
                >
                  Diario de hoy
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: colors.textSecondary,
                    marginTop: 1,
                  }}
                  numberOfLines={1}
                >
                  {habit.journalHint || "¿Qué has aprendido hoy?"}
                </Text>
              </View>
              <UiIcon
                name="arrowRight"
                size={16}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* MILESTONE */}
        {habit.modes.includes("milestone") && habit.milestone && (
          <CollapsibleSection
            icon="milestone"
            iconColor={habitColor}
            title="Meta grande"
            summary={
              habit.milestone.completed
                ? `Lograda: ${habit.milestone.text}`
                : habit.milestone.text
            }
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                marginTop: 8,
                marginBottom: 10,
              }}
            >
              <TouchableOpacity
                onPress={toggleMilestoneComplete}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  borderWidth: 2,
                  borderColor: habit.milestone.completed
                    ? colors.success
                    : colors.borderDark,
                  backgroundColor: habit.milestone.completed
                    ? colors.success
                    : colors.bgApp,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {habit.milestone.completed && (
                  <UiIcon name="check" size={14} color="#FFF" />
                )}
              </TouchableOpacity>
              <Text
                style={{
                  flex: 1,
                  fontSize: 14,
                  fontWeight: "800",
                  color: colors.textPrimary,
                  textDecorationLine: habit.milestone.completed
                    ? "line-through"
                    : "none",
                }}
              >
                {habit.milestone.text}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <UiIcon
                  name="calendar"
                  size={12}
                  color={
                    milestoneStatus === "danger"
                      ? colors.danger
                      : milestoneStatus === "warning"
                        ? "#D97706"
                        : colors.textSecondary
                  }
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color:
                      milestoneStatus === "danger"
                        ? colors.danger
                        : milestoneStatus === "warning"
                          ? "#D97706"
                          : colors.textSecondary,
                  }}
                >
                  {habit.milestone.targetDate
                    ? `${formatShortDate(habit.milestone.targetDate)}${milestoneDays !== null ? ` · ${milestoneDays}d` : ""}`
                    : "Sin fecha objetivo"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowEditMilestone(true)}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: habitColor,
                    textDecorationLine: "underline",
                  }}
                >
                  Editar
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => deactivateMode("milestone")}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* PLAN */}
        {habit.modes.includes("plan") && habit.planSteps && (
          <CollapsibleSection
            icon="plan"
            iconColor={colors.primary}
            title="Pasos"
            summary={`${planDone}/${planTotal} completados`}
          >
            {habit.planSteps.length === 0 ? (
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textSecondary,
                  textAlign: "center",
                  paddingVertical: 16,
                }}
              >
                Aún no tienes pasos. Añade el primero.
              </Text>
            ) : (
              <View style={{ gap: 6, marginBottom: 10, marginTop: 8 }}>
                {habit.planSteps.map((step) => {
                  const stepStatus = step.completed
                    ? "done"
                    : step.dueDate
                      ? daysBetween(today, step.dueDate) < 0
                        ? "overdue"
                        : daysBetween(today, step.dueDate) <= 5
                          ? "due-soon"
                          : "normal"
                      : "normal";
                  return (
                    <View
                      key={step.id}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        backgroundColor: colors.bgApp,
                        borderLeftWidth: 3,
                        borderLeftColor:
                          stepStatus === "overdue"
                            ? colors.danger
                            : stepStatus === "due-soon"
                              ? "#F59E0B"
                              : "transparent",
                        opacity: step.completed ? 0.6 : 1,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "flex-start",
                          gap: 10,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => handleToggleStep(step.id)}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 8,
                            borderWidth: 2,
                            borderColor: step.completed
                              ? colors.primary
                              : colors.borderDark,
                            backgroundColor: step.completed
                              ? colors.primary
                              : colors.surface,
                            justifyContent: "center",
                            alignItems: "center",
                            marginTop: 1,
                          }}
                        >
                          {step.completed && (
                            <UiIcon name="check" size={14} color="#FFF" />
                          )}
                        </TouchableOpacity>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 13,
                              fontWeight: "700",
                              color: colors.textPrimary,
                              textDecorationLine: step.completed
                                ? "line-through"
                                : "none",
                            }}
                          >
                            {step.title}
                          </Text>
                          {(step.dueDate || step.note) && (
                            <View
                              style={{
                                flexDirection: "row",
                                gap: 8,
                                marginTop: 3,
                                flexWrap: "wrap",
                                alignItems: "center",
                              }}
                            >
                              {step.dueDate && (
                                <View
                                  style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 3,
                                  }}
                                >
                                  <UiIcon
                                    name="calendar"
                                    size={10}
                                    color={
                                      stepStatus === "overdue"
                                        ? colors.danger
                                        : stepStatus === "due-soon"
                                          ? "#D97706"
                                          : colors.textSecondary
                                    }
                                  />
                                  <Text
                                    style={{
                                      fontSize: 10,
                                      fontWeight: "700",
                                      color:
                                        stepStatus === "overdue"
                                          ? colors.danger
                                          : stepStatus === "due-soon"
                                            ? "#D97706"
                                            : colors.textSecondary,
                                    }}
                                  >
                                    {formatShortDate(step.dueDate)}
                                  </Text>
                                </View>
                              )}
                              {step.note && (
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontStyle: "italic",
                                    color: colors.textSecondary,
                                  }}
                                >
                                  "{step.note}"
                                </Text>
                              )}
                            </View>
                          )}
                        </View>
                        <TouchableOpacity onPress={() => openStepMenu(step)}>
                          <UiIcon
                            name="menu"
                            size={16}
                            color={colors.textSecondary}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            <TouchableOpacity
              onPress={() => setShowAddPlanStep(true)}
              style={{
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: colors.bgApp,
                borderWidth: 1.5,
                borderStyle: "dashed",
                borderColor: colors.border,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <UiIcon name="plus" size={14} color={colors.textSecondary} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: colors.textSecondary,
                }}
              >
                Añadir paso
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => deactivateMode("plan")}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* MIN VERSION */}
        {habit.modes.includes("minVersion") && (
          <CollapsibleSection
            icon="minVersion"
            iconColor={colors.success}
            title="Versión corta"
            summary={`${habit.minVersion} min · +${Math.floor(habit.xpReward / 2)} XP`}
          >
            <Text
              style={{
                fontSize: 12,
                color: colors.textSecondary,
                lineHeight: 17,
                marginTop: 8,
                marginBottom: 10,
              }}
            >
              Un plan B para días con poco tiempo. Da la mitad de XP pero
              mantiene la racha.
            </Text>
            <TouchableOpacity
              onPress={() => setShowEditMinVersion(true)}
              style={{
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: colors.primaryLight,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "800",
                  color: colors.primary,
                }}
              >
                Cambiar minutos
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => deactivateMode("minVersion")}
              style={{ marginTop: 10 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* JOURNAL */}
        {habit.modes.includes("journal") && (
          <CollapsibleSection
            icon="journal"
            iconColor={colors.primary}
            title="Diario"
            summary={`${(habit.journalEntries ?? []).length} entradas`}
            open={journalForceOpen}
            onOpenChange={setJournalForceOpen}
          >
            <JournalSection habit={habit} onUpdate={onUpdate} />
            <TouchableOpacity
              onPress={() => deactivateMode("journal")}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* VALUES */}
        {habit.modes.includes("values") && (
          <CollapsibleSection
            icon="values"
            iconColor="#F59E0B"
            title="Registro numérico"
            summary={`Unidad: ${habit.values?.unit ?? "kg"}`}
          >
            <ValuesSection habit={habit} onUpdate={onUpdate} />
            <TouchableOpacity
              onPress={() => deactivateMode("values")}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* RESIST */}
        {habit.modes.includes("resist") && (
          <CollapsibleSection
            icon="resist"
            iconColor={colors.danger}
            title="Evitar algo"
            summary="Cuenta atrás hasta medianoche"
          >
            <ResistSection habit={habit} />
            <TouchableOpacity
              onPress={() => deactivateMode("resist")}
              style={{ marginTop: 12 }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.danger,
                  textAlign: "center",
                }}
              >
                Desactivar herramienta
              </Text>
            </TouchableOpacity>
          </CollapsibleSection>
        )}

        {/* BOTÓN ÚNICO PARA HERRAMIENTAS EXTRA (SIN SATURAR) */}
        {inactiveModes.length > 0 && (
          <TouchableOpacity
            onPress={() => setToolsSheetVisible(true)}
            activeOpacity={0.8}
            style={{
              marginTop: 6,
              paddingVertical: 14,
              paddingHorizontal: 16,
              borderRadius: 16,
              backgroundColor: colors.surface,
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: colors.borderDark,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <UiIcon name="tools" size={16} color={colors.primary} />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "800",
                color: colors.primary,
              }}
            >
              Añadir herramienta ({inactiveModes.length} disponibles)
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* BOTTOM SHEET DE HERRAMIENTAS DISPONIBLES */}
      <Modal
        visible={toolsSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setToolsSheetVisible(false)}
      >
        <View style={s.overlay}>
          <View style={s.modalCard}>
            <View style={s.modalHeader}>
              <View>
                <Text style={s.modalTitle}>Herramientas extra</Text>
                <Text style={[s.subtitle, { fontSize: 11 }]}>
                  Personaliza cómo sigues este hábito
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setToolsSheetVisible(false)}
                style={s.modalCloseBtn}
              >
                <UiIcon name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {inactiveModes.map((m) => (
                <TouchableOpacity
                  key={m.key}
                  onPress={() => activateMode(m.key)}
                  style={{
                    width: "48%",
                    padding: 12,
                    borderRadius: 14,
                    backgroundColor: colors.bgApp,
                    borderWidth: 1.5,
                    borderColor: colors.border,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: m.color + "20",
                    }}
                  >
                    <UiIcon name={m.iconName} size={18} color={m.color} />
                  </View>
                  <View>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "800",
                        color: colors.textPrimary,
                      }}
                    >
                      {m.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "600",
                        color: colors.textSecondary,
                        marginTop: 2,
                      }}
                      numberOfLines={2}
                    >
                      {m.desc}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      <EditMilestoneModal
        visible={showEditMilestone}
        initialText={habit.milestone?.text ?? ""}
        initialDate={habit.milestone?.targetDate}
        onClose={() => setShowEditMilestone(false)}
        onSave={handleSaveMilestone}
      />
      <AddPlanStepModal
        visible={showAddPlanStep}
        onClose={() => setShowAddPlanStep(false)}
        onAdd={handleAddPlanStep}
      />
      <EditPlanStepModal
        visible={!!editingStep}
        step={editingStep}
        onClose={() => setEditingStep(null)}
        onSave={handleEditPlanStep}
      />
      <EditMinVersionModal
        visible={showEditMinVersion}
        initialMinutes={habit.minVersion ?? 5}
        onClose={() => setShowEditMinVersion(false)}
        onSave={handleSaveMinVersion}
      />
      <EditJournalModal
        visible={showEditJournal}
        initialHint={habit.journalHint ?? "¿Qué has aprendido hoy?"}
        onClose={() => setShowEditJournal(false)}
        onSave={handleSaveJournal}
      />
      <EditValuesModal
        visible={showEditValues}
        initialUnit={habit.values?.unit ?? "kg"}
        onClose={() => setShowEditValues(false)}
        onSave={handleSaveValues}
      />
    </SafeAreaView>
  );
};
