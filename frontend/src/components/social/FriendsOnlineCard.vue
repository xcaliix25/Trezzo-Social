<template>
  <section
    class="foCard"
    data-tm-friends-online-card-v1="1"
    role="button"
    tabindex="0"
    :title="openTitle"
    @click="goToFriends"
    @keydown.enter.prevent="goToFriends"
    @keydown.space.prevent="goToFriends"
  >
    <header class="foCard__head">
      <div class="foCard__titles">
        <h3 class="foCard__title">Přátelé</h3>
        <p class="foCard__sub">
          {{ totalLabel }}
        </p>
      </div>

      <button
        type="button"
        class="foCard__openBtn"
        :disabled="busy"
        @click.stop="goToFriends"
        title="Otevřít seznam přátel"
      >
        Otevřít
      </button>
    </header>

    <div v-if="err" class="foCard__error">
      {{ err }}
    </div>

    <div v-else-if="busy && !friends.length" class="foCard__state">
      Načítám přátele…
    </div>

    <div v-else class="foCard__body">
      <div class="foCard__preview">
        <span
          v-for="f in previewFriends"
          :key="f.userId"
          class="foPreview"
          :title="friendName(f)"
        >
          <img
            v-if="avatarUrl(f)"
            :src="avatarUrl(f)"
            alt=""
            class="foPreview__avatar"
          />
          <span v-else class="foPreview__avatar foPreview__avatar--fallback">
            {{ initials(f) }}
          </span>

          <span
            v-if="f.isOnline === true"
            class="foPreview__presence"
            aria-label="Online"
            title="Online"
          ></span>
        </span>

        <span v-if="overflowCount > 0" class="foPreview foPreview--more">
          +{{ overflowCount }}
        </span>
      </div>

      <div class="foCard__stats">
        <div class="foStat">
          <span class="foStat__label">Celkem</span>
          <strong class="foStat__value">{{ totalCount }}</strong>
        </div>

        <div class="foStat foStat--online">
          <span class="foStat__label">Online</span>
          <strong class="foStat__value">{{ onlineCount }}</strong>
        </div>
      </div>

      <div class="foCard__hint">
        Klikni a otevři plný seznam přátel
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

const props = defineProps({
  targetUserId: { type: String, default: "" },
});

const router = useRouter();

const busy = ref(false);
const err = ref("");
const friends = ref([]);
const _timer = ref(null);
const hasLoadedOnce = ref(false);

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

function initials(f) {
  return friendName(f).slice(0, 2).toUpperCase();
}

const requestedUserId = computed(() =>
  String(props?.targetUserId || "").trim(),
);

const friendsApiPath = computed(() => {
  const uid = requestedUserId.value;
  if (uid) {
    return "/api/users/" + encodeURIComponent(uid) + "/friends?limit=200&includeProfiles=1";
  }
  return "/api/me/friends?limit=200&includeProfiles=1";
});

async function refresh() {
  const initialLoad = !hasLoadedOnce.value && (!Array.isArray(friends.value) || !friends.value.length);
  err.value = "";
  if (initialLoad) busy.value = true;
  try {
    const fri = await api(friendsApiPath.value);
    const ids = Array.isArray(fri?.items) ? fri.items : [];
    const profilesById =
      fri &&
      typeof fri === "object" &&
      fri.profilesById &&
      typeof fri.profilesById === "object"
        ? fri.profilesById
        : {};

    friends.value = ids.map((id) => normalizeFriend(id, profilesById));
    hasLoadedOnce.value = true;
  } catch (e) {
    if (!hasLoadedOnce.value && (!Array.isArray(friends.value) || !friends.value.length)) {
      err.value = "Friends API error: " + (e?.message || "unknown_error");
    }
  } finally {
    busy.value = false;
  }
}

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

const previewFriends = computed(() => {
  const list = Array.isArray(friends.value) ? friends.value : [];
  return list.slice(0, 6);
});

const overflowCount = computed(() => {
  const n = totalCount.value - previewFriends.value.length;
  return n > 0 ? n : 0;
});

const openTitle = computed(() => {
  if (onlineCount.value > 0) {
    return `Otevřít přátele – ${totalCount.value} přátel, ${onlineCount.value} online`;
  }
  return `Otevřít přátele – ${totalCount.value} přátel`;
});

function goToFriends() {
  const uid = String(requestedUserId.value || "").trim();
  if (uid) {
    router.push({ path: "/friends", query: { uid } }).catch(() => {});
    return;
  }
  router.push({ path: "/friends" }).catch(() => {});
}

onMounted(() => {
  refresh();
  if (!requestedUserId.value) {
    _timer.value = setInterval(() => {
      if (!busy.value) refresh();
    }, 30000);
  }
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
.foCard {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background:
    linear-gradient(180deg, rgba(96, 165, 250, 0.08), rgba(168, 85, 247, 0.06)),
    rgba(10, 14, 25, 0.88);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
  border-radius: 24px;
  padding: 16px;
  color: #eef2ff;
  min-width: 0;
  cursor: pointer;
}

.foCard:hover {
  border-color: rgba(129, 140, 248, 0.34);
  box-shadow: 0 24px 60px rgba(37, 99, 235, 0.12);
}

.foCard:focus-visible {
  outline: 2px solid rgba(96, 165, 250, 0.9);
  outline-offset: 3px;
}

.foCard__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.foCard__titles {
  min-width: 0;
}

.foCard__title {
  margin: 0;
  font-size: 1rem;
  line-height: 1.2;
  font-weight: 900;
}

.foCard__sub {
  margin: 4px 0 0;
  font-size: 0.85rem;
  color: rgba(226, 232, 240, 0.72);
}

.foCard__openBtn {
  border: 1px solid rgba(129, 140, 248, 0.3);
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
  border-radius: 999px;
  min-height: 36px;
  padding: 0 12px;
  font-weight: 800;
  cursor: pointer;
  flex: 0 0 auto;
}

.foCard__openBtn:disabled {
  opacity: 0.6;
  cursor: default;
}

.foCard__error {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(127, 29, 29, 0.34);
  border: 1px solid rgba(248, 113, 113, 0.22);
  color: #fecaca;
  font-size: 0.86rem;
}

.foCard__state {
  margin-top: 12px;
  padding: 14px 8px;
  color: rgba(226, 232, 240, 0.72);
  font-size: 0.92rem;
}

.foCard__body {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.foCard__preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.foPreview {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.foPreview__avatar {
  width: 46px;
  height: 46px;
  border-radius: 999px;
  object-fit: cover;
  display: block;
  border: 2px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
}

.foPreview__avatar--fallback {
  display: grid;
  place-items: center;
  font-weight: 900;
  color: #f8fafc;
}

.foPreview__presence {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: #22c55e;
  border: 2px solid rgba(10, 14, 25, 0.95);
  box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.16);
}

.foPreview--more {
  min-width: 46px;
  height: 46px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: #dbeafe;
  font-weight: 900;
}

.foCard__stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.foStat {
  border-radius: 18px;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.foStat--online {
  background: linear-gradient(
    135deg,
    rgba(34, 197, 94, 0.12),
    rgba(59, 130, 246, 0.08)
  );
}

.foStat__label {
  display: block;
  font-size: 0.78rem;
  color: rgba(226, 232, 240, 0.72);
}

.foStat__value {
  display: block;
  margin-top: 4px;
  font-size: 1.1rem;
  line-height: 1.1;
}

.foCard__hint {
  font-size: 0.85rem;
  color: rgba(191, 219, 254, 0.78);
}

@media (max-width: 640px) {
  .foCard {
    padding: 14px;
    border-radius: 20px;
  }

  .foCard__head {
    gap: 10px;
  }

  .foPreview__avatar,
  .foPreview--more {
    width: 42px;
    height: 42px;
  }
}
</style>
