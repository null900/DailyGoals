import { ActivityIndicator, Text, View } from "react-native";
import { FontSize, FontWeight } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";

export const LoadingState = () => {
  const s = useStyles();
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bgApp,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
      }}
    >
      <ActivityIndicator size="large" color={colors.primary} />
      <Text
        style={{
          fontSize: FontSize.md,
          fontWeight: FontWeight.bold,
          color: colors.textSecondary,
        }}
      >
        Cargando tus hábitos…
      </Text>
    </View>
  );
};
