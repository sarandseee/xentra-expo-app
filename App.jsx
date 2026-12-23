import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WelcomeOnboard } from './src/components/WelcomeOnboard';
import { Icon } from './src/components/Artwork';
import { Txt } from './src/components/ui';
import { CompanyScreen } from './src/screens/CompanyScreen';
import { AttendanceScreen } from './src/screens/AttendanceScreen';
import { ClockInDetailScreen, ClockInScreen } from './src/screens/ClockInScreen';
import { DocumentsScreen } from './src/screens/DocumentsScreen';
import { LeaveScreen } from './src/screens/LeaveScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { NotificationSoundScreen, SettingsScreen } from './src/screens/SettingsScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { OtpScreen } from './src/screens/OtpScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { SitePassScreen } from './src/screens/SitePassScreen';
import { AppProvider, useApp } from './src/state/AppContext';
import { colors, layout } from './src/theme';
const tabs = [
  { name: 'Sitepass', label: 'Site Pass', icon: 'nav_card' },
  { name: 'Home', icon: 'nav_home' },
  { name: 'Profile', icon: 'nav_profile' },
];
function Navigation() {
  const { loggedIn, tab, selectTab, route, setRoute, logout, choosingCompany, chooseCompany, employee, welcomePending, dismissWelcome } = useApp();
  const [authScreen, setAuthScreen] = useState('welcome');
  const [email, setEmail] = useState('');
  useEffect(() => { if (loggedIn) { setAuthScreen('welcome'); setEmail(''); } }, [loggedIn]);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!loggedIn) {
        if (authScreen === 'welcome') return false;
        setAuthScreen(authScreen === 'otp' ? 'email' : 'welcome');
        return true;
      }
      if (choosingCompany) { logout(); return true; }
      if (welcomePending) { dismissWelcome(); return true; }
      if (route) {
        setRoute(route === 'sounds' ? 'settings' : null);
        return true;
      }
      if (tab !== 'Home') {
        selectTab('Home');
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [loggedIn, tab, route, selectTab, setRoute, authScreen, choosingCompany, logout, welcomePending, dismissWelcome]);
  if (!loggedIn) {
    if (authScreen === 'otp') return <OtpScreen onBack={() => setAuthScreen('email')} />;
    if (authScreen === 'email') return (
      <SignInScreen initialEmail={email} onBack={() => setAuthScreen('welcome')}
        onContinue={(address) => { setEmail(address); setAuthScreen('otp'); }} />
    );
    return <WelcomeScreen onEmail={() => setAuthScreen('email')} />;
  }
  if (choosingCompany) return <CompanyScreen />;
  const screen =
    route === 'clock-in' ? (
      <ClockInScreen />
    ) : route === 'clock-in-detail' ? (
      <ClockInDetailScreen />
    ) : route === 'settings' ? (
      <SettingsScreen />
    ) : route === 'sounds' ? (
      <NotificationSoundScreen />
    ) : route === 'leave' ? (
      <LeaveScreen />
    ) : route === 'notifications' ? (
      <NotificationsScreen />
    ) : route === 'documents' ? (
      <DocumentsScreen />
    ) : tab === 'Attendance' ? (
      <AttendanceScreen />
    ) : tab === 'Sitepass' ? (
      <SitePassScreen />
    ) : tab === 'Profile' ? (
      <ProfileScreen />
    ) : (
      <HomeScreen />
    );
  const fullScreen = route === 'clock-in' || route === 'clock-in-detail' || route === 'notifications' || route === 'leave';
  return (
    <View style={styles.app}>
      <SafeAreaView accessibilityElementsHidden={welcomePending}
        importantForAccessibility={welcomePending ? 'no-hide-descendants' : 'auto'}
        pointerEvents={welcomePending ? 'none' : 'auto'} edges={['top']} style={styles.app}>
        {tab === "Profile" && !route && <View style={styles.demoBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Switch company" onPress={chooseCompany}>
            <Txt tone={colors.blueDark} size={11}>Demo · {employee.company?.name} ▾</Txt>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={logout} hitSlop={10}>
            <Txt size={11} weight="semibold" tone={colors.blueDark}>
              Exit demo
            </Txt>
          </Pressable>
        </View>}
        <View style={layout.flex}>
          {tab === 'Home' && (!route || route === 'notifications' || route === 'leave') ? <>
            <View style={[layout.flex, route && { display: 'none' }]}><HomeScreen /></View>
            {route && screen}
          </> : screen}
        </View>
        {!fullScreen && (
          <View
            accessibilityRole="tablist"
            style={[styles.nav, { bottom: Math.max(insets.bottom, 12) }]}
          >
            {tabs.map((item) => {
              const selected = tab === item.name && !route;
              return (
                <Pressable
                  key={item.name}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={item.name}
                  onPress={() => selectTab(item.name)}
                  style={[styles.tab, selected && styles.selectedTab]}
                >
                  <Icon
                    name={item.icon}
                    size={22}
                    color={colors.ink}
                  />
                  <Txt size={10} tone={colors.ink}>{item.label ?? item.name}</Txt>
                </Pressable>
              );
            })}
          </View>
        )}
      </SafeAreaView>
      {welcomePending && <WelcomeOnboard employee={employee} onDismiss={dismissWelcome} />}
    </View>
  );
}
export default function App() {
  const [loaded, error] = useFonts({
    SFProRegular: require('./assets/fonts/sf_pro_text_regular.otf'),
    SFProMedium: require('./assets/fonts/sf_pro_text_medium.otf'),
    SFProSemibold: require('./assets/fonts/sf_pro_text_semibold.otf'),
    SFProBold: require('./assets/fonts/sf_pro_text_bold.otf'),
  });
  if (!loaded)
    return (
      <View style={[layout.flex, layout.centered, { backgroundColor: colors.white, padding: 24 }]}>
        {error ? (
          <Text>Unable to load the app fonts. Close the app and try again.</Text>
        ) : (
          <ActivityIndicator color={colors.blue} />
        )}
      </View>
    );
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppProvider>
        <Navigation />
      </AppProvider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.white },
  demoBar: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    backgroundColor: colors.blueSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nav: {
    position: 'absolute',
    left: "14%",
    right: "14%",
    maxWidth: 520,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 3,
    backgroundColor: colors.white,
    borderRadius: 32,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    gap: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
  },
  selectedTab: { backgroundColor: "#ededee" },
});
