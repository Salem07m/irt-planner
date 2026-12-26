import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import { askPermission, reschedule } from './alerts';
import { buildSchedule, EMPTY, tr, upcomingAlerts, type Saved } from './core/schedule';

const KEY = 'irt.saved';

function load(): Saved {
  try {
    return { ...EMPTY, ...JSON.parse(Storage.getItemSync(KEY) ?? '{}') };
  } catch {
    return EMPTY;
  }
}

function useStoreValue() {
  const [saved, setSaved] = useState<Saved>(load);
  const [alertsOn, setAlertsOn] = useState(false);
  const [resumed, setResumed] = useState(0);
  const update = useCallback((change: (s: Saved) => Partial<Saved>) => {
    setSaved((s) => {
      const next = { ...s, ...change(s) };
      Storage.setItemSync(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const schedule = useMemo(() => buildSchedule(saved), [saved.dates, saved.offsets, saved.moves]); // eslint-disable-line react-hooks/exhaustive-deps

  const sync = useCallback(async () => {
    const list = upcomingAlerts(schedule.all, saved.lang, Date.now());
    if (saved.sprint) {
      list.push(
        { at: saved.sprint + 50 * 6e4, title: tr(saved.lang, 'breakNow'), body: '' },
        { at: saved.sprint + 60 * 6e4, title: tr(saved.lang, 'breakOver'), body: '' },
      );
    }
    setAlertsOn(await reschedule(list));
  }, [schedule, saved.lang, saved.sprint]);

  useEffect(() => {
    Promise.resolve().then(sync).catch(() => setAlertsOn(false));
  }, [sync, resumed]);

  useEffect(() => {
    askPermission().then(() => setResumed((n) => n + 1)).catch(() => {});
    const sub = AppState.addEventListener('change', (state) => state === 'active' && setResumed((n) => n + 1));
    return () => sub.remove();
  }, []);

  const enableAlerts = useCallback(async () => {
    const granted = await askPermission();
    setResumed((n) => n + 1);
    return granted;
  }, []);

  return { saved, update, ...schedule, alertsOn, enableAlerts, lang: saved.lang, rtl: saved.lang === 2 };
}

const Store = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Store.Provider value={useStoreValue()}>{children}</Store.Provider>;
}
export const useStore = () => useContext(Store)!;

export function useNow(every = 1000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
