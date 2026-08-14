import { View, Text, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { colors, typography } from "../theme/theme";

// One row: a colored label, a live percentage, and a slider.
// This component knows nothing about the other two sliders or the
// 100% constraint — that logic lives one level up in the parent,
// which is the right split: this component just displays a value
// and reports drags, the parent owns the business rule.
export default function AllocationSlider({
  label,
  color,
  desc,
  value,
  onChange,
}) {
  return (
    <View style={styles.row}>
      <View style={styles.headerRow}>
        <View style={styles.labelGroup}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <View>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.desc}>{desc}</Text>
          </View>
        </View>
        <Text style={[styles.value, { color }]}>{Math.round(value)}%</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={100}
        step={1}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={color}
        maximumTrackTintColor={colors.surfaceBorder}
        thumbTintColor={color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 18 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  labelGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { ...typography.bodyMedium, color: colors.textPrimary },
  desc: { ...typography.caption, color: colors.textTertiary },
  value: { ...typography.h2 },
  slider: { width: "100%", height: 36 },
});
