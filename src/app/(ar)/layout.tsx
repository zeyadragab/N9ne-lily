import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: 'N9ne | أنظمة لشركات اللاندسكيب',
  description: 'نظام واحد يربط المشاريع والمشتل والبوابة والعمالة والحسابات والصيانة.',
};
export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="ar">{children}</Shell>;
}
