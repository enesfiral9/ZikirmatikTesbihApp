import Constants, { ExecutionEnvironment } from 'expo-constants';

/** Expo Go ortamında mıyız kontrol et */
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Constants.appOwnership === 'expo';

// Expo Go'da top-level require yapmamak için lazy load tanımlıyoruz.
// SDK 53+'da Expo Go üzerinde expo-notifications top-level load edildiğinde hata verir.
let NotificationsModule: typeof import('expo-notifications') | null = null;

function getNotificationsModule() {
  if (isExpoGo) return null;
  if (!NotificationsModule) {
    try {
      NotificationsModule = require('expo-notifications');
      NotificationsModule?.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    } catch (e) {
      console.warn('[Notifications] Failed to load expo-notifications:', e);
      NotificationsModule = null;
    }
  }
  return NotificationsModule;
}

const FRIDAY_NOTIF_ID_KEY = 'friday-cuma-weekly';

/** Dile göre bildirim içeriği */
const getContent = (language: 'tr' | 'en') => {
  if (language === 'en') {
    return {
      title: '🕌 Blessed Friday | Salawat Reminder 🤲',
      body: '"Whoever sends blessings upon me once, Allah will send blessings upon him ten times." (Muslim) Light up your day with 100 Salawat ✨',
      data: { type: 'friday_salawat' },
      sound: true,
    };
  }
  return {
    title: '🕌 Cumanız Mübarek Olsun 🤲',
    body: '"Kim bana bir defa salavat getirirse, Allah ona on defa rahmet eder." (Müslim) Gününüzü 100 Cuma Salavatı ile nurlandırın ✨',
    data: { type: 'friday_salawat' },
    sound: true,
  };
};

/** Bildirim izni iste */
export const requestNotificationPermission = async (): Promise<boolean> => {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    console.warn('[Notifications] Permission error:', e);
    return false;
  }
};

/** Her Cuma 09:00'da tekrarlayan bildirim planla */
export const scheduleFridayNotification = async (
  language: 'tr' | 'en' = 'tr'
): Promise<void> => {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  try {
    await cancelFridayNotification();

    const content = getContent(language);

    await Notifications.scheduleNotificationAsync({
      identifier: FRIDAY_NOTIF_ID_KEY,
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 6, // 1=Pazar, 2=Pazartesi, ... 6=Cuma, 7=Cumartesi
        hour: 9,
        minute: 0,
      },
    });
  } catch (e) {
    console.warn('[Notifications] Schedule error:', e);
  }
};

/** Cuma bildirimini iptal et */
export const cancelFridayNotification = async (): Promise<void> => {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(FRIDAY_NOTIF_ID_KEY).catch(() => {});
  } catch (e) {
    // ignore
  }
};

/** İzin al + bildirimi planla (tek çağrıyla) */
export const requestAndScheduleFridayNotif = async (
  language: 'tr' | 'en' = 'tr'
): Promise<boolean> => {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return false;
    await scheduleFridayNotification(language);
    return true;
  } catch (e) {
    console.warn('[Notifications] Request & Schedule error:', e);
    return false;
  }
};

/** Bildirim tıklanma dinleyicisi kur (Production için) */
export const setupNotificationResponseListener = (callback: () => void): (() => void) => {
  const Notifications = getNotificationsModule();
  if (!Notifications) return () => {};
  try {
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      callback();
    });
    return () => sub.remove();
  } catch (e) {
    return () => {};
  }
};

/** Bugün Cuma mı? (Expo Go ve APK dahil 100% sorunsuz çalışır) */
export const isTodayFriday = (): boolean => {
  return new Date().getDay() === 5; // 0=Pazar, 5=Cuma
};
