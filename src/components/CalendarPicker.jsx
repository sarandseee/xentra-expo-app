import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, layout } from '../theme';
import { dayKey } from '../utils';
import { Button, IconButton, Sheet, Txt } from './ui';
export function CalendarPicker({ visible, value, onChange, onClose, maxDate }) {
  // The parent mounts a fresh picker when opening it, starting on the selected month.
  const [month, setMonth] = useState(new Date(value.getFullYear(), value.getMonth(), 1));
  const firstWeekday = month.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (offset) => setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1));
  return (
    <Sheet visible={visible} title="Select date" onClose={onClose}>
      <View style={layout.between}>
        <IconButton icon="chevron_left" label="Previous month" onPress={() => move(-1)} />
        <Txt weight="semibold" size={17}>
          {month.toLocaleDateString([], { month: 'long', year: 'numeric' })}
        </Txt>
        <IconButton icon="chevron_right" label="Next month" onPress={() => move(1)} />
      </View>
      <View style={styles.grid}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, i) => (
          <View key={`label-${i}`} style={styles.cell}>
            <Txt tone={colors.muted} size={12}>
              {label}
            </Txt>
          </View>
        ))}
        {Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 }, (_, i) => {
          const day = i - firstWeekday + 1;
          const date = new Date(month.getFullYear(), month.getMonth(), day);
          const empty = day < 1 || day > daysInMonth;
          const disabled = empty || (!!maxDate && dayKey(date) > dayKey(maxDate));
          const selected = !empty && dayKey(date) === dayKey(value);
          return (
            <Pressable
              key={i}
              style={styles.cell}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={empty ? undefined : date.toLocaleDateString()}
              accessibilityState={{ disabled, selected }}
              onPress={() => {
                onChange(date);
                onClose();
              }}
            >
              <View style={[styles.day, selected && { backgroundColor: colors.blue }]}>
                <Txt tone={selected ? colors.white : disabled ? colors.muted : colors.ink}>
                  {empty ? '' : day}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Button
        title="Today"
        variant="secondary"
        onPress={() => {
          onChange(new Date());
          onClose();
        }}
      />
    </Sheet>
  );
}
const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285714%', height: 44, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
