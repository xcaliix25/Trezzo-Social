<template>
  <section class="frPage">
    <div class="frPage__bg"></div>

    <div class="frPage__shell">
      <header class="frHero">
        <div class="frHero__left">
          <button type="button" class="frBack" @click="goBack" title="Zpět">
            ←
          </button>

          <div class="frHero__titles">
            <h1 class="frHero__title">{{ pageTitle }}</h1>
            <p class="frHero__sub">{{ totalLabel }}</p>
          </div>
        </div>

        <button
          type="button"
          class="frRefresh"
          :disabled="busy"
          @click="refresh"
          title="Obnovit přátele"
        >
          {{ busy ? "Načítám…" : "Obnovit" }}
        </button>
      </header>

      <section class="frPanel">
        <div class="frTools">
          <label class="frSearch">
            <span class="frSearch__icon" aria-hidden="true">⌕</span>
            <input
              v-model.trim="query"
              type="search"
              class="frSearch__input"
              placeholder="Hledat mezi přáteli…"
              autocomplete="off"
            />
          </label>
        </div>

        <div v-if="err" class="frError">
          {{ err }}
        </div>

        <div v-if="busy && !friends.length" class="frState">
          Načítám seznam přátel…
        </div>

        <div v-else-if="!filteredFriends.length" class="frState">
          <template v-if="friends.length">Nic neodpovídá hledání.</template>
          <template v-else>Zatím žádní přátelé.</template>
        </div>

        <div v-else class="frList" role="list" aria-label="Seznam přátel">
          <article
            v-for="f in filteredFriends"
            :key="f.userId"
            class="frCard"
            role="listitem"
          >
            <button
              type="button"
              class="frCard__main"
              @click="openProfile(f)"
              :title="profileTitle(f)"
            >
              <span class="frCard__avatarWrap">
                <img
                  v-if="avatarUrl(f)"
                  :src="avatarUrl(f)"
                  alt=""
                  class="frCard__avatar"
                />
                <span v-else class="frCard__avatar frCard__avatar--fallback">
                  {{ initials(f) }}
                </span>

                <span
                  v-if="f.isOnline === true"
                  class="frCard__presence"
                  aria-label="Online"
                  title="Online"
                ></span>
              </span>

              <span class="frCard__meta">
                <strong class="frCard__name">{{ friendName(f) }}</strong>
                <span v-if="friendHandle(f)" class="frCard__handle">
                  @{{ friendHandle(f) }}
                </span>
                <span v-else class="frCard__handle frCard__handle--muted">
                  bez veřejného @handle
                </span>
              </span>
            </button>

            <div class="frCard__actions">
              <button
                type="button"
                class="frMsgBtn"
                :disabled="busy"
                @click="openMessage(f)"
                title="Napsat zprávu"
              >
                💬 Zpráva
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

const router = useRouter();
const route = useRoute();

const busy = ref(false);
const err = ref("");
const query = ref("");
const friends = ref([]);
const suggestions = ref([]);
const _timer = ref(null);

const requestedUserId = computed(() =>
  String(route?.query?.uid || "").trim(),
);

const isForeignFriendsView = computed(() => !!requestedUserId.value);

const friendsApiPath = computed(() => {
  const uid = requestedUserId.value;
  if (uid) return "/api/users/" + encodeURIComponent(uid) + "/friends?limit=500&includeProfiles=1";
  return "/api/me/friends?limit=500&includeProfiles=1";
});

const pageTitle = computed(() =>
  isForeignFriendsView.value ? "Přátelé uživatele" : "Moji přátelé",
);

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

function normalizeFriend(id, profilesById = {}) {
  const key = String(id || "").trim();
  const p = profilesById?.[key] || {};

  return {
    id: key,
    userId: key,
    displayName:
      p.displayName || p.name || p.username || p.handle || "Uživatel",
    handle: String(p.handle || p.username || "").trim(),
    avatarUrl: String(
      p.avatarUrl || p.photoUrl || p.profilePhoto || p.avatar || "",
    ).trim(),
    bio: p.bio || null,
    website: p.website || null,
    isVerified: !!p.isVerified,
    isOnline:
      typeof p.isOnline === "boolean"
        ? p.isOnline
        : typeof p.online === "boolean"
          ? p.online
          : null,
  };
}

function normalizeSuggestion(item) {
  const key = String(item?.userId || item?.id || "").trim();
  return {
    id: key,
    userId: key,
    displayName:
      item?.displayName || item?.name || item?.username || item?.handle || "Uživatel",
    handle: String(item?.handle || item?.username || "").trim(),
    avatarUrl: String(
      item?.avatarUrl || item?.photoUrl || item?.profilePhoto || item?.avatar || "",
    ).trim(),
    bio: item?.bio || null,
    website: item?.website || null,
    isVerified: !!item?.isVerified,
    isOnline:
      typeof item?.isOnline === "boolean"
        ? item.isOnline
        : typeof item?.online === "boolean"
          ? item.online
          : null,
    mutualFriends: Number(item?.mutualFriends || 0),
    mutualFollow: !!item?.mutualFollow,
    reason: String(item?.reason || "Doporučeno").trim() || "Doporučeno",
  };
}

function avatarUrl(f) {
  const s = String(f?.avatarUrl || "").trim();
  if (!s) return "";
  if (s.startsWith("data:")) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("uploads/")) return "/" + s;
  return s;
}

function friendName(f) {
  return String(
    f?.displayName || f?.name || f?.username || f?.handle || "Uživatel",
  ).trim();
}

function friendHandle(f) {
  return String(f?.handle || f?.username || "").trim();
}

function initials(f) {
  return friendName(f).slice(0, 2).toUpperCase();
}

function profileTitle(f) {
  const h = friendHandle(f);
  return h ? `Otevřít profil @${h}` : "Profil nemá veřejný @handle";
}

function openProfile(f) {
  const h = friendHandle(f);
  if (!h) {
    err.value = "Profil nemá veřejný @handle, nelze otevřít.";
    return;
  }
  err.value = "";
  router.push({ path: "/u/" + encodeURIComponent(h) }).catch(() => {});
}

async function openMessage(f) {
  try {
    const key = String(f?.userId || f?.id || "").trim();
    if (!key) return;

    err.value = "";
    busy.value = true;

    const out = await api("/api/chat/conversations/open", {
      method: "POST",
      body: JSON.stringify({ recipientId: key }),
    });

    const cid = String(
      out?.conversation?._id ||
        out?.conversation?.id ||
        out?.item?._id ||
        out?.item?.id ||
        "",
    ).trim();

    if (!cid) throw new Error("CHAT_OPEN_NO_CONVERSATION_ID");

    router.push({ path: "/messenger", query: { cid } }).catch(() => {});
  } catch (e) {
    err.value = "Open chat failed: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

async function refresh() {
  err.value = "";
  busy.value = true;
  try {
    const friendsReq = api(friendsApiPath.value);
    const suggestionsReq = isForeignFriendsView.value
      ? Promise.resolve({ items: [] })
      : api("/api/me/suggestions/people?limit=20");

    const [fri, sug] = await Promise.all([
      friendsReq,
      suggestionsReq,
    ]);

    const ids = Array.isArray(fri?.items) ? fri.items : [];
    const profilesById =
      fri &&
      typeof fri === "object" &&
      fri.profilesById &&
      typeof fri.profilesById === "object"
        ? fri.profilesById
        : {};

    friends.value = ids.map((id) => normalizeFriend(id, profilesById));

    suggestions.value = (Array.isArray(sug?.items) ? sug.items : [])
      .map((item) => normalizeSuggestion(item))
      .filter((item) => {
        const id = String(item?.userId || item?.id || "").trim();
        if (!id) return false;
        return !(Array.isArray(friends.value) ? friends.value : []).some(
          (x) => String(x?.userId || x?.id || "").trim() === id,
        );
      });
  } catch (e) {
    err.value = "Friends API error: " + (e?.message || "unknown_error");
  } finally {
    busy.value = false;
  }
}

const filteredFriends = computed(() => {
  const q = String(query.value || "").trim().toLowerCase();
  const list = Array.isArray(friends.value) ? friends.value : [];
  if (!q) return list;

  return list.filter((f) => {
    const hay = [
      friendName(f),
      friendHandle(f),
      String(f?.bio || ""),
      String(f?.website || ""),
    ]
      .join(" ")
      .toLowerCase();

    return hay.includes(q);
  });
});

const totalCount = computed(() =>
  Array.isArray(friends.value) ? friends.value.length : 0,
);

const onlineCount = computed(() =>
  (Array.isArray(friends.value) ? friends.value : []).filter(
    (x) => x?.isOnline === true,
  ).length,
);

const totalLabel = computed(() => {
  if (onlineCount.value > 0) return `${totalCount.value} přátel · ${onlineCount.value} online`;
  return `${totalCount.value} přátel`;
});

function goBack() {
  router.back();
}

onMounted(() => {
  refresh();
  _timer.value = setInterval(() => {
    if (!busy.value) refresh();
  }, 30000);
});

watch(
  () => requestedUserId.value,
  () => {
    if (!busy.value) refresh();
  },
);

onBeforeUnmount(() => {
  try {
    if (_timer.value) clearInterval(_timer.value);
  } catch {}
  _timer.value = null;
});
</script>

<style scoped>
.frPage {
  position: relative;
  min-height: 100vh;
  color: #eef2ff;
  overflow: hidden;
}

.frPage__bg {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.22), transparent 30%),
    radial-gradient(circle at top right, rgba(168, 85, 247, 0.18), transparent 28%),
    linear-gradient(180deg, #07111f 0%, #0b1220 48%, #111827 100%);
  pointer-events: none;
}

.frPage__shell {
  position: relative;
  z-index: 1;
  width: min(1100px, calc(100% - 24px));
  margin: 0 auto;
  padding: 22px 0 40px;
}

.frHero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.frHero__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.frBack {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 900;
}

.frHero__title {
  margin: 0;
  font-size: clamp(1.4rem, 2vw, 2rem);
  line-height: 1.05;
}

.frHero__sub {
  margin: 4px 0 0;
  color: rgba(226, 232, 240, 0.75);
  font-size: 0.95rem;
}

.frRefresh {
  min-height: 42px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(129, 140, 248, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  font-weight: 800;
  cursor: pointer;
}

.frPanel {
  border-radius: 28px;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background:
    linear-gradient(180deg, rgba(96, 165, 250, 0.06), rgba(168, 85, 247, 0.05)),
    rgba(10, 14, 25, 0.86);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(18px);
}

.frTools {
  margin-bottom: 14px;
}

.frSearch {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 14px;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(255, 255, 255, 0.05);
}

.frSearch__input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #f8fafc;
  font: inherit;
}

.frSearch__input::placeholder {
  color: rgba(226, 232, 240, 0.54);
}

.frError {
  margin-bottom: 14px;
  padding: 10px 12px;
  border-radius: 16px;
  background: rgba(127, 29, 29, 0.34);
  border: 1px solid rgba(248, 113, 113, 0.22);
  color: #fecaca;
}

.frState {
  padding: 14px 6px;
  color: rgba(226, 232, 240, 0.72);
}

.frList {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.frCard {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border-radius: 20px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(255, 255, 255, 0.04);
}

.frCard__main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  padding: 0;
}

.frCard__avatarWrap {
  position: relative;
  flex: 0 0 auto;
}

.frCard__avatar {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  object-fit: cover;
  display: block;
  border: 2px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
}

.frCard__avatar--fallback {
  display: grid;
  place-items: center;
  font-weight: 900;
}

.frCard__presence {
  position: absolute;
  right: 1px;
  bottom: 1px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #22c55e;
  border: 2px solid rgba(10, 14, 25, 0.95);
}

.frCard__meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.frCard__name {
  font-size: 0.98rem;
  line-height: 1.2;
}

.frCard__handle {
  color: rgba(191, 219, 254, 0.84);
  font-size: 0.88rem;
}

.frCard__handle--muted {
  color: rgba(226, 232, 240, 0.48);
}

.frCard__actions {
  flex: 0 0 auto;
}

.frMsgBtn {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(96, 165, 250, 0.3);
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.28), rgba(124, 58, 237, 0.22));
  color: #eff6ff;
  font-weight: 800;
  cursor: pointer;
}

@media (max-width: 760px) {
  .frPage__shell {
    width: min(100%, calc(100% - 16px));
    padding-top: 16px;
  }

  .frHero {
    align-items: flex-start;
    flex-direction: column;
  }

  .frHero__left {
    width: 100%;
  }

  .frPanel {
    padding: 14px;
    border-radius: 22px;
  }

  .frCard {
    align-items: flex-start;
    flex-direction: column;
  }

  .frCard__actions {
    width: 100%;
  }

  .frMsgBtn {
    width: 100%;
  }
}
</style>
