import type { T } from './site';

/** Sample data for the owner's dashboard. Numbers match the chapters of the day (site.ts and Scenes.tsx). */
export type ScreenId = 'today' | 'projects' | 'stock' | 'crew' | 'finance' | 'camera';
type Tone = 'good' | 'late';
/** `go` opens that screen when the figure is pressed. */
export type Figure = { n: number; label: T; late?: boolean; go?: ScreenId };
export type Line = {
  name: T; note?: T;
  /** Parts of one bar, measured against `of`. `mark` draws a limit line, such as a reorder level. */
  bar?: { parts: { v: number; late?: boolean }[]; of: number; mark?: number };
  value?: number | T; state?: T; tone?: Tone;
};
export type Table = { title: T; head: T[]; lines: Line[]; key?: { t: T; kind: 'fill' | 'rest' | 'late' | 'mark' }[] };
export type Task = { title: T; body: T; go: ScreenId };
export type Screen = {
  id: ScreenId; name: T; ask: T; alerts?: number; figures: Figure[]; table: Table;
  side?: { title: T; rows: { a: T; b: T; late?: boolean }[]; note: T };
};

const done: T = { ar: 'تم اليوم', en: 'Done today' };
const onTime: T = { ar: 'في الموعد', en: 'On time' };
const full: T = { ar: 'مكتمل', en: 'Full crew' };
const enough: T = { ar: 'كافٍ', en: 'Enough' };
const match: T = { ar: 'مطابق', en: 'Matches' };
const place = {
  cairo: { ar: 'القاهرة الجديدة', en: 'New Cairo' }, october: { ar: 'أكتوبر', en: '6th of October' }, coast: { ar: 'الساحل الشمالي', en: 'North Coast' },
  zayed: { ar: 'الشيخ زايد', en: 'Sheikh Zayed' }, capital: { ar: 'العاصمة الجديدة', en: 'New Capital' }, rest: { ar: '٩ مواقع أخرى', en: '9 other sites' },
} satisfies Record<string, T>;
const absent = (ar: string, en: string): T => ({ ar: `غياب ${ar}`, en: `${en} absent` });

const work: Line[] = [
  { name: place.coast, note: { ar: 'أعمال الهاردسكيب', en: 'Hardscape works' }, bar: { parts: [{ v: 55, late: true }], of: 100 }, value: { ar: '٥٥٪', en: '55%' }, state: { ar: 'متأخر ٣ أيام', en: '3 days late' }, tone: 'late' },
  { name: place.cairo, note: { ar: '٥٬٠٠٠ م² نجيلة', en: '5,000 m² of turf' }, bar: { parts: [{ v: 100 }], of: 100 }, value: { ar: '١٠٠٪', en: '100%' }, state: done, tone: 'good' },
  { name: place.october, note: { ar: 'شبكة الري', en: 'Irrigation network' }, bar: { parts: [{ v: 80 }], of: 100 }, value: { ar: '٨٠٪', en: '80%' }, state: onTime },
  { name: place.zayed, note: { ar: 'زراعة الأشجار', en: 'Tree planting' }, bar: { parts: [{ v: 40 }], of: 100 }, value: { ar: '٤٠٪', en: '40%' }, state: onTime },
  { name: place.capital, note: { ar: 'تجهيز التربة', en: 'Soil preparation' }, bar: { parts: [{ v: 25 }], of: 100 }, value: { ar: '٢٥٪', en: '25%' }, state: onTime },
];
const crew = (name: T, here: number, of: number, state: T, late?: boolean): Line => ({ name, bar: { parts: [{ v: here, late }], of }, value: { ar: `${here.toLocaleString('ar-EG')} من ${of.toLocaleString('ar-EG')}`, en: `${here} of ${of}` }, state, tone: late ? 'late' : undefined });
const money = (name: T, paid: number, due: number, state: T, late?: boolean): Line => ({ name, bar: { parts: [{ v: paid }, ...(late ? [{ v: due, late }] : [])], of: paid + due }, value: due, state, tone: late ? 'late' : undefined });

export const tasks: Task[] = [
  { title: { ar: 'شاحنة دون تصريح، ٩:١٥ ص', en: 'Truck with no permit, 9:15 am' }, body: { ar: 'المقطع محفوظ وينتظر قرارك', en: 'The clip is saved and waits for you' }, go: 'camera' },
  { title: { ar: 'مستخلص الساحل الشمالي', en: 'North Coast progress claim' }, body: { ar: '٤٢٠٬٠٠٠ ج.م، متأخرة ٩ أيام', en: 'EGP 420,000, 9 days late' }, go: 'finance' },
  { title: { ar: 'هاردسكيب الساحل الشمالي', en: 'North Coast hardscape' }, body: { ar: 'متأخر ٣ أيام عن الخطة', en: '3 days behind the plan' }, go: 'projects' },
  { title: { ar: 'طلب شراء جهنمية', en: 'Bougainvillea purchase order' }, body: { ar: 'باقي ٨٠ شتلة، والطلب جاهز للاعتماد', en: '80 left, order ready to approve' }, go: 'stock' },
];

/** Turf sent to sites this week, in m². The last day is today. */
export const week: { d: T; v: number }[] = [
  { d: { ar: 'سبت', en: 'Sat' }, v: 1200 }, { d: { ar: 'أحد', en: 'Sun' }, v: 800 }, { d: { ar: 'اثنين', en: 'Mon' }, v: 2400 },
  { d: { ar: 'ثلاثاء', en: 'Tue' }, v: 1550 }, { d: { ar: 'أربعاء', en: 'Wed' }, v: 900 }, { d: { ar: 'خميس', en: 'Thu' }, v: 5000 },
];

export const words = {
  tabs: { ar: 'شاشات النظام', en: 'System screens' }, tasks: { ar: 'يحتاج إلى قرارك', en: 'Needs your decision' }, week: { ar: 'نجيلة خرجت للمواقع، م²', en: 'Turf sent to sites, m²' },
  now: { ar: 'الخميس، ٧:٠٠ م', en: 'Thursday, 7:00 pm' }, owner: { ar: 'شاشة صاحب الشركة', en: 'Owner’s view' }, access: { ar: 'كل مدير يرى قسمه فقط', en: 'Each manager sees only their department' },
  alerts: { ar: 'يحتاج إلى متابعة', en: 'needs attention' },
} satisfies Record<string, T>;

export const screens: Screen[] = [
  { id: 'today', name: { ar: 'اليوم', en: 'Today' }, ask: { ar: 'ماذا حدث اليوم، وما الذي ينتظرك؟', en: 'What happened today, and what is waiting for you?' },
    figures: [
      { n: 14, label: { ar: 'موقعًا نشطًا', en: 'active sites' }, go: 'projects' },
      { n: 13400, label: { ar: 'م² نجيلة متاحة', en: 'm² of turf available' }, go: 'stock' },
      { n: 186, label: { ar: 'حاضرًا في المواقع', en: 'workers on sites' }, go: 'crew' },
      { n: 700000, label: { ar: 'ج.م مستحقة، القاهرة الجديدة', en: 'EGP due, New Cairo' }, go: 'finance' },
      { n: 1, label: { ar: 'تنبيه من البوابة', en: 'gate alert to review' }, late: true, go: 'camera' },
    ],
    table: { title: { ar: 'تقدّم المواقع', en: 'Progress on sites' }, head: [{ ar: 'الموقع', en: 'Site' }, { ar: 'المنفّذ', en: 'Done' }, { ar: 'النسبة', en: 'Percent' }, { ar: 'الموعد', en: 'Schedule' }], lines: work } },
  { id: 'projects', name: { ar: 'المشاريع', en: 'Projects' }, ask: { ar: 'أين وصل كل موقع؟', en: 'How far has each site got?' }, alerts: 1,
    figures: [{ n: 14, label: { ar: 'موقعًا نشطًا', en: 'active sites' } }, { n: 13, label: { ar: 'موقعًا في الموعد', en: 'on time' } }, { n: 1, label: { ar: 'موقع متأخر', en: 'late' }, late: true }],
    table: { title: { ar: 'العمل الجاري في كل موقع', en: 'Current work on each site' }, head: [{ ar: 'الموقع', en: 'Site' }, { ar: 'المنفّذ', en: 'Done' }, { ar: 'النسبة', en: 'Percent' }, { ar: 'الموعد', en: 'Schedule' }], lines: work },
    side: { title: { ar: 'لماذا تأخر الساحل الشمالي؟', en: 'Why is North Coast late?' }, rows: [
      { a: { ar: 'أعمال الأساس', en: 'Base layer' }, b: { ar: 'تمت', en: 'Done' } }, { a: { ar: 'توريد البلاط', en: 'Paving delivery' }, b: { ar: 'متأخر ٣ أيام', en: '3 days late' }, late: true }, { a: { ar: 'تركيب البلاط', en: 'Laying the paving' }, b: { ar: 'ينتظر التوريد', en: 'Waits for delivery' } } ],
      note: { ar: 'التأخير يظهر مع سببه والبند المتوقف عليه.', en: 'A delay is shown with its cause and the work it holds up.' } } },
  { id: 'stock', name: { ar: 'المشتل', en: 'Nursery' }, ask: { ar: 'ما المتاح، وما الذي قارب على النفاد؟', en: 'What is available, and what is running low?' }, alerts: 1,
    figures: [{ n: 13400, label: { ar: 'م² نجيلة متاحة', en: 'm² of turf available' } }, { n: 5000, label: { ar: 'م² خرجت للقاهرة الجديدة اليوم', en: 'm² sent to New Cairo today' } }, { n: 1, label: { ar: 'صنف تحت حد الطلب', en: 'item below reorder level' }, late: true }],
    table: { title: { ar: 'الرصيد مقابل حد إعادة الطلب', en: 'Stock against reorder level' }, head: [{ ar: 'الصنف', en: 'Item' }, { ar: 'الرصيد', en: 'Stock' }, { ar: 'المتاح', en: 'Available' }, { ar: 'الحالة', en: 'Status' }],
      key: [{ t: { ar: 'الرصيد', en: 'Stock' }, kind: 'fill' }, { t: { ar: 'حد إعادة الطلب', en: 'Reorder level' }, kind: 'mark' }], lines: [
        { name: { ar: 'جهنمية', en: 'Bougainvillea' }, bar: { parts: [{ v: 80, late: true }], of: 600, mark: 200 }, value: 80, state: { ar: 'تحت الحد', en: 'Below level' }, tone: 'late' },
        { name: { ar: 'نجيلة، م²', en: 'Turf, m²' }, bar: { parts: [{ v: 13400 }], of: 20000, mark: 4000 }, value: 13400, state: enough },
        { name: { ar: 'نخيل', en: 'Palms' }, bar: { parts: [{ v: 210 }], of: 300, mark: 60 }, value: 210, state: enough },
        { name: { ar: 'أشجار ظل', en: 'Shade trees' }, bar: { parts: [{ v: 540 }], of: 800, mark: 150 }, value: 540, state: enough },
        { name: { ar: 'شجيرات', en: 'Shrubs' }, bar: { parts: [{ v: 3200 }], of: 5000, mark: 1000 }, value: 3200, state: enough } ] },
    side: { title: { ar: 'طلب شراء جاهز', en: 'Purchase order ready' }, rows: [
      { a: { ar: 'الصنف', en: 'Item' }, b: { ar: 'جهنمية', en: 'Bougainvillea' } }, { a: { ar: 'الكمية', en: 'Quantity' }, b: { ar: '٤٠٠ شتلة', en: '400 plants' } }, { a: { ar: 'الحالة', en: 'Status' }, b: { ar: 'ينتظر اعتمادك', en: 'Waits for your approval' }, late: true } ],
      note: { ar: 'يُجهَّز الطلب وحده عندما ينزل الرصيد عن الحد.', en: 'The order is prepared as soon as stock drops below its level.' } } },
  { id: 'crew', name: { ar: 'العمالة', en: 'Crews' }, ask: { ar: 'من يعمل اليوم، وأين؟', en: 'Who is working today, and where?' }, alerts: 1,
    figures: [{ n: 186, label: { ar: 'حاضرًا من ١٩٨', en: 'present of 198' } }, { n: 8, label: { ar: 'نُقلوا بين المواقع اليوم', en: 'moved between sites today' } }, { n: 12, label: { ar: 'غائبًا', en: 'absent' }, late: true }],
    table: { title: { ar: 'الحضور في كل موقع', en: 'Attendance on each site' }, head: [{ ar: 'الموقع', en: 'Site' }, { ar: 'الحضور', en: 'Attendance' }, { ar: 'العدد', en: 'Count' }, { ar: 'الحالة', en: 'Status' }], lines: [
      crew(place.october, 21, 26, absent('٥', '5'), true), crew(place.cairo, 32, 32, full), crew(place.coast, 28, 30, absent('٢', '2')), crew(place.zayed, 24, 24, full), crew(place.capital, 19, 20, absent('١', '1')), crew(place.rest, 62, 66, absent('٤', '4')) ] },
    side: { title: { ar: 'نقل بين المواقع', en: 'Moved between sites' }, rows: [
      { a: { ar: 'من', en: 'From' }, b: place.october }, { a: { ar: 'إلى', en: 'To' }, b: place.cairo }, { a: { ar: 'العدد', en: 'Workers' }, b: { ar: '٨', en: '8' } } ],
      note: { ar: 'تنتقل أجورهم إلى المشروع الجديد من ساعة النقل.', en: 'Their wages move to the new project from the hour they move.' } } },
  { id: 'finance', name: { ar: 'الحسابات', en: 'Finance' }, ask: { ar: 'كم حصّلنا، وما الذي تأخر؟', en: 'What has been collected, and what is late?' }, alerts: 1,
    figures: [{ n: 700000, label: { ar: 'ج.م مستحقة، القاهرة الجديدة', en: 'EGP due, New Cairo' } }, { n: 420000, label: { ar: 'ج.م متأخرة، الساحل الشمالي', en: 'EGP late, North Coast' }, late: true }, { n: 3, label: { ar: 'عُهد في انتظار التسوية', en: 'petty cash to settle' } }],
    table: { title: { ar: 'المحصَّل والمتبقي لكل مشروع', en: 'Collected and remaining by project' }, head: [{ ar: 'المشروع', en: 'Project' }, { ar: 'التحصيل', en: 'Collection' }, { ar: 'المتبقي، ج.م', en: 'Remaining, EGP' }, { ar: 'الموعد', en: 'Due' }],
      key: [{ t: { ar: 'محصَّل', en: 'Collected' }, kind: 'fill' }, { t: { ar: 'متبقٍ', en: 'Remaining' }, kind: 'rest' }, { t: { ar: 'متأخر', en: 'Late' }, kind: 'late' }], lines: [
        money(place.coast, 1200000, 420000, { ar: 'متأخر ٩ أيام', en: '9 days late' }, true), money(place.cairo, 1000000, 700000, { ar: 'خلال ١٢ يومًا', en: 'In 12 days' }), money(place.october, 640000, 260000, { ar: 'خلال ٢٠ يومًا', en: 'In 20 days' }), money(place.zayed, 500000, 300000, { ar: 'خلال ٢٥ يومًا', en: 'In 25 days' }), money(place.capital, 300000, 150000, { ar: 'خلال ٣٠ يومًا', en: 'In 30 days' }) ] },
    side: { title: { ar: 'ربح القاهرة الجديدة', en: 'New Cairo profit' }, rows: [
      { a: { ar: 'قيمة العقد', en: 'Contract value' }, b: { ar: '١٬٧٠٠٬٠٠٠', en: '1,700,000' } }, { a: { ar: 'التكلفة', en: 'Costs' }, b: { ar: '١٬٢٩٢٬٠٠٠', en: '1,292,000' } }, { a: { ar: 'الربح المتوقع، ٢٤٪', en: 'Expected profit, 24%' }, b: { ar: '٤٠٨٬٠٠٠', en: '408,000' } } ],
      note: { ar: 'يتحدّث الربح مع كل مصروف، لا عند نهاية المشروع.', en: 'Profit updates with every expense, not when the project ends.' } } },
  { id: 'camera', name: { ar: 'البوابة', en: 'Gate' }, ask: { ar: 'ما الذي دخل وخرج، وبأي تصريح؟', en: 'What came in and went out, and on which permit?' }, alerts: 1,
    figures: [{ n: 12, label: { ar: 'شاحنة دخلت', en: 'trucks in' } }, { n: 9, label: { ar: 'شاحنات خرجت', en: 'trucks out' } }, { n: 1, label: { ar: 'تنبيه في انتظار المراجعة', en: 'alert to review' }, late: true }],
    table: { title: { ar: 'سجل البوابة اليوم', en: 'Gate log today' }, head: [{ ar: 'الشاحنة', en: 'Truck' }, { ar: 'الوقت', en: 'Time' }, { ar: 'التصريح', en: 'Permit' }, { ar: 'المطابقة', en: 'Check' }], lines: [
      { name: { ar: 'خروج، أشجار', en: 'Out, trees' }, note: { ar: '٩:١٥ ص', en: '9:15 am' }, value: { ar: 'لا يوجد', en: 'None' }, state: { ar: 'للمراجعة', en: 'To review' }, tone: 'late' },
      { name: { ar: 'خروج، ١٬٢٥٠ م² نجيلة', en: 'Out, 1,250 m² turf' }, note: { ar: '٩:٢٢ ص', en: '9:22 am' }, value: { ar: '١٠٤٧', en: '1047' }, state: match, tone: 'good' },
      { name: { ar: 'خروج، ١٬٢٥٠ م² نجيلة', en: 'Out, 1,250 m² turf' }, note: { ar: '٩:٢٨ ص', en: '9:28 am' }, value: { ar: '١٠٤٧', en: '1047' }, state: match, tone: 'good' },
      { name: { ar: 'دخول، سماد', en: 'In, fertiliser' }, note: { ar: '١٢:١٠ م', en: '12:10 pm' }, value: { ar: '١٠٥١', en: '1051' }, state: match, tone: 'good' },
      { name: { ar: 'دخول، شتلات', en: 'In, seedlings' }, note: { ar: '٣:٤٠ م', en: '3:40 pm' }, value: { ar: '١٠٥٣', en: '1053' }, state: match, tone: 'good' } ] },
    side: { title: { ar: 'التنبيه المفتوح', en: 'Open alert' }, rows: [
      { a: { ar: 'ما رصدته الكاميرا', en: 'Seen by the camera' }, b: { ar: 'شاحنة محمّلة', en: 'Loaded truck' } }, { a: { ar: 'التصريح', en: 'Permit' }, b: { ar: 'لا يوجد', en: 'None' }, late: true }, { a: { ar: 'المقطع', en: 'Clip' }, b: { ar: 'محفوظ', en: 'Saved' } } ],
      note: { ar: 'النظام ينبّه فقط، والقرار لك.', en: 'The system only raises the alert. You decide.' } } },
];
