<template>
  <section class="ts-root">
    <header class="ts-head">
      <button type="button" class="ts-back" @click="goBack">← Zpět</button>
      <div>
        <h1>✨ Vytvořit story</h1>
        <p class="ts-muted">
          Editor stories: text/emoji, nálepky, kreslení, hudba (náhled),
          posun+zoom média, vyplnit/přizpůsobit. Publikace zatím vyžaduje
          assetId (upload napojíme přes existující endpointy, pokud jsou
          dostupné).
        </p>
      </div>
    </header>

    <main class="ts-grid">
      <!-- PREVIEW -->
      <section class="ts-previewCard" aria-label="Náhled story">
          <div class="ts-storyRail" aria-label="Sekvence stories">
            <div class="ts-storyRailTrack">
              <button
                v-for="(item, idx) in storyItems"
                :key="item.id"
                class="ts-storyChip"
                :class="{ on: item.id === activeStoryId }"
                type="button"
                @click="selectStoryItem(item.id)"
              >
                <span class="ts-storyChipIndex">{{ idx + 1 }}</span>
                <span class="ts-storyChipLabel">{{ item.label }}</span>
              </button>
            </div>
            <div class="ts-storyRailActions">
              <button class="ts-storyRailBtn" type="button" @click="addStoryItem">＋ Další</button>
              <button
                class="ts-storyRailBtn ts-storyRailBtn--ghost"
                type="button"
                :disabled="storyItems.length <= 1"
                @click="removeActiveStoryItem"
              >
                − Odebrat
              </button>
            </div>
          </div>
        <div class="ts-previewFrame" :style="frameStyle">
          <div class="ts-previewTop">
            <span class="ts-pill">{{ form.visibility }}</span>
            <span class="ts-pill">{{ form.mediaKind }}</span>

            <button
              class="ts-pill ts-pill--btn"
              type="button"
              :class="{ on: showGuides }"
              @click="showGuides = !showGuides"
              title="Pomocné linky"
            >
              {{ showGuides ? "📐 Linky: zap" : "📐 Linky: vyp" }}
            </button>

            <span v-if="music.trackId" class="ts-pill"
              >🎵 {{ currentTrack?.title || "Hudba" }}</span
            >
          </div>

          <div class="ts-guides" v-if="showGuides" aria-hidden="true">
            <div class="ts-guide ts-guide--h"></div>
            <div class="ts-guide ts-guide--v"></div>
            <div class="ts-guide ts-guide--safe"></div>
          </div>

          <div
            ref="frameEl"
            class="ts-previewBody"
            @mousedown="onFrameMouseDown"
            @touchstart.passive="onFrameTouchStart"
          >
            <template v-if="previewUrl">
              <!-- STAGE -->
              <div
                class="ts-previewStage"
                :style="previewStageStyle"
                @wheel.prevent="onStageWheel"
                @mousedown="onStageMouseDown"
                @touchstart.passive="onStageTouchStart"
                @touchmove.prevent="onStageTouchMove"
                @touchend="onStageTouchEnd"
              >
                <img
                  v-if="form.mediaKind === 'image'"
                  class="ts-media"
                  :src="previewUrl"
                  :style="mediaTransformStyle"
                  alt="náhled"
                  draggable="false"
                />
                <video
                  v-else
                  class="ts-media"
                  :src="previewUrl"
                  :style="mediaTransformStyle"
                  muted
                  playsinline
                  controls
                />
              </div>
            </template>

            <div v-else class="ts-empty">
              <div class="ts-emptyTitle">Vyber fotku nebo video</div>
              <div class="ts-emptyHint">
                Náhled je fullscreen 9:16 jako story.
              </div>
            </div>

            <!-- DRAW LAYER -->
            <canvas
              ref="drawCanvasEl"
              class="ts-drawCanvas"
              :class="{ 'is-on': toolTab === 'draw' }"
            ></canvas>

            <!-- OVERLAYS -->
            <div
              v-for="layer in layers"
              :key="layer.id"
              class="ts-layer"
              :class="{ 'is-selected': layer.id === selectedId }"
              :style="layerStyle(layer)"
              @mousedown.stop="startDrag(layer, $event)"
              @touchstart.stop.passive="startTouchDrag(layer, $event)"
            >
              <template v-if="layer.kind === 'text'">
                <span class="ts-layerText">{{ layer.text }}</span>
              </template>
              <template v-else-if="layer.kind === 'emoji'">
                <span class="ts-layerEmoji">{{ layer.emoji }}</span>
              </template>
              <template v-else>
                <span class="ts-layerSticker">{{ layer.sticker }}</span>
              </template>

              <button
                v-if="layer.id === selectedId"
                class="ts-handle ts-handle-del"
                type="button"
                title="Smazat"
                @click.stop="removeSelected"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="ts-previewBottom">
            <div class="ts-cta">
              {{ form.linkUrl ? "🔗 Odkaz/swipe" : "—" }}
            </div>
          </div>
        </div>

        <!-- MUSIC AUDIO PREVIEW -->
        <audio ref="audioEl" preload="none" />
      </section>

      <!-- CONTROLS -->
      <section class="ts-controlsCard">
        <!-- top quick -->
        <div class="ts-row">
          <label class="ts-label">Typ</label>
          <select
            class="ts-input"
            v-model="form.mediaKind"
            @change="resetPreview"
          >
            <option value="image">Obrázek</option>
            <option value="video">Video</option>
          </select>
        </div>

        <div class="ts-row">
          <label class="ts-label">Viditelnost</label>
          <select class="ts-input" v-model="form.visibility">
            <option value="public">Veřejné</option>
            <option value="followers">Sledující</option>
            <option value="private">Soukromé</option>
          </select>
        </div>

        <div class="ts-row">
          <label class="ts-label">Pozadí</label>
          <div class="ts-row2">
            <select class="ts-input" v-model="bg.preset">
              <option value="none">Barva</option>
              <option value="sunset">Sunset</option>
              <option value="ocean">Ocean</option>
              <option value="night">Night</option>
              <option value="neon">Neon</option>
            </select>
            <input class="ts-input ts-color" type="color" v-model="bg.color" />
          </div>
          <div class="ts-hint">
            Presety jsou jen background podkladu (média/leyares jsou nad tím).
          </div>
        </div>

        <div class="ts-row">
          <label class="ts-label">Média (lokální náhled)</label>
          <input
            class="ts-input"
            type="file"
            :accept="form.mediaKind === 'image' ? 'image/*' : 'video/*'"
            @change="onPickFile"
          />
          <div class="ts-hint">
            Lokální náhled je přes objectURL. Publikace používá assetId.
          </div>
        </div>

        <div class="ts-row">
          <label class="ts-label">Asset upload (pokud endpoint existuje)</label>
          <input
            class="ts-input"
            type="file"
            :disabled="uploadState.uploading"
            @change="onPickAssetFile"
          />
          <div class="ts-hint">
            {{ uploadState.uploading ? "Nahrávám…" : "" }}
            <span v-if="uploadState.assetId"
              >✅ assetId: <b>{{ uploadState.assetId }}</b></span
            >
            <span v-else-if="uploadState.lastError"
              >⚠ {{ uploadState.lastError }}</span
            >
            <span v-else
              >Pokud upload neexistuje, nic se nerozbije – jen to vrátí
              chybu.</span
            >
          </div>
        </div>

        <!-- TOOL TABS -->
        <div class="ts-tabs">
          <button
            class="ts-tab"
            :class="{ on: toolTab === 'text' }"
            type="button"
            @click="toolTab = 'text'"
          >
            Text
          </button>
          <button
            class="ts-tab"
            :class="{ on: toolTab === 'emoji' }"
            type="button"
            @click="toolTab = 'emoji'"
          >
            Emoji
          </button>
          <button
            class="ts-tab"
            :class="{ on: toolTab === 'draw' }"
            type="button"
            @click="toolTab = 'draw'"
          >
            Kreslení
          </button>
          <button
            class="ts-tab"
            :class="{ on: toolTab === 'music' }"
            type="button"
            @click="toolTab = 'music'"
          >
            Hudba
          </button>
          <button
            class="ts-tab"
            :class="{ on: toolTab === 'move' }"
            type="button"
            @click="toolTab = 'move'"
          >
            Posun
          </button>
        </div>

        <!-- QUICK OPS -->
        <section class="ts-panel">
          <div class="ts-actions" style="margin-top: 2px">
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="saveDraft"
            >
              💾 Uložit draft
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="loadDraft"
            >
              📂 Načíst draft
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="clearDraft"
            >
              🗑 Smazat draft
            </button>
          </div>

          <div class="ts-actions" style="margin-top: 10px">
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="duplicateSelected"
              :disabled="!selectedId"
            >
              ⎘ Duplikovat vrstvu
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="bringToFront"
              :disabled="!selectedId"
            >
              ⬆ Dopředu
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="sendToBack"
              :disabled="!selectedId"
            >
              ⬇ Dozadu
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="moveLayerUp"
              :disabled="!selectedId"
            >
              ⇧ O krok výš
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="moveLayerDown"
              :disabled="!selectedId"
            >
              ⇩ O krok níž
            </button>
          </div>

          <div class="ts-hint">
            Tip: klik mimo vrstvu = odznačit. Drag vrstvy funguje vždy, kreslení
            jen v záložce Kreslení.
          </div>
        </section>

        <!-- TEXT -->
        <section v-if="toolTab === 'text'" class="ts-panel">
          <div class="ts-row">
            <label class="ts-label">Přidat text</label>
            <input
              class="ts-input"
              v-model.trim="textDraft"
              placeholder="Napiš text…"
              @keydown.enter.prevent="addText()"
            />
          </div>
          <div class="ts-row ts-row2">
            <div>
              <label class="ts-label">Velikost</label>
              <input
                class="ts-input"
                type="range"
                min="14"
                max="72"
                v-model.number="textSize"
              />
            </div>
            <div>
              <label class="ts-label">Barva</label>
              <input
                class="ts-input ts-color"
                type="color"
                v-model="textColor"
              />
            </div>
          </div>
          <div class="ts-actions">
            <button
              class="ts-btn"
              type="button"
              @click="addText"
              :disabled="!textDraft"
            >
              ➕ Přidat
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="removeSelected"
              :disabled="!selectedId"
            >
              Smazat vybrané
            </button>
          </div>

          <div v-if="selectedLayer" class="ts-ops">
            <div class="ts-muted">Úprava vybrané vrstvy:</div>
            <div class="ts-row ts-row2">
              <div>
                <label class="ts-label">Měřítko</label>
                <input
                  class="ts-input"
                  type="range"
                  min="0.5"
                  max="2.2"
                  step="0.05"
                  v-model.number="selectedLayer.scale"
                />
              </div>
              <div>
                <label class="ts-label">Otočení</label>
                <input
                  class="ts-input"
                  type="range"
                  min="-45"
                  max="45"
                  step="1"
                  v-model.number="selectedLayer.rotate"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- EMOJI / STICKERS -->
        <section v-if="toolTab === 'emoji'" class="ts-panel">
          <div class="ts-row">
            <label class="ts-label">Emoji rychlý výběr</label>
            <div class="ts-emojiGrid">
              <button
                v-for="e in emojiBank"
                :key="e"
                class="ts-emojiBtn"
                type="button"
                @click="addEmoji(e)"
              >
                {{ e }}
              </button>
            </div>
          </div>
          <div class="ts-row">
            <label class="ts-label">Nálepka (text)</label>
            <input
              class="ts-input"
              v-model.trim="stickerDraft"
              placeholder="např. „SLEVA“, „NOVINKA“, „🔥“"
              @keydown.enter.prevent="addSticker()"
            />
          </div>
          <div class="ts-actions">
            <button
              class="ts-btn"
              type="button"
              @click="addSticker"
              :disabled="!stickerDraft"
            >
              ➕ Přidat nálepku
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="removeSelected"
              :disabled="!selectedId"
            >
              Smazat vybrané
            </button>
          </div>

          <div v-if="selectedLayer" class="ts-ops">
            <div class="ts-muted">Úprava vybrané vrstvy:</div>
            <div class="ts-row ts-row2">
              <div>
                <label class="ts-label">Měřítko</label>
                <input
                  class="ts-input"
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.05"
                  v-model.number="selectedLayer.scale"
                />
              </div>
              <div>
                <label class="ts-label">Otočení</label>
                <input
                  class="ts-input"
                  type="range"
                  min="-45"
                  max="45"
                  step="1"
                  v-model.number="selectedLayer.rotate"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- DRAW -->
        <section v-if="toolTab === 'draw'" class="ts-panel">
          <div class="ts-row ts-row2">
            <div>
              <label class="ts-label">Velikost štětce</label>
              <input
                class="ts-input"
                type="range"
                min="2"
                max="22"
                v-model.number="draw.size"
              />
            </div>
            <div>
              <label class="ts-label">Barva</label>
              <input
                class="ts-input ts-color"
                type="color"
                v-model="draw.color"
              />
            </div>
          </div>
          <div class="ts-actions">
            <button
              class="ts-btn"
              type="button"
              @click="drawUndo"
              :disabled="!draw.history.length"
            >
              ↶ Zpět
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="drawClear"
              :disabled="!draw.history.length"
            >
              🧽 Vymazat
            </button>
          </div>
          <div class="ts-hint">
            Kreslení je vrstva plátna přes náhled. Do payloadu ukládáme dataURL
            (server může ukládat/vrstvit později).
          </div>
        </section>

        <!-- MUSIC -->
        <section v-if="toolTab === 'music'" class="ts-panel">
          <div class="ts-row">
            <label class="ts-label">Skladba</label>
            <select
              class="ts-input"
              v-model="music.trackId"
              @change="onTrackChanged"
            >
              <option value="">— bez hudby —</option>
              <option v-for="t in availableTracks" :key="t.id" :value="t.id">
                {{ t.title }}
              </option>
            </select>
          </div>

          <div class="ts-row">
            <label class="ts-label">Vlastní audio</label>
            <input
              class="ts-input"
              type="file"
              accept="audio/*"
              @change="onPickMusicFile"
            />
            <div v-if="customMusic.name" class="ts-hint">
              Nahrané: <b>{{ customMusic.name }}</b>
              <span v-if="customMusic.durationSec">
                · {{ customMusic.durationSec }}s</span
              >
            </div>
          </div>

          <div v-if="music.trackId" class="ts-row ts-row2">
            <div>
              <label class="ts-label">Start (s)</label>
              <input
                class="ts-input"
                type="range"
                min="0"
                :max="Math.max(0, (currentTrack?.duration || 30) - 1)"
                v-model.number="music.startSec"
              />
              <div class="ts-hint">{{ music.startSec }}s</div>
            </div>
            <div>
              <label class="ts-label">Hlasitost</label>
              <input
                class="ts-input"
                type="range"
                min="0"
                max="1"
                step="0.05"
                v-model.number="music.volume"
              />
              <div class="ts-hint">{{ Math.round(music.volume * 100) }}%</div>
            </div>
          </div>

          <div class="ts-actions">
            <button
              class="ts-btn"
              type="button"
              @click="musicPlay"
              :disabled="!music.trackId"
            >
              ▶ Přehrát
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="musicStop"
              :disabled="!music.trackId"
            >
              ⏸ Stop
            </button>
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="musicClear"
              :disabled="!music.trackId"
            >
              ✕ Odebrat
            </button>
          </div>

          <div class="ts-hint">
            Tohle je jen náhled v editoru. „Zapečení hudby“ do výsledného videa
            je serverový export/transcode krok.
          </div>
        </section>

        <!-- MOVE -->
        <section v-if="toolTab === 'move'" class="ts-panel">
          <div class="ts-row">
            <label class="ts-label">Zoom (ručně)</label>
            <input
              class="ts-input"
              type="range"
              min="0.6"
              max="2.6"
              step="0.02"
              v-model.number="mediaZoom"
              @input="onZoomInput"
            />
            <div class="ts-hint">
              Aktuálně: {{ Number(mediaZoom).toFixed(2) }}x
            </div>
            <div class="ts-hint">
              Tip: v záložce <b>Posun</b> táhni myší/prstem pro posun média.
              Kolečko myši zoomuje.
            </div>
          </div>

          <div class="ts-row">
            <label class="ts-label">Zobrazení média</label>
            <div class="ts-actions" style="gap: 10px; margin-top: 8px">
              <button
                class="ts-btn ts-btn--ghost"
                type="button"
                :class="{ on: mediaFit === 'cover' }"
                @click="setMediaFit('cover')"
              >
                Vyplnit
              </button>
              <button
                class="ts-btn ts-btn--ghost"
                type="button"
                :class="{ on: mediaFit === 'contain' }"
                @click="setMediaFit('contain')"
              >
                Přizpůsobit
              </button>
              <button
                class="ts-btn ts-btn--ghost"
                type="button"
                @click="mediaCenter"
              >
                Na střed
              </button>
            </div>
            <div class="ts-hint">
              Vyplnit = ořez (cover). Přizpůsobit = bez ořezu (contain).
            </div>
          </div>

          <div class="ts-actions" style="margin-top: 10px">
            <button
              class="ts-btn ts-btn--ghost"
              type="button"
              @click="mediaReset"
            >
              Reset
            </button>
          </div>
        </section>

        <!-- caption/link -->
        <div class="ts-row">
          <label class="ts-label">Popisek</label>
          <textarea
            class="ts-input"
            rows="3"
            v-model.trim="form.caption"
            placeholder="Krátký popisek…"
          ></textarea>
        </div>

        <div class="ts-row">
          <label class="ts-label">Odkaz (volitelné)</label>
          <input
            class="ts-input"
            v-model.trim="form.linkUrl"
            placeholder="https://…"
          />
        </div>

        <div class="ts-actions">
          <button
            class="ts-btn"
            type="button"
            :disabled="busy || uploadState.uploading || !previewUrl"
            @click="publish"
          >
            {{ busy ? "Publikuju…" : "✅ Publikovat story" }}
          </button>
          <button
            class="ts-btn ts-btn--ghost"
            type="button"
            :disabled="busy"
            @click="resetAll"
          >
            Reset
          </button>
        </div>

        <div
          v-if="msg"
          class="ts-msg"
          :class="msg.type === 'ok' ? 'is-ok' : 'is-err'"
        >
          {{ msg.text }}
        </div>

        <div v-if="createdStoryId" class="ts-created">
          <div class="ts-muted">Vytvořeno:</div>
          <code>{{ createdStoryId }}</code>
        </div>
      </section>
    </main>
  </section>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

async function getCsrfHeaders() {
  try {
    const res = await fetch("/api/auth/csrf-token", {
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    const headerName =
      String(data?.headerName || "x-csrf-token").trim() || "x-csrf-token";
    const token = String(data?.csrfToken || "").trim();
    return token ? { [headerName]: token } : {};
  } catch (_) {
    return {};
  }
}
const busy = ref(false);
const msg = ref(null);
const createdStoryId = ref("");

const storyItems = reactive([{ id: "story_" + Date.now(), label: "Story 1", draft: null }]);
const activeStoryId = ref(storyItems[0].id);

const form = reactive({
  mediaKind: "image",
  visibility: "public",
  assetId: "",
  caption: "",
  linkUrl: "",
});

const toolTab = ref("text");

function getCurrentDrawDataUrl() {
  try {
    const c = drawCanvasEl.value;
    if (!c || !draw.history.length) return null;
    return c.toDataURL("image/png");
  } catch {}
  return null;
}

function restoreDrawFromDataUrl(dataUrl) {
  nextTick(() => {
    try {
      setupCanvas();
    } catch {}
    try {
      draw.history.splice(0, draw.history.length);
    } catch {}
    if (!dataUrl) {
      try {
        drawClear();
      } catch {}
      return;
    }
    try {
      const c = drawCanvasEl.value;
      if (!c) return;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        try {
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          draw.history.splice(0, draw.history.length, dataUrl);
        } catch {}
      };
      img.src = dataUrl;
    } catch {}
  });
}

function snapshotCurrentStoryState() {
  return {
    form: {
      mediaKind: form.mediaKind,
      visibility: form.visibility,
      assetId: form.assetId,
      caption: form.caption,
      linkUrl: form.linkUrl,
    },
    bg: {
      color: bg.color,
      preset: bg.preset,
    },
    previewUrl: previewUrl.value || "",
    mediaFit: mediaFit.value,
    mediaZoom: Number(mediaZoom.value || 1),
    mediaPan: {
      x: Number(mediaPan.x || 0),
      y: Number(mediaPan.y || 0),
    },
    layers: layers.map((l) => ({ ...l })),
    toolTab: toolTab.value,
    textDraft: textDraft.value,
    textSize: Number(textSize.value || 34),
    textColor: textColor.value || "#ffffff",
    stickerDraft: stickerDraft.value,
    showGuides: !!showGuides.value,
    drawDataUrl: getCurrentDrawDataUrl(),
    music: {
      trackId: music.trackId,
      startSec: Number(music.startSec || 0),
      volume: Number(music.volume || 0.8),
    },
    uploadState: {
      assetId: uploadState.assetId || "",
      fileName: uploadState.fileName || "",
      lastError: uploadState.lastError || "",
    },
  };
}

function applyStorySnapshot(snap) {
  if (!snap || typeof snap !== "object") {
    resetAll();
    return;
  }

  form.mediaKind = snap?.form?.mediaKind || "image";
  form.visibility = snap?.form?.visibility || "public";
  form.assetId = snap?.form?.assetId || "";
  form.caption = snap?.form?.caption || "";
  form.linkUrl = snap?.form?.linkUrl || "";

  bg.color = snap?.bg?.color || "#020617";
  bg.preset = snap?.bg?.preset || "none";

  previewUrl.value = snap?.previewUrl || "";
  mediaFit.value = snap?.mediaFit || "contain";
  mediaZoom.value =
    typeof snap?.mediaZoom === "number" ? clamp(snap.mediaZoom, 0.6, 2.6) : 1;
  mediaPan.x = typeof snap?.mediaPan?.x === "number" ? snap.mediaPan.x : 0;
  mediaPan.y = typeof snap?.mediaPan?.y === "number" ? snap.mediaPan.y : 0;

  layers.splice(
    0,
    layers.length,
    ...(Array.isArray(snap?.layers) ? snap.layers.map((l) => ({ ...l })) : []),
  );
  selectedId.value = "";

  toolTab.value = snap?.toolTab || "text";
  textDraft.value = snap?.textDraft || "";
  textSize.value = typeof snap?.textSize === "number" ? snap.textSize : 34;
  textColor.value = snap?.textColor || "#ffffff";
  stickerDraft.value = snap?.stickerDraft || "";
  showGuides.value = !!snap?.showGuides;

  music.trackId = snap?.music?.trackId || "";
  music.startSec =
    typeof snap?.music?.startSec === "number" ? snap.music.startSec : 0;
  music.volume =
    typeof snap?.music?.volume === "number" ? snap.music.volume : 0.8;

  uploadState.assetId = snap?.uploadState?.assetId || form.assetId || "";
  uploadState.fileName = snap?.uploadState?.fileName || "";
  uploadState.lastError = snap?.uploadState?.lastError || "";

  nextTick(() => {
    try {
      setupCanvas();
    } catch {}
    try {
      onTrackChanged();
    } catch {}
    try {
      restoreDrawFromDataUrl(snap?.drawDataUrl || null);
    } catch {}
  });
}

function persistActiveStoryItem() {
  const id = String(activeStoryId.value || "");
  if (!id) return;
  const item = storyItems.find((x) => x.id === id);
  if (!item) return;
  item.draft = snapshotCurrentStoryState();
}

function selectStoryItem(id) {
  const nextId = String(id || "");
  if (!nextId || nextId === activeStoryId.value) return;
  persistActiveStoryItem();
  const item = storyItems.find((x) => x.id === nextId);
  if (!item) return;
  activeStoryId.value = nextId;
  if (item.draft) applyStorySnapshot(item.draft);
  else resetAll();
}

function addStoryItem() {
  persistActiveStoryItem();
  const idx = storyItems.length + 1;
  const item = { id: "story_" + Date.now() + "_" + idx, label: "Story " + idx, draft: null };
  storyItems.push(item);
  activeStoryId.value = item.id;
  resetAll();
}

function removeActiveStoryItem() {
  if (storyItems.length <= 1) return;
  const idx = storyItems.findIndex((x) => x.id === activeStoryId.value);
  if (idx < 0) return;
  storyItems.splice(idx, 1);
  storyItems.forEach((item, i) => { item.label = "Story " + (i + 1); });
  const fallback = storyItems[Math.max(0, idx - 1)] || storyItems[0] || null;
  if (!fallback) return;
  activeStoryId.value = fallback.id;
  if (fallback.draft) applyStorySnapshot(fallback.draft);
  else resetAll();
}

const uploadState = reactive({
  uploading: false,
  lastError: "",
  fileName: "",
  assetId: "",
});

const previewUrl = ref("");
let _objectUrl = "";

function goBack() {
  router.back();
}

/* ===== BG / Guides ===== */
const showGuides = ref(true);
const bg = reactive({ color: "#020617", preset: "none" });

const bgBackground = computed(() => {
  const c = bg.color || "#020617";
  const p = String(bg.preset || "none");
  if (p === "sunset")
    return "linear-gradient(180deg, rgba(255,118,117,0.55), rgba(250,177,160,0.15))";
  if (p === "ocean")
    return "linear-gradient(180deg, rgba(9,132,227,0.45), rgba(0,184,148,0.15))";
  if (p === "night")
    return "linear-gradient(180deg, rgba(45,52,54,0.55), rgba(9,132,227,0.12))";
  if (p === "neon")
    return "linear-gradient(180deg, rgba(162,155,254,0.45), rgba(0,206,201,0.18))";
  return c;
});

const frameStyle = computed(() => ({
  background: bgBackground.value,
}));

/* ===== Fit/Fill toggle ===== */
const mediaFit = ref("contain"); /* TS_STORY_DEFAULT_FIT_CONTAIN_V2 */

/* TS_STORY_IG_AUTOCOVER_V1: start contain, auto-switch to cover on user zoom/pan unless user manually sets fit */
const mediaFitLocked = ref(false);
function setMediaFitLocked(v) {
  mediaFitLocked.value = !!v;
}
function maybeAutoCover(reason) {
  /* TS_STORY_IG_AUTOFIT_V1 */
  if (mediaFitLocked.value) return;
  const z = Number(mediaZoom.value || 1);
  const x = Math.abs(Number(mediaPan.x || 0));
  const y = Math.abs(Number(mediaPan.y || 0));
  // when user returns near 1x and centered -> show whole image again
  if (z <= 1.02 && x < 2 && y < 2) {
    if (mediaFit.value !== contain) mediaFit.value = contain;
    return;
  }
  if (mediaFit.value !== cover) mediaFit.value = cover;
  /* /TS_STORY_IG_AUTOFIT_V1 */
}
function noteMediaInteract(reason) {
  if (!previewUrl.value) return;
  maybeAutoCover(reason);
}
/* /TS_STORY_IG_AUTOCOVER_V1 */

function setMediaFit(v) {
  const x = String(v || "");

  setMediaFitLocked(true);
  mediaFit.value = x === "contain" ? "contain" : "cover";
}
const previewStageStyle = computed(() => ({
  "--ts-media-fit": mediaFit.value || "cover",
}));

/* ===== Layers (text/emoji/sticker) ===== */
const layers = reactive([]);
const selectedId = ref("");

const selectedLayer = computed(
  () => layers.find((x) => x.id === selectedId.value) || null,
);

function uid() {
  return "ly_" + Math.random().toString(16).slice(2) + "_" + Date.now();
}

function layerBase() {
  return { id: uid(), x: 50, y: 55, scale: 1.0, rotate: 0 };
}

const textDraft = ref("");
const textSize = ref(34);
const textColor = ref("#ffffff");

function addText() {
  if (!textDraft.value) return;
  const l = {
    ...layerBase(),
    kind: "text",
    text: textDraft.value,
    fontSize: textSize.value,
    color: textColor.value,
  };
  layers.push(l);
  selectedId.value = l.id;
  textDraft.value = "";
}

const stickerDraft = ref("");
const emojiBank = [
  "😀",
  "😂",
  "😍",
  "🥹",
  "😎",
  "🔥",
  "✨",
  "💯",
  "❤️",
  "🧠",
  "🎉",
  "🎧",
  "📌",
  "⚡",
  "🍀",
  "🚀",
  "💎",
  "🛒",
  "📣",
  "🟦",
  "🟧",
];

function addEmoji(e) {
  const l = {
    ...layerBase(),
    kind: "emoji",
    emoji: e,
    fontSize: 44,
    color: "#ffffff",
  };
  layers.push(l);
  selectedId.value = l.id;
}

function addSticker() {
  if (!stickerDraft.value) return;
  const l = { ...layerBase(), kind: "sticker", sticker: stickerDraft.value };
  layers.push(l);
  selectedId.value = l.id;
  stickerDraft.value = "";
}

function removeSelected() {
  if (!selectedId.value) return;
  const idx = layers.findIndex((x) => x.id === selectedId.value);
  if (idx >= 0) layers.splice(idx, 1);
  selectedId.value = "";
}

function layerStyle(l) {
  const fs =
    l.kind === "text"
      ? l.fontSize || 32
      : l.kind === "emoji"
        ? l.fontSize || 44
        : 34;
  const col = l.kind === "text" ? l.color || "#fff" : "#fff";
  return {
    left: l.x + "%",
    top: l.y + "%",
    transform: `translate(-50%, -50%) rotate(${l.rotate || 0}deg) scale(${l.scale || 1})`,
    fontSize: fs + "px",
    color: col,
  };
}

/* ===== Layer ordering toolkit ===== */
function duplicateSelected() {
  const l = selectedLayer.value;
  if (!l) return;
  const c = {
    ...l,
    id: uid(),
    x: Math.min(92, (l.x || 50) + 3),
    y: Math.min(92, (l.y || 55) + 3),
  };
  layers.push(c);
  selectedId.value = c.id;
}
function bringToFront() {
  const id = selectedId.value;
  if (!id) return;
  const i = layers.findIndex((x) => x.id === id);
  if (i < 0) return;
  const it = layers.splice(i, 1)[0];
  layers.push(it);
}
function sendToBack() {
  const id = selectedId.value;
  if (!id) return;
  const i = layers.findIndex((x) => x.id === id);
  if (i < 0) return;
  const it = layers.splice(i, 1)[0];
  layers.unshift(it);
}
function moveLayerUp() {
  const id = selectedId.value;
  if (!id) return;
  const i = layers.findIndex((x) => x.id === id);
  if (i < 0 || i === layers.length - 1) return;
  const a = layers[i];
  layers[i] = layers[i + 1];
  layers[i + 1] = a;
}
function moveLayerDown() {
  const id = selectedId.value;
  if (!id) return;
  const i = layers.findIndex((x) => x.id === id);
  if (i <= 0) return;
  const a = layers[i];
  layers[i] = layers[i - 1];
  layers[i - 1] = a;
}

/* ===== Draft save/load/clear ===== */
const _draftKey = "trezzo.story.create.draft.v2";
function saveDraft() {
  persistActiveStoryItem();
  try {
    const activeSnap = snapshotCurrentStoryState();
    const payload = {
      storyItems: storyItems.map((item) => ({
        id: item.id,
        label: item.label,
        draft: item.id === activeStoryId.value ? activeSnap : item.draft,
      })),
      activeStoryId: activeStoryId.value,
      savedAt: Date.now(),
    };
    localStorage.setItem(_draftKey, JSON.stringify(payload));
    msg.value = { type: "ok", text: "Draft uložen ✅" };
  } catch (e) {
    msg.value = { type: "err", text: "Draft se nepodařilo uložit" };
  }
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(_draftKey);
    if (!raw) {
      msg.value = { type: "err", text: "Žádný draft" };
      return;
    }
    const d = JSON.parse(raw);
    const items = Array.isArray(d?.storyItems) ? d.storyItems : [];
    if (!items.length) {
      msg.value = { type: "err", text: "Draft je prázdný" };
      return;
    }

    storyItems.splice(0, storyItems.length, ...items.map((item, idx) => ({
      id: String(item?.id || ("story_" + Date.now() + "_" + (idx + 1))),
      label: String(item?.label || ("Story " + (idx + 1))),
      draft: item?.draft || null,
    })));

    const nextId = String(d?.activeStoryId || storyItems[0]?.id || "");
    const active =
      storyItems.find((item) => item.id === nextId) || storyItems[0] || null;

    if (!active) {
      msg.value = { type: "err", text: "Draft se nepodařilo načíst" };
      return;
    }

    activeStoryId.value = active.id;
    if (active.draft) applyStorySnapshot(active.draft);
    else resetAll();

    msg.value = { type: "ok", text: "Draft načten ✅" };
  } catch (e) {
    msg.value = { type: "err", text: "Draft se nepodařilo načíst" };
  }
}
function clearDraft() {
  try {
    localStorage.removeItem(_draftKey);
    msg.value = { type: "ok", text: "Draft smazán" };
  } catch (e) {
    msg.value = { type: "err", text: "Draft nelze smazat" };
  }
}

/* ===== Preview file picking ===== */
function resetPreview() {
  mediaFit.value = "contain"; /* TS_STORY_DEFAULT_FIT_CONTAIN_V1 */
  setMediaFitLocked(false);
  mediaReset();
  if (_objectUrl) URL.revokeObjectURL(_objectUrl);
  _objectUrl = "";
  previewUrl.value = "";
  nextTick(() => drawClear());
}

async function onPickFile(ev) {
  /* TS_STORY_AUTOUPLOAD_ONPICK_V2 */
  msg.value = null;
  const f = ev?.target?.files?.[0];
  if (!f) return;
  resetPreview();
  _objectUrl = URL.createObjectURL(f);
  previewUrl.value = _objectUrl;

  // TS_STORY_AUTOUPLOAD_ONPICK_V2_CALL
  try {
    const mt = String(f?.type || "");
    form.mediaKind = mt.startsWith("video/") ? "video" : "image";
  } catch {}
  try {
    await uploadStoryAsset(f);
  } catch {}
  // /TS_STORY_AUTOUPLOAD_ONPICK_V2_CALL
}

/* ===== Media move/zoom ===== */
const mediaZoom = ref(1);
const mediaPan = reactive({ x: 0, y: 0 });

function mediaReset() {
  mediaZoom.value = 1;
  mediaPan.x = 0;
  mediaPan.y = 0;
}
function mediaCenter() {
  mediaPan.x = 0;
  mediaPan.y = 0;
}

const mediaTransformStyle = computed(() => {
  const z = clamp(mediaZoom.value || 1, 0.6, 2.6);
  const x = Number(mediaPan.x || 0);
  const y = Number(mediaPan.y || 0);
  return {
    transform: `translate3d(${x}px, ${y}px, 0) scale(${z})`,
  };
});

let _pan = null; // {sx,sy,ox,oy}
let _pinch = null; // {dist, zoom0}

function canPan() {
  return toolTab.value === "move" && !!previewUrl.value;
}

function onZoomInput() {
  if (!canPan()) return;
  noteMediaInteract("slider");

  noteMediaInteract("slider"); /* TS_STORY_IG_AUTOFIT_SLIDER */
}

function onStageWheel(ev) {
  if (!canPan()) return;
  noteMediaInteract("wheel");
  const dy = Number(ev?.deltaY || 0);
  const step = dy > 0 ? -0.06 : 0.06;
  mediaZoom.value = clamp((mediaZoom.value || 1) + step, 0.6, 2.6);

  noteMediaInteract("wheel"); /* TS_STORY_IG_AUTOFIT_WHEEL */
}

function onStageMouseDown(ev) {
  if (!canPan()) return;
  noteMediaInteract("mouse");
  _pan = { sx: ev.clientX, sy: ev.clientY, ox: mediaPan.x, oy: mediaPan.y };
  window.addEventListener("mousemove", onStageMouseMove);
  window.addEventListener("mouseup", onStageMouseUp);
}
function onStageMouseMove(ev) {
  if (!_pan) return;
  mediaPan.x = _pan.ox + (ev.clientX - _pan.sx);
  mediaPan.y = _pan.oy + (ev.clientY - _pan.sy);
}
function onStageMouseUp() {
  _pan = null;
  window.removeEventListener("mousemove", onStageMouseMove);
  window.removeEventListener("mouseup", onStageMouseUp);
}

function onStageTouchStart(ev) {
  if (!canPan()) return;
  noteMediaInteract("touch");
  const t = ev?.touches || [];
  if (t.length === 1) {
    _pan = {
      sx: t[0].clientX,
      sy: t[0].clientY,
      ox: mediaPan.x,
      oy: mediaPan.y,
    };
    _pinch = null;
    return;
  }
  if (t.length >= 2) {
    const dx = t[0].clientX - t[1].clientX;
    const dy = t[0].clientY - t[1].clientY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    _pinch = { dist, zoom0: mediaZoom.value || 1 };
    _pan = null;
  }
}

function onStageTouchMove(ev) {
  if (!canPan()) return;
  noteMediaInteract("touchmove");
  const t = ev?.touches || [];
  if (_pan && t.length === 1) {
    mediaPan.x = _pan.ox + (t[0].clientX - _pan.sx);
    mediaPan.y = _pan.oy + (t[0].clientY - _pan.sy);
    return;
  }
  if (_pinch && t.length >= 2) {
    const dx = t[0].clientX - t[1].clientX;
    const dy = t[0].clientY - t[1].clientY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const ratio = dist / (_pinch.dist || 1);
    mediaZoom.value = clamp((_pinch.zoom0 || 1) * ratio, 0.6, 2.6);
  }
}

function onStageTouchEnd() {
  _pan = null;
  _pinch = null;
}

/* ===== Overlay dragging ===== */
const frameEl = ref(null);
let _drag = null;

function setSelected(id) {
  selectedId.value = id;
}
function startDrag(layer, e) {
  setSelected(layer.id);
  _drag = {
    id: layer.id,
    sx: e.clientX,
    sy: e.clientY,
    ox: layer.x,
    oy: layer.y,
  };
  window.addEventListener("mousemove", onDragMove);
  window.addEventListener("mouseup", onDragEnd);
}
function onDragMove(e) {
  if (!_drag) return;
  const l = layers.find((x) => x.id === _drag.id);
  if (!l) return;
  const dx = e.clientX - _drag.sx;
  const dy = e.clientY - _drag.sy;
  l.x = clamp(_drag.ox + dx / 3.2, 5, 95);
  l.y = clamp(_drag.oy + dy / 6.0, 8, 92);
}
function onDragEnd() {
  _drag = null;
  window.removeEventListener("mousemove", onDragMove);
  window.removeEventListener("mouseup", onDragEnd);
}

function startTouchDrag(layer, ev) {
  const t = ev?.touches?.[0];
  if (!t) return;
  setSelected(layer.id);
  _drag = {
    id: layer.id,
    sx: t.clientX,
    sy: t.clientY,
    ox: layer.x,
    oy: layer.y,
  };
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("touchend", onTouchEnd);
}
function onTouchMove(ev) {
  if (!_drag) return;
  try {
    if (ev?.cancelable) ev.preventDefault();
  } catch {}
  const t = ev?.touches?.[0];
  if (!t) return;
  const l = layers.find((x) => x.id === _drag.id);
  if (!l) return;
  const dx = t.clientX - _drag.sx;
  const dy = t.clientY - _drag.sy;
  l.x = clamp(_drag.ox + dx / 3.2, 5, 95);
  l.y = clamp(_drag.oy + dy / 6.0, 8, 92);
}
function onTouchEnd() {
  _drag = null;
  window.removeEventListener("touchmove", onTouchMove);
  window.removeEventListener("touchend", onTouchEnd);
}

function onFrameMouseDown() {
  selectedId.value = "";
}
function onFrameTouchStart() {
  selectedId.value = "";
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

/* ===== Drawing canvas ===== */
const drawCanvasEl = ref(null);
const draw = reactive({
  color: "#ff00ff",
  size: 8,
  drawing: false,
  ctx: null,
  history: [],
  dataUrl: "",
});

function setupCanvas() {
  const c = drawCanvasEl.value;
  const f = frameEl.value;
  if (!c || !f) return;
  const rect = f.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  c.width = Math.round(rect.width * dpr);
  c.height = Math.round(rect.height * dpr);
  c.style.width = rect.width + "px";
  c.style.height = rect.height + "px";
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  draw.ctx = ctx;
}

function pushHistory() {
  const c = drawCanvasEl.value;
  if (!c) return;
  try {
    const url = c.toDataURL("image/png");
    draw.history.push(url);
    draw.dataUrl = url;
    if (draw.history.length > 25) draw.history.shift();
  } catch {}
}

function drawLoadFromDataUrl(url) {
  const c = drawCanvasEl.value;
  const ctx = draw.ctx;
  if (!c || !ctx || !url) return;
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    const w = Number(String(c.style.width || "0").replace("px", "")) || 0;
    const h = Number(String(c.style.height || "0").replace("px", "")) || 0;
    if (w && h) ctx.drawImage(img, 0, 0, w, h);
  };
  img.src = url;
}

function drawUndo() {
  const c = drawCanvasEl.value;
  const ctx = draw.ctx;
  if (!c || !ctx) return;
  if (!draw.history.length) return;
  draw.history.pop();
  ctx.clearRect(0, 0, c.width, c.height);
  if (!draw.history.length) {
    draw.dataUrl = "";
    return;
  }
  const last = draw.history[draw.history.length - 1];
  draw.dataUrl = last;
  drawLoadFromDataUrl(last);
}

function drawClear() {
  const c = drawCanvasEl.value;
  const ctx = draw.ctx;
  if (!c || !ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  draw.history.splice(0, draw.history.length);
  draw.dataUrl = "";
}

function getLocalXY(ev) {
  const f = frameEl.value;
  if (!f) return { x: 0, y: 0 };
  const r = f.getBoundingClientRect();
  const x = "touches" in ev ? ev.touches?.[0]?.clientX || 0 : ev.clientX;
  const y = "touches" in ev ? ev.touches?.[0]?.clientY || 0 : ev.clientY;
  return { x: x - r.left, y: y - r.top };
}

function beginDraw(ev) {
  if (toolTab.value !== "draw") return;
  try {
    if (ev?.cancelable) ev.preventDefault();
  } catch {}
  const ctx = draw.ctx;
  if (!ctx) return;
  draw.drawing = true;
  const { x, y } = getLocalXY(ev);
  ctx.strokeStyle = draw.color;
  ctx.lineWidth = draw.size;
  ctx.beginPath();
  ctx.moveTo(x, y);
}
function moveDraw(ev) {
  if (!draw.drawing) return;
  try {
    if (ev?.cancelable) ev.preventDefault();
  } catch {}
  const ctx = draw.ctx;
  if (!ctx) return;
  const { x, y } = getLocalXY(ev);
  ctx.lineTo(x, y);
  ctx.stroke();
}
function endDraw() {
  if (!draw.drawing) return;
  draw.drawing = false;
  pushHistory();
}

/* ===== Music preview ===== */
const audioEl = ref(null);
const trackBank = [
  { id: "trk_demo_1", title: "Demo Beat 1 (ukázka)", url: "", duration: 30 },
  { id: "trk_demo_2", title: "Demo Beat 2 (ukázka)", url: "", duration: 30 },
];

const customMusic = reactive({
  id: "",
  name: "",
  url: "",
  durationSec: 0,
});

const availableTracks = computed(() => {
  const base = Array.isArray(trackBank) ? [...trackBank] : [];
  if (customMusic.id && customMusic.url) {
    base.unshift({
      id: customMusic.id,
      title: customMusic.name || "Moje audio",
      url: customMusic.url,
      duration: Number(customMusic.durationSec || 0) || 30,
    });
  }
  return base;
});

const music = reactive({ trackId: "", startSec: 0, volume: 0.8 });
const currentTrack = computed(
  () => availableTracks.value.find((t) => t.id === music.trackId) || null,
);

function revokeCustomMusicUrl() {
  try {
    if (customMusic.url) URL.revokeObjectURL(customMusic.url);
  } catch {}
  customMusic.id = "";
  customMusic.name = "";
  customMusic.url = "";
  customMusic.durationSec = 0;
}

async function onPickMusicFile(ev) {
  try {
    const f = ev?.target?.files?.[0] || null;
    if (!f) return;

    musicStop();
    revokeCustomMusicUrl();

    const localUrl = URL.createObjectURL(f);
    const localId = "trk_local_" + Date.now();
    let durationSec = 30;

    try {
      durationSec = await new Promise((resolve) => {
        const probe = document.createElement("audio");
        const done = (v) => {
          try {
            probe.src = "";
          } catch {}
          resolve(v);
        };
        probe.preload = "metadata";
        probe.onloadedmetadata = () => {
          const d = Math.max(1, Math.round(Number(probe.duration || 0) || 0));
          done(d || 30);
        };
        probe.onerror = () => done(30);
        probe.src = localUrl;
      });
    } catch {}

    customMusic.id = localId;
    customMusic.name = String(f.name || "Moje audio");
    customMusic.url = localUrl;
    customMusic.durationSec = Number(durationSec || 30) || 30;

    music.trackId = localId;
    music.startSec = 0;

    await nextTick();
    onTrackChanged();

    msg.value = { type: "ok", text: "Vlastní audio připraveno ✅" };
  } finally {
    try {
      if (ev?.target) ev.target.value = "";
    } catch {}
  }
}

function onTrackChanged() {
  musicStop();
  music.startSec = 0;
  const a = audioEl.value;
  const t = currentTrack.value;
  if (!a || !t) return;
  a.src = t.url || "";
  a.volume = music.volume;
}

function musicPlay() {
  const a = audioEl.value;
  const t = currentTrack.value;
  if (!a || !t) return;
  a.volume = music.volume;
  try {
    a.currentTime = Math.max(0, music.startSec || 0);
  } catch {}
  a.play().catch(() => {});
}
function musicStop() {
  const a = audioEl.value;
  if (!a) return;
  try {
    a.pause();
  } catch {}
}
function musicClear() {
  musicStop();
  music.trackId = "";
  music.startSec = 0;
  music.volume = 0.8;
  const a = audioEl.value;
  if (a) a.src = "";
  revokeCustomMusicUrl();
}

/* ===== Upload asset (best-effort, safe) ===== */
function _pickAny(obj, paths = []) {
  try {
    for (const p of paths) {
      const parts = String(p || "").split(".");
      let cur = obj;
      for (const k of parts)
        cur = cur && typeof cur === "object" ? cur[k] : undefined;
      if (cur !== undefined && cur !== null && String(cur).trim() !== "")
        return cur;
    }
  } catch (_) {}
  return "";
}

async function uploadStoryAsset(file) {
  if (!file) return "";
  uploadState.uploading = true;
  uploadState.lastError = "";
  uploadState.fileName = String(file.name || "");
  uploadState.assetId = "";

  const tryUrls = [
    "/api/digital/assets",
    "/digital/assets",
    "/api/digital/assets/upload",
    "/digital/assets/upload",
  ];

  const fd = new FormData();
  fd.append("file", file);

  let lastMsg = "";
  for (const u of tryUrls) {
    try {
      const csrfHeaders = await getCsrfHeaders();
      const res = await fetch(u, {
        method: "POST",
        credentials: "include",
        headers: csrfHeaders,
        body: fd,
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j?.ok === false || j?.success === false) {
        lastMsg = j?.error?.message || j?.message || "upload failed";
        continue;
      }

      const assetId =
        _pickAny(j, [
          "assetId",
          "data.assetId",
          "data.id",
          "data._id",
          "asset._id",
          "asset.id",
          "item._id",
          "item.id",
          "_id",
          "id",
        ]) || "";

      if (assetId) {
        uploadState.assetId = String(assetId);
        form.assetId = String(assetId);
        msg.value = { type: "ok", text: "Médium je připravené k publikaci ✅" };
        uploadState.uploading = false;
        return String(assetId);
      }

      lastMsg = j?.message || "missing assetId in response";
    } catch (e) {
      lastMsg = String(e?.message || e || "upload error");
    }
  }

  uploadState.lastError = lastMsg || "Upload se nepovedl.";
  msg.value = { type: "err", text: uploadState.lastError };
  uploadState.uploading = false;
  return "";
}

async function onPickAssetFile(ev) {
  try {
    const f = ev?.target?.files?.[0] || null;
    if (!f) return;
    await uploadStoryAsset(f);
  } finally {
    try {
      if (ev?.target) ev.target.value = "";
    } catch {}
  }
}

/* ===== Publish ===== */
function buildPayloadFromStorySnapshot(snap) {
  return {
    mediaKind: snap?.form?.mediaKind || "image",
    visibility: snap?.form?.visibility || "public",
    assetId: snap?.form?.assetId || "",
    caption: snap?.form?.caption || null,
    linkUrl: snap?.form?.linkUrl || null,
    editor: {
      mediaFit: snap?.mediaFit || "contain",
      mediaTransform: {
        zoom: typeof snap?.mediaZoom === "number" ? snap.mediaZoom : 1,
        pan: {
          x: typeof snap?.mediaPan?.x === "number" ? snap.mediaPan.x : 0,
          y: typeof snap?.mediaPan?.y === "number" ? snap.mediaPan.y : 0,
        },
      },
      layers: Array.isArray(snap?.layers)
        ? snap.layers.map((l) => ({
            kind: l.kind,
            text: l.kind === "text" ? l.text : null,
            emoji: l.kind === "emoji" ? l.emoji : null,
            sticker: l.kind === "sticker" ? l.sticker : null,
            x: l.x,
            y: l.y,
            scale: l.scale,
            rotate: l.rotate,
            fontSize: l.fontSize || null,
            color: l.color || null,
          }))
        : [],
      drawDataUrl: snap?.drawDataUrl || null,
      music: snap?.music?.trackId
        ? {
            trackId: snap.music.trackId,
            startSec: snap.music.startSec || 0,
            volume:
              typeof snap?.music?.volume === "number" ? snap.music.volume : 0.8,
          }
        : null,
    },
  };
}

async function publish() {
  persistActiveStoryItem();
  msg.value = null;
  createdStoryId.value = "";

  const queue = storyItems
    .map((item) => ({
      id: item.id,
      label: item.label,
      snap: item.id === activeStoryId.value ? snapshotCurrentStoryState() : item.draft,
    }))
    .filter((item) => item?.snap?.form?.assetId);

  if (!queue.length) {
    msg.value = {
      type: "err",
      text: uploadState.uploading
        ? "Počkej prosím na dokončení nahrávání média."
        : "Nejdřív vyber fotku nebo video pro story.",
    };
    return;
  }

  busy.value = true;
  try {
    const csrfHeaders = await getCsrfHeaders();
    const tryUrls = ["/api/stories"]; // TM_STORY_CREATE_API_ONLY_V1
    const publishedIds = [];

    for (const item of queue) {
      const payload = buildPayloadFromStorySnapshot(item.snap);
      let res = null;
      let j = {};

      for (const u of tryUrls) {
        res = await fetch(u, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...csrfHeaders,
          },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        j = await res.json().catch(() => ({}));
        if (res.ok && j?.ok !== false && j?.success !== false) break;
      }

      if (!res?.ok || j?.ok === false || j?.success === false) {
        const em =
          j?.error?.message || j?.message || ("Nepodařilo se vytvořit " + item.label + ".");
        msg.value = { type: "err", text: em };
        return;
      }

      const sid =
        j?.story?.storyId ||
        j?.data?.story?.storyId ||
        j?.data?.storyId ||
        j?.storyId ||
        j?._id ||
        "";

      if (sid) publishedIds.push(String(sid));
    }

    createdStoryId.value = publishedIds[publishedIds.length - 1] || "";
    msg.value = {
      type: "ok",
      text:
        publishedIds.length > 1
          ? "Stories vytvořeny ✅ (" + publishedIds.length + ")"
          : "Story vytvořena ✅",
    };

    /* TM_STORY_PUBLISH_REDIRECT_V2 */
    try {
      const r = String(Date.now());
      try {
        router.replace({ path: "/social/feed", query: { r } });
      } catch {
        try {
          router.push("/social/feed?r=" + encodeURIComponent(r));
        } catch {}
      }
    } catch {}
    /* /TM_STORY_PUBLISH_REDIRECT_V2 */
  } catch (e) {
    msg.value = { type: "err", text: String(e?.message || e) };
  } finally {
    busy.value = false;
  }
}

/* ===== Reset all ===== */
function resetAll() {
  msg.value = null;
  createdStoryId.value = "";

  form.mediaKind = "image";
  form.visibility = "public";
  form.assetId = "";
  form.caption = "";
  form.linkUrl = "";

  bg.color = "#020617";
  bg.preset = "none";

  layers.splice(0, layers.length);
  selectedId.value = "";

  textDraft.value = "";
  textSize.value = 34;
  textColor.value = "#ffffff";
  stickerDraft.value = "";

  showGuides.value = false;

  uploadState.uploading = false;
  uploadState.lastError = "";
  uploadState.fileName = "";
  uploadState.assetId = "";

  try {
    draw.history.splice(0, draw.history.length);
    drawClear();
  } catch {}

  musicClear();
  resetPreview();
}

/* ===== Lifecycle ===== */
function onResize() {
  try {
    setupCanvas();
  } catch {}
}

onMounted(async () => {
  await nextTick();
  setupCanvas();

  const f = frameEl.value;
  if (f) {
    f.addEventListener("mousedown", beginDraw);
    f.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);

    f.addEventListener("touchstart", beginDraw, { passive: true });
    f.addEventListener("touchmove", moveDraw, { passive: false });
    window.addEventListener("touchend", endDraw);
  }

  window.addEventListener("resize", onResize);

  try {
    const item = storyItems.find((x) => x.id === activeStoryId.value);
    if (item && item.draft) applyStorySnapshot(item.draft);
    else resetAll();
  } catch {}
});

onBeforeUnmount(() => {
  if (_objectUrl) URL.revokeObjectURL(_objectUrl);
  try {
    onDragEnd();
  } catch {}
  try {
    onTouchEnd();
  } catch {}
  try {
    onStageMouseUp();
  } catch {}
  try {
    window.removeEventListener("resize", onResize);
  } catch {}
  try {
    musicStop();
  } catch {}
  try {
    persistActiveStoryItem();
  } catch {}
});
</script>

<style scoped>
.ts-root {
  min-height: 100vh;
  padding: 20px;
  color: #e5e7eb;
}
.ts-head {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  margin: 4px auto 14px;
  max-width: 1180px;
}
.ts-back {
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(2, 6, 23, 0.55);
  color: #e5e7eb;
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
}
.ts-muted {
  opacity: 0.75;
}

.ts-grid {
  max-width: 1180px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 14px;
}
@media (max-width: 980px) {
  .ts-grid {
    grid-template-columns: 1fr;
  }
}

.ts-previewCard,
.ts-controlsCard {
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 18px;
  padding: 14px;
}

.ts-storyRail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}
.ts-storyRailTrack {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.ts-storyRailTrack::-webkit-scrollbar {
  display: none;
}
.ts-storyRailActions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.ts-storyChip,
.ts-storyRailBtn {
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(2, 6, 23, 0.42);
  color: #e5e7eb;
  border-radius: 999px;
  min-height: 38px;
  padding: 0 14px;
  cursor: pointer;
}
.ts-storyRailBtn--ghost {
  background: rgba(2, 6, 23, 0.25);
}
.ts-storyChip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}
.ts-storyChip.on {
  border-color: rgba(56, 189, 248, 0.45);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.16);
}
.ts-storyChipIndex {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(56, 189, 248, 0.18);
  font-size: 12px;
  font-weight: 700;
}
.ts-storyChipLabel {
  font-size: 13px;
  font-weight: 700;
}

.ts-previewFrame {
  width: 100%;
  aspect-ratio: 9/16;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  overflow: hidden;
  background: rgba(2, 6, 23, 0.75);
  position: relative;
}

.ts-previewTop {
  position: absolute;
  left: 10px;
  top: 10px;
  display: flex;
  gap: 8px;
  z-index: 7;
  flex-wrap: wrap;
}
.ts-pill {
  font-size: 12px;
  padding: 7px 10px;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.18);
}
.ts-pill--btn {
  cursor: pointer;
}
.ts-pill--btn.on {
  border-color: rgba(56, 189, 248, 0.55);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18);
}

.ts-guides {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}
.ts-guide {
  position: absolute;
  background: rgba(56, 189, 248, 0.22);
}
.ts-guide--h {
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
}
.ts-guide--v {
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1px;
}
.ts-guide--safe {
  left: 8%;
  right: 8%;
  top: 8%;
  bottom: 8%;
  border: 1px dashed rgba(56, 189, 248, 0.22);
  background: transparent;
}

.ts-previewBody {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ts-previewStage {
  /* TS_STORY_STAGE_TOUCHACTION_V1 */
  touch-action: none;
  /* /TS_STORY_STAGE_TOUCHACTION_V1 */
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-x pan-y;
  cursor: grab;
}
.ts-previewStage:active {
  cursor: grabbing;
}
.ts-previewStage .ts-media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: var(--ts-media-fit, cover);
  user-select: none;
  -webkit-user-drag: none;
  transform-origin: 50% 50%;
  will-change: transform;
}

.ts-empty {
  text-align: center;
  padding: 22px;
  opacity: 0.85;
}
.ts-emptyTitle {
  font-size: 16px;
  font-weight: 700;
}
.ts-emptyHint {
  font-size: 12px;
  opacity: 0.75;
  margin-top: 6px;
}

.ts-drawCanvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4;
  pointer-events: none;
}
.ts-drawCanvas.is-on {
  pointer-events: auto;
}

.ts-layer {
  position: absolute;
  z-index: 5;
  padding: 6px 8px;
  border-radius: 14px;
  background: rgba(2, 6, 23, 0.2);
  border: 1px solid rgba(148, 163, 184, 0.1);
  user-select: none;
  cursor: grab;
  max-width: 86%;
  text-align: center;
}
.ts-layer.is-selected {
  border-color: rgba(56, 189, 248, 0.55);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
}
.ts-layerText {
  white-space: pre-wrap;
}
.ts-layerEmoji {
  filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.35));
}
.ts-layerSticker {
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.ts-handle {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(2, 6, 23, 0.75);
  color: #e5e7eb;
  cursor: pointer;
  font-size: 12px;
}

.ts-previewBottom {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  z-index: 7;
  display: flex;
  justify-content: center;
}
.ts-cta {
  font-size: 12px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

/* controls */
.ts-row {
  margin: 10px 0;
}
.ts-row2 {
  display: grid;
  grid-template-columns: 1fr 140px;
  gap: 10px;
}
.ts-label {
  display: block;
  font-size: 12px;
  opacity: 0.85;
  margin-bottom: 6px;
}
.ts-input {
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(2, 6, 23, 0.55);
  color: #e5e7eb;
  padding: 10px 12px;
}
.ts-color {
  padding: 6px 8px;
  height: 42px;
}
.ts-hint {
  font-size: 12px;
  opacity: 0.75;
  margin-top: 6px;
}

.ts-actions {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.ts-btn {
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(56, 189, 248, 0.16);
  color: #e5e7eb;
}
.ts-btn--ghost {
  background: rgba(2, 6, 23, 0.35);
}
.ts-btn--ghost.on {
  border-color: rgba(56, 189, 248, 0.55);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18);
}

.ts-msg {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
}
.ts-msg.is-ok {
  background: rgba(34, 197, 94, 0.12);
}
.ts-msg.is-err {
  background: rgba(239, 68, 68, 0.1);
}
.ts-created {
  margin-top: 10px;
}

.ts-tabs {
  display: flex;
  gap: 8px;
  margin: 12px 0 6px;
  flex-wrap: wrap;
}
.ts-tab {
  border-radius: 999px;
  padding: 8px 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(2, 6, 23, 0.35);
  color: #e5e7eb;
  cursor: pointer;
}
.ts-tab.on {
  background: rgba(56, 189, 248, 0.16);
  border-color: rgba(56, 189, 248, 0.35);
}

.ts-panel {
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 14px;
  padding: 10px 12px;
  background: rgba(2, 6, 23, 0.2);
}

.ts-emojiGrid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
}
.ts-emojiBtn {
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(2, 6, 23, 0.35);
  color: #e5e7eb;
  padding: 10px 0;
  cursor: pointer;
  font-size: 18px;
}

.ts-advanced {
  margin-top: 10px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 14px;
  padding: 10px 12px;
  background: rgba(2, 6, 23, 0.25);
}
.ts-advanced summary {
  cursor: pointer;
  opacity: 0.9;
}
.ts-ops {
  margin-top: 10px;
}


/* TM_STORY_MOBILE_UX_V1 */
@media (max-width: 980px) {
  .ts-root {
    min-height: 100dvh;
    padding: 0;
    background:
      linear-gradient(180deg, rgba(5, 8, 22, 0.98), rgba(7, 11, 27, 1));
    overflow: hidden;
  }

  .ts-head {
    position: sticky;
    top: 0;
    z-index: 70;
    padding: 10px 12px 8px;
    margin: 0;
    background: rgba(5, 8, 22, 0.92);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  }

  .ts-head h1 {
    font-size: 1rem;
    line-height: 1.15;
  }

  .ts-head .ts-muted {
    display: none;
  }

  .ts-back {
    min-height: 42px;
    min-width: 42px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 0.92rem;
    font-weight: 700;
  }

  .ts-grid {
    display: block;
    max-width: 100%;
    margin: 0;
    padding: 0;
  }

  .ts-previewCard,
  .ts-controlsCard {
    width: 100%;
    max-width: 100%;
  }

  .ts-previewCard {
    position: fixed;
    left: 0;
    right: 0;
    top: 61px;
    bottom: calc(180px + env(safe-area-inset-bottom, 0px));
    z-index: 20;
    padding: 8px 10px 10px;
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    overflow: hidden;
  }

  .ts-storyRail {
    width: min(100%, 430px);
    flex: 0 0 auto;
    gap: 8px;
    margin: 0 0 8px;
  }

  .ts-storyRailTrack {
    padding-bottom: 0;
  }

  .ts-storyRailActions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .ts-storyChip,
  .ts-storyRailBtn {
    min-height: 40px;
    justify-content: center;
    backdrop-filter: blur(10px);
  }

  .ts-storyChip {
    flex: 0 0 auto;
  }

  .ts-storyChipLabel {
    white-space: nowrap;
  }

  .ts-previewFrame {
    width: min(100%, 430px);
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    max-height: 100%;
    margin: 0 auto;
    border-radius: 22px;
    border: 1px solid rgba(148, 163, 184, 0.16);
    background: #020617;
    box-shadow:
      inset 0 0 0 1px rgba(255,255,255,0.03),
      0 18px 40px rgba(0,0,0,0.34);
  }

  .ts-previewTop {
    left: 10px;
    right: 10px;
    top: 10px;
    gap: 8px;
    z-index: 15;
    flex-wrap: wrap;
  }

  .ts-pill,
  .ts-pill--btn {
    min-height: 34px;
    display: inline-flex;
    align-items: center;
    padding: 0 11px;
    border-radius: 999px;
    background: rgba(2, 6, 23, 0.52);
    backdrop-filter: blur(10px);
  }

  .ts-previewBody {
    position: absolute;
    inset: 0;
  }

  .ts-previewStage {
    position: absolute;
    inset: 0;
    border-radius: 0;
  }

  .ts-previewStage .ts-media {
    object-fit: var(--ts-media-fit, cover);
  }

  .ts-empty {
    width: min(84%, 420px);
    margin: auto;
    padding: 22px 18px;
    border-radius: 22px;
    background: rgba(2, 6, 23, 0.42);
    border: 1px dashed rgba(148, 163, 184, 0.24);
    backdrop-filter: blur(10px);
  }

  .ts-guides {
    z-index: 12;
  }

  .ts-drawCanvas {
    z-index: 13;
  }

  .ts-layer {
    z-index: 14;
    max-width: 82%;
    padding: 8px 12px;
    border-radius: 18px;
    background: rgba(2, 6, 23, 0.18);
    border-color: rgba(255,255,255,0.08);
    backdrop-filter: blur(8px);
  }

  .ts-layer.is-selected {
    border-color: rgba(96, 165, 250, 0.65);
    box-shadow:
      0 0 0 2px rgba(96, 165, 250, 0.24),
      0 12px 24px rgba(0,0,0,0.22);
  }

  .ts-handle {
    width: 30px;
    height: 30px;
  }

  .ts-previewBottom {
    left: 10px;
    right: 10px;
    bottom: 10px;
    z-index: 15;
  }

  .ts-cta {
    min-height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
    border-radius: 999px;
    background: rgba(2, 6, 23, 0.52);
    backdrop-filter: blur(10px);
  }

  .ts-controlsCard {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 80;
    padding: 10px 10px calc(12px + env(safe-area-inset-bottom, 0px));
    border-radius: 22px 22px 0 0;
    border: 1px solid rgba(148, 163, 184, 0.14);
    border-bottom: 0;
    background: rgba(5, 8, 22, 0.94);
    backdrop-filter: blur(16px);
    box-shadow: 0 -16px 46px rgba(0, 0, 0, 0.32);
    max-height: min(34dvh, 300px);
    overflow: auto;
  }

  .ts-controlsCard::before {
    content: "";
    display: block;
    width: 42px;
    height: 5px;
    margin: 0 auto 10px;
    border-radius: 999px;
    background: rgba(226, 232, 240, 0.28);
  }

  .ts-controlsCard > .ts-row:nth-of-type(-n+4) {
    display: none !important;
  }

  .ts-controlsCard > .ts-panel:first-of-type {
    display: none !important;
  }

  .ts-row {
    margin: 0 0 12px;
  }

  .ts-row2 {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .ts-label {
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    opacity: 0.78;
  }

  .ts-input,
  select.ts-input,
  input.ts-input,
  textarea.ts-input {
    min-height: 46px;
    font-size: 16px;
    border-radius: 14px;
    padding: 12px 14px;
  }

  .ts-tabs {
    display: flex;
    gap: 8px;
    margin: 0 0 10px;
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    padding-bottom: 2px;
    scrollbar-width: none;
  }

  .ts-tabs::-webkit-scrollbar {
    display: none;
  }

  .ts-tab {
    min-height: 44px;
    min-width: 82px;
    flex: 0 0 auto;
    border-radius: 14px;
    font-size: 0.88rem;
    justify-content: center;
  }

  .ts-panel {
    border-radius: 16px;
    padding: 12px;
  }

  .ts-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 12px;
    padding: 0;
    background: transparent;
    border: 0;
    box-shadow: none;
  }

  .ts-btn {
    min-height: 46px;
    border-radius: 14px;
    font-size: 0.92rem;
    font-weight: 700;
    justify-content: center;
  }

  .ts-emojiGrid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .ts-emojiBtn {
    min-height: 50px;
    border-radius: 14px;
    font-size: 1.2rem;
  }

  .ts-created,
  .ts-msg,
  .ts-advanced {
    border-radius: 14px;
  }
}

@media (max-width: 640px) {
  .ts-head {
    padding-left: 10px;
    padding-right: 10px;
  }

  .ts-previewCard {
    top: 57px;
    bottom: calc(172px + env(safe-area-inset-bottom, 0px));
    padding-left: 8px;
    padding-right: 8px;
  }

  .ts-storyRail,
  .ts-previewFrame {
    width: 100%;
  }

  .ts-controlsCard {
    max-height: min(33dvh, 285px);
    padding-left: 10px;
    padding-right: 10px;
  }

  .ts-tab {
    min-width: 78px;
    font-size: 0.82rem;
  }

  .ts-storyChip,
  .ts-storyRailBtn {
    min-height: 38px;
  }
}
/* /TM_STORY_MOBILE_UX_V1 */


</style>
