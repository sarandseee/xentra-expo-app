import { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Artwork';
import { Button, Field, Txt } from './ui';
import { colors, layout } from '../theme';

function displayDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ExpiryPopup({ document, onClose, onUpdate }) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('summary');
  const [replacement, setReplacement] = useState(null);
  const [expiryDate, setExpiryDate] = useState('');
  const rows = [
    ['Document Type', document.category],
    ['File Size', document.sizeKB + 'kb'],
    ['Updated on', displayDate(document.updatedAt)],
    ['Updated by', document.updatedBy],
    ['Expiry date', displayDate(document.expiryDate)],
  ];
  function close() {
    if (mode !== 'summary') setMode('summary');
    else onClose();
  }
  async function share() {
    try {
      await Share.share({ title: document.name, message: [document.name, ...rows.map(([label, value]) => label + ': ' + value)].join('\n') });
    } catch {
      Alert.alert('Unable to share document details', 'Please try again.');
    }
  }
  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (!result.canceled) setReplacement(result.assets[0]);
    } catch {
      Alert.alert('Unable to select image', 'Please try again.');
    }
  }
  function update() {
    const parsed = new Date(expiryDate + 'T00:00:00');
    if (!replacement || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate) || Number.isNaN(parsed.getTime()) ||
        parsed.getFullYear() !== Number(expiryDate.slice(0, 4)) ||
        parsed.getMonth() + 1 !== Number(expiryDate.slice(5, 7)) ||
        parsed.getDate() !== Number(expiryDate.slice(8, 10)) || parsed <= new Date()) {
      Alert.alert('Check renewal details', 'Choose a renewed document image and enter a future expiry date (YYYY-MM-DD).');
      return;
    }
    onUpdate({ ...document, name: replacement.fileName || 'renewed-document.jpg', uri: replacement.uri,
      sizeKB: Math.round((replacement.fileSize ?? 0) / 1024), expiryDate,
      updatedAt: new Date().toISOString().slice(0, 10), updatedBy: 'You (demo)' });
    setReplacement(null);
    setMode('summary');
  }
  return (
    <Modal transparent visible animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View style={[styles.overlay, { paddingTop: insets.top + 10, paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Dismiss expiry alert" />
        <View style={styles.card} accessibilityViewIsModal>
          <View style={layout.between}>
            <Txt size={17}>{mode === 'update' ? 'Update Document' : mode === 'view' ? 'Document Preview' : 'Expiry Alert'}</Txt>
            <Pressable onPress={close} style={styles.close} accessibilityRole="button" accessibilityLabel="Close"><Icon name="close_x" color="#909090" size={16} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {mode === 'summary' ? <>
              <View style={styles.document}>
                <View style={styles.thumbnail}>
                  {document.uri ? <Image source={{ uri: document.uri }} style={StyleSheet.absoluteFillObject} /> : <Icon name="file_pdf" size={42} />}
                </View>
                <View style={layout.flex}>
                  <Txt size={12} tone="#909090">{document.name}</Txt>
                  <Txt size={15}>{document.category}</Txt>
                  <Txt size={11} tone="#909090">Uploaded {displayDate(document.updatedAt)}</Txt>
                </View>
              </View>
              <Txt style={{ textAlign: 'center' }}>Summary</Txt>
              {rows.map(([label, value]) => <View key={label} style={styles.row}>
                <Txt size={13} tone="#909090" style={styles.label}>{label}</Txt>
                <Txt tone="#909090">:</Txt><Txt size={13} style={layout.flex}>{value}</Txt>
              </View>)}
              <View style={styles.actions}>
                {[['Share', 'route_arrow', share], ['Download', 'download', () => Alert.alert('Download', 'The demo has no downloadable PDF. Secure document storage will be connected with the backend.')], ['View', 'huge_document', () => setMode('view')]].map(([label, icon, action]) =>
                  <Pressable key={label} style={styles.action} accessibilityRole="button" onPress={action}><Icon name={icon} size={17} /><Txt size={12}>{label}</Txt></Pressable>
                )}
              </View>
              <Pressable onPress={() => { setExpiryDate(''); setReplacement(null); setMode('update'); }} accessibilityRole="button" style={styles.update}><Txt size={16} tone="white" weight="medium">Update Document</Txt></Pressable>
              <Txt size={11} tone="#909090" style={{ textAlign: 'center' }}>Note: Update document after renewal physically</Txt>
            </> : mode === 'view' ? <>
              {document.uri ? <Image source={{ uri: document.uri }} style={{ width: '100%', height: 320 }} resizeMode="contain" /> : <View style={styles.preview}><Icon name="file_pdf" size={64} /><Txt>{document.name}</Txt><Txt tone={colors.secondary}>Sample document preview. No PDF is attached to the demo.</Txt></View>}
              <Button title="Back to summary" variant="secondary" onPress={close} />
            </> : <>
              <Txt tone={colors.secondary}>Select an image of your renewed {document.category.toLowerCase()}. Changes are for this dashboard preview.</Txt>
              <Button title={replacement ? 'Change document image' : 'Choose document image'} variant="secondary" onPress={choosePhoto} />
              {replacement && <Image source={{ uri: replacement.uri }} style={{ width: '100%', height: 180 }} resizeMode="contain" />}
              <Field label="New expiry date" placeholder="YYYY-MM-DD" value={expiryDate} onChangeText={setExpiryDate} maxLength={10} />
              <Button title="Update Document" variant="dark" onPress={update} />
            </>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.40)', justifyContent: 'flex-end', paddingHorizontal: 14 },
  card: { maxHeight: '100%', width: '100%', maxWidth: 480, alignSelf: 'center', borderRadius: 24, backgroundColor: 'white', padding: 14 },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#f0f0f5', alignItems: 'center', justifyContent: 'center' },
  body: { paddingTop: 28, paddingBottom: 14, gap: 16 },
  document: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#f0f0f5', padding: 8, borderRadius: 14 },
  thumbnail: { width: 70, height: 70, borderRadius: 10, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 4 },
  label: { flex: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 15, paddingVertical: 15, backgroundColor: '#f0f0f5', gap: 3 },
  update: { alignSelf: 'center', borderRadius: 30, paddingHorizontal: 32, paddingVertical: 12, backgroundColor: '#19191b', marginTop: 10 },
  preview: { alignItems: 'center', padding: 24, gap: 14, backgroundColor: colors.input, borderRadius: 12 },
});
