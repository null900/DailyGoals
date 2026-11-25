import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import {
    getHabitColorHex,
    getHabitColorLight,
} from "../constants/habitCustomization";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Habit } from "../types";
import { HabitIcon } from "../components/HabitIcon";
import { UiIcon } from "../components/UiIcon";

interface AgendaViewProps {
  habits: Habit[];
  onToggle: (id: string) => void;
  onOpenDetail: (id: string) => void;
  onUpdateHabit: (habit: Habit) => void;
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 07:00 a 22:00

export const AgendaView = ({
  habits,
  onToggle,
  onOpenDetail,
  onUpdateHabit,
}: AgendaViewProps) => {
  const s = useStyles();
  const { colors, isDark } = useTheme();
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const currentHour = new Date().getHours();

  const scheduledHabits = habits.filter((h) => Boolean(h.scheduledTime));
  const unscheduledHabits = habits.filter((h) => !h.scheduledTime);

  const getHabitsForHour = (hour: number) => {
    return scheduledHabits.filter((h) => {
      const hHour = parseInt((h.scheduledTime ?? "0:00").split(":")[0], 10);
      return hHour === hour;
    });
  };

  const formatHour = (h: number) => `${String(h).padStart(2, "0")}:00`;

  const handleAssignHour = (habit: Habit, hour: number) => {
    const timeStr = `${String(hour).padStart(2, "0")}:00`;
    onUpdateHabit({
      ...habit,
      scheduledTime: timeStr,
    });
    setSelectedHour(null);
  };

  const handleClearHour = (habit: Habit) => {
    onUpdateHabit({
      ...habit,
      scheduledTime: undefined,
      notifyAtTime: false,
    });
  };

  const handleAutoAssign = () => {
    if (unscheduledHabits.length === 0) return;
    const occupiedHours = new Set(
      scheduledHabits.map((h) =>
        parseInt((h.scheduledTime ?? "0:00").split(":")[0], 10),
      ),
    );
    const startHour = Math.max(8, currentHour + 1);
    const freeHours = HOURS.filter(
      (h) => h >= startHour && !occupiedHours.has(h),
    );
    const fallbackHours = HOURS.filter((h) => !occupiedHours.has(h));
    const pool =
      freeHours.length >= unscheduledHabits.length ? freeHours : fallbackHours;

    unscheduledHabits.forEach((habit, idx) => {
      const targetHour = pool[idx];
      if (targetHour !== undefined) {
        onUpdateHabit({
          ...habit,
          scheduledTime: `${String(targetHour).padStart(2, "0")}:00`,
        });
      }
    });
  };

  return (
    <View style={{ gap: 14 }}>
      {/* BLOQUE SUPERIOR: PENDIENTES POR AGENDAR */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: colors.border,
          padding: 14,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: unscheduledHabits.length > 0 ? 10 : 0,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <UiIcon name="plan" size={15} color={colors.primary} />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "900",
                color: colors.textPrimary,
              }}
            >
              Sin hora asignada ({unscheduledHabits.length})
            </Text>
          </View>

          {unscheduledHabits.length > 0 && (
            <TouchableOpacity
              onPress={handleAutoAssign}
              activeOpacity={0.8}
              style={{
                backgroundColor: colors.primaryLight,
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: colors.primary,
                }}
              >
                Auto-asignar
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {unscheduledHabits.length === 0 ? (
          <Text
            style={{
              fontSize: 12,
              color: colors.textSecondary,
              marginTop: 4,
            }}
          >
            Todos tus objetivos de hoy tienen un bloque horario.
          </Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {unscheduledHabits.map((h) => {
              const hex = getHabitColorHex(h.color, isDark);
              const light = getHabitColorLight(h.color, isDark);
              return (
                <TouchableOpacity
                  key={h.id}
                  onPress={() => onOpenDetail(h.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    backgroundColor: light,
                    borderWidth: 1,
                    borderColor: hex + "40",
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 12,
                  }}
                >
                  <HabitIcon habit={h} size={13} color={hex} />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: colors.textPrimary,
                    }}
                  >
                    {h.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* BLOQUE INFERIOR: LÍNEA DE TIEMPO POR HORA */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: colors.border,
          padding: 14,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "900",
              color: colors.textPrimary,
            }}
          >
            Agenda del Día
          </Text>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "600",
              color: colors.textSecondary,
            }}
          >
            Toca una hora libre para asignar
          </Text>
        </View>

        <View style={{ gap: 6 }}>
          {HOURS.map((hour) => {
            const items = getHabitsForHour(hour);
            const isNow = hour === currentHour;

            return (
              <View
                key={hour}
                style={{
                  flexDirection: "row",
                  alignItems: "stretch",
                  gap: 10,
                  minHeight: 44,
                }}
              >
                {/* COLUMNA HORA */}
                <View
                  style={{
                    width: 48,
                    justifyContent: "center",
                    alignItems: "flex-end",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {isNow && (
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: colors.danger,
                        }}
                      />
                    )}
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: isNow ? "900" : "700",
                        color: isNow ? colors.danger : colors.textSecondary,
                      }}
                    >
                      {formatHour(hour)}
                    </Text>
                  </View>
                </View>

                {/* CONTENIDO DEL BLOQUE */}
                <View style={{ flex: 1 }}>
                  {items.length > 0 ? (
                    <View style={{ gap: 6 }}>
                      {items.map((item) => {
                        const hex = getHabitColorHex(item.color, isDark);
                        const light = getHabitColorLight(item.color, isDark);
                        return (
                          <TouchableOpacity
                            key={item.id}
                            onPress={() => onOpenDetail(item.id)}
                            activeOpacity={0.85}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-between",
                              backgroundColor: item.completed
                                ? colors.bgApp
                                : light,
                              borderRadius: 12,
                              borderWidth: 1.5,
                              borderColor: item.completed
                                ? colors.border
                                : hex + "50",
                              paddingHorizontal: 10,
                              paddingVertical: 8,
                            }}
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 8,
                                flex: 1,
                              }}
                            >
                              <HabitIcon habit={item} size={16} color={hex} />
                              <View style={{ flex: 1 }}>
                                <Text
                                  numberOfLines={1}
                                  style={{
                                    fontSize: 13,
                                    fontWeight: "800",
                                    color: item.completed
                                      ? colors.textSecondary
                                      : colors.textPrimary,
                                    textDecorationLine: item.completed
                                      ? "line-through"
                                      : "none",
                                  }}
                                >
                                  {item.title}
                                </Text>
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontWeight: "700",
                                    color: hex,
                                  }}
                                >
                                  {item.scheduledTime} · {item.category}
                                </Text>
                              </View>
                            </View>

                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 8,
                              }}
                            >
                              <TouchableOpacity
                                onPress={() => handleClearHour(item)}
                                hitSlop={{
                                  top: 8,
                                  bottom: 8,
                                  left: 8,
                                  right: 8,
                                }}
                              >
                                <UiIcon
                                  name="close"
                                  size={14}
                                  color={colors.textSecondary}
                                />
                              </TouchableOpacity>

                              <TouchableOpacity
                                onPress={() => onToggle(item.id)}
                                style={{
                                  width: 26,
                                  height: 26,
                                  borderRadius: 8,
                                  justifyContent: "center",
                                  alignItems: "center",
                                  backgroundColor: item.completed
                                    ? colors.success
                                    : colors.surface,
                                  borderWidth: item.completed ? 0 : 1.5,
                                  borderColor: colors.borderDark,
                                }}
                              >
                                {item.completed && (
                                  <UiIcon name="check" size={14} color="#FFF" />
                                )}
                              </TouchableOpacity>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setSelectedHour(hour)}
                      activeOpacity={0.6}
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderStyle: "dashed",
                        borderColor: isNow
                          ? colors.danger + "60"
                          : colors.border,
                        backgroundColor: isNow
                          ? colors.dangerLight + "30"
                          : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "600",
                          color: colors.textSecondary,
                        }}
                      >
                        Disponible — toca para asignar
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* MODAL RÁPIDO PARA ASIGNAR UN HÁBITO A LA HORA TOCADA */}
      <Modal
        visible={selectedHour !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedHour(null)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setSelectedHour(null)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 24,
              padding: 20,
              borderWidth: 1.5,
              borderColor: colors.border,
            }}
          >
            <Text style={[s.h2, { marginBottom: 4 }]}>
              Asignar a las{" "}
              {selectedHour !== null ? formatHour(selectedHour) : ""}
            </Text>
            <Text style={[s.subtitle, { marginBottom: 14 }]}>
              Elige un objetivo de hoy para este bloque:
            </Text>

            {habits.length === 0 ? (
              <Text style={s.subtitle}>No tienes hábitos activos hoy.</Text>
            ) : (
              <View style={{ gap: 8 }}>
                {habits.map((h) => {
                  const hex = getHabitColorHex(h.color, isDark);
                  const light = getHabitColorLight(h.color, isDark);
                  return (
                    <TouchableOpacity
                      key={h.id}
                      onPress={() =>
                        selectedHour !== null &&
                        handleAssignHour(h, selectedHour)
                      }
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: 12,
                        borderRadius: 14,
                        backgroundColor: colors.bgApp,
                        borderWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          flex: 1,
                        }}
                      >
                        <View
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 10,
                            backgroundColor: light,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <HabitIcon habit={h} size={16} color={hex} />
                        </View>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontSize: 14,
                            fontWeight: "800",
                            color: colors.textPrimary,
                            flex: 1,
                          }}
                        >
                          {h.title}
                        </Text>
                      </View>
                      {h.scheduledTime && (
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "700",
                            color: colors.textSecondary,
                          }}
                        >
                          {h.scheduledTime}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};
