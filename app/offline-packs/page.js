import OfflinePacksClient from './OfflinePacksClient';
import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
  title: 'Offline Subject Packs',
  description: 'Download SHA-256 verified Original FocusED Content packs to your browser for zero-Wi-Fi study.',
  path: '/offline-packs',
});

export default function OfflinePacksPage() {
  return <OfflinePacksClient />;
}
