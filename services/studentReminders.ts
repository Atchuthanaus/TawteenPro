import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { ownerPrefix, StudentReminders, type Plan } from './studentReminderCore';

const native = Platform.OS === 'ios' || Platform.OS === 'android';
const channelId = 'student-reminders';
const notifications = () => import('expo-notifications');
const storageKey = (owner: string) => `masari.student-reminders.v1.${encodeURIComponent(owner)}`;
let handlerInstalled = false;
export const studentReminders: StudentReminders = new StudentReminders({
  now: Date.now,
  language: () => usePreferencesStore.getState().appLanguage,
  async load(owner) {
    const stored = await AsyncStorage.getItem(storageKey(owner));
    return stored ? JSON.parse(stored) as Plan : null;
  },
  save: (owner, plan) => AsyncStorage.setItem(storageKey(owner), JSON.stringify(plan)),
  async permission(prompt) {
    if (!native) return false;
    const n = await notifications();
    if (!handlerInstalled) {
      n.setNotificationHandler({ handleNotification: async notification => {
        const owner = studentReminders.snapshot().owner;
        const show = !!owner && notification.request.identifier.startsWith(ownerPrefix(owner));
        return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: false, shouldSetBadge: false };
      } });
      handlerInstalled = true;
    }
    if (Platform.OS === 'android' && prompt) await n.setNotificationChannelAsync(channelId, { name: 'Student reminders', importance: n.AndroidImportance.DEFAULT });
    let p = await n.getPermissionsAsync();
    const allowed = () => p.granted || p.ios?.status === n.IosAuthorizationStatus.PROVISIONAL || p.ios?.status === n.IosAuthorizationStatus.EPHEMERAL;
    if (!allowed() && prompt && p.canAskAgain) p = await n.requestPermissionsAsync();
    return allowed();
  },
  async pending() {
    if (!native) return [];
    return (await (await notifications()).getAllScheduledNotificationsAsync()).map(r => ({ id: r.identifier, at: Number(r.content.data?.at), language: String(r.content.data?.language) }));
  },
  async presented() {
    return native ? (await (await notifications()).getPresentedNotificationsAsync()).map(n => n.request.identifier) : [];
  },
  async cancel(id) { await (await notifications()).cancelScheduledNotificationAsync(id); },
  async dismiss(id) { await (await notifications()).dismissNotificationAsync(id); },
  async schedule({ id, kind, at, language }) {
    const n = await notifications();
    const ar = language === 'ar';
    const body = kind === 'review' ? (ar ? 'حان موعد مراجعة درس.' : 'A lesson is ready to review.') : (ar ? 'اقترب موعد التقديم لفرصة محفوظة.' : 'A saved opportunity deadline is approaching.');
    await n.scheduleNotificationAsync({ identifier: id, content: { title: ar ? 'تذكير دراسي' : 'Student reminder', body, data: { at, language } }, trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: at, channelId } });
  },
});
