import React, { useEffect } from "react";
import { TextProps } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from "react-native-reanimated";

interface AnimatedNumberProps extends TextProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}

export function AnimatedNumber({
  value,
  duration = 1500,
  prefix = "",
  suffix = "",
  style,
  ...props
}: AnimatedNumberProps) {
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => {
    const roundedValue = Math.round(animatedValue.value);
    return {};
  });

  // Format number dengan thousand separator
  const formatCurrency = (num: number) => {
    return Math.round(num).toLocaleString("id-ID");
  };

  return (
    <Animated.Text {...props} style={[animatedStyle, style]} key={value}>
      {prefix}
      {formatCurrency(value)}
      {suffix}
    </Animated.Text>
  );
}
