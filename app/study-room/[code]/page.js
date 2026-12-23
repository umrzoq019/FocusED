'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { DEFAULT_STUDY_MINUTES } from '../../lib/study-timer.mjs';

function fmt(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function LiveStudyRoomPage() {
  const params = useParams();
  const code = String(Array.isArray(params?.code) ? params.code[0] : params?.code || '').toLowerCase();

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [remaining, setRemaining] = useState(1500);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data?.user ?? null));
  }, []);

  useEffect(() => {
    if (!code) return;
    let active = true;

    async function load() {
      const [{ data: r, error: rErr }, { data: m }] = await Promise.all([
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
        setError('Study room not found.');
        setLoading(false);
        return;
      }
      setRoom(r);
      setMessages(m || []);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel(`study-room:${code}`, { config: { presence: { key: Math.random().toString(36).slice(2, 10) } } })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'study_rooms', filter: `code=eq.${code}` }, (payload) => {
        setRoom(payload.new);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'study_room_messages', filter: `room_code=eq.${code}` }, (payload) => {
        setMessages((prev) => (prev.some((x) => x.id === payload.new.id) ? prev : [...prev, payload.new]));
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const list = Object.values(state).flat().map((p) => p.name || 'Guest');
        setMembers(list);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const { data } = await supabase.auth.getUser();
          const name = data?.user?.user_metadata?.full_name || data?.user?.email?.split('@')[0] || 'Guest';
          await channel.track({ name, joined_at: Date.now() });
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [code]);

  // Smooth local countdown against room.ends_at
  useEffect(() => {
    if (!room) return;
    const tick = () => {
      if (room.running && room.ends_at) {
        setRemaining(Math.max(0, (new Date(room.ends_at).getTime() - Date.now()) / 1000));
      } else {
        setRemaining(room.remaining_sec ?? 0);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [room]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const isHost = Boolean(user && room && user.id === room.host_id);

  const updateRoom = async (patch) => {
    if (!isHost || !room) return;
    await supabase
      .from('study_rooms')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('code', code);
  };

  const toggleRun = () => {
    if (!room) return;
    if (room.running) {
      const rem = room.ends_at ? Math.max(0, Math.ceil((new Date(room.ends_at).getTime() - Date.now()) / 1000)) : room.remaining_sec;
      updateRoom({ running: false, remaining_sec: rem, ends_at: null });
    } else {
      const rem = room.remaining_sec > 0 ? room.remaining_sec : room.total_sec;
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
    if (!user || !draft.trim()) return;
    const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student';
    const body = draft.trim();
    setDraft('');
    await supabase.from('study_room_messages').insert({
      room_code: code,
      user_id: user.id,
      display_name: displayName,
      body,
    });
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (loading) return <div style={{ padding: 32 }}>Loading study room…</div>;
  if (error || !room) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <h1>{error || 'Room not found'}</h1>
        <Link href="/study-room">← Back to Study Room</Link>
      </div>
    );
  }

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px', display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>{room.title}</h1>
          <p style={{ margin: '4px 0 0', opacity: 0.65, fontSize: 13 }}>
            Room code: <b>{code}</b> · {members.length} studying now
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button onClick={copyInvite} style={{ padding: '8px 12px', borderRadius: 8, cursor: 'pointer' }}>
            {copied ? 'Copied link!' : 'Copy invite link'}
          </button>
          <a
            href={`https://meet.jit.si/focused-${code}`}
            target="_blank"
            rel="noreferrer"
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(128,128,128,0.35)', textDecoration: 'none' }}
          >
            Join video ↗
          </a>
          <a
            href="https://split-focused.vercel.app"
            target="_blank"
            rel="noreferrer"
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(128,128,128,0.35)', textDecoration: 'none' }}
          >
            Break sprint (Split) ↗
          </a>
        </div>
      </div>

      <section style={{ padding: 28, borderRadius: 16, border: '1px solid rgba(128,128,128,0.25)', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
          {['focus', 'short', 'long'].map((m) => (
            <button
              key={m}
              disabled={!isHost}
              onClick={() => switchMode(m)}
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                fontWeight: room.mode === m ? 700 : 400,
                opacity: room.mode === m ? 1 : 0.55,
                cursor: isHost ? 'pointer' : 'default',
              }}
            >
              {m === 'focus' ? 'Focus' : m === 'short' ? 'Short break' : 'Long break'}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 64, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: 2 }}>
          {fmt(remaining)}
        </div>

        {isHost ? (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 18 }}>
            <button onClick={toggleRun} style={{ padding: '10px 24px', borderRadius: 10, fontWeight: 600, cursor: 'pointer' }}>
              {room.running ? 'Pause' : 'Start'}
            </button>
            <button onClick={resetTimer} style={{ padding: '10px 18px', borderRadius: 10, cursor: 'pointer' }}>
              Reset
            </button>
          </div>
        ) : (
          <p style={{ marginTop: 14, fontSize: 13, opacity: 0.65 }}>
            Synced to the room host’s timer.
          </p>
        )}
      </section>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        <aside style={{ padding: 16, borderRadius: 12, border: '1px solid rgba(128,128,128,0.25)' }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 14, textTransform: 'uppercase', opacity: 0.65 }}>
            In this room ({members.length})
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4, fontSize: 14 }}>
            {members.map((n, i) => (
              <li key={`${n}-${i}`}>{n}</li>
            ))}
          </ul>
        </aside>

        <section style={{ padding: 16, borderRadius: 12, border: '1px solid rgba(128,128,128,0.25)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 14, textTransform: 'uppercase', opacity: 0.65 }}>Room chat</h2>
          <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gap: 6, fontSize: 14 }}>
            {messages.length === 0 && <p style={{ opacity: 0.5, margin: 0 }}>Say hi and share what you’re studying.</p>}
            {messages.map((m) => (
              <div key={m.id}>
                <b>{m.display_name}:</b> <span>{m.body}</span>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {user ? (
            <form onSubmit={sendMsg} style={{ display: 'flex', gap: 8 }}>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message…"
                maxLength={500}
                style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(128,128,128,0.35)' }}
              />
              <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, cursor: 'pointer' }}>
                Send
              </button>
            </form>
          ) : (
            <p style={{ margin: 0, fontSize: 13, opacity: 0.7 }}>
              <Link href="/login">Sign in</Link> to chat in this room.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
