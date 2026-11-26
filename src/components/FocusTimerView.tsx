import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Alert, AppState, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Habit } from "../types";

interface FocusTimerViewProps {
  habit: Habit;
  onComplete: (id: string) => void;
  onSaveProgress: (id: string, secondsLeft: number, running: boolean) => void;
  onClose: () => void;
}

export const FocusTimerView = ({
  habit,
  onComplete,
  onSaveProgress,
  onClose,
}: FocusTimerViewProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const totalSeconds = habit.totalSeconds ?? 0;

  // ── Estado inicial reconciliado con la persistencia ──
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (habit.running && habit.startedAt && habit.secondsLeft !== undefined) {
      const elapsed = Math.floor((Date.now() - habit.startedAt) / 1000);
      return Math.max(0, habit.secondsLeft - elapsed);
    }
    return habit.secondsLeft ?? totalSeconds;
  });
  const [running, setRunning] = useState(
    habit.running === true && (habit.secondsLeft ?? totalSeconds) > 0,
  );
  const [finished, setFinished] = useState(
    (habit.secondsLeft ?? totalSeconds) === 0,
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number | null>(habit.startedAt ?? null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }
    if (startedAtRef.current === null) startedAtRef.current = Date.now();
    const initialSeconds = secondsLeft;
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - (startedAtRef.current ?? Date.now())) / 1000,
      );
      const remaining = Math.max(0, initialSeconds - elapsed);
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setRunning(false);
        setFinished(true);
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }, 250);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // #5 (Opción 2): si la app pasa a background/inactive mientras corre,
  // la sesión se cancela. El usuario debe empezar de cero.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "background" || nextState === "inactive") {
        if (running) {
          setRunning(false);
          setFinished(false);
          setSecondsLeft(totalSeconds);
          startedAtRef.current = null;
          onSaveProgress(habit.id, totalSeconds, false);
        }
      }
    });
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, totalSeconds, habit.id]);

  const handleToggle = () => {
    if (finished) return;
    if (running) {
      onSaveProgress(habit.id, secondsLeft, false);
      setRunning(false);
      startedAtRef.current = null;
    } else {
      startedAtRef.current = Date.now();
      setRunning(true);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setFinished(false);
    setSecondsLeft(totalSeconds);
    startedAtRef.current = null;
    onSaveProgress(habit.id, totalSeconds, false);
  };

  const handleExit = () => {
    onSaveProgress(habit.id, secondsLeft, false);
    startedAtRef.current = null;
    if (running) {
      Alert.alert(
        "Salir del modo enfoque",
        "El temporizador se pausará. Tu progreso quedará guardado.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Salir", onPress: onClose },
        ],
      );
    } else onClose();
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;
  const radius = 130;
  const stroke = 16;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <SafeAreaView style={s.screen}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          marginTop: 10,
        }}
      >
        <TouchableOpacity
          style={[
            s.btnIcon,
            {
              width: 44,
              height: 44,
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
          onPress={handleExit}
        >
          <Ionicons name="close" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: FontSize.sm,
            fontWeight: FontWeight.black,
            color: colors.textSecondary,
            letterSpacing: 1.2,
          }}
        >
          {habit.category.toUpperCase()}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <Text
        style={[
          s.h2,
          { textAlign: "center", marginTop: 24, fontSize: FontSize.xxl },
        ]}
      >
        {habit.title}
      </Text>
      <Text style={[s.subtitle, { textAlign: "center", marginTop: 6 }]}>
        {finished
          ? "¡Completado! 🎉"
          : running
            ? "Concéntrate en esta tarea"
            : "Cuando estés listo, pulsa Iniciar"}
      </Text>

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        }}
      >
        <Svg width={2 * radius + stroke} height={2 * radius + stroke}>
          <Circle
            cx={radius + stroke / 2}
            cy={radius + stroke / 2}
            r={radius}
            stroke={colors.primaryLight}
            strokeWidth={stroke}
            fill="none"
          />
          <Circle
            cx={radius + stroke / 2}
            cy={radius + stroke / 2}
            r={radius}
            stroke={colors.primary}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${radius + stroke / 2} ${radius + stroke / 2})`}
          />
        </Svg>
        <View style={{ position: "absolute", alignItems: "center" }}>
          <Text
            style={[
              s.h1,
              {
                fontSize: FontSize.display,
                fontVariant: ["tabular-nums"],
                letterSpacing: -2,
              },
            ]}
          >
            {formatTimer(secondsLeft)}
          </Text>
          <Text
            style={{
              fontSize: FontSize.md,
              fontWeight: FontWeight.black,
              color: colors.accent,
              marginTop: 4,
            }}
          >
            +{habit.xpReward} XP
          </Text>
        </View>
      </View>

      {finished ? (
        <TouchableOpacity
          style={[
            s.btnPrimary,
            {
              alignSelf: "center",
              paddingVertical: 16,
              paddingHorizontal: 24,
              marginBottom: 40,
              backgroundColor: colors.success,
              borderBottomColor: colors.successDark,
            },
          ]}
          onPress={() => onComplete(habit.id)}
        >
          <Ionicons name="checkmark-circle" size={22} color="#FFF" />
          <Text style={s.btnPrimaryText}>Reclamar recompensa</Text>
        </TouchableOpacity>
      ) : (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            marginBottom: 40,
          }}
        >
          <TouchableOpacity
            style={[
              s.btnIcon,
              {
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
            onPress={handleReset}
          >
            <Ionicons name="refresh" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              borderBottomWidth: 5,
              borderBottomColor: colors.primaryDark,
            }}
            onPress={handleToggle}
          >
            <Ionicons
              name={running ? "pause" : "play"}
              size={32}
              color="#FFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              s.btnIcon,
              {
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
            onPress={handleExit}
          >
            <Ionicons name="exit" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};
