import { StyleSheet } from "react-native";
import { FontSize, FontWeight, Radius, Spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

export { useTheme };

export const useStyles = () => {
  const { colors } = useTheme();

  return StyleSheet.create({
    // LAYOUT
    screen: { flex: 1, backgroundColor: colors.bgApp },
    scrollContent: {
      paddingHorizontal: Spacing.md,
      paddingTop: 8,
      paddingBottom: 100,
    },

    // TIPOGRAFÍA
    h1: {
      fontSize: FontSize.xl,
      fontWeight: FontWeight.heavy,
      color: colors.textPrimary,
    },
    h2: {
      fontSize: FontSize.lg,
      fontWeight: FontWeight.heavy,
      color: colors.textPrimary,
    },
    title: {
      fontSize: FontSize.base,
      fontWeight: FontWeight.bold,
      color: colors.textPrimary,
    },
    titleDone: {
      textDecorationLine: "line-through",
      color: colors.textSecondary,
    },
    subtitle: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.medium,
      color: colors.textSecondary,
      marginTop: 2,
    },
    sectionTitle: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.black,
      color: colors.textSecondary,
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    label: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.black,
      color: colors.textSecondary,
      letterSpacing: 0.5,
      marginBottom: 6,
      marginTop: 12,
    },

    // CARDS
    card: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      borderWidth: 2,
      borderColor: colors.border,
      borderBottomWidth: 4,
      borderBottomColor: colors.borderDark,
      marginBottom: Spacing.sm,
    },
    cardDone: {
      backgroundColor: colors.successLight,
      borderColor: colors.successBorder,
      borderBottomColor: colors.successBorder,
      borderBottomWidth: 2,
    },
    cardElevated: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      borderWidth: 2,
      borderColor: colors.border,
      borderBottomWidth: 4,
      borderBottomColor: colors.borderDark,
    },
    cardNoMargin: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      borderWidth: 2,
      borderColor: colors.border,
      borderBottomWidth: 4,
      borderBottomColor: colors.borderDark,
    },

    // BOTONES
    btnPrimary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: Radius.md,
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderBottomWidth: 4,
      borderBottomColor: colors.primaryDark,
    },
    btnPrimaryText: {
      color: colors.onPrimary,
      fontWeight: FontWeight.black,
      fontSize: FontSize.base,
    },
    btnSecondary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.surface,
      borderRadius: Radius.md,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 2,
      borderColor: colors.border,
      borderBottomWidth: 4,
      borderBottomColor: colors.borderDark,
    },
    btnSecondaryText: {
      color: colors.textPrimary,
      fontWeight: FontWeight.black,
      fontSize: FontSize.md,
    },
    btnIcon: {
      width: 38,
      height: 38,
      borderRadius: Radius.md,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1.5,
    },

    // CHIPS
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radius.md,
      borderWidth: 2,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      marginRight: 8,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primaryDark,
    },
    chipText: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.black,
      color: colors.textSecondary,
    },
    chipTextActive: { color: colors.onPrimary },

    // FILTROS (pegados al header)
    filterRow: {
      flexDirection: "row",
      paddingVertical: 10,
      marginBottom: 4,
    },

    // INPUTS
    input: {
      backgroundColor: colors.bgApp,
      borderRadius: Radius.md,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      fontWeight: FontWeight.medium,
      color: colors.textPrimary,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    inputError: {
      backgroundColor: colors.dangerLight,
      borderColor: colors.danger,
    },
    errorText: {
      color: colors.danger,
      fontSize: FontSize.xs,
      fontWeight: FontWeight.bold,
      marginTop: 4,
    },

    // BADGES
    badgeCategory: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    badgeCategoryText: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.black,
      color: colors.primary,
      textTransform: "uppercase",
    },
    badgeXp: {
      backgroundColor: colors.accentLight,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    badgeXpText: {
      fontSize: FontSize.xs,
      fontWeight: FontWeight.black,
      color: colors.accent,
    },

    // MODALES
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
    },
    modalCard: {
      backgroundColor: colors.surfaceElevated,
      borderTopLeftRadius: Radius.xxl,
      borderTopRightRadius: Radius.xxl,
      padding: Spacing.md,
      paddingBottom: 30,
      maxHeight: "90%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: Spacing.md,
    },
    modalTitle: {
      fontSize: FontSize.lg,
      fontWeight: FontWeight.heavy,
      color: colors.textPrimary,
    },
    modalCloseBtn: {
      width: 32,
      height: 32,
      borderRadius: Radius.sm,
      backgroundColor: colors.bgApp,
      justifyContent: "center",
      alignItems: "center",
    },

    // NAVEGACIÓN
    bottomNav: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 65,
      backgroundColor: colors.surface,
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "center",
      borderTopWidth: 2,
      borderTopColor: colors.border,
    },
    navBtn: {
      alignItems: "center",
      gap: 2,
      paddingHorizontal: 20,
      paddingVertical: 6,
    },
    navBtnActive: {
      borderRadius: Radius.md,
      backgroundColor: colors.primaryLight,
    },
    navText: {
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      color: colors.textSecondary,
    },
    navTextActive: { color: colors.primary },

    // FAB
    fab: {
      position: "absolute",
      bottom: 80,
      right: 20,
      width: 56,
      height: 56,
      borderRadius: Radius.lg,
      backgroundColor: colors.accent,
      justifyContent: "center",
      alignItems: "center",
      borderBottomWidth: 4,
      borderBottomColor: colors.accentDark,
      elevation: 4,
    },

    // ESTADOS VACÍOS
    emptyState: {
      alignItems: "center",
      paddingVertical: 40,
      gap: 8,
    },
    emptyTitle: {
      fontSize: FontSize.base,
      fontWeight: FontWeight.black,
      color: colors.textPrimary,
    },
    emptyText: {
      fontSize: FontSize.md,
      fontWeight: FontWeight.medium,
      color: colors.textSecondary,
      textAlign: "center",
    },

    // FOOTER DEL DÍA (rest day banner)
    restDayFooter: {
      marginTop: 12,
      padding: 14,
      borderRadius: Radius.md,
      borderWidth: 1.5,
    },
  });
};
