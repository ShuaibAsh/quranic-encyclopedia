/**
 * "About" page content, written from the front matter of the printed English
 * edition (Qur'anic Encyclopaedia, vol. I, Minhaj-ul-Quran Publications, 2019:
 * Preface, printed pp. 5-11, and "Unique Features", pp. 12-22).
 * This is the website's description of the book, with the source cited. It is
 * NOT presented as the author's words. ur/ar text to be reviewed by Minhaj.
 */
import type { Locale } from '../i18n/config';

export const VOLUMES: { label: Record<Locale, string>; chapters?: [number, number]; text?: Record<Locale, string> }[] = [
  { label: { en: 'Volume 1', ur: 'جلد 1', ar: 'المجلد 1' }, text: { en: 'Contents and alphabetical index of topics', ur: 'فہرستِ مضامین اور موضوعات کا اشاریہ', ar: 'فهرس المحتويات وفهرس ألفبائي للموضوعات' } },
  { label: { en: 'Volume 2', ur: 'جلد 2', ar: 'المجلد 2' }, chapters: [1, 3] },
  { label: { en: 'Volume 3', ur: 'جلد 3', ar: 'المجلد 3' }, chapters: [4, 15] },
  { label: { en: 'Volume 4', ur: 'جلد 4', ar: 'المجلد 4' }, chapters: [16, 21] },
  { label: { en: 'Volume 5', ur: 'جلد 5', ar: 'المجلد 5' }, chapters: [22, 30] },
  { label: { en: 'Volumes 6–8', ur: 'جلد 6–8', ar: 'المجلدات 6–8' }, text: { en: 'Index of Qur’anic words', ur: 'قرآنی الفاظ کا اشاریہ', ar: 'فهرس ألفاظ القرآن' } },
];

export const EDITION = {
  publisher: 'Minhaj-ul-Quran Publications, Manchester',
  date: { en: 'First published June 2019', ur: 'اشاعتِ اول: جون 2019', ar: 'الطبعة الأولى: يونيو 2019' },
  isbn: 'ISBN 978-1-908229-68-7 (set)',
  team: 'Waqas Ahmed Amin, Jawed Iqbal Tahiri, Abdullah Ash-hab & M Farooq Rana',
  preface: 'Muhammad Farooq Rana, Director, Farid-e-Millat Research Institute (FMRi)',
};

type AboutText = {
  bookTitle: string; book1: string; book2: string;
  volumesTitle: string; volumesIntro: string; chaptersRange: (a: number, b: number) => string;
  scriptTitle: string; script: string;
  siteTitle: string; siteNoWords: string;
  edition: string; team: string; preface: string;
  source: string;
  prefaceTitle: string; prefaceIntro: string; prefaceMore: string; prefaceGap: string; verseLink: string;
};

export const ABOUT: Record<Locale, AboutText> = {
  en: {
    prefaceTitle: 'Preface',
    prefaceIntro: 'From the preface of the English edition (vol. I, pp. 7–11 and 22), reproduced as printed.',
    prefaceMore: 'Read the full preface',
    prefaceGap: 'Pages 12–21 present the volumes and the index of Qur’anic words (summarised below).',
    verseLink: 'Open the verse',
    bookTitle: 'The printed encyclopedia',
    book1: 'According to the preface of the English edition, the Qur’anic Encyclopedia is the fruit of the author’s fifty years of study of the Qur’an. It comprises eight volumes and around five thousand subjects, worded to meet the needs of our time, including modern, scientific and philosophical questions.',
    book2: 'Its aim is to present the subjects of the Qur’an in a thematic and organised way, so that readers who are not specialists, and those who do not read Arabic, can find their way through the Qur’an and draw guidance from it directly. The preface describes it as “a key to opening the doors of Qur’anic knowledge”.',
    volumesTitle: 'The volumes',
    volumesIntro: 'The thirty chapters are spread over volumes two to five. Volume one holds the contents and an alphabetical index of topics; volumes six to eight form an index of Qur’anic words, arranged alphabetically so that no knowledge of Arabic roots is needed.',
    chaptersRange: (a, b) => `Chapters ${a}–${b}`,
    scriptTitle: 'Qur’anic script',
    script: 'The printed encyclopedia uses the script of the Mushaf al-Madina, widespread in the Arab world, rather than the Majidi script common in the Indian subcontinent; its pause marks follow that script.',
    siteTitle: 'This website',
    siteNoWords: 'The index of Qur’anic words (volumes six to eight) is not part of this website.',
    edition: 'English edition',
    team: 'Translation and compilation',
    preface: 'Preface',
    source: 'Source of this page: Qur’anic Encyclopaedia, vol. I, Preface and “Unique Features of the Qur’anic Encyclopedia”, pp. 5–22.',
  },
  ur: {
    prefaceTitle: 'مقدمہ',
    prefaceIntro: 'انگریزی ایڈیشن کا مقدمہ (جلد اول، صفحات 7–11 اور 22)، بعینہٖ انگریزی میں۔',
    prefaceMore: 'مکمل مقدمہ پڑھیں',
    prefaceGap: 'صفحات 12–21 میں جلدوں اور قرآنی الفاظ کے اشاریے کا تعارف ہے (خلاصہ نیچے)۔',
    verseLink: 'آیت دیکھیں',
    bookTitle: 'مطبوعہ انسائیکلوپیڈیا',
    book1: 'انگریزی ایڈیشن کے مقدمے کے مطابق قرآنی انسائیکلوپیڈیا مؤلف کے قرآن مجید کے پچاس سالہ مطالعے کا ثمر ہے۔ یہ آٹھ جلدوں اور تقریباً پانچ ہزار موضوعات پر مشتمل ہے، جنہیں عصرِ حاضر کی ضروریات کے مطابق مرتب کیا گیا ہے، اور ان میں جدید، سائنسی اور فلسفیانہ موضوعات بھی شامل ہیں۔',
    book2: 'اس کا مقصد قرآن مجید کے موضوعات کو منظم اور موضوعاتی انداز میں پیش کرنا ہے، تاکہ غیر متخصص قارئین اور عربی نہ جاننے والے بھی براہِ راست قرآن مجید سے رہنمائی حاصل کر سکیں۔',
    volumesTitle: 'جلدیں',
    volumesIntro: 'تیس ابواب جلد دوم سے جلد پنجم تک پھیلے ہوئے ہیں۔ جلد اول میں فہرستِ مضامین اور موضوعات کا حروفِ تہجی کے مطابق اشاریہ ہے، جبکہ جلد ششم تا ہشتم قرآنی الفاظ کا اشاریہ ہیں، جو حروفِ تہجی کے مطابق مرتب ہے تاکہ مادّہ جانے بغیر لفظ تلاش کیا جا سکے۔',
    chaptersRange: (a, b) => `ابواب ${a}–${b}`,
    scriptTitle: 'رسم الخط',
    script: 'مطبوعہ انسائیکلوپیڈیا میں مصحفِ مدینہ کا رسم الخط استعمال ہوا ہے جو عرب ممالک میں رائج ہے، نہ کہ برصغیر میں رائج مجیدی رسم الخط؛ چنانچہ رموزِ اوقاف بھی اسی کے مطابق ہیں۔',
    siteTitle: 'یہ ویب سائٹ',
    siteNoWords: 'قرآنی الفاظ کا اشاریہ (جلد ششم تا ہشتم) اس ویب سائٹ میں شامل نہیں۔',
    edition: 'انگریزی ایڈیشن',
    team: 'ترجمہ و ترتیب',
    preface: 'مقدمہ',
    source: 'اس صفحے کا ماخذ: قرآنی انسائیکلوپیڈیا (انگریزی)، جلد اول، مقدمہ اور خصوصیات، صفحات 5–22۔',
  },
  ar: {
    prefaceTitle: 'المقدمة',
    prefaceIntro: 'مقدمة الطبعة الإنجليزية (المجلد الأول، الصفحات 7–11 و22)، منقولة بالإنجليزية كما طُبعت.',
    prefaceMore: 'اقرأ المقدمة كاملة',
    prefaceGap: 'تعرض الصفحات 12–21 المجلدات وفهرس ألفاظ القرآن (ملخّصة أدناه).',
    verseLink: 'افتح الآية',
    bookTitle: 'الموسوعة المطبوعة',
    book1: 'بحسب مقدمة الطبعة الإنجليزية، فإن الموسوعة القرآنية ثمرة خمسين عامًا من دراسة المؤلف للقرآن الكريم. وتقع في ثمانية مجلدات تضم نحو خمسة آلاف موضوع، صيغت بما يلبّي حاجات العصر، ومنها موضوعات حديثة وعلمية وفلسفية.',
    book2: 'وتهدف إلى عرض موضوعات القرآن الكريم عرضًا موضوعيًا منظّمًا، ليتمكن غير المتخصصين وغير الناطقين بالعربية من الوصول إلى آيات القرآن الكريم والاهتداء بها مباشرة.',
    volumesTitle: 'المجلدات',
    volumesIntro: 'تتوزع الأبواب الثلاثون على المجلدات من الثاني إلى الخامس. ويضم المجلد الأول فهرس المحتويات وفهرسًا ألفبائيًا للموضوعات، أما المجلدات من السادس إلى الثامن ففهرس لألفاظ القرآن مرتب ألفبائيًا، لا يحتاج القارئ معه إلى معرفة الجذر.',
    chaptersRange: (a, b) => `الأبواب ${a}–${b}`,
    scriptTitle: 'رسم المصحف',
    script: 'اعتمدت الموسوعة المطبوعة رسم مصحف المدينة النبوية المنتشر في البلاد العربية، لا الرسم المجيدي المنتشر في شبه القارة الهندية، ولذلك جاءت علامات الوقف وفقًا له.',
    siteTitle: 'هذا الموقع',
    siteNoWords: 'لا يتضمن هذا الموقع فهرس ألفاظ القرآن (المجلدات من السادس إلى الثامن).',
    edition: 'الطبعة الإنجليزية',
    team: 'الترجمة والإعداد',
    preface: 'المقدمة',
    source: 'مصدر هذه الصفحة: الموسوعة القرآنية (بالإنجليزية)، المجلد الأول، المقدمة وخصائص الموسوعة، الصفحات 5–22.',
  },
};
