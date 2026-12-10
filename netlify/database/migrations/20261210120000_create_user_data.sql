-- Everything a user has in the app (level, XP, gold, room items, wardrobe, tasks,
-- brain dump, notes, focus goal, mood, music settings...) lives in one JSON document,
-- so new features can be saved without a schema change.
-- user_id is the Netlify Identity user id (the "sub" of their login token).
CREATE TABLE user_state (
  user_id    TEXT PRIMARY KEY,
  data       JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Bumped on every save; a save based on an older version is rejected so two devices
  -- can't silently overwrite each other.
  version    INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per timer session, used for total focus time, session counts and streaks.
-- The id is created in the browser, so re-uploading the same session (e.g. after a
-- flaky connection, or guest sessions synced at sign-up) never creates a duplicate.
CREATE TABLE focus_sessions (
  user_id      TEXT NOT NULL,
  id           UUID NOT NULL,
  mode         TEXT NOT NULL CHECK (mode IN ('focus', 'deep', 'break', 'long')),
  planned_secs INTEGER NOT NULL CHECK (planned_secs BETWEEN 0 AND 86400),
  focused_secs INTEGER NOT NULL CHECK (focused_secs BETWEEN 0 AND 86400),
  completed    BOOLEAN NOT NULL,
  started_at   TIMESTAMPTZ NOT NULL,
  ended_at     TIMESTAMPTZ NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX focus_sessions_user_started_idx ON focus_sessions (user_id, started_at DESC);
