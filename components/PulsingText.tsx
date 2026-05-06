import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Theme } from '@/constants/theme';

interface Props {
  text: string;
  fontSize?: number;
}

export function PulsingText({ text, fontSize = 24 }: Props) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: 500 }),
        withTiming(1, { duration: 500 }),
      ),
      -1,
      false,
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.Text
      style={[
        {
          fontFamily: Theme.fontDisplay,
          color: Theme.accent,
          fontSize,
          letterSpacing: 2,
        },
        animStyle,
      ]}
    >
      {text.toUpperCase()}
    </Animated.Text>
  );
}
