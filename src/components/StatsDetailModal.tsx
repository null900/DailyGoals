import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontSize, FontWeight, Spacing } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";

interface StatsDetailModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export const StatsDetailModal = ({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: StatsDetailModalProps) => {
  const s = useStyles();
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[s.screen, { backgroundColor: colors.bgApp }]}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.md,
            backgroundColor: colors.surface,
            borderBottomWidth: 2,
            borderBottomColor: colors.border,
            gap: 8,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: FontSize.lg,
                fontWeight: FontWeight.heavy,
                color: colors.textPrimary,
              }}
              numberOfLines={1}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={{
                  fontSize: FontSize.sm,
                  fontWeight: FontWeight.bold,
                  color: colors.textSecondary,
                  marginTop: 2,
                }}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={[s.modalCloseBtn, { width: 36, height: 36 }]}
          >
            <Ionicons name="close" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{
            padding: Spacing.md,
            paddingBottom: 60,
          }}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};
