import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { FontSize, FontWeight, Radius } from "../../constants/theme";
import { useStyles, useTheme } from "../../hooks/useStyles";

interface LevelUpModalProps {
  visible: boolean;
  level: number;
  onClose: () => void;
}

export const LevelUpModal = ({
  visible,
  level,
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
          <TouchableOpacity style={s.btnPrimary} onPress={onClose}>
            <Text style={s.btnPrimaryText}>Continuar</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};
