import { CommunityError, COMMUNITY_PAGE_SIZE, normalizeRequest, normalizeSocialLinks, recordId, text, messageCursor, communityInviteCode } from '../../lib/community-validation.mjs';
import { requireAuth } from '../../lib/serverAuth';
import { optionalCommunityAuth, communityAuth, canModerate, communityResponse as response, communityFailure, requestBody, checked, publicProfiles, approvedGroup } from '../../lib/community-server';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  try {
    const params = new URL(req.url).searchParams, view = params.get('view') || 'groups';
    // Public profile projection includes only name, avatar, bio, approved tag,
    // and contact links that the owner explicitly made visible.
    if (view === 'profile') {
      const auth = params.get('userId') ? await optionalCommunityAuth(req) : await requireAuth(req);
      const id = params.get('userId') ? recordId(params.get('userId'), 'Profile') : auth.profile.id;
      const profiles = await publicProfiles(auth.admin, [id], auth.profile?.id);
      if (!profiles.length) throw new CommunityError('This member profile is unavailable.', 404);
      let requests = [];
      if (id === auth.profile?.id) requests = checked(await auth.admin.from('community_requests').select('id,kind,status,payload,review_note,created_at,reviewed_at').eq('requester_id', id).eq('kind', 'tag').order('created_at', { ascending: false }).limit(10));
      return response({ success: true, profile: profiles[0], requests });
    }
    const auth = await optionalCommunityAuth(req);
    if (view === 'legacy_invitation') {
      const signed = await communityAuth(req), id = recordId(params.get('groupId'), 'Group');
      const group = checked(await signed.admin.from('community_groups').select('id,owner_id,password,is_private').eq('id', id).maybeSingle(), 'Group');
      if (!group || !group.is_private || group.owner_id !== signed.profile.id && !canModerate(signed.profile)) throw new CommunityError('The invitation is unavailable.', 404);
      return response({ success: true, invitationCode: group.password });
    }
    if (view === 'groups') {
      const raw = params.get('page') || '1'; if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 1000) throw new CommunityError('Group page is invalid.');
      const page = Number(raw), search = (params.get('search') || '').trim().slice(0, 80);
      let memberships = [], requests = [];
      if (auth.profile) {
        memberships = checked(await auth.admin.from('community_memberships').select('group_id,role').eq('user_id', auth.profile.id));
        requests = checked(await auth.admin.from('community_requests').select('id,kind,group_id,payload,status,review_note,created_at').eq('requester_id', auth.profile.id).order('created_at', { ascending: false }).limit(40));
      }
      let query = auth.admin.from('community_spaces').select('id,name,description,creator_id,is_public,created_at', { count: 'exact' }).eq('status', 'approved');
      const ids = [...new Set(memberships.map(row => recordId(row.group_id)))];
      if (ids.length) query = query.or(`is_public.eq.true,id.in.(${ids.join(',')})`);
      else query = query.eq('is_public', true);
      if (search) query = query.ilike('name', `%${search.replace(/[%_]/g, '')}%`);
      const result = await query.order('is_public', { ascending: false }).order('created_at', { ascending: false }).order('id').range((page - 1) * COMMUNITY_PAGE_SIZE, page * COMMUNITY_PAGE_SIZE - 1);
      const groups = checked(result, 'Groups');
      return response({ success: true, groups, memberships, requests, canModerate: canModerate(auth.profile), page, hasMore: page * COMMUNITY_PAGE_SIZE < (result.count || 0) });
    }
    if (view === 'messages') {
      const groupId = recordId(params.get('groupId'), 'Group'), group = await approvedGroup(auth, groupId);
      const cursor = messageCursor(params.get('before'));
      let query = auth.admin.from('community_messages').select('id,group_id,author_id,body,reply_to,created_at,updated_at').eq('group_id', groupId).is('removed_at', null);
      if (cursor) query = query.or(`created_at.lt.${cursor.time},and(created_at.eq.${cursor.time},id.lt.${cursor.id})`);
      const [messageResult, membershipResult, accessResult] = await Promise.all([
        query.order('created_at', { ascending: false }).order('id', { ascending: false }).limit(COMMUNITY_PAGE_SIZE + 1),
        auth.profile ? auth.admin.from('community_memberships').select('role').eq('group_id', groupId).eq('user_id', auth.profile.id).maybeSingle() : { data: null },
        auth.profile ? auth.admin.from('community_requests').select('id,status,review_note').eq('group_id', groupId).eq('requester_id', auth.profile.id).eq('kind', 'group_join').order('created_at', { ascending: false }).limit(1).maybeSingle() : { data: null },
      ]);
      const fetched = checked(messageResult, 'Messages');
      const messages = fetched.slice(0, COMMUNITY_PAGE_SIZE).reverse();
      const oldest = messages[0], membership = checked(membershipResult, 'Group membership'), accessRequest = checked(accessResult, 'Access request');
      const canPost = Boolean(membership || canModerate(auth.profile));
      const manages = canModerate(auth.profile) || ['owner', 'moderator'].includes(membership?.role);
      const invitation = !group.is_public && manages ? checked(await auth.admin.from('community_spaces').select('join_code').eq('id', groupId).maybeSingle(), 'Invitation')?.join_code : null;
      return response({ success: true, group, invitationCode: invitation, messages, profiles: await publicProfiles(auth.admin, messages.map(message => message.author_id)), membership, accessRequest, canPost, canModerate: manages, hasMore: fetched.length > COMMUNITY_PAGE_SIZE, before: oldest ? `${oldest.created_at.replace(/\+00:00$/, 'Z')}|${oldest.id}` : null });
    }
    if (view === 'notices') {
      const raw = params.get('page') || '1'; if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 1000) throw new CommunityError('Notice page is invalid.');
      const page = Number(raw), result = await auth.admin.from('community_notices').select('id,title,body,author_id,published_at,updated_at', { count: 'exact' }).is('archived_at', null).order('published_at', { ascending: false }).order('id').range((page - 1) * COMMUNITY_PAGE_SIZE, page * COMMUNITY_PAGE_SIZE - 1);
      const notices = checked(result, 'Notices'); let publisher = false, requests = [];
      if (auth.profile) {
        publisher = Boolean(checked(await auth.admin.from('community_publishers').select('user_id').eq('user_id', auth.profile.id).maybeSingle()));
        requests = checked(await auth.admin.from('community_requests').select('id,status,payload,review_note,created_at').eq('requester_id', auth.profile.id).eq('kind', 'notice').order('created_at', { ascending: false }).limit(10));
      }
      return response({ success: true, notices, profiles: await publicProfiles(auth.admin, notices.map(notice => notice.author_id)), canPublish: publisher || canModerate(auth.profile), canModerate: canModerate(auth.profile), requests, page, hasMore: page * COMMUNITY_PAGE_SIZE < (result.count || 0) });
    }
    throw new CommunityError('Choose groups, messages, notices, or a member profile.');
  } catch (error) { return communityFailure(error); }
}
export async function POST(req) {
  try {
    const auth = await communityAuth(req), body = await requestBody(req);
    if (body.action === 'rotate_invite') {
      const group = await approvedGroup(auth, recordId(body.groupId, 'Group'));
      const member = checked(await auth.admin.from('community_memberships').select('role').eq('group_id', group.id).eq('user_id', auth.profile.id).maybeSingle(), 'Membership');
      if (group.is_public || !canModerate(auth.profile) && !['owner','moderator'].includes(member?.role)) throw new CommunityError('Only group managers can change this invitation.', 403);
      const code = crypto.randomUUID().replace(/-/g, '').toUpperCase();
      checked(await auth.admin.from('community_spaces').update({ join_code: code }).eq('id', group.id));
      return response({ success: true, invitationCode: code });
    }
    if (body.action === 'join_code' || body.action === 'join_public') {
      const code = body.action === 'join_public' ? '' : communityInviteCode(body.code);
      const result = await auth.admin.rpc('join_approved_community', { actor_id: auth.profile.id, invitation_code: code });
      if (result.error) return response({ success: false, error: 'The invitation is unavailable or has changed. Ask the owner for a current code.' }, 404);
      return response({ success: true, groupId: result.data });
    }
    if (body.action === 'send') {
      const groupId = recordId(body.groupId, 'Group'), message = text(body.body, 'Message', 4000);
      const result = await auth.admin.rpc('send_community_message', { actor_id: auth.profile.id, space_id: groupId, message_body: message, reply_id: body.replyTo ? recordId(body.replyTo, 'Reply') : null });
      if (result.error) { const denied = result.error.code === '42501'; return response({ success: false, error: denied ? 'Request access before posting in this group.' : 'The message could not be sent. Refresh the group and retry.' }, denied ? 403 : 409); }
      return response({ success: true, message: result.data }, 201);
    }
    const kind = body.kind, payload = normalizeRequest(kind, body.payload);
    const groupId = kind === 'group_join' ? recordId(body.groupId, 'Group') : null;
    if (groupId) {
      await approvedGroup(auth, groupId);
      if (checked(await auth.admin.from('community_memberships').select('user_id').eq('group_id', groupId).eq('user_id', auth.profile.id).maybeSingle())) return response({ success: false, error: 'You already have access to this group.' }, 409);
    }
    if (kind === 'group_create' && canModerate(auth.profile)) {
      // Administrators use the same atomic approval workflow as members.
      const saved = checked(await auth.admin.from('community_requests').insert({ requester_id: auth.profile.id, kind, payload }).select('id').single());
      const result = checked(await auth.admin.rpc('decide_community_request', { actor_id: auth.profile.id, request_id: saved.id, approve: true }));
      if (!result?.success) return response(result, 409);
      return response({ ...result, direct: true }, 201);
    }
    if (kind === 'notice') {
      const publisher = Boolean(checked(await auth.admin.from('community_publishers').select('user_id').eq('user_id', auth.profile.id).maybeSingle()));
      if (publisher || canModerate(auth.profile)) {
        const notice = checked(await auth.admin.from('community_notices').insert({ ...payload, author_id: auth.profile.id, approved_by: canModerate(auth.profile) ? auth.profile.id : null }).select('id').single());
        return response({ success: true, direct: true, id: notice.id }, 201);
      }
    }
    const result = await auth.admin.from('community_requests').insert({ requester_id: auth.profile.id, kind, group_id: groupId, payload }).select('id,status').single();
    if (result.error?.code === '23505') return response({ success: false, error: 'Your previous request is still waiting for administrator review.' }, 409);
    return response({ success: true, request: checked(result, 'Request'), direct: false }, 201);
  } catch (error) { return communityFailure(error); }
}
export async function PATCH(req) {
  try {
    const body = await requestBody(req);
    if (body.action === 'profile') {
      const auth = await requireAuth(req), links = normalizeSocialLinks(body.socialLinks);
      if (typeof body.shareLinks !== 'boolean') return response({ success: false, error: 'Choose whether your contact links are visible.' }, 400);
      const profile = checked(await auth.admin.from('community_profiles').upsert({ user_id: auth.profile.id, social_links: links, share_links: body.shareLinks, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }).select('user_id,social_links,share_links').single(), 'Profile contacts');
      return response({ success: true, id: profile.user_id, socialLinks: profile.social_links, shareLinks: profile.share_links });
    }
    const auth = await communityAuth(req);
    if (body.action === 'message_edit' || body.action === 'message_remove') {
      const id = recordId(body.id), message = checked(await auth.admin.from('community_messages').select('id,group_id,author_id').eq('id', id).is('removed_at', null).maybeSingle());
      if (!message) return response({ success: false, error: 'The message is unavailable.' }, 404);
      const [, membershipResult] = await Promise.all([
        approvedGroup(auth, message.group_id),
        auth.admin.from('community_memberships').select('role').eq('group_id', message.group_id).eq('user_id', auth.profile.id).maybeSingle(),
      ]);
      const membership = checked(membershipResult);
      const staff = canModerate(auth.profile) || ['owner', 'moderator'].includes(membership?.role);
      if (!staff && (!membership || message.author_id !== auth.profile.id) || body.action === 'message_edit' && message.author_id !== auth.profile.id) return response({ success: false, error: 'You cannot change this message.' }, 403);
      const updates = body.action === 'message_remove' ? { removed_at: new Date().toISOString() } : { body: text(body.body, 'Message', 4000), updated_at: new Date().toISOString() };
      const saved = checked(await auth.admin.from('community_messages').update(updates).eq('id', id).is('removed_at', null).select('id,group_id,author_id,body,reply_to,created_at,updated_at,removed_at').maybeSingle());
      if (!saved) return response({ success: false, error: 'This message has already changed. Refresh and retry.' }, 409);
      return response({ success: true, message: saved });
    }
    if (body.action === 'leave') {
      const groupId = recordId(body.groupId, 'Group');
      checked(await auth.admin.from('community_memberships').delete().eq('group_id', groupId).eq('user_id', auth.profile.id));
      return response({ success: true });
    }
    if (body.action === 'notice_edit' || body.action === 'notice_archive') {
      const id = recordId(body.id), existing = checked(await auth.admin.from('community_notices').select('id,author_id').eq('id', id).is('archived_at', null).maybeSingle());
      const publisher = Boolean(checked(await auth.admin.from('community_publishers').select('user_id').eq('user_id', auth.profile.id).maybeSingle()));
      if (!existing) return response({ success: false, error: 'This notice is unavailable.' }, 404);
      if (!canModerate(auth.profile) && !(publisher && existing.author_id === auth.profile.id)) return response({ success: false, error: 'Administrator approval is required to change this notice.' }, 403);
      const updates = body.action === 'notice_archive' ? { archived_at: new Date().toISOString() } : { ...normalizeRequest('notice', body.payload), updated_at: new Date().toISOString() };
      checked(await auth.admin.from('community_notices').update(updates).eq('id', id)); return response({ success: true });
    }
    return response({ success: false, error: 'Choose a supported action.' }, 400);
  } catch (error) { return communityFailure(error); }
}
