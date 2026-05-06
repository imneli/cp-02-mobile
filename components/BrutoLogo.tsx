import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { Theme } from '@/constants/theme';

const BARS = [3,1,2,1,4,1,1,2,3,1,2,1,1,3,2,1,4,1,2,1,1,2,3,1,2,1,1,4,2,1,3,1,2,1,1];

function DecorativeBarcode({ color = Theme.accent, opacity = 1 }: { color?: string; opacity?: number }) {
  const rects: { x: number; width: number }[] = [];
  let x = 0;
  BARS.forEach((w, i) => {
    if (i % 2 === 0) rects.push({ x, width: w * 2 });
    x += w * 2;
  });
  const totalWidth = x;
  return (
    <Svg width={totalWidth} height={20} opacity={opacity}>
      {rects.map((r, i) => (
        <Rect key={i} x={r.x} y={0} width={r.width} height={20} fill={color} />
      ))}
    </Svg>
  );
}

interface Props {
  size?: 'sm' | 'lg';
}

export function BrutoLogo({ size = 'sm' }: Props) {
  const isLg = size === 'lg';
  return (
    <View style={styles.container}>
      <Text style={[styles.wordmark, isLg ? styles.wordmarkLg : styles.wordmarkSm]}>
        BRUTO
      </Text>
      {isLg && (
        <View style={styles.barcode}>
          <DecorativeBarcode />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  wordmark: {
    fontFamily: Theme.fontDisplay,
    color: Theme.accent,
    letterSpacing: 2,
  },
  wordmarkSm: {
    fontSize: 24,
  },
  wordmarkLg: {
    fontSize: 72,
  },
  barcode: {
    opacity: 1,
  },
});
