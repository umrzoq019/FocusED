'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Preserve links to old discussions and invitations, including their fragment.
export default function PreviousCommunityRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace(`/community/archive${window.location.search}${window.location.hash}`); }, [router]);
  return <p role="status">Opening your earlier discussions…</p>;
}
