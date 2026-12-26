// Alerts are alarms stored on the phone itself: no server, no internet.
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

const CHANNEL = 'plan';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

async function channel() {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Study alerts',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 100, 200],
  });
}

export async function askPermission() {
  await channel(); // Android 13 shows the permission dialog only once a channel exists
  return (await Notifications.requestPermissionsAsync()).granted;
}

const at = (date: number, title: string, body: string) =>
  Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
  });

let queue: Promise<unknown> = Promise.resolve();

/** Replaces every pending alert. Calls run one after another so two changes cannot duplicate alerts. */
export function reschedule(list: { at: number; title: string; body: string }[]) {
  const run = queue.then(async () => {
    if (!(await Notifications.getPermissionsAsync()).granted) return false;
    await channel();
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const a of list) if (a.at > Date.now()) await at(a.at, a.title, a.body);
    return true;
  });
  queue = run.catch(() => false);
  return run;
}

export const testAlert = (title: string, body: string) => at(Date.now() + 5000, title, body);
