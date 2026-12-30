import { Shell } from '@/components/Shell';

export const metadata = { title: 'الصفحة غير موجودة | N9ne' };
export default function NotFound() {
  return (
    <Shell lang="ar">
      <main className="wrap lost">
        <h1>هذه الصفحة غير موجودة</h1>
        <p>ربما تغيّر الرابط. ابدأ من الصفحة الرئيسية.</p>
        <p><a className="btn" href="/">الصفحة الرئيسية</a> <a className="link" href="/en/" lang="en">Go to the English site</a></p>
      </main>
    </Shell>
  );
}
