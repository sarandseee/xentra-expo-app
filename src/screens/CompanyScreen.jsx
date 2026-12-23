import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../components/Artwork';
import { Button, Field, Notice, Page, Sheet, Txt } from '../components/ui';
import { companies } from '../services/employeeDirectory';
import { normalizeFIN, validateSingaporeFIN } from '../services/fin';
import { useApp } from '../state/AppContext';
import { colors, layout } from '../theme';

export function CompanyScreen() {
  const { employee, resolveEmployment } = useApp();
  const [selected, setSelected] = useState(null);
  const [fin, setFin] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  function close() {
    if (pending.current) return;
    setSelected(null);
    setFin('');
    setCompanyName('');
    setError('');
  }
  async function submit() {
    if (pending.current) return;
    if (!selected.id && !companyName.trim()) return setError('Enter your company name.');
    if (!employee.maskedFIN && !validateSingaporeFIN(fin)) return setError('Enter a FIN or NRIC with seven digits between the two letters.');
    pending.current = true;
    setBusy(true);
    try {
      await resolveEmployment({ companyId: selected.id, companyName,
        fin_number: employee.maskedFIN ? undefined : fin });
    } catch (failure) {
      setError(failure.message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return <Page safeTop bottomSpace={false}>
    <View style={{ paddingHorizontal: 10, paddingTop: 76, gap: 8 }}>
      <Txt size={18}>Company</Txt>
      <Txt tone={colors.secondary}>Select your current working company</Txt>
      <View style={{ gap: 14, marginTop: 22 }}>
        {companies.map((company) => <Pressable key={company.id} accessibilityRole="button"
          onPress={() => setSelected(company)} style={[layout.row, { borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 14 }]}>
          <View style={{ width: 46, height: 46, borderRadius: 23, borderColor: colors.border, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="bold" tone={company.id === 'dort' ? colors.blueDark : colors.secondary}>{company.id === 'dort' ? 'DA' : 'A'}</Txt>
          </View>
          <View style={layout.flex}><Txt weight="medium">{company.name}</Txt><Txt size={12} tone={colors.secondary}>{company.industry}</Txt></View>
          <Icon name="chevron_right" size={14} color={colors.muted} />
        </Pressable>)}
      </View>
      <Pressable accessibilityRole="button" onPress={() => setSelected({})} style={{ alignSelf: 'flex-end', paddingVertical: 10 }}>
        <Txt tone={colors.secondary}>Not listed?</Txt>
      </Pressable>
    </View>
    <Sheet visible={!!selected} title={selected?.name || 'Find your company'} onClose={close}>
      {!selected?.id && <Field label="Company name" value={companyName} onChangeText={setCompanyName} maxLength={120} />}
      {employee.maskedFIN ? <Txt>Linked identifier · {employee.maskedFIN}</Txt> : <>
        <Notice>Use sample FIN G1234567X to look up your demo profile.</Notice>
        <Field label="FIN / NRIC" autoCapitalize="characters" autoCorrect={false} secureTextEntry
          maxLength={9} value={fin} onChangeText={value => setFin(normalizeFIN(value))} />
      </>}
      {error ? <Notice error>{error}</Notice> : null}
      <Button title="Continue" onPress={submit} loading={busy} />
    </Sheet>
  </Page>;
}
