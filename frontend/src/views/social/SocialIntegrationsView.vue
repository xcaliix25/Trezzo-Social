<template>
  <main class="tsi">
    <section class="tsi__hero">
      <div>
        <p class="tsi__kicker">🌍 Trezzo Social Publisher</p>
        <h1>Propojené sociální sítě</h1>
        <p>
          Připoj externí aplikace a připrav Trezzo na publikování obsahu jedním klikem
          napříč platformami.
        </p>
      </div>

      <button type="button" class="tsi__ghost" @click="reload" :disabled="loading">
        {{ loading ? "Načítám…" : "Obnovit" }}
      </button>
    </section>

    <section v-if="error" class="tsi__alert">
      {{ error }}
    </section>

    <section class="tsi__grid">
      <article
        v-for="provider in providers"
        :key="provider.key"
        class="tsi__card"
        :class="{ 'is-connected': !!connectedByProvider[provider.key] }"
      >
        <div class="tsi__providerTop">
          <div class="tsi__icon">{{ provider.icon }}</div>
          <div>
            <h2>{{ provider.label }}</h2>
            <p>{{ provider.description }}</p>
          </div>
        </div>

        <div v-if="connectedByProvider[provider.key]" class="tsi__connected">
          <strong>
            {{ connectedByProvider[provider.key].providerAccountName || provider.label }}
          </strong>
          <span>
            @{{ connectedByProvider[provider.key].providerUsername || "connected" }}
          </span>
          <small>Stav: {{ connectedByProvider[provider.key].status }}</small>
        </div>

        <div v-else class="tsi__empty">
          Zatím nepřipojeno. Připojení používá OAuth flow.
        </div>

        <div class="tsi__actions">
          <button
            v-if="!connectedByProvider[provider.key]"
            type="button"
            class="tsi__btn tsi__btn--primary"
            :disabled="busyProvider === provider.key"
            @click="startOAuth(provider)"
          >
            {{ busyProvider === provider.key ? "Připojuji…" : "Připojit" }}
          </button>

          <button
            v-else
            type="button"
            class="tsi__btn"
            :disabled="busyProvider === provider.key"
            @click="disconnect(connectedByProvider[provider.key])"
          >
            {{ busyProvider === provider.key ? "Odpojuji…" : "Odpojit" }}
          </button>
        </div>
      </article>
    </section>

    <section class="tsi__panel">
      <div class="tsi__panelHead">
        <div>
          <p class="tsi__kicker">📤 Publish queue</p>
          <h2>Poslední publikační úlohy</h2>
        </div>

        <button type="button" class="tsi__ghost" @click="createDemoJob" :disabled="creatingJob">
          {{ creatingJob ? "Vytvářím…" : "Vytvořit test job" }}
        </button>
      </div>

      <div v-if="!jobs.length" class="tsi__emptyList">
        Zatím tu nejsou žádné publikační úlohy.
      </div>

      <div v-else class="tsi__jobs">
        <article v-for="job in jobs" :key="job.id" class="tsi__job">
          <div>
            <strong>{{ job.title || job.entityType }}</strong>
            <span>{{ job.entityType }} · {{ job.entityId }}</span>
          </div>
          <em>{{ job.status }}</em>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import {
  socialIntegrationsApi,
  SOCIAL_PROVIDER_ICONS,
  SOCIAL_PROVIDER_LABELS,
} from "@/lib/api/socialIntegrationsApi";

const loading = ref(false);
const creatingJob = ref(false);
const busyProvider = ref("");
const error = ref("");
const integrations = ref([]);
const jobs = ref([]);

const providers = [
  {
    key: "facebook",
    label: SOCIAL_PROVIDER_LABELS.facebook,
    icon: SOCIAL_PROVIDER_ICONS.facebook,
    description: "Facebook stránky, skupiny a veřejné sdílení obsahu.",
  },
  {
    key: "instagram",
    label: SOCIAL_PROVIDER_LABELS.instagram,
    icon: SOCIAL_PROVIDER_ICONS.instagram,
    description: "Instagram obsah přes Meta publisher architekturu.",
  },
  {
    key: "linkedin",
    label: SOCIAL_PROVIDER_LABELS.linkedin,
    icon: SOCIAL_PROVIDER_ICONS.linkedin,
    description: "Pracovní obsah, služby, články a B2B prezentace.",
  },
  {
    key: "x",
    label: SOCIAL_PROVIDER_LABELS.x,
    icon: SOCIAL_PROVIDER_ICONS.x,
    description: "Rychlé veřejné posty, launch oznámení a novinky.",
  },
  {
    key: "tiktok",
    label: SOCIAL_PROVIDER_LABELS.tiktok,
    icon: SOCIAL_PROVIDER_ICONS.tiktok,
    description: "Video-first distribuce pro Flixy a produktový obsah.",
  },
  {
    key: "youtube",
    label: SOCIAL_PROVIDER_LABELS.youtube,
    icon: SOCIAL_PROVIDER_ICONS.youtube,
    description: "Video publikace a budoucí kanálová distribuce.",
  },
];

const connectedByProvider = computed(() => {
  const map = {};
  for (const item of integrations.value || []) {
    if (!item?.provider) continue;
    if (item.status === "revoked" || item.status === "disabled") continue;
    map[item.provider] = item;
  }
  return map;
});

async function reload() {
  loading.value = true;
  error.value = "";

  try {
    const [listRes, jobsRes] = await Promise.all([
      socialIntegrationsApi.list(),
      socialIntegrationsApi.listPublishJobs(),
    ]);

    integrations.value = Array.isArray(listRes?.data) ? listRes.data : [];
    jobs.value = Array.isArray(jobsRes?.data) ? jobsRes.data : [];
  } catch (err) {
    error.value = err?.message || "Nepodařilo se načíst propojené účty.";
  } finally {
    loading.value = false;
  }
}

/* TM_SOCIAL_OAUTH_START_VIEW_V1 */
async function startOAuth(provider) {
  busyProvider.value = provider.key;
  error.value = "";

  try {
    const res = await socialIntegrationsApi.startOAuth(provider.key);

    const authorizeUrl = String(
      res?.data?.authorizeUrl || ""
    ).trim();

    if (!authorizeUrl) {
      error.value = "OAuth endpoint nevrátil authorize URL.";
      return;
    }

    window.location.href = authorizeUrl;
  } catch (err) {
    error.value =
      err?.message || "OAuth propojení se nepovedlo.";
  } finally {
    busyProvider.value = "";
  }
}
/* /TM_SOCIAL_OAUTH_START_VIEW_V1 */

async function disconnect(item) {
  if (!item?.id) return;

  busyProvider.value = item.provider;
  error.value = "";

  try {
    await socialIntegrationsApi.disconnect(item.id);
    await reload();
  } catch (err) {
    error.value = err?.message || "Odpojení se nepovedlo.";
  } finally {
    busyProvider.value = "";
  }
}

async function createDemoJob() {
  creatingJob.value = true;
  error.value = "";

  try {
    const activeProviders = Object.keys(connectedByProvider.value);
    const targets = activeProviders.length ? activeProviders : ["facebook", "linkedin"];

    await socialIntegrationsApi.createPublishJob({
      entityType: "post",
      entityId: `demo_${Date.now()}`,
      sourceUrl: "https://trezzo.cz/social/feed",
      title: "Test publikace z Trezzo",
      text: "Trezzo připravuje cross-posting do propojených sociálních sítí.",
      description: "Testovací publish job pro Social Publisher.",
      imageUrl: "/trezzo_logo.png",
      hashtags: ["trezzo", "socialpublisher"],
      targets: targets.map((provider) => ({ provider })),
      meta: { source: "SocialIntegrationsView" },
    });

    await reload();
  } catch (err) {
    error.value = err?.message || "Nepodařilo se vytvořit publikační úlohu.";
  } finally {
    creatingJob.value = false;
  }
}

onMounted(() => {
  reload();
});
</script>

<style scoped>
.tsi {
  min-height: 100vh;
  padding: clamp(18px, 4vw, 44px);
  color: #0f172a;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), transparent 34%),
    linear-gradient(180deg, #f8fafc, #eef2ff);
}

.tsi__hero,
.tsi__panel {
  max-width: 1180px;
  margin: 0 auto 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 34px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.09);
}

.tsi__hero {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  padding: clamp(24px, 4vw, 42px);
}

.tsi__kicker {
  margin: 0 0 8px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 950;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.tsi h1,
.tsi h2 {
  margin: 0;
  letter-spacing: -0.055em;
}

.tsi h1 {
  font-size: clamp(34px, 6vw, 70px);
}

.tsi h2 {
  font-size: 22px;
}

.tsi p {
  color: #64748b;
  line-height: 1.55;
}

.tsi__ghost,
.tsi__btn {
  border: 0;
  border-radius: 999px;
  padding: 12px 18px;
  font-weight: 900;
  cursor: pointer;
}

.tsi__ghost {
  align-self: flex-start;
  background: #e2e8f0;
  color: #0f172a;
}

.tsi__grid {
  max-width: 1180px;
  margin: 0 auto 22px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.tsi__card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 280px;
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 18px 52px rgba(15, 23, 42, 0.08);
}

.tsi__card.is-connected {
  border-color: rgba(34, 197, 94, 0.36);
}

.tsi__providerTop {
  display: flex;
  gap: 14px;
}

.tsi__icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: #0f172a;
  color: #fff;
  font-size: 18px;
  font-weight: 950;
}

.tsi__providerTop p {
  margin: 6px 0 0;
}

.tsi__connected,
.tsi__empty {
  margin-top: auto;
  padding: 14px;
  border-radius: 20px;
  background: #f1f5f9;
}

.tsi__connected {
  display: grid;
  gap: 4px;
}

.tsi__connected span,
.tsi__connected small,
.tsi__empty {
  color: #64748b;
}

.tsi__actions {
  display: flex;
}

.tsi__btn {
  width: 100%;
  background: #e2e8f0;
  color: #0f172a;
}

.tsi__btn--primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
}

.tsi__alert {
  max-width: 1180px;
  margin: 0 auto 18px;
  padding: 14px 18px;
  border-radius: 20px;
  background: #fee2e2;
  color: #991b1b;
  font-weight: 800;
}

.tsi__panel {
  padding: 24px;
}

.tsi__panelHead {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.tsi__emptyList {
  padding: 24px;
  border-radius: 22px;
  background: #f8fafc;
  color: #64748b;
}

.tsi__jobs {
  display: grid;
  gap: 10px;
}

.tsi__job {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 20px;
  background: #f8fafc;
}

.tsi__job div {
  display: grid;
  gap: 3px;
}

.tsi__job span {
  color: #64748b;
}

.tsi__job em {
  color: #2563eb;
  font-style: normal;
  font-weight: 900;
}

@media (max-width: 900px) {
  .tsi__hero,
  .tsi__panelHead {
    flex-direction: column;
  }

  .tsi__grid {
    grid-template-columns: 1fr;
  }
}
</style>
