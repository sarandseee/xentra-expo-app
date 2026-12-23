import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Icon } from '../components/Artwork';
import { Badge, Button, Notice, Page, Row, Txt } from '../components/ui';
import { WorkRequirementsSheet } from '../components/WorkRequirementsSheet';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
import { dateLabel, time } from '../utils';
export function ClockInScreen() {
  const { setRoute, clockIn } = useApp();
  const [photoUri, setPhotoUri] = useState();
  const [sampleSelfie, setSampleSelfie] = useState(false);
  const [location, setLocation] = useState();
  const [error, setError] = useState('');
  const [requirements, setRequirements] = useState(false);
  const [busy, setBusy] = useState(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const takePhoto = async () => {
    setBusy('photo');
    setError('');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        if (mounted.current)
          setError(
            'Camera permission is required to take a selfie. You can also use the sample selfie.',
          );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.front,
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [3, 4],
      });
      const asset = !result.canceled ? result.assets[0] : undefined;
      if (asset && mounted.current) {
        setPhotoUri(asset.uri);
        setSampleSelfie(false);
      }
    } catch {
      if (mounted.current)
        setError('Camera is unavailable on this device. Use the sample selfie to explore the UI.');
    } finally {
      if (mounted.current) setBusy(null);
    }
  };
  const captureLocation = async () => {
    setBusy('location');
    setError('');
    let timer;
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        if (mounted.current)
          setError('Location permission was denied. You can continue the demo without GPS.');
        return;
      }
      const result = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Location timeout')), 12000);
        }),
      ]);
      if (mounted.current)
        setLocation({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
          accuracy: result.coords.accuracy,
        });
    } catch {
      if (mounted.current)
        setError(
          'Could not capture your location. Check location services and retry, or continue the demo without GPS.',
        );
    } finally {
      if (timer) clearTimeout(timer);
      if (mounted.current) setBusy(null);
    }
  };
  return (
    <Page title="Confirm to Clock In" onBack={() => setRoute(null)} bottomSpace={false}>
      <Notice>
        Demo attendance only. No photo or location is uploaded, and no company attendance is
        recorded.
      </Notice>
      <View style={styles.selfie}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[layout.centered, { gap: 12 }]}>
            <Icon
              name={sampleSelfie ? 'default_profile' : 'huge_camera'}
              color={colors.muted}
              size={96}
            />
            <Txt tone={colors.secondary}>
              {sampleSelfie ? 'Sample selfie selected' : 'Take an attendance selfie'}
            </Txt>
          </View>
        )}
        <View pointerEvents="none" style={styles.frame} />
      </View>
      <Txt tone={colors.secondary} style={{ textAlign: 'center' }}>
        Ensure your face is within the Frame
      </Txt>
      <Button
        title={photoUri ? 'Retake selfie' : 'Take selfie'}
        icon="huge_camera"
        variant="secondary"
        loading={busy === 'photo'}
        disabled={busy !== null}
        onPress={takePhoto}
      />
      {!photoUri && (
        <Button
          title={sampleSelfie ? 'Sample selfie selected' : 'Use sample selfie'}
          variant="secondary"
          disabled={busy !== null || sampleSelfie}
          onPress={() => setSampleSelfie(true)}
        />
      )}
      <View style={layout.card}>
        <View style={layout.row}>
          <Icon name="huge_location" color={colors.blue} />
          <View style={layout.flex}>
            <Txt weight="semibold">{location ? 'Location captured' : 'Location not captured'}</Txt>
            <Txt size={12} tone={colors.secondary}>
              {location
                ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
                : 'GPS is optional in this preview'}
            </Txt>
          </View>
        </View>
        {location && <Badge>Geofence not validated</Badge>}
        <Button
          title={location ? 'Refresh location' : 'Capture location'}
          variant="secondary"
          onPress={captureLocation}
          loading={busy === 'location'}
          disabled={busy !== null}
        />
      </View>
      {error !== '' && <Notice error>{error}</Notice>}
      <Button
        title="Confirm demo clock-in"
        disabled={(!photoUri && !sampleSelfie) || busy !== null}
        onPress={() => clockIn({ photoUri, location })}
      />
      <Button
        title="Work site requirements"
        variant="secondary"
        onPress={() => setRequirements(true)}
      />
      {requirements && <WorkRequirementsSheet onClose={() => setRequirements(false)} />}
    </Page>
  );
}
export function ClockInDetailScreen() {
  const { punches, setRoute } = useApp();
  const record = punches[punches.length - 1];
  if (!record)
    return (
      <Page title="Attendance" onBack={() => setRoute(null)}>
        <Notice>No demo attendance has been recorded.</Notice>
      </Page>
    );
  return (
    <Page title="Attendance Detail" onBack={() => setRoute(null)} bottomSpace={false}>
      <View style={[layout.centered, { gap: 10, paddingVertical: 10 }]}>
        <View style={styles.success}>
          <Icon name="huge_check_circle" size={44} color={colors.green} />
        </View>
        <Txt size={23} weight="bold">
          Demo Clock-In Recorded
        </Txt>
        <Txt tone={colors.secondary}>Your local preview has been updated.</Txt>
      </View>
      <View style={styles.proof}>
        {record.photoUri ? (
          <Image
            source={{ uri: record.photoUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <Icon name="default_profile" size={130} color={colors.muted} />
        )}
        <View style={styles.proofLabel}>
          <Badge>Selfie preview · unverified</Badge>
        </View>
      </View>
      <View style={[layout.card, { gap: 0 }]}>
        <Row icon="huge_calendar" label="Date" value={dateLabel(record.clockIn)} />
        <Row icon="huge_clock" label="Captured At" value={time(record.clockIn)} />
        <Row
          icon="huge_location"
          label="Location"
          value={
            record.location
              ? `${record.location.latitude.toFixed(5)}, ${record.location.longitude.toFixed(5)}`
              : 'Not captured'
          }
        />
        <Row icon="huge_wifi" label="Wi-Fi / Geofence" value="Not validated in UI preview" />
        <Row icon="huge_smartphone" label="Device" value={`${Platform.OS} · Expo`} />
        <Row icon="huge_building" label="Work Site" value="Demo Office" />
      </View>
      <Notice>
        This record is held in memory and clears when you exit the demo or restart the app.
      </Notice>
      <Button title="Done" onPress={() => setRoute(null)} />
    </Page>
  );
}
const styles = StyleSheet.create({
  selfie: {
    height: 340,
    borderRadius: 28,
    backgroundColor: colors.input,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frame: {
    position: 'absolute',
    width: '68%',
    height: '82%',
    borderWidth: 2,
    borderColor: colors.blue,
    borderRadius: 110,
  },
  success: { padding: 16, borderRadius: 50, backgroundColor: colors.greenSoft },
  proof: {
    height: 310,
    borderRadius: 24,
    backgroundColor: colors.input,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  proofLabel: { position: 'absolute', bottom: 16, left: 16 },
});
