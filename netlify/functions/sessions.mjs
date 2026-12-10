// POST /api/sessions             -> record finished/stopped timer sessions. Body: { sessions: [...] }
// GET  /api/sessions?tz=Area/City -> focus stats: totals, today, last 7 days, streak, recent sessions
import { getDatabase } from "@netlify/database";
import { handler, json, readJson, requireUser, HttpError } from "../lib/auth.mjs";

const MODES = new Set(["focus", "deep", "break", "long"]);
const MAX_BATCH = 200;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// A focus day only counts toward the streak with at least this much focus.
const STREAK_MIN_SECS = 60;

const db = getDatabase();

function cleanSession(s) {
  if (!s || typeof s !== "object") return null;
  const started = new Date(s.startedAt);
  const ended = new Date(s.endedAt);
  const planned = Math.round(Number(s.plannedSecs));
  const focused = Math.round(Number(s.focusedSecs));
  const now = Date.now();
  if (!UUID_RE.test(String(s.id)) || !MODES.has(s.mode)) return null;
  if (!Number.isFinite(planned) || planned < 0 || planned > 86400) return null;
  if (!Number.isFinite(focused) || focused < 0 || focused > 86400) return null;
  if (isNaN(started) || isNaN(ended) || ended < started) return null;
  // Reject timestamps from the future (allowing for a slightly fast device clock).
  if (ended.getTime() > now + 10 * 60_000) return null;
  return {
    id: String(s.id).toLowerCase(),
    mode: s.mode,
    planned,
    focused,
    completed: s.completed === true,
    started: started.toISOString(),
    ended: ended.toISOString()
  };
}

function validTimeZone(tz) {
  if (!tz || tz.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

function dayString(date, tz) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function shiftDay(day, delta) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

async function stats(userId, tz) {
  const [totals] = await db.sql`
    SELECT
      count(*)::int                                   AS sessions,
      count(*) FILTER (WHERE completed)::int          AS completed,
      coalesce(sum(focused_secs), 0)::int             AS focus_secs
    FROM focus_sessions
    WHERE user_id = ${userId} AND mode IN ('focus', 'deep')
  `;

  // Focus seconds per local calendar day, newest first (enough history for a long streak).
  const days = await db.sql`
    SELECT to_char((started_at AT TIME ZONE ${tz})::date, 'YYYY-MM-DD') AS day,
           sum(focused_secs)::int AS focus_secs,
           count(*)::int AS sessions
    FROM focus_sessions
    WHERE user_id = ${userId} AND mode IN ('focus', 'deep')
    GROUP BY 1
    ORDER BY 1 DESC
    LIMIT 400
  `;

  const recent = await db.sql`
    SELECT id, mode, planned_secs, focused_secs, completed, started_at, ended_at
    FROM focus_sessions
    WHERE user_id = ${userId}
    ORDER BY started_at DESC
    LIMIT 10
  `;

  const byDay = new Map(days.map((d) => [d.day, d]));
  const today = dayString(new Date(), tz);

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const day = shiftDay(today, -i);
    last7.push({ day, focusSecs: byDay.get(day)?.focus_secs || 0 });
  }

  // The streak may end today or yesterday (today isn't over yet).
  let streak = 0;
  let cursor = (byDay.get(today)?.focus_secs || 0) >= STREAK_MIN_SECS ? today : shiftDay(today, -1);
  while ((byDay.get(cursor)?.focus_secs || 0) >= STREAK_MIN_SECS) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }

  return {
    totals: { sessions: totals.sessions, completed: totals.completed, focusSecs: totals.focus_secs },
    today: { focusSecs: byDay.get(today)?.focus_secs || 0, sessions: byDay.get(today)?.sessions || 0 },
    last7,
    streakDays: streak,
    recent: recent.map((r) => ({
      id: r.id,
      mode: r.mode,
      plannedSecs: r.planned_secs,
      focusedSecs: r.focused_secs,
      completed: r.completed,
      startedAt: r.started_at,
      endedAt: r.ended_at
    }))
  };
}

export default handler(async (req) => {
  const user = await requireUser(req);

  if (req.method === "GET") {
    const tz = validTimeZone(new URL(req.url).searchParams.get("tz"));
    return json(200, await stats(user.id, tz));
  }

  if (req.method === "POST") {
    const body = await readJson(req, 256 * 1024);
    const list = Array.isArray(body && body.sessions) ? body.sessions : null;
    if (!list) throw new HttpError(400, "Expected { sessions: [...] }.");
    if (list.length > MAX_BATCH) throw new HttpError(413, `Send at most ${MAX_BATCH} sessions at a time.`);

    const accepted = [];
    const rejected = [];
    for (const raw of list) {
      const s = cleanSession(raw);
      if (!s) {
        rejected.push(raw && raw.id);
        continue;
      }
      await db.sql`
        INSERT INTO focus_sessions (user_id, id, mode, planned_secs, focused_secs, completed, started_at, ended_at)
        VALUES (${user.id}, ${s.id}, ${s.mode}, ${s.planned}, ${s.focused}, ${s.completed}, ${s.started}, ${s.ended})
        ON CONFLICT (user_id, id) DO NOTHING
      `;
      accepted.push(s.id);
    }
    // Rejected sessions are reported so the browser can drop them instead of retrying forever.
    return json(200, { accepted, rejected });
  }

  return json(405, { error: "Method not allowed." });
});

export const config = { path: "/api/sessions" };
