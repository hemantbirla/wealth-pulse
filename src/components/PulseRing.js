import { View, Text, TextInput, StyleSheet, Dimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useEffect } from "react";
import { colors, typography } from "../theme/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
// RN's <Text> can't have its children animated directly by Reanimated —
// there's no native prop for "text content" on Text. The standard
// workaround (from Reanimated's own docs) is to animate a non-editable
// TextInput's `value` prop instead, styled to look identical to plain text.
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const SCREEN_WIDTH = Dimensions.get("window").width;
const SIZE = Math.min(220, SCREEN_WIDTH - 140);
const STROKE_WIDTH = 16;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// The seam isn't really about hitting exactly 100% — it's that
// strokeLinecap="round" puts a rounded cap at BOTH the start and end
// of the visible arc. At high scores those two caps sit almost on top
// of each other at the 12-o'clock mark, and two overlapping round
// shapes read as a pinch rather than a smooth curve. Reserving a real
// gap (roughly 1.5x the stroke width) guarantees visible daylight
// between the two caps at all times, however high the score gets.
const MIN_GAP = STROKE_WIDTH * 1.5;
const MAX_VISIBLE_FRACTION = (CIRCUMFERENCE - MIN_GAP) / CIRCUMFERENCE;

export default function PulseRing({
  score = 0,
  color = colors.lime,
  label = "",
}) {
  const progress = useSharedValue(0);
  const displayScore = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(score / 100, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    displayScore.value = withTiming(score, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  }, [score]);

  const animatedProps = useAnimatedProps(() => {
    const visualProgress = Math.min(progress.value, MAX_VISIBLE_FRACTION);
    return {
      strokeDashoffset: CIRCUMFERENCE * (1 - visualProgress),
    };
  });

  const animatedTextProps = useAnimatedProps(() => ({
    text: String(Math.round(displayScore.value)),
    // defaultValue is required by TextInput's native prop typing even
    // though `text` (via animatedProps) is what actually drives content.
    defaultValue: String(Math.round(displayScore.value)),
  }));

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.surfaceBorder}
          strokeWidth={STROKE_WIDTH}
          fill="none"
        />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={color}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          animatedProps={animatedProps}
          rotation={-90}
          originX={SIZE / 2}
          originY={SIZE / 2}
        />
      </Svg>
      <View style={styles.centerText} pointerEvents="none">
        <AnimatedTextInput
          style={styles.score}
          editable={false}
          animatedProps={animatedTextProps}
          underlineColorAndroid="transparent"
        />
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: {
    position: "absolute",
    alignItems: "center",
  },
  score: {
    ...typography.hero,
    fontSize: 48,
    color: colors.textPrimary,
    padding: 0,
    textAlign: "center",
    // Remove all TextInput chrome so it reads as plain text, not a field.
    borderWidth: 0,
    backgroundColor: "transparent",
  },
  label: {
    ...typography.captionMedium,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
