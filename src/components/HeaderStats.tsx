import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontSize, FontWeight, Spacing } from "../constants/theme";
import { useTheme } from "../hooks/useStyles";
import { UiIcon } from "./UiIcon";

interface HeaderStatsProps {
  userName: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  streak: number;
  completedToday: number;
  totalToday: number;
  onOpenSettings: () => void;
}

export const HeaderStats = ({
  userName,
  level,
  xp,
  nextLevelXp,
  streak,
  completedToday,
  totalToday,
  onOpenSettings,
}: HeaderStatsProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        paddingHorizontal: Spacing.md,
        paddingTop: Math.max(insets.top + 6, 14),
        paddingBottom: 12,
        borderBottomWidth: 2,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Avatar + nombre + nivel */}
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
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              borderWidth: 2,
              borderColor: colors.primaryDark,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: FontWeight.heavy,
                color: "#FFF",
              }}
            >
              {(userName?.trim()?.[0] || "U").toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: FontSize.base,
                fontWeight: FontWeight.heavy,
                color: colors.textPrimary,
              }}
              numberOfLines={1}
            >
              Hola, {userName}
            </Text>
            <Text
              style={{
                fontSize: FontSize.xs,
                fontWeight: FontWeight.bold,
                color: colors.primary,
                letterSpacing: 0.3,
                marginTop: 1,
              }}
            >
              Nivel {level} · {xp} / {nextLevelXp} XP
            </Text>
          </View>
        </View>

        {/* Racha + ajustes */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              backgroundColor: colors.warningLight,
              borderWidth: 1.5,
              borderColor: colors.warning + "60",
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 14,
            }}
          >
            <UiIcon name="flame" size={16} color={colors.warning} />
            <Text
              style={{
                color: colors.warning,
                fontWeight: FontWeight.heavy,
                fontSize: FontSize.base,
                lineHeight: 16,
              }}
            >
              {streak}
            </Text>
            <Text
              style={{
                color: colors.warning + "CC",
                fontWeight: FontWeight.bold,
                fontSize: 9,
                letterSpacing: 0.3,
              }}
            >
              DÍAS
            </Text>
          </View>

          <TouchableOpacity
            onPress={onOpenSettings}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: colors.bgApp,
              borderWidth: 1.5,
              borderColor: colors.border,
            }}
          >
            <UiIcon name="tools" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
