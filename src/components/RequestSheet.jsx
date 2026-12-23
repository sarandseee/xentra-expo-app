import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { colors, layout } from '../theme';
import { dateLabel } from '../utils';
import { CalendarPicker } from './CalendarPicker';
import { Badge, Button, Field, Notice, Sheet, Txt } from './ui';
export function RequestSheet({ kind, date = new Date(), onClose }) {
  const [selectedDate, setDate] = useState(date);
  const [showCalendar, setShowCalendar] = useState(false);
  const [type, setType] = useState(kind === 'overtime' ? 'Post-Shift OT' : 'Time Correction');
  const [start, setStart] = useState(kind === 'overtime' ? '18:00' : '09:00');
  const [end, setEnd] = useState(kind === 'overtime' ? '21:00' : '18:00');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const submit = () => {
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!validTime.test(start) || !validTime.test(end)) {
      setError('Enter times in 24-hour HH:MM format.');
      return;
    }
    if (start === end) {
      setError('Start and end time must be different.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Please add a reason with at least 5 characters.');
      return;
    }
    Alert.alert(
      'Preview complete',
      'The form is valid. No request was sent; backend submission is not connected.',
    );
    onClose();
  };
  return (
    <>
      <Sheet
        visible={!showCalendar}
        title={kind === 'overtime' ? 'Request Overtime (OT)' : 'Request Changes'}
        onClose={onClose}
        subtitle={
          kind === 'overtime'
            ? 'Submit an overtime request for supervisor approval'
            : 'Request an attendance correction'
        }
      >
        <Notice>Demo form. Requests are not sent to your company.</Notice>
        <Pressable
          onPress={() => setShowCalendar(true)}
          accessibilityRole="button"
          accessibilityLabel="Change request date"
          style={layout.card}
        >
          <Txt size={12} tone={colors.secondary}>
            {kind === 'overtime' ? 'Overtime Date' : 'Attendance Date'}
          </Txt>
          <Txt weight="semibold">{dateLabel(selectedDate)}</Txt>
        </Pressable>
        <>
          <Txt weight="semibold">
            {kind === 'overtime' ? 'Overtime Type' : 'Reason / Change Type'}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(kind === 'overtime'
              ? ['Post-Shift OT', 'Pre-Shift OT', 'Weekend OT', 'Holiday OT']
              : ['Time Correction', 'Missed Clock-In', 'Missed Clock-Out', 'Work From Home']
            ).map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ selected: type === item }}
                onPress={() => setType(item)}
              >
                <Badge
                  color={type === item ? colors.white : colors.secondary}
                  background={type === item ? colors.blue : colors.input}
                >
                  {item}
                </Badge>
              </Pressable>
            ))}
          </View>
          <View style={layout.row}>
            <View style={layout.flex}>
              <Field
                label={kind === 'overtime' ? 'Start Time (24h)' : 'Requested In Time (24h)'}
                value={start}
                onChangeText={setStart}
                placeholder="09:00"
                maxLength={5}
              />
            </View>
            <View style={layout.flex}>
              <Field
                label={kind === 'overtime' ? 'End Time (24h)' : 'Requested Out Time (24h)'}
                value={end}
                onChangeText={setEnd}
                placeholder="18:00"
                maxLength={5}
              />
            </View>
          </View>
        </>
        <Field
          label={kind === 'overtime' ? 'Reason / Project Description' : 'What needs to be changed?'}
          value={reason}
          onChangeText={(value) => {
            setReason(value);
            setError('');
          }}
          multiline
          placeholder="Describe your request..."
          maxLength={1000}
        />
        {error !== '' && <Notice error>{error}</Notice>}
        <Button
          title={kind === 'overtime' ? 'Preview OT Request' : 'Preview Change Request'}
          onPress={submit}
        />
      </Sheet>
      {showCalendar && (
        <CalendarPicker
          visible
          value={selectedDate}
          onChange={setDate}
          onClose={() => setShowCalendar(false)}
        />
      )}
    </>
  );
}
