import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { FontSize, FontWeight, Radius } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";

interface RestDayBannerProps {
  canUse: boolean;
  isRestDay: boolean;
  onUse: () => void;
  nextAvailableInDays?: number;
}

export const RestDayBanner = ({
  canUse,
  isRestDay,
  onUse,
  nextAvailableInDays,
}: RestDayBannerProps) => {
  const s = useStyles();
  const { colors } = useTheme();

  if (isRestDay) {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: colors.accent,
          borderRadius: Radius.lg,
          paddingHorizontal: 14,
          paddingVertical: 12,
          marginBottom: 12,
          borderWidth: 1.5,
          borderColor: colors.accentDark,
        }}
      >
        <Ionicons name="moon" size={18} color="#FFF" />
        <Text
          style={{
            flex: 1,
            fontSize: 12,
            fontWeight: FontWeight.black,
            color: "#FFF",
          }}
        >
          Hoy es día de descanso. Tu racha está protegida.
        </Text>
      </View>
    );
  }

  if (!canUse) {
    // Sin banner, pero con info pasiva si estamos cerca de recuperarlo
    if (nextAvailableInDays !== undefined && nextAvailableInDays <= 7) {
      return (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 10,
            paddingVertical: 6,
            marginBottom: 12,
          }}
        >
          <Ionicons
            name="moon-outline"
            size={14}
            color={colors.textSecondary}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: FontWeight.medium,
              color: colors.textSecondary,
            }}
          >
            Descanso disponible en {nextAvailableInDays}{" "}
            {nextAvailableInDays === 1 ? "día" : "días"}
          </Text>
        </View>
      );
    }
    return null;
  }

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: colors.primaryLight,
        borderRadius: Radius.lg,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: colors.primary,
      }}
    >
      <Ionicons name="moon-outline" size={18} color={colors.primary} />
      <Text
        style={{
          flex: 1,
          fontSize: FontSize.sm,
          fontWeight: FontWeight.bold,
          color: colors.textPrimary,
        }}
      >
        ¿Día difícil? Puedes tomar un descanso sin perder la racha.
      </Text>
      <TouchableOpacity
        style={[s.btnPrimary, { paddingVertical: 6, paddingHorizontal: 12 }]}
        onPress={onUse}
      >
        <Text style={[s.btnPrimaryText, { fontSize: FontSize.sm }]}>Usar</Text>
      </TouchableOpacity>
    </View>
  );
};
