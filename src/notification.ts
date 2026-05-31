import notifee, { AndroidImportance, TriggerType } from '@notifee/react-native';

// Crée le canal Android (obligatoire Android 8+)
export async function createNotificationChannel() {
  await notifee.createChannel({
    id: 'prayer_channel',
    name: 'Horaires de Prière',
    importance: AndroidImportance.HIGH,
    sound: 'adhan',        // nom du fichier son dans android/app/src/main/res/raw/adhan.mp3
    vibration: true,
  });
}

// Demande la permission (iOS + Android 13+)
export async function requestNotificationPermission() {
  await notifee.requestPermission();
}

// Planifie une notification pour une prière donnée
export async function schedulePrayerNotification(
  prayerName: string,
  prayerTimeStr: string, // format "HH:MM"
  minutesBefore: number = 10
) {
  const [hours, minutes] = prayerTimeStr.split(':').map(Number);

  const now = new Date();
  const prayerDate = new Date();
  prayerDate.setHours(hours, minutes, 0, 0);

  // Soustraire les minutes d'avance
  prayerDate.setMinutes(prayerDate.getMinutes() - minutesBefore);

  // Si l'heure est déjà passée aujourd'hui, planifier pour demain
  if (prayerDate <= now) {
    prayerDate.setDate(prayerDate.getDate() + 1);
  }

  await notifee.createTriggerNotification(
    {
      title: `🕌 ${prayerName}`,
      body: `La prière de ${prayerName} dans ${minutesBefore} minutes`,
      android: {
        channelId: 'prayer_channel',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        sound: 'adhan',
      },
      ios: {
        sound: 'azan1.mp3',
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: prayerDate.getTime(),
    }
  );
}

// Planifie toutes les prières du jour
export async function scheduleAllPrayers(
  times: Record<string, string>,
  minutesBefore: number = 10
) {
  // Annule les anciennes notifications avant d'en créer de nouvelles
  await notifee.cancelAllNotifications();

  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (const prayer of prayers) {
    if (times[prayer]) {
      await schedulePrayerNotification(prayer, times[prayer], minutesBefore);
    }
  }
}