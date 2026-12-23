import { Alert, Image, Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Artwork';
import { Txt } from './ui';
import { colors, layout } from '../theme';
import { time } from '../utils';

export function AttendancePopup({ activity, employee, onClose }) {
  const insets = useSafeAreaInsets();
  const { punch, at, detail, title } = activity;
  const isClockOut = title === 'Clocked out';
  const date = new Date(at);
  const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const proof = punch.photoUri;
  const rows = [
    [isClockOut ? 'Clock out date' : 'Clock in date', date.toLocaleDateString('en-GB')],
    ['Time', time(at)],
    ['Manager', employee.manager ?? 'Unassigned'],
    ['Status', 'Valid'],
    [isClockOut ? 'Clock out type' : 'Clock in type', proof ? 'Photo Proof' : 'Demo attendance'],
  ];
  async function shareSummary() {
    try {
      await Share.share({ title: 'Attendance summary', message: [title, employee.name, detail, ...rows.map(([label, value]) => label + ': ' + value)].join('\n') });
    } catch {
      Alert.alert('Unable to share attendance', 'Please try again.');
    }
  }
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.overlay, { paddingBottom: Math.max(insets.bottom, 10), paddingTop: insets.top + 10 }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Dismiss attendance" />
        <View style={styles.card} accessibilityViewIsModal>
          <View style={layout.between}>
            <Txt size={17} weight="medium">Attendance</Txt>
            <Pressable style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close attendance">
              <Icon name="close_x" color={colors.secondary} size={16} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <View style={layout.row}>
              <View style={styles.proof}>
                {proof ? <Image source={{ uri: proof }} style={StyleSheet.absoluteFillObject} resizeMode="cover" /> : <Icon name="huge_camera" color={colors.secondary} size={30} />}
                <View style={styles.proofLabel}><Txt tone="white" size={10}>{proof ? 'Proof Image' : 'No proof image'}</Txt></View>
              </View>
              <View style={layout.flex}>
                <Txt size={12} tone="#999">{day}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 5 }}>
                  <Txt size={17} weight="semibold">{time(at)}</Txt>
                  <Txt size={12} tone="#00b859">{isClockOut ? 'Completed' : 'Recorded'}</Txt>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 }}>
                  <Icon name="huge_location" size={15} color="#909090" /><Txt size={12} tone="#909090">Site</Txt>
                </View>
                <Txt>{detail}</Txt>
              </View>
            </View>
            <View style={styles.divider} />
            <Txt style={{ textAlign: 'center' }}>Summary</Txt>
            {rows.map(([label, value]) => <View key={label} style={styles.summaryRow}>
              <Txt size={13} tone="#909090" style={styles.label}>{label}</Txt>
              <Txt tone="#909090">:</Txt>
              <Txt size={13} style={layout.flex} tone={label === 'Status' ? '#00b859' : colors.ink}>{value}</Txt>
            </View>)}
            <View style={styles.actions}>
              <Pressable style={styles.action} onPress={shareSummary} accessibilityRole="button"><Icon name="route_arrow" size={17} /><Txt size={13}>Share</Txt></Pressable>
              <Pressable style={styles.action} onPress={shareSummary} accessibilityRole="button" accessibilityHint="Opens export options for the attendance summary"><Icon name="download" size={17} /><Txt size={13}>Download</Txt></Pressable>
            </View>
            <Txt size={11} tone="#909090" style={{ textAlign: 'center' }}>Note: if there any mistakes ask your admin to fix it</Txt>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.40)', justifyContent: 'flex-end', paddingHorizontal: 10 },
  card: { maxHeight: '100%', width: '100%', maxWidth: 480, alignSelf: 'center', borderRadius: 24, backgroundColor: 'white', padding: 16 },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#f0f0f5', alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 6, paddingTop: 12, paddingBottom: 14, gap: 16 },
  proof: { width: 83, height: 110, borderRadius: 9, backgroundColor: '#f0f0f5', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  proofLabel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#0009', alignItems: 'center', padding: 4 },
  divider: { borderBottomWidth: 1, borderColor: '#d9dce6', borderStyle: 'dashed', marginTop: 5 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 3 },
  label: { flex: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 4 },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#f0f0f5', paddingHorizontal: 19, paddingVertical: 14, borderRadius: 15 },
});
