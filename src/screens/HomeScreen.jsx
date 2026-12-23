import { ExpiryPopup } from '../components/ExpiryPopup';
import { ClockSlider, ExpiryAlerts } from '../components/DashboardControls';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Artwork, Icon } from '../components/Artwork';
import { AttendancePopup } from '../components/AttendancePopup';
import { RequestSheet } from '../components/RequestSheet';
import { IconButton, Txt } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
import { dayKey, time, useNow } from '../utils';
export function HomeScreen() {
  const { employee, punches, setRoute, selectTab, clockOut } = useApp();
  const [expiryDocuments, setExpiryDocuments] = useState(() => ['Passport', 'Work permit', 'Site pass'].map((category, index) => ({
    id: 'expiry-' + index, category, name: employee.name.toLowerCase().replace(/\s+/g, '-') + '-' + category.toLowerCase().replace(/\s+/g, '-') + '-2016-26.pdf',
    sizeKB: 250, updatedAt: '2026-11-19', updatedBy: 'Dinesh VC', expiryDate: '2026-01-12',
  })));
  const [selectedExpiry, setSelectedExpiry] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [requestOT, setRequestOT] = useState(false);

  const now = useNow();
  const today = punches.filter((punch) => dayKey(punch.clockIn) === dayKey(now));
  const active = punches.some((punch) => !punch.clockOut);
  const activities = punches.flatMap(punch => [
    { id: punch.id + '-in', title: 'Clocked in', detail: punch.siteName ?? 'Nang Yang entry 1', punch, at: punch.clockIn, icon: 'route_arrow', color: '#16803d', background: '#e4f5e9' },
    ...(punch.clockOut ? [{ id: punch.id + '-out', title: 'Clocked out', detail: punch.siteName ?? 'Nang Yang entry 1', punch, at: punch.clockOut, icon: 'logout', color: '#ba6515', background: '#fff1df' }] : []),
  ]).sort((a, b) => b.at - a.at);
  if (employee.company.id === 'dort') {
    const earlier = new Date(now);
    earlier.setDate(earlier.getDate() - 2);
    activities.push(
      { id: 'absence', title: 'Absent', detail: 'Sick Leave', at: earlier.setHours(9, 30), icon: 'huge_calendar', color: '#c83232', background: '#ffd9d9' },
      { id: 'document', title: 'Document updated', detail: 'Passport', at: earlier.setHours(11, 30), icon: 'doc_passport', color: '#006acb', background: '#d8ebff' },
    );
    activities.sort((a, b) => b.at - a.at);
  }
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const handleClockAction = () => {
    if (active)
      Alert.alert('Clock out of the demo?', 'This updates the preview only.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clock Out', style: 'destructive', onPress: clockOut },
      ]);
    else setRoute('clock-in');
  };
  return (
    <>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={styles.clockCard}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}><Artwork name="attendance" height={248} /></View>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:'rgba(0,52,120,.16)'}]} />
          <View style={layout.between}>
            <View style={layout.flex}><Txt size={13} tone="white">{greeting}!</Txt>
              <Txt size={21} weight="semibold" tone="white">{employee.name}</Txt></View>
            <View><IconButton icon="huge_bell" color="white" label="Notifications" onPress={() => setRoute('notifications')} />
              <View pointerEvents="none" style={styles.badge}><Txt size={9} tone="white">1</Txt></View></View>
          </View>
          <ClockSlider label={active ? 'Clock Out' : today.length ? 'Resume' : 'Clock in'} onActivate={handleClockAction} />
        </View>
        <View style={styles.content}>
          <ExpiryAlerts alerts={expiryDocuments} onSelect={setSelectedExpiry} />
          <Txt weight="medium">Quick Actions</Txt>
          <View style={styles.actions}>
            {[
              { art: 'leave', title: 'Apply Leave', detail: 'Apply, track and manage your leave requests', message: 'Annual leave balance: 8 days. Last request: 1 day, approved.' },
              { art: 'payslip', title: 'Your Pay slip', detail: 'Manage your pay slip over the period', message: 'Sample monthly payslip: gross ₹45,000, deductions ₹3,000, net ₹42,000.' },
            ].map(item => <Pressable key={item.art} accessibilityRole="button" style={styles.wideAction} onPress={() => item.art === 'leave' ? setRoute('leave') : Alert.alert(item.title, item.message)}>
              <View style={layout.flex}><Txt weight="medium" size={12}>{item.title} ›</Txt><Txt size={10} tone={colors.secondary}>{item.detail}</Txt></View>
              <Artwork name={item.art} width={48} height={45} />
            </Pressable>)}
          </View>
          <View style={styles.actions}>
            {[
              { title: 'Sites', icon: 'huge_location', action: () => selectTab('Sitepass') },
              { title: 'Docs', icon: 'doc_passport', action: () => setRoute('documents') },
              { title: 'Timesheet', icon: 'huge_calendar', action: () => selectTab('Attendance') },
              { title: 'Requests', icon: 'route_arrow', action: () => setRequestOT(true) },
            ].map(item => <Pressable key={item.title} accessibilityRole="button" onPress={item.action} style={styles.action}>
              <Icon name={item.icon} size={22} /><Txt size={11}>{item.title}</Txt>
              {item.title === 'Requests' && <View style={styles.requestBadge}><Txt size={10} tone="white">9+</Txt></View>}
            </Pressable>)}
          </View>
          <Txt weight="medium" style={{ marginTop: 22 }}>Recent Activities</Txt>
          {activities.length === 0 && <Txt tone={colors.secondary}>No recent activities</Txt>}
          {activities.map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => item.punch ? setSelectedActivity(item) : item.id === 'document' ? setRoute('documents') : selectTab('Attendance')} style={styles.activity}>
            <View style={[styles.activityIcon, { backgroundColor: item.background }]}><Icon name={item.icon} color={item.color} size={20} /></View>
            <View style={layout.flex}><Txt weight="medium" size={13}>{item.title}</Txt><Txt size={11} tone={colors.secondary}>{item.detail}</Txt></View>
            <View style={{ alignItems: 'flex-end' }}><Txt size={11} tone={colors.secondary}>{new Date(item.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</Txt><Txt size={11} tone={colors.secondary}>{time(item.at)}</Txt></View>
          </Pressable>)}
        </View>
      </ScrollView>
      {selectedExpiry && <ExpiryPopup document={selectedExpiry} onClose={() => setSelectedExpiry(null)} onUpdate={document => {
        setExpiryDocuments(current => current.map(item => item.id === document.id ? document : item));
        setSelectedExpiry(document);
      }} />}
      {selectedActivity && <AttendancePopup activity={selectedActivity} employee={employee} onClose={() => setSelectedActivity(null)} />}
      {requestOT && <RequestSheet kind="overtime" onClose={() => setRequestOT(false)} />}
    </>
  );
}
const styles = StyleSheet.create({
  clockCard: {
    minHeight: 242,
    padding: 12,
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#1264bb',
    justifyContent: 'space-between',
  },
  badge: { position: 'absolute', right: 3, top: 2, borderRadius: 8, minWidth: 14, alignItems: 'center', backgroundColor: '#d62828' },
  content: { paddingHorizontal: 16, paddingTop: 30, gap: 10 },
  wideAction: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#f0f0f5", borderRadius: 15, padding: 12, minHeight: 64 },
  requestBadge: { position: "absolute", top: -7, right: -4, backgroundColor: "#ef1010", borderRadius: 14, padding: 4 },
  activity: { flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 9 },
  activityIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: 'row', gap: 10 },
  action: {
    flex: 1,
    minWidth: 0,
    borderRadius: 18,
    padding: 10,
    backgroundColor: "#f0f0f5",
    alignItems: 'center',
    gap: 4,
  },
});
