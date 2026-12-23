import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import { CalendarPicker } from '../components/CalendarPicker';
import { dayKey } from '../utils';
import { DocumentScanner } from '../components/DocumentScanner';
import { Icon } from '../components/Artwork';
import { Button, Field, Txt } from '../components/ui';
import { useApp } from '../state/AppContext';
import { layout } from '../theme';

const sampleLeaves = [
  { id: '1', type: 'Sick Leave', start: '2026-01-12', end: '2026-01-15', reason: 'Suffering from high fever and throat infection; doctor advised two days of complete rest at home.', paid: true, status: 'Approved' },
  { id: '2', type: 'Sick Leave', start: '2025-01-31', end: '2025-02-02', reason: 'Medical recovery', paid: true, status: 'Approved' },
  { id: '3', type: 'Sick Leave', start: '2024-12-31', end: '2025-01-04', reason: 'Medical leave', paid: false, status: 'Approved' },
];
const balances = [
  { label: 'Medical Leave', used: 3, total: 6, color: '#00b86c', icon: 'huge_building' },
  { label: 'Annual Leave', used: 25, total: 30, color: '#ff234f', icon: 'huge_calendar' },
  { label: 'Others', used: 0, total: 12, color: '#007aff', icon: 'doc_badge' },
];
const filters = ['All', 'Paid leave', 'Unpaid leave'];
const types = ['Sick Leave', 'Annual Leave', 'Other Leave'];
const dateText = value => new Date(value + 'T00:00:00').toLocaleDateString('en-GB');
const shortDate = value => new Date(value + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', weekday: 'short', month: 'short' });
const days = record => Math.round((Date.parse(record.end) - Date.parse(record.start)) / 86400000) + 1;
function validDate(value) {
  const date = new Date(value + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function LeaveScreen() {
  const { employee, setRoute, leaveRecords, setLeaveRecords } = useApp();
  const company = employee.company.id;
  const records = leaveRecords[company] ?? sampleLeaves;
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [descending, setDescending] = useState(true);
  const [mode, setMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [requestPage, setRequestPage] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [dateField, setDateField] = useState(null);
  const [draftFiles, setDraftFiles] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [type, setType] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');
  const [paid, setPaid] = useState(true);
  const [busy, setBusy] = useState(false);
  const selected = records.find(record => record.id === selectedId);
  const filtered = records.filter(record =>
    (filter === 'All' || record.paid === (filter === 'Paid leave')) &&
    (record.type + ' ' + record.status + ' ' + record.reason).toLowerCase().includes(search.trim().toLowerCase())
  ).sort((a, b) => descending ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start));
  function changeRecords(change) {
    setLeaveRecords(current => ({ ...current, [company]: change(current[company] ?? sampleLeaves) }));
  }
  function close() {
    if (busy) return;
    if (mode === 'files') { setMode('upload'); return; }
    if (mode === 'verify') { setPendingFiles([]); setMode('upload'); return; }
    if (mode === 'success') { setMode(null); return; }
    if (mode === 'upload' && pendingFiles.length) { setMode('verify'); return; }
    setMode(mode === 'upload' && !requestPage ? 'details' : null);
  }
  function apply() {
    if (!type || !validDate(start) || !validDate(end) || end < start || !reason.trim()) {
      Alert.alert('Check leave details', 'Choose a leave type, valid dates and a reason.');
      return;
    }
    const record = { id: String(Date.now()), type, start, end, reason: reason.trim(), paid, status: 'Pending', attachments: draftFiles, attachment: draftFiles[0] };
    changeRecords(current => [record, ...current]);
    setFilter('All'); setSearch(''); setMode(null); setSubmitted(true);
  }
  function stageFiles(files) {
    const pages = files.flatMap(file => file.pages ? file.pages.map((page, index) => ({
      ...page, fileName: page.fileName ?? 'Scanned-page-' + (index + 1) + '.jpg',
    })) : [file]);
    const existing = requestPage ? draftFiles : (selected?.attachments ?? (selected?.attachment ? [selected.attachment] : []));
    if ([...existing, ...pendingFiles, ...pages].reduce((sum, file) => sum + (file.fileSize ?? 0), 0) > 50 * 1024 * 1024) {
      Alert.alert('File too large', 'Total attachments must be under 50 MB.');
      setMode('upload');
      return;
    }
    setPendingFiles(current => [...current, ...pages]);
    setMode('verify');
  }
  function confirmUploads() {
    if (!pendingFiles.length) return;
    if (requestPage) {
      setDraftFiles(current => [...current, ...pendingFiles]);
      setMode(null);
    } else {
      changeRecords(current => current.map(record => {
        if (record.id !== selectedId) return record;
        const attachments = [...(record.attachments ?? (record.attachment ? [record.attachment] : [])), ...pendingFiles];
        return { ...record, attachments, attachment: attachments[0] };
      }));
      setMode('success');
    }
    setPendingFiles([]);
  }
  async function selectImage() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsMultipleSelection: true });
      if (!result.canceled) stageFiles(result.assets.map((file, index) => ({ ...file, fileName: file.fileName ?? 'leave-attachment-' + (index + 1) + '.jpg' })));
    } catch {
      Alert.alert('Unable to select attachment', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    try {
      await Share.share({ message: [selected.type, selected.status, dateText(selected.start) + ' – ' + dateText(selected.end), selected.reason].join('\n') });
    } catch { Alert.alert('Unable to share leave request'); }
  }
  const approved = records.filter(record => record.status === 'Approved');
  const paidDays = approved.filter(record => record.paid).reduce((sum, record) => sum + days(record), 0);
  const unpaidDays = approved.filter(record => !record.paid).reduce((sum, record) => sum + days(record), 0);
  if (submitted) return <View style={[styles.screen, styles.submitted]}>
    <SuccessContent title="Your leave has been submitted successfully" detail="Your request is saved in this demo session for approval preview." onHome={() => setRoute(null)} />
  </View>;
  return <>
    {requestPage ? <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 15, paddingBottom: insets.bottom + 24, gap: 13 }}>
        <Pressable style={[styles.back, { alignSelf: 'flex-start' }]} accessibilityRole="button" onPress={() => { setRequestPage(false); setDraftFiles([]); }}><Icon name="chevron_left" size={14} color="#888" /><Txt size={12} tone="#888">Back</Txt></Pressable>
        <View style={{ marginTop: 38, marginBottom: 5 }}><Txt size={19}>Request leave</Txt><Txt size={15} tone="#888">Fill the below details to request</Txt></View>
        <Pressable style={styles.formControl} onPress={() => setMode('type')} accessibilityRole="button"><Txt tone={type ? '#111' : '#aaa'}>{type || 'Choose Leave Type'}</Txt><Txt tone="#888">⌄</Txt></Pressable>
        <View style={styles.horizontal}>{[['start', start], ['end', end]].map(([field, value]) => <Pressable key={field} style={[styles.formControl, layout.flex]} onPress={() => setDateField(field)} accessibilityRole="button" accessibilityLabel={field + ' date'}><Txt size={13} tone={value ? '#111' : '#aaa'}>{value ? shortDate(value) : 'Select date'}</Txt><Icon name="chevron_right" size={13} color="#888" /></Pressable>)}</View>
        <View style={styles.reasonBox}><TextInput multiline maxLength={100} value={reason} onChangeText={setReason} placeholder="Enter your reason" placeholderTextColor="#aaa" style={styles.reasonInput} /><Txt size={10} tone="#aaa" style={styles.right}>{reason.length}/100 Chars only</Txt></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 5 }}>
          {draftFiles.map((file, index) => <View key={index} style={styles.fileTile}><FileThumbnail file={file} /><Txt size={10} numberOfLines={1}>{file.fileName}</Txt><Pressable accessibilityRole="button" accessibilityLabel="Remove attachment" onPress={() => setDraftFiles(current => current.filter((_, i) => i !== index))} style={styles.removeTile}><Icon name="close_x" size={12} color="#d00" /></Pressable></View>)}
          <Pressable style={styles.importTile} onPress={() => setMode('upload')} accessibilityRole="button"><Icon name="download" color="#888" size={25} /><Txt size={12} tone="#888" style={{ textAlign: 'center' }}>Click to import</Txt></Pressable>
        </View>
        <View style={styles.horizontal}>{[true,false].map(value => <Pressable key={String(value)} accessibilityRole="radio" accessibilityState={{ selected: paid === value }} onPress={() => setPaid(value)} style={paid === value ? styles.darkButton : styles.back}><Txt size={12} tone={paid === value ? 'white' : '#555'}>{value ? 'Paid leave' : 'Unpaid leave'}</Txt></Pressable>)}</View>
        <Txt size={10} tone="#888">Note: the request will be sent to your respective admin after backend integration.</Txt>
        <Pressable style={[styles.darkButton, styles.confirm]} onPress={apply} accessibilityRole="button"><Txt size={16} tone="white">Confirm</Txt></Pressable>
      </ScrollView>
    </KeyboardAvoidingView> : <ScrollView style={styles.screen} contentContainerStyle={{ padding: 15, paddingBottom: insets.bottom + 24, gap: 14 }}>
      <View style={layout.between}>
        <Pressable style={styles.back} accessibilityRole="button" onPress={() => setRoute(null)}><Icon name="chevron_left" size={14} color="#888" /><Txt size={12} tone="#888">Back</Txt></Pressable>
        <Pressable style={styles.darkButton} accessibilityRole="button" onPress={() => { setType(''); setStart(''); setEnd(''); setReason(''); setPaid(true); setDraftFiles([]); setRequestPage(true); }}><Icon name="huge_plus" size={15} color="white" /><Txt size={12} tone="white">Apply</Txt></Pressable>
      </View>
      <View style={{ marginVertical: 5 }}><Txt size={18} tone="#111">Apply leave</Txt><Txt size={15} tone="#888">Request and manage your leave</Txt></View>
      <View style={styles.ringCard}>
        <Txt tone="#888">Leave Activity Ring</Txt>
        <View style={layout.row}>
          <Svg width="48%" height={145} viewBox="0 0 140 140">
            {balances.map((item, index) => {
              const radius = 61 - index * 16;
              const circumference = 2 * Math.PI * radius;
              return <Circle key={item.label + '-track'} cx={70} cy={70} r={radius} fill="none" stroke={item.color} strokeOpacity={0.21} strokeWidth={13} />;
            })}
            {balances.map((item, index) => {
              const radius = 61 - index * 16;
              const circumference = 2 * Math.PI * radius;
              return item.used > 0 && <Circle key={item.label} cx={70} cy={70} r={radius} fill="none" stroke={item.color} strokeWidth={13} strokeLinecap="round" strokeDasharray={[circumference * item.used / item.total, circumference]} rotation={-90} originX={70} originY={70} />;
            })}
          </Svg>
          <View style={[layout.flex, { gap: 5 }]}>{balances.map(item => <View key={item.label}><Txt size={12} tone="#888">{item.label}</Txt><Txt size={16} tone={item.color}>{item.used}/{item.total} yrly</Txt></View>)}</View>
        </View>
      </View>
      <View style={styles.horizontal}>{balances.map(item => <View key={item.label} style={styles.balance}><Icon name={item.icon} size={21} color="#007aff" /><Txt size={16} style={styles.right}>{item.total - item.used}</Txt><Txt size={10} tone="#888" style={styles.right}>{item.label === 'Others' ? 'Other Leaves' : item.label}</Txt></View>)}</View>
      <View style={styles.totals}><Txt size={10} tone="#888">Total Leave Taken  <Txt size={11}>{paidDays + unpaidDays}</Txt></Txt><Txt size={10} tone="#888">Paid  <Txt size={11} tone="#00b86c">{paidDays}</Txt></Txt><Txt size={10} tone="#888">Unpaid  <Txt size={11} tone="#ed233e">{unpaidDays}</Txt></Txt></View>
      <Txt size={9} tone="#888" style={styles.right}>Note: all leave calculated for Yearly period</Txt>
      <View style={layout.between}><View style={{ flex: 1, maxWidth: 230 }}><Field icon="search" placeholder="Search Leave" value={search} onChangeText={setSearch} /></View><Pressable accessibilityRole="button" accessibilityLabel="Reverse leave date sort" onPress={() => setDescending(current => !current)}><Icon name="sort_date" size={22} /></Pressable></View>
      <View style={{ flexDirection: 'row', gap: 17, marginTop: 4 }}>{filters.map(item => <Pressable key={item} onPress={() => setFilter(item)} accessibilityRole="tab" accessibilityState={{ selected: filter === item }}><Txt tone={filter === item ? '#111' : '#999'}>{item}</Txt></Pressable>)}</View>
      <View>{filtered.map(record => {
        const date = new Date(record.start + 'T00:00:00');
        return <Pressable key={record.id} accessibilityRole="button" style={styles.listRow} onPress={() => { setSelectedId(record.id); setMode('details'); }}>
          <View style={styles.dateTile}><Txt size={9} tone="#ff3153">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</Txt><Txt size={16}>{date.getDate()}</Txt></View>
          <View style={layout.flex}><Txt>{record.type}</Txt><Txt tone="#888" size={12}>{record.status === 'Approved' ? 'Approved by Dinesh VC' : 'Pending approval'}</Txt></View><Txt size={10} tone="#888">{shortDate(record.start)}</Txt>
        </Pressable>;
      })}{!filtered.length && <Txt tone="#888" style={{ paddingVertical: 20 }}>No leave requests found.</Txt>}</View>
    </ScrollView>}
    {dateField && <CalendarPicker visible value={(dateField === 'start' ? start : end) ? new Date((dateField === 'start' ? start : end) + 'T00:00:00') : new Date()} onChange={date => {
      const value = dayKey(date);
      if (dateField === 'start') { setStart(value); if (end && end < value) setEnd(''); }
      else setEnd(value);
    }} onClose={() => setDateField(null)} />}
    {mode === 'scan' && <DocumentScanner onClose={() => setMode('upload')} onComplete={file => stageFiles([file])} />}
    {mode && mode !== 'scan' && <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.overlay, { paddingTop: insets.top + 10, paddingBottom: Math.max(insets.bottom, 9) }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Dismiss leave dialog" />
        <View style={styles.modal} accessibilityViewIsModal>
          <View style={layout.between}><Txt size={16}>{mode === 'verify' ? 'Verify Your Uploads' : mode === 'success' ? 'Success' : mode === 'type' ? 'Choose Leave Type' : mode === 'upload' ? 'Choose Upload Type' : mode === 'files' ? 'Choose From Files' : 'Leave Request'}</Txt><Pressable style={styles.close} onPress={close} accessibilityRole="button" accessibilityLabel="Close"><Icon name="close_x" color="#888" size={16} /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 18, paddingTop: 18, paddingBottom: 5 }}>
            {mode === 'details' && selected && <>
              <View style={layout.row}><View style={styles.dateTile}><Icon name="huge_building" size={25} color="#007aff" /></View><View style={layout.flex}><Txt>{selected.type}</Txt><Txt size={11} tone="#888">Applied on {shortDate(selected.start)}</Txt></View><View style={{ backgroundColor: selected.status === 'Approved' ? '#d6f7e7' : '#fff0d5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 }}><Txt size={11} tone={selected.status === 'Approved' ? '#00aa62' : '#a76a00'}>{selected.status}</Txt></View></View>
              <View style={{ borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#d9dce6' }} /><Txt size={13}>Summary</Txt>
              {[
                ['Start Date', dateText(selected.start)], ['End Date', dateText(selected.end)], ['Total days', days(selected) + ' days'], ['Reason', selected.reason], ['Approved by', selected.status === 'Approved' ? 'Dinesh VC' : '—'], ['Attachments', selected.attachments?.length ? selected.attachments.length + ' attachment(s)' : selected.attachment?.fileName ?? 'Required (need to Upload)'],
              ].map(([label, value]) => <View key={label} style={styles.summary}><Txt size={12} tone="#888" style={{ width: 86 }}>{label}</Txt><Txt size={12} tone="#888">:</Txt><Txt size={12} style={layout.flex} tone={label === 'Attachments' && !selected.attachment ? '#ff3434' : label === 'Approved by' ? '#007aff' : '#111'}>{value}</Txt></View>)}
              <View style={[styles.horizontal, { marginTop: 20 }]}><Pressable style={[styles.back, { flex: 1, justifyContent: 'center', paddingVertical: 13 }]} onPress={share} accessibilityRole="button"><Icon name="route_arrow" size={16} /><Txt size={12}>Share</Txt></Pressable><Pressable style={[styles.darkButton, { flex: 1.7, justifyContent: 'center', paddingVertical: 13 }]} onPress={() => { setPendingFiles([]); setMode('upload'); }} accessibilityRole="button"><Txt tone="white" size={14}>Upload Attachment</Txt></Pressable></View>
            </>}
            {mode === 'upload' && <>
              {[['Choose From Files', 'huge_document', () => setMode('files')], ['Scan Document', 'nav_scan', () => setMode('scan')], ['Choose Photo', 'huge_gallery', selectImage]].map(([label, icon, action]) => <Pressable key={label} style={styles.option} disabled={busy} onPress={action} accessibilityRole="button"><Icon name={icon} size={21} /><Txt size={13}>{label}</Txt></Pressable>)}
              <Txt tone="#888" size={11} style={{ textAlign: 'center' }}>Upload Original files up to 50 MB in Size</Txt>
            </>}
            {mode === 'files' && <><Txt tone="#888" size={12}>Select a sample file for the demo.</Txt><Pressable style={styles.option} accessibilityRole="button" onPress={() => stageFiles([{ fileName: 'Sample-medical-certificate.pdf', fileSize: 250 * 1024 }])}><Icon name="file_pdf" size={24} /><Txt>Sample-medical-certificate.pdf</Txt></Pressable><Button title="Back" variant="secondary" onPress={() => setMode('upload')} /></>}
            {mode === 'type' && types.map(item => <Pressable key={item} style={styles.option} accessibilityRole="button" onPress={() => { setType(item); setMode(null); }}><Txt>{item}</Txt></Pressable>)}
            {mode === 'verify' && <>
              {pendingFiles.map((file, index) => <View key={index} style={styles.horizontal}><View style={[styles.option, layout.flex]}><FileThumbnail file={file} /><View style={layout.flex}><Txt size={13} numberOfLines={2}>{file.fileName}</Txt><Txt size={10} tone="#888">{file.fileSize ? (file.fileSize / 1048576).toFixed(1) + ' MB' : 'Size unavailable'}</Txt></View></View><Pressable style={styles.delete} onPress={() => setPendingFiles(current => current.filter((_, i) => i !== index))} accessibilityRole="button" accessibilityLabel={'Delete ' + file.fileName}><Icon name="close_x" size={20} color="#e11" /></Pressable></View>)}
              {!pendingFiles.length && <Txt tone="#888">No attachments selected.</Txt>}
              <Pressable style={styles.option} onPress={() => setMode('upload')} accessibilityRole="button"><Icon name="huge_plus" size={18}/><Txt>Add more files</Txt></Pressable>
            </>}
            {mode === 'success' && <SuccessContent title="Attachments Uploaded Successfully" detail="Your attachments are saved in this demo. Admin verification will be available after backend integration." onHome={() => setRoute(null)} />}
          </ScrollView>
          {mode === 'verify' && <Pressable disabled={!pendingFiles.length} style={[styles.darkButton, styles.confirm, { marginTop: 10, opacity: pendingFiles.length ? 1 : 0.4 }]} onPress={confirmUploads} accessibilityRole="button"><Txt size={16} tone="white">Confirm</Txt></Pressable>}
        </View>
      </KeyboardAvoidingView>
    </Modal>}
  </>;
}
function FileThumbnail({ file }) {
  return <View style={styles.thumbnail}>{file.uri ? <Image source={{ uri: file.uri }} style={StyleSheet.absoluteFillObject} resizeMode="cover" /> : <Icon name="file_pdf" size={28} />}</View>;
}
function SuccessContent({ title, detail, onHome }) {
  return <View style={styles.successContent}>
    <Svg width={82} height={82} viewBox="0 0 100 100">
      <Path d="M50 10 C59 1 66 5 70 16 C85 13 91 20 87 34 C100 41 100 50 89 58 C94 73 86 80 73 79 C69 94 59 98 50 88 C39 98 29 94 25 79 C11 81 5 72 11 58 C0 50 0 41 13 34 C9 20 15 13 30 16 C34 5 41 1 50 10 Z" fill="#00b86c" />
      <Path d="M35 49 L46 60 L65 39" fill="none" stroke="white" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
    <Txt size={19} weight="medium" style={styles.center}>{title}</Txt>
    <Txt size={15} tone="#888" style={styles.center}>{detail}</Txt>
    <Pressable style={[styles.darkButton, styles.confirm]} onPress={onHome} accessibilityRole="button"><Txt size={16} tone="white">Back to Home</Txt></Pressable>
  </View>;
}
const styles = StyleSheet.create({
  submitted: { justifyContent: 'center', paddingHorizontal: 25 },
  successContent: { alignItems: 'center', gap: 14, paddingHorizontal: 15, paddingVertical: 20 },
  center: { textAlign: 'center' },
  confirm: { alignSelf: 'center', justifyContent: 'center', paddingVertical: 13, minWidth: 150, marginTop: 15 },
  formControl: { minHeight: 50, borderRadius: 10, padding: 13, backgroundColor: '#f0f0f5', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  reasonBox: { backgroundColor: '#f0f0f5', borderRadius: 10, padding: 13 },
  reasonInput: { minHeight: 94, textAlignVertical: 'top', fontSize: 14, color: '#111' },
  fileTile: { width: 90, minHeight: 90, padding: 8, borderRadius: 10, backgroundColor: '#f0f0f5', gap: 4 },
  importTile: { width: 90, minHeight: 90, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: '#aaa', alignItems: 'center', justifyContent: 'center', gap: 4 },
  removeTile: { position: 'absolute', right: 3, top: 3, padding: 5, backgroundColor: 'white', borderRadius: 10 },
  thumbnail: { width: 42, height: 49, backgroundColor: '#e0e9f5', borderRadius: 5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  delete: { width: 49, backgroundColor: '#ffdbdb', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: 'white' },
  back: { backgroundColor: '#f0f0f5', borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8 },
  darkButton: { backgroundColor: '#1b1c1e', borderRadius: 28, paddingHorizontal: 17, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  ringCard: { backgroundColor: '#f0f0f5', padding: 18, borderRadius: 22, gap: 6 },
  horizontal: { flexDirection: 'row', gap: 10 },
  balance: { flex: 1, backgroundColor: '#f0f0f5', borderRadius: 14, padding: 10, gap: 3 },
  right: { textAlign: 'right' },
  totals: { backgroundColor: '#f0f0f5', borderRadius: 14, padding: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#f1f1f5' },
  dateTile: { backgroundColor: '#f0f0f5', width: 38, minHeight: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, backgroundColor: '#0006', justifyContent: 'flex-end', paddingHorizontal: 9 },
  modal: { backgroundColor: 'white', borderRadius: 22, padding: 15, maxHeight: '100%', width: '100%', maxWidth: 480, alignSelf: 'center' },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#f0f0f5', alignItems: 'center', justifyContent: 'center' },
  summary: { flexDirection: 'row', alignItems: 'flex-start', gap: 13, paddingVertical: 2 },
  option: { backgroundColor: '#f0f0f5', borderRadius: 10, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
