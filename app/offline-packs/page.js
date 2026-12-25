import OfflinePacksClient from './OfflinePacksClient';

export const metadata = {
  title: 'Offline Subject Packs | FocusED',
  description: 'Download SHA-256 verified Original FocusED Content packs for offline study.',
};

export default function OfflinePacksPage() {
  return <OfflinePacksClient />;
}
