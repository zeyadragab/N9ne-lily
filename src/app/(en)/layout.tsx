import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: 'N9ne | Systems for landscape companies',
  description: 'One system connecting projects, nursery, gate, crews, finance and maintenance.',
};
export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
