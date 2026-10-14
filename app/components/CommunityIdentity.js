'use client';
import { useCommunityResource } from '../lib/community-client';
import { useCommunityLocale } from '../lib/community-locale';
import CommunityDialog from './CommunityDialog';
import styles from './community.module.css';
export function UserTag({ tag }) {
  if (!tag || !/^#[a-f\d]{6}$/i.test(tag.background || '') || !/^#[a-f\d]{6}$/i.test(tag.color || '')) return null;
  const font = tag.font === 'serif' ? 'Georgia, serif' : tag.font === 'mono' ? 'ui-monospace, monospace' : 'inherit';
  return <span className={styles.tag} style={{ background: tag.background, color: tag.color, fontFamily: font, fontSize: Math.min(20, Math.max(10, Number(tag.size) || 12)), borderRadius: Math.min(24, Math.max(0, Number(tag.radius) || 0)) }}>{String(tag.label || '').slice(0,32)}</span>;
}
export const profileName = profile => profile ? [profile.first_name, profile.surname].filter(Boolean).join(' ') || profile.username || 'Member' : 'Former member';
export function ProfileLinks({ links }) {
  return <div className={styles.links}>{Object.entries(links || {}).map(([platform, value]) => {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value) && !(platform === 'phone' && /^tel:\+[1-9]\d{6,14}$/.test(value))) return null;
    return <a key={platform} href={value} target={platform === 'phone' ? undefined : '_blank'} rel="noopener noreferrer">{platform === 'x' ? 'X / Twitter' : platform[0].toUpperCase() + platform.slice(1)}</a>;
  })}</div>;
}
export function PublicProfile({ userId, onClose }) {
  const c = useCommunityLocale();
  const resource = useCommunityResource(userId ? `/api/community?view=profile&userId=${encodeURIComponent(userId)}` : null);
  const person = resource.data?.profile;
  return <CommunityDialog title={c('Member profile')} onClose={onClose}>
    {resource.loading && <p role="status">{c('Loading profile…')}</p>}{resource.error && <p role="alert">{resource.error}</p>}
    {person && <><h3>{profileName(person)}</h3><p className={styles.muted}>@{person.username || 'member'}</p><UserTag tag={person.tag} />{person.bio && <p className={styles.body}>{person.bio}</p>}<ProfileLinks links={person.social_links} /></>}
  </CommunityDialog>;
}
export function IdentityButton({ profile, onOpen }) {
  return <button className={styles.identity} onClick={() => profile && onOpen(profile.id)} disabled={!profile}><span>{profileName(profile)}</span><UserTag tag={profile?.tag} /></button>;
}
