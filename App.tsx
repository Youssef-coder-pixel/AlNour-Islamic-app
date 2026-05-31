import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageBackground,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
  Animated,
  Switch,
  Vibration,
  Modal,
  TextInput,
  I18nManager,
} from 'react-native';

import axios from 'axios';
import Geolocation from '@react-native-community/geolocation';
import CompassHeading from 'react-native-compass-heading';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  createNotificationChannel,
  requestNotificationPermission,
  scheduleAllPrayers,
} from './src/notification';

import QuizScreen from './src/QuizScreen';

import {
  savePrayerTimes,
  loadCachedPrayerTimes,
  saveSurahs,
  loadCachedSurahs,
  saveSurahDetail,
  loadCachedSurahDetail,
} from './src/storage';

import { tr, Lang, ISLAMIC_EVENTS_KEYS } from './src/i18n';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ─────────────────────────────────────────────
// TYPES & CONSTANTS
// ─────────────────────────────────────────────

type Settings = {
  darkMode: boolean;
  lang: Lang;
  notifEnabled: boolean;
  notifMinutes: number;
};

const DEFAULT_SETTINGS: Settings = {
  darkMode: true,
  lang: 'ar',
  notifEnabled: true,
  notifMinutes: 10,
};

const LANGS: { key: Lang; label: string }[] = [
  { key: 'ar', label: 'العربية' },
  { key: 'fr', label: 'Français' },
  { key: 'en', label: 'English' },
];

const GOLD      = '#c9a227';
const GOLD_DIM  = 'rgba(201,162,39,0.3)';
const WHITE_DIM = 'rgba(255,255,255,0.45)';
const GREEN     = '#00e676';

// ─────────────────────────────────────────────
// Themes
// ─────────────────────────────────────────────

const darkTheme = {
  gradientColors: ['#0f2027', '#203a43', '#2c5364'] as [string, string, string],
  cardBg: 'rgba(255,255,255,0.1)',
  cardBorder: GOLD_DIM,
  textPrimary: '#ffffff',
  textSecondary: WHITE_DIM,
  listBg: '#1a1a2e',
  listBorder: '#2a2a3e',
  surahAr: '#ffffff',
  surahEn: 'rgba(255,255,255,0.5)',
  headerBg: '#0f2027',
  tabBg: '#0f2027',
  tabBorder: 'rgba(201,162,39,0.2)',
  calCellBg: 'rgba(255,255,255,0.05)',
  calCellBorder: 'rgba(255,255,255,0.08)',
  calWeekDay: 'rgba(255,255,255,0.4)',
  modalBg: '#1a2430',
};

const lightTheme = {
  gradientColors: ['#f5f0e8', '#ede4d0', '#e0d4b8'] as [string, string, string],
  cardBg: 'rgba(255,255,255,0.75)',
  cardBorder: GOLD_DIM,
  textPrimary: '#1a1a1a',
  textSecondary: 'rgba(80,60,20,0.6)',
  listBg: '#faf7f0',
  listBorder: '#e8dfc8',
  surahAr: '#1a1a1a',
  surahEn: '#666666',
  headerBg: '#2c1a00',
  tabBg: '#faf7f0',
  tabBorder: GOLD_DIM,
  calCellBg: 'rgba(255,255,255,0.6)',
  calCellBorder: 'rgba(201,162,39,0.15)',
  calWeekDay: 'rgba(80,60,20,0.5)',
  modalBg: '#f5f0e8',
};

function getTheme(darkMode: boolean) {
  return darkMode ? darkTheme : lightTheme;
}

// ─────────────────────────────────────────────
// useSettings
// ─────────────────────────────────────────────

function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.getItem('app_settings').then((val) => {
      if (val) setSettings(JSON.parse(val));
    });
  }, []);

  const save = async (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await AsyncStorage.setItem('app_settings', JSON.stringify(next));
    if (patch.lang !== undefined) {
      const isRTL = patch.lang === 'ar';
      if (I18nManager.isRTL !== isRTL) I18nManager.forceRTL(isRTL);
    }
  };

  return { settings, save };
}

// ─────────────────────────────────────────────
// useLocation
// ─────────────────────────────────────────────

function useLocation(lang: Lang) {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    cityName: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const DEFAULT_LOCATION = {
    latitude: 34.7406,
    longitude: 10.7603,
    cityName: tr('default_location', lang),
  };

  useEffect(() => {
    (async () => {
      const cached = await loadCachedPrayerTimes();
      if (cached) { setLocation(cached.location); setLoading(false); }

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: tr('perm_title', lang),
            message: tr('perm_message', lang),
            buttonPositive: tr('perm_ok', lang),
            buttonNegative: tr('perm_cancel', lang),
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          if (!cached) setLocation(DEFAULT_LOCATION);
          setLoading(false);
          return;
        }
      }

      Geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const acceptLang = lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr' : 'en';
            const geoRes = await axios.get(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
              { headers: { 'Accept-Language': acceptLang } }
            );
            const addr = geoRes.data.address;
            const cityName = addr.city || addr.town || addr.village || addr.county || tr('your_location', lang);
            setLocation({ latitude, longitude, cityName });
          } catch {
            setLocation({ latitude, longitude, cityName: tr('your_location', lang) });
          }
          setLoading(false);
        },
        () => {
          if (!cached) setLocation(DEFAULT_LOCATION);
          setLoading(false);
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 }
      );
    })();
  }, [lang]);

  return { location, loading };
}

// ─────────────────────────────────────────────
// Hijri helpers
// ─────────────────────────────────────────────

function getHijriDate(lang: Lang): string {
  try {
    const locale = lang === 'ar' ? 'ar-TN-u-ca-islamic' : lang === 'fr' ? 'fr-TN-u-ca-islamic' : 'en-TN-u-ca-islamic';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch { return ''; }
}

function gregorianToHijri(date: Date): { day: number; month: number; year: number; monthName: string } {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'numeric', year: 'numeric' });
    const parts = fmt.formatToParts(date);
    const day   = parseInt(parts.find(p => p.type === 'day')?.value   ?? '1');
    const month = parseInt(parts.find(p => p.type === 'month')?.value ?? '1');
    const year  = parseInt(parts.find(p => p.type === 'year')?.value  ?? '1446');
    return { day, month, year, monthName: '' };
  } catch { return { day: 1, month: 1, year: 1446, monthName: '' }; }
}

function getHijriMonthDays(hijriYear: number, hijriMonth: number): { greg: Date; hijriDay: number }[] {
  const days: { greg: Date; hijriDay: number }[] = [];

  function hijriToJDN(y: number, m: number, d: number): number {
    return Math.trunc((11 * y + 3) / 30) + 354 * y + 30 * m - Math.trunc((m - 1) / 2) + d + 1948440 - 385;
  }

  function jdnToGreg(jdn: number): Date {
    const l  = jdn + 68569;
    const n  = Math.trunc((4 * l) / 146097);
    const l2 = l - Math.trunc((146097 * n + 3) / 4);
    const i  = Math.trunc((4000 * (l2 + 1)) / 1461001);
    const l3 = l2 - Math.trunc((1461 * i) / 4) + 31;
    const j  = Math.trunc((80 * l3) / 2447);
    const day   = l3 - Math.trunc((2447 * j) / 80);
    const l4    = Math.trunc(j / 11);
    const month = j + 2 - 12 * l4;
    const year  = 100 * (n - 49) + i + l4;
    return new Date(year, month - 1, day);
  }

  for (let d = 1; d <= 30; d++) {
    const jdn      = hijriToJDN(hijriYear, hijriMonth, d);
    const gregDate = jdnToGreg(jdn);
    const h        = gregorianToHijri(gregDate);
    if (h.year === hijriYear && h.month === hijriMonth) {
      days.push({ greg: gregDate, hijriDay: d });
    } else if (days.length > 0) { break; }
  }
  return days;
}

function getEventForDay(hijriMonth: number, hijriDay: number, lang: Lang): string | null {
  const key = ISLAMIC_EVENTS_KEYS[`${hijriMonth}-${hijriDay}`];
  return key ? tr(key, lang) : null;
}

// ─────────────────────────────────────────────
// PRAYER SCREEN 
// ─────────────────────────────────────────────

function PrayerScreen({
  settings,
  saveSettings,
}: {
  settings: Settings;
  saveSettings: (p: Partial<Settings>) => void;
}) {
  const theme = getTheme(settings.darkMode);
  const lang  = settings.lang;

  const prayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const getName = (key: string) => tr('prayer_' + key, lang);

  const { location, loading: locationLoading } = useLocation(lang);
  const [times, setTimes]                 = useState<Record<string, string>>({});
  const [currentPrayer, setCurrentPrayer] = useState('');
  const [nextPrayer, setNextPrayer]       = useState('');
  const [countdown, setCountdown]         = useState('');
  const [clock, setClock]                 = useState('');
  const [hijriDate]                       = useState(getHijriDate(lang));
  const [isOffline, setIsOffline]         = useState(false);

  useEffect(() => {
    (async () => {
      const cached = await loadCachedPrayerTimes();
      if (cached) {
        setTimes(cached.times);
        if (!cached.isToday) setIsOffline(true);
      }
      if (!location) return;
      try {
        const res = await axios.get(
          `https://api.aladhan.com/v1/timings?latitude=${location.latitude}&longitude=${location.longitude}&method=2`
        );
        const fetched = res.data.data.timings;
        setTimes(fetched);
        setIsOffline(false);
        await savePrayerTimes(fetched, location);
        if (settings.notifEnabled) {
          await createNotificationChannel();
          await requestNotificationPermission();
          await scheduleAllPrayers(fetched, settings.notifMinutes);
        }
      } catch { setIsOffline(true); }
    })();
  }, [location]);

  useEffect(() => {
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [times, lang]);

  const tick = () => {
    const now = new Date();
    const locale = lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-TN' : 'en-US';
    setClock(now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    if (!times.Fajr) return;
    const cur = now.getHours() * 60 + now.getMinutes();
    for (let i = 0; i < prayers.length; i++) {
      const t = times[prayers[i]];
      if (!t) continue;
      const [h, m] = t.split(':').map(Number);
      if (cur < h * 60 + m) {
        setNextPrayer(prayers[i]);
        setCurrentPrayer(prayers[i === 0 ? prayers.length - 1 : i - 1]);
        const diff = h * 60 + m - cur;
        if (lang === 'ar')      setCountdown(`${Math.floor(diff / 60)} س ${diff % 60} د`);
        else if (lang === 'fr') setCountdown(`${Math.floor(diff / 60)}h ${diff % 60}min`);
        else                    setCountdown(`${Math.floor(diff / 60)}h ${diff % 60}m`);
        return;
      }
    }
    setNextPrayer('Fajr');
    setCurrentPrayer('Isha');
  };

  if (locationLoading && Object.keys(times).length === 0) {
    return (
      <LinearGradient colors={theme.gradientColors} style={styles.prayerContainer}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={GOLD} />
          <Text style={[styles.loadingText, { color: theme.textPrimary }]}>
            {tr('loading_prayer', lang)}
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.gradientColors} style={styles.prayerContainer}>
      {/* ← ScrollView ici — tout l'écran devient scrollable */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.prayerScrollContent}>

        {isOffline && (
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineText}>{tr('offline_data', lang)}</Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.bigClock, { color: theme.textPrimary }]}>{clock}</Text>
          {hijriDate ? <Text style={styles.hijriDate}>{hijriDate}</Text> : null}
          {location && <Text style={styles.cityName}>📍 {location.cityName}</Text>}
          <Text style={styles.nextText}>
            {tr('next_prayer', lang)} {getName(nextPrayer)}
          </Text>
          <Text style={[styles.countdown, { color: theme.textPrimary }]}>{countdown}</Text>
        </View>

        {/* Délai notification */}
        <View style={styles.notifRow}>
          <Text style={[styles.notifLabel, { color: theme.textSecondary }]}>
            {tr('notify_before', lang)}
          </Text>
          {[5, 10, 15, 20].map((min) => (
            <TouchableOpacity
              key={min}
              style={[styles.notifBtn, settings.notifMinutes === min && styles.notifBtnActive]}
              onPress={() => saveSettings({ notifMinutes: min })}>
              <Text style={[styles.notifBtnText, settings.notifMinutes === min && styles.notifBtnTextActive]}>
                {min} {tr('min_unit', lang)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Cartes de prière */}
        <View style={styles.cardContainer}>
          {prayers.map((prayer) => (
            <View
              key={prayer}
              style={[
                styles.prayerCard,
                { backgroundColor: theme.cardBg },
                currentPrayer === prayer && styles.activePrayer,
              ]}>
              <Text style={[styles.prayerTime, { color: theme.textPrimary }]}>
                {times[prayer] ?? '—'}
              </Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.prayerName, { color: theme.textPrimary }]}>
                  {getName(prayer)}
                </Text>
                {lang === 'ar' && (
                  <Text style={[styles.prayerTranslit, { color: theme.textSecondary }]}>
                    {tr('prayer_' + prayer, 'en')}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Petit padding en bas pour éviter que la dernière carte touche la tab bar */}
        <View style={{ height: 20 }} />
      </ScrollView>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// DHIKR SCREEN
// ─────────────────────────────────────────────

type DhikrItem = {
  key: string;
  arabic: string;
  meaning: string;
  goal: number;
};

type DhikrSession = {
  date: string;
  dhikrKey: string;
  arabic: string;
  count: number;
};

const PRESET_DHIKRS: DhikrItem[] = [
  { key: 'subhan',      arabic: 'سُبْحَانَ اللهِ',       meaning: 'dhikr_meaning_subhan',    goal: 33  },
  { key: 'hamd',        arabic: 'الحَمْدُ للهِ',          meaning: 'dhikr_meaning_hamd',      goal: 33  },
  { key: 'akbar',       arabic: 'اللهُ أَكْبَر',          meaning: 'dhikr_meaning_akbar',     goal: 33  },
  { key: 'lailaha',     arabic: 'لَا إِلَهَ إِلَّا اللهُ', meaning: 'dhikr_meaning_lailaha',  goal: 100 },
  { key: 'astaghfir',   arabic: 'أَسْتَغْفِرُ اللهَ',     meaning: 'dhikr_meaning_astaghfir', goal: 100 },
];

function DhikrScreen({ settings }: { settings: Settings }) {
  const theme = getTheme(settings.darkMode);
  const lang  = settings.lang;

  // ── States ──────────────────────────────────
  const [selectedIndex,  setSelectedIndex]  = useState(0);
  const [count,          setCount]          = useState(0);
  const [cycles,         setCycles]         = useState(0);
  const [totalCount,     setTotalCount]     = useState(0);
  const [sessions,       setSessions]       = useState<DhikrSession[]>([]);
  const [showHistory,    setShowHistory]    = useState(false);
  const [showCustom,     setShowCustom]     = useState(false);
  const [customArabic,   setCustomArabic]   = useState('');
  const [customGoal,     setCustomGoal]     = useState('33');
  const [customDhikrs,   setCustomDhikrs]   = useState<DhikrItem[]>([]);
  const [vibrationOn,    setVibrationOn]    = useState(true);
  const [cycleMessage,   setCycleMessage]   = useState('');
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  // Animation du bouton tap
  const scaleAnim = useRef(new Animated.Value(1)).current;
  // Animation du ring
  const ringAnim  = useRef(new Animated.Value(0)).current;

  const allDhikrs = [...PRESET_DHIKRS, ...customDhikrs];
  const current   = allDhikrs[selectedIndex] ?? PRESET_DHIKRS[0];

  // ── Charger depuis AsyncStorage ─────────────
  useEffect(() => {
    AsyncStorage.getItem('dhikr_sessions').then(val => {
      if (val) setSessions(JSON.parse(val));
    });
    AsyncStorage.getItem('dhikr_custom').then(val => {
      if (val) setCustomDhikrs(JSON.parse(val));
    });
    AsyncStorage.getItem('dhikr_vibration').then(val => {
      if (val !== null) setVibrationOn(JSON.parse(val));
    });
  }, []);

  // Remettre le compteur à 0 quand on change de dhikr
  useEffect(() => {
    setCount(0);
    setCycles(0);
    Animated.timing(ringAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [selectedIndex]);

  // ── Action principale : appui sur le bouton ──
  const handleTap = () => {
    // Animation du bouton
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 120, useNativeDriver: true }),
    ]).start();

    const newCount = count + 1;
    const newTotal = totalCount + 1;
    setCount(newCount);
    setTotalCount(newTotal);

    // Animer le ring
    Animated.timing(ringAnim, {
      toValue: newCount / current.goal,
      duration: 150,
      useNativeDriver: false,
    }).start();

    // Vibration légère
    if (vibrationOn) Vibration.vibrate(30);

    // Cycle complété
    if (newCount >= current.goal) {
      const newCycles = cycles + 1;
      setCycles(newCycles);
      setCount(0);
      Animated.timing(ringAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();

      // Vibration spéciale à la fin du cycle
      if (vibrationOn) Vibration.vibrate([0, 80, 60, 80, 60, 80]);

      // Message flash
      setCycleMessage(tr('dhikr_cycle_done', lang));
      setTimeout(() => setCycleMessage(''), 2000);

      // Sauvegarder la session
      saveSession(current, newCycles * current.goal);
    }
  };

  const saveSession = async (dhikr: DhikrItem, count: number) => {
    const session: DhikrSession = {
      date: new Date().toLocaleDateString(lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-TN' : 'en-US'),
      dhikrKey: dhikr.key,
      arabic: dhikr.arabic,
      count,
    };
    const updated = [session, ...sessions].slice(0, 50); // garder 50 max
    setSessions(updated);
    await AsyncStorage.setItem('dhikr_sessions', JSON.stringify(updated));
  };

  const handleReset = () => {
    setCount(0);
    setCycles(0);
    Animated.timing(ringAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const handleSaveCustom = async () => {
    if (!customArabic.trim()) return;
    const goal = parseInt(customGoal) || 33;
    const newDhikr: DhikrItem = {
      key: `custom_${Date.now()}`,
      arabic: customArabic.trim(),
      meaning: customArabic.trim(),
      goal,
    };
    const updated = [...customDhikrs, newDhikr];
    setCustomDhikrs(updated);
    await AsyncStorage.setItem('dhikr_custom', JSON.stringify(updated));
    setShowCustom(false);
    setCustomArabic('');
    setCustomGoal('33');
    setSelectedIndex(allDhikrs.length); // sélectionner le nouveau
  };

  const toggleVibration = async (val: boolean) => {
    setVibrationOn(val);
    await AsyncStorage.setItem('dhikr_vibration', JSON.stringify(val));
  };

  // Nombre de jours actifs
  const uniqueDays = new Set(sessions.map(s => s.date)).size;

  // Calcul de la circonférence pour le ring SVG (r=90 → c=565)
  const CIRCUMFERENCE = 2 * Math.PI * 90;
  const strokeDashoffset = ringAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  return (
    <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={dhikrStyles.container}>

        {/* Titre */}
        <Text style={dhikrStyles.title}>{tr('dhikr_title', lang)}</Text>

        {/* Sélecteur de dhikr — scroll horizontal */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={dhikrStyles.selectorScroll}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
          {allDhikrs.map((d, i) => (
            <TouchableOpacity
              key={d.key}
              style={[
                dhikrStyles.selectorBtn,
                { borderColor: selectedIndex === i ? GOLD : GOLD_DIM },
                selectedIndex === i && dhikrStyles.selectorBtnActive,
              ]}
              onPress={() => setSelectedIndex(i)}>
              <Text style={[
                dhikrStyles.selectorText,
                { color: selectedIndex === i ? GOLD : theme.textSecondary },
              ]}>
                {d.arabic.split(' ').slice(0, 2).join(' ')}
              </Text>
            </TouchableOpacity>
          ))}
          {/* Bouton ajouter */}
          <TouchableOpacity
            style={[dhikrStyles.selectorBtn, { borderColor: GOLD_DIM, borderStyle: 'dashed' }]}
            onPress={() => setShowCustom(true)}>
            <Text style={{ color: GOLD, fontSize: 18 }}>+</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Texte arabe principal */}
        <Text style={dhikrStyles.arabicMain}>{current.arabic}</Text>
        <Text style={[dhikrStyles.meaning, { color: theme.textSecondary }]}>
          {tr(current.meaning, lang)}
        </Text>

        {/* Ring de progression */}
        <View style={dhikrStyles.ringContainer}>
          <Animated.View style={dhikrStyles.ringWrapper}>
            {/* SVG Ring via View borders — technique pure RN */}
            <View style={dhikrStyles.ringOuter}>
              {/* Track (fond du ring) */}
              <View style={dhikrStyles.ringTrack} />
              {/* Progress — on utilise une rotation pour simuler le remplissage */}
              <View style={[dhikrStyles.ringProgress, {
                borderColor: count > 0 ? GOLD : 'transparent',
              }]} />
            </View>
            {/* Centre */}
            <View style={dhikrStyles.ringCenter}>
              <Text style={dhikrStyles.countBig}>{count}</Text>
              <Text style={[dhikrStyles.countGoal, { color: theme.textSecondary }]}>
                / {current.goal}
              </Text>
              {cycles > 0 && (
                <Text style={dhikrStyles.cyclesLabel}>
                  {cycles}× {tr('dhikr_cycles', lang)}
                </Text>
              )}
            </View>
          </Animated.View>

          {/* Message de cycle */}
          {cycleMessage ? (
            <View style={dhikrStyles.cycleMsgBadge}>
              <Text style={dhikrStyles.cycleMsgText}>{cycleMessage}</Text>
            </View>
          ) : null}
        </View>

        {/* Bouton TAP principal */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={dhikrStyles.tapButton}
            onPress={handleTap}
            activeOpacity={0.85}>
            <Text style={dhikrStyles.tapIcon}>﷽</Text>
            <Text style={dhikrStyles.tapHint}>{tr('dhikr_tap_hint', lang)}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Stats */}
        <View style={dhikrStyles.statsRow}>
          <View style={[dhikrStyles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={dhikrStyles.statVal}>{cycles}</Text>
            <Text style={[dhikrStyles.statLabel, { color: theme.textSecondary }]}>
              {tr('dhikr_cycles', lang)}
            </Text>
          </View>
          <View style={[dhikrStyles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={dhikrStyles.statVal}>{totalCount}</Text>
            <Text style={[dhikrStyles.statLabel, { color: theme.textSecondary }]}>
              {tr('dhikr_total', lang)}
            </Text>
          </View>
          <View style={[dhikrStyles.statCard, { backgroundColor: theme.cardBg }]}>
            <Text style={dhikrStyles.statVal}>{uniqueDays}</Text>
            <Text style={[dhikrStyles.statLabel, { color: theme.textSecondary }]}>
              {tr('dhikr_days', lang)}
            </Text>
          </View>
        </View>

        {/* Vibration toggle + Reset + Historique */}
        <View style={dhikrStyles.actionsRow}>
          <TouchableOpacity
            style={[dhikrStyles.actionBtn, { borderColor: GOLD_DIM }]}
            onPress={handleReset}>
            <Icon name="refresh" size={16} color={theme.textSecondary} />
            <Text style={[dhikrStyles.actionBtnText, { color: theme.textSecondary }]}>
              {tr('dhikr_reset', lang)}
            </Text>
          </TouchableOpacity>

          <View style={[dhikrStyles.actionBtn, { borderColor: GOLD_DIM, flexDirection: 'row', gap: 8 }]}>
            <Icon name="vibrate" size={16} color={vibrationOn ? GOLD : theme.textSecondary} />
            <Switch
              value={vibrationOn}
              onValueChange={toggleVibration}
              trackColor={{ false: '#555', true: GOLD }}
              thumbColor="#fff"
              style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
            />
          </View>

          <TouchableOpacity
            style={[dhikrStyles.actionBtn, { borderColor: GOLD_DIM }]}
            onPress={() => setShowHistory(true)}>
            <Icon name="history" size={16} color={theme.textSecondary} />
            <Text style={[dhikrStyles.actionBtnText, { color: theme.textSecondary }]}>
              {tr('dhikr_history', lang)}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ── Modal Historique ── */}
      <Modal
        visible={showHistory}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHistory(false)}>
        <View style={dhikrStyles.modalOverlay}>
          <View style={[dhikrStyles.modalCard, { backgroundColor: theme.modalBg }]}>
            <Text style={dhikrStyles.modalTitle}>{tr('dhikr_history', lang)}</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {sessions.length === 0 ? (
                <Text style={[dhikrStyles.noHistory, { color: theme.textSecondary }]}>
                  {tr('dhikr_no_history', lang)}
                </Text>
              ) : (
                sessions.map((s, i) => (
                  <View key={i} style={[dhikrStyles.historyRow, { borderColor: GOLD_DIM }]}>
                    <View style={dhikrStyles.historyLeft}>
                      <Text style={dhikrStyles.historyArabic}>{s.arabic}</Text>
                      <Text style={[dhikrStyles.historyDate, { color: theme.textSecondary }]}>
                        {s.date}
                      </Text>
                    </View>
                    <View style={dhikrStyles.historyBadge}>
                      <Text style={dhikrStyles.historyCount}>{s.count}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
            <TouchableOpacity
              style={dhikrStyles.closeBtn}
              onPress={() => setShowHistory(false)}>
              <Text style={dhikrStyles.closeBtnText}>
                {tr('dhikr_cancel', lang)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Modal Dhikr personnalisé ── */}
      <Modal
        visible={showCustom}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCustom(false)}>
        <View style={dhikrStyles.modalOverlay}>
          <View style={[dhikrStyles.modalCard, { backgroundColor: theme.modalBg }]}>
            <Text style={dhikrStyles.modalTitle}>{tr('dhikr_custom_btn', lang)}</Text>

            <TextInput
              style={[dhikrStyles.customInput, { color: theme.textPrimary, borderColor: GOLD_DIM }]}
              placeholder={tr('dhikr_custom_placeholder', lang)}
              placeholderTextColor={theme.textSecondary}
              value={customArabic}
              onChangeText={setCustomArabic}
              textAlign="right"
              multiline
            />

            <Text style={[dhikrStyles.goalPickerLabel, { color: theme.textSecondary }]}>
              {tr('dhikr_goal_label', lang)}
            </Text>
            <View style={dhikrStyles.goalBtns}>
              {['33', '99', '100'].map(g => (
                <TouchableOpacity
                  key={g}
                  style={[
                    dhikrStyles.goalBtn,
                    { borderColor: customGoal === g ? GOLD : GOLD_DIM },
                    customGoal === g && { backgroundColor: 'rgba(201,162,39,0.2)' },
                  ]}
                  onPress={() => setCustomGoal(g)}>
                  <Text style={{ color: customGoal === g ? GOLD : theme.textSecondary, fontSize: 16 }}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
              <TextInput
                style={[dhikrStyles.goalInput, { color: theme.textPrimary, borderColor: GOLD_DIM }]}
                placeholder={tr('dhikr_goal_custom', lang)}
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
                maxLength={4}
                value={!['33', '99', '100'].includes(customGoal) ? customGoal : ''}
                onChangeText={(v) => setCustomGoal(v)}
              />
            </View>

            <View style={dhikrStyles.modalBtnsRow}>
              <TouchableOpacity
                style={[dhikrStyles.modalBtn, { borderColor: GOLD_DIM }]}
                onPress={() => { setShowCustom(false); setCustomArabic(''); setCustomGoal('33'); }}>
                <Text style={{ color: theme.textSecondary }}>{tr('dhikr_cancel', lang)}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[dhikrStyles.modalBtn, { backgroundColor: GOLD, borderColor: GOLD }]}
                onPress={handleSaveCustom}>
                <Text style={{ color: '#000', fontWeight: '600' }}>{tr('dhikr_save', lang)}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// QIBLA SCREEN
// ─────────────────────────────────────────────

function QiblaScreen({ route }: any) {
  const darkMode: boolean = route?.params?.darkMode ?? true;
  const lang: Lang        = route?.params?.lang ?? 'ar';
  const theme = getTheme(darkMode);

  const { location, loading } = useLocation(lang);
  const [qiblaAngle, setQiblaAngle] = useState(0);
  const [isAligned, setIsAligned]   = useState(false);
  const arrowRotation   = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);
  const alignedRef      = useRef(false);

  const calculateQibla = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const r = (v: number) => (v * Math.PI) / 180;
    const d = (v: number) => (v * 180) / Math.PI;
    const dLon = r(lon2 - lon1);
    const y = Math.sin(dLon) * Math.cos(r(lat2));
    const x = Math.cos(r(lat1)) * Math.sin(r(lat2)) - Math.sin(r(lat1)) * Math.cos(r(lat2)) * Math.cos(dLon);
    return (d(Math.atan2(y, x)) + 360) % 360;
  };

  useEffect(() => {
    if (!location) return;
    setQiblaAngle(calculateQibla(location.latitude, location.longitude, 21.4225, 39.8262));
  }, [location]);

  useEffect(() => {
    CompassHeading.start(3, ({ heading }: { heading: number }) => {
      let delta = qiblaAngle - heading - currentRotation.current;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;
      const newVal = currentRotation.current + delta;
      currentRotation.current = newVal;
      Animated.spring(arrowRotation, {
        toValue: newVal, useNativeDriver: true, friction: 7, tension: 40,
      }).start();
      const diff = Math.abs(((qiblaAngle - heading) + 180) % 360 - 180);
      if (diff <= 5 && !alignedRef.current) {
        alignedRef.current = true;
        setIsAligned(true);
        Vibration.vibrate([0, 80, 60, 80]);
      } else if (diff > 5 && alignedRef.current) {
        alignedRef.current = false;
        setIsAligned(false);
      }
    });
    return () => CompassHeading.stop();
  }, [qiblaAngle]);

  const spin = arrowRotation.interpolate({
    inputRange: [-720, 720],
    outputRange: ['-720deg', '720deg'],
  });

  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);

  if (loading) {
    return (
      <LinearGradient colors={theme.gradientColors} style={styles.qiblaContainer}>
        <ActivityIndicator size="large" color={GOLD} />
        <Text style={[styles.loadingText, { color: theme.textPrimary }]}>
          {tr('loading_location', lang)}
        </Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.gradientColors} style={styles.qiblaContainer}>
      <Text style={styles.qiblaTitle}>{tr('qibla_title', lang)}</Text>
      {location && <Text style={styles.cityName}>📍 {location.cityName}</Text>}
      {isAligned && (
        <View style={styles.alignedBadge}>
          <Text style={styles.alignedText}>{tr('aligned', lang)}</Text>
        </View>
      )}
      <View style={[styles.compassOuter, isAligned && styles.compassOuterAligned]}>
        {ticks.map((deg) => (
          <View key={deg} style={[
            styles.tick,
            {
              transform: [{ rotate: `${deg}deg` }],
              height: deg % 90 === 0 ? 16 : 8,
              backgroundColor: deg % 90 === 0 ? GOLD : 'rgba(201,162,39,0.35)',
            },
          ]} />
        ))}
        {[
          { label: 'N', top: 10,    left: '50%' as any, marginLeft: -8 },
          { label: 'S', bottom: 10, left: '50%' as any, marginLeft: -7 },
          { label: 'E', right: 10,  top: '50%'  as any, marginTop: -10 },
          { label: 'W', left: 10,   top: '50%'  as any, marginTop: -10 },
        ].map(({ label, ...pos }) => (
          <Text key={label} style={[styles.cardinalLabel, pos]}>{label}</Text>
        ))}
        <View style={styles.compassInner}>
          <Animated.View style={[styles.arrowWrapper, { transform: [{ rotate: spin }] }]}>
            <View style={[styles.arrowUp,  isAligned && styles.arrowUpAligned]} />
            <View style={[styles.arrowDot, isAligned && styles.arrowDotAligned]} />
            <View style={styles.arrowDown} />
          </Animated.View>
          <Text style={styles.kaabaIcon}>🕋</Text>
        </View>
      </View>
      <Text style={styles.qiblaDegree}>{Math.round(qiblaAngle)}°</Text>
      <Text style={[styles.qiblaSubLabel, { color: theme.textSecondary }]}>
        {tr('qibla_sub', lang)}
      </Text>
      <View style={[styles.qiblaInfoCard, { backgroundColor: theme.cardBg }]}>
        <View style={styles.qiblaInfoRow}>
          <Text style={[styles.qiblaInfoVal, { color: theme.textPrimary }]}>
            {location?.latitude.toFixed(4)}°
          </Text>
          <Text style={[styles.qiblaInfoLabel, { color: theme.textSecondary }]}>
            {tr('latitude', lang)}
          </Text>
        </View>
        <View style={styles.qiblaDivider} />
        <View style={styles.qiblaInfoRow}>
          <Text style={[styles.qiblaInfoVal, { color: theme.textPrimary }]}>
            {location?.longitude.toFixed(4)}°
          </Text>
          <Text style={[styles.qiblaInfoLabel, { color: theme.textSecondary }]}>
            {tr('longitude', lang)}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// HIJRI CALENDAR SCREEN
// ─────────────────────────────────────────────

function HijriCalendarScreen({ settings }: { settings: Settings }) {
  const theme = getTheme(settings.darkMode);
  const lang  = settings.lang;

  const todayHijri = gregorianToHijri(new Date());
  const [viewMonth,     setViewMonth]     = useState(todayHijri.month);
  const [viewYear,      setViewYear]      = useState(todayHijri.year);
  const [selectedDay,   setSelectedDay]   = useState<{ greg: Date; hijriDay: number } | null>(null);
  const [showConverter, setShowConverter] = useState(false);
  const [convGregDay,   setConvGregDay]   = useState('');
  const [convGregMonth, setConvGregMonth] = useState('');
  const [convGregYear,  setConvGregYear]  = useState('');
  const [convResult,    setConvResult]    = useState('');

  const monthDays = getHijriMonthDays(viewYear, viewMonth);
  const weekDays  = [0,1,2,3,4,5,6].map(i => tr(`cal_week_${i}`, lang));
  const hijriMonthName = (m: number) => tr(`hijri_${m}`, lang);

  const firstDayOfWeek = monthDays.length > 0 ? monthDays[0].greg.getDay() : 0;
  const paddedDays: (typeof monthDays[0] | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...monthDays,
  ];
  while (paddedDays.length % 7 !== 0) paddedDays.push(null);

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(v => v - 1); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(v => v + 1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  };

  const convertDate = () => {
    const d = parseInt(convGregDay);
    const m = parseInt(convGregMonth);
    const y = parseInt(convGregYear);
    if (isNaN(d) || isNaN(m) || isNaN(y) || m < 1 || m > 12 || d < 1 || d > 31) {
      setConvResult(tr('cal_invalid', lang));
      return;
    }
    const greg = new Date(y, m - 1, d);
    const h    = gregorianToHijri(greg);
    setConvResult(`${h.day} ${hijriMonthName(h.month)} ${h.year} ${tr('hijri_suffix', lang)}`);
  };

  const gregLocale    = lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-TN' : 'en-US';
  const selectedEvent = selectedDay ? getEventForDay(viewMonth, selectedDay.hijriDay, lang) : null;
  const monthEvents   = monthDays
    .map(d => ({ hijriDay: d.hijriDay, event: getEventForDay(viewMonth, d.hijriDay, lang) }))
    .filter(e => e.event !== null);

  return (
    <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={calStyles.container} showsVerticalScrollIndicator={false}>
        <View style={calStyles.pageHeader}>
          <Text style={calStyles.pageTitle}>{tr('cal_title', lang)}</Text>
          <TouchableOpacity style={calStyles.converterBtn} onPress={() => setShowConverter(true)}>
            <Icon name="swap-horizontal" size={18} color={GOLD} />
            <Text style={calStyles.converterBtnText}>{tr('cal_convert_btn', lang)}</Text>
          </TouchableOpacity>
        </View>
        <View style={[calStyles.todayCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <Text style={[calStyles.todayGreg, { color: theme.textSecondary }]}>
            {new Date().toLocaleDateString(gregLocale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={calStyles.todayHijri}>
            {todayHijri.day} {hijriMonthName(todayHijri.month)} {todayHijri.year} {tr('hijri_suffix', lang)}
          </Text>
          {getEventForDay(todayHijri.month, todayHijri.day, lang) && (
            <View style={calStyles.eventChip}>
              <Text style={calStyles.eventChipText}>🌟 {getEventForDay(todayHijri.month, todayHijri.day, lang)}</Text>
            </View>
          )}
        </View>
        <View style={calStyles.navRow}>
          <TouchableOpacity style={calStyles.navBtn} onPress={nextMonth}>
            <Icon name="chevron-left" size={22} color={GOLD} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={[calStyles.monthName, { color: theme.textPrimary }]}>{hijriMonthName(viewMonth)}</Text>
            <Text style={[calStyles.yearText, { color: theme.textSecondary }]}>{viewYear} {tr('hijri_suffix', lang)}</Text>
          </View>
          <TouchableOpacity style={calStyles.navBtn} onPress={prevMonth}>
            <Icon name="chevron-right" size={22} color={GOLD} />
          </TouchableOpacity>
        </View>
        <View style={calStyles.weekRow}>
          {weekDays.map((d, i) => (
            <Text key={i} style={[calStyles.weekDay, { color: theme.calWeekDay }]}>{d}</Text>
          ))}
        </View>
        <View style={calStyles.grid}>
          {paddedDays.map((item, idx) => {
            if (!item) return <View key={`e-${idx}`} style={calStyles.cell} />;
            const isToday    = item.greg.toDateString() === new Date().toDateString();
            const isSelected = selectedDay?.greg.toDateString() === item.greg.toDateString();
            const hasEvent   = !!getEventForDay(viewMonth, item.hijriDay, lang);
            return (
              <TouchableOpacity
                key={idx}
                style={[
                  calStyles.cell,
                  { backgroundColor: theme.calCellBg, borderColor: theme.calCellBorder },
                  isToday    && calStyles.cellToday,
                  isSelected && calStyles.cellSelected,
                ]}
                onPress={() => setSelectedDay(item)}>
                {hasEvent && <View style={calStyles.eventDot} />}
                <Text style={[calStyles.cellGreg, { color: theme.textSecondary }, isToday && { color: '#fff' }, isSelected && { color: '#000' }]}>
                  {item.greg.getDate()}
                </Text>
                <Text style={[calStyles.cellHijri, { color: theme.textPrimary }, isToday && { color: '#fff', fontWeight: '700' }, isSelected && { color: '#000', fontWeight: '700' }]}>
                  {item.hijriDay}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {selectedDay && (
          <View style={[calStyles.detailCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[calStyles.detailGreg, { color: theme.textSecondary }]}>
              {selectedDay.greg.toLocaleDateString(gregLocale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
            <Text style={calStyles.detailHijri}>
              {selectedDay.hijriDay} {hijriMonthName(viewMonth)} {viewYear} {tr('hijri_suffix', lang)}
            </Text>
            {selectedEvent
              ? <View style={calStyles.eventChip}><Text style={calStyles.eventChipText}>🌟 {selectedEvent}</Text></View>
              : <Text style={[calStyles.noEvent, { color: theme.textSecondary }]}>{tr('cal_no_event', lang)}</Text>
            }
          </View>
        )}
        {monthEvents.length > 0 && (
          <View style={calStyles.eventsSection}>
            <Text style={[calStyles.eventsSectionTitle, { color: theme.textPrimary }]}>
              📅 {tr('cal_events_title', lang)} {hijriMonthName(viewMonth)}
            </Text>
            {monthEvents.map((e) => (
              <View key={e.hijriDay} style={[calStyles.eventRow, { backgroundColor: theme.cardBg, borderColor: 'rgba(201,162,39,0.4)' }]}>
                <View style={calStyles.eventDayBadge}>
                  <Text style={calStyles.eventDayText}>{e.hijriDay}</Text>
                </View>
                <Text style={[calStyles.eventName, { color: theme.textPrimary }]}>{e.event}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
      <Modal visible={showConverter} transparent animationType="slide" onRequestClose={() => setShowConverter(false)}>
        <View style={calStyles.modalOverlay}>
          <View style={[calStyles.modalCard, { backgroundColor: theme.modalBg }]}>
            <Text style={calStyles.modalTitle}>{tr('cal_modal_title', lang)}</Text>
            <View style={calStyles.inputRow}>
              <TextInput style={[calStyles.input, { color: theme.textPrimary, borderColor: GOLD_DIM }]} placeholder={tr('cal_day', lang)} placeholderTextColor={theme.textSecondary} keyboardType="numeric" maxLength={2} value={convGregDay} onChangeText={setConvGregDay} />
              <TextInput style={[calStyles.input, { color: theme.textPrimary, borderColor: GOLD_DIM }]} placeholder={tr('cal_month_label', lang)} placeholderTextColor={theme.textSecondary} keyboardType="numeric" maxLength={2} value={convGregMonth} onChangeText={setConvGregMonth} />
              <TextInput style={[calStyles.input, { flex: 1.5, color: theme.textPrimary, borderColor: GOLD_DIM }]} placeholder={tr('cal_year_label', lang)} placeholderTextColor={theme.textSecondary} keyboardType="numeric" maxLength={4} value={convGregYear} onChangeText={setConvGregYear} />
            </View>
            <TouchableOpacity style={calStyles.convertBtn} onPress={convertDate}>
              <Text style={calStyles.convertBtnText}>{tr('cal_convert', lang)}</Text>
            </TouchableOpacity>
            {convResult ? (
              <View style={calStyles.resultBox}>
                <Text style={calStyles.resultText}>{convResult}</Text>
              </View>
            ) : null}
            <TouchableOpacity style={calStyles.closeBtn} onPress={() => { setShowConverter(false); setConvResult(''); setConvGregDay(''); setConvGregMonth(''); setConvGregYear(''); }}>
              <Text style={calStyles.closeBtnText}>{tr('cal_close', lang)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// SETTINGS SCREEN
// ─────────────────────────────────────────────

function SettingsScreen({ settings, saveSettings }: { settings: Settings; saveSettings: (p: Partial<Settings>) => void }) {
  const theme = getTheme(settings.darkMode);
  const lang  = settings.lang;

  const Section = ({ title }: { title: string }) => (
    <Text style={[styles.settingsSection, { color: GOLD }]}>{title}</Text>
  );

  const Row = ({ label, sub, right }: { label: string; sub?: string; right: React.ReactNode }) => (
    <View style={styles.settingsRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingsRowLabel, { color: theme.textPrimary }]}>{label}</Text>
        {sub ? <Text style={[styles.settingsRowSub, { color: theme.textSecondary }]}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );

  return (
    <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.settingsContainer}>
        <View style={styles.settingsHeader}>
          <Text style={styles.settingsTitle}>{tr('settings_title', lang)}</Text>
          <Text style={[styles.settingsSubtitle, { color: theme.textSecondary }]}>
            {tr('settings_sub', lang)}
          </Text>
        </View>
        <Section title={tr('settings_appearance', lang)} />
        <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <Row
            label={tr('settings_darkmode', lang)}
            sub={settings.darkMode ? tr('settings_dark_on', lang) : tr('settings_dark_off', lang)}
            right={<Switch value={settings.darkMode} onValueChange={(v) => saveSettings({ darkMode: v })} trackColor={{ false: '#c8b97a', true: GOLD }} thumbColor="#fff" />}
          />
        </View>
        <Section title={tr('settings_lang_section', lang)} />
        <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <View style={styles.langChoiceRow}>
            {LANGS.map(({ key, label }) => (
              <TouchableOpacity key={key} style={[styles.langChoiceBtn, settings.lang === key && styles.langChoiceBtnActive]} onPress={() => saveSettings({ lang: key })}>
                <Text style={[styles.langChoiceText, { color: theme.textSecondary }, settings.lang === key && styles.langChoiceTextActive]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <Section title={tr('settings_notif', lang)} />
        <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <Row
            label={tr('settings_notif_enable', lang)}
            sub={tr('settings_notif_sub', lang)}
            right={<Switch value={settings.notifEnabled} onValueChange={(v) => saveSettings({ notifEnabled: v })} trackColor={{ false: '#c8b97a', true: GOLD }} thumbColor="#fff" />}
          />
          {settings.notifEnabled && (
            <>
              <View style={styles.settingsDivider} />
              <Text style={[styles.settingsRowLabel, { paddingTop: 10, color: theme.textPrimary }]}>
                {tr('settings_notif_before', lang)}
              </Text>
              <View style={[styles.notifRow, { marginBottom: 10, marginTop: 6 }]}>
                {[5, 10, 15, 20].map((min) => (
                  <TouchableOpacity key={min} style={[styles.notifBtn, settings.notifMinutes === min && styles.notifBtnActive]} onPress={() => saveSettings({ notifMinutes: min })}>
                    <Text style={[styles.notifBtnText, settings.notifMinutes === min && styles.notifBtnTextActive]}>
                      {min} {tr('min_unit', lang)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>
        <Section title={tr('settings_about', lang)} />
        <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutAppName}>نور</Text>
            <Text style={[styles.aboutVersion, { color: theme.textSecondary }]}>{tr('settings_version', lang)}</Text>
            <Text style={[styles.aboutTeam, { color: theme.textSecondary }]}>
              Youssef Dejmaa · Ala Edin Hanechi · Rahma Chouaieb
            </Text>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

// ─────────────────────────────────────────────
// QURAN LIST
// ─────────────────────────────────────────────

function QuranScreen({ navigation, route }: any) {
  const darkMode: boolean = route?.params?.darkMode ?? true;
  const lang: Lang        = route?.params?.lang ?? 'ar';
  const theme = getTheme(darkMode);

  const [surahs,    setSurahs]    = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    (async () => {
      const cached = await loadCachedSurahs();
      if (cached) { setSurahs(cached); setLoading(false); }
      try {
        const res = await axios.get('https://api.alquran.cloud/v1/surah');
        setSurahs(res.data.data);
        setIsOffline(false);
        await saveSurahs(res.data.data);
      } catch {
        setIsOffline(true);
        if (!cached) setSurahs([]);
      } finally { setLoading(false); }
    })();
  }, []);

  if (loading && surahs.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.listBg }]}>
        <ActivityIndicator size="large" color={GOLD} />
        <Text style={[styles.loadingTextDark, { color: theme.textSecondary }]}>
          {tr('loading_quran', lang)}
        </Text>
      </View>
    );
  }

  const getRevelationType = (type: string) =>
    type === 'Meccan' ? tr('meccan', lang) : tr('medinan', lang);

  return (
    <View style={[styles.container, { backgroundColor: theme.listBg }]}>
      {isOffline && (
        <View style={styles.offlineBadgeLight}>
          <Text style={styles.offlineTextLight}>{tr('offline_mode', lang)}</Text>
        </View>
      )}
      <View style={[styles.quranHeader, { backgroundColor: theme.headerBg }]}>
        <Text style={styles.quranHeaderTitle}>{tr('quran_title', lang)}</Text>
        <Text style={styles.quranHeaderSub}>{tr('quran_surahs', lang)}</Text>
      </View>
      <FlatList
        data={surahs}
        keyExtractor={(item: any) => item.number.toString()}
        renderItem={({ item }: any) => (
          <TouchableOpacity
            style={[styles.row, { borderColor: theme.listBorder }]}
            onPress={() => navigation.navigate('SurahDetail', { number: item.number, name: item.name, darkMode, lang })}>
            <View style={styles.surahRow}>
              <View style={styles.surahNumber}>
                <Text style={styles.surahNumberText}>{item.number}</Text>
              </View>
              <View style={styles.surahInfo}>
                <Text style={[styles.surahAr, { color: theme.surahAr }]}>{item.name}</Text>
                <Text style={[styles.surahEn, { color: theme.surahEn }]}>
                  {lang === 'ar' ? item.englishName : item.englishNameTranslation || item.englishName}
                </Text>
              </View>
              <View style={styles.surahMeta}>
                <Text style={styles.surahVerses}>{item.numberOfAyahs} {tr('verses', lang)}</Text>
                <Text style={[styles.surahType, { color: theme.surahEn }]}>{getRevelationType(item.revelationType)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ─────────────────────────────────────────────
// SURAH DETAIL
// ─────────────────────────────────────────────

function SurahDetailScreen({ route }: any) {
  const { number, name } = route.params;
  const lang: Lang = route?.params?.lang ?? 'ar';

  const LANGUAGES_QURAN = [
    { key: 'arabic',          label: tr('lang_arabic', lang),          flag: '🇸🇦' },
    { key: 'translation',     label: tr('lang_translation', lang),     flag: '🌍' },
    { key: 'transliteration', label: tr('lang_transliteration', lang), flag: '🔤' },
  ];

  const [arabic,          setArabic]      = useState<any[]>([]);
  const [translation,     setTranslation] = useState<any[]>([]);
  const [transliteration, setTranslit]    = useState<any[]>([]);
  const [loading,         setLoading]     = useState(true);
  const [isOffline,       setIsOffline]   = useState(false);
  const [activeModes,     setActiveModes] = useState<string[]>(['arabic']);

  useEffect(() => {
    (async () => {
      const cached = await loadCachedSurahDetail(number);
      if (cached) {
        setArabic(cached.arabic);
        setTranslation(cached.translation);
        setTranslit(cached.transliteration);
        setLoading(false);
      }
      try {
        const res = await axios.get(
          `https://api.alquran.cloud/v1/surah/${number}/editions/quran-uthmani,fr.hamidullah,en.transliteration`
        );
        const [ar, fr, en] = res.data.data;
        setArabic(ar.ayahs);
        setTranslation(fr.ayahs);
        setTranslit(en.ayahs);
        setIsOffline(false);
        await saveSurahDetail(number, { arabic: ar.ayahs, translation: fr.ayahs, transliteration: en.ayahs });
      } catch { setIsOffline(true); }
      finally { setLoading(false); }
    })();
  }, [number]);

  const toggleMode = (key: string) => {
    setActiveModes((prev) =>
      prev.includes(key)
        ? prev.length === 1 ? prev : prev.filter((m) => m !== key)
        : [...prev, key]
    );
  };

  if (loading && arabic.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={GOLD} />
        <Text style={styles.loadingTextDark}>{tr('loading_surah', lang)}</Text>
      </View>
    );
  }

  return (
    <ImageBackground source={require('./assets/quran_bg.jpg')} style={{ flex: 1 }} resizeMode="cover">
      <View style={styles.frame}>
        <View style={styles.langBar}>
          {LANGUAGES_QURAN.map((l) => (
            <TouchableOpacity key={l.key} style={[styles.langBtn, activeModes.includes(l.key) && styles.langBtnActive]} onPress={() => toggleMode(l.key)}>
              <Text style={styles.langFlag}>{l.flag}</Text>
              <Text style={[styles.langLabel, activeModes.includes(l.key) && styles.langLabelActive]}>{l.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {isOffline && (
          <View style={styles.offlineBadgeDark}>
            <Text style={styles.offlineTextDark}>{tr('offline_mode', lang)}</Text>
          </View>
        )}
        <ScrollView contentContainerStyle={styles.quranContent}>
          <Text style={styles.surahTitle}>{name}</Text>
          {number !== 9 && (
            <Image source={require('./assets/bismillah.png')} style={styles.bismillah} resizeMode="contain" />
          )}
          {arabic.map((ayah: any, index: number) => (
            <View key={ayah.number} style={styles.ayahBlock}>
              <View style={styles.ayahNumberBadge}>
                <Text style={styles.ayahNumberText}>{ayah.numberInSurah}</Text>
              </View>
              {activeModes.includes('arabic') && <Text style={styles.ayah}>{ayah.text}</Text>}
              {activeModes.includes('transliteration') && transliteration[index] && (
                <Text style={styles.translitText}>{transliteration[index].text}</Text>
              )}
              {activeModes.includes('translation') && translation[index] && (
                <Text style={styles.translationText}>{translation[index].text}</Text>
              )}
              <View style={styles.ayahDivider} />
            </View>
          ))}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

// ─────────────────────────────────────────────
// STACKS + APP ROOT
// ─────────────────────────────────────────────

function QuranStack({ darkMode, lang }: { darkMode: boolean; lang: Lang }) {
  return (
    <Stack.Navigator>
      <Stack.Screen name="QuranList" options={{ title: tr('quran_title', lang) }}>
        {(props) => (
          <QuranScreen
            {...props}
            route={{ ...props.route, params: { ...props.route.params, darkMode, lang } }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="SurahDetail"
        component={SurahDetailScreen}
        options={({ route }: any) => ({ title: route.params.name })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  const { settings, save } = useSettings();
  const theme = getTheme(settings.darkMode);
  const lang  = settings.lang;

  return (
    <NavigationContainer>
      <View style={{ flex: 1, direction: 'ltr' }}>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: theme.tabBg,
            borderTopColor: theme.tabBorder,
            borderTopWidth: 0.5,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
            direction: 'ltr',
          },
          tabBarActiveTintColor: GOLD,
          tabBarInactiveTintColor: settings.darkMode ? 'rgba(255,255,255,0.4)' : 'rgba(80,60,20,0.4)',
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        }}>

        <Tab.Screen
          name={tr('tab_prayer', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="mosque" color={color} size={size} /> }}>
          {() => <PrayerScreen settings={settings} saveSettings={save} />}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_qibla', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="compass" color={color} size={size} /> }}>
          {(props) => (
            <QiblaScreen {...props} route={{ ...props.route, params: { darkMode: settings.darkMode, lang } }} />
          )}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_quran', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="book-open-variant" color={color} size={size} /> }}>
          {() => <QuranStack darkMode={settings.darkMode} lang={lang} />}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_dhikr', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="hand-pointing-up" color={color} size={size} /> }}>
          {() => <DhikrScreen settings={settings} />}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_quiz', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="help-circle" color={color} size={size} /> }}>
          {() => <QuizScreen settings={settings} />}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_calendar', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="calendar-month" color={color} size={size} /> }}>
          {() => <HijriCalendarScreen settings={settings} />}
        </Tab.Screen>

        <Tab.Screen
          name={tr('tab_settings', lang)}
          options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Icon name="cog" color={color} size={size} /> }}>
          {() => <SettingsScreen settings={settings} saveSettings={save} />}
        </Tab.Screen>

      </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
}

// ─────────────────────────────────────────────
// DHIKR STYLES
// ─────────────────────────────────────────────

const dhikrStyles = StyleSheet.create({
  container:        { padding: 20, paddingBottom: 40 },
  title:            { fontSize: 24, fontWeight: 'bold', color: GOLD, textAlign: 'center', marginBottom: 16, marginTop: 8 },

  selectorScroll:   { marginBottom: 16 },
  selectorBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.05)',
  },
  selectorBtnActive: { backgroundColor: 'rgba(201,162,39,0.15)' },
  selectorText:      { fontSize: 14 },

  arabicMain: {
    fontSize: 32, color: GOLD, textAlign: 'center',
    fontWeight: 'bold', marginBottom: 6, lineHeight: 50,
  },
  meaning: { fontSize: 13, textAlign: 'center', marginBottom: 20 },

  ringContainer: { alignItems: 'center', marginBottom: 16 },
  ringWrapper:   { alignItems: 'center', justifyContent: 'center' },
  ringOuter: {
    width: 200, height: 200, borderRadius: 100,
    borderWidth: 10, borderColor: 'rgba(201,162,39,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  ringTrack:    { position: 'absolute' },
  ringProgress: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: 100, borderWidth: 10,
  },
  ringCenter:   { position: 'absolute', alignItems: 'center' },
  countBig:     { fontSize: 52, fontWeight: 'bold', color: '#fff' },
  countGoal:    { fontSize: 16, marginTop: -4 },
  cyclesLabel:  { fontSize: 12, color: GOLD, marginTop: 4 },

  cycleMsgBadge: {
    marginTop: 10, backgroundColor: 'rgba(201,162,39,0.2)',
    borderRadius: 20, paddingHorizontal: 20, paddingVertical: 8,
    borderWidth: 1, borderColor: GOLD,
  },
  cycleMsgText: { color: GOLD, fontSize: 15, fontWeight: '600' },

  tapButton: {
    width: 130, height: 130, borderRadius: 65,
    backgroundColor: GOLD, alignItems: 'center',
    justifyContent: 'center', alignSelf: 'center',
    marginBottom: 24,
  },
  tapIcon: { fontSize: 32, color: '#000' },
  tapHint: { fontSize: 10, color: 'rgba(0,0,0,0.6)', marginTop: 4 },

  statsRow:  { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 0.5, borderColor: GOLD_DIM,
  },
  statVal:   { fontSize: 22, fontWeight: 'bold', color: GOLD },
  statLabel: { fontSize: 11, marginTop: 4, textAlign: 'center' },

  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6, borderRadius: 12,
    borderWidth: 1, paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  actionBtnText: { fontSize: 12 },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, borderWidth: 0.5, borderColor: GOLD_DIM,
  },
  modalTitle:   { fontSize: 18, color: GOLD, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },

  historyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 0.5,
  },
  historyLeft:   { flex: 1 },
  historyArabic: { fontSize: 18, color: GOLD, fontWeight: '600' },
  historyDate:   { fontSize: 11, marginTop: 2 },
  historyBadge: {
    backgroundColor: 'rgba(201,162,39,0.15)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 0.5, borderColor: GOLD,
  },
  historyCount: { color: GOLD, fontWeight: 'bold', fontSize: 16 },
  noHistory:    { textAlign: 'center', padding: 20 },

  closeBtn:     { marginTop: 16, borderWidth: 1, borderColor: GOLD_DIM, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  closeBtnText: { color: GOLD, fontSize: 14 },

  customInput: {
    borderWidth: 1, borderRadius: 12, padding: 14,
    fontSize: 20, textAlign: 'right', minHeight: 70,
    marginBottom: 16,
  },
  goalPickerLabel: { fontSize: 13, marginBottom: 8 },
  goalBtns:        { flexDirection: 'row', gap: 10, marginBottom: 20 },
  goalBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, alignItems: 'center',
  },
  goalInput: {
    flex: 1, borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 16, textAlign: 'center',
  },
  modalBtnsRow: { flexDirection: 'row', gap: 12 },
  modalBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, alignItems: 'center',
  },
});

// ─────────────────────────────────────────────
// CALENDAR STYLES
// ─────────────────────────────────────────────

const calStyles = StyleSheet.create({
  container:     { padding: 16, paddingBottom: 40 },
  pageHeader:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingTop: 8 },
  pageTitle:     { fontSize: 22, fontWeight: 'bold', color: GOLD },
  converterBtn:  { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: GOLD_DIM, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: 'rgba(201,162,39,0.08)' },
  converterBtnText: { color: GOLD, fontSize: 13 },
  todayCard:     { borderRadius: 16, borderWidth: 0.5, padding: 16, alignItems: 'center', marginBottom: 20 },
  todayGreg:     { fontSize: 13, marginBottom: 4 },
  todayHijri:    { fontSize: 22, color: GOLD, fontWeight: 'bold' },
  eventChip:     { marginTop: 8, backgroundColor: 'rgba(201,162,39,0.15)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, borderWidth: 0.5, borderColor: GOLD_DIM },
  eventChipText: { color: GOLD, fontSize: 13 },
  navRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  navBtn:        { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: GOLD_DIM, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(201,162,39,0.08)' },
  monthName:     { fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  yearText:      { fontSize: 13, textAlign: 'center', marginTop: 2 },
  weekRow:       { flexDirection: 'row', marginBottom: 6 },
  weekDay:       { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600' },
  grid:          { flexDirection: 'row', flexWrap: 'wrap' },
  cell:          { width: '14.28%', aspectRatio: 0.85, borderWidth: 0.5, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginVertical: 2, padding: 2, position: 'relative' },
  cellToday:     { backgroundColor: GOLD, borderColor: GOLD },
  cellSelected:  { backgroundColor: '#fff', borderColor: GOLD, borderWidth: 2 },
  cellGreg:      { fontSize: 9, marginBottom: 1 },
  cellHijri:     { fontSize: 14, fontWeight: '600' },
  eventDot:      { position: 'absolute', top: 3, right: 3, width: 5, height: 5, borderRadius: 3, backgroundColor: '#ff6b6b' },
  detailCard:    { borderRadius: 16, borderWidth: 0.5, padding: 16, alignItems: 'center', marginTop: 16 },
  detailGreg:    { fontSize: 13, marginBottom: 4 },
  detailHijri:   { fontSize: 18, color: GOLD, fontWeight: 'bold' },
  noEvent:       { fontSize: 12, marginTop: 8 },
  eventsSection: { marginTop: 24 },
  eventsSectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  eventRow:      { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, borderRadius: 12, borderWidth: 0.5, padding: 12, marginBottom: 8 },
  eventDayBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: GOLD, justifyContent: 'center', alignItems: 'center' },
  eventDayText:  { color: '#000', fontWeight: 'bold', fontSize: 14 },
  eventName:     { flex: 1, fontSize: 14, textAlign: 'right' },
  modalOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard:     { width: '100%', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: GOLD_DIM },
  modalTitle:    { fontSize: 17, color: GOLD, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  inputRow:      { flexDirection: 'row', gap: 10, marginBottom: 16 },
  input:         { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, textAlign: 'center' },
  convertBtn:    { backgroundColor: GOLD, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginBottom: 12 },
  convertBtnText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  resultBox:     { backgroundColor: 'rgba(201,162,39,0.15)', borderRadius: 12, borderWidth: 1, borderColor: GOLD_DIM, padding: 14, alignItems: 'center', marginBottom: 12 },
  resultText:    { color: GOLD, fontSize: 18, fontWeight: 'bold' },
  closeBtn:      { borderWidth: 1, borderColor: GOLD_DIM, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  closeBtnText:  { color: GOLD, fontSize: 14 },
});

// ─────────────────────────────────────────────
// MAIN STYLES
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  container:           { flex: 1 },
  row:                 { borderBottomWidth: 0.5 },
  centered:            { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText:         { marginTop: 12, fontSize: 15 },
  loadingTextDark:     { color: '#555', marginTop: 12, fontSize: 15 },

  offlineBadge:        { backgroundColor: 'rgba(255,165,0,0.15)', borderWidth: 0.5, borderColor: 'rgba(255,165,0,0.4)', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12, marginBottom: 10, alignItems: 'center' },
  offlineText:         { color: '#ffa500', fontSize: 12 },
  offlineBadgeLight:   { backgroundColor: '#fff8e1', borderBottomWidth: 0.5, borderColor: '#ffe082', padding: 8, alignItems: 'center' },
  offlineTextLight:    { color: '#f57c00', fontSize: 12 },
  offlineBadgeDark:    { backgroundColor: 'rgba(255,165,0,0.15)', padding: 8, alignItems: 'center' },
  offlineTextDark:     { color: '#ffa500', fontSize: 12 },

  // ── Prayer ──
  prayerContainer:     { flex: 1 },
  prayerScrollContent: { padding: 20 },           // ← padding déplacé ici pour le ScrollView
  header:              { alignItems: 'center', marginBottom: 16 },
  bigClock:            { fontSize: 40, fontWeight: 'bold' },
  hijriDate:           { fontSize: 14, color: GOLD, marginTop: 4, opacity: 0.85 },
  cityName:            { fontSize: 14, color: GOLD, marginTop: 4, opacity: 0.9 },
  nextText:            { fontSize: 18, color: GOLD, marginTop: 10 },
  countdown:           { fontSize: 22, marginTop: 5 },
  notifRow:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, gap: 8 },
  notifLabel:          { fontSize: 13, marginRight: 4 },
  notifBtn:            { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: GOLD_DIM },
  notifBtnActive:      { backgroundColor: GOLD, borderColor: GOLD },
  notifBtnText:        { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  notifBtnTextActive:  { color: '#000', fontWeight: '600' },
  cardContainer:       { marginTop: 8 },
  prayerCard:          { padding: 18, borderRadius: 15, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activePrayer:        { borderWidth: 2, borderColor: GOLD },
  prayerName:          { fontSize: 20, fontWeight: '600', textAlign: 'right' },
  prayerTranslit:      { fontSize: 11, textAlign: 'right', marginTop: 2 },
  prayerTime:          { fontSize: 18 },

  // ── Qibla ──
  qiblaContainer:      { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  qiblaTitle:          { fontSize: 26, fontWeight: 'bold', color: GOLD, marginBottom: 6 },
  alignedBadge:        { backgroundColor: 'rgba(0,200,100,0.2)', borderWidth: 1, borderColor: 'rgba(0,200,100,0.5)', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 6, marginVertical: 8 },
  alignedText:         { color: GREEN, fontSize: 14, fontWeight: '600' },
  compassOuter:        { width: 270, height: 270, borderRadius: 135, borderWidth: 2, borderColor: GOLD, backgroundColor: 'rgba(255,255,255,0.04)', justifyContent: 'center', alignItems: 'center', marginVertical: 20, position: 'relative' },
  compassOuterAligned: { borderColor: GREEN, borderWidth: 2.5 },
  tick:                { position: 'absolute', width: 2, borderRadius: 1, top: 8, left: '50%', marginLeft: -1, transformOrigin: '50% 127px' },
  cardinalLabel:       { position: 'absolute', color: GOLD, fontSize: 13, fontWeight: '600' },
  compassInner:        { width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: GOLD_DIM, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center' },
  arrowWrapper:        { position: 'absolute', alignItems: 'center' },
  arrowUp:             { width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 60, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: GOLD },
  arrowUpAligned:      { borderBottomColor: GREEN },
  arrowDot:            { width: 10, height: 10, borderRadius: 5, backgroundColor: GOLD, marginVertical: 2 },
  arrowDotAligned:     { backgroundColor: GREEN },
  arrowDown:           { width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderTopWidth: 45, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: 'rgba(201,162,39,0.22)' },
  kaabaIcon:           { position: 'absolute', fontSize: 24 },
  qiblaDegree:         { fontSize: 38, fontWeight: 'bold', color: GOLD },
  qiblaSubLabel:       { fontSize: 13, marginTop: 4, marginBottom: 20 },
  qiblaInfoCard:       { width: '100%', borderRadius: 16, borderWidth: 0.5, borderColor: GOLD_DIM, paddingHorizontal: 24, paddingVertical: 4 },
  qiblaInfoRow:        { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 12 },
  qiblaInfoLabel:      { fontSize: 14 },
  qiblaInfoVal:        { fontSize: 14, fontWeight: '600' },
  qiblaDivider:        { height: 0.5, backgroundColor: GOLD_DIM },

  // ── Settings ──
  settingsContainer:   { padding: 20 },
  settingsHeader:      { alignItems: 'center', paddingVertical: 24 },
  settingsTitle:       { fontSize: 28, fontWeight: 'bold', color: GOLD },
  settingsSubtitle:    { fontSize: 13, marginTop: 4 },
  settingsSection:     { fontSize: 13, fontWeight: '700', marginTop: 24, marginBottom: 10, letterSpacing: 0.5 },
  settingsCard:        { borderRadius: 16, borderWidth: 0.5, paddingHorizontal: 18, paddingVertical: 4 },
  settingsRow:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  settingsRowLabel:    { fontSize: 15 },
  settingsRowSub:      { fontSize: 12, marginTop: 2 },
  settingsDivider:     { height: 0.5, backgroundColor: GOLD_DIM, marginVertical: 4 },
  langChoiceRow:       { flexDirection: 'row', gap: 10, paddingVertical: 14 },
  langChoiceBtn:       { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: GOLD_DIM, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)' },
  langChoiceBtnActive: { backgroundColor: GOLD_DIM, borderColor: GOLD },
  langChoiceText:      { fontSize: 14 },
  langChoiceTextActive: { color: GOLD, fontWeight: '600' },
  aboutRow:            { alignItems: 'center', paddingVertical: 20, gap: 6 },
  aboutAppName:        { fontSize: 32, color: GOLD, fontWeight: 'bold' },
  aboutVersion:        { fontSize: 13 },
  aboutTeam:           { fontSize: 12, textAlign: 'center', marginTop: 4 },

  // ── Quran ──
  quranHeader:         { padding: 20, alignItems: 'center' },
  quranHeaderTitle:    { fontSize: 24, color: GOLD, fontWeight: 'bold' },
  quranHeaderSub:      { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  surahRow:            { flexDirection: 'row-reverse', alignItems: 'center', padding: 14, gap: 12 },
  surahNumber:         { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(201,162,39,0.15)', justifyContent: 'center', alignItems: 'center' },
  surahNumberText:     { fontSize: 12, color: GOLD, fontWeight: '600' },
  surahInfo:           { flex: 1, alignItems: 'flex-end' },
  surahAr:             { fontSize: 17, fontWeight: '700', textAlign: 'right' },
  surahEn:             { fontSize: 12, marginTop: 2, textAlign: 'right' },
  surahMeta:           { alignItems: 'flex-start' },
  surahVerses:         { fontSize: 12, color: GOLD, fontWeight: '500' },
  surahType:           { fontSize: 11, marginTop: 2 },
  frame:               { flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', paddingHorizontal: 15 },
  langBar:             { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  langBtn:             { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.05)' },
  langBtnActive:       { backgroundColor: 'rgba(201,162,39,0.25)', borderColor: GOLD },
  langFlag:            { fontSize: 14 },
  langLabel:           { fontSize: 13, color: 'rgba(255,255,255,0.5)' },
  langLabelActive:     { color: GOLD, fontWeight: '600' },
  quranContent:        { paddingVertical: 30, paddingHorizontal: 5 },
  surahTitle:          { fontSize: 28, color: '#d4af37', textAlign: 'center', marginBottom: 25, fontWeight: 'bold', width: '100%' },
  bismillah:           { width: 350, height: 100, marginBottom: 25, alignSelf: 'center' },
  ayahBlock:           { width: '100%', marginBottom: 10, alignItems: 'center' },
  ayahNumberBadge:     { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(201,162,39,0.5)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  ayahNumberText:      { fontSize: 11, color: GOLD },
  ayah:                { fontSize: 26, color: '#f5deb3', textAlign: 'center', lineHeight: 50, marginBottom: 8, width: '100%' },
  translitText:        { fontSize: 14, color: '#a8d8a8', textAlign: 'center', lineHeight: 22, marginBottom: 6, fontStyle: 'italic', width: '100%' },
  translationText:     { fontSize: 14, color: '#add8e6', textAlign: 'center', lineHeight: 22, marginBottom: 6, width: '100%' },
  ayahDivider:         { width: '40%', height: 0.5, backgroundColor: 'rgba(201,162,39,0.2)', marginTop: 10, marginBottom: 4 },
});