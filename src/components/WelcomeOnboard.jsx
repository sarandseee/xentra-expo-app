import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Txt } from './ui';
import { colors, layout } from '../theme';

export function WelcomeOnboard({ employee, onDismiss }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const company = employee.company.id === 'dort' ? 'Dort Asia' : employee.company.name;
  const initials = employee.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  return <SafeAreaView style={styles.overlay} accessibilityViewIsModal>
      <View style={styles.card} accessibilityViewIsModal>
        <ScrollView contentContainerStyle={styles.body} alwaysBounceVertical={false}>
          <View style={layout.row}>
            <View style={styles.avatar}>
              {employee.photoUri && !photoFailed
                ? <Image source={{ uri: employee.photoUri }} style={styles.photo} onError={() => setPhotoFailed(true)} />
                : <Txt size={28} weight="bold" tone={colors.blue}>{initials}</Txt>}
              <View accessible accessibilityLabel={company} style={styles.logo}><Txt size={10} weight="bold" tone={colors.blueDark} style={styles.center}>{employee.company.id === 'dort' ? 'dort\nasia' : company.slice(0, 2).toUpperCase()}</Txt></View>
            </View>
            <View style={layout.flex}><Txt tone={colors.blue} weight="semibold">Welcome Onboard!</Txt>
              <Txt weight="bold" size={20}>{employee.name}</Txt><Txt size={13} tone={colors.secondary}>{employee.role}</Txt></View>
          </View>
          <View style={styles.divider} />
          <Txt weight="medium" style={styles.center}>Welcome Note</Txt>
          <Txt size={13} tone={colors.secondary} style={styles.center}>{'Welcome aboard! We are thrilled to have you join our team and bring your unique skills and fresh energy to the table. As you settle into your new role, remember that everyone here is rooting for your success and ready to help you whenever you need a hand. Take your time getting to know the crew, exploring our workflow, and making yourself at home\nwe can\'t wait to see all the amazing things we\'ll achieve together! 🙌'}</Txt>
          <Txt weight="bold" style={{ textAlign: 'right' }}>-{company}</Txt>
          <Pressable accessibilityRole="button" onPress={onDismiss} style={styles.start}><Txt weight="semibold" tone="white">Let's Start</Txt></Pressable>
        </ScrollView>
      </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 10, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(0,0,0,.46)', padding: 10 },
  card: { backgroundColor: 'white', width: '100%', maxWidth: 460, maxHeight: '96%', borderRadius: 22, overflow: 'hidden' },
  body: { padding: 18, gap: 14 }, center: { textAlign: 'center' },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#e9f3ff', alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  photo: { width: 84, height: 84, borderRadius: 42 },
  logo: { position: 'absolute', bottom: -4, right: -4, width: 38, height: 38, borderRadius: 19, backgroundColor: 'white', borderWidth: 1, borderColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  divider: { borderWidth: 1, borderStyle: 'dotted', borderColor: '#dadde2', marginVertical: 8 },
  start: { alignSelf: 'center', borderRadius: 30, backgroundColor: '#19191c', paddingVertical: 13, width: '60%', alignItems: 'center', marginVertical: 10 },
});
