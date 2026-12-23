import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { CalendarPicker } from '../components/CalendarPicker';
import { Icon } from '../components/Artwork';
import { RequestSheet } from '../components/RequestSheet';
import { Badge, Button, EmptyState, Page, Row, Txt } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
import { dateLabel, dayKey, duration, time, totalDuration, useNow } from '../utils';
export function AttendanceScreen() {
  const { punches, setRoute } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendar, setCalendar] = useState(false);
  const [changes, setChanges] = useState(false);
  const now = useNow();
  const records = punches.filter((punch) => dayKey(punch.clockIn) === dayKey(selectedDate));
  const first = records[0];
  const last = records[records.length - 1];
  const isToday = dayKey(selectedDate) === dayKey(now);
  const location = first?.location;
  return (
    <>
      <Page
        title="Attendance"
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Select attendance date"
            onPress={() => setCalendar(true)}
            style={{ padding: 12 }}
          >
            <Icon name="huge_calendar" color={colors.blue} />
          </Pressable>
        }
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setCalendar(true)}
          style={[layout.between, layout.card]}
        >
          <View style={{ gap: 5 }}>
            <Txt weight="bold" size={22}>
              {isToday ? 'Today' : selectedDate.toLocaleDateString([], { weekday: 'long' })}
            </Txt>
            <Txt tone={colors.secondary}>{dateLabel(selectedDate)}</Txt>
          </View>
          <Icon name="huge_calendar" color={colors.blue} />
        </Pressable>
        <View style={layout.between}>
          <View>
            <Txt tone={colors.secondary} size={13}>
              Clocked in
            </Txt>
            <Txt weight="bold" size={17}>
              {time(first?.clockIn)}
            </Txt>
          </View>
          <Badge>{duration(totalDuration(records, now))}</Badge>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt tone={colors.secondary} size={13}>
              Clocked Out
            </Txt>
            <Txt weight="bold" size={17}>
              {time(last?.clockOut)}
            </Txt>
          </View>
        </View>
        {!first ? (
          <>
            <EmptyState
              icon="huge_clock"
              title="No attendance recorded"
              description={
                isToday ? 'You have not clocked in yet today.' : 'No demo records for this date.'
              }
            />
            {isToday && !punches.some((punch) => !punch.clockOut) && (
              <Button title="Clock in" onPress={() => setRoute('clock-in')} />
            )}
          </>
        ) : (
          <View style={[layout.card, { gap: 0 }]}>
            <Row
              icon="huge_location"
              label="Location"
              value={
                location
                  ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
                  : 'Not captured'
              }
            />
            <Row icon="huge_wifi" label="Network Provider" value="Not validated in UI preview" />
            <Row icon="huge_smartphone" label="Device" value={`${Platform.OS} · Expo`} />
            <Row icon="huge_clock" label="Captured At" value={time(first.clockIn)} />
            <Row icon="huge_calendar" label="Shift" value="General Shift (09:00 – 18:00)" />
            <Row
              icon="huge_building"
              label="Work Site"
              value="Demo Office · location not validated"
            />
            <Row
              icon="huge_check_circle"
              label="Attendance Type"
              value="Demo Clock-In (local preview)"
            />
          </View>
        )}
        {records.length > 0 && (
          <View style={{ gap: 12 }}>
            <Txt weight="semibold" size={17}>
              Punch history
            </Txt>
            {records.map((punch) => (
              <View key={punch.id} style={layout.card}>
                <View style={layout.between}>
                  <Txt weight="medium">
                    {time(punch.clockIn)} → {time(punch.clockOut)}
                  </Txt>
                  <Badge>{punch.clockOut ? 'Completed' : 'Active'}</Badge>
                </View>
                <Txt tone={colors.secondary}>{duration(totalDuration([punch], now))}</Txt>
              </View>
            ))}
          </View>
        )}
        <Button title="Request Changes" variant="secondary" onPress={() => setChanges(true)} />
      </Page>
      {calendar && (
        <CalendarPicker
          visible
          value={selectedDate}
          onChange={setSelectedDate}
          onClose={() => setCalendar(false)}
          maxDate={new Date()}
        />
      )}
      {changes && (
        <RequestSheet kind="changes" date={selectedDate} onClose={() => setChanges(false)} />
      )}
    </>
  );
}
