import { useRef, useState } from 'react';
import {
  Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/Artwork';
import { useApp } from '../state/AppContext';
import { fonts } from '../theme';

import { demoAccount } from '../data/demoAccount';

export function OtpScreen({ onBack }) {
  const { enterDemo } = useApp();
  const input = useRef(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function verify() {
    if (code.length !== 6) {
      setError('Enter all 6 digits.');
      input.current?.focus();
      return;
    }
    if (code !== demoAccount.otp) {
      setError('For this preview, use 123456.');
      return;
    }
    Keyboard.dismiss();
    enterDemo();
  }

  function resend() {
    setCode('');
    setError('');
    Alert.alert('Demo verification', 'Use 123456 for this preview. Email delivery will be available when the backend is connected.');
  }

  return (
    <SafeAreaView style={styles.screen} onAccessibilityEscape={onBack}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.back}>
            <Icon name="chevron_left" size={12} color="#808080" />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <View style={styles.form}>
            <Text style={styles.title}>Verify with OTP</Text>
            <Text style={styles.subtitle}>Enter the 6 digit code sent to your email</Text>
            <TextInput ref={input} autoFocus value={code} onChangeText={(value) => {
              setCode(value.replace(/[^0-9]/g, '').slice(0, 6));
              setError('');
            }} accessibilityLabel="6 digit verification code" placeholder="Enter OTP"
              placeholderTextColor="#c4c4c9" keyboardType="number-pad" textContentType="oneTimeCode"
              returnKeyType="done" onSubmitEditing={verify} style={styles.input} />
            {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
            <View style={styles.resendRow}>
              <Text style={styles.muted}>Not Received?</Text>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={resend}>
                <Text style={styles.muted}>Resend</Text>
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" onPress={verify} style={styles.button}>
              <Text style={styles.buttonText}>Continue</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  flex: { flex: 1 },
  content: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 24 },
  back: { alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 3 },
  backText: { fontFamily: fonts.regular, fontSize: 12, color: '#808080' },
  form: { alignSelf: 'center', width: '92%', maxWidth: 460, marginTop: 52 },
  title: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 25, color: '#111' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, marginTop: 4, color: '#808080' },
  input: { marginTop: 26, minHeight: 51, borderRadius: 9, textAlign: 'center', backgroundColor: '#f2f2f6', color: '#171719', fontFamily: fonts.regular, fontSize: 14 },
  resendRow: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' },
  muted: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: '#808080' },
  error: { marginTop: 8, fontFamily: fonts.regular, color: '#ad2222' },
  button: { alignSelf: 'center', marginTop: 25, width: 210, maxWidth: '100%', minHeight: 47, borderRadius: 24, backgroundColor: '#1c1c1e', alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.medium, fontSize: 16, color: 'white' },
});
