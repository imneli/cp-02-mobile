// Compat shim — unused template components still reference Colors
export const Colors = {
  light: { text: '#FFFFFF', background: '#000000', tint: '#D4FF00', icon: '#555555', tabIconDefault: '#555555', tabIconSelected: '#D4FF00' },
  dark:  { text: '#FFFFFF', background: '#000000', tint: '#D4FF00', icon: '#555555', tabIconDefault: '#555555', tabIconSelected: '#D4FF00' },
} as const;

export const Theme = {
  background: '#000000',
  surface: '#111111',
  accent: '#D4FF00',
  text: '#FFFFFF',
  textMuted: '#555555',
  border: '#333333',
  danger: '#FF2020',
  fontDisplay: 'BebasNeue_400Regular',
  fontBody: 'SpaceGrotesk_500Medium',
  fontBodyBold: 'SpaceGrotesk_700Bold',
} as const;
