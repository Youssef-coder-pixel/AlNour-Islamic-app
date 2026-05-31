export type Difficulty = 'easy' | 'medium' | 'hard';
export type Category = 'quran' | 'history' | 'pillars' | 'prophets' | 'fiqh';

export type Question = {
  id: number;
  category: Category;
  difficulty: Difficulty;
  question: { ar: string; fr: string; en: string };
  options: { ar: string; fr: string; en: string }[];
  answer: number; // index of correct option
  explanation: { ar: string; fr: string; en: string };
  points: number;
};

export const QUESTIONS: Question[] = [
  // ─── QURAN - EASY ───────────────────────────────────────
  {
    id: 1,
    category: 'quran',
    difficulty: 'easy',
    question: {
      ar: 'كم عدد سور القرآن الكريم؟',
      fr: 'Combien de sourates dans le Coran ?',
      en: 'How many surahs are in the Quran?',
    },
    options: [
      { ar: '112', fr: '112', en: '112' },
      { ar: '113', fr: '113', en: '113' },
      { ar: '114', fr: '114', en: '114' },
      { ar: '115', fr: '115', en: '115' },
    ],
    answer: 2,
    explanation: {
      ar: 'القرآن الكريم يحتوي على ١١٤ سورة',
      fr: 'Le Coran contient 114 sourates',
      en: 'The Quran contains 114 surahs',
    },
    points: 10,
  },
  {
    id: 2,
    category: 'quran',
    difficulty: 'easy',
    question: {
      ar: 'ما هي أول سورة في القرآن الكريم؟',
      fr: 'Quelle est la première sourate du Coran ?',
      en: 'What is the first surah of the Quran?',
    },
    options: [
      { ar: 'البقرة', fr: 'Al-Baqara', en: 'Al-Baqara' },
      { ar: 'الفاتحة', fr: 'Al-Fatiha', en: 'Al-Fatiha' },
      { ar: 'آل عمران', fr: 'Al-Imran', en: 'Al-Imran' },
      { ar: 'الإخلاص', fr: 'Al-Ikhlas', en: 'Al-Ikhlas' },
    ],
    answer: 1,
    explanation: {
      ar: 'سورة الفاتحة هي أول سورة في القرآن الكريم وتسمى أم الكتاب',
      fr: 'Al-Fatiha est la première sourate, appelée "Mère du Livre"',
      en: 'Al-Fatiha is the first surah, called the "Mother of the Book"',
    },
    points: 10,
  },
  {
    id: 3,
    category: 'quran',
    difficulty: 'easy',
    question: {
      ar: 'ما هي أطول سورة في القرآن الكريم؟',
      fr: 'Quelle est la sourate la plus longue du Coran ?',
      en: 'What is the longest surah in the Quran?',
    },
    options: [
      { ar: 'آل عمران', fr: 'Al-Imran', en: 'Al-Imran' },
      { ar: 'النساء', fr: 'An-Nisa', en: 'An-Nisa' },
      { ar: 'البقرة', fr: 'Al-Baqara', en: 'Al-Baqara' },
      { ar: 'يوسف', fr: 'Yusuf', en: 'Yusuf' },
    ],
    answer: 2,
    explanation: {
      ar: 'سورة البقرة هي أطول سور القرآن الكريم وتحتوي على ٢٨٦ آية',
      fr: 'Al-Baqara est la plus longue sourate avec 286 versets',
      en: 'Al-Baqara is the longest surah with 286 verses',
    },
    points: 10,
  },
  {
    id: 4,
    category: 'quran',
    difficulty: 'easy',
    question: {
      ar: 'كم عدد أجزاء القرآن الكريم؟',
      fr: 'Combien de parties (juz) contient le Coran ?',
      en: 'How many parts (juz) does the Quran have?',
    },
    options: [
      { ar: '20', fr: '20', en: '20' },
      { ar: '25', fr: '25', en: '25' },
      { ar: '28', fr: '28', en: '28' },
      { ar: '30', fr: '30', en: '30' },
    ],
    answer: 3,
    explanation: {
      ar: 'القرآن الكريم مقسم إلى ٣٠ جزءاً',
      fr: 'Le Coran est divisé en 30 parties (juz)',
      en: 'The Quran is divided into 30 parts (juz)',
    },
    points: 10,
  },
  {
    id: 5,
    category: 'quran',
    difficulty: 'medium',
    question: {
      ar: 'ما هي أقصر سورة في القرآن الكريم؟',
      fr: 'Quelle est la sourate la plus courte du Coran ?',
      en: 'What is the shortest surah in the Quran?',
    },
    options: [
      { ar: 'الإخلاص', fr: 'Al-Ikhlas', en: 'Al-Ikhlas' },
      { ar: 'الكوثر', fr: 'Al-Kawthar', en: 'Al-Kawthar' },
      { ar: 'الناس', fr: 'An-Nas', en: 'An-Nas' },
      { ar: 'الفلق', fr: 'Al-Falaq', en: 'Al-Falaq' },
    ],
    answer: 1,
    explanation: {
      ar: 'سورة الكوثر هي أقصر سور القرآن وتحتوي على ٣ آيات فقط',
      fr: 'Al-Kawthar est la plus courte avec seulement 3 versets',
      en: 'Al-Kawthar is the shortest with only 3 verses',
    },
    points: 20,
  },
  {
    id: 6,
    category: 'quran',
    difficulty: 'medium',
    question: {
      ar: 'في أي شهر بدأ نزول القرآن الكريم؟',
      fr: 'En quel mois la révélation du Coran a-t-elle commencé ?',
      en: 'In which month did the revelation of the Quran begin?',
    },
    options: [
      { ar: 'محرم', fr: 'Mouharram', en: 'Muharram' },
      { ar: 'رجب', fr: 'Rajab', en: 'Rajab' },
      { ar: 'رمضان', fr: 'Ramadan', en: 'Ramadan' },
      { ar: 'شعبان', fr: 'Chaabane', en: "Sha'ban" },
    ],
    answer: 2,
    explanation: {
      ar: 'بدأ نزول القرآن الكريم في شهر رمضان المبارك في ليلة القدر',
      fr: 'La révélation a commencé durant le Ramadan, la nuit du Destin',
      en: 'The revelation began during Ramadan on the Night of Power',
    },
    points: 20,
  },
  {
    id: 7,
    category: 'quran',
    difficulty: 'hard',
    question: {
      ar: 'كم عدد الآيات في سورة البقرة؟',
      fr: 'Combien de versets contient la sourate Al-Baqara ?',
      en: 'How many verses does Surah Al-Baqara contain?',
    },
    options: [
      { ar: '280', fr: '280', en: '280' },
      { ar: '283', fr: '283', en: '283' },
      { ar: '286', fr: '286', en: '286' },
      { ar: '290', fr: '290', en: '290' },
    ],
    answer: 2,
    explanation: {
      ar: 'سورة البقرة تحتوي على ٢٨٦ آية',
      fr: 'La sourate Al-Baqara contient 286 versets',
      en: 'Surah Al-Baqara contains 286 verses',
    },
    points: 30,
  },
  {
    id: 8,
    category: 'quran',
    difficulty: 'hard',
    question: {
      ar: 'ما هي السورة التي تسمى "قلب القرآن"؟',
      fr: 'Quelle sourate est appelée "le cœur du Coran" ?',
      en: 'Which surah is called the "heart of the Quran"?',
    },
    options: [
      { ar: 'الكهف', fr: 'Al-Kahf', en: 'Al-Kahf' },
      { ar: 'يس', fr: 'Ya-Sin', en: 'Ya-Sin' },
      { ar: 'الرحمن', fr: 'Ar-Rahman', en: 'Ar-Rahman' },
      { ar: 'الملك', fr: 'Al-Mulk', en: 'Al-Mulk' },
    ],
    answer: 1,
    explanation: {
      ar: 'سورة يس تسمى قلب القرآن لما فيها من معاني عظيمة',
      fr: 'Ya-Sin est appelée le cœur du Coran pour ses grands enseignements',
      en: 'Ya-Sin is called the heart of the Quran for its profound meanings',
    },
    points: 30,
  },

  // ─── PILLARS - EASY ─────────────────────────────────────
  {
    id: 9,
    category: 'pillars',
    difficulty: 'easy',
    question: {
      ar: 'كم عدد أركان الإسلام؟',
      fr: "Combien y a-t-il de piliers de l'Islam ?",
      en: 'How many pillars of Islam are there?',
    },
    options: [
      { ar: '3', fr: '3', en: '3' },
      { ar: '4', fr: '4', en: '4' },
      { ar: '5', fr: '5', en: '5' },
      { ar: '6', fr: '6', en: '6' },
    ],
    answer: 2,
    explanation: {
      ar: 'أركان الإسلام خمسة: الشهادة، الصلاة، الزكاة، الصوم، الحج',
      fr: "Les 5 piliers sont : Shahada, Salat, Zakat, Sawm, Hajj",
      en: 'The 5 pillars are: Shahada, Salat, Zakat, Sawm, Hajj',
    },
    points: 10,
  },
  {
    id: 10,
    category: 'pillars',
    difficulty: 'easy',
    question: {
      ar: 'كم مرة في اليوم يصلي المسلم؟',
      fr: 'Combien de fois par jour le musulman prie-t-il ?',
      en: 'How many times a day does a Muslim pray?',
    },
    options: [
      { ar: '3', fr: '3', en: '3' },
      { ar: '4', fr: '4', en: '4' },
      { ar: '5', fr: '5', en: '5' },
      { ar: '6', fr: '6', en: '6' },
    ],
    answer: 2,
    explanation: {
      ar: 'الصلوات الخمس: الفجر، الظهر، العصر، المغرب، العشاء',
      fr: 'Les 5 prières : Fajr, Dhuhr, Asr, Maghrib, Isha',
      en: 'The 5 prayers: Fajr, Dhuhr, Asr, Maghrib, Isha',
    },
    points: 10,
  },
  {
    id: 11,
    category: 'pillars',
    difficulty: 'easy',
    question: {
      ar: 'في أي مدينة يقع المسجد الحرام؟',
      fr: 'Dans quelle ville se trouve la Masjid al-Haram ?',
      en: 'In which city is the Masjid al-Haram located?',
    },
    options: [
      { ar: 'المدينة المنورة', fr: 'Médine', en: 'Medina' },
      { ar: 'القدس', fr: 'Jérusalem', en: 'Jerusalem' },
      { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Mecca' },
      { ar: 'الرياض', fr: 'Riyad', en: 'Riyadh' },
    ],
    answer: 2,
    explanation: {
      ar: 'المسجد الحرام يقع في مكة المكرمة ويضم الكعبة المشرفة',
      fr: 'La Masjid al-Haram est à La Mecque et abrite la Kaaba',
      en: 'Masjid al-Haram is in Mecca and houses the Kaaba',
    },
    points: 10,
  },
  {
    id: 12,
    category: 'pillars',
    difficulty: 'medium',
    question: {
      ar: 'ما هو نصاب الزكاة من الذهب؟',
      fr: "Quel est le nisab de la Zakat en or ?",
      en: 'What is the nisab of Zakat in gold?',
    },
    options: [
      { ar: '75 جراماً', fr: '75 grammes', en: '75 grams' },
      { ar: '85 جراماً', fr: '85 grammes', en: '85 grams' },
      { ar: '90 جراماً', fr: '90 grammes', en: '90 grams' },
      { ar: '100 جراماً', fr: '100 grammes', en: '100 grams' },
    ],
    answer: 1,
    explanation: {
      ar: 'نصاب الزكاة من الذهب هو ٨٥ جراماً',
      fr: 'Le nisab de la Zakat en or est de 85 grammes',
      en: 'The nisab of Zakat in gold is 85 grams',
    },
    points: 20,
  },
  {
    id: 13,
    category: 'pillars',
    difficulty: 'medium',
    question: {
      ar: 'ما هو مقدار الزكاة الواجبة؟',
      fr: 'Quel est le taux obligatoire de la Zakat ?',
      en: 'What is the obligatory rate of Zakat?',
    },
    options: [
      { ar: '1%', fr: '1%', en: '1%' },
      { ar: '2%', fr: '2%', en: '2%' },
      { ar: '2.5%', fr: '2.5%', en: '2.5%' },
      { ar: '5%', fr: '5%', en: '5%' },
    ],
    answer: 2,
    explanation: {
      ar: 'مقدار الزكاة الواجبة هو ربع العشر أي ٢.٥٪',
      fr: 'Le taux obligatoire de la Zakat est de 2.5%',
      en: 'The obligatory rate of Zakat is 2.5%',
    },
    points: 20,
  },

  // ─── PROPHETS ───────────────────────────────────────────
  {
    id: 14,
    category: 'prophets',
    difficulty: 'easy',
    question: {
      ar: 'من هو أول الأنبياء؟',
      fr: 'Qui est le premier prophète ?',
      en: 'Who is the first prophet?',
    },
    options: [
      { ar: 'نوح عليه السلام', fr: 'Noé (AS)', en: 'Noah (AS)' },
      { ar: 'إبراهيم عليه السلام', fr: 'Ibrahim (AS)', en: 'Ibrahim (AS)' },
      { ar: 'آدم عليه السلام', fr: 'Adam (AS)', en: 'Adam (AS)' },
      { ar: 'موسى عليه السلام', fr: 'Moïse (AS)', en: 'Moses (AS)' },
    ],
    answer: 2,
    explanation: {
      ar: 'آدم عليه السلام هو أول الأنبياء وأبو البشرية',
      fr: 'Adam (AS) est le premier prophète et père de l\'humanité',
      en: 'Adam (AS) is the first prophet and father of humanity',
    },
    points: 10,
  },
  {
    id: 15,
    category: 'prophets',
    difficulty: 'easy',
    question: {
      ar: 'من هو خاتم الأنبياء والمرسلين؟',
      fr: 'Qui est le sceau des prophètes ?',
      en: 'Who is the seal of the prophets?',
    },
    options: [
      { ar: 'عيسى عليه السلام', fr: 'Jésus (AS)', en: 'Jesus (AS)' },
      { ar: 'موسى عليه السلام', fr: 'Moïse (AS)', en: 'Moses (AS)' },
      { ar: 'محمد ﷺ', fr: 'Muhammad ﷺ', en: 'Muhammad ﷺ' },
      { ar: 'إبراهيم عليه السلام', fr: 'Ibrahim (AS)', en: 'Ibrahim (AS)' },
    ],
    answer: 2,
    explanation: {
      ar: 'محمد ﷺ هو خاتم الأنبياء والمرسلين',
      fr: 'Muhammad ﷺ est le sceau de tous les prophètes',
      en: 'Muhammad ﷺ is the seal of all prophets',
    },
    points: 10,
  },
  {
    id: 16,
    category: 'prophets',
    difficulty: 'easy',
    question: {
      ar: 'في أي مدينة وُلد النبي محمد ﷺ؟',
      fr: 'Dans quelle ville est né le Prophète Muhammad ﷺ ?',
      en: 'In which city was Prophet Muhammad ﷺ born?',
    },
    options: [
      { ar: 'المدينة المنورة', fr: 'Médine', en: 'Medina' },
      { ar: 'الطائف', fr: 'Taif', en: 'Taif' },
      { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Mecca' },
      { ar: 'القدس', fr: 'Jérusalem', en: 'Jerusalem' },
    ],
    answer: 2,
    explanation: {
      ar: 'وُلد النبي محمد ﷺ في مكة المكرمة عام الفيل',
      fr: 'Le Prophète ﷺ est né à La Mecque, l\'année de l\'Éléphant',
      en: 'The Prophet ﷺ was born in Mecca in the Year of the Elephant',
    },
    points: 10,
  },
  {
    id: 17,
    category: 'prophets',
    difficulty: 'medium',
    question: {
      ar: 'كم عمر النبي محمد ﷺ عند وفاته؟',
      fr: 'Quel âge avait le Prophète ﷺ à sa mort ?',
      en: 'How old was Prophet Muhammad ﷺ when he passed away?',
    },
    options: [
      { ar: '60 سنة', fr: '60 ans', en: '60 years' },
      { ar: '63 سنة', fr: '63 ans', en: '63 years' },
      { ar: '65 سنة', fr: '65 ans', en: '65 years' },
      { ar: '70 سنة', fr: '70 ans', en: '70 years' },
    ],
    answer: 1,
    explanation: {
      ar: 'توفي النبي محمد ﷺ عن عمر ٦٣ سنة',
      fr: 'Le Prophète ﷺ est décédé à l\'âge de 63 ans',
      en: 'The Prophet ﷺ passed away at the age of 63',
    },
    points: 20,
  },
  {
    id: 18,
    category: 'prophets',
    difficulty: 'medium',
    question: {
      ar: 'من هو النبي الذي بنى الكعبة المشرفة؟',
      fr: 'Quel prophète a construit la Kaaba ?',
      en: 'Which prophet built the Kaaba?',
    },
    options: [
      { ar: 'نوح عليه السلام', fr: 'Noé (AS)', en: 'Noah (AS)' },
      { ar: 'إبراهيم وإسماعيل عليهما السلام', fr: 'Ibrahim et Ismail (AS)', en: 'Ibrahim and Ismail (AS)' },
      { ar: 'موسى عليه السلام', fr: 'Moïse (AS)', en: 'Moses (AS)' },
      { ar: 'سليمان عليه السلام', fr: 'Salomon (AS)', en: 'Solomon (AS)' },
    ],
    answer: 1,
    explanation: {
      ar: 'بنى إبراهيم وابنه إسماعيل عليهما السلام الكعبة المشرفة',
      fr: 'Ibrahim et son fils Ismail (AS) ont construit la Kaaba',
      en: 'Ibrahim and his son Ismail (AS) built the Kaaba',
    },
    points: 20,
  },
  {
    id: 19,
    category: 'prophets',
    difficulty: 'hard',
    question: {
      ar: 'كم عدد الأنبياء المذكورين في القرآن الكريم؟',
      fr: 'Combien de prophètes sont mentionnés dans le Coran ?',
      en: 'How many prophets are mentioned in the Quran?',
    },
    options: [
      { ar: '20', fr: '20', en: '20' },
      { ar: '25', fr: '25', en: '25' },
      { ar: '28', fr: '28', en: '28' },
      { ar: '30', fr: '30', en: '30' },
    ],
    answer: 1,
    explanation: {
      ar: 'ذكر القرآن الكريم ٢٥ نبياً بأسمائهم',
      fr: 'Le Coran mentionne 25 prophètes par leurs noms',
      en: 'The Quran mentions 25 prophets by name',
    },
    points: 30,
  },
  {
    id: 20,
    category: 'prophets',
    difficulty: 'hard',
    question: {
      ar: 'من هو النبي الذي عاش أطول عمر؟',
      fr: 'Quel prophète a vécu le plus longtemps ?',
      en: 'Which prophet lived the longest?',
    },
    options: [
      { ar: 'آدم عليه السلام', fr: 'Adam (AS)', en: 'Adam (AS)' },
      { ar: 'نوح عليه السلام', fr: 'Noé (AS)', en: 'Noah (AS)' },
      { ar: 'إبراهيم عليه السلام', fr: 'Ibrahim (AS)', en: 'Ibrahim (AS)' },
      { ar: 'إدريس عليه السلام', fr: 'Idris (AS)', en: 'Idris (AS)' },
    ],
    answer: 1,
    explanation: {
      ar: 'نوح عليه السلام عاش ٩٥٠ سنة وفق ما ورد في القرآن الكريم',
      fr: 'Noé (AS) a vécu 950 ans selon le Coran',
      en: 'Noah (AS) lived 950 years according to the Quran',
    },
    points: 30,
  },

  // ─── HISTORY ────────────────────────────────────────────
  {
    id: 21,
    category: 'history',
    difficulty: 'easy',
    question: {
      ar: 'في أي عام هاجر النبي ﷺ من مكة إلى المدينة؟',
      fr: 'En quelle année le Prophète ﷺ a-t-il émigré à Médine ?',
      en: 'In which year did the Prophet ﷺ migrate to Medina?',
    },
    options: [
      { ar: '620 ميلادية', fr: '620 ap. J-C', en: '620 CE' },
      { ar: '622 ميلادية', fr: '622 ap. J-C', en: '622 CE' },
      { ar: '625 ميلادية', fr: '625 ap. J-C', en: '625 CE' },
      { ar: '630 ميلادية', fr: '630 ap. J-C', en: '630 CE' },
    ],
    answer: 1,
    explanation: {
      ar: 'الهجرة النبوية كانت عام ٦٢٢ ميلادية وهو بداية التقويم الهجري',
      fr: 'La Hijra eut lieu en 622 ap. J-C, début du calendrier hégirien',
      en: 'The Hijra took place in 622 CE, the start of the Islamic calendar',
    },
    points: 10,
  },
  {
    id: 22,
    category: 'history',
    difficulty: 'easy',
    question: {
      ar: 'ما هي أول غزوة في الإسلام؟',
      fr: 'Quelle fut la première bataille de l\'Islam ?',
      en: 'What was the first battle in Islam?',
    },
    options: [
      { ar: 'غزوة أحد', fr: 'Bataille d\'Uhud', en: 'Battle of Uhud' },
      { ar: 'غزوة بدر', fr: 'Bataille de Badr', en: 'Battle of Badr' },
      { ar: 'غزوة الخندق', fr: 'Bataille du Fossé', en: 'Battle of the Trench' },
      { ar: 'غزوة خيبر', fr: 'Bataille de Khaybar', en: 'Battle of Khaybar' },
    ],
    answer: 1,
    explanation: {
      ar: 'غزوة بدر الكبرى كانت أول المعارك الكبرى في الإسلام سنة ٢ هجرية',
      fr: 'La bataille de Badr fut la première grande bataille, en l\'an 2H',
      en: 'The Battle of Badr was the first major battle, in year 2 AH',
    },
    points: 10,
  },
  {
    id: 23,
    category: 'history',
    difficulty: 'medium',
    question: {
      ar: 'من هو أول خليفة في الإسلام؟',
      fr: 'Qui fut le premier calife de l\'Islam ?',
      en: 'Who was the first caliph of Islam?',
    },
    options: [
      { ar: 'عمر بن الخطاب', fr: 'Omar ibn al-Khattab', en: 'Umar ibn al-Khattab' },
      { ar: 'علي بن أبي طالب', fr: 'Ali ibn Abi Talib', en: 'Ali ibn Abi Talib' },
      { ar: 'أبو بكر الصديق', fr: 'Abu Bakr as-Siddiq', en: 'Abu Bakr as-Siddiq' },
      { ar: 'عثمان بن عفان', fr: 'Uthman ibn Affan', en: 'Uthman ibn Affan' },
    ],
    answer: 2,
    explanation: {
      ar: 'أبو بكر الصديق رضي الله عنه هو أول خليفة للمسلمين بعد وفاة النبي ﷺ',
      fr: 'Abu Bakr as-Siddiq fut le premier calife après le Prophète ﷺ',
      en: 'Abu Bakr as-Siddiq was the first caliph after the Prophet ﷺ',
    },
    points: 20,
  },
  {
    id: 24,
    category: 'history',
    difficulty: 'medium',
    question: {
      ar: 'في أي عام فُتحت مكة المكرمة؟',
      fr: 'En quelle année La Mecque a-t-elle été conquise ?',
      en: 'In which year was Mecca conquered?',
    },
    options: [
      { ar: 'السنة 6 هجرية', fr: 'An 6H', en: 'Year 6 AH' },
      { ar: 'السنة 7 هجرية', fr: 'An 7H', en: 'Year 7 AH' },
      { ar: 'السنة 8 هجرية', fr: 'An 8H', en: 'Year 8 AH' },
      { ar: 'السنة 9 هجرية', fr: 'An 9H', en: 'Year 9 AH' },
    ],
    answer: 2,
    explanation: {
      ar: 'فُتحت مكة المكرمة في السنة الثامنة من الهجرة',
      fr: 'La Mecque fut conquise en l\'an 8 de l\'Hégire',
      en: 'Mecca was conquered in year 8 AH',
    },
    points: 20,
  },
  {
    id: 25,
    category: 'history',
    difficulty: 'hard',
    question: {
      ar: 'كم استمرت الخلافة الراشدة؟',
      fr: 'Combien d\'années a duré le califat des Rachidoune ?',
      en: 'How many years did the Rightly Guided Caliphate last?',
    },
    options: [
      { ar: '20 سنة', fr: '20 ans', en: '20 years' },
      { ar: '25 سنة', fr: '25 ans', en: '25 years' },
      { ar: '30 سنة', fr: '30 ans', en: '30 years' },
      { ar: '40 سنة', fr: '40 ans', en: '40 years' },
    ],
    answer: 2,
    explanation: {
      ar: 'استمرت الخلافة الراشدة ٣٠ سنة من ١١ إلى ٤١ هجرية',
      fr: 'Le califat des Rachidoune dura 30 ans, de 11 à 41 H',
      en: 'The Rightly Guided Caliphate lasted 30 years, from 11 to 41 AH',
    },
    points: 30,
  },

  // ─── FIQH ───────────────────────────────────────────────
  {
    id: 26,
    category: 'fiqh',
    difficulty: 'easy',
    question: {
      ar: 'كم ركعة في صلاة الفجر؟',
      fr: 'Combien de rakaat dans la prière du Fajr ?',
      en: 'How many rakaat in the Fajr prayer?',
    },
    options: [
      { ar: '2', fr: '2', en: '2' },
      { ar: '3', fr: '3', en: '3' },
      { ar: '4', fr: '4', en: '4' },
      { ar: '5', fr: '5', en: '5' },
    ],
    answer: 0,
    explanation: {
      ar: 'صلاة الفجر ركعتان فرضاً',
      fr: 'La prière du Fajr comporte 2 rakaat obligatoires',
      en: 'The Fajr prayer has 2 obligatory rakaat',
    },
    points: 10,
  },
  {
    id: 27,
    category: 'fiqh',
    difficulty: 'easy',
    question: {
      ar: 'كم ركعة في صلاة المغرب؟',
      fr: 'Combien de rakaat dans la prière du Maghrib ?',
      en: 'How many rakaat in the Maghrib prayer?',
    },
    options: [
      { ar: '2', fr: '2', en: '2' },
      { ar: '3', fr: '3', en: '3' },
      { ar: '4', fr: '4', en: '4' },
      { ar: '5', fr: '5', en: '5' },
    ],
    answer: 1,
    explanation: {
      ar: 'صلاة المغرب ثلاث ركعات فرضاً',
      fr: 'La prière du Maghrib comporte 3 rakaat obligatoires',
      en: 'The Maghrib prayer has 3 obligatory rakaat',
    },
    points: 10,
  },
  {
    id: 28,
    category: 'fiqh',
    difficulty: 'medium',
    question: {
      ar: 'ما هي شروط صحة الصلاة؟',
      fr: 'Combien y a-t-il de conditions de validité de la prière ?',
      en: 'How many conditions of valid prayer are there?',
    },
    options: [
      { ar: '5 شروط', fr: '5 conditions', en: '5 conditions' },
      { ar: '7 شروط', fr: '7 conditions', en: '7 conditions' },
      { ar: '9 شروط', fr: '9 conditions', en: '9 conditions' },
      { ar: '11 شروط', fr: '11 conditions', en: '11 conditions' },
    ],
    answer: 1,
    explanation: {
      ar: 'شروط صحة الصلاة سبعة منها: الطهارة، استقبال القبلة، النية، وغيرها',
      fr: 'Il y a 7 conditions dont : la pureté, la Qibla, l\'intention...',
      en: 'There are 7 conditions including: purity, Qibla, intention...',
    },
    points: 20,
  },
  {
    id: 29,
    category: 'fiqh',
    difficulty: 'medium',
    question: {
      ar: 'ما هو الحد الأدنى لمدة الصيام في رمضان يومياً؟',
      fr: 'Quand commence le jeûne quotidien du Ramadan ?',
      en: 'When does the daily Ramadan fast begin?',
    },
    options: [
      { ar: 'من الفجر إلى المغرب', fr: 'Du Fajr au Maghrib', en: 'From Fajr to Maghrib' },
      { ar: 'من الشروق إلى المغرب', fr: 'Du lever au Maghrib', en: 'From sunrise to Maghrib' },
      { ar: 'من الفجر إلى العشاء', fr: 'Du Fajr à Isha', en: 'From Fajr to Isha' },
      { ar: 'من الضحى إلى المغرب', fr: 'Du Duha au Maghrib', en: 'From Duha to Maghrib' },
    ],
    answer: 0,
    explanation: {
      ar: 'يمتد الصيام من طلوع الفجر الصادق إلى غروب الشمس (المغرب)',
      fr: 'Le jeûne s\'étend du vrai Fajr au coucher du soleil (Maghrib)',
      en: 'The fast extends from true Fajr to sunset (Maghrib)',
    },
    points: 20,
  },
  {
    id: 30,
    category: 'fiqh',
    difficulty: 'hard',
    question: {
      ar: 'كم عدد الركعات في صلاة التراويح؟',
      fr: 'Combien de rakaat comporte la prière de Tarawih ?',
      en: 'How many rakaat does the Tarawih prayer have?',
    },
    options: [
      { ar: '8 ركعات', fr: '8 rakaat', en: '8 rakaat' },
      { ar: '20 ركعة', fr: '20 rakaat', en: '20 rakaat' },
      { ar: '8 أو 20 ركعة (خلاف)', fr: '8 ou 20 (divergence)', en: '8 or 20 (scholarly difference)' },
      { ar: '12 ركعة', fr: '12 rakaat', en: '12 rakaat' },
    ],
    answer: 2,
    explanation: {
      ar: 'هناك خلاف بين العلماء بين ٨ ركعات و٢٠ ركعة للتراويح',
      fr: 'Il y a une divergence entre 8 et 20 rakaat pour le Tarawih',
      en: 'There is a scholarly difference between 8 and 20 rakaat for Tarawih',
    },
    points: 30,
  },
];

export const CATEGORIES: { key: Category; label: { ar: string; fr: string; en: string }; icon: string }[] = [
  { key: 'quran',    label: { ar: 'القرآن',    fr: 'Coran',      en: 'Quran'    }, icon: '📖' },
  { key: 'pillars',  label: { ar: 'الأركان',   fr: 'Piliers',    en: 'Pillars'  }, icon: '🕌' },
  { key: 'prophets', label: { ar: 'الأنبياء',  fr: 'Prophètes',  en: 'Prophets' }, icon: '⭐' },
  { key: 'history',  label: { ar: 'التاريخ',   fr: 'Histoire',   en: 'History'  }, icon: '📜' },
  { key: 'fiqh',     label: { ar: 'الفقه',     fr: 'Fiqh',       en: 'Fiqh'     }, icon: '⚖️' },
];
