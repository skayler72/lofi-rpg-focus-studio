/**
 * Accounts, sync and focus stats.
 *
 * - Logins use Netlify Identity's API at /.netlify/identity (sign up, log in, email
 *   confirmation, password reset, Google). No library or build step is needed.
 * - Everything in the app's `state` (from app.js) is saved to /api/state when logged in.
 * - Every timer session is kept in a history on this device and uploaded to /api/sessions.
 * - Guests keep using the app exactly as before; signing up carries their progress over.
 *
 * app.js calls window.lofiAccount.onLocalSave() after each save and
 * window.lofiAccount.recordSession(...) when a session ends. This file calls
 * applyRemoteState() and reads `state` from app.js.
 */
(function () {
  const IDENTITY = "/.netlify/identity";
  const AUTH_KEY = "lofi_auth_v1";
  const SYNC_KEY = "lofi_sync_v1";
  const SESSIONS_KEY = "lofi_sessions_v1";
  const PUSH_DELAY_MS = 1500;
  const PULL_MIN_GAP_MS = 30_000;
  const HISTORY_MAX = 500;
  const STREAK_MIN_SECS = 60;

  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------------------
  // Small storage helpers
  // ---------------------------------------------------------------------------
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJson(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  // auth: { accessToken, refreshToken, expiresAt, user: { id, email, name } }
  let auth = readJson(AUTH_KEY, null);
  // sync: { userId, version, dirty } — which account this device last synced with, and at what version
  let sync = readJson(SYNC_KEY, { userId: null, version: 0, dirty: false });
  // sessions: { history: [...], pending: [ids not yet uploaded] }
  let sessions = readJson(SESSIONS_KEY, { history: [], pending: [] });
  if (!Array.isArray(sessions.history)) sessions.history = [];
  if (!Array.isArray(sessions.pending)) sessions.pending = [];

  let identitySettings = null; // from /.netlify/identity/settings, or false when unavailable
  let syncStatus = "idle"; // idle | saving | saved | offline | error
  let lastSyncedAt = null;
  let lastPullAt = 0;
  let pushTimer = null;
  let pushing = null;
  // Counts local edits. A save only clears "dirty" if no edit happened while it was uploading.
  let editSeq = 0;
  let authTab = "login"; // login | signup | forgot

  const saveAuth = () => writeJson(AUTH_KEY, auth);
  const saveSync = () => writeJson(SYNC_KEY, sync);
  const saveSessions = () => writeJson(SESSIONS_KEY, sessions);
  const isLoggedIn = () => !!(auth && auth.accessToken && auth.user);

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // ---------------------------------------------------------------------------
  // Netlify Identity API
  // ---------------------------------------------------------------------------
  class AuthError extends Error {}

  // Turns Identity's error responses into a sentence a person can act on.
  function friendlyAuthError(status, body) {
    const raw = String((body && (body.error_description || body.msg || body.error)) || "").toLowerCase();
    if (raw.includes("email not confirmed")) return "Please confirm your email first. Check your inbox for the link.";
    if (raw.includes("invalid") && (raw.includes("password") || raw.includes("grant") || raw.includes("credentials")))
      return "That email and password don't match.";
    if (raw.includes("already") && raw.includes("registered")) return "That email already has an account. Try logging in.";
    if (raw.includes("password") && (raw.includes("short") || raw.includes("length") || raw.includes("weak")))
      return "Please use a longer password (at least 8 characters).";
    if (raw.includes("signups not allowed") || raw.includes("signup")) return "New sign-ups are turned off for this site.";
    if (raw.includes("rate limit") || status === 429) return "Too many tries. Wait a minute and try again.";
    if (raw.includes("token") && (raw.includes("expired") || raw.includes("invalid") || raw.includes("not found")))
      return "That link has expired or was already used. Request a new one.";
    if (status >= 500) return "The login service had a problem. Try again in a moment.";
    return (body && (body.error_description || body.msg)) || "Something went wrong. Please try again.";
  }

  async function identity(path, { method = "GET", json, form, token } = {}) {
    const headers = {};
    let body;
    if (json) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(json);
    } else if (form) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      body = new URLSearchParams(form).toString();
    }
    if (token) headers.Authorization = `Bearer ${token}`;
    let res;
    try {
      res = await fetch(`${IDENTITY}${path}`, { method, headers, body });
    } catch (e) {
      throw new AuthError("You seem to be offline. Check your connection and try again.");
    }
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    if (!res.ok) throw new AuthError(friendlyAuthError(res.status, data));
    return data;
  }

  async function loadIdentitySettings() {
    try {
      const res = await fetch(`${IDENTITY}/settings`);
      const data = res.ok ? await res.json() : null;
      identitySettings = data && typeof data === "object" ? data : false;
    } catch (e) {
      identitySettings = false;
    }
    renderAccount();
  }

  async function startSession(tokens) {
    const accessToken = tokens.access_token;
    const user = await identity("/user", { token: accessToken });
    auth = {
      accessToken,
      refreshToken: tokens.refresh_token,
      expiresAt: Date.now() + (Number(tokens.expires_in) || 3600) * 1000,
      user: {
        id: user.id,
        email: user.email || "",
        name: (user.user_metadata && user.user_metadata.full_name) || ""
      }
    };
    saveAuth();
    await onLoggedIn();
  }

  let refreshing = null;
  async function refreshTokens() {
    if (!auth || !auth.refreshToken) throw new AuthError("Please log in again.");
    if (!refreshing) {
      refreshing = identity("/token", { method: "POST", form: { grant_type: "refresh_token", refresh_token: auth.refreshToken } })
        .then((t) => {
          auth.accessToken = t.access_token;
          auth.refreshToken = t.refresh_token || auth.refreshToken;
          auth.expiresAt = Date.now() + (Number(t.expires_in) || 3600) * 1000;
          saveAuth();
        })
        .finally(() => {
          refreshing = null;
        });
    }
    return refreshing;
  }

  async function getToken() {
    if (!isLoggedIn()) return null;
    if (auth.expiresAt - Date.now() < 60_000) {
      try {
        await refreshTokens();
      } catch (e) {
        // Only a definite "no" from Identity logs the person out; being offline doesn't.
        if (!/offline/i.test(e.message)) {
          forgetLogin("Your login expired. Please log in again.");
        }
        return null;
      }
    }
    return auth.accessToken;
  }

  // ---------------------------------------------------------------------------
  // Our API (/api/state and /api/sessions)
  // ---------------------------------------------------------------------------
  async function api(path, { method = "GET", body, keepalive = false } = {}, retried = false) {
    const token = await getToken();
    if (!token) throw Object.assign(new Error("Not logged in."), { status: 401 });
    let res;
    try {
      res = await fetch(path, {
        method,
        keepalive,
        headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      throw Object.assign(new Error("offline"), { status: 0 });
    }
    if (res.status === 401 && !retried) {
      try {
        await refreshTokens();
        return api(path, { method, body, keepalive }, true);
      } catch (e) {
        forgetLogin("Your login expired. Please log in again.");
      }
    }
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    if (!res.ok && res.status !== 409) {
      throw Object.assign(new Error((data && data.error) || "Request failed."), { status: res.status });
    }
    return { status: res.status, data };
  }

  function setSyncStatus(s) {
    syncStatus = s;
    if (s === "saved") lastSyncedAt = Date.now();
    renderSyncStatus();
  }

  // Sends this device's data to the account. If another device saved first, their newer
  // copy wins and is loaded here instead.
  async function pushState({ keepalive = false } = {}) {
    if (!isLoggedIn()) return;
    clearTimeout(pushTimer);
    if (pushing) {
      // Wait for the save in flight, then save again with the latest data.
      await pushing.catch(() => {});
      if (!sync.dirty) return;
    }
    setSyncStatus("saving");
    const editsAtSend = editSeq;
    pushing = (async () => {
      try {
        const { status, data } = await api("/api/state", {
          method: "PUT",
          body: { data: state, baseVersion: sync.version },
          keepalive
        });
        if (status === 409) {
          adoptRemote(data);
          showToast("☁️ Loaded newer progress saved from another device.");
        } else {
          sync.version = data.version;
          sync.dirty = editSeq !== editsAtSend;
          saveSync();
          if (sync.dirty) schedulePush();
        }
        setSyncStatus(sync.dirty ? "saving" : "saved");
      } catch (e) {
        setSyncStatus(e.status === 0 ? "offline" : "error");
      } finally {
        pushing = null;
      }
    })();
    return pushing;
  }

  function schedulePush() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushState, PUSH_DELAY_MS);
  }

  function adoptRemote(body) {
    if (!body || !body.state) return;
    sync.version = body.version;
    sync.dirty = false;
    saveSync();
    applyRemoteState(body.state);
  }

  // Loads the account's data. Decides between this device's copy and the account's:
  // - account has nothing yet  -> upload this device's progress (a guest signing up)
  // - account has a newer copy -> load it
  // - same version, edits here -> upload them
  async function pullState({ force = false } = {}) {
    if (!isLoggedIn()) return;
    if (!force && Date.now() - lastPullAt < PULL_MIN_GAP_MS) return;
    lastPullAt = Date.now();
    setSyncStatus("saving");
    try {
      const { data } = await api("/api/state");
      if (!data.state) {
        sync.version = 0;
        sync.dirty = true;
        saveSync();
        await pushState();
        return;
      }
      if (data.version !== sync.version) {
        const firstSyncOnThisDevice = sync.version === 0;
        adoptRemote(data);
        if (firstSyncOnThisDevice) showToast("☁️ Loaded your saved progress from your account.");
      } else if (sync.dirty) {
        await pushState();
        return;
      }
      setSyncStatus("saved");
    } catch (e) {
      setSyncStatus(e.status === 0 ? "offline" : "error");
    }
  }

  // Uploads sessions recorded on this device that the account doesn't have yet.
  async function uploadSessions() {
    if (!isLoggedIn() || sessions.pending.length === 0) return;
    const pendingSet = new Set(sessions.pending);
    const batch = sessions.history.filter((s) => pendingSet.has(s.id)).slice(0, 200);
    // Pending ids whose session fell out of the history can't be sent: drop them.
    if (batch.length === 0) {
      sessions.pending = [];
      saveSessions();
      return;
    }
    try {
      const { data } = await api("/api/sessions", { method: "POST", body: { sessions: batch } });
      const done = new Set([...(data.accepted || []), ...(data.rejected || [])]);
      sessions.pending = sessions.pending.filter((id) => !done.has(id));
      saveSessions();
      if (sessions.pending.length > 0) await uploadSessions();
      else refreshStats();
    } catch (e) {
      // Kept as pending; tried again on the next session, log in or app start.
    }
  }

  // ---------------------------------------------------------------------------
  // Logging in and out
  // ---------------------------------------------------------------------------
  async function onLoggedIn() {
    // A different account than this device last synced with starts from scratch.
    if (sync.userId !== auth.user.id) {
      sync = { userId: auth.user.id, version: 0, dirty: true };
      saveSync();
    }
    renderAccount();
    await pullState({ force: true });
    await uploadSessions();
    refreshStats();
  }

  // Clears the login on this device. The data on this device is reset too, so the next
  // person to use it doesn't see this account's tasks and notes; it's all in the account.
  function forgetLogin(message, { clearDevice = false } = {}) {
    auth = null;
    saveAuth();
    if (clearDevice) {
      sync = { userId: null, version: 0, dirty: false };
      saveSync();
      sessions = { history: [], pending: [] };
      saveSessions();
      applyRemoteState({});
      $("authEmail").value = "";
      $("authName").value = "";
    }
    setSyncStatus("idle");
    renderAccount();
    refreshStats();
    if (message) showToast(message);
  }

  async function logout() {
    const token = auth && auth.accessToken;
    // Save anything not yet uploaded before the device is cleared.
    if (sync.dirty) await pushState();
    await uploadSessions();
    if (sync.dirty || sessions.pending.length > 0) {
      const ok = confirm("Some progress hasn't reached your account yet (you may be offline). Log out anyway and lose it on this device?");
      if (!ok) return;
    }
    if (token) identity("/logout", { method: "POST", token }).catch(() => {});
    forgetLogin("👋 Logged out. Your progress is safe in your account.", { clearDevice: true });
  }

  // Handles the links Netlify Identity emails out (confirm email, reset password) and
  // the return trip from Google, which all arrive as a #hash on this page.
  // Returns true when it logged someone in (which already loads their data).
  async function handleAuthRedirect() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    if (!hash) return false;
    const params = new URLSearchParams(hash);
    const known = ["confirmation_token", "recovery_token", "invite_token", "email_change_token", "access_token", "error", "error_description"];
    if (!known.some((k) => params.has(k))) return false;
    history.replaceState(null, "", window.location.pathname + window.location.search);

    try {
      if (params.get("error_description") || params.get("error")) {
        throw new AuthError(params.get("error_description") || "Login was cancelled.");
      }
      if (params.has("access_token")) {
        await startSession({
          access_token: params.get("access_token"),
          refresh_token: params.get("refresh_token"),
          expires_in: params.get("expires_in")
        });
        showToast(`✅ Logged in as ${auth.user.email}`);
      } else if (params.has("confirmation_token")) {
        const tokens = await identity("/verify", { method: "POST", json: { type: "signup", token: params.get("confirmation_token") } });
        await startSession(tokens);
        showToast("✅ Email confirmed. You're logged in!");
      } else if (params.has("recovery_token")) {
        const tokens = await identity("/verify", { method: "POST", json: { type: "recovery", token: params.get("recovery_token") } });
        await startSession(tokens);
        showResetPassword();
      } else if (params.has("invite_token")) {
        showToast("Invitations aren't used on this site. Please sign up instead.");
      }
    } catch (e) {
      openAccount();
      showAuthMessage(e.message, true);
    }
    return isLoggedIn();
  }

  // ---------------------------------------------------------------------------
  // Focus session history and stats
  // ---------------------------------------------------------------------------
  function recordSession(s) {
    const entry = { id: uuid(), ...s };
    sessions.history.unshift(entry);
    if (sessions.history.length > HISTORY_MAX) sessions.history.length = HISTORY_MAX;
    sessions.pending.push(entry.id);
    saveSessions();
    if (isLoggedIn()) uploadSessions();
    else refreshStats();
  }

  const timeZone = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch (e) {
      return "UTC";
    }
  })();

  function localDay(date) {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  }
  function shiftDay(day, delta) {
    const d = new Date(`${day}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  // Same numbers the server computes, from this device's history (used for guests).
  function localStats() {
    const focus = sessions.history.filter((s) => s.mode === "focus" || s.mode === "deep");
    const byDay = new Map();
    focus.forEach((s) => {
      const day = localDay(new Date(s.startedAt));
      const d = byDay.get(day) || { focusSecs: 0, sessions: 0 };
      d.focusSecs += s.focusedSecs;
      d.sessions += 1;
      byDay.set(day, d);
    });
    const today = localDay(new Date());
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const day = shiftDay(today, -i);
      last7.push({ day, focusSecs: (byDay.get(day) || {}).focusSecs || 0 });
    }
    let streak = 0;
    let cursor = ((byDay.get(today) || {}).focusSecs || 0) >= STREAK_MIN_SECS ? today : shiftDay(today, -1);
    while (((byDay.get(cursor) || {}).focusSecs || 0) >= STREAK_MIN_SECS) {
      streak++;
      cursor = shiftDay(cursor, -1);
    }
    return {
      totals: {
        sessions: focus.length,
        completed: focus.filter((s) => s.completed).length,
        focusSecs: focus.reduce((a, s) => a + s.focusedSecs, 0)
      },
      today: byDay.get(today) || { focusSecs: 0, sessions: 0 },
      last7,
      streakDays: streak,
      recent: [...sessions.history].sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt)).slice(0, 10)
    };
  }

  let statsRequest = 0;
  async function refreshStats() {
    if ($("accountModal").classList.contains("hidden")) return;
    const req = ++statsRequest;
    if (!isLoggedIn()) {
      renderStats(localStats(), "On this device");
      return;
    }
    // Show this device's numbers right away, then the account's once they arrive.
    renderStats(localStats(), "Loading your account…");
    try {
      const { data } = await api(`/api/sessions?tz=${encodeURIComponent(timeZone)}`);
      if (req === statsRequest) renderStats(data, "All your devices");
    } catch (e) {
      if (req === statsRequest) renderStats(localStats(), "On this device (offline)");
    }
  }

  function formatDuration(secs) {
    const h = Math.floor(secs / 3600);
    const m = Math.round((secs % 3600) / 60);
    if (h === 0) return `${m}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  const MODE_LABELS = { focus: "Focus", deep: "Deep focus", break: "Short break", long: "Long break" };

  function renderStats(s, source) {
    $("statsSource").textContent = source;
    $("statTotalTime").textContent = formatDuration(s.totals.focusSecs);
    $("statToday").textContent = formatDuration(s.today.focusSecs);
    $("statSessions").textContent = s.totals.sessions;
    $("statCompleted").textContent = s.totals.completed;
    $("statStreak").textContent = s.streakDays;

    const week = $("statWeek");
    week.innerHTML = "";
    const max = Math.max(...s.last7.map((d) => d.focusSecs), 60);
    const labels = [];
    s.last7.forEach((d, i) => {
      const date = new Date(`${d.day}T12:00:00Z`);
      const dayName = i === 6 ? "Today" : date.toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" });
      const pct = d.focusSecs > 0 ? Math.max(6, Math.round((d.focusSecs / max) * 100)) : 0;
      labels.push(`${dayName}: ${formatDuration(d.focusSecs)}`);
      const col = document.createElement("div");
      col.className = "flex-1 h-full flex flex-col items-center justify-end gap-1 min-w-0";
      col.title = `${dayName}: ${formatDuration(d.focusSecs)}`;
      col.innerHTML = `
        <div class="w-full rounded-md ${i === 6 ? "bg-gradient-to-t from-emerald-500 to-amber-300" : "bg-amber-400/70"}" style="height:${pct}%"></div>
        <div class="w-full h-0.5 rounded bg-amber-200/15"></div>
        <span class="text-[9px] font-mono-tech text-amber-200/60 truncate">${escapeHtml(i === 6 ? "Today" : dayName)}</span>`;
      week.appendChild(col);
    });
    week.setAttribute("aria-label", `Focus time, last 7 days. ${labels.join(", ")}`);

    const list = $("statRecent");
    list.innerHTML = "";
    if (!s.recent.length) {
      list.innerHTML = `<li class="text-amber-200/55">No sessions yet. Start the timer and your sessions will show up here.</li>`;
      return;
    }
    s.recent.forEach((r) => {
      const li = document.createElement("li");
      li.className = "flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/5";
      const when = new Date(r.startedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      li.innerHTML = `
        <span class="truncate text-amber-50">${escapeHtml(MODE_LABELS[r.mode] || r.mode)} · ${formatDuration(r.focusedSecs)}</span>
        <span class="shrink-0 text-amber-200/55">${r.completed ? "✓" : "stopped"} · ${escapeHtml(when)}</span>`;
      list.appendChild(li);
    });
  }

  // ---------------------------------------------------------------------------
  // Account popup UI
  // ---------------------------------------------------------------------------
  function showAuthMessage(msg, isError) {
    const el = $("authMessage");
    el.textContent = msg || "";
    el.classList.toggle("hidden", !msg);
    el.classList.toggle("text-rose-300", !!isError);
    el.classList.toggle("text-emerald-300", !isError);
  }

  function setAuthTab(tab) {
    authTab = tab;
    document.querySelectorAll(".auth-tab-btn").forEach((b) => {
      const on = b.dataset.authTab === tab || (tab === "forgot" && b.dataset.authTab === "login");
      b.classList.toggle("bg-emerald-500/25", on);
      b.classList.toggle("text-emerald-200", on);
      b.classList.toggle("border-emerald-400/40", on);
      b.classList.toggle("text-amber-100/70", !on);
      b.classList.toggle("border-transparent", !on);
      b.setAttribute("aria-selected", String(on));
    });
    const signup = tab === "signup";
    const forgot = tab === "forgot";
    $("authNameRow").classList.toggle("hidden", !signup);
    $("authPasswordRow").classList.toggle("hidden", forgot);
    $("authPasswordHint").classList.toggle("hidden", !signup);
    $("authPassword").setAttribute("autocomplete", signup ? "new-password" : "current-password");
    $("authSubmitBtn").textContent = signup ? "Create account" : forgot ? "Email me a reset link" : "Log in";
    $("forgotPasswordBtn").classList.toggle("hidden", forgot || signup);
    $("backToLoginBtn").classList.toggle("hidden", !forgot);
    showAuthMessage("");
  }

  function renderSyncStatus() {
    const el = $("syncStatus");
    const dot = $("accountSyncDot");
    const text = {
      idle: "",
      saving: "Saving…",
      saved: "✓ Synced to your account",
      offline: "Offline. Saved here, will sync when you're back online.",
      error: "Couldn't sync just now. Saved here; will retry."
    }[syncStatus];
    el.textContent = text;
    el.classList.toggle("text-emerald-300", syncStatus === "saved" || syncStatus === "saving");
    el.classList.toggle("text-amber-300", syncStatus === "offline" || syncStatus === "error");
    dot.classList.toggle("hidden", !isLoggedIn());
    dot.classList.toggle("bg-emerald-400", syncStatus !== "offline" && syncStatus !== "error");
    dot.classList.toggle("bg-amber-400", syncStatus === "offline" || syncStatus === "error");
  }

  function renderAccount() {
    const loggedIn = isLoggedIn();
    const btn = $("accountBtn");
    if (loggedIn) {
      const label = auth.user.name || auth.user.email;
      $("accountBtnIcon").textContent = (label || "?").trim().charAt(0).toUpperCase() || "👤";
      btn.title = `Account: ${auth.user.email}`;
      btn.setAttribute("aria-label", `Account: ${auth.user.email}`);
      $("accountAvatar").textContent = $("accountBtnIcon").textContent;
      $("accountName").textContent = auth.user.name || "Your account";
      $("accountEmail").textContent = auth.user.email;
    } else {
      $("accountBtnIcon").textContent = "👤";
      btn.title = "Log in or sign up";
      btn.setAttribute("aria-label", "Account: log in or sign up");
    }
    $("accountSignedIn").classList.toggle("hidden", !loggedIn);
    $("accountTitle").lastChild.textContent = loggedIn ? " Your Account" : " Log in or Sign up";

    const unavailable = identitySettings === false;
    const resetting = !$("accountResetPassword").classList.contains("hidden");
    $("accountSignedOut").classList.toggle("hidden", loggedIn || unavailable || resetting);
    $("accountUnavailable").classList.toggle("hidden", loggedIn || !unavailable);
    $("accountUnavailable").textContent =
      "Accounts aren't available on this copy of the site. Log in on the Netlify version of the app. Your progress is still saved on this device.";
    $("googleLoginRow").classList.toggle("hidden", !(identitySettings && identitySettings.external && identitySettings.external.google));
    if (identitySettings && identitySettings.disable_signup) {
      document.querySelector('[data-auth-tab="signup"]').classList.add("hidden");
    }
    renderSyncStatus();
  }

  function showResetPassword() {
    openAccount();
    $("resetEmail").textContent = auth ? auth.user.email : "";
    $("accountResetPassword").classList.remove("hidden");
    $("resetMessage").classList.add("hidden");
    renderAccount();
    $("resetPassword").focus();
  }

  function openAccount() {
    renderAccount();
    openModal("accountModal");
    refreshStats();
    if (isLoggedIn()) pullState();
  }

  async function onAuthSubmit(e) {
    e.preventDefault();
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    const name = $("authName").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showAuthMessage("Please enter a valid email address.", true);
    if (authTab !== "forgot" && password.length < (authTab === "signup" ? 8 : 1)) {
      return showAuthMessage(authTab === "signup" ? "Please use at least 8 characters for your password." : "Please enter your password.", true);
    }

    const submit = $("authSubmitBtn");
    submit.disabled = true;
    showAuthMessage("");
    try {
      if (authTab === "forgot") {
        await identity("/recover", { method: "POST", json: { email } });
        showAuthMessage("If that email has an account, a reset link is on its way. Check your inbox.", false);
        return;
      }
      if (authTab === "signup") {
        const user = await identity("/signup", { method: "POST", json: { email, password, data: { full_name: name } } });
        // When email confirmation is required, the account can't log in until the link is clicked.
        if (!user.confirmed_at && !(identitySettings && identitySettings.autoconfirm)) {
          showAuthMessage(`Almost there! We sent a confirmation link to ${email}. Open it on this device to finish signing up.`, false);
          return;
        }
      }
      const tokens = await identity("/token", { method: "POST", form: { grant_type: "password", username: email, password } });
      $("authPassword").value = "";
      await startSession(tokens);
      showToast(authTab === "signup" ? "🎉 Account created. Your progress is now saved to it!" : `✅ Welcome back, ${auth.user.name || auth.user.email}!`);
    } catch (err) {
      showAuthMessage(err.message, true);
    } finally {
      submit.disabled = false;
    }
  }

  async function onResetSubmit(e) {
    e.preventDefault();
    const password = $("resetPassword").value;
    const msg = $("resetMessage");
    const show = (t, isError) => {
      msg.textContent = t;
      msg.classList.remove("hidden");
      msg.classList.toggle("text-rose-300", isError);
      msg.classList.toggle("text-emerald-300", !isError);
    };
    if (password.length < 8) return show("Please use at least 8 characters.", true);
    try {
      const token = await getToken();
      await identity("/user", { method: "PUT", json: { password }, token });
      $("resetPassword").value = "";
      $("accountResetPassword").classList.add("hidden");
      renderAccount();
      showToast("🔒 Password updated.");
    } catch (err) {
      show(err.message, true);
    }
  }

  // ---------------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------------
  $("accountBtn").addEventListener("click", openAccount);
  $("closeAccountBtn").addEventListener("click", () => closeModal("accountModal"));
  document.querySelectorAll(".auth-tab-btn").forEach((b) => b.addEventListener("click", () => setAuthTab(b.dataset.authTab)));
  $("forgotPasswordBtn").addEventListener("click", () => setAuthTab("forgot"));
  $("backToLoginBtn").addEventListener("click", () => setAuthTab("login"));
  $("authForm").addEventListener("submit", onAuthSubmit);
  $("resetPasswordForm").addEventListener("submit", onResetSubmit);
  $("logoutBtn").addEventListener("click", logout);
  $("googleLoginBtn").addEventListener("click", () => {
    window.location.href = `${IDENTITY}/authorize?provider=google`;
  });

  // Save right away when the page is hidden (tab switched, phone locked, app closed).
  document.addEventListener("visibilitychange", () => {
    if (!isLoggedIn()) return;
    if (document.hidden) {
      if (sync.dirty) pushState({ keepalive: true });
    } else {
      pullState();
      uploadSessions();
    }
  });
  window.addEventListener("online", () => {
    if (isLoggedIn()) {
      pullState({ force: true });
      uploadSessions();
    }
  });

  window.lofiAccount = {
    onLocalSave() {
      if (!isLoggedIn()) return;
      editSeq++;
      sync.dirty = true;
      saveSync();
      schedulePush();
    },
    recordSession,
    isLoggedIn,
    open: openAccount
  };

  setAuthTab("login");
  renderAccount();
  loadIdentitySettings();
  handleAuthRedirect().then((justLoggedIn) => {
    if (!justLoggedIn && isLoggedIn()) {
      pullState({ force: true });
      uploadSessions();
    }
  });
})();
