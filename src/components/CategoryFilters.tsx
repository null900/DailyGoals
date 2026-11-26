import { Alert, ScrollView, Text, TouchableOpacity } from "react-native";
import type { UiIconName } from "../constants/habitUiIcons";
import { useTheme } from "../hooks/useStyles";
import { UiIcon } from "./UiIcon";

interface CategoryFiltersProps {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
  onDeleteCategory?: (cat: string) => void;
}

const CATEGORY_ICONS: Record<string, UiIconName> = {
  Todos: "layers" as UiIconName,
  Salud: "milestone",
  Estudio: "journal",
  Productividad: "plan",
};

export const CategoryFilters = ({
  categories,
  selected,
  onSelect,
  onDeleteCategory,
}: CategoryFiltersProps) => {
  const { colors } = useTheme();

  const getIcon = (cat: string): UiIconName => {
    return CATEGORY_ICONS[cat] ?? "layers";
  };

  const handleLongPress = (cat: string) => {
    if (cat === "Todos" || !onDeleteCategory) return;
    // Evitar borrar la única categoría disponible (además de "Todos")
    if (categories.length <= 2) {
      Alert.alert(
        "No se puede eliminar",
        "Debes conservar al menos una categoría activa.",
      );
      return;
    }

    Alert.alert(
      "Eliminar categoría",
      `¿Eliminar "${cat}"? Los hábitos que la usen se moverán a otra categoría disponible.`,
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

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 16 }}
      style={{ marginBottom: 16 }}
    >
      {categories.map((cat) => {
        const isActive = cat === selected;
        const iconName = getIcon(cat);
        return (
          <TouchableOpacity
            key={cat}
            onPress={() => onSelect(cat)}
            onLongPress={() => handleLongPress(cat)}
            delayLongPress={450}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 12,
              marginRight: 8,
              backgroundColor: isActive ? colors.primary : colors.surface,
              borderWidth: 1.5,
              borderColor: isActive ? colors.primaryDark : colors.border,
              shadowColor: isActive ? colors.primary : "transparent",
              shadowOpacity: isActive ? 0.3 : 0,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 2 },
              elevation: isActive ? 3 : 0,
            }}
          >
            <UiIcon
              name={iconName}
              size={13}
              color={isActive ? colors.onPrimary : colors.textSecondary}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "800",
                color: isActive ? colors.onPrimary : colors.textSecondary,
              }}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};
