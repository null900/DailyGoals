import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { Achievement } from "../types";
import { ACHIEVEMENT_CATALOG } from "../services/achievements";

interface AchievementsViewProps {
  unlocked: Achievement[];
}

export const AchievementsView = ({ unlocked }: AchievementsViewProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const unlockedIds = new Set(unlocked.map((a) => a.id));
  const all = Object.values(ACHIEVEMENT_CATALOG);

  return (
    <View style={[s.card, { marginTop: 12 }]}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Text style={s.sectionTitle}>LOGROS</Text>
        <Text
          style={{
            fontSize: FontSize.sm,
            fontWeight: FontWeight.black,
            color: colors.primary,
          }}
        >
          {unlocked.length} / {all.length}
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {all.map((a) => {
          const isUnlocked = unlockedIds.has(a.id);
          return (
            <View
              key={a.id}
              style={{
                width: "31%",
                alignItems: "center",
                paddingVertical: 10,
                paddingHorizontal: 4,
                borderRadius: 12,
                backgroundColor: colors.bgApp,
                opacity: isUnlocked ? 1 : 0.5,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 6,
                  backgroundColor: isUnlocked ? colors.primary : colors.border,
                  borderBottomWidth: isUnlocked ? 3 : 0,
                  borderBottomColor: colors.primaryDark,
                }}
              >
                <Ionicons
                  name={a.icon as any}
                  size={22}
                  color={isUnlocked ? "#FFF" : colors.textSecondary}
                />
              </View>
              <Text
                style={{
                  fontSize: FontSize.xs,
                  fontWeight: FontWeight.black,
                  textAlign: "center",
                  color: isUnlocked ? colors.textPrimary : colors.textSecondary,
                }}
                numberOfLines={1}
              >
                {a.title}
              </Text>
              <Text
                style={{
                  fontSize: FontSize.xxs,
                  fontWeight: FontWeight.medium,
                  textAlign: "center",
                  marginTop: 2,
                  color: colors.textSecondary,
                }}
                numberOfLines={2}
              >
                {a.description}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};
