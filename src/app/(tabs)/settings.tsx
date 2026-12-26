import { useState } from 'react';
import { Linking } from 'react-native';
import { hhmm, prayers } from '../../core/plan.js';
import { clampDate, today, tr } from '../../core/schedule';
import { testAlert } from '../../alerts';
import { useNow, useStore } from '../../store';
import { Button, Row, Screen, T } from '../../ui/kit';

export default function Settings() {
  const { lang, saved, update, alertsOn, enableAlerts } = useStore();
  const [message, setMessage] = useState('');
  const times = prayers(clampDate(today(useNow(60000))));
  const shift = (k: keyof typeof times, by: number) =>
    update((s) => ({ offsets: { ...s.offsets, [k]: Math.max(-60, Math.min(60, (s.offsets[k] ?? 0) + by)) } }));
  async function enable() {
    if (await enableAlerts()) return setMessage('');
    setMessage(tr(lang, 'denied'));
    await Linking.openSettings();
  }
  async function test() {
    if (!(await enableAlerts())) return setMessage(tr(lang, 'denied'));
    await testAlert(tr(lang, 'title'), tr(lang, 'alertStart'));
    setMessage(tr(lang, 'sent'));
  }
  return (
    <Screen>
      <T weight="bold" size={18}>{tr(lang, 'alerts')}</T>
      <T soft>{tr(lang, alertsOn ? 'alertsOn' : 'alertsOff')}</T>
      <Row style={{ flexWrap: 'wrap' }}>
        {!alertsOn && <Button primary label={tr(lang, 'enable')} onPress={enable} />}
        <Button label={tr(lang, 'test')} onPress={test} />
      </Row>
      {!!message && <T weight="semi" accessibilityLiveRegion="polite">{message}</T>}
      <T weight="bold" size={18}>{tr(lang, 'offsets')}</T>
      <T soft>{tr(lang, 'approx')}</T>
      {(Object.keys(times) as (keyof typeof times)[]).map((k) => (
        <Row key={k} style={{ justifyContent: 'space-between' }}>
          <T style={{ flex: 1 }}>{tr(lang, k)}, {hhmm(times[k] + (saved.offsets[k] ?? 0))}</T>
          <Button label="− 5" a11y={`${tr(lang, k)} −5`} onPress={() => shift(k, -5)} />
          <Button label="+ 5" a11y={`${tr(lang, k)} +5`} onPress={() => shift(k, 5)} />
        </Row>
      ))}
    </Screen>
  );
}
