import { useAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../components/Artwork';
import { Badge, Button, Notice, Page, Row, Txt } from '../components/ui';
import { sounds } from '../data/demo';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';
export function SettingsScreen() {
  const { setRoute } = useApp();
  return (
    <Page title="Settings" onBack={() => setRoute(null)}>
      <Txt tone={colors.secondary} weight="semibold" size={12}>
        PREFERENCES
      </Txt>
      <View style={[layout.card, { gap: 0 }]}>
        <Row
          icon="huge_bell"
          label="Notification Sound"
          value="Customize your alert tone"
          onPress={() => setRoute('sounds')}
        />
      </View>
      <Txt tone={colors.secondary} weight="semibold" size={12}>
        ABOUT
      </Txt>
      <View style={[layout.card, layout.between]}>
        <View>
          <Txt weight="bold" size={16}>
            Xentra People
          </Txt>
          <Txt tone={colors.secondary} size={12}>
            Expo UI preview
          </Txt>
        </View>
        <Badge>v1.0.0</Badge>
      </View>
    </Page>
  );
}
export function NotificationSoundScreen() {
  const { preferences, setPreferences, storageError, setRoute } = useApp();
  const player = useAudioPlayer(null);
  const [playing, setPlaying] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    player.volume = preferences.volume;
  }, [player, preferences.volume]);
  const selectSound = (sound) => {
    setPreferences({ ...preferences, sound: sound.id });
    try {
      player.pause();
      if (playing === sound.id) {
        setPlaying(null);
        return;
      }
      player.replace(sound.source);
      player.play();
      setPlaying(sound.id);
      setError('');
    } catch {
      setError('Sound playback is unavailable on this device.');
      setPlaying(null);
    }
  };
  // useAudioPlayer releases the player automatically when this screen unmounts.
  return (
    <Page
      title="Notification Sound"
      subtitle="Select default alert tone"
      onBack={() => setRoute('settings')}
    >
      <Notice>
        These settings control the sound preview. System notification channels are not connected
        yet.
      </Notice>
      {storageError && <Notice error>Preferences could not be saved on this device.</Notice>}
      {error !== '' && <Notice error>{error}</Notice>}
      <Txt tone={colors.secondary} weight="semibold" size={12}>
        NOTIFICATION VOLUME
      </Txt>
      <View style={layout.card}>
        <View style={layout.between}>
          <Icon name="huge_bell" color={colors.blue} />
          <Txt weight="bold" size={22}>
            {Math.round(preferences.volume * 100)}%
          </Txt>
        </View>
        <View style={layout.row}>
          <View style={layout.flex}>
            <Button
              title="−"
              variant="secondary"
              disabled={preferences.volume <= 0}
              onPress={() =>
                setPreferences({
                  ...preferences,
                  volume: Math.max(0, Math.round((preferences.volume - 0.1) * 10) / 10),
                })
              }
            />
          </View>
          <View style={layout.flex}>
            <Button
              title="+"
              variant="secondary"
              disabled={preferences.volume >= 1}
              onPress={() =>
                setPreferences({
                  ...preferences,
                  volume: Math.min(1, Math.round((preferences.volume + 0.1) * 10) / 10),
                })
              }
            />
          </View>
        </View>
      </View>
      <Txt tone={colors.secondary} weight="semibold" size={12}>
        AVAILABLE NOTIFICATION TONES
      </Txt>
      <View style={[layout.card, { gap: 0 }]}>
        {sounds.map((sound) => (
          <Pressable
            key={sound.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: preferences.sound === sound.id }}
            onPress={() => selectSound(sound)}
            style={[
              layout.row,
              { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <Icon
              name="huge_bell"
              size={22}
              color={preferences.sound === sound.id ? colors.blue : colors.muted}
            />
            <View style={layout.flex}>
              <Txt weight="semibold">{sound.name}</Txt>
              <Txt size={12} tone={colors.secondary}>
                {sound.description}
              </Txt>
            </View>
            {preferences.sound === sound.id && <Icon name="ios_check" color={colors.blue} />}
          </Pressable>
        ))}
      </View>
      <Button
        title="Stop preview"
        variant="secondary"
        onPress={() => {
          player.pause();
          setPlaying(null);
        }}
      />
    </Page>
  );
}
