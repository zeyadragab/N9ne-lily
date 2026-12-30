export type Lang = 'ar' | 'en';
export type T = Record<Lang, string>;

/** International format, digits only, e.g. '2010xxxxxxxx'. Empty = the button says the number is not set yet. */
export const whatsappNumber = '201010354164';

/** Full profile links, e.g. 'https://www.instagram.com/yourname'. Empty = the footer shows the name as coming soon, with no link. */
export const socials: { id: 'instagram' | 'facebook' | 'linkedin'; name: string; url: string }[] = [
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/zeyadb0yka/' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/zeyad.boyka.2025' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/zeyad-ragab-88b7a1259/' },
];

export const fmt = (lang: Lang, n: number) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits: 0 }).format(n);
export const plain = (lang: Lang, n: number) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { useGrouping: false }).format(n);
export const home = (lang: Lang) => (lang === 'ar' ? '/' : '/en/');

export const ui = {
  ar: {
    switchTo: 'English', systems: 'الأنظمة', work: 'أعمالنا', how: 'كيف نعمل',
    whatsapp: 'تواصل معنا على واتساب', noNumber: 'رقم واتساب يُضاف قريبًا', waText: 'مرحبًا N9ne، اطّلعت على الموقع وأود مناقشة نظام لشركتنا.',
    heroTitle: 'يوم عمل كامل في شركتك، تراه لحظة بلحظة', heroBody: 'نبني لشركات اللاندسكيب نظامًا واحدًا يربط المشاريع والمشتل والبوابة والعمالة والحسابات والصيانة.',
    heroCue: 'ابدأ من السابعة صباحًا', skip: 'انتقل إلى المحتوى', rail: 'مواعيد اليوم', before: 'الوضع المعتاد', after: 'مع النظام', sample: 'تصور توضيحي ببيانات تجريبية', photo: 'الصورة توضيحية، والبيانات تجريبية',
    dashTime: '٧:٠٠ م', dashTitle: 'انتهى اليوم، والصورة كاملة أمامك',
    indexTitle: 'ما الذي يمكن أن نبنيه لشركتك', indexBody: 'كل نظام يعمل وحده، ويتصل بالباقي عندما تحتاج إليه.',
    workTitle: 'مشاريع عملنا عليها', workBody: 'شاشات من مشاريع حقيقية، والبيانات الظاهرة فيها تجريبية.',
    howTitle: 'كيف تتحول ورقة واحدة إلى نظام', howBody: 'نأخذ نموذجًا تستخدمه شركتك كل يوم، مثل إذن صرف النجيلة، ونمشي معه من أول زيارة حتى التشغيل.', gets: 'تستلم', example: 'موقف',
    founder: 'زياد رجب', founderRole: 'مؤسس N9ne', founderNote: 'أتابع كل مشروع بنفسي، من أول زيارة حتى التشغيل.',
    endTitle: 'لنبدأ بزيارة واحدة إلى موقع واحد', endBody: 'نرى كيف يسير يوم العمل فعلًا، ثم نعرض عليك من أين نبدأ ولماذا.',
    aboutTitle: 'من نحن', aboutBody: 'N9ne استوديو يبني الأنظمة الداخلية والمواقع والتطبيقات للشركات. نبدأ من طريقة عملك كما هي، ثم نبني النظام حولها.',
    explore: 'في الموقع', follow: 'تابعنا', soon: 'قريبًا', newTab: 'يفتح في نافذة جديدة', top: 'العودة إلى الأعلى',
    visit: 'زيارة الموقع', open: 'فتح النظام', login: 'يتطلب تسجيل الدخول', details: 'تفاصيل المشروع', closed: 'غير متاح للعامة', back: 'كل الأعمال', does: 'ماذا يقدّم', forYou: 'ماذا يعني هذا لشركتك', next: 'المشروع التالي', status: 'عن هذه الشاشات',
  },
  en: {
    switchTo: 'العربية', systems: 'Systems', work: 'Our work', how: 'How we work',
    whatsapp: 'Contact us on WhatsApp', noNumber: 'WhatsApp number coming soon', waText: 'Hello N9ne, I have seen your website and would like to discuss a system for our company.',
    heroTitle: 'A full working day in your company, seen as it happens', heroBody: 'For landscape companies, we build one system that connects projects, nursery, gate, crews, finance and maintenance.',
    heroCue: 'Start at seven in the morning', skip: 'Skip to content', rail: 'Times of the day', before: 'The usual way', after: 'With the system', sample: 'Concept with sample data', photo: 'Illustrative photo, sample data',
    dashTime: '7:00 pm', dashTitle: 'The day is over, and you have the full picture',
    indexTitle: 'What we can build for your company', indexBody: 'Each system works on its own, and connects to the rest when you need it.',
    workTitle: 'Projects we have worked on', workBody: 'Screens from real projects. The data shown in them is sample data.',
    howTitle: 'How one sheet of paper becomes a system', howBody: 'We take a form your company uses every day, such as a turf release note, and follow it from the first visit until it is running.', gets: 'You receive', example: 'Situation',
    founder: 'Zeyad Ragab', founderRole: 'Founder, N9ne', founderNote: 'I follow every project myself, from the first visit until it is running.',
    endTitle: 'Let us start with one visit to one site', endBody: 'We will see how the working day really runs, then show you where to start and why.',
    aboutTitle: 'About us', aboutBody: 'N9ne is a studio that builds internal systems, websites and apps for companies. We start from the way you already work, then build the system around it.',
    explore: 'On this site', follow: 'Follow us', soon: 'Soon', newTab: 'opens in a new tab', top: 'Back to top',
    visit: 'Visit website', open: 'Open the system', login: 'Sign-in required', details: 'Project details', closed: 'Not open to the public', back: 'All work', does: 'What it provides', forYou: 'What this means for your company', next: 'Next project', status: 'About these screens',
  },
} as const;

export type ChapterId = 'crm' | 'stock' | 'camera' | 'supply' | 'crew' | 'finance' | 'care' | 'ai';
type ChapterText = { time: string; dept: string; title: string; before: string; after: string };
export const chapters: { id: ChapterId; ar: ChapterText; en: ChapterText }[] = [
  { id: 'crm',
    ar: { time: '٧:٠٠ ص', dept: 'العملاء والعقود', title: 'مشروع جديد، يراه كل قسم من أول دقيقة', before: 'تصل المقايسة على ورق أو في رسالة، وينقلها كل قسم إلى ملف خاص به.', after: 'تُسجَّل البنود مرة واحدة، ومنها يخرج عرض السعر والعقد وخطة التنفيذ.' },
    en: { time: '7:00 am', dept: 'Clients and contracts', title: 'A new project, visible to every department at once', before: 'The bill of quantities arrives on paper or in a message, and each department copies it to its own file.', after: 'Items are entered once. The quote, the contract and the work plan all come from them.' } },
  { id: 'stock',
    ar: { time: '٧:٣٠ ص', dept: 'المشتل والمخازن', title: 'كمية المشروع محجوزة قبل أن تتحرك شاحنة', before: 'معرفة المتاح تحتاج إلى مكالمة أو جولة في المشتل.', after: 'لكل حوض ومخزن رصيد. تُحجز ٥٬٠٠٠ متر للمشروع ولا تُصرف لموقع آخر.' },
    en: { time: '7:30 am', dept: 'Nursery and stores', title: 'The project’s quantity is reserved before a truck moves', before: 'Knowing what is available takes a phone call or a walk through the nursery.', after: 'Every bed and store has a balance. 5,000 m² is held for this project and cannot go to another site.' } },
  { id: 'camera',
    ar: { time: '٩:١٥ ص', dept: 'الكاميرات الذكية', title: 'لا تخرج شاحنة دون أن يُعرف ما عليها', before: 'يعتمد الأمن على دفتر البوابة، ويظهر الفرق عند الجرد.', after: 'تُعدّ الشاحنات دخولًا وخروجًا وتُطابق مع تصاريحها. عند الاشتباه في سرقة يصل تنبيه مع المقطع، والقرار يبقى للإدارة.' },
    en: { time: '9:15 am', dept: 'AI cameras', title: 'No truck leaves without a record of its load', before: 'Security relies on a gate notebook, and gaps appear at stock count.', after: 'Trucks are counted in and out and matched to their permits. If theft is suspected, an alert arrives with the clip, and management decides.' } },
  { id: 'supply',
    ar: { time: '١٠:٣٠ ص', dept: 'التوريد والنقل', title: 'الشحنة على الطريق، والموقع مستعد لها', before: 'المتابعة بمكالمات للسائق، والاستلام توقيع على ورقة.', after: 'كل شاحنة ظاهرة حتى الموقع، ويُسجَّل الاستلام بالكمية والصورة والتوقيع.' },
    en: { time: '10:30 am', dept: 'Supply and transport', title: 'The load is on the road, and the site is ready for it', before: 'Follow-up means calling the driver, and delivery is a signature on paper.', after: 'Every truck is visible up to the site. Delivery is recorded with quantity, photo and signature.' } },
  { id: 'crew',
    ar: { time: '١١:٣٠ ص', dept: 'العمالة والمواقع', title: 'تعرف من يعمل، وأين، وعلى أي مشروع', before: 'كشوف حضور لكل موقع تُجمع في Excel، وتنقّل العمال بين المواقع يضيع بينها.', after: 'يُسجَّل الحضور من هاتف المشرف داخل الموقع، ويُحمَّل كل يوم عمل على مشروعه.' },
    en: { time: '11:30 am', dept: 'Crews and sites', title: 'Know who is working, where, and on which project', before: 'Each site’s attendance sheet is collected in Excel, and moves between sites get lost.', after: 'Attendance is recorded on the supervisor’s phone at the site, and each working day is charged to its project.' } },
  { id: 'finance',
    ar: { time: '١:٠٠ م', dept: 'الحسابات والمستخلصات', title: 'ربح المشروع معروف أثناء التنفيذ، لا بعده', before: 'العُهد ومصروفات المواقع تصل متأخرة، والربح يُحسب في النهاية.', after: 'المستخلصات والعُهد والخامات والأجور تُجمع على كل مشروع يومًا بيوم.' },
    en: { time: '1:00 pm', dept: 'Finance and progress claims', title: 'Project profit is known during the work, not after it', before: 'Petty cash and site expenses arrive late, and profit is worked out at the end.', after: 'Progress claims, petty cash, materials and wages are added to each project day by day.' } },
  { id: 'care',
    ar: { time: '٤:٠٠ م', dept: 'الري والصيانة', title: 'التسليم ليس النهاية، عقد الصيانة يبدأ', before: 'مواعيد الري والتسميد والمكافحة في ذاكرة المشرف أو جدول على الحائط.', after: 'لكل موقع جدول زيارات. ما نُفّذ يُوثَّق بصورة، وما تأخر يظهر قبل أن يلاحظه العميل.' },
    en: { time: '4:00 pm', dept: 'Irrigation and maintenance', title: 'Handover is not the end. The maintenance contract begins.', before: 'Irrigation, feeding and pest control dates live in a supervisor’s memory or on a wall chart.', after: 'Every site has a visit plan. Finished work is documented with a photo, and late work shows before the client notices.' } },
  { id: 'ai',
    ar: { time: '٥:٣٠ م', dept: 'الأتمتة بالذكاء الاصطناعي', title: 'التقرير اليومي جاهز قبل أن يغادر المشرف', before: 'يكتب كل مشرف تقريره بطريقته، ويعيد المكتب إدخاله.', after: 'يقرأ النظام رسالة المشرف ويستخرج الأرقام ويكتب المسودة. لا يُعتمد شيء دون مراجعة.' },
    en: { time: '5:30 pm', dept: 'AI automation', title: 'The daily report is ready before the supervisor leaves', before: 'Each supervisor writes reports their own way, and the office types them in again.', after: 'The system reads the supervisor’s message, finds the numbers and writes a draft. Nothing is approved without review.' } },
];

/** `id` is also the picture: public/systems/<id>.webp, with a small one in <id>-s.webp. `card` is the situation shown on it, with sample data. */
export const systems: { id: string; name: T; what: T; when: T; card: { title: T; rows: { t: T; v: T; tone?: 'ok' | 'bad' }[] } }[] = [
  { id: 'contracts', name: { ar: 'العملاء والعقود', en: 'Clients and contracts' }, what: { ar: 'مقايسات وعروض أسعار وعقود، ومتابعة كل مطوّر وعميل', en: 'Bills of quantities, quotes and contracts, with follow-up for every developer and client' }, when: { ar: 'يطلب المطوّر تعديل كمية بعد التوقيع. تظهر القيمة الجديدة والفرق في العقد وخطة التنفيذ.', en: 'A developer changes a quantity after signing. The new value and the difference show in the contract and the work plan.' }, card: { title: { ar: 'عقد القاهرة الجديدة', en: 'New Cairo contract' }, rows: [{ t: { ar: 'النجيلة قبل التعديل', en: 'Turf before' }, v: { ar: '٥٬٠٠٠ م²', en: '5,000 m²' } }, { t: { ar: 'بعد التعديل', en: 'Turf after' }, v: { ar: '٥٬٤٠٠ م²', en: '5,400 m²' } }, { t: { ar: 'فرق القيمة', en: 'Difference' }, v: { ar: '٣٨٬٠٠٠+ ج.م', en: '+38,000 EGP' }, tone: 'ok' }] } },
  { id: 'nursery', name: { ar: 'المشتل والمخازن', en: 'Nursery and stores' }, what: { ar: 'أرصدة النباتات والخامات والمعدات، والتالف، وحد إعادة الطلب', en: 'Balances for plants, materials and equipment, losses, and reorder levels' }, when: { ar: 'يطلب موقعان نفس النجيلة. يرى أمين المشتل أن الكمية محجوزة، ويقترح النظام المتاح.', en: 'Two sites ask for the same turf. The nursery keeper sees it is reserved, and the system shows what is free.' }, card: { title: { ar: 'مشتل أ، نجيلة', en: 'Nursery A, turf' }, rows: [{ t: { ar: 'محجوز للقاهرة الجديدة', en: 'Held for New Cairo' }, v: { ar: '٥٬٠٠٠ م²', en: '5,000 m²' } }, { t: { ar: 'متاح الآن', en: 'Free now' }, v: { ar: '١٣٬٤٠٠ م²', en: '13,400 m²' }, tone: 'ok' }] } },
  { id: 'transport', name: { ar: 'التوريد والنقل', en: 'Supply and transport' }, what: { ar: 'طلبات الشراء والموردون وحركة الشاحنات واستلام المواقع', en: 'Purchase orders, suppliers, truck movement and site delivery' }, when: { ar: 'تصل كمية أقل من المطلوب. يُسجَّل العجز لحظة الاستلام، ولا تُعتمد فاتورة المورد كاملة.', en: 'Less arrives than ordered. The shortage is recorded at delivery, and the supplier’s invoice is not approved in full.' }, card: { title: { ar: 'استلام شاحنة ٣', en: 'Truck 3 delivery' }, rows: [{ t: { ar: 'المطلوب', en: 'Ordered' }, v: { ar: '١٬٢٥٠ م²', en: '1,250 m²' } }, { t: { ar: 'المستلم', en: 'Received' }, v: { ar: '١٬١٩٠ م²', en: '1,190 m²' } }, { t: { ar: 'العجز', en: 'Shortage' }, v: { ar: '٦٠ م²', en: '60 m²' }, tone: 'bad' }] } },
  { id: 'crews', name: { ar: 'العمالة والمواقع', en: 'Crews and sites' }, what: { ar: 'حضور من الموقع، وتوزيع العمالة ومقاولي الباطن، وكشوف الأجور', en: 'On-site attendance, crew and subcontractor allocation, and payroll sheets' }, when: { ar: 'يُنقل ثمانية عمال إلى موقع آخر ظهرًا. تنتقل أجور باقي اليوم إلى المشروع الجديد.', en: 'Eight workers move to another site at noon. Wages for the rest of the day move to the new project.' }, card: { title: { ar: 'نقل الساعة ١٢:٠٠', en: 'Move at 12:00' }, rows: [{ t: { ar: 'من', en: 'From' }, v: { ar: 'أكتوبر', en: '6th of October' } }, { t: { ar: 'إلى', en: 'To' }, v: { ar: 'القاهرة الجديدة', en: 'New Cairo' } }, { t: { ar: 'العمال', en: 'Workers' }, v: { ar: '٨', en: '8' }, tone: 'ok' }] } },
  { id: 'finance', name: { ar: 'الحسابات', en: 'Finance' }, what: { ar: 'مستخلصات وتحصيل وعُهد ومصروفات مواقع، وربح كل مشروع', en: 'Progress claims, collection, petty cash, site expenses and profit per project' }, when: { ar: 'تتجاوز مصروفات موقع حدّه الشهري. يصل تنبيه إلى الإدارة قبل صرف العهدة التالية.', en: 'A site passes its monthly expense limit. Management is alerted before the next petty cash is paid.' }, card: { title: { ar: 'مصروفات الموقع هذا الشهر', en: 'Site expenses this month' }, rows: [{ t: { ar: 'الحد', en: 'Limit' }, v: { ar: '٨٠٬٠٠٠ ج.م', en: '80,000 EGP' } }, { t: { ar: 'المصروف', en: 'Spent' }, v: { ar: '٨٦٬٠٠٠ ج.م', en: '86,000 EGP' } }, { t: { ar: 'تجاوز الحد', en: 'Over the limit' }, v: { ar: '٦٬٠٠٠ ج.م', en: '6,000 EGP' }, tone: 'bad' }] } },
  { id: 'irrigation', name: { ar: 'الري والصيانة', en: 'Irrigation and maintenance' }, what: { ar: 'جداول الري والتسميد والمكافحة، وتوثيق الزيارات', en: 'Irrigation, feeding and pest control plans, with documented visits' }, when: { ar: 'تتأخر زيارة مكافحة الآفات. يظهر الموقع باللون الأحمر قبل أن يتصل العميل.', en: 'A pest control visit is late. The site shows in red before the client calls.' }, card: { title: { ar: 'صيانة القاهرة الجديدة', en: 'New Cairo maintenance' }, rows: [{ t: { ar: 'دورة الري', en: 'Irrigation' }, v: { ar: 'تعمل الآن', en: 'Running now' }, tone: 'ok' }, { t: { ar: 'مكافحة الآفات', en: 'Pest control' }, v: { ar: 'متأخرة يومًا', en: '1 day late' }, tone: 'bad' }] } },
  { id: 'cameras', name: { ar: 'الكاميرات الذكية', en: 'AI cameras' }, what: { ar: 'عدّ الشاحنات ومطابقة التصاريح وتنبيهات الاشتباه في السرقة', en: 'Truck counting, permit matching and suspected theft alerts' }, when: { ar: 'تقترب شاحنة محمّلة من البوابة دون تصريح. يصل المقطع إلى الأمن، ويقرر الإنسان.', en: 'A loaded truck reaches the gate with no permit. Security receives the clip, and a person decides.' }, card: { title: { ar: 'بوابة المشتل', en: 'Nursery gate' }, rows: [{ t: { ar: 'التصريح', en: 'Permit' }, v: { ar: 'غير موجود', en: 'Not found' }, tone: 'bad' }, { t: { ar: 'المقطع', en: 'Clip' }, v: { ar: 'أُرسل إلى الأمن', en: 'Sent to security' } }, { t: { ar: 'القرار', en: 'Decision' }, v: { ar: 'بانتظار المراجعة', en: 'Waiting for review' } }] } },
  { id: 'store', name: { ar: 'المتجر ومعرض الأعمال', en: 'Online store and portfolio' }, what: { ar: 'بيع النباتات أونلاين، وعرض مشاريعك للمطوّرين بشكل يليق بها', en: 'Sell plants online, and present your projects to developers as they deserve' }, when: { ar: 'يطلب مطوّر سابقة أعمال. ترسل رابط مشاريعك بالصور والمساحات في دقيقة.', en: 'A developer asks for past projects. You send a link with photos and areas in a minute.' }, card: { title: { ar: 'رابط سابقة الأعمال', en: 'Portfolio link' }, rows: [{ t: { ar: 'القاهرة الجديدة', en: 'New Cairo' }, v: { ar: 'صور ومساحات', en: 'Photos and areas' } }, { t: { ar: 'أكتوبر', en: '6th of October' }, v: { ar: 'صور ومساحات', en: 'Photos and areas' } }, { t: { ar: 'الرابط', en: 'Link' }, v: { ar: 'أُرسل', en: 'Sent' }, tone: 'ok' }] } },
  { id: 'mobile', name: { ar: 'تطبيق الموبايل والتكامل', en: 'Mobile app and integration' }, what: { ar: 'تطبيق للمشرفين والإدارة، وربط مع برنامج الحسابات الموجود إن وُجد', en: 'An app for supervisors and management, and a link to your existing accounting software if you have one' }, when: { ar: 'تنقطع الشبكة في موقع بعيد. يكمل المشرف التسجيل، وتُرسل البيانات عند عودتها.', en: 'A remote site loses signal. The supervisor keeps recording, and the data is sent when it returns.' }, card: { title: { ar: 'حضور موقع بعيد', en: 'Remote site attendance' }, rows: [{ t: { ar: 'الشبكة', en: 'Signal' }, v: { ar: 'مقطوعة', en: 'None' }, tone: 'bad' }, { t: { ar: 'محفوظ على الهاتف', en: 'Saved on the phone' }, v: { ar: '٣٢ عاملًا', en: '32 workers' } }, { t: { ar: 'الإرسال', en: 'Sending' }, v: { ar: 'عند عودة الشبكة', en: 'When signal returns' } }] } },
  { id: 'ai', name: { ar: 'الأتمتة بالذكاء الاصطناعي', en: 'AI automation' }, what: { ar: 'قراءة الرسائل والفواتير والمقايسات، وكتابة المسودات والتقارير', en: 'Reading messages, invoices and bills of quantities, then writing drafts and reports' }, when: { ar: 'يرسل المشرف رسالة صوتية أو مكتوبة. يكتب النظام مسودة التقرير، ويراجعها مدير المشروع.', en: 'A supervisor sends a voice or text message. The system drafts the report, and the project manager reviews it.' }, card: { title: { ar: 'مسودة التقرير اليومي', en: 'Daily report draft' }, rows: [{ t: { ar: 'المستلم', en: 'Received' }, v: { ar: '٥٬٠٠٠ م²', en: '5,000 m²' } }, { t: { ar: 'العمالة', en: 'Workers' }, v: { ar: '٣٢', en: '32' } }, { t: { ar: 'المراجعة', en: 'Review' }, v: { ar: 'مدير المشروع', en: 'Project manager' } }] } },
];


type Row = { a: T; b: T; warn?: boolean };
/** The story of one paper, drawn as a branch tree. The lanes are the four departments. */
export type Lane = 'stock' | 'gate' | 'site' | 'money';
export const flow = {
  lanes: { stock: { ar: 'المشتل', en: 'Nursery' }, gate: { ar: 'البوابة', en: 'Gate' }, site: { ar: 'الموقع', en: 'Site' }, money: { ar: 'الحسابات', en: 'Finance' } } as Record<Lane, T>,
  steps: [
    { title: { ar: 'نرى الورقة في مكانها', en: 'We see the paper where it is used' }, body: { ar: 'نجلس مع من يكتبها ومن يوقّعها ومن ينتظرها، ونجمع النماذج والدفاتر وملفات Excel كما هي.', en: 'We sit with the person who writes it, the one who signs it and the one waiting for it, and collect the forms, notebooks and Excel files as they are.' }, gets: { ar: 'قائمة بكل نموذج ومن يستخدمه', en: 'A list of every form and who uses it' }, state: { ar: 'نسخة ورقية', en: 'Paper copy' } },
    { title: { ar: 'نرسم رحلتها', en: 'We map its journey' }, body: { ar: 'أين تُكتب، وكم مرة تُنقل، وأين تتوقف. هنا تظهر أسباب التأخير وفروق الأرقام.', en: 'Where it is written, how many times it is copied and where it stops. This is where delays and number gaps are explained.' }, gets: { ar: 'خريطة الدورة ونقاط التكرار والتأخير', en: 'A process map with repeated work and delays marked' }, state: { ar: 'قيد الدراسة', en: 'Under study' } },
    { title: { ar: 'نصمم الشاشة قبل البرمجة', en: 'We design the screen before coding' }, body: { ar: 'بنفس الكلمات التي يعرفها الموظف. يجرّبها بيده، ونعدّلها معه قبل كتابة الكود.', en: 'It uses the words your staff already know. They try it, and we adjust it with them before any code is written.' }, gets: { ar: 'نموذج قابل للتجربة لاعتماده', en: 'A prototype to try and approve' }, state: { ar: 'تصميم', en: 'Design' } },
    { title: { ar: 'نبني ونربط', en: 'We build and connect' }, body: { ar: 'اعتماد واحد يخصم من المشتل، ويصدر تصريح البوابة، ويُحمَّل على تكلفة المشروع. ولكل موظف صلاحياته.', en: 'One approval updates the nursery, issues the gate permit and charges the project. Each person has their own permissions.' }, gets: { ar: 'نسخة تعمل، بصلاحيات وسجل لكل تعديل', en: 'A working version with permissions and a log of every change' }, state: { ar: 'مرتبط', en: 'Connected' } },
    { title: { ar: 'نشغّله بجانب الورق', en: 'We run it beside the paper' }, body: { ar: 'يعمل الاثنان معًا حتى تتطابق الأرقام. أي فرق نعرف سببه قبل أن تعتمد على النظام.', en: 'Both run together until the numbers match. Every difference is explained before you rely on the system.' }, gets: { ar: 'كشف مطابقة بين الورق والنظام', en: 'A comparison of paper and system' }, state: { ar: 'تجربة', en: 'Trial' } },
    { title: { ar: 'ندرّب الفريق، ثم نكمل', en: 'We train the team, then continue' }, body: { ar: 'يتعلم كل فريق شاشته فقط. ثم ننتقل إلى النموذج التالي على نفس قاعدة البيانات، حتى تكتمل الصورة.', en: 'Each team learns only its own screen. Then we move to the next form on the same database, until the picture is complete.' }, gets: { ar: 'نظام يعمل، وخطة القسم التالي', en: 'A running system and a plan for the next department' }, state: { ar: 'يعمل', en: 'Running' } },
  ] as { title: T; body: T; gets: T; state: T }[],
  /** Sticky notes: the questions asked at each step, with the answer once it is known. */
  notes: [
    [{ q: { ar: 'من يكتب هذا الإذن، ومن ينتظره؟', en: 'Who writes this note, and who waits for it?' } }, { q: { ar: 'لماذا نحتاج أربع نسخ؟', en: 'Why do we need four copies?' } }],
    [{ q: { ar: 'أي رقم هو الصحيح؟', en: 'Which number is the right one?' } }, { q: { ar: 'أين يتوقف الإذن يومين؟', en: 'Where does the note stop for two days?' }, a: { ar: 'على مكتب الموقع، في انتظار التوقيع', en: 'On the site desk, waiting for a signature' } }],
    [{ q: { ar: 'ماذا لو طلب المشروع أكثر من المتاح؟', en: 'What if a project asks for more than is free?' }, a: { ar: 'لا يقبل النظام الكمية، ويقترح المتاح', en: 'The system refuses it and suggests what is free' } }],
    [{ q: { ar: 'متى تصدر الفاتورة؟', en: 'When is the invoice issued?' }, a: { ar: 'بعد توقيع الاستلام، لا عند الصرف', en: 'After delivery is signed, not at release' } }, { q: { ar: 'من يعتمدها؟', en: 'Who approves it?' }, a: { ar: 'مدير الحسابات فقط', en: 'Only the finance manager' } }],
    [{ q: { ar: 'من أين جاء فرق ٥٠ م²؟', en: 'Where did the 50 m² gap come from?' }, a: { ar: 'لفّة تالفة لم تُكتب في الورق', en: 'A damaged roll that nobody wrote on paper' } }],
    [{ q: { ar: 'ما الورقة التالية؟', en: 'Which paper is next?' }, a: { ar: 'كشف حضور العمالة', en: 'The crew attendance sheet' } }],
  ] as { q: T; a?: T }[][],
  paper: { title: { ar: 'إذن صرف رقم ١٠٤٧', en: 'Release note no. 1047' }, rows: [
    { a: { ar: 'المشروع', en: 'Project' }, b: { ar: 'القاهرة الجديدة', en: 'New Cairo' } },
    { a: { ar: 'الصنف', en: 'Item' }, b: { ar: 'نجيلة', en: 'Turf' } },
    { a: { ar: 'الكمية', en: 'Quantity' }, b: { ar: '٥٬٠٠٠ م²', en: '5,000 m²' } },
    { a: { ar: 'المستلم', en: 'Receiver' }, b: { ar: 'مشرف الموقع', en: 'Site supervisor' } },
  ] as Row[], sign: { ar: 'توقيع أمين المشتل', en: 'Nursery keeper’s signature' }, stamp: { ar: 'نسخة ٣ من ٤', en: 'Copy 3 of 4' } },
  copies: { title: { ar: 'نفس الكمية في أربعة أماكن', en: 'The same quantity in four places' }, rows: [
    { lane: 'stock', a: { ar: 'دفتر المشتل', en: 'Nursery notebook' }, b: { ar: '٥٬٠٠٠', en: '5,000' } },
    { lane: 'gate', a: { ar: 'دفتر البوابة', en: 'Gate notebook' }, b: { ar: '٤ شاحنات', en: '4 trucks' }, warn: { ar: 'بلا كمية', en: 'No quantity' } },
    { lane: 'site', a: { ar: 'ملف Excel في الموقع', en: 'Site Excel file' }, b: { ar: '٤٬٩٥٠', en: '4,950' }, warn: { ar: 'ناقص ٥٠', en: '50 short' } },
    { lane: 'money', a: { ar: 'ملف الحسابات', en: 'Finance file' }, b: { ar: 'فارغ', en: 'Empty' }, warn: { ar: 'وصل بعد يومين', en: 'Arrived 2 days late' } },
  ] as { lane: Lane; a: T; b: T; warn?: T }[] },
  screen: { title: { ar: 'صرف جديد', en: 'New release' }, project: { ar: 'المشروع', en: 'Project' }, projectV: { ar: 'القاهرة الجديدة', en: 'New Cairo' }, item: { ar: 'الصنف', en: 'Item' }, itemV: { ar: 'نجيلة، مشتل أ', en: 'Turf, nursery A' }, qty: { ar: 'الكمية', en: 'Quantity' }, qtyV: { ar: '٥٬٠٠٠ م²', en: '5,000 m²' }, free: { ar: 'المتاح ١٨٬٤٠٠ م²، ويتبقى ١٣٬٤٠٠', en: '18,400 m² free, 13,400 left after this' }, ok: { ar: 'اعتماد الصرف', en: 'Approve release' } },
  effects: [
    { lane: 'stock', a: { ar: 'خُصم ٥٬٠٠٠ م²', en: '5,000 m² deducted' }, t: { ar: '٧:٣٠ ص', en: '7:30 am' } },
    { lane: 'gate', a: { ar: 'صدر تصريح ١٠٤٧', en: 'Permit 1047 issued' }, t: { ar: '٩:١٥ ص', en: '9:15 am' } },
    { lane: 'site', a: { ar: 'وُقّع الاستلام', en: 'Delivery signed' }, t: { ar: '١١:٠٢ ص', en: '11:02 am' } },
    { lane: 'money', a: { ar: 'جُهّزت الفاتورة', en: 'Invoice prepared' }, t: { ar: '١١:٠٣ ص', en: '11:03 am' } },
  ] as { lane: Lane; a: T; t: T }[],
  invoice: { title: { ar: 'فاتورة', en: 'Invoice' }, no: { ar: 'رقم ١٠٤٧', en: 'No. 1047' }, to: { ar: 'إلى: مشروع القاهرة الجديدة', en: 'To: New Cairo project' }, head: [{ ar: 'البند', en: 'Item' }, { ar: 'الكمية', en: 'Quantity' }, { ar: 'السعر', en: 'Price' }, { ar: 'القيمة', en: 'Amount' }] as T[], line: [{ ar: 'توريد نجيلة', en: 'Turf supply' }, { ar: '٥٬٠٠٠ م²', en: '5,000 m²' }, { ar: '٩٥', en: '95' }, { ar: '٤٧٥٬٠٠٠', en: '475,000' }] as T[], total: { ar: 'الإجمالي قبل الضريبة، ج.م', en: 'Total before tax, EGP' }, sum: { ar: '٤٧٥٬٠٠٠', en: '475,000' }, state: { ar: 'في انتظار الاعتماد', en: 'Waiting for approval' }, from: { ar: 'كُتبت من إذن الصرف وتوقيع الاستلام', en: 'Written from the release note and the signed delivery' } },
  trial: { title: { ar: 'الورق مقابل النظام', en: 'Paper against system' }, paper: { ar: 'الورق', en: 'Paper' }, system: { ar: 'النظام', en: 'System' }, same: { ar: 'مطابق', en: 'Match' }, rows: [
    { n: { ar: '١٠٤٥', en: '1045' }, p: { ar: '٢٬٤٠٠', en: '2,400' }, s: { ar: '٢٬٤٠٠', en: '2,400' } },
    { n: { ar: '١٠٤٦', en: '1046' }, p: { ar: '١٬٦٠٠', en: '1,600' }, s: { ar: '١٬٥٥٠', en: '1,550' }, gap: { ar: 'فرق ٥٠', en: '50 gap' } },
    { n: { ar: '١٠٤٧', en: '1047' }, p: { ar: '٥٬٠٠٠', en: '5,000' }, s: { ar: '٥٬٠٠٠', en: '5,000' } },
  ] as { n: T; p: T; s: T; gap?: T }[] },
  board: { title: { ar: 'لوحة الإدارة', en: 'Management dashboard' }, live: { ar: 'مباشر', en: 'Live' }, tiles: [
    { a: { ar: 'متاح في المشتل، م²', en: 'Free in nursery, m²' }, b: { ar: '١٣٬٤٠٠', en: '13,400' } }, { a: { ar: 'إذن صرف هذا الأسبوع', en: 'Releases this week' }, b: { ar: '٦', en: '6' } }, { a: { ar: 'فاتورة تنتظر الاعتماد', en: 'Invoice to approve' }, b: { ar: '١', en: '1' } },
  ] as Row[], chart: { ar: 'المنصرف كل يوم، م²', en: 'Released each day, m²' }, days: [
    { d: { ar: 'سبت', en: 'Sat' }, v: 1200 }, { d: { ar: 'أحد', en: 'Sun' }, v: 800 }, { d: { ar: 'اثنين', en: 'Mon' }, v: 2400 }, { d: { ar: 'ثلاثاء', en: 'Tue' }, v: 1550 }, { d: { ar: 'أربعاء', en: 'Wed' }, v: 900 }, { d: { ar: 'خميس', en: 'Thu' }, v: 5000 },
  ] as { d: T; v: number }[], log: { ar: 'آخر ما حدث', en: 'Latest activity' } },
};
