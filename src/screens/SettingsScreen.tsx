import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontSize, Spacing, THEME_META } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { ThemePreference, UserState } from "../types";

interface SettingsScreenProps {
  visible: boolean;
  onClose: () => void;
  user: UserState;
  onUpdateName: (name: string) => void;
  onUpdateTheme: (pref: ThemePreference) => void;
  onCreateCategory: (name: string) => void;
  onDeleteCategory: (name: string) => void;
  onOpenNotifications: () => void;
  onOpenData: () => void;
  onResetProgress: () => void;
}

export const SettingsScreen = ({
  visible,
  onClose,
  user,
  onUpdateName,
  onUpdateTheme,
  onCreateCategory,
  onDeleteCategory,
  onOpenNotifications,
  onOpenData,
  onResetProgress,
}: SettingsScreenProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.userName);
  const [newCat, setNewCat] = useState("");

  useEffect(() => {
    setNameDraft(user.userName);
    setEditingName(false);
  }, [user.userName, visible]);

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      Alert.alert("Nombre vacío", "Escribe un nombre para continuar.");
      return;
    }
    if (trimmed.length > 30) {
      Alert.alert("Nombre muy largo", "Máximo 30 caracteres.");
      return;
    }
    onUpdateName(trimmed);
    setEditingName(false);
  };

  const handleAddCat = () => {
    const trimmed = newCat.trim();
    if (!trimmed) return;
    if (trimmed.length > 20) {
      Alert.alert("Nombre muy largo", "Máximo 20 caracteres.");
      return;
    }
    if (
      user.customCategories.some(
        (c) => c.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      Alert.alert("Duplicada", "Esa categoría ya existe.");
      return;
    }
    onCreateCategory(trimmed);
    setNewCat("");
  };

  const confirmDeleteCategory = (cat: string) => {
    if (user.customCategories.length <= 1) {
      Alert.alert(
        "No se puede eliminar",
        "Debes conservar al menos una categoría.",
      );
      return;
    }
    Alert.alert(
      "Eliminar categoría",
      `¿Eliminar "${cat}"? Los hábitos asignados pasarán a otra categoría disponible.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => onDeleteCategory(cat),
        },
      ],
    );
  };

  const handleReset = () => {
    Alert.alert(
      "¿Reiniciar todo el progreso?",
      "Se borrarán hábitos, XP, racha y logros. Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Reiniciar", style: "destructive", onPress: onResetProgress },
      ],
    );
  };

  // Fila de tema reutilizable: swatch + label + estado (check / candado).
  const ThemeRow = ({
    keyName,
    label,
    preview,
    isDark,
    isSystem = false,
    rewardLevel = 0,
  }: {
    keyName?: ThemePreference;
    label: string;
    preview?: string;
    isDark?: boolean;
    isSystem?: boolean;
    rewardLevel?: number;
  }) => {
    const active = user.themePreference === (keyName ?? "system");
    const locked = !isSystem && rewardLevel > 0 && user.level < rewardLevel;

    return (
      <TouchableOpacity
        disabled={locked}
        activeOpacity={0.7}
        onPress={() => {
          if (locked) return;
          onUpdateTheme(keyName ?? "system");
        }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 12,
          paddingHorizontal: 12,
          borderRadius: 12,
          backgroundColor: active ? colors.primaryLight : colors.bgApp,
          borderWidth: 1.5,
          borderColor: active ? colors.primary : colors.border,
          opacity: locked ? 0.55 : 1,
        }}
      >
        {/* Swatch / icono */}
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: isSystem
              ? colors.surface
              : (preview ?? colors.primary),
            borderWidth: isSystem ? 1.5 : 0,
            borderColor: colors.border,
            flexShrink: 0,
          }}
        >
          {isSystem ? (
            <Ionicons
              name="phone-portrait-outline"
              size={18}
              color={colors.textPrimary}
            />
          ) : (
            <Ionicons
              name="color-palette"
              size={18}
              color={isDark ? "#FFF" : "#0F172A"}
            />
          )}
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "800",
              color: colors.textPrimary,
            }}
          >
            {label}
          </Text>
          {isSystem ? (
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              Sigue el tema de tu dispositivo
            </Text>
          ) : rewardLevel > 0 ? (
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: locked ? colors.textSecondary : colors.success,
                marginTop: 2,
              }}
            >
              {locked ? `Nivel ${rewardLevel} requerido` : "Desbloqueado"}
            </Text>
          ) : null}
        </View>

        {/* Estado */}
        {locked ? (
          <Ionicons name="lock-closed" size={18} color={colors.textSecondary} />
        ) : active ? (
          <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
        ) : (
          <Ionicons
            name="ellipse-outline"
            size={20}
            color={colors.textSecondary}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={s.screen}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "android" ? "height" : "padding"}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.md,
              backgroundColor: colors.surface,
              borderBottomWidth: 2,
              borderBottomColor: colors.border,
            }}
          >
            <Text style={s.h2}>Ajustes</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[s.modalCloseBtn, { width: 36, height: 36 }]}
            >
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{ padding: Spacing.md, paddingBottom: 60 }}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            <Text
              style={[s.sectionTitle, { paddingHorizontal: 4, marginTop: 20 }]}
            >
              PERFIL
            </Text>
            <View style={s.card}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
              >
                <View
                  style={[
                    s.btnIcon,
                    {
                      width: 36,
                      height: 36,
                      backgroundColor: colors.primaryLight,
                      borderColor: "transparent",
                    },
                  ]}
                >
                  <Ionicons name="person" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>Nombre</Text>
                  {editingName ? (
                    <TextInput
                      style={[s.input, { marginTop: 4 }]}
                      value={nameDraft}
                      onChangeText={setNameDraft}
                      autoFocus
                      maxLength={30}
                    />
                  ) : (
                    <Text style={s.subtitle}>{user.userName}</Text>
                  )}
                </View>
                {editingName ? (
                  <TouchableOpacity onPress={handleSaveName}>
                    <Ionicons
                      name="checkmark-circle"
                      size={26}
                      color={colors.success}
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => setEditingName(true)}>
                    <Ionicons
                      name="create-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <Text
              style={[s.sectionTitle, { paddingHorizontal: 4, marginTop: 20 }]}
            >
              CATEGORÍAS
            </Text>
            <View style={s.card}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                {user.customCategories.map((cat) => (
                  <View
                    key={cat}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingLeft: 12,
                      paddingRight: 8,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: colors.bgApp,
                      borderWidth: 1.5,
                      borderColor: colors.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: colors.textPrimary,
                      }}
                    >
                      {cat}
                    </Text>
                    {user.customCategories.length > 1 && (
                      <TouchableOpacity
                        onPress={() => confirmDeleteCategory(cat)}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <Ionicons
                          name="close-circle"
                          size={16}
                          color={colors.textSecondary}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  style={[s.input, { flex: 1 }]}
                  placeholder="Nueva categoría..."
                  placeholderTextColor={colors.textSecondary}
                  value={newCat}
                  onChangeText={setNewCat}
                  maxLength={20}
                />
                <TouchableOpacity
                  onPress={handleAddCat}
                  style={[
                    s.btnPrimary,
                    { paddingHorizontal: 14, paddingVertical: 10 },
                  ]}
                >
                  <Ionicons name="add" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>

            <Text
              style={[s.sectionTitle, { paddingHorizontal: 4, marginTop: 20 }]}
            >
              APARIENCIA
            </Text>
            <View style={s.card}>
              <Text style={[s.title, { marginBottom: 12 }]}>Tema</Text>
              <View style={{ gap: 8 }}>
                {/* Sistema (siempre disponible) */}
                <ThemeRow label="Sistema" isSystem />

                {/* Temas base + recompensa */}
                {THEME_META.map((meta) => (
                  <ThemeRow
                    key={meta.key}
                    keyName={meta.key}
                    label={meta.label}
                    preview={meta.preview}
                    isDark={meta.isDark}
                    rewardLevel={meta.rewardLevel}
                  />
                ))}
              </View>
            </View>

            <Text
              style={[s.sectionTitle, { paddingHorizontal: 4, marginTop: 20 }]}
            >
              PREFERENCIAS
            </Text>
            <View style={s.card}>
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 4,
                }}
                onPress={onOpenNotifications}
              >
                <View
                  style={[
                    s.btnIcon,
                    {
                      width: 36,
                      height: 36,
                      backgroundColor: colors.accentLight,
                      borderColor: "transparent",
                    },
                  ]}
                >
                  <Ionicons
                    name="notifications"
                    size={18}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>Notificaciones</Text>
                  <Text style={s.subtitle}>
                    {user.notificationsEnabled ? "Activadas" : "Desactivadas"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              <View
                style={{
                  height: 1,
                  backgroundColor: colors.border,
                  marginVertical: 12,
                }}
              />

              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 4,
                }}
                onPress={onOpenData}
              >
                <View
                  style={[
                    s.btnIcon,
                    {
                      width: 36,
                      height: 36,
                      backgroundColor: colors.primaryLight,
                      borderColor: "transparent",
                    },
                  ]}
                >
                  <Ionicons name="cloud" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>Datos</Text>
                  <Text style={s.subtitle}>Exportar / Importar</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <Text
              style={[s.sectionTitle, { paddingHorizontal: 4, marginTop: 20 }]}
            >
              ZONA PELIGROSA
            </Text>
            <View style={s.card}>
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 4,
                }}
                onPress={handleReset}
              >
                <View
                  style={[
                    s.btnIcon,
                    {
                      width: 36,
                      height: 36,
                      backgroundColor: colors.dangerLight,
                      borderColor: "transparent",
                    },
                  ]}
                >
                  <Ionicons name="trash" size={18} color={colors.danger} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.title, { color: colors.danger }]}>
                    Reiniciar progreso
                  </Text>
                  <Text style={s.subtitle}>Borra todos tus datos</Text>
                </View>
              </TouchableOpacity>
            </View>

            <Text
              style={[
                s.subtitle,
                { textAlign: "center", marginTop: 30, fontSize: FontSize.sm },
              ]}
            >
              DailyGoals v1.0
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};
