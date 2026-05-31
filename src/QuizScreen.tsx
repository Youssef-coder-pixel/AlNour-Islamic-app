import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Modal,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { QUESTIONS, CATEGORIES, Question, Category, Difficulty } from './questions';
import { tr, Lang } from './i18n';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

type Settings = {
  darkMode: boolean;
  lang: Lang;
  notifEnabled: boolean;
  notifMinutes: number;
};

type QuizStats = {
  totalXP: number;
  totalAnswered: number;
  totalCorrect: number;
  streak: number;
  lastPlayedDate: string;
  highScore: number;
  badges: string[];
};

type QuizMode = 'home' | 'category' | 'playing' | 'result' | 'leaderboard';

const GOLD     = '#c9a227';
const GOLD_DIM = 'rgba(201,162,39,0.3)';
const GREEN    = '#00e676';
const RED      = '#ff5252';

const LEVEL_THRESHOLDS = [
  { min: 0,    max: 499,  label: { ar: 'مبتدئ',    fr: 'Débutant',   en: 'Beginner'   }, icon: '🌱' },
  { min: 500,  max: 2499,  label: { ar: 'متعلم',    fr: 'Apprenant',  en: 'Learner'    }, icon: '📚' },
  { min: 2500,  max: 5999,  label: { ar: 'عالم',     fr: 'Savant',     en: 'Scholar'    }, icon: '🎓' },
  { min: 6000, max: 19999, label: { ar: 'حافظ',     fr: 'Hafidh',     en: 'Hafidh'     }, icon: '⭐' },
  { min: 20000, max: 99999, label: { ar: 'شيخ',      fr: 'Sheikh',     en: 'Sheikh'     }, icon: '🕌' },
];

const BADGES = [
  { key: 'first_quiz',    icon: '🎯', label: { ar: 'أول اختبار',       fr: 'Premier Quiz',      en: 'First Quiz'       } },
  { key: 'streak_3',     icon: '🔥', label: { ar: '٣ أيام متتالية',   fr: '3 jours d\'affilée', en: '3-day streak'     } },
  { key: 'streak_7',     icon: '💎', label: { ar: '٧ أيام متتالية',   fr: '7 jours d\'affilée', en: '7-day streak'     } },
  { key: 'perfect',      icon: '✨', label: { ar: 'إجابات مثالية',     fr: 'Réponses parfaites', en: 'Perfect answers'  } },
  { key: 'xp_500',       icon: '🏆', label: { ar: '٥٠٠ نقطة',         fr: '500 XP',             en: '500 XP'           } },
  { key: 'all_cats',     icon: '🌟', label: { ar: 'جميع الفئات',      fr: 'Toutes catégories',  en: 'All categories'   } },
];

function getLevel(xp: number) {
  return LEVEL_THRESHOLDS.slice().reverse().find(l => xp >= l.min) ?? LEVEL_THRESHOLDS[0];
}

function getTodayString() {
  return new Date().toDateString();
}

// ─────────────────────────────────────────────
// MAIN QUIZ SCREEN
// ─────────────────────────────────────────────

export default function QuizScreen({ settings }: { settings: Settings }) {
  const lang  = settings.lang;
  const theme = settings.darkMode
    ? {
        gradientColors: ['#0f2027', '#203a43', '#2c5364'] as [string, string, string],
        cardBg: 'rgba(255,255,255,0.08)',
        textPrimary: '#ffffff',
        textSecondary: 'rgba(255,255,255,0.5)',
        modalBg: '#1a2430',
        optionBg: 'rgba(255,255,255,0.06)',
        optionBorder: 'rgba(255,255,255,0.12)',
      }
    : {
        gradientColors: ['#f5f0e8', '#ede4d0', '#e0d4b8'] as [string, string, string],
        cardBg: 'rgba(255,255,255,0.75)',
        textPrimary: '#1a1a1a',
        textSecondary: 'rgba(80,60,20,0.6)',
        modalBg: '#f5f0e8',
        optionBg: 'rgba(255,255,255,0.6)',
        optionBorder: 'rgba(201,162,39,0.2)',
      };

  // ── States ───────────────────────────────────
  const [mode,            setMode]            = useState<QuizMode>('home');
  const [stats,           setStats]           = useState<QuizStats>({
    totalXP: 0, totalAnswered: 0, totalCorrect: 0,
    streak: 0, lastPlayedDate: '', highScore: 0, badges: [],
  });
  const [selectedCat,     setSelectedCat]     = useState<Category | 'all'>('all');
  const [selectedDiff,    setSelectedDiff]    = useState<Difficulty | 'all'>('all');
  const [questions,       setQuestions]       = useState<Question[]>([]);
  const [currentIdx,      setCurrentIdx]      = useState(0);
  const [selectedOption,  setSelectedOption]  = useState<number | null>(null);
  const [isAnswered,      setIsAnswered]      = useState(false);
  const [score,           setScore]           = useState(0);
  const [correctCount,    setCorrectCount]    = useState(0);
  const [timeLeft,        setTimeLeft]        = useState(20);
  const [showExplanation, setShowExplanation] = useState(false);
  const [newBadges,       setNewBadges]       = useState<string[]>([]);

  // Animations
  const fadeAnim    = useRef(new Animated.Value(1)).current;
  const scaleAnim   = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const timerRef    = useRef<any>(null);

  // ── Load stats ───────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem('quiz_stats').then(val => {
      if (val) setStats(JSON.parse(val));
    });
  }, []);

  const saveStats = async (updated: QuizStats) => {
    setStats(updated);
    await AsyncStorage.setItem('quiz_stats', JSON.stringify(updated));
  };

  // ── Timer ────────────────────────────────────
  useEffect(() => {
    if (mode !== 'playing' || isAnswered) return;
    setTimeLeft(20);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleAnswer(-1); // time out = wrong
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentIdx, mode]);

  // ── Progress bar animation ───────────────────
  useEffect(() => {
    if (mode !== 'playing') return;
    Animated.timing(progressAnim, {
      toValue: (currentIdx + 1) / questions.length,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentIdx, mode]);

  // ── Start quiz ───────────────────────────────
  const startQuiz = () => {
    let filtered = QUESTIONS;
    if (selectedCat !== 'all') filtered = filtered.filter(q => q.category === selectedCat);
    if (selectedDiff !== 'all') filtered = filtered.filter(q => q.difficulty === selectedDiff);
    // shuffle
    const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, 10);
    if (shuffled.length === 0) return;
    setQuestions(shuffled);
    setCurrentIdx(0);
    setScore(0);
    setCorrectCount(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowExplanation(false);
    progressAnim.setValue(0);
    setMode('playing');
  };

  // ── Handle answer ────────────────────────────
  const handleAnswer = (optionIdx: number) => {
    if (isAnswered) return;
    clearInterval(timerRef.current);
    setSelectedOption(optionIdx);
    setIsAnswered(true);

    const q = questions[currentIdx];
    const isCorrect = optionIdx === q.answer;

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.04, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 100, useNativeDriver: true }),
    ]).start();

    if (isCorrect) {
      const earned = q.points + (timeLeft > 10 ? 5 : 0); // bonus for speed
      setScore(s => s + earned);
      setCorrectCount(c => c + 1);
    }
  };

  // ── Next question ─────────────────────────────
  const handleNext = () => {
    setShowExplanation(false);
    if (currentIdx + 1 >= questions.length) {
      finishQuiz();
      return;
    }
    // Fade transition
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setCurrentIdx(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    });
  };

  // ── Finish quiz ───────────────────────────────
  const finishQuiz = async () => {
    const today = getTodayString();
    const newStreak = stats.lastPlayedDate === getTodayString()
      ? stats.streak
      : stats.lastPlayedDate === new Date(Date.now() - 86400000).toDateString()
        ? stats.streak + 1
        : 1;

    const newXP     = stats.totalXP + score;
    const newHigh   = Math.max(stats.highScore, score);
    const newAnsw   = stats.totalAnswered + questions.length;
    const newCorr   = stats.totalCorrect + correctCount;

    // Check badges
    const earned: string[] = [...stats.badges];
    const addBadge = (key: string) => { if (!earned.includes(key)) earned.push(key); };
    addBadge('first_quiz');
    if (newStreak >= 3)  addBadge('streak_3');
    if (newStreak >= 7)  addBadge('streak_7');
    if (correctCount === questions.length) addBadge('perfect');
    if (newXP >= 500)    addBadge('xp_500');

    const newBadgesList = earned.filter(b => !stats.badges.includes(b));
    setNewBadges(newBadgesList);

    const updated: QuizStats = {
      totalXP: newXP,
      totalAnswered: newAnsw,
      totalCorrect: newCorr,
      streak: newStreak,
      lastPlayedDate: today,
      highScore: newHigh,
      badges: earned,
    };
    await saveStats(updated);
    setMode('result');
  };

  // ── Helpers ───────────────────────────────────
  const getOptionColor = (idx: number) => {
    if (!isAnswered) return theme.optionBg;
    if (idx === questions[currentIdx]?.answer) return 'rgba(0,230,118,0.2)';
    if (idx === selectedOption) return 'rgba(255,82,82,0.2)';
    return theme.optionBg;
  };

  const getOptionBorder = (idx: number) => {
    if (!isAnswered) return theme.optionBorder;
    if (idx === questions[currentIdx]?.answer) return GREEN;
    if (idx === selectedOption) return RED;
    return theme.optionBorder;
  };

  const getLangText = (obj: { ar: string; fr: string; en: string }) => obj[lang] ?? obj.ar;
  const level = getLevel(stats.totalXP);
  const accuracy = stats.totalAnswered > 0
    ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
    : 0;

  // ─────────────────────────────────────────────
  // RENDER: HOME
  // ─────────────────────────────────────────────
  if (mode === 'home') {
    return (
      <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={qStyles.container} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <Text style={qStyles.pageTitle}>{tr('quiz_title', lang)}</Text>

          {/* Level card */}
          <View style={[qStyles.levelCard, { backgroundColor: theme.cardBg }]}>
            <Text style={qStyles.levelIcon}>{level.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[qStyles.levelLabel, { color: theme.textPrimary }]}>
                {getLangText(level.label)}
              </Text>
              <Text style={[qStyles.levelXP, { color: theme.textSecondary }]}>
                {stats.totalXP} XP
              </Text>
            </View>
            <View style={qStyles.streakBadge}>
              <Text style={qStyles.streakIcon}>🔥</Text>
              <Text style={qStyles.streakCount}>{stats.streak}</Text>
            </View>
          </View>

          {/* Stats row */}
          <View style={qStyles.statsRow}>
            <View style={[qStyles.statCard, { backgroundColor: theme.cardBg }]}>
              <Text style={qStyles.statVal}>{stats.highScore}</Text>
              <Text style={[qStyles.statLabel, { color: theme.textSecondary }]}>
                {tr('quiz_best', lang)}
              </Text>
            </View>
            <View style={[qStyles.statCard, { backgroundColor: theme.cardBg }]}>
              <Text style={qStyles.statVal}>{accuracy}%</Text>
              <Text style={[qStyles.statLabel, { color: theme.textSecondary }]}>
                {tr('quiz_accuracy', lang)}
              </Text>
            </View>
            <View style={[qStyles.statCard, { backgroundColor: theme.cardBg }]}>
              <Text style={qStyles.statVal}>{stats.totalAnswered}</Text>
              <Text style={[qStyles.statLabel, { color: theme.textSecondary }]}>
                {tr('quiz_played', lang)}
              </Text>
            </View>
          </View>

          {/* Category picker */}
          <Text style={[qStyles.sectionTitle, { color: GOLD }]}>{tr('quiz_category', lang)}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}
            contentContainerStyle={{ gap: 10, paddingHorizontal: 2 }}>
            {/* All */}
            <TouchableOpacity
              style={[qStyles.catBtn, { borderColor: selectedCat === 'all' ? GOLD : GOLD_DIM },
                selectedCat === 'all' && { backgroundColor: 'rgba(201,162,39,0.15)' }]}
              onPress={() => setSelectedCat('all')}>
              <Text style={qStyles.catIcon}>🌐</Text>
              <Text style={[qStyles.catLabel, { color: selectedCat === 'all' ? GOLD : theme.textSecondary }]}>
                {tr('quiz_all', lang)}
              </Text>
            </TouchableOpacity>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.key}
                style={[qStyles.catBtn, { borderColor: selectedCat === cat.key ? GOLD : GOLD_DIM },
                  selectedCat === cat.key && { backgroundColor: 'rgba(201,162,39,0.15)' }]}
                onPress={() => setSelectedCat(cat.key)}>
                <Text style={qStyles.catIcon}>{cat.icon}</Text>
                <Text style={[qStyles.catLabel, { color: selectedCat === cat.key ? GOLD : theme.textSecondary }]}>
                  {getLangText(cat.label)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Difficulty picker */}
          <Text style={[qStyles.sectionTitle, { color: GOLD }]}>{tr('quiz_difficulty', lang)}</Text>
          <View style={qStyles.diffRow}>
            {(['all', 'easy', 'medium', 'hard'] as const).map(d => (
              <TouchableOpacity
                key={d}
                style={[qStyles.diffBtn, { borderColor: selectedDiff === d ? GOLD : GOLD_DIM },
                  selectedDiff === d && { backgroundColor: 'rgba(201,162,39,0.15)' }]}
                onPress={() => setSelectedDiff(d)}>
                <Text style={[qStyles.diffLabel, { color: selectedDiff === d ? GOLD : theme.textSecondary }]}>
                  {tr('quiz_diff_' + d, lang)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Start button */}
          <TouchableOpacity style={qStyles.startBtn} onPress={startQuiz}>
            <Icon name="play-circle" size={22} color="#000" />
            <Text style={qStyles.startBtnText}>{tr('quiz_start', lang)}</Text>
          </TouchableOpacity>

          {/* Badges */}
          {stats.badges.length > 0 && (
            <>
              <Text style={[qStyles.sectionTitle, { color: GOLD, marginTop: 20 }]}>
                {tr('quiz_badges', lang)}
              </Text>
              <View style={qStyles.badgesRow}>
                {BADGES.filter(b => stats.badges.includes(b.key)).map(b => (
                  <View key={b.key} style={[qStyles.badge, { backgroundColor: theme.cardBg }]}>
                    <Text style={qStyles.badgeIcon}>{b.icon}</Text>
                    <Text style={[qStyles.badgeLabel, { color: theme.textSecondary }]}>
                      {getLangText(b.label)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    );
  }

  // ─────────────────────────────────────────────
  // RENDER: PLAYING
  // ─────────────────────────────────────────────
  if (mode === 'playing' && questions.length > 0) {
    const q = questions[currentIdx];
    const progressWidth = progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });

    return (
      <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={qStyles.playContainer} showsVerticalScrollIndicator={false}>

          {/* Top bar */}
          <View style={qStyles.topBar}>
            <TouchableOpacity onPress={() => setMode('home')}>
              <Icon name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
            <Text style={[qStyles.questionCounter, { color: theme.textSecondary }]}>
              {currentIdx + 1} / {questions.length}
            </Text>
            <View style={[qStyles.timerBadge, { borderColor: timeLeft <= 5 ? RED : GOLD_DIM }]}>
              <Text style={[qStyles.timerText, { color: timeLeft <= 5 ? RED : GOLD }]}>
                {timeLeft}s
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={qStyles.progressTrack}>
            <Animated.View style={[qStyles.progressFill, { width: progressWidth }]} />
          </View>

          {/* Score */}
          <Text style={qStyles.scoreText}>⭐ {score} XP</Text>

          {/* Difficulty + category */}
          <View style={qStyles.metaRow}>
            <View style={[qStyles.diffChip, {
              backgroundColor: q.difficulty === 'easy' ? 'rgba(0,230,118,0.15)'
                : q.difficulty === 'medium' ? 'rgba(255,193,7,0.15)' : 'rgba(255,82,82,0.15)',
            }]}>
              <Text style={[qStyles.diffChipText, {
                color: q.difficulty === 'easy' ? GREEN
                  : q.difficulty === 'medium' ? '#ffc107' : RED,
              }]}>
                {tr('quiz_diff_' + q.difficulty, lang)}
              </Text>
            </View>
            <Text style={[qStyles.catChipText, { color: theme.textSecondary }]}>
              {CATEGORIES.find(c => c.key === q.category)?.icon} {getLangText(CATEGORIES.find(c => c.key === q.category)!.label)}
            </Text>
          </View>

          {/* Question */}
          <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
            <View style={[qStyles.questionCard, { backgroundColor: theme.cardBg }]}>
              <Text style={[qStyles.questionText, { color: theme.textPrimary }]}>
                {getLangText(q.question)}
              </Text>
            </View>

            {/* Options */}
            {q.options.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={[qStyles.optionBtn, {
                  backgroundColor: getOptionColor(idx),
                  borderColor: getOptionBorder(idx),
                }]}
                onPress={() => handleAnswer(idx)}
                disabled={isAnswered}>
                <View style={[qStyles.optionLetter, {
                  backgroundColor: getOptionBorder(idx) === GREEN ? GREEN
                    : getOptionBorder(idx) === RED ? RED : GOLD_DIM,
                }]}>
                  <Text style={qStyles.optionLetterText}>
                    {['أ','ب','ج','د'][idx]}
                  </Text>
                </View>
                <Text style={[qStyles.optionText, { color: theme.textPrimary }]}>
                  {getLangText(opt)}
                </Text>
                {isAnswered && idx === q.answer && (
                  <Icon name="check-circle" size={20} color={GREEN} style={{ marginLeft: 'auto' }} />
                )}
                {isAnswered && idx === selectedOption && idx !== q.answer && (
                  <Icon name="close-circle" size={20} color={RED} style={{ marginLeft: 'auto' }} />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* After answer: explanation + next */}
          {isAnswered && (
            <View style={{ marginTop: 16 }}>
              {/* Result message */}
              <View style={[qStyles.resultMsg, {
                backgroundColor: selectedOption === q.answer
                  ? 'rgba(0,230,118,0.1)' : 'rgba(255,82,82,0.1)',
                borderColor: selectedOption === q.answer ? GREEN : RED,
              }]}>
                <Text style={[qStyles.resultMsgText, {
                  color: selectedOption === q.answer ? GREEN : RED,
                }]}>
                  {selectedOption === q.answer
                    ? `✅ ${tr('quiz_correct', lang)} +${q.points} XP`
                    : `❌ ${tr('quiz_wrong', lang)}`}
                </Text>
              </View>

              {/* Explanation toggle */}
              <TouchableOpacity
                style={[qStyles.explainBtn, { borderColor: GOLD_DIM }]}
                onPress={() => setShowExplanation(s => !s)}>
                <Icon name={showExplanation ? 'chevron-up' : 'information'} size={16} color={GOLD} />
                <Text style={[qStyles.explainBtnText, { color: GOLD }]}>
                  {tr('quiz_explanation', lang)}
                </Text>
              </TouchableOpacity>

              {showExplanation && (
                <View style={[qStyles.explainBox, { backgroundColor: theme.cardBg }]}>
                  <Text style={[qStyles.explainText, { color: theme.textPrimary }]}>
                    {getLangText(q.explanation)}
                  </Text>
                </View>
              )}

              {/* Next button */}
              <TouchableOpacity style={qStyles.nextBtn} onPress={handleNext}>
                <Text style={qStyles.nextBtnText}>
                  {currentIdx + 1 >= questions.length
                    ? tr('quiz_finish', lang)
                    : tr('quiz_next', lang)}
                </Text>
                <Icon name="arrow-left" size={18} color="#000" />
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 30 }} />
        </ScrollView>
      </LinearGradient>
    );
  }

  // ─────────────────────────────────────────────
  // RENDER: RESULT
  // ─────────────────────────────────────────────
  if (mode === 'result') {
    const pct = Math.round((correctCount / questions.length) * 100);
    const medal = pct === 100 ? '🏆' : pct >= 70 ? '🥇' : pct >= 50 ? '🥈' : '🥉';

    return (
      <LinearGradient colors={theme.gradientColors} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={qStyles.resultContainer} showsVerticalScrollIndicator={false}>

          <Text style={qStyles.medalText}>{medal}</Text>
          <Text style={qStyles.resultTitle}>{tr('quiz_result_title', lang)}</Text>

          <View style={[qStyles.resultScoreCard, { backgroundColor: theme.cardBg }]}>
            <Text style={qStyles.resultScoreBig}>{score}</Text>
            <Text style={[qStyles.resultScoreLabel, { color: theme.textSecondary }]}>XP {tr('quiz_earned', lang)}</Text>
          </View>

          <View style={qStyles.resultStatsRow}>
            <View style={[qStyles.resultStat, { backgroundColor: theme.cardBg }]}>
              <Text style={[qStyles.resultStatVal, { color: GREEN }]}>{correctCount}</Text>
              <Text style={[qStyles.resultStatLabel, { color: theme.textSecondary }]}>
                {tr('quiz_correct_count', lang)}
              </Text>
            </View>
            <View style={[qStyles.resultStat, { backgroundColor: theme.cardBg }]}>
              <Text style={[qStyles.resultStatVal, { color: RED }]}>{questions.length - correctCount}</Text>
              <Text style={[qStyles.resultStatLabel, { color: theme.textSecondary }]}>
                {tr('quiz_wrong_count', lang)}
              </Text>
            </View>
            <View style={[qStyles.resultStat, { backgroundColor: theme.cardBg }]}>
              <Text style={[qStyles.resultStatVal, { color: GOLD }]}>{pct}%</Text>
              <Text style={[qStyles.resultStatLabel, { color: theme.textSecondary }]}>
                {tr('quiz_accuracy', lang)}
              </Text>
            </View>
          </View>

          {/* New badges */}
          {newBadges.length > 0 && (
            <View style={[qStyles.newBadgesCard, { backgroundColor: theme.cardBg }]}>
              <Text style={qStyles.newBadgesTitle}>🎉 {tr('quiz_new_badge', lang)}</Text>
              {newBadges.map(key => {
                const b = BADGES.find(x => x.key === key);
                return b ? (
                  <Text key={key} style={[qStyles.newBadgeItem, { color: GOLD }]}>
                    {b.icon} {getLangText(b.label)}
                  </Text>
                ) : null;
              })}
            </View>
          )}

          {/* Level info */}
          <View style={[qStyles.levelCard, { backgroundColor: theme.cardBg, marginTop: 16 }]}>
            <Text style={qStyles.levelIcon}>{getLevel(stats.totalXP).icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[qStyles.levelLabel, { color: theme.textPrimary }]}>
                {getLangText(getLevel(stats.totalXP).label)}
              </Text>
              <Text style={[qStyles.levelXP, { color: theme.textSecondary }]}>
                {stats.totalXP} XP {tr('quiz_total_xp', lang)}
              </Text>
            </View>
            <View style={qStyles.streakBadge}>
              <Text style={qStyles.streakIcon}>🔥</Text>
              <Text style={qStyles.streakCount}>{stats.streak}</Text>
            </View>
          </View>

          {/* Buttons */}
          <TouchableOpacity style={qStyles.startBtn} onPress={startQuiz}>
            <Icon name="refresh" size={20} color="#000" />
            <Text style={qStyles.startBtnText}>{tr('quiz_play_again', lang)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[qStyles.homeBtn, { borderColor: GOLD_DIM }]}
            onPress={() => setMode('home')}>
            <Icon name="home" size={20} color={GOLD} />
            <Text style={[qStyles.homeBtnText, { color: GOLD }]}>{tr('quiz_home', lang)}</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>
    );
  }

  return null;
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const qStyles = StyleSheet.create({
  container:       { padding: 20, paddingBottom: 40 },
  pageTitle:       { fontSize: 26, fontWeight: 'bold', color: GOLD, textAlign: 'center', marginBottom: 20, marginTop: 8 },

  levelCard:       { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 0.5, borderColor: GOLD_DIM, gap: 12 },
  levelIcon:       { fontSize: 32 },
  levelLabel:      { fontSize: 16, fontWeight: 'bold' },
  levelXP:         { fontSize: 12, marginTop: 2 },
  streakBadge:     { alignItems: 'center', backgroundColor: 'rgba(201,162,39,0.15)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 0.5, borderColor: GOLD_DIM },
  streakIcon:      { fontSize: 18 },
  streakCount:     { color: GOLD, fontWeight: 'bold', fontSize: 14 },

  statsRow:        { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard:        { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 0.5, borderColor: GOLD_DIM },
  statVal:         { fontSize: 20, fontWeight: 'bold', color: GOLD },
  statLabel:       { fontSize: 10, marginTop: 4, textAlign: 'center' },

  sectionTitle:    { fontSize: 14, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },

  catBtn:          { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 16, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.04)', minWidth: 80 },
  catIcon:         { fontSize: 22, marginBottom: 4 },
  catLabel:        { fontSize: 11, fontWeight: '600' },

  diffRow:         { flexDirection: 'row', gap: 8, marginBottom: 24 },
  diffBtn:         { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)' },
  diffLabel:       { fontSize: 12, fontWeight: '600' },

  startBtn:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: GOLD, borderRadius: 16, paddingVertical: 16, marginBottom: 12 },
  startBtnText:    { color: '#000', fontWeight: 'bold', fontSize: 16 },

  badgesRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge:           { alignItems: 'center', borderRadius: 14, padding: 12, borderWidth: 0.5, borderColor: GOLD_DIM, minWidth: 80 },
  badgeIcon:       { fontSize: 24, marginBottom: 4 },
  badgeLabel:      { fontSize: 10, textAlign: 'center' },

  // ── Playing ──
  playContainer:   { padding: 20 },
  topBar:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  questionCounter: { fontSize: 14, fontWeight: '600' },
  timerBadge:      { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  timerText:       { fontWeight: 'bold', fontSize: 14 },
  progressTrack:   { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 12, overflow: 'hidden' },
  progressFill:    { height: '100%', backgroundColor: GOLD, borderRadius: 2 },
  scoreText:       { textAlign: 'center', color: GOLD, fontWeight: 'bold', fontSize: 14, marginBottom: 10 },
  metaRow:         { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  diffChip:        { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  diffChipText:    { fontSize: 12, fontWeight: '600' },
  catChipText:     { fontSize: 12 },
  questionCard:    { borderRadius: 18, padding: 20, marginBottom: 16, borderWidth: 0.5, borderColor: GOLD_DIM, minHeight: 100, justifyContent: 'center' },
  questionText:    { fontSize: 17, fontWeight: '600', textAlign: 'center', lineHeight: 28 },
  optionBtn:       { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10, gap: 12 },
  optionLetter:    { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  optionLetterText:{ color: '#fff', fontWeight: 'bold', fontSize: 14 },
  optionText:      { flex: 1, fontSize: 15 },
  resultMsg:       { borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', marginBottom: 10 },
  resultMsgText:   { fontWeight: 'bold', fontSize: 15 },
  explainBtn:      { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 8, alignSelf: 'center' },
  explainBtnText:  { color: GOLD, fontSize: 13 },
  explainBox:      { borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: GOLD_DIM },
  explainText:     { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  nextBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: GOLD, borderRadius: 14, paddingVertical: 14 },
  nextBtnText:     { color: '#000', fontWeight: 'bold', fontSize: 15 },

  // ── Result ──
  resultContainer: { padding: 24, alignItems: 'center' },
  medalText:       { fontSize: 72, marginBottom: 8, marginTop: 10 },
  resultTitle:     { fontSize: 22, fontWeight: 'bold', color: GOLD, marginBottom: 20 },
  resultScoreCard: { borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, width: '100%', borderWidth: 0.5, borderColor: GOLD_DIM },
  resultScoreBig:  { fontSize: 56, fontWeight: 'bold', color: GOLD },
  resultScoreLabel:{ fontSize: 14, marginTop: 4 },
  resultStatsRow:  { flexDirection: 'row', gap: 10, marginBottom: 16, width: '100%' },
  resultStat:      { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 0.5, borderColor: GOLD_DIM },
  resultStatVal:   { fontSize: 22, fontWeight: 'bold' },
  resultStatLabel: { fontSize: 10, marginTop: 4, textAlign: 'center' },
  newBadgesCard:   { borderRadius: 16, padding: 16, width: '100%', borderWidth: 1, borderColor: GOLD, alignItems: 'center' },
  newBadgesTitle:  { color: GOLD, fontWeight: 'bold', fontSize: 15, marginBottom: 8 },
  newBadgeItem:    { fontSize: 14, marginVertical: 2 },
  homeBtn:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderRadius: 14, paddingVertical: 13, width: '100%' },
  homeBtnText:     { fontWeight: '600', fontSize: 15 },
});
