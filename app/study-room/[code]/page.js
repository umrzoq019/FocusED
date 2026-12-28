'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { DEFAULT_STUDY_MINUTES } from '../../lib/study-timer.mjs';

const ROOM_CODE_PATTERN = /^[a-z0-9]{4,12}$/;

function fmt(sec) {
  const s = Math.max(0, Math.ceil(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function LiveStudyRoomPage() {
  const params = useParams();
  const code = String(Array.isArray(params?.code) ? params.code[0] : params?.code || '').trim().toLowerCase();

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [remaining, setRemaining] = useState(1500);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatError, setChatError] = useState('');
  const [actionError, setActionError] = useState('');
  const [channelNotice, setChannelNotice] = useState('');
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const endRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser()
      .then(({ data }) => {
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    return () => {
      active = false;
      authSub?.subscription?.unsubscribe();
      clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!code || !ROOM_CODE_PATTERN.test(code)) {
      setError('Invalid study room code.');
      setRoom(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    setChatError('');
    setChannelNotice('');
    setMembers([]);
    setMessages([]);

    async function load() {
      try {
        const [{ data: r, error: rErr }, { data: m, error: mErr }] = await Promise.all([
          supabase.from('study_rooms').select('*').eq('code', code).maybeSingle(),
          supabase
            .from('study_room_messages')
            .select('*')
            .eq('room_code', code)
            .order('created_at', { ascending: true })
            .limit(60),
        ]);
        if (!active) return;
        if (rErr || !r) {
          setError(rErr ? 'Could not load this study room right now.' : 'Study room not found.');
          setRoom(null);
          setLoading(false);
          return;
        }
        setRoom(r);
        if (mErr) {
          setChatError('Room chat history could not be loaded.');
        } else {
          setMessages(m || []);
        }
        setLoading(false);
      } catch {
        if (!active) return;
        setError('Could not load this study room right now.');
        setLoading(false);
      }
    }
    load();

    const presenceKey = typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10);

    const channel = supabase
      .channel(`study-room:${code}`, { config: { presence: { key: presenceKey } } })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'study_rooms', filter: `code=eq.${code}` }, (payload) => {
        if (active && payload?.new) setRoom(payload.new);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'study_room_messages', filter: `room_code=eq.${code}` }, (payload) => {
        if (!active || !payload?.new) return;
        setMessages((prev) => (prev.some((x) => x.id === payload.new.id) ? prev : [...prev, payload.new]));
      })
      .on('presence', { event: 'sync' }, () => {
        if (!active) return;
        const state = channel.presenceState();
        const list = Object.values(state).flat().map((p) => p.name || 'Guest');
        setMembers(list);
      })
      .subscribe(async (status) => {
        if (!active) return;
        if (status === 'SUBSCRIBED') {
          setChannelNotice('');
          try {
            const { data } = await supabase.auth.getUser();
            if (!active) return;
            const name = data?.user?.user_metadata?.full_name || data?.user?.email?.split('@')[0] || 'Guest';
            await channel.track({ name, joined_at: Date.now() });
          } catch {
            // Presence tracking is optional; timer and chat remain usable.
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setChannelNotice('Live sync disconnected. Reload to reconnect.');
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [code]);

  // Smooth local countdown against room.ends_at with immediate catch-up on tab focus
  useEffect(() => {
    if (!room) return;
    const tick = () => {
      if (room.running && room.ends_at) {
        const endMs = new Date(room.ends_at).getTime();
        if (Number.isFinite(endMs)) {
          setRemaining(Math.max(0, (endMs - Date.now()) / 1000));
          return;
        }
      }
      setRemaining(Math.max(0, Number(room.remaining_sec) || 0));
    };
    tick();
    const id = setInterval(tick, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [room]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const isHost = Boolean(user && room && user.id === room.host_id);
  const timerDone = Boolean(room?.running && remaining <= 0);

  const updateRoom = async (patch) => {
    if (!isHost || !room || updating) return;
    setUpdating(true);
    setActionError('');
    try {
      const { error: uErr } = await supabase
        .from('study_rooms')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('code', code);
      if (uErr) setActionError(uErr.message || 'Could not update the room timer.');
    } catch {
      setActionError('Could not update the room timer. Check your connection.');
    } finally {
      setUpdating(false);
    }
  };

  const toggleRun = () => {
    if (!room) return;
    if (room.running && !timerDone) {
      const endMs = room.ends_at ? new Date(room.ends_at).getTime() : NaN;
      const rem = Number.isFinite(endMs)
        ? Math.max(0, Math.ceil((endMs - Date.now()) / 1000))
        : Math.max(0, Number(room.remaining_sec) || 0);
      updateRoom({ running: false, remaining_sec: rem, ends_at: null });
    } else {
      const baseRem = room.remaining_sec > 0 && !timerDone ? room.remaining_sec : room.total_sec;
      const rem = Math.max(60, Number(baseRem) || DEFAULT_STUDY_MINUTES.focus * 60);
      updateRoom({ running: true, remaining_sec: rem, ends_at: new Date(Date.now() + rem * 1000).toISOString() });
    }
  };

  const switchMode = (mode) => {
    const mins = room?.minutes || DEFAULT_STUDY_MINUTES;
    const total = (mins[mode] || DEFAULT_STUDY_MINUTES[mode]) * 60;
    updateRoom({ mode, total_sec: total, remaining_sec: total, running: false, ends_at: null });
  };

  const resetTimer = () => {
    if (!room) return;
    updateRoom({ running: false, remaining_sec: room.total_sec, ends_at: null });
  };

  const sendMsg = async (e) => {
    e.preventDefault();
    const body = draft.trim();
    if (!user || !body || sending) return;
    setSending(true);
    setChatError('');
    try {
      const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student';
      const { error: mErr } = await supabase.from('study_room_messages').insert({
        room_code: code,
        user_id: user.id,
        display_name: displayName,
        body,
      });
      if (mErr) {
        setChatError(mErr.message || 'Could not send message. Your draft was kept.');
        return;
      }
      setDraft('');
    } catch {
      setChatError('Could not send message. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError('Copy unavailable. Share the URL from your browser address bar.');
    }
  };

  if (loading) {
    return (
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '48px 16px', textAlign: 'center', color: 'var(--text-secondary)' }} role="status">
        Loading study room…
      </main>
    );
  }
  if (error || !room) {
    return (
      <main style={{ maxWidth: 560, margin: '0 auto', padding: '48px 16px', textAlign: 'center', display: 'grid', gap: 12 }}>
        <h1 style={{ margin: 0 }}>{error || 'Room not found'}</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Check the room code or start your own solo Pomodoro timer.
        </p>
        <div>
          <Link href="/study-room" className="btn btn-primary">← Back to Study Room</Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px 48px', display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, color: 'var(--text-primary)' }}>{room.title}</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 13 }}>
            Room code: <b>{code}</b> · {members.length} {members.length === 1 ? 'person' : 'people'} here
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" onClick={copyInvite} className="btn btn-secondary btn-sm">
            {copied ? 'Copied link!' : 'Copy invite link'}
          </button>
          <a
            href={`https://meet.jit.si/focused-${code}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            Join video ↗
          </a>
          <Link href="/study-room" className="btn btn-ghost btn-sm">
            Solo timer
          </Link>
        </div>
      </div>

      {channelNotice && (
        <p role="status" style={{ margin: 0, color: 'var(--color-orange)', fontSize: 13 }}>
          {channelNotice}
        </p>
      )}
      {actionError && (
        <p role="alert" style={{ margin: 0, color: 'var(--error)', fontSize: 13 }}>
          {actionError}
        </p>
      )}

      <section style={{ padding: 28, borderRadius: 16, border: '1px solid var(--border-default)', background: 'var(--bg-card)', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {['focus', 'short', 'long'].map((m) => (
            <button
              key={m}
              type="button"
              disabled={!isHost || updating}
              onClick={() => switchMode(m)}
              className={room.mode === m ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            >
              {m === 'focus' ? 'Focus' : m === 'short' ? 'Short break' : 'Long break'}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 'clamp(2.75rem, 12vw, 4rem)', fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: 2, color: 'var(--text-primary)' }}>
          {fmt(remaining)}
        </div>
        {timerDone && (
          <p role="status" style={{ margin: '8px 0 0', fontWeight: 600, color: 'var(--color-green)' }}>
            Session complete!
          </p>
        )}

        {isHost ? (
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
            <button type="button" disabled={updating} onClick={toggleRun} className="btn btn-primary">
              {room.running && !timerDone ? 'Pause' : timerDone ? 'Start again' : 'Start'}
            </button>
            <button type="button" disabled={updating} onClick={resetTimer} className="btn btn-secondary">
              Reset
            </button>
          </div>
        ) : (
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-secondary)' }}>
            Synced to the room host’s timer.
          </p>
        )}
      </section>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
        <aside style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border-default)', background: 'var(--bg-card)', display: 'grid', gap: 10, alignContent: 'start' }}>
          <h2 style={{ margin: 0, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-tertiary)' }}>
            In this room ({members.length})
          </h2>
          {members.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
              Connecting presence… You can start your timer right away while studying solo.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4, fontSize: 14, color: 'var(--text-primary)' }}>
              {members.map((n, i) => (
                <li key={`${n}-${i}`}>{n}</li>
              ))}
            </ul>
          )}
          {members.length <= 1 && (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', borderTop: '1px solid var(--border-subtle)', paddingTop: 10 }}>
              Studying solo right now. Copy the invite link above to share this timer, or switch back to <Link href="/study-room">Solo timer</Link> to log sessions to your history.
            </p>
          )}
        </aside>

        <section style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border-default)', background: 'var(--bg-card)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-tertiary)' }}>
            Room chat
          </h2>
          <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gap: 6, fontSize: 14, color: 'var(--text-primary)' }}>
            {messages.length === 0 && (
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                No messages yet. Post a quick study goal for this session.
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} style={{ overflowWrap: 'anywhere' }}>
                <b>{m.display_name}:</b> <span>{m.body}</span>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {chatError && (
            <p role="alert" style={{ margin: 0, color: 'var(--error)', fontSize: 13 }}>
              {chatError}
            </p>
          )}
          {user ? (
            <form onSubmit={sendMsg} style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a study goal or message…"
                maxLength={500}
                disabled={sending}
                aria-label="Room chat message"
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={sending || !draft.trim()}>
                {sending ? 'Sending…' : 'Send'}
              </button>
            </form>
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              <Link href="/login">Sign in</Link> to chat in this room.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
