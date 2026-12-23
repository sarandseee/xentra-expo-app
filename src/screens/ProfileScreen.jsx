import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { Artwork, Icon } from '../components/Artwork';
import { Badge, Button, IconButton, Notice, Page, Row, Sheet, Txt } from '../components/ui';
import { documents } from '../data/demo';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
export function ProfileScreen() {
  const { employee, setRoute, logout, setPhoto, selectTab } = useApp();
  const [copyValue, setCopyValue] = useState(null);
  const [copied, setCopied] = useState(false);
  const [document, setDocument] = useState(null);
  const [bank, setBank] = useState(false);
  const [logoutDialog, setLogoutDialog] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const showCopy = (title, value) => {
    setCopied(false);
    setCopyValue({ title, value });
  };
  const changePhoto = async () => {
    setPhotoBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]) setPhoto(result.assets[0].uri);
    } catch {
      Alert.alert(
        'Photo unavailable',
        'Please allow photo access in your device settings and try again.',
      );
    } finally {
      setPhotoBusy(false);
    }
  };
  const copy = async () => {
    if (!copyValue) return;
    try {
      await Clipboard.setStringAsync(copyValue.value);
      setCopied(true);
    } catch {
      Alert.alert('Copy unavailable', 'Could not copy the value on this device.');
    }
  };
  return (
    <>
      <Page
        title="Profile"
        onBack={() => selectTab('Home')}
        action={
          <IconButton icon="settings" label="Settings" onPress={() => setRoute('settings')} />
        }
      >
        <View style={styles.identity}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            disabled={photoBusy}
            onPress={changePhoto}
            style={styles.avatar}
          >
            {employee.photoUri ? (
              <Image source={{ uri: employee.photoUri }} style={StyleSheet.absoluteFill} />
            ) : (
              <Icon name="default_profile" size={80} color={colors.muted} />
            )}
            <View style={styles.editPhoto}>
              <Icon name="huge_camera" color={colors.white} size={14} />
            </View>
          </Pressable>
          <Txt size={25} weight="bold">
            {employee.name}
          </Txt>
          <Txt tone={colors.secondary}>{employee.role}</Txt>
          <Badge>
            {employee.employeeId} · {employee.department}
          </Badge>
        </View>
        <View style={[layout.card, { gap: 0 }]}>
          <Row icon="huge_users" label="DEPARTMENT HEAD" value={employee.manager} />
          <Row
            icon="phone_outline"
            label="PHONE"
            value={employee.phone}
            onPress={() => showCopy('Phone Number', employee.phone)}
          />
          <Row
            icon="email_outline"
            label="EMAIL"
            value={employee.email}
            onPress={() => showCopy('Work Email', employee.email)}
          />
          <Row
            icon="location_pin"
            label="ADDRESS"
            value={employee.address}
            onPress={() => showCopy('Registered Address', employee.address)}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setRoute('documents')}
          style={layout.between}
        >
          <View style={layout.row}>
            <Txt weight="bold" size={18}>
              My documents
            </Txt>
            <Badge>{documents.length}</Badge>
          </View>
          <Icon name="chevron_right" size={18} color={colors.secondary} />
        </Pressable>
        <View style={{ gap: 10 }}>
          {documents.slice(0, 2).map((doc) => (
            <DocumentRow key={doc.id} document={doc} onPress={() => setDocument(doc)} />
          ))}
        </View>
        <Txt weight="bold" size={18}>
          Banking Documents
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View sample bank account"
          onPress={() => setBank(true)}
          style={styles.bankCard}
        >
          <Artwork name="bank" height={200} />
        </Pressable>
        <Button
          title="Logout"
          variant="secondary"
          icon="logout"
          onPress={() => setLogoutDialog(true)}
        />
      </Page>
      <Sheet
        visible={!!copyValue}
        title={copyValue?.title ?? ''}
        onClose={() => setCopyValue(null)}
      >
        <View style={layout.card}>
          <Txt size={18} weight="semibold" selectable>
            {copyValue?.value}
          </Txt>
          <Badge>Demo profile data</Badge>
        </View>
        <Button title={copied ? 'Copied!' : 'Copy to Clipboard'} icon="copy" onPress={copy} />
      </Sheet>
      <Sheet visible={bank} title="Bank Account" onClose={() => setBank(false)}>
        <Notice>Sample banking details for the UI preview.</Notice>
        <Row label="BANK" value="DBS Bank" />
        <Row label="ACCOUNT HOLDER" value={employee.name} />
        <Row label="ACCOUNT NUMBER" value="•••• •••• •••• 4291" />
        <Row label="PAYMENT METHOD" value="Bank Transfer" />
        <Button title="Done" onPress={() => setBank(false)} />
      </Sheet>
      <Sheet
        visible={logoutDialog}
        title="Are you sure?"
        subtitle="You will need to sign in again to access your account."
        onClose={() => setLogoutDialog(false)}
      >
        <Button title="Continue" variant="danger" onPress={logout} />
        <Button title="Cancel" variant="secondary" onPress={() => setLogoutDialog(false)} />
      </Sheet>
      {document && <DocumentPreview document={document} onClose={() => setDocument(null)} />}
    </>
  );
}
export function DocumentRow({ document, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.document}>
      <View style={styles.documentIcon}>
        <Icon name="file_pdf" size={28} />
      </View>
      <View style={layout.flex}>
        <Txt weight="semibold" numberOfLines={2}>
          {document.name}
        </Txt>
        <Txt size={12} tone={colors.secondary}>
          {document.category} · {document.sizeKB} KB
        </Txt>
      </View>
      <Icon name="chevron_right" size={16} color={colors.muted} />
    </Pressable>
  );
}
export function DocumentPreview({ document, onClose }) {
  return (
    <Sheet
      visible
      title={document.name}
      subtitle={`${document.category} · ${document.sizeKB} KB`}
      onClose={onClose}
    >
      <View style={styles.paper}>
        <Txt size={11} tone={colors.muted}>
          XENTRA PEOPLE · SAMPLE DOCUMENT
        </Txt>
        <View style={layout.divider} />
        <Icon name="file_pdf" size={48} />
        <Txt weight="bold" size={20}>
          {document.name.replace('.pdf', '')}
        </Txt>
        <Txt tone={colors.secondary}>
          This represents the document preview screen. No employee file is attached to the UI demo.
        </Txt>
        <Txt size={12} tone={colors.muted}>
          Last updated {document.updatedAt}
        </Txt>
      </View>
      <Notice>
        Secure PDF viewing and downloading need the authenticated storage integration.
      </Notice>
      <Button title="Close preview" variant="secondary" onPress={onClose} />
    </Sheet>
  );
}
const styles = StyleSheet.create({
  identity: { alignItems: 'center', gap: 5, paddingVertical: 12 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  editPhoto: {
    position: 'absolute',
    bottom: 3,
    right: 10,
    backgroundColor: colors.blue,
    padding: 6,
    borderRadius: 20,
  },
  bankCard: { height: 200, borderRadius: 22, overflow: 'hidden' },
  document: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  documentIcon: { padding: 10, borderRadius: 12, backgroundColor: colors.redSoft },
  paper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 22,
    minHeight: 280,
    gap: 18,
  },
});
