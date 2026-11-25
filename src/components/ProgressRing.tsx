import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../hooks/useStyles";

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
}

export const ProgressRing = ({
  percentage,
  size = 96,
  strokeWidth = 8,
  label,
  sublabel,
  color,
}: ProgressRingProps) => {
  const { colors } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safePercentage = Math.max(0, Math.min(100, percentage));
  const dashOffset = circumference - (circumference * safePercentage) / 100;
  const ringColor = color || colors.primary;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </Svg>
      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontSize: size * 0.24,
            fontWeight: "900",
            color: colors.textPrimary,
            lineHeight: size * 0.28,
          }}
        >
          {label ?? `${Math.round(safePercentage)}%`}
        </Text>
        {sublabel && (
          <Text
            style={{
              fontSize: size * 0.1,
              fontWeight: "700",
              color: colors.textSecondary,
              marginTop: 2,
              letterSpacing: 0.3,
            }}
          >
            {sublabel}
          </Text>
        )}
      </View>
    </View>
  );
};
