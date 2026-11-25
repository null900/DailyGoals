import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import { useStyles, useTheme } from "../hooks/useStyles";
import { parseTime24h } from "../utils/notifications";

interface TimePickerFieldProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

const buildDateFromValue = (raw?: string): Date => {
  const d = new Date();
  const parsed = parseTime24h(raw);
  if (parsed) {
    d.setHours(parsed.hour, parsed.minute, 0, 0);
  } else {
    d.setHours(9, 0, 0, 0);
  }
  return d;
};

const formatTime24 = (d: Date): string => {
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const formatReadable12And24 = (parsed: {
  hour: number;
  minute: number;
  normalized: string;
}): string => {
  const period = parsed.hour >= 12 ? "PM" : "AM";
  const h12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;
  const minStr = String(parsed.minute).padStart(2, "0");
  return `${h12}:${minStr} ${period}  ·  ${parsed.normalized} hrs`;
};

export const TimePickerField = ({ value, onChange }: TimePickerFieldProps) => {
  const s = useStyles();
  const { colors } = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  const parsed = parseTime24h(value);
  const isPM = parsed ? parsed.hour >= 12 : false;

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === "android") setShowPicker(false);
    if (event.type === "dismissed") {
      setShowPicker(false);
      return;
    }
    if (date && !isNaN(date.getTime())) {
      onChange(formatTime24(date));
      if (Platform.OS === "ios") setShowPicker(false);
    }
  };

  const togglePeriod = (targetPM: boolean) => {
    if (!parsed) return;
    let nextHour = parsed.hour;
    if (targetPM && nextHour < 12) nextHour += 12;
    if (!targetPM && nextHour >= 12) nextHour -= 12;
    const normalized = `${String(nextHour).padStart(2, "0")}:${String(
      parsed.minute,
    ).padStart(2, "0")}`;
    onChange(normalized);
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <TouchableOpacity
          style={[
            s.input,
            {
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            },
          ]}
          onPress={() => setShowPicker(true)}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons
              name={isPM ? "moon-outline" : "sunny-outline"}
              size={18}
              color={parsed ? colors.primary : colors.textSecondary}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: parsed ? colors.textPrimary : colors.textSecondary,
              }}
            >
              {parsed ? formatReadable12And24(parsed) : "Seleccionar hora"}
            </Text>
          </View>
          <Ionicons
            name="chevron-down"
            size={16}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Botón rápido AM / PM */}
        {parsed && (
          <View
            style={{
              flexDirection: "row",
              borderRadius: 10,
              overflow: "hidden",
              borderWidth: 1.5,
              borderColor: colors.border,
            }}
          >
            <TouchableOpacity
              onPress={() => togglePeriod(false)}
              style={{
                paddingHorizontal: 9,
                paddingVertical: 10,
                backgroundColor: !isPM ? colors.primary : colors.bgApp,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "900",
                  color: !isPM ? "#FFF" : colors.textSecondary,
                }}
              >
                AM
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => togglePeriod(true)}
              style={{
                paddingHorizontal: 9,
                paddingVertical: 10,
                backgroundColor: isPM ? colors.primary : colors.bgApp,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "900",
                  color: isPM ? "#FFF" : colors.textSecondary,
                }}
              >
                PM
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {parsed && (
          <TouchableOpacity
            style={[
              s.btnIcon,
              {
                width: 40,
                height: 40,
                backgroundColor: colors.dangerLight,
                borderColor: colors.danger + "50",
              },
            ]}
            onPress={() => onChange(undefined)}
          >
            <Ionicons name="close" size={18} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>

      {showPicker && (
        <DateTimePicker
          value={buildDateFromValue(parsed?.normalized)}
          mode="time"
          is24Hour={false}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleChange}
        />
      )}
    </View>
  );
};
