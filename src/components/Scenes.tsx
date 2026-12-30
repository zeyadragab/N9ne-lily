import type { ReactNode } from 'react';
import { fmt, plain, type ChapterId, type Lang } from '@/content/site';

const t = (lang: Lang, ar: string, en: string) => (lang === 'ar' ? ar : en);
const Num = ({ lang, to, from = 0 }: { lang: Lang; to: number; from?: number }) => <span data-count={to} data-from={from}>{fmt(lang, to)}</span>;
const Head = ({ title, side, state }: { title: string; side?: string; state?: string }) => <header><b>{title}</b>{state ? <span className="state a-late">{state}</span> : <span>{side}</span>}</header>;
const Rows = ({ rows }: { rows: [string, string, ('ok' | 'bad')?][] }) => <ul className="rows">{rows.map(([a, b, s]) => <li key={a} className="a-row"><span>{a}</span><b className={s}>{b}</b></li>)}</ul>;
const Pair = ({ a, b }: { a: [ReactNode, string]; b: [ReactNode, string] }) => <div className="pair">{[a, b].map(([n, l]) => <p key={l}><b>{n}</b><span>{l}</span></p>)}</div>;
const Notice = ({ title, body, bad }: { title: string; body: string; bad?: boolean }) => <p className={`notice a-late ${bad ? 'bad' : ''}`}><b>{title}</b><span>{body}</span></p>;

type P = { lang: Lang };
const Crm = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'مقايسة القاهرة الجديدة', 'New Cairo bill of quantities')} state={t(lang, 'اعتُمدت', 'Approved')} />
    <Rows rows={[[t(lang, 'نجيلة، ٥٬٠٠٠ م²', 'Turf, 5,000 m²'), fmt(lang, 475000)], [t(lang, 'أشجار وشجيرات', 'Trees and shrubs'), fmt(lang, 310000)], [t(lang, 'شبكة الري', 'Irrigation network'), fmt(lang, 690000)], [t(lang, 'أعمال الزراعة', 'Planting works'), fmt(lang, 225000)]]} />
    <p className="sum"><span>{t(lang, 'قيمة العقد، ج.م', 'Contract value, EGP')}</span><b><Num lang={lang} to={1700000} /></b></p>
  </>
);
const Stock = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'مشتل أ، نجيلة', 'Nursery A, turf')} side={t(lang, 'م²', 'm²')} />
    <Pair a={[<Num key="a" lang={lang} from={18400} to={13400} />, t(lang, 'متاح لباقي المشاريع', 'free for other projects')]} b={[<Num key="b" lang={lang} to={5000} />, t(lang, 'محجوز للقاهرة الجديدة', 'held for New Cairo')]} />
    <div className="meter" aria-hidden="true"><i style={{ flexGrow: 134 }} /><i className="held a-grow" style={{ flexGrow: 50 }} /></div>
    <Notice title={t(lang, 'الجهنمية تحت حد إعادة الطلب', 'Bougainvillea is below its reorder level')} body={t(lang, 'باقي ٨٠ شتلة. طلب الشراء جاهز للاعتماد.', '80 plants left. The purchase order is ready to approve.')} />
  </>
);
const Camera = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'بوابة المشتل', 'Nursery gate')} side={t(lang, 'مباشر', 'Live')} />
    <Pair a={[<Num key="a" lang={lang} from={8} to={12} />, t(lang, 'دخول اليوم', 'in today')]} b={[<Num key="b" lang={lang} from={5} to={9} />, t(lang, 'خروج اليوم', 'out today')]} />
    <Rows rows={[[t(lang, 'شاحنة ٤، تصريح ١٠٤٧', 'Truck 4, permit 1047'), t(lang, 'مطابقة', 'Matches'), 'ok']]} />
    <Notice bad title={t(lang, 'شاحنة محمّلة دون تصريح', 'Loaded truck with no permit')} body={t(lang, 'أُبلغ الأمن وحُفظ المقطع للمراجعة.', 'Security was told and the clip is saved for review.')} />
  </>
);
const Supply = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'تسليم القاهرة الجديدة', 'New Cairo delivery')} state={t(lang, 'اكتمل', 'Complete')} />
    <Rows rows={([['١', '١٠:٤٠', '10:40'], ['٢', '١٠:٤٦', '10:46'], ['٣', '١٠:٥٥', '10:55'], ['٤', '١١:٠٢', '11:02']] as const).map(([n, ar, en], i) => [t(lang, `شاحنة ${n}، ١٬٢٥٠ م²`, `Truck ${i + 1}, 1,250 m²`), t(lang, `استُلمت ${ar}`, `Received ${en}`), 'ok'])} />
    <p className="sum"><span>{t(lang, 'إجمالي المستلم، م²', 'Total received, m²')}</span><b><Num lang={lang} to={5000} /></b></p>
  </>
);
const Crew = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'حضور اليوم', 'Attendance today')} side={t(lang, 'من هاتف المشرف', 'By phone')} />
    <Pair a={[<Num key="a" lang={lang} to={32} />, t(lang, 'حاضر في القاهرة الجديدة', 'present in New Cairo')]} b={[<Num key="b" lang={lang} to={186} />, t(lang, 'حاضر في كل المواقع', 'present on all sites')]} />
    <Rows rows={[[t(lang, 'فريق الزراعة', 'Planting crew'), plain(lang, 18)], [t(lang, 'فريق الري', 'Irrigation crew'), plain(lang, 9)], [t(lang, 'مقاول باطن', 'Subcontractor'), plain(lang, 5)]]} />
    <Notice title={t(lang, '٨ عمال نُقلوا من أكتوبر', '8 workers moved from 6th of October')} body={t(lang, 'حُمّلت أجورهم على المشروع الصحيح.', 'Their wages are charged to the right project.')} />
  </>
);
const Finance = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'حساب القاهرة الجديدة', 'New Cairo account')} side={t(lang, 'ج.م', 'EGP')} />
    <Pair a={[<Num key="a" lang={lang} to={1000000} />, t(lang, 'تم تحصيله', 'collected')]} b={[<Num key="b" lang={lang} to={700000} />, t(lang, 'مستحق خلال ١٢ يومًا', 'due in 12 days')]} />
    <div className="meter" aria-hidden="true"><i className="a-grow" style={{ flexGrow: 10 }} /><i className="rest" style={{ flexGrow: 7 }} /></div>
    <Rows rows={[[t(lang, 'خامات ونباتات', 'Materials and plants'), fmt(lang, 890000)], [t(lang, 'أجور ومقاولو باطن', 'Wages and subcontractors'), fmt(lang, 316000)], [t(lang, 'عُهد ومصروفات الموقع', 'Petty cash and site expenses'), fmt(lang, 86000)]]} />
    <p className="sum"><span>{t(lang, 'الربح المتوقع، ٢٤٪', 'Expected profit, 24%')}</span><b><Num lang={lang} to={408000} /></b></p>
  </>
);
const Care = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'خطة صيانة الأسبوع', 'This week’s maintenance')} side={t(lang, 'القاهرة الجديدة', 'New Cairo')} />
    <Rows rows={[[t(lang, 'دورة الري، المنطقة ١ و٢', 'Irrigation, zones 1 and 2'), t(lang, 'تعمل الآن', 'Running now'), 'ok'], [t(lang, 'تسميد النجيلة', 'Turf feeding'), t(lang, 'تم، مع صورة', 'Done, with photo'), 'ok'], [t(lang, 'تقليم الشجيرات', 'Shrub pruning'), t(lang, 'الخميس', 'Thursday')], [t(lang, 'مكافحة الآفات', 'Pest control'), t(lang, 'متأخرة يومًا', '1 day late'), 'bad']]} />
    <Notice title={t(lang, 'العقد يُجدَّد بعد ٣٠ يومًا', 'The contract renews in 30 days')} body={t(lang, 'تقرير الزيارات جاهز لإرساله إلى العميل.', 'The visit report is ready to send to the client.')} />
  </>
);
const Ai = ({ lang }: P) => (
  <>
    <Head title={t(lang, 'رسالة من مشرف الموقع', 'Site supervisor’s message')} side={t(lang, '٥:٢٨ م', '5:28 pm')} />
    <p className="msg">{lang === 'ar' ? <>استلمنا <mark>٥٠٠٠ متر</mark> نجيلة، والعمالة <mark>٣٢</mark>، ومحتاجين <mark>٢٠٠ شجيرة</mark> بكرة.</> : <>We received <mark>5000 metres</mark> of turf, <mark>32</mark> workers today, and we need <mark>200 shrubs</mark> tomorrow.</>}</p>
    <Rows rows={[[t(lang, 'المستلم', 'Received'), t(lang, '٥٬٠٠٠ م²', '5,000 m²')], [t(lang, 'العمالة', 'Workers'), plain(lang, 32)], [t(lang, 'مطلوب غدًا', 'Needed tomorrow'), t(lang, '٢٠٠ شجيرة', '200 shrubs')]]} />
    <Notice title={t(lang, 'مسودة التقرير اليومي جاهزة', 'The daily report draft is ready')} body={t(lang, 'تنتظر اعتماد مدير المشروع.', 'Waiting for the project manager’s approval.')} />
  </>
);
export const scenes: Record<ChapterId, (p: P) => ReactNode> = { crm: Crm, stock: Stock, camera: Camera, supply: Supply, crew: Crew, finance: Finance, care: Care, ai: Ai };
