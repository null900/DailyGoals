import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
    Alert,
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Radius, Spacing } from "../constants/theme";
import { useStyles, useTheme } from "../hooks/useStyles";
import { AppNotification, NotificationKind } from "../types";

interface NotificationsScreenProps {
  visible: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearRead: () => void;
  onNavigate: (route: string) => void;
}

type FilterKey = "all" | NotificationKind;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "achievement", label: "Logros" },
  { key: "streak", label: "Rachas" },
  { key: "levelUp", label: "Niveles" },
  { key: "bonus", label: "Bonus" },
  { key: "system", label: "Sistema" },
];

// Icono + color por tipo de notificación.
const kindVisual = (
  kind: NotificationKind,
  colors: any,
): { icon: keyof typeof Ionicons.glyphMap; bg: string; fg: string } => {
  switch (kind) {
    case "achievement":
      return {
        icon: "trophy",
        bg: colors.warningLight,
        fg: colors.warning,
      };
    case "streak":
      return {
        icon: "flame",
        bg: colors.warningLight,
        fg: colors.warning,
      };
    case "levelUp":
      return {
        icon: "flash",
        bg: colors.primaryLight,
        fg: colors.primary,
      };
    case "bonus":
      return {
        icon: "gift",
        bg: colors.successLight,
        fg: colors.success,
      };
    case "system":
    default:
      return {
        icon: "settings",
        bg: colors.bgApp,
        fg: colors.textSecondary,
      };
  }
};

// "hace 12m", "hace 2h", "ayer", "hace 3d".
const timeAgo = (iso: string): string => {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "ayer";
  return `hace ${d}d`;
};

export const NotificationsScreen = ({
  visible,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onClearRead,
  onNavigate,
}: NotificationsScreenProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return notifications;
    return notifications.filter((n) => n.kind === filter);
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const readCount = notifications.length - unreadCount;

  const handlePressNotification = (n: AppNotification) => {
    if (!n.read) onMarkRead(n.id);
    if (n.actionRoute) {
      onClose();
      // Pequeño delay para que el modal termine de cerrarse antes de navegar.
      setTimeout(() => onNavigate(n.actionRoute!), 220);
    }
  };

  const handleMarkAll = () => {
    if (unreadCount === 0) return;
    Alert.alert(
      "Marcar todas como leídas",
      `¿Marcar ${unreadCount} notificación${unreadCount === 1 ? "" : "es"} como leída${unreadCount === 1 ? "" : "s"}?`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Marcar", onPress: onMarkAllRead },
      ],
    );
  };

  const handleClearRead = () => {
    if (readCount === 0) return;
    Alert.alert(
      "Limpiar leídas",
      `Se eliminarán ${readCount} notificación${readCount === 1 ? "" : "es"} leída${readCount === 1 ? "" : "s"}.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Limpiar", style: "destructive", onPress: onClearRead },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={s.screen}>
        <View style={{ flex: 1, paddingHorizontal: Spacing.md }}>
          {/* HEADER */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: Spacing.md,
              gap: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <TouchableOpacity
                onPress={onClose}
                style={[s.modalCloseBtn, { width: 36, height: 36 }]}
              >
                <Ionicons name="close" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.h2}>Notificaciones</Text>
            </View>
            <TouchableOpacity
              onPress={handleMarkAll}
              disabled={unreadCount === 0}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 10,
                backgroundColor:
                  unreadCount === 0 ? "transparent" : colors.primaryLight,
                opacity: unreadCount === 0 ? 0.4 : 1,
              }}
            >
              <Ionicons
                name="checkmark-done"
                size={16}
                color={colors.primary}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: colors.primary,
                }}
              >
                Marcar leídas
              </Text>
            </TouchableOpacity>
          </View>

          {/* FILTROS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, flexShrink: 0, overflow: "hidden" }}
            contentContainerStyle={{
              gap: 8,
              paddingBottom: 12,
              alignItems: "center",
            }}
          >
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "800",
                      color: active ? "#FFF" : colors.textSecondary,
                    }}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* LISTA / VACÍO */}
          {filtered.length === 0 ? (
            <View
              style={[
                s.card,
                {
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 28,
                  marginBottom: 20,
                },
              ]}
            >
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  backgroundColor: colors.primaryLight,
                  borderWidth: 1.5,
                  borderColor: colors.primary + "60",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="notifications-outline"
                  size={32}
                  color={colors.primary}
                />
              </View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "900",
                  color: colors.textPrimary,
                  marginTop: 16,
                }}
              >
                {filter === "all"
                  ? "Sin notificaciones"
                  : "Sin notificaciones de este tipo"}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "500",
                  color: colors.textSecondary,
                  marginTop: 6,
                  textAlign: "center",
                  lineHeight: 18,
                }}
              >
                Aquí verás logros, rachas y recordatorios
              </Text>
            </View>
          ) : (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
            >
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: Radius.lg,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  overflow: "hidden",
                }}
              >
                {filtered.map((n, idx) => {
                  const visual = kindVisual(n.kind, colors);
                  const isLast = idx === filtered.length - 1;
                  return (
                    <TouchableOpacity
                      key={n.id}
                      activeOpacity={n.actionRoute ? 0.7 : 1}
                      onPress={() => handlePressNotification(n)}
                      style={{
                        flexDirection: "row",
                        alignItems: "flex-start",
                        gap: 12,
                        padding: 14,
                        paddingLeft: n.read ? 14 : 11,
                        backgroundColor: n.read ? colors.surface : colors.bgApp,
                        borderLeftWidth: n.read ? 0 : 3,
                        borderLeftColor: colors.accent,
                        borderBottomWidth: isLast ? 0 : 1,
                        borderBottomColor: colors.border,
                      }}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          backgroundColor: visual.bg,
                          borderWidth: 1.5,
                          borderColor: colors.border,
                          justifyContent: "center",
                          alignItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Ionicons
                          name={visual.icon}
                          size={20}
                          color={visual.fg}
                        />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                          }}
                        >
                          <Text
                            numberOfLines={1}
                            style={{
                              flex: 1,
                              fontSize: 14,
                              fontWeight: "800",
                              color: colors.textPrimary,
                            }}
                          >
                            {n.title}
                          </Text>
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 6,
                              flexShrink: 0,
                            }}
                          >
                            {!n.read && (
                              <View
                                style={{
                                  width: 7,
                                  height: 7,
                                  borderRadius: 4,
                                  backgroundColor: colors.accent,
                                }}
                              />
                            )}
                            <Text
                              style={{
                                fontSize: 11,
                                fontWeight: "700",
                                color: colors.textSecondary,
                              }}
                            >
                              {timeAgo(n.createdAt)}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: "500",
                            color: colors.textSecondary,
                            marginTop: 3,
                            lineHeight: 16,
                          }}
                        >
                          {n.message}
                        </Text>
                        {n.actionRoute && (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 2,
                              marginTop: 6,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 11,
                                fontWeight: "800",
                                color: colors.primary,
                              }}
                            >
                              Ver
                            </Text>
                            <Ionicons
                              name="chevron-forward"
                              size={12}
                              color={colors.primary}
                            />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          )}

          {/* FOOTER */}
          {readCount > 0 && (
            <TouchableOpacity
              onPress={handleClearRead}
              style={{
                paddingVertical: 14,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "800",
                  color: colors.textSecondary,
                }}
              >
                Limpiar leídas ({readCount})
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};
