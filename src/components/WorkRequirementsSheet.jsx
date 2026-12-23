import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Artwork, Icon } from './Artwork';
import { Badge, Button, Notice, Row, Sheet, Txt } from './ui';
import { colors, layout } from '../theme';
const descriptions = {
  'location-off': [
    'Location Access Required',
    'Location services are currently disabled. Please enable them to continue with site verification.',
  ],
  'location-denied': [
    'Location Access Denied',
    'Allow location access in your device settings to verify your work site and continue.',
  ],
  radius: [
    'You’re Outside the Radius',
    'Move within the allowed radius and try again, or contact your company admin to know about your working site.',
  ],
  wifi: [
    'Office Wi-Fi Required',
    'This site requires you to be connected to the authorized Office Wi-Fi network to clock in.',
  ],
  shift: [
    'Shift Not Started',
    'Clock-in is strictly allowed only within your assigned shift hours.',
  ],
};
export function WorkRequirementsSheet({ onClose }) {
  const [state, setState] = useState('requirements');
  const [settingsError, setSettingsError] = useState(false);
  const detail = state !== 'requirements' && state !== 'sites' ? descriptions[state] : null;
  return (
    <Sheet
      visible
      title={detail?.[0] ?? (state === 'sites' ? 'Your Sites' : 'Work Site Requirements')}
      onClose={onClose}
    >
      <Notice>
        These are sample restriction screens. No company rules are checked in this UI preview.
      </Notice>
      {state === 'requirements' ? (
        <>
          <Row
            icon="huge_building"
            label="Assigned sites"
            value="View your work sites"
            onPress={() => setState('sites')}
          />
          <Row
            icon="huge_location"
            label="Location services"
            value="Location off screen"
            onPress={() => setState('location-off')}
          />
          <Row
            icon="huge_location"
            label="Location permission"
            value="Permission denied screen"
            onPress={() => setState('location-denied')}
          />
          <Row
            icon="site_pin_target"
            label="Geofencing"
            value="Outside radius screen"
            onPress={() => setState('radius')}
          />
          <Row
            icon="huge_wifi"
            label="Office Wi-Fi"
            value="Wi-Fi restriction screen"
            onPress={() => setState('wifi')}
          />
          <Row
            icon="huge_clock"
            label="Shift hours"
            value="Shift restriction screen"
            onPress={() => setState('shift')}
          />
        </>
      ) : state === 'sites' ? (
        <View style={layout.card}>
          <View style={layout.row}>
            <Icon name="huge_building" color={colors.blue} />
            <Txt weight="semibold">Demo Office</Txt>
          </View>
          <Txt tone={colors.secondary}>Sample office address</Txt>
          <Badge>Sample site · not assigned by your company</Badge>
        </View>
      ) : (
        <>
          {(state === 'location-off' || state === 'location-denied' || state === 'radius') && (
            <Artwork name={state === 'radius' ? 'radius' : 'location'} height={180} />
          )}
          <Txt tone={colors.secondary} style={{ textAlign: 'center' }}>
            {detail?.[1]}
          </Txt>
          {state === 'shift' && (
            <View style={layout.card}>
              <Txt tone={colors.secondary} size={12}>
                ALLOWED SHIFT WINDOW
              </Txt>
              <Txt size={22} weight="bold">
                09:00 – 18:00
              </Txt>
              <Badge>Sample schedule</Badge>
            </View>
          )}
          {state === 'wifi' && (
            <View style={layout.card}>
              <Txt tone={colors.secondary}>CURRENT CONNECTION</Txt>
              <Txt>Not checked in UI preview</Txt>
            </View>
          )}
          {state === 'radius' && <Button title="View Sites" onPress={() => setState('sites')} />}
          {(state === 'location-off' || state === 'location-denied' || state === 'wifi') && (
            <Button
              title="Open device settings"
              onPress={() => {
                Linking.openSettings().catch(() => setSettingsError(true));
              }}
            />
          )}
          {settingsError && <Notice error>Device settings could not be opened.</Notice>}
        </>
      )}
      {state !== 'requirements' && (
        <Button
          title="Back to requirements"
          variant="secondary"
          onPress={() => setState('requirements')}
        />
      )}
      <Button title="Done" variant="secondary" onPress={onClose} />
    </Sheet>
  );
}
