import { useRef, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Artwork, Icon } from '../components/Artwork';
import { IconButton, Txt } from '../components/ui';
import { colors, layout } from '../theme';

const cards = ['black', 'purple', 'green'];

export function SitePassScreen() {
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardWidth = Math.min(width - 48, 400);
  // The original illustrations have a 400 × 200 viewBox.
  const cardHeight = cardWidth / 2;
  const cycle = offset => setIndex(current => (current + offset + cards.length) % cards.length);
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) =>
      Math.abs(gesture.dx) > 15 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      if (Math.abs(gesture.dx) > 35) cycle(gesture.dx < 0 ? 1 : -1);
    },
  })).current;

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 12) + 90 }]}>
      <View style={styles.heading}>
        <Txt size={23} weight="semibold">Site Passes</Txt>
        <View style={styles.badge}><Txt size={11} weight="medium" tone={colors.blue}>Coming soon</Txt></View>
      </View>

      <View style={styles.preview}>
        <View {...pan.panHandlers} style={{ width: cardWidth, height: cardHeight + 44 }}>
          {[2, 1, 0].map(offset => (
            <Pressable key={offset}
              accessible={offset === 0}
              importantForAccessibility={offset === 0 ? 'yes' : 'no-hide-descendants'}
              accessibilityRole="button"
              accessibilityLabel="Preview next site pass"
              onPress={() => cycle(1)}
              style={[styles.card, {
                width: cardWidth, height: cardHeight,
                top: offset * 14,
                transform: [{ scale: 1 - offset * 0.065 }, { rotate: offset * -4 + 'deg' }],
              }]}>
              <Artwork name={cards[(index + offset) % cards.length]} width={cardWidth} height={cardHeight} />
            </Pressable>
          ))}
        </View>
        <View style={styles.pagination}>
          <IconButton icon="chevron_left" label="Previous pass design" onPress={() => cycle(-1)} />
          <View style={styles.dots}>
            {cards.map((card, i) => (
              <Pressable key={card} onPress={() => setIndex(i)}
                accessibilityRole="button" accessibilityLabel={'Pass design ' + (i + 1)}
                accessibilityState={{ selected: index === i }} hitSlop={7}
                style={[styles.dot, index === i && styles.activeDot]} />
            ))}
          </View>
          <IconButton icon="chevron_right" label="Next pass design" onPress={() => cycle(1)} />
        </View>
        <Txt size={12} tone={colors.secondary}>{index + 1} of {cards.length}</Txt>
      </View>

      <View style={styles.description}>
        <Txt weight="semibold" size={22} style={styles.center}>Offline clock-in</Txt>
        <Txt size={14} tone={colors.secondary} style={styles.center}>
          Your workplace, one tap away. Access your site passes and clock in when offline once this feature is available.
        </Txt>
      </View>
      <View style={styles.info}>
        <View style={styles.infoIcon}><Icon name="huge_info_circle" size={20} color={colors.blue} /></View>
        <View style={layout.flex}>
          <Txt size={13} weight="medium">Site pass preview</Txt>
          <Txt size={12} tone={colors.secondary}>Sample passes for preview. Site access and offline attendance are coming soon.</Txt>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  content: { paddingHorizontal: 20, paddingTop: 18, gap: 23 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badge: { borderRadius: 18, backgroundColor: '#e9f3ff', paddingHorizontal: 11, paddingVertical: 5 },
  preview: { alignItems: 'center', gap: 4, paddingTop: 12 },
  card: { position: 'absolute', borderRadius: 17, overflow: 'hidden' },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#cbd5e1' },
  activeDot: { width: 19, backgroundColor: colors.blue },
  description: { alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  center: { textAlign: 'center' },
  info: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 16, backgroundColor: '#f0f0f5' },
  infoIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e1eeff' },
});
