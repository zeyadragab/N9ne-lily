import type { T } from './site';

type Shot = { src: string; w: number; h: number; alt: T; phone?: boolean };
/** The branch a project sits on in the work tree. */
export type Branch = 'web' | 'sys' | 'ai';
/** `url`: the public website, if there is one. Without it the tree says the project is not open to the public.
    `login`: the link opens a sign-in page, so the button says so. */
export type Project = { slug: string; branch: Branch; url?: string; login?: boolean; name: T; kind: T; summary: T; does: { ar: string[]; en: string[] }; forYou: T; note: T; shots: Shot[] };
const s = (file: string, ar: string, en: string, w = 1440, h = 900, phone = false): Shot => ({ src: `/work/${file}.webp`, w, h, alt: { ar, en }, phone });

export const branches: Record<Branch, T> = { web: { ar: 'مواقع', en: 'Websites' }, sys: { ar: 'أنظمة وتطبيقات', en: 'Systems and apps' }, ai: { ar: 'ذكاء اصطناعي', en: 'AI' } };

/* Keep projects of one branch together: the tree is drawn from this order. */
export const projects: Project[] = [
  {
    slug: 'playa', branch: 'web', url: 'https://playa-ras-el-hekma.vercel.app', name: { ar: 'بلايا رأس الحكمة', en: 'Playa Ras El Hekma' }, kind: { ar: 'موقع مبيعات عقاري', en: 'Real estate sales website' },
    summary: { ar: 'موقع لمشروع ساحلي من جي ديفلوبمنتس، يأخذ الزائر في جولة داخل المخطط العام من البحر إلى الطريق.', en: 'A website for a coastal project by G Developments. It takes visitors through the masterplan, from the sea to the road.' },
    does: { ar: ['مخطط عام يتحرك مع التمرير', 'صفحة لكل نوع من الوحدات', 'قائمة مفضلة ومقارنة', 'عربي وإنجليزي'], en: ['A masterplan that moves as you scroll', 'A page for every home type', 'Shortlist and comparison', 'Arabic and English'] },
    forYou: { ar: 'نعرف كيف يعرض المطوّرون مشاريعهم. يمكن أن نعرض أعمال اللاندسكيب الخاصة بك بنفس المستوى.', en: 'We know how developers present their projects. Your landscaping work can be shown at the same level.' },
    note: { ar: 'نسخة مراجعة من الموقع قبل الإطلاق.', en: 'A review version of the site, before launch.' },
    shots: [s('playa-home', 'الشاشة الافتتاحية لموقع بلايا', 'Playa website opening screen'), s('playa-plan', 'جولة المخطط العام في موقع بلايا', 'Masterplan tour on the Playa website')],
  },
  {
    slug: 'seashell', branch: 'web', url: 'https://seashell-ras-el-hikma.vercel.app', name: { ar: 'سي شيل رأس الحكمة', en: 'Seashell Ras El Hekma' }, kind: { ar: 'موقع مبيعات عقاري', en: 'Real estate sales website' },
    summary: { ar: 'موقع لمشروع سي شيل على الساحل الشمالي، بمخطط تفاعلي وكتيبات تُجهّز داخل المتصفح.', en: 'A website for the Seashell project on the North Coast, with an interactive masterplan and brochures assembled in the browser.' },
    does: { ar: ['مراحل المشروع على المخطط', 'مساحات الغرف لكل وحدة', 'كتيبات قابلة للتحميل', 'عربي وإنجليزي'], en: ['Project areas on the masterplan', 'Room sizes for every home', 'Downloadable brochures', 'Arabic and English'] },
    forYou: { ar: 'أسلوب مناسب لمعرض أعمالك: كل مشروع على خريطته، وملف جاهز للإرسال إلى المطوّر.', en: 'A good fit for your portfolio: every project on its map, with a file ready to send to a developer.' },
    note: { ar: 'نسخة قبل الإطلاق، وتقسيم المراحل فيها تجريبي.', en: 'A pre-launch version. The phasing shown is a sample.' },
    shots: [s('seashell-home', 'الشاشة الافتتاحية لموقع سي شيل', 'Seashell website opening screen'), s('seashell-plan', 'المخطط التفاعلي لموقع سي شيل', 'Interactive masterplan on the Seashell website')],
  },
  {
    slug: 'newgiza-website', branch: 'web', url: 'https://ng-self.vercel.app', name: { ar: 'موقع نيو جيزة', en: 'NewGiza website' }, kind: { ar: 'موقع مجتمع سكني', en: 'Residential community website' },
    summary: { ar: 'موقع يعرض نيو جيزة كمدينة متكاملة: المخطط العام، والجامعة، والمدينة الطبية، والأندية، وتطبيق السكان.', en: 'A website that presents NewGiza as a complete city: the masterplan, the university, the health park, the clubs and the residents’ app.' },
    does: { ar: ['مخطط عام يقترب من كل منطقة مع التمرير', 'صفحات للجامعة والمدينة الطبية والأندية', 'خريطة بأوقات الوصول', 'تسجيل الاهتمام وحجز زيارة'], en: ['A masterplan that zooms into each area as you scroll', 'Pages for the university, health park and clubs', 'A map with drive times', 'Interest registration and visit booking'] },
    forYou: { ar: 'يمكن أن يعرض موقعك مشروعًا كبيرًا بالطريقة نفسها: المخطط كاملًا أولًا، ثم كل منطقة نفّذتها وأرقامها.', en: 'Your website can present a large project the same way: the full plan first, then each area you delivered, with its figures.' },
    note: { ar: 'شاشات من النسخة المنشورة على الإنترنت.', en: 'Screens from the online version of the site.' },
    shots: [s('newgiza-site-home', 'الشاشة الافتتاحية لموقع نيو جيزة', 'NewGiza website opening screen'), s('newgiza-site-plan', 'المخطط العام بالأرقام في موقع نيو جيزة', 'Masterplan in numbers on the NewGiza website')],
  },
  {
    slug: 'g-developments-website', branch: 'web', url: 'https://gdev-react.vercel.app', name: { ar: 'موقع جي ديفلوبمنتس', en: 'G Developments website' }, kind: { ar: 'موقع شركة تطوير عقاري', en: 'Real estate developer website' },
    summary: { ar: 'موقع الشركة الذي يجمع مجتمعاتها السبعة في مكان واحد، مع بحث وخريطة وصفحة لكل مشروع.', en: 'The company’s website. It brings its seven communities together in one place, with search, a map and a page for each project.' },
    does: { ar: ['بحث حسب الموقع والمشروع', 'خريطة تفاعلية للمشاريع في مصر', 'صفحة لكل مجتمع', 'أخبار الشركة وتسجيل الاهتمام'], en: ['Search by location and project', 'An interactive map of projects across Egypt', 'A page for every community', 'Company news and interest registration'] },
    forYou: { ar: 'إذا كانت مواقعك كثيرة، تجمعها خريطة واحدة، ويصل المطوّر إلى المشروع القريب منه بسرعة.', en: 'If you work on many sites, one map brings them together, and a developer quickly finds the project nearest to them.' },
    note: { ar: 'شاشات من النسخة المنشورة على الإنترنت.', en: 'Screens from the online version of the site.' },
    shots: [s('gdev-site-home', 'الشاشة الافتتاحية لموقع جي ديفلوبمنتس', 'G Developments website opening screen'), s('gdev-site-map', 'خريطة المشاريع في موقع جي ديفلوبمنتس', 'Project map on the G Developments website')],
  },
  {
    slug: 'newgiza', branch: 'sys', name: { ar: 'نيو جيزة', en: 'NewGiza' }, kind: { ar: 'نظام تقارير الأمن والبوابات', en: 'Security and gate reporting system' },
    summary: { ar: 'تطبيق لمشرفي الأمن ولوحة للإدارة، يحوّلان تقارير الأمن وتصاريح الدخول والخروج من نماذج ورقية إلى تقارير رقمية موقّعة.', en: 'An app for security supervisors and a dashboard for managers. Together they turn paper security reports and exit permits into signed digital ones.' },
    does: { ar: ['تصاريح خروج المعدات والخامات مع رقم السيارة', 'تقارير الأحداث وتسليم الورديات', 'مراجعة وتوقيع، ثم إرسال بالبريد', 'بحث وتصفية وتصدير للإدارة'], en: ['Exit permits for equipment and materials, with the vehicle number', 'Incident reports and shift handovers', 'Review and signature, then sent by email', 'Search, filters and export for managers'] },
    forYou: { ar: 'بوابة المشتل والمخازن تعمل بنفس المنطق: لا تخرج خامات إلا بتصريح مسجّل، وهو السجل الذي تطابق به الكاميرا الذكية.', en: 'It is the same idea as your nursery gate: nothing leaves without a recorded permit. An AI camera needs exactly that record to compare against.' },
    note: { ar: 'نماذج من النظام بأسماء تجريبية، وأخفينا أرقام الهوية والهاتف.', en: 'Sample reports from the system with sample names. ID and phone numbers are hidden.' },
    shots: [s('newgiza-permit', 'تصريح خروج معدات وخامات من نظام نيو جيزة', 'Exit permit for equipment and materials from the NewGiza system', 1110, 840), s('newgiza-incident', 'تقرير حدث أمني من نظام نيو جيزة', 'Security incident report from the NewGiza system', 1110, 840)],
  },
  {
    slug: 'g-developments', branch: 'sys', name: { ar: 'جي ديفلوبمنتس', en: 'G Developments' }, kind: { ar: 'منصة موارد بشرية وتطبيق موظفين', en: 'HR platform and employee app' },
    summary: { ar: 'منصة عربية للموارد البشرية: الحضور والإجازات والخصومات للإدارة، وتطبيق للموظف على هاتفه.', en: 'An Arabic-first HR platform: attendance, leave and deductions for managers, and an app on each employee’s phone.' },
    does: { ar: ['تسجيل الحضور والانصراف من الهاتف', 'طلبات الإجازة والموافقات', 'الخصومات مع حق الاعتراض', 'سجل تدقيق لكل إجراء'], en: ['Check-in and check-out from the phone', 'Leave requests and approvals', 'Deductions, with the right to object', 'An audit log of every action'] },
    forYou: { ar: 'عمالة موزعة على مواقع كثيرة: يُسجَّل الحضور من الموقع نفسه، وتصل الأجور والخصومات محسوبة.', en: 'Crews are spread over many sites. Attendance is recorded at the site, and wages and deductions arrive already calculated.' },
    note: { ar: 'شاشات من النموذج التفاعلي للمنصة ببيانات وهمية.', en: 'Screens from the platform’s clickable prototype, with made-up data.' },
    shots: [s('hr-console', 'لوحة الموارد البشرية', 'HR console overview'), s('hr-app', 'تطبيق الموظف وزر تسجيل الحضور', 'Employee app with the check-in button', 412, 840, true)],
  },
  {
    slug: 'phonestore', branch: 'sys', url: 'https://phonestore-seven-lilac.vercel.app', login: true, name: { ar: 'PhoneStore', en: 'PhoneStore' }, kind: { ar: 'نظام إدارة متجر ومتجر إلكتروني', en: 'Store management system and online store' },
    summary: { ar: 'متجر إلكتروني للعملاء، ونظام خلفه يدير المبيعات والمخزون والموردين والخزينة والتقارير.', en: 'An online store for customers, and behind it a system for sales, stock, suppliers, cash and reports.' },
    does: { ar: ['متجر بأقسام وعروض وتتبع للطلب', 'مخزون وتوريد وجرد', 'ديون العملاء ومستحقات الموردين', 'طباعة الفواتير وملصقات المنتجات'], en: ['A store with categories, offers and order tracking', 'Stock, supply and counting', 'Customer debts and supplier dues', 'Receipt and label printing'] },
    forYou: { ar: 'دورة الشراء والتخزين والصرف والتحصيل هي نفسها في مخازن المشتل والمواقع.', en: 'Buying, storing, issuing and collecting follow the same cycle in nursery and site stores.' },
    note: { ar: 'شاشات من نسخة التطوير للمتجر.', en: 'Screens from the development version of the store.' },
    shots: [s('store-home', 'الصفحة الرئيسية للمتجر', 'Online store home page'), s('store-offers', 'العروض والمنتجات في المتجر', 'Offers and products in the store')],
  },
  {
    slug: 'gym-system', branch: 'sys', name: { ar: 'GymOS', en: 'GymOS' }, kind: { ar: 'نظام إدارة وتطبيق أعضاء', en: 'Management system and member app' },
    summary: { ar: 'نظام كامل للأندية: لوحة لصاحب النادي، وتطبيق استقبال يعمل دون إنترنت، وتطبيق للأعضاء.', en: 'A full system for gyms: a dashboard for the owner, a front desk app that works without internet, and a member app.' },
    does: { ar: ['تقارير التحصيل وأعمار المديونيات', 'استقبال يعمل دون إنترنت ثم يزامن', 'متابعة العملاء المحتملين', 'تطبيق للأعضاء بهوية كل نادٍ'], en: ['Collection and overdue reports', 'A front desk that works offline, then syncs', 'Lead follow-up', 'A member app in each gym’s own brand'] },
    forYou: { ar: 'في المواقع البعيدة يستمر التسجيل دون إنترنت، ثم يُرسل تلقائيًا عند عودة الشبكة.', en: 'On remote sites, work is still recorded without internet and is sent when the signal returns.' },
    note: { ar: 'شاشات من النسخة التجريبية ببيانات تجريبية.', en: 'Screens from demo mode with sample data.' },
    shots: [s('gym-admin', 'لوحة تحكم صاحب النادي', 'Gym owner dashboard'), s('gym-reports', 'تقارير التحصيل', 'Collection reports'), s('gym-app', 'تطبيق الأعضاء', 'Member app', 780, 1688, true)],
  },
  {
    slug: 'ai-candidate', branch: 'ai', name: { ar: 'AI Candidate', en: 'AI Candidate' }, kind: { ar: 'توظيف بالذكاء الاصطناعي', en: 'AI recruitment' },
    summary: { ar: 'يقرأ الذكاء الاصطناعي وصف الوظيفة، ويستخرج المتطلبات، ثم يقيّم مدى مناسبة كل مرشح بدرجة واضحة الأسباب.', en: 'AI reads a job description, pulls out the requirements, then scores how well each candidate fits and shows why.' },
    does: { ar: ['قراءة ملفات PDF وWord', 'استخراج المتطلبات تلقائيًا', 'درجة مطابقة مشروحة', 'تصدير إلى Excel'], en: ['Reads PDF and Word files', 'Extracts requirements automatically', 'An explained match score', 'Export to Excel'] },
    forYou: { ar: 'القدرة نفسها على قراءة المستندات تصلح للمقايسات وفواتير الموردين وتقارير المواقع.', en: 'The same document reading suits bills of quantities, supplier invoices and site reports.' },
    note: { ar: 'شاشة إدخال الوظيفة، ولا تظهر بها بيانات أي مرشح.', en: 'The job entry screen. No candidate data is shown.' },
    shots: [s('ai-job', 'رفع وصف الوظيفة ليقرأه الذكاء الاصطناعي', 'Uploading a job description for the AI to read', 880, 390)],
  },
];
