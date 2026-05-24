<template>
  <section class="spm-card" data-tm="TM_SOCIAL_PROFILE_MEMBERSHIP_CARD_V1">
    <button
      type="button"
      class="spm-card__head"
      :aria-expanded="open ? 'true' : 'false'"
      @click="open = !open"
    >
      <span class="spm-card__icon">💎</span>

      <span class="spm-card__titleWrap">
        <strong>Členství a fakturace</strong>
        <small>{{ headline }}</small>
      </span>

      <span class="spm-card__badge" :class="`spm-card__badge--${planKey}`">
        {{ planLabel }}
      </span>

      <span class="spm-card__chevron" aria-hidden="true">
        {{ open ? "−" : "+" }}
      </span>
    </button>

    <div v-if="open" class="spm-card__body">
      <div v-if="!isOwner" class="spm-card__notice">
        Členství, faktury a platby jsou dostupné pouze vlastníkovi profilu.
      </div>

      <template v-else>
        <div class="spm-card__toolbar">
          <button type="button" class="spm-btn spm-btn--ghost" @click="reload">
            Obnovit
          </button>

          <button type="button" class="spm-btn spm-btn--primary" @click="goToBilling">
            Otevřít fakturaci
          </button>
        </div>

        <p v-if="loading" class="spm-card__muted">Načítám členství…</p>
        <p v-else-if="error" class="spm-card__error">{{ error }}</p>

        <div v-else class="spm-grid">
          <article class="spm-panel spm-panel--main">
            <div class="spm-panel__top">
              <div>
                <span class="spm-kicker">Aktuální členství</span>
                <h3>{{ planLabel }}</h3>
              </div>

              <span class="spm-status" :class="`spm-status--${statusKey}`">
                {{ statusLabel }}
              </span>
            </div>

            <dl class="spm-facts">
              <div>
                <dt>Role účtu</dt>
                <dd>{{ roleLabel }}</dd>
              </div>
              <div>
                <dt>Fakturační režim</dt>
                <dd>{{ billingPeriodLabel }}</dd>
              </div>
              <div>
                <dt>Platnost do</dt>
                <dd>{{ expiresAtLabel }}</dd>
              </div>
              <div>
                <dt>Obnovení</dt>
                <dd>{{ renewalLabel }}</dd>
              </div>
            </dl>

            <div class="spm-actions">
              <button type="button" class="spm-btn spm-btn--primary" @click="renewMembership">
                Prodloužit členství
              </button>
              <button type="button" class="spm-btn" @click="goToPlans">
                Změnit plán
              </button>
              
<button type="button" class="spm-btn spm-btn--danger" @click="cancelMembership">
                Zrušit členství
              </button>

              <div v-if="cancelConfirmOpen" class="spm-cancelBox">
                <strong>Opravdu zrušit členství?</strong>
                <span>Členství zůstane aktivní do konce období. Účet potom přejde na FREE režim.</span>
                <div class="spm-cancelBox__actions">
                  <button type="button" class="spm-btn" @click="keepMembership">Nechat aktivní</button>
                  <button type="button" class="spm-btn spm-btn--danger" @click="confirmCancelMembership">Ano, zrušit</button>
                </div>
              </div>
            </div>
          </article>

          <article class="spm-panel">
            <span class="spm-kicker">Dostupné plány</span>

            <div class="spm-plans">
              <button
                v-for="plan in plans"
                :key="plan.key"
                type="button"
                class="spm-plan"
                :class="{ 'spm-plan--active': plan.key === planKey }"
                @click="selectPlan(plan.key)"
              >
                <strong>{{ plan.label }}</strong>
                <span>{{ plan.description }}</span>
                <small>{{ plan.price }}</small>
              </button>
            </div>
          </article>

          <article class="spm-panel spm-panel--wide">
            <div class="spm-panel__top">
              <div>
                <span class="spm-kicker">Faktury</span>
                <h3>Historie plateb</h3>
              </div>

              <button type="button" class="spm-btn spm-btn--ghost" @click="goToInvoices">
                Všechny faktury
              </button>
            </div>

            <div v-if="!invoices.length" class="spm-empty">
              Zatím zde nejsou žádné faktury.
            </div>

            <div v-else class="spm-invoices">
              <div v-for="invoice in invoices" :key="invoice.id" class="spm-invoice">
                <div>
                  <strong>{{ invoice.title }}</strong>
                  <span>{{ invoice.dateLabel }}</span>
                </div>
                <div>
                  <strong>{{ invoice.amountLabel }}</strong>
                  <span>{{ invoice.statusLabel }}</span>
                </div>
                <button type="button" class="spm-linkBtn" @click="openInvoice(invoice)">
                  Detail
                </button>
              </div>
            </div>
          </article>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

const props = defineProps({
  isOwner: { type: Boolean, default: false },
  userId: { type: String, default: "" },
  profile: { type: Object, default: null },
  me: { type: Object, default: null },
  initiallyOpen: { type: Boolean, default: false },
});

const router = useRouter();

const open = ref(!!props.initiallyOpen);
const loading = ref(false);
const error = ref("");
const cancelConfirmOpen = ref(false);

const membership = ref(null);
const invoices = ref([]);

const plans = Object.freeze([
  {
    key: "free",
    label: "FREE",
    description: "Základní účet pro běžné používání Trezza.",
    price: "0 Kč",
  },
  {
    key: "plus",
    label: "PLUS",
    description: "Rozšířené funkce pro aktivní uživatele a tvůrce.",
    price: "Měsíčně / ročně",
  },
  {
    key: "biz",
    label: "BIZ",
    description: "Profesionální nástroje pro prodej, značku a růst.",
    price: "Měsíčně / ročně",
  },
]);

const normalizedMembership = computed(() => {
  const raw = membership.value || {};
  const authRaw = props.me?._raw?.auth || {};
  const authUser = authRaw?.user || authRaw?.data?.user || authRaw?.me || {};
  const accountCandidates = [authUser, props.me?.user, props.me].filter((x) => x && typeof x === "object" && Object.keys(x).length);
  const account = accountCandidates[0] || {};
  const profile = props.profile || {};

  const accountRole =
    account.role ||
    account.roleGroup ||
    account.accountType ||
    profile.role ||
    profile.accountType ||
    "FREE";

  const isAdminAccount = String(accountRole || "").toUpperCase().includes("ADMIN");

  const plan = isAdminAccount
    ? "ADMIN"
    : raw.plan ||
      raw.planId ||
      raw.membershipType ||
      raw.accountType ||
      raw.tier ||
      raw.type ||
      "FREE";

  return {
    plan: String(plan || "FREE").toUpperCase(),
    role: String(accountRole || "FREE").toUpperCase(),
    status: String(raw.status || raw.subscriptionStatus || "active").toLowerCase(),
    billingPeriod: String(raw.billingPeriod || raw.interval || raw.period || "monthly").toLowerCase(),
    expiresAt: raw.expiresAt || raw.validUntil || raw.currentPeriodEnd || raw.renewalDate || null,
    renewsAt: raw.renewsAt || raw.nextBillingAt || raw.renewalDate || null,
    autoRenew: raw.autoRenew ?? raw.renewsAutomatically ?? true,
  };
});

const planKey = computed(() => {
  const p = normalizedMembership.value.plan.toLowerCase();
  if (p.includes("admin")) return "admin";
  if (p.includes("biz")) return "biz";
  if (p.includes("plus")) return "plus";
  return "free";
});

const planLabel = computed(() => {
  if (planKey.value === "admin") return "ADMIN";
  if (planKey.value === "biz") return "BIZ";
  if (planKey.value === "plus") return "PLUS";
  return "FREE";
});

const roleLabel = computed(() => normalizedMembership.value.role || planLabel.value);

const statusKey = computed(() => {
  const s = normalizedMembership.value.status;
  if (["cancelled", "canceled", "inactive", "expired"].includes(s)) return "bad";
  if (["past_due", "pending", "trialing"].includes(s)) return "warn";
  return "ok";
});

const statusLabel = computed(() => {
  const s = normalizedMembership.value.status;
  if (s === "active") return "Aktivní";
  if (s === "trialing") return "Zkušební období";
  if (s === "pending") return "Čeká na platbu";
  if (s === "past_due") return "Po splatnosti";
  if (s === "expired") return "Vypršelo";
  if (s === "cancelled" || s === "canceled") return "Zrušeno";
  return s ? s.toUpperCase() : "—";
});

const billingPeriodParam = computed(() => {
  const p = normalizedMembership.value.billingPeriod;
  return p === "year" || p === "yearly" || p === "annual" ? "year" : "month";
});

const billingPeriodLabel = computed(() => {
  return billingPeriodParam.value === "year" ? "Roční" : "Měsíční";
});

const expiresAtLabel = computed(() => formatDate(normalizedMembership.value.expiresAt));
const renewalLabel = computed(() => {
  if (!normalizedMembership.value.autoRenew) return "Automatické obnovení vypnuto";
  const d = formatDate(normalizedMembership.value.renewsAt);
  return d === "—" ? "Automatické obnovení aktivní" : `Obnoví se ${d}`;
});

const headline = computed(() => {
  if (!props.isOwner) return "Soukromá sekce profilu";
  return `${planLabel.value} · ${statusLabel.value} · ${billingPeriodLabel.value}`;
});

function formatDate(value) {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat("cs-CZ", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return "—";
  }
}

function formatMoney(value, currency = "CZK") {
  const n = Number(value || 0);
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${n} ${currency}`;
  }
}

async function apiJson(url, opts = {}) {
  const app = typeof window !== "undefined" ? window.__TREZZO_APP__ || null : null;
  if (app?.apiJson) return await app.apiJson(url, opts);

  const res = await fetch(url, {
    method: opts.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
  return data;
}

async function tryGetFirst(urls) {
  let lastErr = null;
  for (const url of urls) {
    try {
      const out = await apiJson(url);
      if (out) return out;
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}

function normalizeInvoices(payload) {
  const list =
    payload?.invoices ||
    payload?.items ||
    payload?.data?.invoices ||
    payload?.data?.items ||
    [];

  return Array.isArray(list)
    ? list.slice(0, 5).map((x, i) => ({
        id: String(x.id || x._id || x.invoiceId || i),
        title: String(x.number || x.invoiceNumber || x.title || `Faktura #${i + 1}`),
        dateLabel: formatDate(x.createdAt || x.issuedAt || x.date),
        amountLabel: formatMoney(x.amount || x.total || x.price || 0, x.currency || "CZK"),
        statusLabel: String(x.statusLabel || x.status || "—"),
        url: x.url || x.downloadUrl || x.publicUrl || "",
      }))
    : [];
}

async function reload() {
  if (!props.isOwner) return;

  loading.value = true;
  error.value = "";

  try {
    const userId = String(props.userId || props.me?.user?.id || props.me?.user?._id || "").trim();

    const membershipRes = await tryGetFirst([
      "/api/account/plus/settings/subscription",
    ]).catch(() => null);

    const invoicesRes = null;

    membership.value =
      membershipRes?.membership ||
      membershipRes?.subscription ||
      membershipRes?.data?.membership ||
      membershipRes?.data?.subscription ||
      membershipRes?.data ||
      membershipRes ||
      null;

    invoices.value = normalizeInvoices(invoicesRes);
  } catch (e) {
    error.value = e?.message || "Nepodařilo se načíst členství.";
  } finally {
    loading.value = false;
  }
}

function goToBilling() {
  router.push("/ucet/fakturace").catch(() => {});
}

function goToInvoices() {
  router.push({ path: "/ucet/fakturace", query: { tab: "invoices" } }).catch(() => {});
}

function goToPlans() {
  router.push("/clenstvi").catch(() => {});
}

function selectPlan(plan) {
  const targetPlan = String(plan || "plus").toUpperCase() === "BIZ" ? "BIZ" : "PLUS";
  router
    .push({
      path: "/clenstvi/checkout/" + targetPlan,
      query: { provider: "manual", billing: billingPeriodParam.value, from: "social_profile_membership" },
    })
    .catch(() => {});
}

function renewMembership() {
  const targetPlan = planKey.value === "biz" ? "BIZ" : "PLUS";
  router
    .push({
      path: "/clenstvi/checkout/" + targetPlan,
      query: { provider: "manual", billing: billingPeriodParam.value, action: "renew", from: "social_profile_membership" },
    })
    .catch(() => {});
}

function cancelMembership() {
  cancelConfirmOpen.value = true;
}

function keepMembership() {
  cancelConfirmOpen.value = false;
}

function confirmCancelMembership() {
  router.push({ path: "/ucet/fakturace", query: { action: "cancel", plan: planKey.value } }).catch(() => {});
}

function openInvoice(invoice) {
  if (invoice?.url) {
    window.open(invoice.url, "_blank", "noopener,noreferrer");
    return;
  }
  goToInvoices();
}

onMounted(() => {
  if (props.isOwner) reload();
});

watch(
  () => props.isOwner,
  (v) => {
    if (v) reload();
  },
);
</script>

<style scoped>
.spm-card {
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 22px;
  background:
    radial-gradient(circle at top left, rgba(140, 88, 255, 0.18), transparent 34%),
    rgba(15, 23, 42, 0.72);
  color: #fff;
  overflow: hidden;
}

.spm-card__head {
  width: 100%;
  padding: 16px;
  border: 0;
  background: transparent;
  color: inherit;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  text-align: left;
  cursor: pointer;
}

.spm-card__icon {
  width: 42px;
  height: 42px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.08);
}

.spm-card__titleWrap {
  min-width: 0;
  display: grid;
  gap: 3px;
}

.spm-card__titleWrap strong {
  font-size: 15px;
}

.spm-card__titleWrap small,
.spm-card__muted {
  color: rgba(226, 232, 240, 0.72);
  font-size: 12px;
}

.spm-card__badge,
.spm-status {
  border-radius: 999px;
  padding: 7px 10px;
  font-size: 12px;
  font-weight: 800;
}

.spm-card__badge--free {
  background: rgba(148, 163, 184, 0.18);
}

.spm-card__badge--plus {
  background: rgba(59, 130, 246, 0.24);
}

.spm-card__badge--biz {
  background: rgba(168, 85, 247, 0.28);
}

.spm-card__chevron {
  font-size: 22px;
  line-height: 1;
  opacity: 0.86;
}

.spm-card__body {
  padding: 0 16px 16px;
}

.spm-card__notice,
.spm-card__error,
.spm-empty {
  padding: 14px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(226, 232, 240, 0.86);
}

.spm-card__error {
  color: #fecaca;
  background: rgba(239, 68, 68, 0.13);
}

.spm-card__toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 12px;
}

.spm-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(260px, 0.7fr);
  gap: 12px;
}

.spm-panel {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.045);
}

.spm-panel--wide {
  grid-column: 1 / -1;
}

.spm-panel__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.spm-kicker {
  display: block;
  color: rgba(226, 232, 240, 0.62);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.spm-panel h3 {
  margin: 4px 0 0;
  font-size: 20px;
}

.spm-status--ok {
  background: rgba(34, 197, 94, 0.18);
  color: #bbf7d0;
}

.spm-status--warn {
  background: rgba(245, 158, 11, 0.18);
  color: #fde68a;
}

.spm-status--bad {
  background: rgba(239, 68, 68, 0.18);
  color: #fecaca;
}

.spm-facts {
  margin: 16px 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.spm-facts div {
  padding: 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
}

.spm-facts dt {
  color: rgba(226, 232, 240, 0.58);
  font-size: 11px;
}

.spm-facts dd {
  margin: 4px 0 0;
  font-weight: 800;
}

.spm-actions,
.spm-plans {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spm-plans {
  flex-direction: column;
}

.spm-btn,
.spm-linkBtn {
  margin-top: 12px;
  padding: 12px;
  border-radius: 16px;
  border: 1px solid rgba(239, 68, 68, 0.28);
  background: rgba(239, 68, 68, 0.1);
  display: grid;
  gap: 7px;
}

.spm-cancelBox {
  margin-top: 12px;
  padding: 12px;
  border-radius: 16px;
  border: 1px solid rgba(239, 68, 68, 0.28);
  background: rgba(239, 68, 68, 0.1);
  display: grid;
  gap: 7px;
}

.spm-cancelBox span {
  color: rgba(226, 232, 240, 0.72);
  font-size: 13px;
}

.spm-cancelBox__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spm-plan {
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 999px;
  padding: 9px 12px;
  font: inherit;
  font-weight: 750;
  cursor: pointer;
}

.spm-btn--primary {
  border-color: rgba(140, 88, 255, 0.42);
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.9), rgba(59, 130, 246, 0.72));
}

.spm-btn--ghost {
  background: transparent;
}

.spm-btn--danger {
  border-color: rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.12);
}

.spm-plan {
  border-radius: 16px;
  text-align: left;
  display: grid;
  gap: 4px;
}

.spm-plan span,
.spm-plan small,
.spm-invoice span {
  color: rgba(226, 232, 240, 0.66);
  font-size: 12px;
}

.spm-plan--active {
  border-color: rgba(140, 88, 255, 0.52);
  background: rgba(140, 88, 255, 0.14);
}

.spm-invoices {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.spm-invoice {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  padding: 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.045);
}

.spm-invoice div {
  display: grid;
  gap: 3px;
}

.spm-linkBtn {
  padding-inline: 11px;
}

@media (max-width: 760px) {
  .spm-card__head {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .spm-card__badge {
    grid-column: 2 / 3;
    width: fit-content;
  }

  .spm-grid,
  .spm-facts,
  .spm-invoice {
    grid-template-columns: 1fr;
  }

  .spm-card__toolbar,
  .spm-actions {
    justify-content: stretch;
  }

  .spm-btn,
  .spm-linkBtn {
    width: 100%;
  }
}
</style>
