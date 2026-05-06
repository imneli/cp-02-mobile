import { Pressable, StyleSheet, Text } from 'react-native';

import { Theme } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  fullWidth?: boolean;
}

export function Button({ label, onPress, variant = 'primary', fullWidth = true }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        variant === 'primary' && (pressed ? styles.primaryPressed : styles.primary),
        variant === 'secondary' && (pressed ? styles.secondaryPressed : styles.secondary),
        variant === 'danger' && (pressed ? styles.dangerPressed : styles.danger),
      ]}
    >
      {({ pressed }) => (
        <Text
          style={[
            styles.label,
            variant === 'primary' && (pressed ? styles.labelPrimaryPressed : styles.labelPrimary),
            variant === 'secondary' && styles.labelSecondary,
            variant === 'danger' && styles.labelDanger,
          ]}
        >
          {label.toUpperCase()}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderRadius: 0,
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: Theme.accent,
  },
  primaryPressed: {
    backgroundColor: Theme.background,
    borderWidth: 2,
    borderColor: Theme.accent,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Theme.accent,
  },
  secondaryPressed: {
    backgroundColor: Theme.accent,
  },
  danger: {
    backgroundColor: Theme.danger,
  },
  dangerPressed: {
    backgroundColor: Theme.background,
    borderWidth: 2,
    borderColor: Theme.danger,
  },
  label: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 14,
    letterSpacing: 1,
  },
  labelPrimary: {
    color: Theme.background,
  },
  labelPrimaryPressed: {
    color: Theme.accent,
  },
  labelSecondary: {
    color: Theme.accent,
  },
  labelDanger: {
    color: Theme.text,
  },
});
