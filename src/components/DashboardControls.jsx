import { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, ScrollView, View } from 'react-native';
import { Txt } from './ui';
import { Icon } from './Artwork';
import { colors, layout } from '../theme';

export function ClockSlider({ label, onActivate }) {
  const [width, setWidth] = useState(0);
  const [offset, setOffset] = useState(0);
  const travel = Math.max(0, width - 108);
  const activate = useRef(onActivate);
  activate.current = onActivate;
  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => setOffset(Math.min(travel, Math.max(0, g.dx))),
    onPanResponderRelease: (_, g) => {
      setOffset(0);
      if (travel && g.dx >= travel * 0.75) activate.current();
    },
    onPanResponderTerminate: () => setOffset(0),
  }), [travel]);
  return <View accessible accessibilityRole="button" accessibilityLabel={label} accessibilityHint="Slide right or double tap to activate"
    onAccessibilityTap={onActivate} accessibilityActions={[{name:'activate'}]}
    onAccessibilityAction={event => { if (event.nativeEvent.actionName === 'activate') onActivate(); }}
    onLayout={e => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}
    style={{ borderRadius: 32, backgroundColor: '#ffffff45', padding: 5 }}>
    <View pointerEvents="none" style={[layout.row, { transform: [{ translateX: offset }] }]}>
      <View style={{ width: 98, alignItems: 'center', paddingVertical: 10, borderRadius: 24, backgroundColor: 'white' }}>
        <Txt weight="semibold">{label}</Txt></View><Txt tone="white">»</Txt>
    </View>
  </View>;
}

export function ExpiryAlerts({ alerts, onSelect }) {
  const scroll = useRef(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const stride = Math.max(1, Math.round(width * 0.66));
  return <View onLayout={e => setWidth(e.nativeEvent.layout.width)} style={{gap: 8}}>
    {width > 0 && <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false}
      snapToInterval={stride} decelerationRate="fast" contentContainerStyle={{paddingRight: width - stride}}
      onScroll={e => setPage(Math.min(alerts.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / stride))))} scrollEventThrottle={32}>
      {alerts.map(document => <Pressable key={document.id} accessibilityRole="button" onPress={() => onSelect(document)}
        style={[layout.row, { width: stride - 10, marginRight: 10, backgroundColor: "#f0f0f5", borderRadius: 14, padding: 12 }]}>
        <Icon name="file_pdf" size={32} /><View><Txt size={11} tone={colors.secondary}>Expiry Alert</Txt><Txt weight="medium">{document.category}</Txt></View>
      </Pressable>)}
    </ScrollView>}
    <View style={[layout.row,{justifyContent:'center',gap:4}]}>{alerts.map((document,i) =>
      <Pressable key={document.id} accessibilityRole="button" accessibilityLabel={'Show '+document.category} hitSlop={5}
        onPress={() => scroll.current?.scrollTo({x:i*stride})}
        style={{width:page === i ? 18 : 10,height:4,borderRadius:2,backgroundColor:page === i ? colors.blue : '#cbd5e1'}} />)}</View>
  </View>;
}
