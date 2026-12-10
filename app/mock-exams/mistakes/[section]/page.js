import { notFound } from 'next/navigation';
import { SECTION_PARAM, mistakesHref, mistakesKindOf } from '../../../lib/mistake-log.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import MistakeReview from '../../MistakeReview';

export function generateStaticParams() { return Object.values(SECTION_PARAM).map(section => ({ section })); }

// A personal page: what it shows lives in the visitor's browser, so there is nothing for a search engine to index.
export async function generateMetadata({ params }) {
  const kind = mistakesKindOf((await params).section);
  if (!kind) return {};
  return { ...publicPageMetadata({ title: 'SAT mistakes review', description: 'Retake the SAT questions you missed, saved on this device.', path: mistakesHref(kind) }), robots: { index: false, follow: false } };
}

export default async function MistakesPage({ params }) {
  const kind = mistakesKindOf((await params).section);
  if (!kind) notFound();
  return <MistakeReview kind={kind} />;
}
