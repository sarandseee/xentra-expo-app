import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, layout } from '../theme';
import { Icon } from './Artwork';
export function Txt({ weight = 'regular', tone = colors.ink, size = 14, style, ...props }) {
  return (
    <Text
      {...props}
      style={[
        { fontFamily: fonts[weight], color: tone, fontSize: size, lineHeight: size * 1.45 },
        style,
      ]}
    />
  );
}
export function Button({ title, onPress, variant = 'primary', disabled, loading, icon }) {
  const backgroundColor = {
    primary: colors.blue,
    secondary: colors.input,
    danger: colors.red,
    dark: colors.ink,
  }[variant];
  const tint = variant === 'secondary' ? colors.ink : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tint} />
      ) : (
        <>
          {icon && <Icon name={icon} color={tint} size={20} />}
          <Txt weight="semibold" size={15} tone={tint}>
            {title}
          </Txt>
        </>
      )}
    </Pressable>
  );
}
export function IconButton({ icon, onPress, label, color = colors.ink }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.5 : 1 }]}
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}
export function Field({ label, icon, trailing, style, ...props }) {
  return (
    <View style={{ gap: 7 }}>
      {label && (
        <Txt weight="medium" size={13}>
          {label}
        </Txt>
      )}
      <View style={[styles.field, props.multiline && { alignItems: 'flex-start' }]}>
        {icon && <Icon name={icon} color={colors.secondary} size={20} />}
        <TextInput
          accessibilityLabel={label ?? props.placeholder}
          placeholderTextColor={colors.muted}
          {...props}
          style={[
            styles.input,
            props.multiline && { minHeight: 90, textAlignVertical: 'top' },
            style,
          ]}
        />
        {trailing}
      </View>
    </View>
  );
}
export function Page({
  children,
  title,
  subtitle,
  onBack,
  action,
  bottomSpace = true,
  safeTop = false,
}) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView
      edges={safeTop ? ['top', 'left', 'right'] : ['left', 'right']}
      style={styles.safe}
    >
      {title && (
        <View style={styles.header}>
          {onBack && <IconButton icon="chevron_left" label="Go back" onPress={onBack} />}
          <View style={layout.flex}>
            <Txt size={24} weight="bold">
              {title}
            </Txt>
            {subtitle && (
              <Txt tone={colors.secondary} size={13}>
                {subtitle}
              </Txt>
            )}
          </View>
          {action}
        </View>
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.page,
          { paddingBottom: (bottomSpace ? 128 : 28) + insets.bottom },
        ]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Sheet({ visible, title, subtitle, onClose, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Dismiss dialog"
          accessibilityRole="button"
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
        >
          <View style={styles.handle} />
          <View style={layout.between}>
            <View style={layout.flex}>
              <Txt weight="bold" size={21}>
                {title}
              </Txt>
            </View>
            <IconButton icon="close_x" label="Close dialog" onPress={onClose} />
          </View>
          {subtitle && <Txt tone={colors.secondary}>{subtitle}</Txt>}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 18, paddingTop: 16, paddingBottom: 8 }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Badge({ children, color = colors.blue, background = colors.blueSoft }) {
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Txt weight="semibold" size={11} tone={color}>
        {children}
      </Txt>
    </View>
  );
}
export function Row({ icon, label, value, onPress, trailing }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.detailRow, { opacity: pressed && onPress ? 0.6 : 1 }]}
    >
      {icon && (
        <View style={styles.rowIcon}>
          <Icon name={icon} color={colors.secondary} />
        </View>
      )}
      <View style={layout.flex}>
        <Txt tone={colors.secondary} size={11} weight="medium">
          {label}
        </Txt>
        {value && (
          <Txt weight="medium" size={14} selectable={!onPress}>
            {value}
          </Txt>
        )}
      </View>
      {trailing ?? (onPress && <Icon name="chevron_right" color={colors.muted} size={16} />)}
    </Pressable>
  );
}
export function Notice({ children, error = false }) {
  return (
    <View style={[styles.notice, { backgroundColor: error ? colors.redSoft : colors.blueSoft }]}>
      <Icon name="huge_info_circle" color={error ? colors.red : colors.blue} size={18} />
      <Txt style={layout.flex} size={12} tone={error ? colors.red : colors.secondary}>
        {children}
      </Txt>
    </View>
  );
}
export function EmptyState({ title, description, icon = 'huge_document' }) {
  return (
    <View style={styles.empty}>
      <Icon name={icon} size={40} color={colors.muted} />
      <Txt weight="semibold" size={17}>
        {title}
      </Txt>
      <Txt tone={colors.secondary} style={{ textAlign: 'center' }}>
        {description}
      </Txt>
    </View>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  page: { padding: 16, gap: 20 },
  header: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  button: {
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.input,
    borderRadius: 14,
    paddingHorizontal: 15,
    minHeight: 54,
    gap: 12,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 15,
  },
  overlay: { flex: 1, backgroundColor: '#0D172666', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowIcon: { width: 30, alignItems: 'center' },
  notice: { padding: 13, borderRadius: 13, flexDirection: 'row', gap: 9, alignItems: 'flex-start' },
  empty: {
    padding: 28,
    gap: 12,
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: colors.input,
  },
});
