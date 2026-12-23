import { useRef, useState } from 'react';
import {
  Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button, Sheet, Txt } from '../components/ui';
import { demoAccount, matchesDemoAccount } from '../data/demoAccount';
import { useApp } from '../state/AppContext';
import { colors, fonts } from '../theme';

export function SignInScreen({ onBack, initialEmail, onContinue }) {
  const { enterDemo } = useApp();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const passwordInput = useRef(null);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [help, setHelp] = useState('');

  function submit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      passwordInput.current?.focus();
      return;
    }
    if (!matchesDemoAccount(email, password)) {
      setError('Incorrect demo email or password. Tap Find Account for the test login.');
      return;
    }
    Keyboard.dismiss();
    setPassword('');
    onContinue(email.trim());
  }

  return (
    <View style={styles.screen} onAccessibilityEscape={onBack}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="blue" cx="50%" cy="0%" rx="115%" ry="43%">
              <Stop offset="0" stopColor="#0063c9" />
              <Stop offset={0.27} stopColor="#096aca" />
              <Stop offset={0.5} stopColor="#5292d7" />
              <Stop offset={0.8} stopColor="#e2edf8" />
              <Stop offset="1" stopColor="white" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#blue)" />
        </Svg>
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[
          styles.content, { paddingTop: insets.top + 12, paddingBottom: Math.max(24, insets.bottom) },
        ]}>
          <View style={{ height: Math.max(0, height * 0.45 - insets.top - 12) }} />
          <View style={styles.form}>
            <Text style={styles.title}>Sign in to Xentra People</Text>
            <Text style={styles.subtitle}>Enter your login Credentials</Text>
            <TextInput style={styles.input} accessibilityLabel="Email address"
              placeholder="Enter your email address" placeholderTextColor="#bdbdc3"
              value={email} onChangeText={(value) => { setEmail(value); setError(''); }}
              autoComplete="username" keyboardType="email-address" autoCorrect={false}
              autoCapitalize="none" returnKeyType="next" onSubmitEditing={() => passwordInput.current?.focus()} />
            <TextInput ref={passwordInput} style={[styles.input, styles.password]} accessibilityLabel="Password"
              placeholder="Enter Password" placeholderTextColor="#bdbdc3"
              value={password} onChangeText={(value) => { setPassword(value); setError(''); }}
              autoComplete="current-password" secureTextEntry autoCapitalize="none" autoCorrect={false}
              returnKeyType="go" onSubmitEditing={submit} />
            {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
            <View style={styles.links}>
              {['Find Account', 'Forgot Password?'].map((label) => (
                <Pressable key={label} accessibilityRole="button" hitSlop={8}
                  onPress={() => { Keyboard.dismiss(); setHelp(label); }}>
                  <Text style={styles.link}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable accessibilityRole="button" onPress={submit} style={styles.continue}>
              <Text style={styles.buttonText}>Continue</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Sheet visible={Boolean(help)} title={help} onClose={() => setHelp('')}>
        <Txt>{help === 'Find Account'
          ? `Demo email: ${demoAccount.email}\nPassword: ${demoAccount.password}`
          : 'Contact your company administrator to reset your password.'}</Txt>
        {help === 'Find Account' && <Button title="Explore demo" onPress={enterDemo} />}
        <Button title="Back to welcome" variant="secondary" onPress={onBack} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: '6%', alignItems: 'center' },
  form: { width: '100%', maxWidth: 460 },
  title: { marginHorizontal: 3, fontFamily: fonts.regular, fontSize: 18, lineHeight: 25, color: '#111' },
  subtitle: { marginHorizontal: 3, marginTop: 4, marginBottom: 29, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: '#858585' },
  input: { minHeight: 51, backgroundColor: '#f2f2f6', color: '#171719', borderRadius: 9, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 14 },
  password: { marginTop: 21 },
  links: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 3, marginTop: 19 },
  link: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.blue },
  continue: { alignSelf: 'center', marginTop: 36, width: 210, maxWidth: '100%', minHeight: 47, borderRadius: 24, backgroundColor: '#1c1c1e', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: 'white', fontFamily: fonts.medium, fontSize: 16 },
  error: { color: '#ad2222', marginTop: 8, fontFamily: fonts.regular },
});
