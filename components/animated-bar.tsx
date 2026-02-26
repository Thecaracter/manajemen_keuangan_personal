import React, { useEffect } from "react";
import { ViewStyle } from "react-native";
import Animated, {
    Easing,
    Extrapolate,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

interface AnimatedBarProps {
  width: number; // percentage value 0-100
  height?: number;
  backgroundColor?: string;
  borderRadius?: number;
  delay?: number;
  duration?: number;
  style?: ViewStyle;
}

export function AnimatedBar({
  width,
  height = 12,
  backgroundColor = "#10B981",
  borderRadius = 6,
  delay = 0,
  duration = 800,
  style,
}: AnimatedBarProps) {
  const animatedWidth = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      animatedWidth.value = withTiming(100, {
        duration,
        easing: Easing.out(Easing.cubic),
      });
    }, delay);
  }, [delay, duration]);

  const animatedStyle = useAnimatedStyle(() => {
    const calculatedWidth = interpolate(
      animatedWidth.value,
      [0, 100],
      [0, width],
      Extrapolate.CLAMP,
    );

    return {
      flex: calculatedWidth / 100,
    } as any;
  });

  return (
    <Animated.View
      style={[
        {
          height,
          overflow: "hidden",
        },
        animatedStyle,
        style,
      ]}
    >
      <Animated.View
        style={{
          flex: 1,
          backgroundColor,
          borderRadius,
          height,
        }}
      />
    </Animated.View>
  );
}
