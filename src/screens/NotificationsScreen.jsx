import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Artwork';
import { Txt } from '../components/ui';
import { useApp } from '../state/AppContext';

const notifications = [
  {
    id: 'leave-approved',
    title: 'Your Leave Request Approved!',
    detail: 'Approved by Dinesh VC',
    time: '09:45 am',
    icon: 'doc_badge',
  },
  {
    id: 'policy-updated',
    title: 'App Policy updated',
    detail: 'Check it out the new policy of Xentra People',
    time: '10:15 pm',
    icon: 'xentra_splash_logo',
  },
];

export function NotificationsScreen() {
  const { setRoute } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) }]}>
      <Pressable accessibilityRole="button" onPress={() => setRoute(null)} style={styles.back}>
        <Icon name="chevron_left" size={15} color="#858585" />
        <Txt tone="#858585" size={14}>Back</Txt>
      </Pressable>
      <View style={styles.heading}>
        <Txt size={21} tone="#101010">Notifications</Txt>
        <Txt size={17} tone="#858585">Recent notifications history</Txt>
      </View>
      <View style={styles.history}>
        <Txt size={14} tone="#101010" style={styles.date}>19 Tue, Jan</Txt>
        {notifications.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={[styles.icon, item.id === 'policy-updated' && styles.logo]}>
              <Icon name={item.icon} size={26} {...(item.id === 'leave-approved' ? { color: '#0062cc' } : {})} />
            </View>
            <View style={styles.details}>
              <Txt size={16} tone="#101010">{item.title}</Txt>
              <Txt size={14} tone="#858585">{item.detail}</Txt>
              <Txt size={12} tone="#858585" style={styles.time}>{item.time}</Txt>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  content: { paddingHorizontal: 16, paddingTop: 18 },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 24, backgroundColor: '#f0f0f5', minHeight: 34 },
  heading: { marginTop: 22, gap: 2 },
  history: { marginTop: 30, gap: 18 },
  date: { marginLeft: 7, marginBottom: -9 },
  card: { backgroundColor: '#f0f0f5', borderRadius: 15, padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#cfe5ff', alignItems: 'center', justifyContent: 'center' },
  logo: { borderRadius: 10, backgroundColor: 'white' },
  details: { flex: 1, minWidth: 0, gap: 2 },
  time: { textAlign: 'right' },
});
