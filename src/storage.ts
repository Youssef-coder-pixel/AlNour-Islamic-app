import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PRAYER_TIMES: 'cached_prayer_times',
  PRAYER_DATE:  'cached_prayer_date',
  LOCATION:     'cached_location',
  SURAHS:       'cached_surahs',
  SURAH_PREFIX: 'cached_surah_',
};

// ── Prayer times ──────────────────────────────

export async function savePrayerTimes(
  times: Record<string, string>,
  location: { latitude: number; longitude: number; cityName: string }
) {
  const today = new Date().toDateString();
  await AsyncStorage.setItem(KEYS.PRAYER_TIMES, JSON.stringify(times));
  await AsyncStorage.setItem(KEYS.PRAYER_DATE, today);
  await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
}

export async function loadCachedPrayerTimes(): Promise<{
  times: Record<string, string>;
  location: { latitude: number; longitude: number; cityName: string };
  isToday: boolean;
} | null> {
  try {
    const timesStr   = await AsyncStorage.getItem(KEYS.PRAYER_TIMES);
    const dateStr    = await AsyncStorage.getItem(KEYS.PRAYER_DATE);
    const locationStr = await AsyncStorage.getItem(KEYS.LOCATION);

    if (!timesStr || !dateStr || !locationStr) return null;

    const isToday = dateStr === new Date().toDateString();
    return {
      times: JSON.parse(timesStr),
      location: JSON.parse(locationStr),
      isToday,
    };
  } catch {
    return null;
  }
}

// ── Surahs list ───────────────────────────────

export async function saveSurahs(surahs: any[]) {
  await AsyncStorage.setItem(KEYS.SURAHS, JSON.stringify(surahs));
}

export async function loadCachedSurahs(): Promise<any[] | null> {
  try {
    const str = await AsyncStorage.getItem(KEYS.SURAHS);
    return str ? JSON.parse(str) : null;
  } catch {
    return null;
  }
}

// ── Surah detail (verses) ─────────────────────

// Surah detail (arabe + traduction + translittération)
export async function saveSurahDetail(number: number, data: {
    arabic: any[];
    translation: any[];
    transliteration: any[];
  }) {
    await AsyncStorage.setItem(
      `${KEYS.SURAH_PREFIX}${number}`,
      JSON.stringify(data)
    );
  }
  
  export async function loadCachedSurahDetail(number: number): Promise<{
    arabic: any[];
    translation: any[];
    transliteration: any[];
  } | null> {
    try {
      const str = await AsyncStorage.getItem(`${KEYS.SURAH_PREFIX}${number}`);
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  }