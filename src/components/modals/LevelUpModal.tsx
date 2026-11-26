import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { ThemeReward } from "../../constants/rewards";
import { FontSize, FontWeight, Radius } from "../../constants/theme";
import { useStyles, useTheme } from "../../hooks/useStyles";

interface LevelUpModalProps {
  visible: boolean;
  level: number;
  reward?: ThemeReward | null;
  onApply?: () => void;
  onClose: () => void;
}

export const LevelUpModal = ({
  visible,
  level,
  reward,
  onApply,
  onClose,
}: LevelUpModalProps) => {
  const s = useStyles();
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <Animated.View
          entering={ZoomIn.duration(300)}
          style={{
            backgroundColor: colors.surfaceElevated,
            borderRadius: Radius.xxl,
            padding: 28,
            alignItems: "center",
            width: "100%",
            maxWidth: 340,
            borderBottomWidth: 5,
            borderBottomColor: colors.primaryDark,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 16,
              borderBottomWidth: 5,
              borderBottomColor: colors.primaryDark,
            }}
          >
            <Ionicons name="trophy" size={40} color="#FDE047" />
          </View>
          <Text style={[s.h2, { marginBottom: 6 }]}>¡Nivel Alcanzado!</Text>
          <Text
            style={{
              fontSize: FontSize.base,
              fontWeight: FontWeight.medium,
              color: colors.textSecondary,
              marginBottom: 4,
            }}
          >
            Subiste al Nivel{" "}
            <Text
              style={{ color: colors.primary, fontWeight: FontWeight.heavy }}
            >
              {level}
            </Text>
          </Text>

          {reward ? (
            <View
              style={{
                marginTop: 8,
                marginBottom: 16,
                padding: 14,
                borderRadius: Radius.lg,
                backgroundColor: colors.bgApp,
                borderWidth: 1.5,
                borderColor: colors.border,
                width: "100%",
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: colors.primaryLight,
                  justifyContent: "center",
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <Ionicons
                  name="color-palette"
                  size={22}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "900",
                    color: colors.textPrimary,
                  }}
                >
                  {reward.title}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {reward.description}
                </Text>
              </View>
            </View>
          ) : (
            <Text
              style={{
                fontSize: 12,
                fontWeight: FontWeight.medium,
                color: colors.textSecondary,
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Sigue así, cada hábito cuenta.
            </Text>
          )}

          {reward && onApply ? (
            <View style={{ width: "100%", gap: 8 }}>
              <TouchableOpacity style={s.btnPrimary} onPress={onApply}>
                <Ionicons name="color-palette" size={18} color="#FFF" />
                <Text style={s.btnPrimaryText}>Aplicar ahora</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.btnSecondary} onPress={onClose}>
                <Text style={s.btnSecondaryText}>Más tarde</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={s.btnPrimary} onPress={onClose}>
              <Text style={s.btnPrimaryText}>Continuar</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};
