import { useRef, useState } from 'react';
import { Alert, Image, Modal, PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Icon } from './Artwork';
import { Txt } from './ui';
import { layout } from '../theme';

const initialCrop = { left: 0.09, top: 0.09, right: 0.91, bottom: 0.91 };
const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const filters = ['Original', 'Bright', 'Cool'];
const limit = 50 * 1024 * 1024;

function CropGuide({ crop, onChange, width, height }) {
  return <View pointerEvents="box-none" style={[StyleSheet.absoluteFillObject, { width, height }]}>
    <View pointerEvents="none" style={[styles.outline, {
      left: crop.left * width, top: crop.top * height,
      width: (crop.right - crop.left) * width, height: (crop.bottom - crop.top) * height,
    }]} />
    {corners.map(corner => <CropHandle key={corner} corner={corner} crop={crop} onChange={onChange} width={width} height={height} />)}
  </View>;
}
function CropHandle({ corner, crop, onChange, width, height }) {
  const latest = useRef({ crop, onChange, width, height });
  latest.current = { crop, onChange, width, height };
  const start = useRef(crop);
  const [vertical, horizontal] = corner.split('-');
  const responder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { start.current = latest.current.crop; },
    onPanResponderMove: (_, gesture) => {
      const { width, height, onChange } = latest.current;
      const old = start.current;
      const x = old[horizontal] + gesture.dx / width;
      const y = old[vertical] + gesture.dy / height;
      onChange({ ...old,
        [horizontal]: horizontal === 'left' ? Math.max(0, Math.min(old.right - 0.15, x)) : Math.min(1, Math.max(old.left + 0.15, x)),
        [vertical]: vertical === 'top' ? Math.max(0, Math.min(old.bottom - 0.15, y)) : Math.min(1, Math.max(old.top + 0.15, y)),
      });
    },
  })).current;
  return <View {...responder.panHandlers} style={[styles.handle, { left: crop[horizontal] * width - 18, top: crop[vertical] * height - 18 }]}><View style={styles.dot} /></View>;
}

export function DocumentScanner({ onClose, onComplete }) {
  const [pages, setPages] = useState([]);
  const [draft, setDraft] = useState(null);
  const [screen, setScreen] = useState('capture');
  const [index, setIndex] = useState(0);
  const [replacing, setReplacing] = useState(null);
  const [adjust, setAdjust] = useState(true);
  const [busy, setBusy] = useState(false);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const active = screen === 'confirm' ? draft : pages[index];
  const last = pages[pages.length - 1];
  const displayed = active || last;
  const rotation = displayed?.rotation ?? 0;
  const sideways = rotation % 180 !== 0;
  const naturalWidth = sideways ? displayed?.height : displayed?.width;
  const naturalHeight = sideways ? displayed?.width : displayed?.height;
  const ratio = Math.min(frame.width / (naturalWidth || 1), frame.height / (naturalHeight || 1));
  const width = naturalWidth * ratio || 0;
  const height = naturalHeight * ratio || 0;

  async function capture(replaceIndex = null, gallery = false) {
    if (busy) return;
    setBusy(true);
    try {
      if (!gallery && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        Alert.alert('Camera permission required', 'Allow camera access to capture your document.');
        return;
      }
      const options = { mediaTypes: ['images'], quality: 1 };
      const result = gallery ? await ImagePicker.launchImageLibraryAsync(options) : await ImagePicker.launchCameraAsync(options);
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.fileSize > limit) { Alert.alert('File too large', 'Choose an image up to 50 MB.'); return; }
      setReplacing(replaceIndex);
      setDraft({ ...asset, crop: { ...initialCrop }, rotation: 0, filter: 'Original' });
      setAdjust(true);
      setScreen('confirm');
    } catch {
      Alert.alert('Unable to capture document', 'Please try again.');
    } finally { setBusy(false); }
  }
  function updatePage(change) {
    if (screen === 'confirm') setDraft(current => ({ ...current, ...change }));
    else setPages(current => current.map((page, i) => i === index ? { ...page, ...change } : page));
  }
  function keep() {
    const next = replacing === null ? [...pages, draft] : pages.map((page, i) => i === replacing ? draft : page);
    if (next.reduce((sum, page) => sum + (page.fileSize || 0), 0) > limit) {
      Alert.alert('Scan too large', 'Keep the combined document size under 50 MB.');
      return;
    }
    setPages(next); setIndex(replacing ?? next.length - 1); setDraft(null);
    setScreen(replacing === null ? 'capture' : 'review'); setReplacing(null);
  }
  function back() {
    if (busy) return;
    if (screen === 'review') { setScreen('capture'); return; }
    if (screen === 'confirm') { setDraft(null); setScreen(replacing === null ? 'capture' : 'review'); setReplacing(null); return; }
    if (pages.length) Alert.alert('Discard scan?', 'Your captured pages will be discarded.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Discard', style: 'destructive', onPress: onClose }]);
    else onClose();
  }
  function removePage() {
    const next = pages.filter((_, i) => i !== index);
    setPages(next); setIndex(Math.max(0, Math.min(index, next.length - 1)));
    if (!next.length) setScreen('capture');
  }
  function complete() {
    if (!pages.length || busy) return;
    onComplete({ fileName: 'Scanned document (' + pages.length + ' ' + (pages.length === 1 ? 'page' : 'pages') + ')',
      fileSize: pages.reduce((sum, page) => sum + (page.fileSize || 0), 0), pages });
  }
  const captureScreen = screen === 'capture';
  return <Modal visible animationType="slide" onRequestClose={back} statusBarTranslucent>
    <SafeAreaView style={[styles.screen, captureScreen && styles.captureScreen]}>
      <View style={styles.header}>
        <Pressable style={styles.lightButton} onPress={screen === 'confirm' ? () => capture(replacing) : back} disabled={busy} accessibilityRole="button">
          <Txt size={13} tone="#555">{screen === 'confirm' ? 'Retake' : '‹ Back'}</Txt>
        </Pressable>
        {screen === 'review' && <Txt size={13}>{index + 1} of {pages.length}</Txt>}
        <Pressable style={[styles.darkButton, captureScreen && !pages.length && { opacity: 0.4 }]} disabled={busy || (captureScreen && !pages.length)} onPress={captureScreen ? complete : screen === 'confirm' ? keep : () => capture(index)} accessibilityRole="button">
          <Txt tone="white" size={13}>{captureScreen ? 'Continue' : screen === 'confirm' ? 'Keep' : 'Retake'}</Txt>
        </Pressable>
      </View>
      {captureScreen && <View style={styles.hint}><Txt tone="white" size={12}>{pages.length ? 'Ready to capture another page' : 'Position document in the camera'}</Txt></View>}
      <View style={styles.frame} onLayout={event => setFrame(event.nativeEvent.layout)}>
        {displayed && width > 0 && height > 0 ? <View style={{ width, height }}>
          <View style={styles.imageClip}>
            <Image source={{ uri: displayed.uri }} resizeMode="contain" style={{ width: sideways ? height : width, height: sideways ? width : height, transform: [{ rotate: rotation + 'deg' }] }} />
            {displayed.filter !== 'Original' && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: displayed.filter === 'Bright' ? '#ffffff25' : '#87b7ff20' }]} />}
          </View>
          {!captureScreen && adjust && <CropGuide crop={displayed.crop} width={width} height={height} onChange={crop => updatePage({ crop })} />}
        </View> : <View style={styles.placeholder}><Icon name="nav_scan" size={70} color="white" /><Txt tone="white" style={{ textAlign: 'center' }}>Tap the shutter to open the camera</Txt></View>}
      </View>
      {captureScreen ? <View style={styles.captureFooter}>
        <View style={[layout.row, { justifyContent: 'center' }]}>
          <Pressable style={styles.cameraOption} accessibilityRole="button" onPress={() => capture(null, true)} disabled={busy}><Icon name="huge_gallery" color="white" size={16} /><Txt tone="white" size={12}>Choose Photo</Txt></Pressable>
          <Pressable style={styles.cameraOption} accessibilityRole="button" onPress={() => { if (pages.length) { setIndex(pages.length - 1); setAdjust(true); setScreen('review'); } }} disabled={!pages.length}><Txt tone="white" size={12}>Review {pages.length} pages</Txt></Pressable>
        </View>
        <View style={styles.shutterRow}>
          <Pressable style={styles.thumbnail} disabled={!pages.length} onPress={() => { setIndex(pages.length - 1); setAdjust(true); setScreen('review'); }} accessibilityRole="button" accessibilityLabel="Review scanned pages">
            {last && <><Image source={{ uri: last.uri }} style={styles.thumbnailImage} /><View style={styles.count}><Txt size={11} tone="white">{pages.length}</Txt></View></>}
          </Pressable>
          <Pressable disabled={busy} onPress={() => capture()} style={styles.shutter} accessibilityRole="button" accessibilityLabel="Capture document"><View style={styles.shutterInner} /></Pressable>
          <View style={styles.thumbnail} />
        </View>
      </View> : screen === 'review' ? <View style={styles.reviewFooter}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
          {pages.map((page, pageIndex) => <Pressable key={pageIndex} onPress={() => { setIndex(pageIndex); setAdjust(true); }} accessibilityRole="button" accessibilityLabel={'Page ' + (pageIndex + 1)} style={[styles.pageThumb, index === pageIndex && { borderColor: '#007aff' }]}><Image source={{ uri: page.uri }} style={styles.thumbnailImage} /></Pressable>)}
        </ScrollView>
        <View style={styles.tools}>
          {[['Rotate', 'refresh', () => updatePage({ rotation: (rotation + 90) % 360, crop: { ...initialCrop } })],
            ['Filter', 'huge_eye', () => updatePage({ filter: filters[(filters.indexOf(active.filter) + 1) % filters.length] })],
            ['Adjust', 'nav_scan', () => setAdjust(value => !value)],
            ['Delete', 'close_x', () => Alert.alert('Delete page?', '', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: removePage }])],
          ].map(([label, icon, action]) => <Pressable key={label} onPress={action} accessibilityRole="button" style={styles.tool}><View style={styles.toolIcon}><Icon name={icon === 'refresh' ? 'sort_date' : icon} size={21} /></View><Txt size={12}>{label}</Txt></Pressable>)}
        </View>
        <Txt tone="#858585" size={10} style={{ textAlign: 'center' }}>Filter: {active?.filter} · Adjustments saved with original pages</Txt>
      </View> : <View style={styles.confirmFooter}><Txt tone="#888" size={12} style={{ textAlign: 'center' }}>Drag the blue corners to adjust the document edges.</Txt></View>}
    </SafeAreaView>
  </Modal>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  captureScreen: { backgroundColor: '#79a09e' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, minHeight: 80 },
  lightButton: { backgroundColor: '#f0f0f5', borderRadius: 30, paddingHorizontal: 17, paddingVertical: 9 },
  darkButton: { backgroundColor: '#1b1c1e', borderRadius: 30, paddingHorizontal: 19, paddingVertical: 9 },
  hint: { alignSelf: 'center', borderRadius: 30, backgroundColor: '#0005', paddingHorizontal: 25, paddingVertical: 8, marginBottom: 8 },
  frame: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#8baca9', overflow: 'hidden' },
  imageClip: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  outline: { position: 'absolute', borderColor: '#007aff', borderWidth: 2, backgroundColor: '#007aff12' },
  handle: { position: 'absolute', width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#007aff' },
  placeholder: { alignItems: 'center', gap: 20, padding: 30 },
  captureFooter: { padding: 16, gap: 12 },
  cameraOption: { borderRadius: 22, borderWidth: 1, borderColor: '#ffffff60', padding: 9, flexDirection: 'row', alignItems: 'center', gap: 5 },
  shutterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', minHeight: 100 },
  shutter: { width: 88, height: 88, borderRadius: 44, borderWidth: 1, borderColor: 'white', padding: 8 },
  shutterInner: { flex: 1, borderRadius: 40, backgroundColor: 'white' },
  thumbnail: { width: 48, height: 62 },
  thumbnailImage: { width: '100%', height: '100%', resizeMode: 'cover', borderRadius: 3 },
  count: { position: 'absolute', bottom: -5, right: -6, paddingHorizontal: 6, borderRadius: 12, backgroundColor: '#007aff' },
  confirmFooter: { minHeight: 100, justifyContent: 'center', padding: 16 },
  reviewFooter: { paddingVertical: 14, gap: 12 },
  pageThumb: { width: 38, height: 50, borderWidth: 2, borderColor: 'transparent', borderRadius: 5, overflow: 'hidden' },
  tools: { flexDirection: 'row', justifyContent: 'space-evenly' },
  tool: { alignItems: 'center', gap: 5 },
  toolIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f5' },
});
