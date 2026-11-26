import { useRef } from "react";
import { Alert, Animated, Text, TouchableOpacity, View } from "react-native";
import {
  getHabitColorHex,
  getHabitColorLight,
} from "../constants/habitCustomization";
import { useTheme } from "../hooks/useStyles";
import { Habit } from "../types";
import { HabitIcon } from "./HabitIcon";
import { UiIcon } from "./UiIcon";

interface HabitCardProps {
  habit: Habit;
  variant?: "featured" | "compact";
  onToggle: () => void;
  onIncrement?: () => void;
  onOpenCounter?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onOpenDetail?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  canToggle?: boolean;
}

export const HabitCard = ({
  habit,
  variant = "compact",
  onToggle,
  onOpenCounter,
  onEdit,
  onDelete,
  onOpenDetail,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  canToggle = true,
}: HabitCardProps) => {
  const { colors, isDark } = useTheme();

  const habitColor = getHabitColorHex(habit.color, isDark);
  const habitColorLight = getHabitColorLight(habit.color, isDark);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const nextStep = habit.planSteps?.find((st) => !st.completed) || null;

  const milestoneDays =
    habit.milestone && !habit.milestone.completed && habit.milestone.targetDate
      ? Math.ceil(
          (new Date(habit.milestone.targetDate + "T00:00:00").getTime() -
            new Date().setHours(0, 0, 0, 0)) /
            (1000 * 60 * 60 * 24),
        )
      : null;

  const planDone = habit.planSteps?.filter((st) => st.completed).length ?? 0;
  const planTotal = habit.planSteps?.length ?? 0;

  const handlePress = () => {
    if (onOpenDetail) onOpenDetail();
  };

  const handleToggle = () => {
    if (!canToggle) return;
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.94,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle();
  };

  const handleCheckAction = () => {
    if (!canToggle) return;
    if (habit.type === "counter" && !habit.completed && onOpenCounter) {
      onOpenCounter();
      return;
    }
    handleToggle();
  };

  const handleLongPress = () => {
    const actions: any[] = [];
    if (onEdit) actions.push({ text: "Editar", onPress: onEdit });
    if (onMoveUp && !isFirst)
      actions.push({ text: "Mover arriba", onPress: onMoveUp });
    if (onMoveDown && !isLast)
      actions.push({ text: "Mover abajo", onPress: onMoveDown });
    if (onDelete) {
      actions.push({
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          Alert.alert(
            "Eliminar Hábito",
            `¿Estás seguro de eliminar "${habit.title}"?`,
            [
              { text: "Cancelar", style: "cancel" },
              { text: "Eliminar", style: "destructive", onPress: onDelete },
            ],
          );
        },
      });
    }
    actions.push({ text: "Cancelar", style: "cancel" });
    if (actions.length > 1)
      Alert.alert(habit.title, "¿Qué quieres hacer?", actions);
  };

  const isCounter = habit.type === "counter";
  const isTimer = habit.type === "timer";

  const counterText = isCounter
    ? `${habit.current ?? 0} / ${habit.goal ?? 0} ${habit.unit ?? ""}`
    : null;

  const CheckButton = ({ size = 36 }: { size?: number }) => (
    <TouchableOpacity
      onPress={handleCheckAction}
      disabled={!canToggle}
      activeOpacity={0.7}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: habit.completed ? colors.success : colors.bgApp,
        borderWidth: habit.completed ? 0 : 2,
        borderColor: colors.borderDark,
      }}
    >
      {habit.completed ? (
        <UiIcon name="check" size={size * 0.5} color="#FFF" />
      ) : isCounter ? (
        <UiIcon name="plus" size={size * 0.55} color={colors.textPrimary} />
      ) : isTimer ? (
        <UiIcon
          name="arrowRight"
          size={size * 0.5}
          color={colors.textPrimary}
        />
      ) : (
        <UiIcon
          name="lockOpen"
          size={size * 0.5}
          color={colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );

  if (variant === "featured") {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={handlePress}
          onLongPress={handleLongPress}
          delayLongPress={500}
          activeOpacity={0.9}
          style={{
            backgroundColor: habit.completed ? colors.bgApp : colors.surface,
            borderRadius: 20,
            borderWidth: 1.5,
            borderColor: habit.completed ? colors.border : habitColor + "30",
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            shadowColor: habitColor,
            shadowOpacity: habit.completed ? 0 : 0.25,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: habit.completed ? 0 : 5,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              backgroundColor: habit.completed ? colors.success : habitColor,
            }}
          />

          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: habitColorLight,
              borderWidth: 1.5,
              borderColor: habitColor + "50",
              marginLeft: 4,
              flexShrink: 0,
            }}
          >
            <HabitIcon habit={habit} size={26} color={habitColor} />
          </View>

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              numberOfLines={1}
              style={{
                fontSize: 15,
                fontWeight: "800",
                color: habit.completed
                  ? colors.textSecondary
                  : colors.textPrimary,
                textDecorationLine: habit.completed ? "line-through" : "none",
              }}
            >
              {habit.title}
            </Text>
            {counterText ? (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: habitColor,
                  marginTop: 2,
                }}
              >
                {counterText}
              </Text>
            ) : habit.motivation ? (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  fontStyle: "italic",
                  color: colors.textSecondary,
                  marginTop: 2,
                }}
              >
                "{habit.motivation}"
              </Text>
            ) : null}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: 6,
                flexWrap: "wrap",
              }}
            >
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 6,
                  backgroundColor: habitColorLight,
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "900",
                    color: habitColor,
                    textTransform: "uppercase",
                    letterSpacing: 0.3,
                  }}
                >
                  {habit.category}
                </Text>
              </View>
              {milestoneDays !== null && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  <UiIcon name="milestone" size={10} color={colors.warning} />
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "800",
                      color: colors.warning,
                    }}
                  >
                    {milestoneDays}d
                  </Text>
                </View>
              )}
              {planTotal > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  <UiIcon name="plan" size={10} color={colors.accent} />
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "800",
                      color: colors.accent,
                    }}
                  >
                    {planDone}/{planTotal}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <CheckButton size={40} />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], flex: 1 }}>
      <TouchableOpacity
        onPress={handlePress}
        onLongPress={handleLongPress}
        delayLongPress={500}
        activeOpacity={0.9}
        style={{
          backgroundColor: habit.completed ? colors.bgApp : colors.surface,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: habit.completed ? colors.border : habitColor + "30",
          padding: 14,
          height: 155,
          justifyContent: "space-between",
          overflow: "hidden",
          position: "relative",
          shadowColor: habitColor,
          shadowOpacity: habit.completed ? 0 : 0.2,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: habit.completed ? 0 : 4,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: habitColorLight,
              borderWidth: 1.5,
              borderColor: habitColor + "50",
            }}
          >
            <HabitIcon habit={habit} size={20} color={habitColor} />
          </View>
          <CheckButton size={32} />
        </View>

        <View>
          <Text
            numberOfLines={2}
            style={{
              fontSize: 14,
              fontWeight: "800",
              color: habit.completed
                ? colors.textSecondary
                : colors.textPrimary,
              lineHeight: 17,
              textDecorationLine: habit.completed ? "line-through" : "none",
            }}
          >
            {habit.title}
          </Text>
          {counterText ? (
            <Text
              numberOfLines={1}
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: habitColor,
                marginTop: 3,
              }}
            >
              {counterText}
            </Text>
          ) : nextStep ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 3,
              }}
            >
              <UiIcon name="plan" size={11} color={colors.accent} />
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  fontSize: 10,
                  fontWeight: "700",
                  color: colors.textPrimary,
                }}
              >
                {nextStep.title}
              </Text>
            </View>
          ) : habit.motivation ? (
            <Text
              numberOfLines={1}
              style={{
                fontSize: 10,
                fontStyle: "italic",
                color: colors.textSecondary,
                marginTop: 3,
              }}
            >
              "{habit.motivation}"
            </Text>
          ) : null}

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 8,
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 9,
                fontWeight: "900",
                color: habitColor,
                textTransform: "uppercase",
                letterSpacing: 0.3,
              }}
            >
              {habit.category}
            </Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              {planTotal > 0 && (
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "800",
                    color: colors.accent,
                  }}
                >
                  {planDone}/{planTotal}
                </Text>
              )}
              {milestoneDays !== null && (
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "700",
                    color: colors.textSecondary,
                  }}
                >
                  {milestoneDays}d
                </Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};
