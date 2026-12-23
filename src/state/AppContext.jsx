import { createDemoDirectory } from '../services/employeeDirectory';
import { createDemoPunches } from '../data/demoAccount';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useRef, useContext, useEffect, useState } from 'react';
import { employee as sampleEmployee, sounds } from '../data/demo';
const Context = createContext(null);
const STORAGE_KEY = 'xentra-expo-ui:preferences:v1';
export function AppProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [leaveRecords, setLeaveRecords] = useState({});
  const [welcomePending, setWelcomePending] = useState(false);
  const [employee, setEmployee] = useState(sampleEmployee);
  const directory = useRef(null);
  const history = useRef(new Map());
  const [choosingCompany, setChoosingCompany] = useState(true);
  function chooseCompany() {
    if (employee.company) history.current.set(employee.company.id, punches);
    setChoosingCompany(true);
  }
  async function resolveEmployment(request) {
    const session = directory.current;
    const profile = await session.resolve(request);
    if (directory.current !== session) return;
    setEmployee(profile);
    setPunches(history.current.get(profile.company.id) ?? (profile.company.id === 'dort' ? createDemoPunches() : []));
    selectTab('Home');
    setChoosingCompany(false);
  }
  const [tab, setTab] = useState('Home');
  const [route, setRoute] = useState(null);
  const [punches, setPunches] = useState([]);
  const [preferences, setPreferences] = useState({ sound: 'wave', volume: 1 });
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!mounted || !value) return;
        const saved = JSON.parse(value);
        if (
          saved &&
          typeof saved === 'object' &&
          'sound' in saved &&
          'volume' in saved &&
          typeof saved.sound === 'string' &&
          sounds.some((sound) => sound.id === saved.sound) &&
          typeof saved.volume === 'number' &&
          Number.isFinite(saved.volume)
        ) {
          setPreferences({ sound: saved.sound, volume: Math.max(0, Math.min(1, saved.volume)) });
        }
      })
      .catch(() => {
        if (mounted) setStorageError(true);
      })
      .finally(() => {
        if (mounted) setPreferencesReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    if (preferencesReady)
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)).catch(() =>
        setStorageError(true),
      );
  }, [preferences, preferencesReady]);
  const selectTab = (next) => {
    setRoute(null);
    setTab(next);
  };
  const logout = () => {
    directory.current = null;
    history.current.clear();
    setLeaveRecords({});
    setChoosingCompany(true);
    setLoggedIn(false);
    setTab('Home');
    setRoute(null);
    setPunches([]);
    setEmployee(sampleEmployee);
  };
  const clockIn = (details) => {
    const now = Date.now();
    setPunches((current) =>
      current.some((punch) => !punch.clockOut)
        ? current
        : [...current, { id: String(now), clockIn: now, ...details }],
    );
    setRoute('clock-in-detail');
  };
  const clockOut = () => {
    const now = Date.now();
    setPunches((current) =>
      current.map((punch) => (punch.clockOut ? punch : { ...punch, clockOut: now })),
    );
  };
  return (
    <Context.Provider
      value={{
        loggedIn,
        enterDemo: () => {
          directory.current = createDemoDirectory(sampleEmployee);
          setWelcomePending(true);
          setLoggedIn(true);
        },
        welcomePending, dismissWelcome: () => setWelcomePending(false),
        choosingCompany, chooseCompany, resolveEmployment,
        logout,
        employee,
        setPhoto: (photoUri) => setEmployee((current) => ({ ...current, photoUri })),
        tab,
        selectTab,
        route,
        setRoute,
        leaveRecords, setLeaveRecords,
        punches,
        clockIn,
        clockOut,
        preferences,
        setPreferences,
        storageError,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp() {
  const state = useContext(Context);
  if (!state) throw new Error('useApp must be used inside AppProvider');
  return state;
}
