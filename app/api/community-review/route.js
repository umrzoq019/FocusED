import { normalizeTag, recordId, text } from '../../lib/community-validation.mjs';
import { communityAuth, communityResponse as response, communityFailure, requestBody, checked } from '../../lib/community-server';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  try {
    const auth = await communityAuth(req, true), params = new URL(req.url).searchParams;
    const status = params.get('status') || 'pending';
    if (!['pending','approved','rejected'].includes(status)) return response({ success: false, error: 'Choose a request status.' }, 400);
    const raw = params.get('page') || '1'; if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 1000) return response({ success: false, error: 'Review page is invalid.' }, 400);
    const page = Number(raw), size = 40;
    const result = await auth.admin.from('community_requests').select('*', { count: 'exact' }).eq('status', status).order('created_at', { ascending: status === 'pending' }).order('id').range((page - 1) * size, page * size - 1);
    const requests = checked(result, 'Review queue');
    const people = checked(await auth.admin.from('users').select('id,first_name,surname,username,disabled_at').order('first_name').limit(500));
    const groups = checked(await auth.admin.from('community_spaces').select('id,name,description,status,creator_id,is_public,join_code').order('name').limit(500));
    const publishers = checked(await auth.admin.from('community_publishers').select('user_id'));
    const memberships = checked(await auth.admin.from('community_memberships').select('group_id,user_id,role').order('joined_at', { ascending: false }).limit(500));
    return response({ success: true, requests, people, groups, publishers, memberships, page, hasMore: page * size < (result.count || 0), total: result.count || 0 });
  } catch (error) { return communityFailure(error); }
}
export async function POST(req) {
  try {
    const auth = await communityAuth(req, true), body = await requestBody(req);
    if (body.action === 'decide') {
      if (typeof body.approve !== 'boolean') return response({ success: false, error: 'Choose approve or reject.' }, 400);
      const values = { actor_id: auth.profile.id, request_id: recordId(body.requestId), approve: body.approve, decision_note: text(body.note || '', 'Decision note', 1000, false), tag_style: body.tag ? normalizeTag(body.tag) : null };
      const result = checked(await auth.admin.rpc('decide_community_request', values), 'Request decision');
      return response(result, result?.success ? 200 : result?.code === 'not_found' ? 404 : 409);
    }
    if (body.action === 'publisher') {
      const userId = recordId(body.userId, 'Member'); if (typeof body.enabled !== 'boolean') return response({ success: false, error: 'Choose publisher access.' }, 400);
      const target = checked(await auth.admin.from('users').select('id,disabled_at').eq('id', userId).maybeSingle());
      if (!target || body.enabled && target.disabled_at) return response({ success: false, error: 'Choose an active member.' }, 404);
      if (body.enabled) checked(await auth.admin.from('community_publishers').upsert({ user_id: userId, granted_by: auth.profile.id }, { onConflict: 'user_id' }));
      else checked(await auth.admin.from('community_publishers').delete().eq('user_id', userId));
      return response({ success: true });
    }
    if (body.action === 'tag') {
      const userId = recordId(body.userId, 'Member'), tag = body.tag == null ? null : normalizeTag(body.tag);
      const target = checked(await auth.admin.from('users').select('id').eq('id', userId).maybeSingle());
      if (!target) return response({ success: false, error: 'Choose a member.' }, 404);
      checked(await auth.admin.from('community_profiles').upsert({ user_id: userId, tag, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })); return response({ success: true });
    }
    if (body.action === 'group') {
      const groupId = recordId(body.groupId, 'Group');
      if (!['approved','archived'].includes(body.status)) return response({ success: false, error: 'Choose active or archived group access.' }, 400);
      const current = checked(await auth.admin.from('community_spaces').select('id,is_public').eq('id', groupId).maybeSingle(), 'Group');
      if (!current) return response({ success: false, error: 'The group is unavailable.' }, 404);
      if (current.is_public && body.status !== 'approved') return response({ success: false, error: 'Keep the public community active. Other groups can be archived.' }, 409);
      const saved = checked(await auth.admin.from('community_spaces').update({ name: text(body.name, 'Group name', 80), description: text(body.description || '', 'Description', 2000, false), status: body.status }).eq('id', groupId).select('id').maybeSingle());
      if (!saved) return response({ success: false, error: 'The group is unavailable.' }, 404); return response({ success: true });
    }
    if (body.action === 'membership') {
      const groupId = recordId(body.groupId, 'Group'), userId = recordId(body.userId, 'Member');
      if (body.role === 'remove') checked(await auth.admin.from('community_memberships').delete().eq('group_id', groupId).eq('user_id', userId));
      else {
        if (!['member','moderator','owner'].includes(body.role)) return response({ success: false, error: 'Choose a valid member role.' }, 400);
        const saved = checked(await auth.admin.from('community_memberships').update({ role: body.role }).eq('group_id', groupId).eq('user_id', userId).select('user_id').maybeSingle());
        if (!saved) return response({ success: false, error: 'The membership is unavailable.' }, 404);
      }
      return response({ success: true });
    }
    return response({ success: false, error: 'Choose a supported review action.' }, 400);
  } catch (error) { return communityFailure(error); }
}
