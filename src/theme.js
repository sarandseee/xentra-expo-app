import { StyleSheet } from 'react-native';
export const colors = {
  blue: '#007AFF',
  blueDark: '#0062CC',
  blueLight: '#E5F1FF',
  blueSoft: '#EFF6FF',
  white: '#FFFFFF',
  input: '#F5F7FA',
  segment: '#F1F3F6',
  ink: '#0D1726',
  secondary: '#64748B',
  muted: '#94A3B8',
  border: '#EBF0F5',
  red: '#EF4444',
  green: '#10B981',
  greenSoft: '#ECFDF5',
  redSoft: '#FEF2F2',
};
export const fonts = {
  regular: 'SFProRegular',
  medium: 'SFProMedium',
  semibold: 'SFProSemibold',
  bold: 'SFProBold',
};
export const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  stack: { gap: 16 },
  flex: { flex: 1 },
  card: { padding: 18, borderRadius: 22, backgroundColor: colors.input, gap: 16 },
  divider: { height: 1, backgroundColor: colors.border },
  centered: { alignItems: 'center', justifyContent: 'center' },
});
