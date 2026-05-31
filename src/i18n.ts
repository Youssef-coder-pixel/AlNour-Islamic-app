export type Lang = 'ar' | 'fr' | 'en';

export const translations: Record<string, Record<Lang, string>> = {

  // ── Navigation tabs
  tab_prayer:   { ar: 'الصلاة',     fr: 'Prière',      en: 'Prayer' },
  tab_qibla:    { ar: 'القبلة',     fr: 'Qibla',       en: 'Qibla' },
  tab_quran:    { ar: 'القرآن',     fr: 'Coran',       en: 'Quran' },
  tab_dhikr:    { ar: 'الذكر',      fr: 'Dhikr',       en: 'Dhikr' },
  tab_calendar: { ar: 'التقويم',    fr: 'Calendrier',  en: 'Calendar' },
  tab_settings: { ar: 'الإعدادات', fr: 'Paramètres',  en: 'Settings' },
  tab_quiz:     { ar: 'اختبار',     fr: 'Quiz',        en: 'Quiz' },

  // ── Prayer screen
  loading_prayer:    { ar: 'جارٍ تحميل أوقات الصلاة...', fr: 'Chargement des horaires...', en: 'Loading prayer times...' },
  offline_data:      { ar: '📵 وضع عدم الاتصال — بيانات مخزنة', fr: '📵 Hors ligne — données en cache', en: '📵 Offline — cached data' },
  next_prayer:       { ar: 'الصلاة القادمة :', fr: 'Prochaine prière :', en: 'Next prayer:' },
  notify_before:     { ar: 'تنبيه قبل :', fr: 'Notifier avant :', en: 'Notify before:' },
  min_unit:          { ar: 'د', fr: 'min', en: 'min' },
  your_location:     { ar: 'موقعك', fr: 'Votre position', en: 'Your location' },
  default_location:  { ar: 'صفاقس (افتراضي)', fr: 'Sfax (défaut)', en: 'Sfax (default)' },

  // ── Prayer names
  prayer_Fajr:    { ar: 'الفجر',   fr: 'Fajr',    en: 'Dawn' },
  prayer_Sunrise: { ar: 'الشروق',  fr: 'Lever',   en: 'Sunrise' },
  prayer_Dhuhr:   { ar: 'الظهر',   fr: 'Dhuhr',   en: 'Noon' },
  prayer_Asr:     { ar: 'العصر',   fr: 'Asr',     en: 'Afternoon' },
  prayer_Maghrib: { ar: 'المغرب',  fr: 'Maghrib', en: 'Sunset' },
  prayer_Isha:    { ar: 'العشاء',  fr: 'Isha',    en: 'Night' },

  // ── Qibla screen
  qibla_title:      { ar: 'اتجاه القبلة',                    fr: 'Direction de la Qibla',         en: 'Qibla Direction' },
  loading_location: { ar: 'جارٍ تحديد موقعك...',             fr: 'Localisation en cours...',       en: 'Getting your location...' },
  aligned:          { ar: '✅ أنت تواجه القبلة',              fr: '✅ Vous faites face à la Qibla', en: '✅ You are facing the Qibla' },
  latitude:         { ar: 'خط العرض',                        fr: 'Latitude',                      en: 'Latitude' },
  longitude:        { ar: 'خط الطول',                        fr: 'Longitude',                     en: 'Longitude' },
  qibla_sub:        { ar: 'اتجاه القبلة من الشمال الجغرافي', fr: 'Depuis le nord géographique',   en: 'From true north' },

  // ── Quran screen
  quran_title:   { ar: 'القرآن الكريم', fr: 'Le Noble Coran',             en: 'The Holy Quran' },
  quran_surahs:  { ar: '١١٤ سورة',     fr: '114 sourates',                en: '114 surahs' },
  loading_quran: { ar: 'جارٍ تحميل القرآن الكريم...', fr: 'Chargement du Coran...',      en: 'Loading Quran...' },
  loading_surah: { ar: 'جارٍ تحميل السورة...',        fr: 'Chargement de la sourate...',  en: 'Loading surah...' },
  offline_mode:  { ar: '📵 وضع عدم الاتصال',          fr: '📵 Hors ligne',                en: '📵 Offline mode' },
  verses:        { ar: 'آية',   fr: 'versets',   en: 'verses' },
  meccan:        { ar: 'مكية', fr: 'Mecquoise',  en: 'Meccan' },
  medinan:       { ar: 'مدنية', fr: 'Médinoise', en: 'Medinan' },

  // ── Surah detail lang bar
  lang_arabic:          { ar: 'عربي',  fr: 'Arabe',           en: 'Arabic' },
  lang_translation:     { ar: 'ترجمة', fr: 'Traduction',      en: 'Translation' },
  lang_transliteration: { ar: 'نطق',   fr: 'Translitération', en: 'Transliteration' },

  // ── Dhikr screen
  dhikr_title:             { ar: 'الذكر والتسبيح',             fr: 'Dhikr & Louanges',           en: 'Dhikr & Praise' },
  dhikr_tap_hint:          { ar: 'اضغط للتسبيح',              fr: 'Appuyer pour compter',        en: 'Tap to count' },
  dhikr_cycles:            { ar: 'دورات',                     fr: 'Cycles',                      en: 'Cycles' },
  dhikr_total:             { ar: 'المجموع',                   fr: 'Total',                       en: 'Total' },
  dhikr_days:              { ar: 'أيام',                      fr: 'Jours',                       en: 'Days' },
  dhikr_reset:             { ar: 'إعادة',                     fr: 'Réinitialiser',               en: 'Reset' },
  dhikr_history:           { ar: 'السجل',                     fr: 'Historique',                  en: 'History' },
  dhikr_no_history:        { ar: 'لا يوجد سجل بعد',           fr: 'Aucun historique',            en: 'No history yet' },
  dhikr_cycle_done:        { ar: '🎉 أحسنت! دورة مكتملة',     fr: '🎉 Cycle complété !',         en: '🎉 Cycle complete!' },
  dhikr_cancel:            { ar: 'إلغاء',                     fr: 'Annuler',                     en: 'Cancel' },
  dhikr_save:              { ar: 'حفظ',                       fr: 'Enregistrer',                 en: 'Save' },
  dhikr_custom_btn:        { ar: 'إضافة ذكر مخصص',            fr: 'Ajouter un dhikr',            en: 'Add custom dhikr' },
  dhikr_custom_placeholder:{ ar: 'اكتب الذكر هنا...',         fr: 'Écrivez le dhikr ici...',     en: 'Write dhikr here...' },
  dhikr_goal_label:        { ar: 'الهدف :',                   fr: 'Objectif :',                  en: 'Goal:' },
  dhikr_goal_custom:       { ar: 'عدد آخر',                   fr: 'Autre nombre',                en: 'Custom number' },

  // ── Dhikr meanings
  dhikr_meaning_subhan:    { ar: 'تنزيه الله عن كل نقص',       fr: 'Gloire à Dieu',              en: 'Glory be to God' },
  dhikr_meaning_hamd:      { ar: 'شكر الله والثناء عليه',       fr: 'Louange à Dieu',             en: 'Praise be to God' },
  dhikr_meaning_akbar:     { ar: 'الله أعظم من كل شيء',         fr: 'Dieu est le plus Grand',     en: 'God is the Greatest' },
  dhikr_meaning_lailaha:   { ar: 'لا معبود بحق إلا الله وحده',  fr: 'Pas de divinité sauf Allah', en: 'There is no god but Allah' },
  dhikr_meaning_astaghfir: { ar: 'طلب المغفرة من الله',         fr: 'Je demande pardon à Dieu',   en: 'I seek forgiveness from God' },

  // ── Quiz screen
  quiz_title:         { ar: 'اختبر معلوماتك',         fr: 'Testez vos connaissances',    en: 'Test Your Knowledge' },
  quiz_start:         { ar: 'ابدأ الاختبار',           fr: 'Commencer le Quiz',           en: 'Start Quiz' },
  quiz_play_again:    { ar: 'العب مجدداً',             fr: 'Rejouer',                     en: 'Play Again' },
  quiz_home:          { ar: 'الرئيسية',               fr: 'Accueil',                     en: 'Home' },
  quiz_finish:        { ar: 'إنهاء',                  fr: 'Terminer',                    en: 'Finish' },
  quiz_next:          { ar: 'التالي',                  fr: 'Suivant',                     en: 'Next' },
  quiz_correct:       { ar: 'إجابة صحيحة!',           fr: 'Bonne réponse !',             en: 'Correct!' },
  quiz_wrong:         { ar: 'إجابة خاطئة',             fr: 'Mauvaise réponse',            en: 'Wrong answer' },
  quiz_explanation:   { ar: 'التفسير',                fr: 'Explication',                 en: 'Explanation' },
  quiz_result_title:  { ar: 'نتيجة الاختبار',          fr: 'Résultat du Quiz',            en: 'Quiz Result' },
  quiz_earned:        { ar: 'نقطة مكتسبة',            fr: 'XP gagnés',                   en: 'XP earned' },
  quiz_correct_count: { ar: 'صحيح',                   fr: 'Correct',                     en: 'Correct' },
  quiz_wrong_count:   { ar: 'خاطئ',                   fr: 'Incorrect',                   en: 'Wrong' },
  quiz_accuracy:      { ar: 'الدقة',                  fr: 'Précision',                   en: 'Accuracy' },
  quiz_best:          { ar: 'أعلى نقاط',              fr: 'Meilleur score',              en: 'Best Score' },
  quiz_played:        { ar: 'إجمالي أسئلة',           fr: 'Questions jouées',            en: 'Questions played' },
  quiz_category:      { ar: 'اختر الفئة',              fr: 'Choisir la catégorie',        en: 'Choose Category' },
  quiz_difficulty:    { ar: 'مستوى الصعوبة',           fr: 'Niveau de difficulté',        en: 'Difficulty Level' },
  quiz_all:           { ar: 'الكل',                   fr: 'Tout',                        en: 'All' },
  quiz_diff_all:      { ar: 'الكل',                   fr: 'Tout',                        en: 'All' },
  quiz_diff_easy:     { ar: 'سهل',                    fr: 'Facile',                      en: 'Easy' },
  quiz_diff_medium:   { ar: 'متوسط',                  fr: 'Moyen',                       en: 'Medium' },
  quiz_diff_hard:     { ar: 'صعب',                    fr: 'Difficile',                   en: 'Hard' },
  quiz_badges:        { ar: 'الإنجازات',               fr: 'Badges',                      en: 'Badges' },
  quiz_new_badge:     { ar: 'إنجاز جديد!',             fr: 'Nouveau badge !',             en: 'New badge!' },
  quiz_total_xp:      { ar: 'إجمالي النقاط',           fr: 'XP total',                    en: 'total XP' },

  // ── Calendar screen
  cal_title:        { ar: 'التقويم الهجري',                    fr: 'Calendrier Hégirien',              en: 'Hijri Calendar' },
  cal_convert_btn:  { ar: 'تحويل التاريخ',                     fr: 'Convertir la date',                en: 'Convert date' },
  cal_modal_title:  { ar: 'تحويل التاريخ الميلادي → هجري',    fr: 'Convertir Grégorien → Hégire',     en: 'Convert Gregorian → Hijri' },
  cal_day:          { ar: 'اليوم',   fr: 'Jour',      en: 'Day' },
  cal_month_label:  { ar: 'الشهر',  fr: 'Mois',      en: 'Month' },
  cal_year_label:   { ar: 'السنة',   fr: 'Année',     en: 'Year' },
  cal_convert:      { ar: 'تحويل',  fr: 'Convertir', en: 'Convert' },
  cal_close:        { ar: 'إغلاق',  fr: 'Fermer',    en: 'Close' },
  cal_invalid:      { ar: 'تاريخ غير صالح',               fr: 'Date invalide',           en: 'Invalid date' },
  cal_no_event:     { ar: 'لا يوجد حدث ديني في هذا اليوم', fr: 'Aucun événement ce jour', en: 'No Islamic event this day' },
  cal_events_title: { ar: 'أحداث شهر',                   fr: 'Événements du mois de',   en: 'Events in' },
  hijri_suffix:     { ar: 'هـ', fr: 'H', en: 'H' },

  // ── Week day names
  cal_week_0: { ar: 'أحد',     fr: 'Dim', en: 'Sun' },
  cal_week_1: { ar: 'اثنين',   fr: 'Lun', en: 'Mon' },
  cal_week_2: { ar: 'ثلاثاء', fr: 'Mar', en: 'Tue' },
  cal_week_3: { ar: 'أربعاء', fr: 'Mer', en: 'Wed' },
  cal_week_4: { ar: 'خميس',   fr: 'Jeu', en: 'Thu' },
  cal_week_5: { ar: 'جمعة',   fr: 'Ven', en: 'Fri' },
  cal_week_6: { ar: 'سبت',    fr: 'Sam', en: 'Sat' },

  // ── Hijri month names
  hijri_1:  { ar: 'محرم',           fr: 'Mouharram',      en: 'Muharram' },
  hijri_2:  { ar: 'صفر',            fr: 'Safar',          en: 'Safar' },
  hijri_3:  { ar: 'ربيع الأول',     fr: 'Rabiʿ I',        en: "Rabi' al-Awwal" },
  hijri_4:  { ar: 'ربيع الثاني',    fr: 'Rabiʿ II',       en: "Rabi' al-Thani" },
  hijri_5:  { ar: 'جمادى الأولى',   fr: 'Joumada I',      en: 'Jumada al-Ula' },
  hijri_6:  { ar: 'جمادى الثانية',  fr: 'Joumada II',     en: 'Jumada al-Thania' },
  hijri_7:  { ar: 'رجب',            fr: 'Rajab',          en: 'Rajab' },
  hijri_8:  { ar: 'شعبان',          fr: 'Chaabane',       en: "Sha'ban" },
  hijri_9:  { ar: 'رمضان',          fr: 'Ramadan',        en: 'Ramadan' },
  hijri_10: { ar: 'شوال',           fr: 'Chawwal',        en: 'Shawwal' },
  hijri_11: { ar: 'ذو القعدة',      fr: "Dhou al-Qi'da",  en: "Dhu al-Qi'dah" },
  hijri_12: { ar: 'ذو الحجة',       fr: 'Dhou al-Hijja',  en: 'Dhu al-Hijjah' },

  // ── Islamic events
  event_1_1:   { ar: 'رأس السنة الهجرية',        fr: 'Nouvel An Hégirien',         en: 'Islamic New Year' },
  event_1_10:  { ar: 'عاشوراء',                  fr: 'Achoura',                    en: 'Ashura' },
  event_3_12:  { ar: 'المولد النبوي الشريف',      fr: 'Mawlid an-Nabawi',           en: "Prophet's Birthday" },
  event_7_27:  { ar: 'ليلة الإسراء والمعراج',    fr: "Nuit du Mi'raj",              en: 'Night of Ascension' },
  event_8_15:  { ar: 'ليلة النصف من شعبان',      fr: 'Nuit du Mi-Chaabane',        en: 'Mid-Shaban Night' },
  event_9_1:   { ar: 'بداية رمضان المبارك 🌙',   fr: 'Début du Ramadan 🌙',        en: 'Start of Ramadan 🌙' },
  event_9_27:  { ar: 'ليلة القدر',               fr: 'Nuit du Destin',             en: 'Night of Power' },
  event_10_1:  { ar: 'عيد الفطر المبارك 🎊',     fr: 'Aïd al-Fitr 🎊',             en: 'Eid al-Fitr 🎊' },
  event_12_9:  { ar: 'يوم عرفة',                 fr: "Jour d'Arafat",              en: 'Day of Arafah' },
  event_12_10: { ar: 'عيد الأضحى المبارك 🐑',    fr: 'Aïd al-Adha 🐑',             en: 'Eid al-Adha 🐑' },
  event_12_18: { ar: 'عيد الغدير',               fr: "Aïd al-Ghadir",              en: 'Eid al-Ghadeer' },

  // ── Settings screen
  settings_title:        { ar: 'الإعدادات',              fr: 'Paramètres',                    en: 'Settings' },
  settings_sub:          { ar: 'تخصيص تجربتك',           fr: 'Personnalisez votre expérience', en: 'Customize your experience' },
  settings_appearance:   { ar: '🎨  المظهر',              fr: '🎨  Apparence',                  en: '🎨  Appearance' },
  settings_darkmode:     { ar: 'الوضع الداكن',            fr: 'Mode sombre',                   en: 'Dark mode' },
  settings_dark_on:      { ar: 'خلفية داكنة لراحة العين', fr: 'Fond sombre pour les yeux',     en: 'Dark background for comfort' },
  settings_dark_off:     { ar: 'وضع فاتح مريح للنهار',    fr: 'Mode clair pour la journée',    en: 'Light mode for daytime' },
  settings_lang_section: { ar: '🌐  اللغة',               fr: '🌐  Langue',                    en: '🌐  Language' },
  settings_notif:        { ar: '🔔  الإشعارات',           fr: '🔔  Notifications',              en: '🔔  Notifications' },
  settings_notif_enable: { ar: 'تفعيل التنبيهات',         fr: 'Activer les alertes',           en: 'Enable notifications' },
  settings_notif_sub:    { ar: 'إشعار قبل كل أذان',       fr: 'Alerte avant chaque adhan',     en: 'Alert before each adhan' },
  settings_notif_before: { ar: 'التنبيه قبل :',           fr: 'Notifier avant :',              en: 'Notify before:' },
  settings_about:        { ar: 'ℹ️  عن التطبيق',          fr: 'ℹ️  À propos',                  en: 'ℹ️  About' },
  settings_version:      { ar: 'الإصدار 1.0.0',           fr: 'Version 1.0.0',                 en: 'Version 1.0.0' },

  // ── Location permission dialog
  perm_title:   { ar: 'إذن الموقع', fr: 'Permission de localisation', en: 'Location Permission' },
  perm_message: { ar: 'يحتاج تطبيق نور إلى موقعك لأوقات الصلاة واتجاه القبلة', fr: "Nour a besoin de votre position pour les horaires de prière et la Qibla", en: 'Nour needs your location for prayer times and Qibla direction' },
  perm_ok:      { ar: 'سماح', fr: 'Autoriser', en: 'Allow' },
  perm_cancel:  { ar: 'رفض',  fr: 'Refuser',   en: 'Deny' },
};

export function tr(key: string, lang: Lang): string {
  return translations[key]?.[lang] ?? translations[key]?.['ar'] ?? key;
}

export const ISLAMIC_EVENTS_KEYS: Record<string, string> = {
  '1-1':   'event_1_1',
  '1-10':  'event_1_10',
  '3-12':  'event_3_12',
  '7-27':  'event_7_27',
  '8-15':  'event_8_15',
  '9-1':   'event_9_1',
  '9-27':  'event_9_27',
  '10-1':  'event_10_1',
  '12-9':  'event_12_9',
  '12-10': 'event_12_10',
  '12-18': 'event_12_18',
};
