import type { Metadata } from 'next';
import { ProjectPage } from '@/components/ProjectPage';
import { projects } from '@/content/projects';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug)!;
  return { title: `${p.name.ar} | N9ne`, description: p.summary.ar };
}
export default async function Page({ params }: Props) {
  return <ProjectPage lang="ar" slug={(await params).slug} />;
}
