<template>
  <section class="ts-card ts-card--friends" data-tm-friends-panel-v1="1">
    <header class="ts-card__head ts-card__head--row">
      <h2>👥 Přátelé</h2>
      <!-- __TM_FP_PEOPLECARDS_V1__ : auto-refresh, no manual button -->
    </header>

    <!-- ERROR -->
    <div v-if="err" class="ts-muted" style="padding: 10px; color: #ffb4b4">
      {{ err }}
    </div>

    <!-- LOADING -->
    <div v-if="busy" class="ts-muted" style="padding: 10px">Načítám…</div>

    <!-- CONTENT -->
    <div v-else class="ts-friends__body">
      <!-- INCOMING -->
      <div class="ts-friends__block">
        <div class="ts-muted" style="margin-bottom: 6px">Příchozí žádosti</div>

        <div v-if="incoming.length === 0" class="ts-muted">Žádné žádosti.</div>

        <div v-for="r in incoming" :key="r.fromUserId" class="ts-friends__row">
          <!-- AVATAR -->
          <div class="ts-friends__avatar" aria-hidden="true">
            <img
              v-if="avatarUrlById(r.fromUserId, 'incoming')"
              :src="avatarUrlById(r.fromUserId, 'incoming')"
              alt=""
            />
            <span v-else>
              {{
                (incomingName(r.fromUserId) || "U").slice(0, 2).toUpperCase()
              }}
            </span>
          </div>

          <!-- META -->
          <div class="ts-friends__meta">
            <button
              type="button"
              class="ts-friends__nameBtn"
              @click="openProfileById(r.fromUserId, 'incoming')"
            >
              {{ incomingName(r.fromUserId) }}
            </button>

            <div class="ts-muted" style="font-size: 12px">
              od {{ fmtDate(r.since) }}
            </div>
          </div>

          <!-- ACTIONS -->
          <div class="ts-friends__actions">
            <button
              type="button"
              class="ts-btn ts-btn--pill ts-btn--ok"
              :disabled="busy"
              @click="accept(r.fromUserId)"
            >
              Přijmout
            </button>

            <button
              type="button"
              class="ts-btn ts-btn--pill ts-btn--ghost"
              :disabled="busy"
              @click="decline(r.fromUserId)"
            >
              Odmítnout
            </button>
          </div>
        </div>
      </div>

      <!-- FRIENDS -->
      <div class="ts-friends__block" style="margin-top: 10px">
        <div class="ts-muted" style="margin-bottom: 6px">Moji přátelé</div>

        <div v-if="friends.length === 0" class="ts-muted">
          Zatím žádní přátelé.
        </div>

        <div v-for="id in friends" :key="id" class="ts-friends__row">
          <!-- AVATAR -->
          <div class="ts-friends__avatar" aria-hidden="true">
            <img
              v-if="avatarUrlById(id, 'friends')"
              :src="avatarUrlById(id, 'friends')"
              alt=""
            />
            <span v-else>
              {{ (friendName(id) || "U").slice(0, 2).toUpperCase() }}
            </span>
          </div>

          <!-- META -->
          <div class="ts-friends__meta">
            <button
              type="button"
              class="ts-friends__nameBtn"
              @click="openProfileById(id, 'friends')"
            >
              {{ friendName(id) }}
            </button>

            <div
              v-if="friendHandle(id)"
              class="ts-muted"
              style="font-size: 12px"
            >
              {{ "@" + friendHandle(id) }}
            </div>
          </div>
        
            <div class="ts-friends__actions" data-tm="TM_FP_DIRECT_MESSAGE_BTN_V1">
              <button
                type="button"
                class="ts-btn ts-btn--pill ts-btn--primary"
                :disabled="busy"
                @click="openMessageById(id)"
              >
                💬 Napsat
              </button>
            </div>
</div>

        <!-- __TM_FP_PEOPLECARDS_V1__ : suggestions removed -->
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();

const busy = ref(false);

const firstLoad = ref(true);

const err = ref("");
const incoming = ref([]);
const suggestions = ref([]);

const friends = ref([]);
const friendsProfilesById = ref({});
const incomingProfilesById = ref({});

let _timer = null;

function apiBase() {
  const env = (
    import.meta?.env?.VITE_API_BASE ||
    import.meta?.env?.VITE_API_URL ||
    ""
  ).toString();
  return env.replace(/\/+$/, "");
}

async function api(path, opts = {}) {
  const base = apiBase();
  const url = base ? base + path : path;

  const res = await fetch(url, {
    credentials: "include",
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok) {
    const msg =
      data?.message || data?.error || data?.code || "HTTP_" + res.status;
    throw new Error(String(msg));
  }

  return data;
}

function fmtDate(d) {
  try {
    return new Date(d).toLocaleString("cs-CZ");
  } catch {
    return "";
  }
}

function _p(map, id) {
  try {
    const m = map && typeof map === "object" ? map : {};
    return m[String(id)] || null;
  } catch {
    return null;
  }
}

/**
 * Display name (může být cokoliv) – jen pro UI text.
 */
function incomingName(id) {
  const p = _p(incomingProfilesById.value, id);
  return p && (p.displayName || p.name || p.handle || p.username)
    ? p.displayName || p.name || p.handle || p.username
    : "Uživatel";
}

function friendName(id) {
  const p = _p(friendsProfilesById.value, id);
  return p && (p.displayName || p.name || p.handle || p.username)
    ? p.displayName || p.name || p.handle || p.username
    : "Uživatel";
}

/**
 * Handle pro routování musí být skutečný handle/username.
 * Nikdy NE fallback na displayName/name (to dělá NOT_FOUND).
 */
function incomingHandle(id) {
  const p = _p(incomingProfilesById.value, id);
  const h = p && (p.handle || p.username) ? p.handle || p.username : "";
  return String(h || "").trim();
}

function friendHandle(id) {
  const p = _p(friendsProfilesById.value, id);
  const h = p && (p.handle || p.username) ? p.handle || p.username : "";
  return String(h || "").trim();
}

/**
 * Bez NOT_FOUND:
 * - routuj jen pokud existuje handle/username
 * - pokud není, tak neroutuj a dej uživateli jasnou hlášku (do err)
 */
function avatarUrlById(id, which) {
  const p =
    which === "incoming"
      ? _p(incomingProfilesById.value, id)
      : _p(friendsProfilesById.value, id);

  const s = String(p?.avatarUrl || "").trim();
  if (!s) return "";
  if (s.startsWith("data:")) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("uploads/")) return "/" + s;
  return s;
}

function openProfileById(id, which) {
  try {
    const key = String(id || "");
    if (!key) return;

    const handle =
      which === "incoming" ? incomingHandle(key) : friendHandle(key);

    if (!handle) {
      err.value = "Profil nemá veřejný @handle, nelze otevřít.";
      return;
    }

    err.value = "";
    router.push({ path: "/u/" + encodeURIComponent(handle) }).catch(() => {});
  } catch (e) {
    err.value = "Open profile failed.";
  }
}


async function openMessageById(id) {
  try {
    const key = String(id || "").trim();
    if (!key) return;

    err.value = "";
    busy.value = true;

    const out = await api("/api/chat/conversations/open", {
      method: "POST",
      body: JSON.stringify({ recipientId: key }),
    });

    const cid = String(
      out?.conversation?._id || out?.conversation?.id || out?.item?._id || out?.item?.id || "",
    ).trim();

    if (!cid) {
      throw new Error("CHAT_OPEN_NO_CONVERSATION_ID");
    }

    router.push({ path: "/messenger", query: { cid } }).catch(() => {});
  } catch (e) {
    err.value = "Open chat failed: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

async function refresh() {
  err.value = "";
  const showLoading = firstLoad.value;
  if (showLoading) busy.value = true;

  try {
    const [fri, inc, sug] = await Promise.all([
      api("/api/me/friends?limit=50&includeProfiles=1"),
      api("/api/me/friends/requests/incoming?limit=20&includeProfiles=1"),
      api("/api/me/suggestions/people?limit=20"),
    ]);

    incoming.value = Array.isArray(inc?.items) ? inc.items : [];
    incomingProfilesById.value =
      inc &&
      typeof inc === "object" &&
      inc.profilesById &&
      typeof inc.profilesById === "object"
        ? inc.profilesById
        : {};

    friends.value = Array.isArray(fri?.items) ? fri.items : [];
    friendsProfilesById.value =
      fri &&
      typeof fri === "object" &&
      fri.profilesById &&
      typeof fri.profilesById === "object"
        ? fri.profilesById
        : {};

    suggestions.value = Array.isArray(sug?.items) ? sug.items : [];
  } catch (e) {
    err.value = "Friends API error: " + (e?.message || "unknown_error");
  } finally {
    if (showLoading) busy.value = false;
    firstLoad.value = false;
  }
}

async function request(userId) {
  err.value = "";
  busy.value = true;
  try {
    await api(`/api/users/${encodeURIComponent(userId)}/friends/request`, {
      method: "POST",
      body: "{}",
    });
    await refresh();
  } catch (e) {
    err.value = "Request failed: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

async function accept(userId) {
  err.value = "";
  busy.value = true;
  try {
    await api(`/api/users/${encodeURIComponent(userId)}/friends/accept`, {
      method: "POST",
      body: "{}",
    });
    await refresh();
  } catch (e) {
    err.value = "Accept failed: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

async function decline(userId) {
  err.value = "";
  busy.value = true;
  try {
    await api(`/api/users/${encodeURIComponent(userId)}/friends/decline`, {
      method: "POST",
      body: "{}",
    });
    await refresh();
  } catch (e) {
    err.value = "Decline failed: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  refresh();
  _timer = setInterval(() => {
    if (!busy.value) refresh();
  }, 20000);
});

onBeforeUnmount(() => {
  try {
    if (_timer) clearInterval(_timer);
  } catch {}
  _timer = null;
});
</script>

<style scoped>
/* TM_FRIENDSPANEL_IG_V1_CSS */
.ts-friends__body {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ts-friends__block {
  padding: 10px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.55);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.25);
  backdrop-filter: blur(10px);
}

.ts-friends__row {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.ts-friends__row:first-of-type {
  border-top: 0;
  padding-top: 2px;
}

.ts-friends__avatar {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-weight: 900;
  letter-spacing: 0.3px;
  border: 2px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
  flex: 0 0 38px;
}

.ts-friends__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ts-friends__meta {
  min-width: 0;
  flex: 1 1 auto;
}

.ts-friends__nameBtn {
  display: inline-block;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  font-weight: 900;
  font-size: 13px;
  max-width: 230px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ts-friends__nameBtn:hover {
  text-decoration: underline;
}

.ts-friends__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex: 0 0 auto;
}

.ts-btn--pill {
  border-radius: 999px;
}
.ts-btn--ghost {
  background: rgba(255, 255, 255, 0.03);
}
.ts-btn--ok {
  background: rgba(0, 255, 160, 0.12);
}

.ts-btn--primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #eff6ff;
  border: 1px solid rgba(96, 165, 250, 0.45);
}
/* /TM_FRIENDSPANEL_IG_V1_CSS */
</style>
