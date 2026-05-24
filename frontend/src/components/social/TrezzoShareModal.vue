<template>
  <teleport to="body">
    <div
      v-if="open"
      class="tsm"
      role="dialog"
      aria-modal="true"
      aria-label="Sdílet na sociální síti"
      @click.self="close"
    >
      <section class="tsm__panel">
        <header class="tsm__head">
          <div>
            <p class="tsm__eyebrow">Trezzo Share</p>
            <h2>Sdílet obsah</h2>
          </div>

          <button type="button" class="tsm__close" aria-label="Zavřít" @click="close">
            ×
          </button>
        </header>

        <article class="tsm__preview">
          <img
            v-if="image"
            class="tsm__image"
            :src="image"
            :alt="title || 'Trezzo'"
            loading="lazy"
          />
          <div v-else class="tsm__fallback">🌍</div>

          <div class="tsm__meta">
            <strong>{{ title || "Trezzo.cz" }}</strong>
            <span>{{ description || "Sdílený obsah z platformy Trezzo." }}</span>
            <small>{{ shareUrl }}</small>
          </div>
        </article>

        <div class="tsm__grid">
          <a
            v-for="item in networks"
            :key="item.key"
            class="tsm__network"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
            @click="track(item.key)"
          >
            <span>{{ item.icon }}</span>
            <strong>{{ item.label }}</strong>
          </a>
        </div>

        <div class="tsm__actions">
          <button type="button" class="tsm__btn tsm__btn--primary" @click="nativeShare">
            📲 Sdílet přes zařízení
          </button>

          <button type="button" class="tsm__btn" @click="copy">
            {{ copied ? "✅ Zkopírováno" : "🔗 Kopírovat odkaz" }}
          </button>
        </div>
      </section>
    </div>
  </teleport>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  open: { type: Boolean, default: false },
  url: { type: String, default: "" },
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  source: { type: String, default: "trezzo" },
  entityType: { type: String, default: "content" },
  entityId: { type: [String, Number], default: "" },
});

const emit = defineEmits(["close", "shared", "copied"]);

const copied = ref(false);

const shareUrl = computed(() => {
  if (props.url) return props.url;
  if (typeof window === "undefined") return "https://trezzo.cz";
  return window.location.href;
});

const encodedUrl = computed(() => encodeURIComponent(shareUrl.value));
const encodedTitle = computed(() => encodeURIComponent(props.title || "Trezzo.cz"));
const encodedText = computed(() =>
  encodeURIComponent(props.description || "Podívej se na tento obsah na Trezzo.cz"),
);

const networks = computed(() => [
  {
    key: "facebook",
    label: "Facebook",
    icon: "f",
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl.value}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "in",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl.value}`,
  },
  {
    key: "x",
    label: "X",
    icon: "𝕏",
    href: `https://twitter.com/intent/tweet?url=${encodedUrl.value}&text=${encodedTitle.value}`,
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: "WA",
    href: `https://api.whatsapp.com/send?text=${encodedText.value}%20${encodedUrl.value}`,
  },
  {
    key: "telegram",
    label: "Telegram",
    icon: "TG",
    href: `https://t.me/share/url?url=${encodedUrl.value}&text=${encodedTitle.value}`,
  },
]);

function close() {
  emit("close");
}

function track(platform) {
  emit("shared", {
    platform,
    url: shareUrl.value,
    source: props.source,
    entityType: props.entityType,
    entityId: props.entityId,
    at: new Date().toISOString(),
  });
}

async function nativeShare() {
  try {
    if (!navigator?.share) {
      await copy();
      return;
    }

    await navigator.share({
      title: props.title || "Trezzo.cz",
      text: props.description || "Sdílený obsah z Trezzo.cz",
      url: shareUrl.value,
    });

    track("native");
  } catch {
    // user cancelled native share
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copied.value = true;
    emit("copied", shareUrl.value);
    track("copy");
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}
</script>

<style scoped>
.tsm {
  position: fixed;
  inset: 0;
  z-index: 999999;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(2, 6, 23, 0.68);
  backdrop-filter: blur(18px);
}

.tsm__panel {
  width: min(620px, 100%);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 32px;
  background:
    radial-gradient(circle at top left, rgba(99, 102, 241, 0.22), transparent 34%),
    linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(2, 6, 23, 0.98));
  color: #fff;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.46);
  overflow: hidden;
}

.tsm__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 24px 24px 16px;
}

.tsm__eyebrow {
  margin: 0 0 6px;
  color: #93c5fd;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.tsm__head h2 {
  margin: 0;
  font-size: clamp(26px, 4vw, 38px);
  letter-spacing: -0.05em;
}

.tsm__close {
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 30px;
  line-height: 1;
  cursor: pointer;
}

.tsm__preview {
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: 16px;
  margin: 0 24px 18px;
  padding: 14px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.08);
}

.tsm__image,
.tsm__fallback {
  width: 116px;
  height: 92px;
  border-radius: 18px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.1);
}

.tsm__fallback {
  display: grid;
  place-items: center;
  font-size: 32px;
}

.tsm__meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tsm__meta strong {
  font-size: 18px;
  line-height: 1.18;
}

.tsm__meta span,
.tsm__meta small {
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.35;
}

.tsm__meta small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tsm__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  padding: 0 24px 20px;
}

.tsm__network {
  display: grid;
  gap: 8px;
  place-items: center;
  min-height: 86px;
  padding: 12px 8px;
  border-radius: 22px;
  color: #fff;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.09);
  transition:
    transform 0.18s ease,
    background 0.18s ease;
}

.tsm__network:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.15);
}

.tsm__network span {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: #fff;
  color: #020617;
  font-size: 12px;
  font-weight: 950;
}

.tsm__network strong {
  font-size: 12px;
}

.tsm__actions {
  display: flex;
  gap: 10px;
  padding: 18px 24px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.tsm__btn {
  flex: 1;
  min-height: 48px;
  border: 0;
  border-radius: 999px;
  padding: 0 18px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-weight: 900;
  cursor: pointer;
}

.tsm__btn--primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
}

@media (max-width: 640px) {
  .tsm {
    align-items: end;
    padding: 10px;
  }

  .tsm__panel {
    border-radius: 28px;
  }

  .tsm__preview {
    grid-template-columns: 88px minmax(0, 1fr);
  }

  .tsm__image,
  .tsm__fallback {
    width: 88px;
    height: 76px;
  }

  .tsm__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tsm__actions {
    flex-direction: column;
  }
}
</style>
