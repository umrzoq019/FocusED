import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, hasAdminPermission, AuthError, authErrorResponse, getAdminClient } from './serverAuth';
import { CommunityError } from './community-validation.mjs';

export const COMMUNITY_PERMISSION = 'can_manage_community';
export const canModerate = profile => hasAdminPermission(profile, COMMUNITY_PERMISSION);
export const communityResponse = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
export function communityFailure(error) {
  if (error instanceof AuthError) return authErrorResponse(error);
  if (error instanceof CommunityError) return communityResponse({ success: false, error: error.message }, error.status);
  return communityResponse({ success: false, error: 'Community data could not be loaded or saved. Please retry.' }, 503);
}
export async function communityAuth(req, admin = false) {
  const auth = await requireAuth(req, admin ? { permission: COMMUNITY_PERMISSION } : {});
  await requireFeature(auth, 'access_community'); return auth;
}
export async function optionalCommunityAuth(req) {
  return req.headers.get('authorization') ? communityAuth(req) : { admin: getAdminClient(), profile: null };
}
export async function requestBody(req) {
  let body; try { body = await req.json(); } catch { throw new CommunityError('Send valid community details.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new CommunityError('Send valid community details.');
  return body;
}
export function checked(result, label = 'Community data') {
  if (result.error) throw new CommunityError(`${label} could not be saved or loaded. Please retry.`, 503);
  return result.data;
}
export async function publicProfiles(admin, ids, ownId = null) {
  const unique = [...new Set(ids.filter(Boolean))]; if (!unique.length) return [];
  const [peopleResult, extensionsResult] = await Promise.all([
    admin.from('users').select('id,first_name,surname,username,avatar,bio').in('id', unique).is('disabled_at', null),
    admin.from('community_profiles').select('user_id,social_links,share_links,tag').in('user_id', unique),
  ]);
  const people = checked(peopleResult, 'Profile information'), extensions = checked(extensionsResult, 'Profile details');
  const extras = new Map(extensions.map(row => [row.user_id, row]));
  return people.map(person => {
    const extra = extras.get(person.id);
    return { ...person, tag: extra?.tag || null, social_links: extra?.share_links || ownId === person.id ? extra?.social_links || {} : {}, share_links: Boolean(extra?.share_links) };
  });
}
export async function approvedGroup(auth, groupId) {
  const group = checked(await auth.admin.from('community_spaces').select('id,name,description,creator_id,status,is_public,created_at').eq('id', groupId).eq('status', 'approved').maybeSingle(), 'Group');
  if (!group) throw new CommunityError('This group is unavailable.', 404);
  if (!group.is_public && !canModerate(auth.profile)) {
    const member = auth.profile && checked(await auth.admin.from('community_memberships').select('role').eq('group_id', groupId).eq('user_id', auth.profile.id).maybeSingle(), 'Group membership');
    if (!member) throw new CommunityError('This group is unavailable. Join with an invitation code.', 404);
  }
  return group;
}
