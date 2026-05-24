<template>
  <div class="cg-page">
    <div class="cg-bg"></div>

    <div class="cg-shell">
      <header class="cg-hero">
        <div class="cg-hero__cover">
          <img
            v-if="coverPreviewUrl"
            :src="coverPreviewUrl"
            alt=""
            class="cg-hero__coverImg"
          />
          <div v-else class="cg-hero__coverFallback"></div>
        </div>

        <div class="cg-hero__body">
          <div class="cg-hero__avatarWrap">
            <div class="cg-hero__avatar">
              <img v-if="avatarPreviewUrl" :src="avatarPreviewUrl" alt="" />
              <div v-else class="cg-hero__avatarFallback">
                {{ avatarInitial }}
              </div>
            </div>
          </div>

          <div class="cg-hero__meta">
            <div class="cg-hero__eyebrow">
              {{ isOwner ? "Správa galerie" : "Veřejná galerie" }}
            </div>
            <h1 class="cg-hero__name">{{ displayName }}</h1>
            <div class="cg-hero__handle">@{{ handleText }}</div>
            <p class="cg-hero__bio">{{ bioText }}</p>

            <div class="cg-stats">
              <div class="cg-stat">
                <span>Fotky</span>
                <b>{{ fmt(filteredPhotos.length) }}</b>
              </div>
              <div class="cg-stat">
                <span>Videa</span>
                <b>{{ fmt(filteredVideos.length) }}</b>
              </div>
              <div class="cg-stat">
                <span>Produkty</span>
                <b>{{ fmt(filteredProducts.length) }}</b>
              </div>
              <div class="cg-stat">
                <span>Flixy</span>
                <b>{{ fmt(filteredFlixy.length) }}</b>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section v-if="isOwner" class="cg-manager">
        <div class="cg-manager__head">
          <div>
            <h2>Správa vrstev galerie</h2>
            <p>
              Tady si uživatel ukládá profilovou, úvodní, fotky a videa.
              Veřejnost uvidí jen public obsah. Owner vidí vše.
            </p>
          </div>
          <div class="cg-badges">
            <span class="cg-badge">public</span>
            <span class="cg-badge">friends</span>
            <span class="cg-badge">private</span>
          </div>
        </div>

        <div class="cg-manager__grid">
          <label class="cg-field">
            <span>Bucket</span>
            <select v-model="uploadBucket">
              <option value="avatar">Profilová</option>
              <option value="cover">Úvodní</option>
              <option value="photos">Fotky</option>
              <option value="videos">Videa</option>
            </select>
          </label>

          <label class="cg-field">
            <span>Viditelnost</span>
            <select v-model="uploadVisibility">
              <option value="public">Veřejná</option>
              <option value="friends">Jen přátelé</option>
              <option value="private">Jen uživatel</option>
            </select>
          </label>

          <label class="cg-field cg-field--wide">
            <span>URL média</span>
            <input
              v-model="urlDraft"
              type="text"
              placeholder="https://..."
              @keydown.enter.prevent="addByUrl"
            />
          </label>
        </div>

        <div class="cg-manager__actions">
          <button
            type="button"
            class="cg-btn cg-btn--primary"
            @click="addByUrl"
            :disabled="busy"
          >
            Přidat URL
          </button>
          <button
            type="button"
            class="cg-btn"
            @click="pickFiles"
            :disabled="busy"
          >
            Nahrát z PC / Telefonu
          </button>
          <button
            v-if="isOwner && visibilityFilter !== 'all'"
            type="button"
            class="cg-btn"
            @click="visibilityFilter = 'all'"
          >
            Zobrazit vše
          </button>
          <input
            ref="fileInput"
            class="cg-hiddenInput"
            type="file"
            :accept="uploadBucket === 'videos' ? 'video/*' : 'image/*'"
            multiple
            @change="onPickFiles"
          />
        </div>

        <div v-if="saveMsg" class="cg-saveMsg">{{ saveMsg }}</div>

        <section v-if="isOwner" class="cg-editorCard">
          <div class="cg-editorCard__head">
            <div>
              <h3>Editor média před uložením</h3>
              <p>
                Tady si médium připravíš, uložíš nebo rovnou publikuješ do
                feedu.
              </p>
            </div>

            <div class="cg-editorCard__meta">
              <span class="cg-editorChip">
                {{ editorKind === "video" ? "🎬 Video" : "🖼️ Fotka" }}
              </span>
              <span class="cg-editorChip">
                {{
                  editorTarget === "avatar"
                    ? "Profilová"
                    : editorTarget === "cover"
                      ? "Úvodní"
                      : "Galerie"
                }}
              </span>
              <span class="cg-editorChip">
                {{
                  editorVisibility === "public"
                    ? "Veřejná"
                    : editorVisibility === "friends"
                      ? "Přátelé"
                      : "Soukromá"
                }}
              </span>
            </div>
          </div>

          <input
            ref="editorFileInput"
            class="cg-hiddenInput"
            type="file"
            accept="image/*,video/*"
            @change="onEditorFilePicked"
          />

          <div class="cg-editorWorkspace">
            <aside class="cg-editorRail cg-editorRail--left">
              <div class="cg-editorPanel">
                <div class="cg-editorPanel__head">
                  <h4>Zdroj média</h4>
                  <p>Načti URL nebo vyber soubor z počítače.</p>
                </div>

                <label class="cg-field">
                  <span>Zdroj URL</span>
                  <input
                    v-model="editorSourceUrl"
                    class="cg-input"
                    type="text"
                    placeholder="https://..."
                    @keydown.enter.prevent="applyEditorUrl"
                  />
                </label>

                <div class="cg-editorStack">
                  <button type="button" class="cg-btn" @click="pickEditorFile">
                    Vybrat z PC / Telefonu
                  </button>
                  <button type="button" class="cg-btn" @click="applyEditorUrl">
                    Načíst URL
                  </button>
                </div>
              </div>

              <div class="cg-editorPanel">
                <div class="cg-editorPanel__head">
                  <h4>Cíl a viditelnost</h4>
                  <p>Kam se médium uloží a kdo ho uvidí.</p>
                </div>

                <label class="cg-field">
                  <span>Cíl</span>
                  <select v-model="editorTarget" class="cg-input">
                    <option value="avatar">Profilová</option>
                    <option value="cover">Úvodní</option>
                    <option value="gallery">Galerie</option>
                  </select>
                </label>

                <label class="cg-field">
                  <span>Viditelnost</span>
                  <select v-model="editorVisibility" class="cg-input">
                    <option value="public">Veřejná</option>
                    <option value="friends">Jen přátelé</option>
                    <option value="private">Jen já</option>
                  </select>
                </label>

                <label class="cg-field">
                  <span>Popisek k publikaci</span>
                  <textarea
                    v-model="editorCaption"
                    class="cg-input cg-input--textarea"
                    rows="4"
                    placeholder="Napiš popisek k fotce nebo videu..."
                  ></textarea>
                </label>

                <div class="cg-editorInlineActions">
                  <button
                    type="button"
                    class="cg-editorBtn"
                    :disabled="busy"
                    @click="openEditorEmojiPicker('caption', $event)"
                  >
                    😀 Emoji
                  </button>

                  <button
                    type="button"
                    class="cg-editorBtn"
                    :disabled="busy || !editorPreviewUrl"
                    @click="openEditorEmojiPicker('layer', $event)"
                  >
                    ✨ Na fotku
                  </button>

                  <button
                    type="button"
                    class="cg-editorBtn"
                    :disabled="
                      busy ||
                      !editorPreviewUrl ||
                      !String(editorCaption || '').trim()
                    "
                    @click="addEditorTextLayerFromCaption()"
                  >
                    📝 Text
                  </button>
                </div>

                <div class="cg-editorStack">
                  <button
                    type="button"
                    class="cg-btn"
                    :disabled="busy || !editorPreviewUrl"
                    @click="applyEditorToLayer"
                  >
                    {{ busy ? "Ukládám..." : "Uložit" }}
                  </button>

                  <button
                    type="button"
                    class="cg-btn cg-btn--primary"
                    :disabled="
                      busy ||
                      !editorPreviewUrl ||
                      editorVisibility === 'private'
                    "
                    @click="publishEditorToFeed"
                  >
                    {{ busy ? "Publikuji..." : "Publikovat" }}
                  </button>
                </div>
              </div>

              <div class="cg-editorPanel">
                <div class="cg-editorPanel__head">
                  <h4>Rychlé akce</h4>
                  <p>Okamžité srovnání a vrácení editoru.</p>
                </div>

                <div class="cg-editorStack">
                  <button
                    type="button"
                    class="cg-btn"
                    @click="centerEditorMedia"
                  >
                    Vycentrovat
                  </button>
                  <button
                    type="button"
                    class="cg-btn"
                    @click="resetEditorAdjustments"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </aside>

            <div class="cg-editorStage">
              <div class="cg-editorStage__bar">
                <div class="cg-editorStage__title">
                  <b>Pracovní plocha</b>
                  <span>
                    {{ editorPreviewHint }}
                  </span>
                </div>
              </div>
              <div class="cg-editorStage__actions">
                <button
                  type="button"
                  class="cg-editorZoomBtn"
                  @click="stepEditorZoom(-0.1)"
                >
                  −
                </button>
                <button
                  type="button"
                  class="cg-editorZoomBtn"
                  @click="resetEditorZoomPan"
                >
                  Reset
                </button>
                <button
                  type="button"
                  class="cg-editorZoomBtn"
                  @click="stepEditorZoom(0.1)"
                >
                  +
                </button>
              </div>
              <div
                @wheel.prevent="onEditorWheel"
                class="cg-editorPreview"
                :style="{
                  cursor: editorIsDragging
                    ? 'grabbing'
                    : editorZoom > 1
                      ? 'grab'
                      : 'default',
                }"
                :class="[
                  'is-' + editorKind,
                  'is-target-' + editorTarget,
                  { 'is-dragging': editorIsDragging },
                ]"
                @mousedown="startEditorPan"
                @mousemove="moveEditorPan"
                @mouseup="endEditorPan"
                @mouseleave="endEditorPan"
                @touchstart.prevent="startEditorPan"
                @touchmove.prevent="moveEditorPan"
                @touchend="endEditorPan"
                @touchcancel="endEditorPan"
              >
                <div
                  v-if="editorPreviewUrl"
                  class="cg-editorPreviewShell"
                  :class="'is-target-' + editorTarget"
                >
                  <img
                    v-if="editorPreviewUrl && editorKind === 'image'"
                    :src="editorPreviewUrl"
                    alt=""
                    :style="editorPreviewStyle"
                    draggable="false"
                  />
                  <video
                    v-else-if="editorPreviewUrl && editorKind === 'video'"
                    :src="editorPreviewUrl"
                    muted
                    playsinline
                    controls
                    :style="editorPreviewStyle"
                  ></video>

                  <button
                    v-for="layer in editorLayers"
                    :key="layer.id"
                    class="cg-editorLayer"
                    :style="editorLayerStyle(layer)"
                    @mousedown.stop="startEditorLayerDrag(layer, $event)"
                    @click.stop="editorActiveLayerId = layer.id"
                  >
                    {{ layer.content }}

                    <span
                      v-if="editorActiveLayerId === layer.id"
                      @click.stop="removeEditorLayer(layer.id)"
                      style="
                        position: absolute;
                        top: -8px;
                        right: -8px;
                        background: red;
                        color: white;
                        border-radius: 50%;
                        padding: 2px 6px;
                      "
                    >
                      ✕
                    </span>
                  </button>
                </div>

                <div v-else class="cg-editorPreview__empty">
                  Sem se zobrazí náhled média před uložením.
                </div>
              </div>
            </div>

            <aside class="cg-editorRail cg-editorRail--right">
              <div class="cg-editorPanel">
                <div class="cg-editorPanel__head">
                  <h4>Základní úpravy</h4>
                  <p>Nejpoužívanější ovladače pro rychlý výsledek.</p>
                </div>

                <div class="cg-editorSliders">
                  <label class="cg-field">
                    <span>Zoom {{ Number(editorZoom).toFixed(2) }}×</span>
                    <input
                      v-model.number="editorZoom"
                      class="cg-range"
                      type="range"
                      min="0.2"
                      max="2.5"
                      step="0.01"
                    />
                  </label>

                  <label class="cg-field">
                    <span>Jas {{ Number(editorBrightness).toFixed(2) }}</span>
                    <input
                      v-model.number="editorBrightness"
                      class="cg-range"
                      type="range"
                      min="0.6"
                      max="1.8"
                      step="0.01"
                    />
                  </label>

                  <label class="cg-field">
                    <span
                      >Kontrast {{ Number(editorContrast).toFixed(2) }}</span
                    >
                    <input
                      v-model.number="editorContrast"
                      class="cg-range"
                      type="range"
                      min="0.6"
                      max="1.8"
                      step="0.01"
                    />
                  </label>

                  <label class="cg-field">
                    <span>Sytost {{ Number(editorSaturate).toFixed(2) }}</span>
                    <input
                      v-model.number="editorSaturate"
                      class="cg-range"
                      type="range"
                      min="0"
                      max="2"
                      step="0.01"
                    />
                  </label>
                </div>
              </div>

              <div class="cg-editorPanel">
                <div class="cg-editorPanel__head">
                  <h4>Pokročilé</h4>
                  <p>Jemné doladění náhledu a způsobu zobrazení.</p>
                </div>

                <div class="cg-editorAdvanced">
                  <label class="cg-field">
                    <span
                      >Posun X {{ Number(editorOffsetX).toFixed(0) }} px</span
                    >
                    <input
                      v-model.number="editorOffsetX"
                      class="cg-range"
                      type="range"
                      min="-200"
                      max="200"
                      step="1"
                    />
                  </label>

                  <label class="cg-field">
                    <span
                      >Posun Y {{ Number(editorOffsetY).toFixed(0) }} px</span
                    >
                    <input
                      v-model.number="editorOffsetY"
                      class="cg-range"
                      type="range"
                      min="-200"
                      max="200"
                      step="1"
                    />
                  </label>

                  <label class="cg-field">
                    <span>Rotace {{ Number(editorRotate).toFixed(0) }}°</span>
                    <input
                      v-model.number="editorRotate"
                      class="cg-range"
                      type="range"
                      min="-180"
                      max="180"
                      step="1"
                    />
                  </label>

                  <label class="cg-field">
                    <span>Režim zobrazení</span>
                    <select v-model="editorFit" class="cg-input">
                      <option value="contain">Přizpůsobit</option>
                      <option value="cover">Vyplnit</option>
                      <option value="none">1:1</option>
                    </select>
                  </label>

                  <label class="cg-field cg-field--wide">
                    <span>Filtr</span>
                    <div class="cg-presetChips">
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{ 'is-active': editorFilterPreset === 'none' }"
                        @click="editorFilterPreset = 'none'"
                      >
                        Original
                      </button>
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{ 'is-active': editorFilterPreset === 'soft' }"
                        @click="editorFilterPreset = 'soft'"
                      >
                        Soft
                      </button>
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{
                          'is-active': editorFilterPreset === 'contrast',
                        }"
                        @click="editorFilterPreset = 'contrast'"
                      >
                        Contrast
                      </button>
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{ 'is-active': editorFilterPreset === 'warm' }"
                        @click="editorFilterPreset = 'warm'"
                      >
                        Warm
                      </button>
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{ 'is-active': editorFilterPreset === 'cold' }"
                        @click="editorFilterPreset = 'cold'"
                      >
                        Cold
                      </button>
                      <button
                        type="button"
                        class="cg-presetChip"
                        :class="{ 'is-active': editorFilterPreset === 'bw' }"
                        @click="editorFilterPreset = 'bw'"
                      >
                        B&amp;W
                      </button>
                    </div>
                  </label>
                </div>
              </div>
            </aside>
          </div>

          <div class="cg-editorCard__hint">
            Workspace editor je připravený pro další rozšíření — crop, presets,
            text, layers i export půjdou doplnit bez bourání layoutu.
          </div>
        </section>
      </section>

      <section class="cg-tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          class="cg-tab"
          :class="{ active: activeTab === t.key }"
          @click="activeTab = t.key"
        >
          <span>{{ t.label }}</span>
          <b>{{ fmt(tabCount(t.key)) }}</b>
        </button>
      </section>

      <section v-if="isOwner" class="cg-layerTabs">
        <button
          v-for="v in visibilityTabs"
          :key="v.key"
          type="button"
          class="cg-layerTab"
          :class="{ active: visibilityFilter === v.key }"
          @click="visibilityFilter = v.key"
        >
          {{ v.label }}
        </button>
      </section>

      <section v-if="loading" class="cg-state">Načítám galerii…</section>

      <section v-else-if="error" class="cg-state cg-state--error">
        {{ error }}
      </section>

      <template v-else>
        <section v-if="activeTab === 'avatar'" class="cg-single">
          <button
            v-if="avatarPreviewUrl"
            type="button"
            class="cg-singleCard"
            @click="
              openLightbox({
                    type: 'image',
                    url: avatarPreviewUrl,
                    title: 'Profilová fotka',
                  }, 'avatar', 0)
            "
          >
            <img :src="avatarPreviewUrl" alt="" />
            <div class="cg-singleCard__pill">
              {{ avatarVisibilityLabel }}
            </div>
          </button>
          <div v-else class="cg-empty">
            Uživatel zatím nemá profilovou fotku.
          </div>
        </section>

        <section v-else-if="activeTab === 'cover'" class="cg-single">
          <button
            v-if="coverPreviewUrl"
            type="button"
            class="cg-singleCard cg-singleCard--cover"
            @click="
              openLightbox({
                    type: 'image',
                    url: coverPreviewUrl,
                    title: 'Úvodní fotka',
                  }, 'cover', 0)
            "
          >
            <img :src="coverPreviewUrl" alt="" />
            <div class="cg-singleCard__pill">
              {{ coverVisibilityLabel }}
            </div>
          </button>
          <div v-else class="cg-empty">Uživatel zatím nemá úvodní fotku.</div>
        </section>

        <section v-else-if="activeTab === 'photos'" class="cg-grid">
          <button
            v-for="(item, i) in groupedPhotos"
            :key="'ph-' + i + '-' + String(item.url || item.albumCover || '')"
            type="button"
            class="cg-tile cg-tile--photo"
              :class="{ 'cg-tile--album': item.isAlbum }"
            @click="openLightbox(item, 'photos', item.lightboxIndex ?? i)"
          >
            <img :src="item.albumCover || item.url" alt="" />
              <div v-if="item.isAlbum" class="cg-tile__albumBadge">
                +{{ Math.max(0, Number(item.albumCount || 0) - 1) }}
              </div>
            <div class="cg-tile__meta">
              <span>{{ item.title || "Fotka" }}</span>
              <b>{{ item.isAlbum ? ('Album • ' + fmt(item.albumCount || 0)) : visibilityLabel(item.visibility) }}</b>
            </div>
          </button>
          <div v-if="!groupedPhotos.length" class="cg-empty">
            Zatím žádné fotky.
          </div>
        </section>

        <section v-else-if="activeTab === 'videos'" class="cg-grid">
          <button
            v-for="(item, i) in filteredVideos"
            :key="'vid-' + i + '-' + String(item.url || '')"
            type="button"
            class="cg-tile cg-tile--video"
            @click="openLightbox(item, 'videos', i)"
          >
            <video
              v-if="item.url"
              :src="item.url"
              muted
              playsinline
              preload="metadata"
            ></video>
            <div class="cg-tile__play">▶</div>
            <div class="cg-tile__meta">
              <span>{{ item.title || "Video" }}</span>
              <b>{{ visibilityLabel(item.visibility) }}</b>
            </div>
          </button>
          <div v-if="!filteredVideos.length" class="cg-empty">
            Zatím žádná videa.
          </div>
        </section>

        <section v-else-if="activeTab === 'products'" class="cg-products">
          <article
            v-for="(p, i) in filteredProducts"
            :key="'pr-' + String(p._id || p.id || i)"
            class="cg-product"
          >
            <div class="cg-product__cover">
              <img v-if="productCover(p)" :src="productCover(p)" alt="" />
              <div v-else class="cg-product__coverFallback">Produkt</div>
            </div>

            <div class="cg-product__body">
              <h3>{{ productTitle(p) }}</h3>
              <p v-if="productDesc(p)">{{ productDesc(p) }}</p>
            </div>
          </article>

          <div v-if="!filteredProducts.length" class="cg-empty">
            Zatím žádné veřejné digitální produkty.
          </div>
        </section>

        <section v-else-if="activeTab === 'flixy'" class="cg-products">
          <article
            v-for="(f, i) in filteredFlixy"
            :key="'fx-' + String(f._id || f.id || i)"
            class="cg-product"
          >
            <div class="cg-product__cover">
              <img v-if="flixyCover(f)" :src="flixyCover(f)" alt="" />
              <div v-else class="cg-product__coverFallback">Flixy</div>
            </div>

            <div class="cg-product__body">
              <h3>{{ flixyTitle(f) }}</h3>
              <p v-if="flixyDesc(f)">{{ flixyDesc(f) }}</p>
            </div>
          </article>

          <div v-if="!filteredFlixy.length" class="cg-empty">
            Zatím žádné veřejné Flixy.
          </div>
        </section>
      </template>
    </div>

    <div
      v-if="lightbox.open"
      class="cg-lightbox"
      role="dialog"
      aria-modal="true"
      @click.self="closeLightbox"
    >
      <button type="button" class="cg-lightbox__close" @click="closeLightbox">
        ✕
      </button>

        <button
          v-if="lightbox.items.length > 1"
          type="button"
          class="cg-lightbox__nav cg-lightbox__nav--prev"
          @click.stop="lightboxPrev"
        >
          ‹
        </button>

      <div
          class="cg-lightbox__card"
          @touchstart="onLightboxTouchStart"
          @touchend="onLightboxTouchEnd"
        >
          <div class="cg-lightbox__meta">
            <div class="cg-lightbox__title">
              {{ lightbox.title || (lightbox.type === "video" ? "Video" : "Fotka") }}
            </div>
            <div v-if="lightbox.items.length > 1" class="cg-lightbox__count">
              {{ lightbox.index + 1 }} / {{ lightbox.items.length }}
            </div>
          </div>
        <img
          v-if="lightbox.type === 'image'"
          :src="lightbox.url"
          alt=""
          class="cg-lightbox__img"
        />
        <video
          v-else-if="lightbox.type === 'video'"
          :src="lightbox.url"
          class="cg-lightbox__video"
          controls
          autoplay
          playsinline
        ></video>
      </div>

        <button
          v-if="lightbox.items.length > 1"
          type="button"
          class="cg-lightbox__nav cg-lightbox__nav--next"
          @click.stop="lightboxNext"
        >
          ›
        </button>
      </div>

      <div class="cg-emojiPickerWrap">
      <EmojiPicker
        :open="editorEmojiPickerOpen"
        :x="editorEmojiPickerX"
        :y="editorEmojiPickerY"
        @pick="onEditorEmojiPick"
        @close="closeEditorEmojiPicker"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import EmojiPicker from "../components/ui/EmojiPicker.vue";

const props = defineProps({
  handle: { type: String, default: "" },
});

const route = useRoute();

const loading = ref(true);
const error = ref("");
const busy = ref(false);
const saveMsg = ref("");

const me = ref({ user: null, creator: null, _raw: null });
const profile = ref({});
const posts = ref([]);
const products = ref([]);
const flixy = ref([]);
const ownerLayers = ref({
  avatar: null,
  cover: null,
  photos: [],
  videos: [],
});

const activeTab = ref("photos");
const visibilityFilter = ref("all");
const uploadBucket = ref("photos");
const uploadVisibility = ref("public");
const urlDraft = ref("");
const fileInput = ref(null);
const editorFileInput = ref(null);
const editorSourceUrl = ref("");
const editorTarget = ref("avatar");

// TM_GALLERY_TARGET_FROM_ROUTE_V1
onMounted(() => {
  try {
    const q = String(route?.query?.target || "")
      .trim()
      .toLowerCase();

    if (q === "avatar" || q === "cover" || q === "gallery") {
      editorTarget.value = q;
    }
  } catch {}
});

const editorVisibility = ref("public");
const editorCaption = ref("");
const editorPreviewUrl = ref("");
const editorKind = ref("image");
const editorZoom = ref(1);
const editorBrightness = ref(1);
const editorContrast = ref(1);
const editorSaturate = ref(1);
const editorOffsetX = ref(0);
const editorOffsetY = ref(0);
const editorRotate = ref(0);
const editorFit = ref("contain");
const editorFilterPreset = ref("none");
const editorPickedFile = ref(null);
const editorIsDragging = ref(false);
const editorLayers = ref([]);
const editorActiveLayerId = ref("");
const editorDraggingLayerId = ref("");

const editorEmojiPickerOpen = ref(false);
const editorEmojiPickerX = ref(100);
const editorEmojiPickerY = ref(100);
const editorEmojiPickerMode = ref("caption");

const lightbox = ref({
  open: false,
  type: "image",
  url: "",
  title: "",
  items: [],
  index: 0,
  listKey: "single",
  touchStartX: 0,
});

let __lightboxKeyHandlerBound = false;

const tabs = [
  { key: "avatar", label: "Profilová" },
  { key: "cover", label: "Úvodní" },
  { key: "photos", label: "Fotky" },
  { key: "videos", label: "Videa" },
  { key: "products", label: "Produkty" },
  { key: "flixy", label: "Flixy" },
];

const visibilityTabs = [
  { key: "all", label: "Vše" },
  { key: "public", label: "Veřejné" },
  { key: "friends", label: "Přátelé" },
  { key: "private", label: "Soukromé" },
];

const handleParam = computed(() => {
  try {
    const fromProps = props?.handle ? String(props.handle) : "";
    const fromRoute = route?.params?.handle ? String(route.params.handle) : "";
    const fromQuery = route?.query?.handle ? String(route.query.handle) : "";
    const fromPath =
      String(route?.path || "")
        .split("/")
        .filter(Boolean)
        .slice(-2)[0] || "";
    return (fromProps || fromRoute || fromQuery || fromPath || "__me").trim();
  } catch {
    return "__me";
  }
});

const meHandle = computed(() => {
  const c = me.value?.creator || null;
  const u = me.value?.user || null;
  const h =
    c?.slug ||
    c?.handle ||
    u?.handle ||
    u?.username ||
    u?.slug ||
    u?.publicHandle ||
    "";
  return normalizeHandle(h);
});

const resolvedHandle = computed(() => {
  const hp = normalizeHandle(handleParam.value);
  if (hp === "__me") return normalizeHandle(meHandle.value);
  return hp;
});

const isOwner = computed(() => {
  const hp = normalizeHandle(handleParam.value);
  if (hp === "__me") return true;
  return (
    !!resolvedHandle.value &&
    !!meHandle.value &&
    resolvedHandle.value === meHandle.value
  );
});

const displayName = computed(() => {
  const p = profile.value || {};
  return p.displayName || p.name || p.fullName || "Trezzo User";
});

const handleText = computed(() => {
  const p = profile.value || {};
  return normalizeHandle(
    p.handle || p.slug || resolvedHandle.value || meHandle.value || "trezzo",
  );
});

const bioText = computed(() => {
  const p = profile.value || {};
  return p.bio || "Galerie uživatele.";
});

const avatarUrl = computed(() => {
  const p = profile.value || {};
  return normalizeAssetUrl(p.avatarUrl || p.avatar || p.photoUrl || "");
});

const coverUrl = computed(() => {
  const p = profile.value || {};
  return normalizeAssetUrl(
    p.bannerUrl || p.banner || p.coverUrl || p.cover || "",
  );
});

const avatarPreviewUrl = computed(() => {
  return ownerLayers.value?.avatar?.url || avatarUrl.value || "";
});

const coverPreviewUrl = computed(() => {
  return ownerLayers.value?.cover?.url || coverUrl.value || "";
});

const avatarVisibilityLabel = computed(() =>
  visibilityLabel(ownerLayers.value?.avatar?.visibility || "public"),
);

const coverVisibilityLabel = computed(() =>
  visibilityLabel(ownerLayers.value?.cover?.visibility || "public"),
);

const avatarInitial = computed(() => {
  const x = String(displayName.value || "T").trim();
  return x ? x.slice(0, 1).toUpperCase() : "T";
});

const publicMediaItems = computed(() => {
  const out = [];
  for (const post of Array.isArray(posts.value) ? posts.value : []) {
    const media = Array.isArray(post?.media) ? post.media : [];
    for (const m of media) {
      const url = normalizeAssetUrl(
        m?.url || m?.src || m?.thumbUrl || m?.previewUrl || "",
      );
      if (!url) continue;
      out.push({
        ...m,
        url,
        postId: post?._id || post?.id || post?.postId || null,
        title: post?.text || post?.caption || post?.title || "",
        kind: detectMediaKind(m, url),
        visibility: String(m?.visibility || "public"),
        source: "post",
      });
    }
  }
  return out;
});

const layerPhotos = computed(() =>
  Array.isArray(ownerLayers.value?.photos) ? ownerLayers.value.photos : [],
);

const layerVideos = computed(() =>
  Array.isArray(ownerLayers.value?.videos) ? ownerLayers.value.videos : [],
);

const publicProfileGalleryItems = computed(() => {
  const p = profile.value || {};
  const raw =
    (Array.isArray(p.publicGallery) ? p.publicGallery : null) ||
    (Array.isArray(p.gallery) ? p.gallery : null) ||
    [];
  const out = [];
  for (const item of raw) {
    const url = normalizeAssetUrl(
      item?.url ||
        item?.src ||
        item?.assetUrl ||
        item?.thumbUrl ||
        item?.previewUrl ||
        "",
    );
    if (!url) continue;
    const visibility = String(item?.visibility || "public")
      .trim()
      .toLowerCase();
    if (visibility !== "public") continue;
    const kind = detectMediaKind(item, url);
    out.push({
      ...item,
      url,
      kind,
      type: kind,
      title: String(item?.title || (kind === "video" ? "Video" : "Fotka")),
      visibility: "public",
      source: "profile_public_gallery",
    });
  }
  return dedupeByUrl(out);
});

const publicProfilePhotos = computed(() =>
  publicProfileGalleryItems.value.filter((x) => x.kind === "image"),
);

const publicProfileVideos = computed(() =>
  publicProfileGalleryItems.value.filter((x) => x.kind === "video"),
);

const allPhotos = computed(() => {
  const fromPosts = publicMediaItems.value.filter((x) => x.kind === "image");
  const fromProfilePublic = publicProfilePhotos.value;
  const own = layerPhotos.value.map((x) => ({
    ...x,
    kind: "image",
    source: "owner",
  }));
  return dedupeByUrl([...own, ...fromProfilePublic, ...fromPosts]);
});

const allVideos = computed(() => {
  const fromPosts = publicMediaItems.value.filter((x) => x.kind === "video");
  const fromProfilePublic = publicProfileVideos.value;
  const own = layerVideos.value.map((x) => ({
    ...x,
    kind: "video",
    source: "owner",
  }));
  return dedupeByUrl([...own, ...fromProfilePublic, ...fromPosts]);
});

const filteredPhotos = computed(() => filterByVisibility(allPhotos.value));
const filteredVideos = computed(() => filterByVisibility(allVideos.value));

const groupedPhotos = computed(() => {
  const list = Array.isArray(filteredPhotos.value) ? filteredPhotos.value : [];
  const out = [];
  const seenAlbums = new Set();

  list.forEach((item, index) => {
    const cleanUrl = normalizeAssetUrl(item?.url || "").trim();
    if (!cleanUrl) return;

    const albumId = String(item?.albumId || "").trim();
    const albumCount = Number(item?.albumCount || 0);

    if (albumId && albumCount > 1) {
      if (seenAlbums.has(albumId)) return;
      seenAlbums.add(albumId);

      const albumItems = list.filter(
        (x) => String(x?.albumId || "").trim() === albumId,
      );
      const sorted = [...albumItems].sort(
        (a, b) => Number(a?.albumIndex || 0) - Number(b?.albumIndex || 0),
      );
      const first = sorted[0] || item;
      const firstUrl = normalizeAssetUrl(first?.url || "").trim();
      const lightboxIndex = list.findIndex(
        (x) => normalizeAssetUrl(x?.url || "").trim() === firstUrl,
      );

      out.push({
        ...first,
        isAlbum: true,
        albumId,
        albumCount: sorted.length,
        albumCover: normalizeAssetUrl(
          first?.albumCover || first?.url || cleanUrl,
        ).trim(),
        title: String(first?.title || "Album"),
        lightboxIndex: lightboxIndex >= 0 ? lightboxIndex : index,
      });
      return;
    }

    out.push({
      ...item,
      isAlbum: false,
      lightboxIndex: index,
    });
  });

  return out;
});

const filteredProducts = computed(() => products.value || []);
const filteredFlixy = computed(() => flixy.value || []);

function tabCount(key) {
  if (key === "avatar") return avatarPreviewUrl.value ? 1 : 0;
  if (key === "cover") return coverPreviewUrl.value ? 1 : 0;
  if (key === "photos") return filteredPhotos.value.length;
  if (key === "videos") return filteredVideos.value.length;
  if (key === "products") return filteredProducts.value.length;
  if (key === "flixy") return filteredFlixy.value.length;
  return 0;
}

const editorPreviewHint = computed(() => {
  if (!editorPreviewUrl.value) return "Nejprve načti médium";
  if (String(editorTarget.value || "") === "avatar") {
    return "Živý náhled profilové bubliny";
  }
  if (String(editorTarget.value || "") === "cover") {
    return "Živý náhled úvodní fotky";
  }
  return "Živý náhled úprav";
});

const editorPreviewStyle = computed(() => {
  const baseFilter = `
      brightness(${editorBrightness.value})
      contrast(${editorContrast.value})
      saturate(${editorSaturate.value})
    `;

  return {
    transform: `translate(${editorOffsetX.value}px, ${editorOffsetY.value}px) scale(${editorZoom.value}) rotate(${editorRotate.value}deg)`,
    objectFit: editorFit.value,
    filter: baseFilter + " " + __editorPresetFilter(),
  };
});

function __editorPoint(e) {
  const t = e?.touches?.[0] || e?.changedTouches?.[0] || null;
  return {
    x: Number(t?.clientX ?? e?.clientX ?? 0),
    y: Number(t?.clientY ?? e?.clientY ?? 0),
  };
}

function __editorDistance(t1, t2) {
  const x1 = Number(t1?.clientX ?? 0);
  const y1 = Number(t1?.clientY ?? 0);
  const x2 = Number(t2?.clientX ?? 0);
  const y2 = Number(t2?.clientY ?? 0);
  return Math.hypot(x2 - x1, y2 - y1);
}

function __editorTouchCenter(t1, t2) {
  return {
    x: (Number(t1?.clientX ?? 0) + Number(t2?.clientX ?? 0)) / 2,
    y: (Number(t1?.clientY ?? 0) + Number(t2?.clientY ?? 0)) / 2,
  };
}

const __editorPanState = {
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0,
  pinchActive: false,
  pinchStartDistance: 0,
  pinchStartZoom: 1,
  pinchStartCenterX: 0,
  pinchStartCenterY: 0,
  pinchOriginX: 0,
  pinchOriginY: 0,
};

function startEditorPan(e) {
  if (!editorPreviewUrl.value) return;

  const touches = e?.touches || [];
  if (touches.length >= 2) {
    const t1 = touches[0];
    const t2 = touches[1];
    const center = __editorTouchCenter(t1, t2);

    __editorPanState.pinchActive = true;
    __editorPanState.pinchStartDistance = Math.max(1, __editorDistance(t1, t2));
    __editorPanState.pinchStartZoom = Number(editorZoom.value || 1);
    __editorPanState.pinchStartCenterX = center.x;
    __editorPanState.pinchStartCenterY = center.y;
    __editorPanState.pinchOriginX = Number(editorOffsetX.value || 0);
    __editorPanState.pinchOriginY = Number(editorOffsetY.value || 0);

    editorIsDragging.value = false;
    return;
  }

  __editorPanState.pinchActive = false;

  if (touches.length === 0 && Number(editorZoom.value || 1) <= 1) {
    editorIsDragging.value = false;
    return;
  }

  editorIsDragging.value = true;

  const p = __editorPoint(e);
  __editorPanState.startX = p.x;
  __editorPanState.startY = p.y;
  __editorPanState.originX = Number(editorOffsetX.value || 0);
  __editorPanState.originY = Number(editorOffsetY.value || 0);
}

function moveEditorPan(e) {
  const touches = e?.touches || [];

  if (
    !__editorPanState.pinchActive &&
    !editorDraggingLayerId.value &&
    !editorIsDragging.value
  ) {
    return;
  }

  if (__editorPanState.pinchActive && touches.length >= 2) {
    const t1 = touches[0];
    const t2 = touches[1];
    const distance = Math.max(1, __editorDistance(t1, t2));
    const center = __editorTouchCenter(t1, t2);
    const ratio = distance / Math.max(1, __editorPanState.pinchStartDistance);
    const nextZoom = Math.min(
      2.5,
      Math.max(0.2, __editorPanState.pinchStartZoom * ratio),
    );

    editorZoom.value = Math.round(nextZoom * 100) / 100;
    editorOffsetX.value = Math.round(
      __editorPanState.pinchOriginX +
        (center.x - __editorPanState.pinchStartCenterX),
    );
    editorOffsetY.value = Math.round(
      __editorPanState.pinchOriginY +
        (center.y - __editorPanState.pinchStartCenterY),
    );
    return;
  }

  const p = __editorPoint(e);

  if (editorDraggingLayerId.value) {
    const id = editorDraggingLayerId.value;

    editorLayers.value = editorLayers.value.map((l) =>
      l.id !== id
        ? l
        : {
            ...l,
            x: __editorPanState.originX + (p.x - __editorPanState.startX),
            y: __editorPanState.originY + (p.y - __editorPanState.startY),
          },
    );
    return;
  }

  editorOffsetX.value = Math.round(
    __editorPanState.originX + (p.x - __editorPanState.startX),
  );
  editorOffsetY.value = Math.round(
    __editorPanState.originY + (p.y - __editorPanState.startY),
  );
}

function endEditorPan() {
  __editorPanState.pinchActive = false;
  editorIsDragging.value = false;
  editorDraggingLayerId.value = "";
}

function resetEditorAdjustments() {
  editorZoom.value = 1;
  editorBrightness.value = 1;
  editorContrast.value = 1;
  editorSaturate.value = 1;
  editorOffsetX.value = 0;
  editorOffsetY.value = 0;
  editorRotate.value = 0;
  editorFit.value = "contain";
  editorFilterPreset.value = "none";
  editorIsDragging.value = false;
  editorDraggingLayerId.value = "";
  editorActiveLayerId.value = "";
}

function centerEditorMedia() {
  editorOffsetX.value = 0;
  editorOffsetY.value = 0;
}

function stepEditorZoom(delta) {
  const next = Number(editorZoom.value || 1) + Number(delta || 0);
  editorZoom.value = Math.min(2.5, Math.max(0.2, Math.round(next * 100) / 100));
}

function resetEditorZoomPan() {
  editorZoom.value = 1;
  editorOffsetX.value = 0;
  editorOffsetY.value = 0;
  editorIsDragging.value = false;
  __editorPanState.pinchActive = false;
  editorDraggingLayerId.value = "";
}

function setEditorPreview(url, kind = "image") {
  const clean = normalizeAssetUrl(url || "");
  if (!clean) return;
  editorPreviewUrl.value = clean;
  editorKind.value = kind === "video" ? "video" : "image";
  resetEditorAdjustments();
}

function applyEditorUrl() {
  const clean = normalizeAssetUrl(editorSourceUrl.value || "");
  if (!clean) return;
  setEditorPreview(clean, detectMediaKind({ type: "" }, clean));
}

function pickEditorFile() {
  try {
    if (editorFileInput.value) editorFileInput.value.value = "";
  } catch {}
  try {
    editorFileInput.value?.click?.();
  } catch {}
}

function onEditorFilePicked(e) {
  const file = e?.target?.files?.[0];
  if (!file) return;

  editorPickedFile.value = file;

  const kind = String(file.type || "")
    .toLowerCase()
    .includes("video")
    ? "video"
    : "image";

  const reader = new FileReader();
  reader.onload = () => {
    setEditorPreview(String(reader.result || ""), kind);
    editorSourceUrl.value = "";
    try {
      if (e?.target) e.target.value = "";
    } catch {}
  };
  reader.readAsDataURL(file);
}

function __editorPresetFilter() {
  switch (editorFilterPreset.value) {
    case "soft":
      return "brightness(1.1) contrast(1.05) saturate(1.1)";
    case "contrast":
      return "brightness(1) contrast(1.3) saturate(1)";
    case "warm":
      return "brightness(1.05) contrast(1.05) saturate(1.2) sepia(0.2)";
    case "cold":
      return "brightness(1) contrast(1.1) saturate(0.9) hue-rotate(180deg)";
    case "bw":
      return "grayscale(1)";
    default:
      return "";
  }
}

function __editorResolveBucket() {
  if (String(editorTarget.value || "") === "avatar") return "avatar";
  if (String(editorTarget.value || "") === "cover") return "cover";
  return editorKind.value === "video" ? "videos" : "photos";
}

function __editorResolveNextTab() {
  if (String(editorTarget.value || "") === "avatar") return "avatar";
  if (String(editorTarget.value || "") === "cover") return "cover";
  return editorKind.value === "video" ? "videos" : "photos";
}

function __editorSyncManagerState() {
  uploadBucket.value = __editorResolveBucket();
  uploadVisibility.value = String(editorVisibility.value || "public");
}

watch(editorTarget, () => {
  uploadBucket.value = __editorResolveBucket();
});

watch(editorVisibility, () => {
  uploadVisibility.value = String(editorVisibility.value || "public");
});

async function __editorApplyUrlThroughExistingManager(url) {
  __editorSyncManagerState();
  urlDraft.value = String(url || "").trim();

  if (!urlDraft.value) return;
  if (urlDraft.value.startsWith("data:")) {
    throw new Error(
      "Data URL nelze uložit jako veřejný odkaz. Pro lokální soubor použij flow přes PC upload.",
    );
  }

  return await addByUrl();
}

async function __editorBuildTransformedUploadFile(file) {
  if (!file) return null;

  const mime = String(file?.type || "").toLowerCase();
  const isImage = mime.startsWith("image/");
  const isVideo = mime.startsWith("video/");

  if (!isImage) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error("Nepodařilo se načíst obrázek do editoru."));
      el.src = objectUrl;
    });

    const srcW = Number(img.naturalWidth || img.width || 0);
    const srcH = Number(img.naturalHeight || img.height || 0);

    if (!srcW || !srcH) {
      throw new Error("Obrázek nemá platné rozměry.");
    }

    const targetW =
      String(editorTarget.value || "") === "avatar"
        ? 1200
        : String(editorTarget.value || "") === "cover"
          ? 1800
          : srcW;

    const targetH =
      String(editorTarget.value || "") === "avatar"
        ? 1200
        : String(editorTarget.value || "") === "cover"
          ? 900
          : srcH;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(targetW));
    canvas.height = Math.max(1, Math.round(targetH));

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context není dostupný.");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fit = String(editorFit.value || "contain");
    const scaleBase =
      fit === "cover"
        ? Math.max(canvas.width / srcW, canvas.height / srcH)
        : Math.min(canvas.width / srcW, canvas.height / srcH);

    const scale = Math.max(
      0.05,
      Number(scaleBase || 1) * Number(editorZoom.value || 1),
    );
    const drawW = srcW * scale;
    const drawH = srcH * scale;

    const offsetX = Number(editorOffsetX.value || 0);
    const offsetY = Number(editorOffsetY.value || 0);
    const rotateDeg = Number(editorRotate.value || 0);

    ctx.save();
    ctx.filter = [
      `brightness(${Number(editorBrightness.value || 1)})`,
      `contrast(${Number(editorContrast.value || 1)})`,
      `saturate(${Number(editorSaturate.value || 1)})`,
      String(__editorPresetFilter() || "").trim(),
    ]
      .filter(Boolean)
      .join(" ");

    ctx.translate(canvas.width / 2 + offsetX, canvas.height / 2 + offsetY);
    ctx.rotate((rotateDeg * Math.PI) / 180);

    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error("Export upraveného obrázku selhal."));
        },
        mime || "image/png",
        mime === "image/jpeg" || mime === "image/jpg" ? 0.92 : undefined,
      );
    });

    const originalName = String(file?.name || "image");
    const dot = originalName.lastIndexOf(".");
    const baseName = dot > 0 ? originalName.slice(0, dot) : originalName;
    const ext =
      mime === "image/png" ? ".png" : mime === "image/webp" ? ".webp" : ".jpg";

    return new File([blob], `${baseName}-edited${ext}`, {
      type: blob.type || mime || "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    try {
      URL.revokeObjectURL(objectUrl);
    } catch {}
  }
}

async function __editorApplyFileThroughExistingManager(file) {
  __editorSyncManagerState();
  if (!file) return "";

  const fileToUpload = await __editorBuildTransformedUploadFile(file);

  const fd = new FormData();
  fd.append("files", fileToUpload || file);
  fd.append("bucket", uploadBucket.value);
  fd.append("visibility", uploadVisibility.value);

  const out = await apiJson(
    "/api/v1/creators/me/settings/profile/media/upload",
    {
      method: "POST",
      body: fd,
    },
  );

  const uploadedUrl = normalizeAssetUrl(
    out?.data?.url || out?.data?.assetUrl || out?.url || out?.assetUrl || "",
  ).trim();

  if (!uploadedUrl) {
    throw new Error(
      "Upload endpoint nevrátil finální URL média. Soubor nebyl uložen.",
    );
  }

  return uploadedUrl;
}
async function applyEditorToLayer(options = {}) {
  const clean = normalizeAssetUrl(
    editorPreviewUrl.value || editorSourceUrl.value || "",
  ).trim();

  if (!clean && !editorPickedFile.value) return;

  const prevBusy = Boolean(busy.value);
  busy.value = true;
  saveMsg.value = "";

  try {
    let savedUrl = "";

    if (editorPickedFile.value) {
      savedUrl =
        (await __editorApplyFileThroughExistingManager(
          editorPickedFile.value,
        )) || "";

      if (!savedUrl) {
        throw new Error("Upload nevrátil finální URL média.");
      }
    } else {
      savedUrl = (await __editorApplyUrlThroughExistingManager(clean)) || clean;
    }

    const finalSavedUrl = normalizeAssetUrl(savedUrl || "").trim();

    if (
      !finalSavedUrl ||
      finalSavedUrl.startsWith("blob:") ||
      finalSavedUrl.startsWith("data:")
    ) {
      throw new Error(
        "Médium nebylo uloženo na server. Chybí finální URL z upload endpointu.",
      );
    }

    const bucket = __editorResolveBucket();
    const appliedUrl =
      (await applySingleAsset(
        bucket,
        finalSavedUrl,
        String(editorVisibility.value || "public"),
      )) || finalSavedUrl;

    const finalAppliedUrl = normalizeAssetUrl(
      appliedUrl || finalSavedUrl,
    ).trim();

    const shouldPublishActivity = options?.publishActivity !== false;

    if (shouldPublishActivity && bucket === "avatar") {
      await publishAvatarChange(finalAppliedUrl);
    } else if (shouldPublishActivity && bucket === "cover") {
      await publishCoverChange(finalAppliedUrl);
    }

    if (bucket === "avatar" || bucket === "cover") {
      await refreshAll();
    }

    activeTab.value = __editorResolveNextTab();

    editorPickedFile.value = null;
    try {
      if (editorFileInput.value) editorFileInput.value.value = "";
    } catch {}

    saveMsg.value =
      editorTarget.value === "avatar"
        ? "Profilová fotka byla uložena ✅"
        : editorTarget.value === "cover"
          ? "Úvodní fotka byla uložena ✅"
          : "Médium bylo uloženo do galerie ✅";

    return finalAppliedUrl;
  } catch (e) {
    saveMsg.value = String(
      e?.message || "Nepodařilo se uložit médium přes gallery backend.",
    );
  } finally {
    busy.value = prevBusy;
  }
}
function __editorResetAfterPublish() {
  editorCaption.value = "";
  editorSourceUrl.value = "";
  editorPreviewUrl.value = "";
  editorPickedFile.value = null;
  editorLayers.value = [];
  editorActiveLayerId.value = "";
  editorDraggingLayerId.value = "";
  editorEmojiPickerOpen.value = false;
  resetEditorAdjustments();
  try {
    if (editorFileInput.value) editorFileInput.value.value = "";
  } catch {}
}

function __editorBuildPublishText() {
  const custom = String(editorCaption.value || "").trim();
  if (custom) return custom;
  if (String(editorTarget.value || "") === "avatar") {
    return "Aktualizoval(a) si profilovou fotku.";
  }
  if (String(editorTarget.value || "") === "cover") {
    return "Aktualizoval(a) si úvodní fotku.";
  }
  return editorKind.value === "video"
    ? "Přidal(a) nové video."
    : "Přidal(a) novou fotku.";
}

async function publishEditorToFeed() {
  const clean = normalizeAssetUrl(
    editorPreviewUrl.value || editorSourceUrl.value || "",
  ).trim();

  if (!clean && !editorPickedFile.value) return;

  if (String(editorVisibility.value || "") === "private") {
    saveMsg.value = "Soukromé médium nelze publikovat do sociální sítě.";
    return;
  }

  busy.value = true;
  saveMsg.value = "";

  try {
    const finalUrl = normalizeAssetUrl(
        await applyEditorToLayer({ publishActivity: false }),
      ).trim();
    if (!finalUrl) {
      throw new Error("Nepodařilo se získat finální URL média pro publikaci.");
    }

    const vis = String(editorVisibility.value || "public")
      .trim()
      .toLowerCase();
    const target = String(editorTarget.value || "").trim();
      const mediaKind = editorKind.value === "video" ? "video" : "image";

      const publishBaseMeta = {
        editorTarget: target || "gallery",
        filterPreset: String(editorFilterPreset.value || "none"),
        fit: String(editorFit.value || "contain"),
        transform: {
          zoom: Number(editorZoom.value || 1),
          x: Number(editorOffsetX.value || 0),
          y: Number(editorOffsetY.value || 0),
          rotate: Number(editorRotate.value || 0),
        },
        adjustments: {
          brightness: Number(editorBrightness.value || 1),
          contrast: Number(editorContrast.value || 1),
          saturate: Number(editorSaturate.value || 1),
        },
        layers: editorLayers.value.map((layer) => ({
          id: String(layer?.id || ""),
          type: String(layer?.type || "text"),
          content: String(layer?.content || ""),
          x: Number(layer?.x || 0),
          y: Number(layer?.y || 0),
          scale: Number(layer?.scale || 1),
          rotate: Number(layer?.rotate || 0),
        })),
      };

      const publishMedia = (() => {
        if (target === "avatar" || target === "cover") {
          return [
            {
              url: finalUrl,
              kind: mediaKind,
              type: mediaKind,
              visibility: vis || "public",
              source: "creator_gallery_editor",
              meta: publishBaseMeta,
            },
          ];
        }

        const gallerySource =
          mediaKind === "video"
            ? (Array.isArray(layerVideos.value) ? layerVideos.value : [])
            : (Array.isArray(layerPhotos.value) ? layerPhotos.value : []);

        const normalizedFinalUrl = normalizeAssetUrl(finalUrl).trim();
        const matched =
          gallerySource.find(
            (item) => normalizeAssetUrl(item?.url || "").trim() === normalizedFinalUrl,
          ) || null;

        const matchedAlbumId = String(matched?.albumId || "").trim();

        const albumItems = matchedAlbumId
          ? gallerySource.filter(
              (item) => String(item?.albumId || "").trim() === matchedAlbumId,
            )
          : matched
            ? [matched]
            : [];

        const sourceItems = albumItems.length
          ? [...albumItems].sort(
              (a, b) => Number(a?.albumIndex || 0) - Number(b?.albumIndex || 0),
            )
          : [
              {
                url: finalUrl,
                title: String(editorCaption.value || "").trim(),
                visibility: vis || "public",
                albumId: "",
                albumIndex: 0,
              },
            ];

        const albumCover = normalizeAssetUrl(
          sourceItems?.[0]?.albumCover || sourceItems?.[0]?.url || finalUrl,
        ).trim();

        return sourceItems
          .map((item, index) => {
            const cleanUrl = normalizeAssetUrl(item?.url || "").trim();
            if (!cleanUrl) return null;

            return {
              url: cleanUrl,
              kind: mediaKind,
              type: mediaKind,
              visibility: vis || "public",
              source: "creator_gallery_editor",
              alt: String(item?.title || "").trim(),
              caption: String(item?.title || "").trim(),
              meta: {
                ...publishBaseMeta,
                albumId: String(item?.albumId || "").trim() || "",
                albumIndex: Number(item?.albumIndex || index || 0),
                albumCount: Number(sourceItems.length || 1),
                albumCover,
              },
            };
          })
          .filter(Boolean);
      })();

      if (target !== "avatar" && target !== "cover") {
        try {
          await apiJson("/api/v1/creators/me/settings/profile/media/publish", {
            method: "POST",
            body: {
              url: finalUrl,
              visibility: String(vis || "public").toUpperCase(),
            },
          });
        } catch {}
      }

      await apiJson("/api/social/posts", {
        method: "POST",
        body: {
          type: mediaKind === "video" ? "video" : "photo",
          text: __editorBuildPublishText(),
          visibility: vis || "public",
          media: publishMedia.length
            ? publishMedia
            : [
                {
                  url: finalUrl,
                  kind: mediaKind,
                  type: mediaKind,
                  visibility: vis || "public",
                  source: "creator_gallery_editor",
                  meta: publishBaseMeta,
                },
              ],
        },
      });

      await refreshAll();


    saveMsg.value =
      target === "avatar"
        ? "Profilová fotka byla publikována do sociální sítě i na profil ✅"
        : target === "cover"
          ? "Úvodní fotka byla publikována do sociální sítě i na profil ✅"
          : mediaKind === "video"
            ? "Video bylo publikováno do sociální sítě i na profil ✅"
            : "Fotka byla publikována do sociální sítě i na profil ✅";

    __editorResetAfterPublish();
    return finalUrl;
  } catch (e) {
    saveMsg.value = String(
      e?.message || "Nepodařilo se publikovat médium do sociální sítě.",
    );
  } finally {
    busy.value = false;
  }
}

function normalizeHandle(v) {
  return String(v || "")
    .trim()
    .replace(/^@+/, "");
}

function normalizeAssetUrl(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("//")) return `https:${s}`;
  if (s.startsWith("/")) return s;
  return s;
}

function detectMediaKind(m, url) {
  const raw = String(m?.type || m?.mimeType || m?.mime || m?.kind || "")
    .trim()
    .toLowerCase();
  if (raw.includes("video")) return "video";
  if (raw.includes("image")) return "image";
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(url)) return "video";
  return "image";
}

function dedupeByUrl(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const k = String(item?.url || "").trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

function visibilityLabel(v) {
  const x = String(v || "public");
  if (x === "friends") return "Přátelé";
  if (x === "private") return "Soukromé";
  return "Veřejné";
}

function filterByVisibility(list) {
  const vf = String(visibilityFilter.value || "all");
  if (isOwner.value) {
    if (vf === "all") return list;
    return list.filter((x) => String(x?.visibility || "public") === vf);
  }
  return list.filter((x) => String(x?.visibility || "public") === "public");
}

async function apiJson(url, opts = {}) {
  try {
    const app =
      typeof window !== "undefined" ? window.__TREZZO_APP__ || null : null;
    if (app?.apiJson) return await app.apiJson(url, opts);
  } catch {}

  const hasBody = opts.body instanceof FormData;
  const res = await fetch(url, {
    method: opts.method || "GET",
    headers: hasBody
      ? { ...(opts.headers || {}) }
      : {
          "content-type": "application/json",
          ...(opts.headers || {}),
        },
    body: hasBody
      ? opts.body
      : opts.body
        ? JSON.stringify(opts.body)
        : undefined,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
  }
  return data;
}

async function tryGetFirst(urls) {
  let lastErr = null;
  for (const u of urls) {
    try {
      const out = await apiJson(u);
      if (out) return out;
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) throw lastErr;
  throw new Error("Endpoint nenalezen");
}

async function loadMe() {
  try {
    const [a, c] = await Promise.allSettled([
      apiJson("/api/auth/me"),
      apiJson("/api/v1/creators/me"),
    ]);

    const auth = a?.status === "fulfilled" ? a.value : null;
    const cm = c?.status === "fulfilled" ? c.value : null;

    me.value = {
      user: auth?.user || auth?.data?.user || auth?.me || auth || null,
      creator:
        cm?.data?.creator ||
        cm?.creator ||
        cm?.data?.me?.creator ||
        cm?.me?.creator ||
        cm?.data?.data?.creator ||
        (cm?.data && (cm.data.slug || cm.data.handle) ? cm.data : null) ||
        (cm && (cm.slug || cm.handle) ? cm : null),
      _raw: { auth, creatorMe: cm },
    };
  } catch {
    me.value = { user: null, creator: null, _raw: null };
  }
}

async function loadProfile() {
  const h = resolvedHandle.value;
  if (!h) {
    profile.value = {};
    return;
  }

  const out = await tryGetFirst([
    `/api/v1/public/creators/${encodeURIComponent(h)}`,
    `/api/v1/public/creators/${encodeURIComponent(h)}/profile`,
    `/api/public/creators/${encodeURIComponent(h)}`,
  ]);

  profile.value =
    out?.data?.profile ||
    out?.profile ||
    out?.data?.creator ||
    out?.creator ||
    out?.data?.user ||
    out?.user ||
    out?.data ||
    out ||
    {};

  try {
    const settingsRes = isOwner.value
      ? await tryGetFirst([
          "/api/v1/creators/me/settings",
          "/api/creators/me/settings",
        ])
      : null;

    const settings =
      settingsRes?.data?.settings ||
      settingsRes?.settings ||
      settingsRes?.data ||
      settingsRes ||
      null;

    const sp = settings?.profile || settings?.data?.profile || null;
    const metaSettings = settings?.meta || settings?.data?.meta || {};
    const profileMediaMeta =
      metaSettings?.profileMedia &&
      typeof metaSettings.profileMedia === "object"
        ? metaSettings.profileMedia
        : {};
    const publicGalleryUrls = Array.isArray(sp?.publicGallery)
      ? sp.publicGallery
      : [];

    if (sp && profile.value) {
      if (String(sp.avatarUrl || "").trim()) {
        profile.value.avatarUrl = normalizeAssetUrl(sp.avatarUrl);
      }
      if (String(sp.coverUrl || "").trim()) {
        const cu = normalizeAssetUrl(sp.coverUrl);
        profile.value.coverUrl = cu;
        if (!profile.value.bannerUrl) profile.value.bannerUrl = cu;
      }
      if (String(sp.bio || "").trim()) {
        profile.value.bio = String(sp.bio || "").trim();
      }
    }

    if (isOwner.value) {
      const photoItems = [];
      const videoItems = [];

      for (const rawUrl of publicGalleryUrls) {
        const cleanUrl = normalizeAssetUrl(rawUrl).trim();
        if (!cleanUrl) continue;

        const metaItem =
          profileMediaMeta && typeof profileMediaMeta[cleanUrl] === "object"
            ? profileMediaMeta[cleanUrl]
            : {};

        const kind = detectMediaKind(metaItem, cleanUrl);
        const item = {
          url: cleanUrl,
          type: kind,
          kind,
          title: String(
            metaItem?.caption || (kind === "video" ? "Video" : "Fotka"),
          ),
          visibility: String(metaItem?.visibility || "PUBLIC").toLowerCase(),
          createdAt: metaItem?.createdAt || null,
        };

        if (kind === "video") videoItems.push(item);
        else photoItems.push(item);
      }

      ownerLayers.value = {
        avatar: ownerLayers.value?.avatar || null,
        cover: ownerLayers.value?.cover || null,
        photos: photoItems,
        videos: videoItems,
      };
    }
  } catch {}
}

async function loadPosts() {
  const h = resolvedHandle.value;
  if (!h) {
    posts.value = [];
    return;
  }

  const out = await tryGetFirst([
    `/api/v1/public/creators/${encodeURIComponent(h)}/posts`,
  ]);

  const list =
    out?.data?.items || out?.data?.posts || out?.items || out?.posts || [];
  posts.value = Array.isArray(list) ? list : [];
}

async function loadProducts() {
  const h = resolvedHandle.value;
  if (!h) {
    products.value = [];
    return;
  }

  try {
    const out = await apiJson(
      `/api/v1/public/creators/${encodeURIComponent(h)}/products`,
    );
    const list =
      out?.data?.items ||
      out?.items ||
      out?.data?.products ||
      out?.products ||
      [];
    products.value = Array.isArray(list) ? list : [];
  } catch {
    products.value = [];
  }
}

async function loadFlixy() {
  const h = resolvedHandle.value;
  if (!h) {
    flixy.value = [];
    return;
  }

  try {
    const out = await tryGetFirst([
      `/api/public/flixy/creator/${encodeURIComponent(h)}`,
      `/api/public/flixy?creator=${encodeURIComponent(h)}`,
      `/api/public/flixy/by/${encodeURIComponent(h)}`,
    ]);

    const list =
      out?.data?.items || out?.data?.flixy || out?.items || out?.flixy || [];
    flixy.value = Array.isArray(list) ? list : [];
  } catch {
    flixy.value = [];
  }
}
async function saveGalleryLayers() {
  if (!isOwner.value) return;
  const nextAvatarUrl = normalizeAssetUrl(
    ownerLayers.value?.avatar?.url || "",
  ).trim();
  const nextCoverUrl = normalizeAssetUrl(
    ownerLayers.value?.cover?.url || "",
  ).trim();

  const rawPhotos = Array.isArray(ownerLayers.value?.photos)
    ? ownerLayers.value.photos
    : [];
  const rawVideos = Array.isArray(ownerLayers.value?.videos)
    ? ownerLayers.value.videos
    : [];

  const normalizedPhotos = rawPhotos
    .map((item, index) => {
      const cleanUrl = normalizeAssetUrl(item?.url || "").trim();
      if (!cleanUrl) return null;
      const albumId =
        String(item?.albumId || "").trim() || `photos-${String(index + 1)}`;
      return {
        ...item,
        url: cleanUrl,
        type: "image",
        kind: "image",
        title: String(item?.title || "Fotka"),
        visibility: String(item?.visibility || "public").toLowerCase(),
        createdAt: item?.createdAt || null,
        albumId,
        albumIndex: Number.isFinite(Number(item?.albumIndex))
          ? Number(item.albumIndex)
          : index,
        albumCover: normalizeAssetUrl(item?.albumCover || cleanUrl).trim(),
      };
    })
    .filter(Boolean);

  const normalizedVideos = rawVideos
    .map((item, index) => {
      const cleanUrl = normalizeAssetUrl(item?.url || "").trim();
      if (!cleanUrl) return null;
      const albumId =
        String(item?.albumId || "").trim() || `videos-${String(index + 1)}`;
      return {
        ...item,
        url: cleanUrl,
        type: "video",
        kind: "video",
        title: String(item?.title || "Video"),
        visibility: String(item?.visibility || "public").toLowerCase(),
        createdAt: item?.createdAt || null,
        albumId,
        albumIndex: Number.isFinite(Number(item?.albumIndex))
          ? Number(item.albumIndex)
          : index,
        albumCover: normalizeAssetUrl(item?.albumCover || cleanUrl).trim(),
      };
    })
    .filter(Boolean);

  const publicGallery = dedupeByUrl(
    [...normalizedPhotos, ...normalizedVideos]
      .filter((item) => String(item?.visibility || "public") === "public")
      .map((item) => item.url),
  );

  const profileMedia = {};

  const attachAlbumMeta = (items, fallbackKind) => {
    const grouped = new Map();

    for (const item of items) {
      const key = String(item?.albumId || "").trim() || item.url;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(item);
    }

    for (const [, group] of grouped.entries()) {
      const sorted = [...group].sort(
        (a, b) => Number(a?.albumIndex || 0) - Number(b?.albumIndex || 0),
      );
      const albumCount = sorted.length;
      const albumCover = normalizeAssetUrl(
        sorted[0]?.albumCover || sorted[0]?.url || "",
      ).trim();

      sorted.forEach((item, index) => {
        const cleanUrl = normalizeAssetUrl(item?.url || "").trim();
        if (!cleanUrl) return;
        profileMedia[cleanUrl] = {
          ...(profileMedia[cleanUrl] || {}),
          type:
            item?.type ||
            item?.kind ||
            (fallbackKind === "videos" ? "video" : "image"),
          visibility: String(item?.visibility || "public").toLowerCase(),
          caption: String(item?.title || "").trim(),
          createdAt: item?.createdAt || null,
          albumId: String(item?.albumId || "").trim() || cleanUrl,
          albumIndex: Number.isFinite(Number(item?.albumIndex))
            ? Number(item.albumIndex)
            : index,
          albumCount,
          albumCover,
          bucket: fallbackKind,
        };
      });
    }
  };

  attachAlbumMeta(normalizedPhotos, "photos");
  attachAlbumMeta(normalizedVideos, "videos");

  const payload = {
    profile: {
      avatarUrl: nextAvatarUrl,
      coverUrl: nextCoverUrl,
      publicGallery,
    },
    meta: {
      profileMedia,
    },
  };

  if (nextAvatarUrl) {
    try {
      await apiJson("/api/v1/creators/me/settings/profile/avatar/use", {
        method: "POST",
        body: { url: nextAvatarUrl },
      });
      profile.value.avatarUrl = nextAvatarUrl;
    } catch {
      try {
        await apiJson("/api/creators/me/settings/profile/avatar/use", {
          method: "POST",
          body: { url: nextAvatarUrl },
        });
        profile.value.avatarUrl = nextAvatarUrl;
      } catch {}
    }
  }

  if (nextCoverUrl) {
    try {
      await apiJson("/api/v1/creators/me/settings/profile/cover/use", {
        method: "POST",
        body: { url: nextCoverUrl },
      });
      profile.value.coverUrl = nextCoverUrl;
      profile.value.bannerUrl = nextCoverUrl;
    } catch {
      try {
        await apiJson("/api/creators/me/settings/profile/cover/use", {
          method: "POST",
          body: { url: nextCoverUrl },
        });
        profile.value.coverUrl = nextCoverUrl;
        profile.value.bannerUrl = nextCoverUrl;
      } catch {}
    }
  }

  try {
    await apiJson("/api/v1/creators/me/settings", {
      method: "PATCH",
      body: payload,
    });
  } catch {
    try {
      await apiJson("/api/creators/me/settings", {
        method: "PATCH",
        body: payload,
      });
    } catch {}
  }

  try {
    await refreshAll();
  } catch {}
}

async function publishAvatarChange(url) {

  const clean = normalizeAssetUrl(url || "").trim();
  if (!clean) return;
  if (clean.startsWith("blob:") || clean.startsWith("data:")) return;
  try {
    await apiJson("/api/social/posts", {
      method: "POST",
      body: {
        type: "profile",
        text: "Změnil(a) si profilovou fotku.",
        media: [{ url: clean, type: "image", visibility: "public" }],
      },
    });
  } catch {}
}

async function publishCoverChange(url) {
  const clean = normalizeAssetUrl(url || "").trim();
  if (!clean) return;
  if (clean.startsWith("blob:") || clean.startsWith("data:")) return;
  try {
    await apiJson("/api/social/posts", {
      method: "POST",
      body: {
        type: "profile",
        text: "Změnil(a) si úvodní fotku.",
        media: [{ url: clean, type: "image", visibility: "public" }],
      },
    });
  } catch {}
}
async function applySingleAsset(kind, url, visibility) {
  const clean = normalizeAssetUrl(url);
  if (!clean) return "";

  if (clean.startsWith("blob:") || clean.startsWith("data:")) {
    throw new Error(
      "Médium nebylo uloženo na server. Chybí finální URL z upload endpointu.",
    );
  }

  if (kind === "avatar") {
    ownerLayers.value.avatar = {
      url: clean,
      type: "image",
      kind: "image",
      title: "Profilová fotka",
      visibility,
    };
    profile.value.avatarUrl = clean;
    await apiJson("/api/v1/creators/me/settings/profile/avatar", {
      method: "POST",
      body: { avatarUrl: clean },
    });
  } else if (kind === "cover") {
    ownerLayers.value.cover = {
      url: clean,
      type: "image",
      kind: "image",
      title: "Úvodní fotka",
      visibility,
    };
    profile.value.coverUrl = clean;
    profile.value.bannerUrl = clean;
    await apiJson("/api/v1/creators/me/settings/profile/cover", {
      method: "POST",
      body: { coverUrl: clean },
    });
  } else {
    const mediaKind = kind === "videos" ? "video" : detectMediaKind({}, clean);
    const item = {
      url: clean,
      type: mediaKind,
      kind: mediaKind,
      title: mediaKind === "video" ? "Video" : "Fotka",
      visibility,
      createdAt: new Date().toISOString(),
    };
    ownerLayers.value[kind] = [item, ...(ownerLayers.value[kind] || [])];

    await apiJson("/api/v1/creators/me/settings/profile/media/add", {
      method: "POST",
      body: {
        url: clean,
        type: mediaKind,
        visibility,
        bucket: kind,
      },
    });
  }

  await saveGalleryLayers();
  return clean;
}

async function addByUrl() {
  if (!isOwner.value) return;
  const clean = normalizeAssetUrl(urlDraft.value);
  if (!clean) return;
  busy.value = true;
  saveMsg.value = "";
  try {
    const savedUrl = await applySingleAsset(
      uploadBucket.value,
      clean,
      uploadVisibility.value,
    );
    urlDraft.value = "";
    saveMsg.value = "Médium bylo přidáno ✅";
    return savedUrl || clean;
  } catch (e) {
    saveMsg.value = String(e?.message || "Nepodařilo se přidat URL.");
  } finally {
    busy.value = false;
  }
}

function pickFiles() {
  fileInput.value?.click?.();
}

async function onPickFiles(e) {
  if (!isOwner.value) return;
  const files = Array.from(e?.target?.files || []);
  if (!files.length) return;

  busy.value = true;
  saveMsg.value = "";
  try {
    let lastAppliedUrl = "";
    for (const file of files) {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("bucket", uploadBucket.value);
      fd.append("visibility", uploadVisibility.value);

      let out = null;
      try {
        out = await apiJson(
          "/api/v1/creators/me/settings/profile/media/upload",
          {
            method: "POST",
            body: fd,
          },
        );
      } catch {
        out = null;
      }
      const uploadedUrl = normalizeAssetUrl(
        out?.data?.url ||
          out?.data?.assetUrl ||
          out?.url ||
          out?.assetUrl ||
          "",
      ).trim();

      if (!uploadedUrl) {
        throw new Error(
          "Upload endpoint nevrátil finální URL média. Soubor nebyl uložen.",
        );
      }

      lastAppliedUrl =
        (await applySingleAsset(
          uploadBucket.value,
          uploadedUrl,
          uploadVisibility.value,
        )) || uploadedUrl;
    }
    saveMsg.value = "Soubory byly přidány ✅";
    return lastAppliedUrl || "";
  } catch (err) {
    saveMsg.value = String(err?.message || "Upload se nepovedl.");
  } finally {
    busy.value = false;
    try {
      e.target.value = "";
    } catch {}
  }
}

async function refreshAll() {
  loading.value = true;
  error.value = "";
  try {
    await loadMe();
    await loadProfile();
    await Promise.all([loadPosts(), loadProducts(), loadFlixy()]);
  } catch (e) {
    error.value = String(e?.message || "Galerii se nepodařilo načíst");
  } finally {
    loading.value = false;
  }
}

function productTitle(p) {
  return p?.title || p?.name || p?.productName || "Digitální produkt";
}

function productDesc(p) {
  return String(
    p?.shortDescription || p?.description || p?.excerpt || "",
  ).trim();
}

function productCover(p) {
  return normalizeAssetUrl(p?.coverUrl || p?.imageUrl || p?.thumbnailUrl || "");
}

function flixyTitle(f) {
  return f?.title || f?.name || "Flixy video";
}

function flixyDesc(f) {
  return String(f?.description || f?.excerpt || "").trim();
}

function flixyCover(f) {
  return normalizeAssetUrl(
    f?.coverUrl || f?.thumbnailUrl || f?.posterUrl || "",
  );
}

function fmt(n) {
  return new Intl.NumberFormat("cs-CZ").format(Number(n || 0));
}

function buildLightboxItems(listKey) {
  if (listKey === "avatar") {
    return avatarPreviewUrl.value
      ? [{
          type: "image",
          kind: "image",
          url: avatarPreviewUrl.value,
          title: "Profilová fotka",
        }]
      : [];
  }

  if (listKey === "cover") {
    return coverPreviewUrl.value
      ? [{
          type: "image",
          kind: "image",
          url: coverPreviewUrl.value,
          title: "Úvodní fotka",
        }]
      : [];
  }

  if (listKey === "photos") {
    return (filteredPhotos.value || []).map((item) => ({
      ...item,
      type: "image",
      kind: "image",
      url: normalizeAssetUrl(item?.url || ""),
      title: String(item?.title || "Fotka"),
    }));
  }

  if (listKey === "videos") {
    return (filteredVideos.value || []).map((item) => ({
      ...item,
      type: "video",
      kind: "video",
      url: normalizeAssetUrl(item?.url || ""),
      title: String(item?.title || "Video"),
    }));
  }

  return [];
}

function syncLightboxFrame(state) {
  const items = Array.isArray(state?.items) ? state.items : [];
  const max = items.length - 1;
  const index = max >= 0 ? Math.max(0, Math.min(max, Number(state?.index || 0))) : 0;
  const item = items[index] || null;

  lightbox.value = {
    ...lightbox.value,
    ...(state || {}),
    index,
    type: item?.type === "video" || item?.kind === "video" ? "video" : "image",
    url: normalizeAssetUrl(item?.url || ""),
    title: String(item?.title || ""),
  };
}

function ensureLightboxKeyHandler() {
  if (__lightboxKeyHandlerBound) return;
  try {
    window.addEventListener("keydown", onLightboxKeydown);
    __lightboxKeyHandlerBound = true;
  } catch {}
}

function releaseLightboxKeyHandler() {
  if (!__lightboxKeyHandlerBound) return;
  try {
    window.removeEventListener("keydown", onLightboxKeydown);
  } catch {}
  __lightboxKeyHandlerBound = false;
}

function openLightbox(item, listKey = "single", index = 0) {
  const normalizedUrl = normalizeAssetUrl(item?.url || "");
  let items = buildLightboxItems(listKey);

  if (!items.length && normalizedUrl) {
    items = [{
      ...item,
      url: normalizedUrl,
      type: item?.type === "video" || item?.kind === "video" ? "video" : "image",
      kind: item?.type === "video" || item?.kind === "video" ? "video" : "image",
      title: String(item?.title || ""),
    }];
    listKey = "single";
  }

  if (!items.length) return;

  let nextIndex = Number(index || 0);
  const byUrl = normalizedUrl
    ? items.findIndex((x) => normalizeAssetUrl(x?.url || "") === normalizedUrl)
    : -1;

  if (byUrl >= 0) nextIndex = byUrl;
  if (!Number.isFinite(nextIndex)) nextIndex = 0;

  lightbox.value = {
    ...lightbox.value,
    open: true,
    items,
    index: nextIndex,
    listKey,
    touchStartX: 0,
  };

  syncLightboxFrame(lightbox.value);
  ensureLightboxKeyHandler();
}

function lightboxStep(step) {
  const items = Array.isArray(lightbox.value?.items) ? lightbox.value.items : [];
  if (!items.length) return;
  const max = items.length - 1;
  const nextIndex = Math.max(
    0,
    Math.min(max, Number(lightbox.value.index || 0) + Number(step || 0)),
  );
  syncLightboxFrame({ ...lightbox.value, index: nextIndex });
}

function lightboxPrev() {
  lightboxStep(-1);
}

function lightboxNext() {
  lightboxStep(1);
}

function onLightboxTouchStart(e) {
  const t = e?.touches?.[0] || null;
  lightbox.value.touchStartX = Number(t?.clientX || 0);
}

function onLightboxTouchEnd(e) {
  const t = e?.changedTouches?.[0] || null;
  const endX = Number(t?.clientX || 0);
  const startX = Number(lightbox.value?.touchStartX || 0);
  const dx = endX - startX;

  if (Math.abs(dx) < 40) return;
  if (dx < 0) lightboxNext();
  else lightboxPrev();
}

function onLightboxKeydown(e) {
  if (!lightbox.value?.open) return;
  const k = String(e?.key || "");
  if (k === "Escape") return closeLightbox();
  if (k === "ArrowLeft") return lightboxPrev();
  if (k === "ArrowRight") return lightboxNext();
}

function openEditorEmojiPicker(mode, e) {
  editorEmojiPickerMode.value = mode;
  editorEmojiPickerX.value = e.clientX;
  editorEmojiPickerY.value = e.clientY;
  editorEmojiPickerOpen.value = true;
}

function closeEditorEmojiPicker() {
  editorEmojiPickerOpen.value = false;
}

function onEditorEmojiPick(e) {
  const emoji = String(e?.char || e || "").trim();
  if (!emoji) return;

  if (editorEmojiPickerMode.value === "caption") {
    editorCaption.value += emoji;
  } else {
    const id = String(Date.now());
    editorLayers.value.push({
      id,
      type: "emoji",
      content: emoji,
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
    });
    editorActiveLayerId.value = id;
  }

  closeEditorEmojiPicker();
}

function addEditorTextLayerFromCaption() {
  const text = String(editorCaption.value || "").trim();
  if (!text) return;

  const id = String(Date.now());
  editorLayers.value.push({
    id,
    type: "text",
    content: text,
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
  });
  editorActiveLayerId.value = id;
}

function editorLayerStyle(layer) {
  return {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: `translate(${layer.x}px, ${layer.y}px) scale(${layer.scale}) rotate(${layer.rotate}deg)`,
  };
}

function startEditorLayerDrag(layer, e) {
  editorDraggingLayerId.value = layer.id;
  editorActiveLayerId.value = layer.id;

  const p = __editorPoint(e);
  __editorPanState.startX = p.x;
  __editorPanState.startY = p.y;
  __editorPanState.originX = Number(layer?.x || 0);
  __editorPanState.originY = Number(layer?.y || 0);
}

function removeEditorLayer(id) {
  editorLayers.value = editorLayers.value.filter((l) => l.id !== id);
  if (editorActiveLayerId.value === id) editorActiveLayerId.value = "";
  if (editorDraggingLayerId.value === id) editorDraggingLayerId.value = "";
}

function onEditorWheel(e) {
  const id = editorActiveLayerId.value;
  if (!id) return;

  editorLayers.value = editorLayers.value.map((l) => {
    if (l.id !== id) return l;

    if (e.shiftKey) {
      return { ...l, rotate: l.rotate + e.deltaY * 0.2 };
    }

    return {
      ...l,
      scale: Math.max(0.2, Math.min(5, l.scale - e.deltaY * 0.001)),
    };
  });
}

function closeLightbox() {
  lightbox.value = {
    open: false,
    type: "image",
    url: "",
    title: "",
    items: [],
    index: 0,
    listKey: "single",
    touchStartX: 0,
  };
  releaseLightboxKeyHandler();
}

watch(
  () => route.fullPath,
  () => {
    refreshAll();
  },
);

onMounted(() => {
  refreshAll();
});

onBeforeUnmount(() => {
  releaseLightboxKeyHandler();
});
</script>

<style scoped>
.cg-page {
  min-height: 100vh;
  position: relative;
  color: rgba(255, 255, 255, 0.94);
  background: #070b16;
  overflow: hidden;
}

.cg-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(
      900px 560px at 10% 15%,
      rgba(50, 95, 255, 0.18),
      transparent 60%
    ),
    radial-gradient(
      850px 540px at 92% 18%,
      rgba(173, 65, 255, 0.16),
      transparent 58%
    ),
    linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent 28%);
}

.cg-shell {
  position: relative;
  z-index: 1;
  width: calc(100% - 24px);
  max-width: none;
  margin: 22px auto 70px;
  display: grid;
  gap: 18px;
}

.cg-hero,
.cg-manager,
.cg-tabs,
.cg-layerTabs,
.cg-singleCard,
.cg-tile,
.cg-product,
.cg-state {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.03)
  );
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(22px);
}

.cg-hero,
.cg-manager,
.cg-state {
  border-radius: 28px;
}

.cg-hero__cover {
  height: 220px;
  border-radius: 28px 28px 0 0;
  overflow: hidden;
  background: linear-gradient(90deg, #7b61ff, #ef47c8);
}

.cg-hero__coverImg {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.cg-hero__coverFallback {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #7b61ff, #ef47c8);
}

.cg-hero__body {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 18px;
  padding: 22px 22px 24px;
  align-items: center;
}

.cg-hero__avatar {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  overflow: hidden;
  margin-top: -56px;
  border: 6px solid rgba(17, 20, 34, 0.92);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.32);
  background: rgba(20, 20, 20, 0.5);
  display: grid;
  place-items: center;
}

.cg-hero__avatar img,
.cg-hero__avatarFallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  object-fit: cover;
  font-size: 42px;
  font-weight: 800;
}

.cg-hero__eyebrow {
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.62);
}

.cg-hero__name {
  margin: 6px 0 0;
  font-size: 34px;
  line-height: 1.05;
}

.cg-hero__handle {
  margin-top: 6px;
  color: rgba(255, 255, 255, 0.72);
}

.cg-hero__bio {
  margin: 12px 0 0;
  color: rgba(255, 255, 255, 0.84);
  line-height: 1.55;
}

.cg-stats {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}

.cg-stat {
  min-width: 90px;
  padding: 10px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
}

.cg-stat span {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
}

.cg-stat b {
  display: block;
  margin-top: 4px;
  font-size: 18px;
}

.cg-manager {
  padding: 18px;
}

.cg-manager__head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: start;
}

.cg-manager__head h2 {
  margin: 0;
  font-size: 20px;
}

.cg-manager__head p {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.72);
}

.cg-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cg-badge,
.cg-singleCard__pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.cg-manager__grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.cg-field {
  display: grid;
  gap: 8px;
}

.cg-field--wide {
  grid-column: 1 / -1;
}

.cg-field span {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.74);
}

.cg-field input,
.cg-field select {
  height: 48px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(0, 0, 0, 0.22);
  color: #fff;
  padding: 0 14px;
  outline: none;
}

.cg-manager__actions {
  margin-top: 14px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.cg-btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
  font-weight: 700;
}

.cg-btn--primary {
  background: linear-gradient(90deg, #8c58ff, #ec4ec8);
}

.cg-btn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}

.cg-hiddenInput {
  display: none;
}

.cg-saveMsg {
  margin-top: 12px;
  color: rgba(255, 255, 255, 0.82);
}

.cg-tabs,
.cg-layerTabs {
  border-radius: 18px;
  padding: 8px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cg-tab,
.cg-layerTab {
  height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: transparent;
  color: rgba(255, 255, 255, 0.82);
  cursor: pointer;
  font-weight: 700;
}

.cg-tab.active,
.cg-layerTab.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.cg-single {
  display: grid;
  gap: 14px;
}

.cg-singleCard {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  padding: 0;
  cursor: pointer;
}

.cg-singleCard img {
  display: block;
  width: 100%;
  height: min(560px, 62vh);
  object-fit: cover;
}

.cg-singleCard--cover img {
  height: min(520px, 58vh);
}

.cg-singleCard__pill {
  position: absolute;
  left: 16px;
  bottom: 16px;
}

.cg-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.cg-tile {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 0;
  min-height: 240px;
  cursor: pointer;
}

.cg-tile img,
.cg-tile video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.cg-tile__play {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(10, 10, 16, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.cg-tile__meta {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(10, 10, 16, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.cg-tile__meta span {
  font-weight: 700;
}

.cg-tile__meta b {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.78);
}

/* === TM ALBUM UI START === */
.cg-tile--album::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.45));
  pointer-events: none;
}

.cg-tile__albumBadge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(0,0,0,0.65);
  color: #fff;
  backdrop-filter: blur(6px);
}

.cg-tile--album {
  transform: scale(1);
}

.cg-tile--album::before {
  content: "";
  position: absolute;
  inset: 6px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.08);
  pointer-events: none;
}
/* === TM ALBUM UI END === */



.cg-products {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.cg-product {
  overflow: hidden;
  border-radius: 22px;
}

.cg-product__cover {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
}

.cg-product__cover img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.cg-product__coverFallback {
  width: 100%;
  height: 100%;
  min-height: 180px;
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.74);
}

.cg-product__body {
  padding: 14px;
}

.cg-product__body h3 {
  margin: 0;
  font-size: 18px;
}

.cg-product__body p {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.5;
}

.cg-empty,
.cg-state {
  padding: 24px;
  border-radius: 22px;
  color: rgba(255, 255, 255, 0.68);
  text-align: center;
}

.cg-state--error {
  color: #ffd1d1;
}

.cg-lightbox {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(5, 8, 18, 0.78);
  backdrop-filter: blur(10px);
  display: grid;
  place-items: center;
  padding: 24px;
}

.cg-lightbox__close {
  position: fixed;
  right: 18px;
  top: 18px;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}

.cg-lightbox__card {
  position: relative;
  max-width: min(1200px, 92vw);
  max-height: 88vh;
}

.cg-lightbox__meta {
  position: absolute;
  left: 14px;
  right: 14px;
  top: 14px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  pointer-events: none;
}

.cg-lightbox__title,
.cg-lightbox__count {
  background: rgba(5, 8, 18, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 999px;
  padding: 8px 12px;
  backdrop-filter: blur(10px);
}

.cg-lightbox__title {
  max-width: min(70vw, 680px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cg-lightbox__nav {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  z-index: 90;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
  font-size: 34px;
  line-height: 1;
}

.cg-lightbox__nav--prev {
  left: 18px;
}

.cg-lightbox__nav--next {
  right: 18px;
}

.cg-lightbox__img,
.cg-lightbox__video {
  max-width: min(1200px, 92vw);
  max-height: 88vh;
  border-radius: 20px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4);
}

@media (max-width: 980px) {
  .cg-grid,
  .cg-products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cg-hero__body {
    grid-template-columns: 1fr;
  }

  .cg-manager__grid {
    grid-template-columns: 1fr;
  }

  .cg-field--wide {
    grid-column: auto;
  }
}

@media (max-width: 640px) {
  .cg-shell {
    width: min(100%, calc(100% - 18px));
    margin: 16px auto 40px;
  }

  .cg-hero__cover {
    height: 160px;
  }

  .cg-grid,
  .cg-products {
    grid-template-columns: 1fr;
  }

  .cg-tab,
  .cg-layerTab {
    flex: 1 1 calc(50% - 8px);
  }

  .cg-singleCard img,
  .cg-singleCard--cover img {
    height: auto;
    max-height: 52vh;
  }

  .cg-manager__head {
    display: grid;
    gap: 12px;
  }
}

.cg-editorCard {
  margin: 18px 0 0;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.03)
    ),
    rgba(9, 12, 24, 0.84);
  border-radius: 26px;
  padding: 20px;
  backdrop-filter: blur(18px);
  box-shadow: 0 26px 70px rgba(0, 0, 0, 0.24);
}

.cg-editorCard__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.cg-editorCard__head h3 {
  margin: 0;
  font-size: 22px;
}

.cg-editorCard__head p,
.cg-editorCard__hint {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.55;
}

.cg-editorCard__meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cg-editorChip {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.cg-editorWorkspace {
  display: grid;
  grid-template-columns: minmax(250px, 300px) minmax(0, 1fr) minmax(
      300px,
      360px
    );
  gap: 18px;
  margin-top: 18px;
  align-items: start;
}

.cg-editorRail {
  display: grid;
  gap: 14px;
  align-self: stretch;
}

.cg-editorRail--left,
.cg-editorRail--right {
  position: sticky;
  top: 16px;
}

.cg-editorPanel {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.035);
  padding: 14px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
}

.cg-editorPanel__head h4 {
  margin: 0;
  font-size: 15px;
}

.cg-editorPanel__head p {
  margin: 6px 0 0;
  color: rgba(255, 255, 255, 0.62);
  font-size: 13px;
  line-height: 1.45;
}

.cg-editorStack {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}

.cg-editorStage {
  min-width: 0;
  display: grid;
  gap: 12px;
}

.cg-editorStage__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
}

.cg-editorStage__title {
  display: grid;
  gap: 4px;
}

.cg-editorStage__title b {
  font-size: 15px;
}

.cg-editorStage__title span {
  color: rgba(255, 255, 255, 0.62);
  font-size: 13px;
}

.cg-editorSliders {
  display: grid;
  gap: 12px;
  margin-top: 12px;
}

.cg-editorAdvanced {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 12px;
}

.cg-editorAdvanced .cg-field {
  margin: 0;
}

.cg-editorAdvanced .cg-field--wide {
  grid-column: 1 / -1;
}

.cg-presetChips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.cg-presetChip {
  min-height: 38px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    background 0.16s ease,
    border-color 0.16s ease;
}

.cg-presetChip:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.09);
}

.cg-presetChip.is-active {
  background: rgba(123, 97, 255, 0.26);
  border-color: rgba(123, 97, 255, 0.72);
}

.cg-editorPreview {
  min-height: clamp(340px, 62vh, 760px);
  border-radius: 26px;
  overflow: hidden;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.04),
      rgba(255, 255, 255, 0.015)
    ),
    radial-gradient(
      circle at top,
      rgba(255, 255, 255, 0.06),
      rgba(255, 255, 255, 0.02)
    ),
    rgba(255, 255, 255, 0.02);
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;
  cursor: default;
  touch-action: none;
  user-select: none;
}

.cg-editorPreview.is-dragging {
  cursor: grabbing;
}

.cg-editorPreview::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.45;
}

.cg-editorPreview img,
.cg-editorPreview video {
  position: relative;
  z-index: 1;
  width: 100%;
  height: clamp(340px, 62vh, 760px);
  object-fit: cover;
  display: block;
  transition:
    transform 0.18s ease,
    filter 0.18s ease,
    box-shadow 0.18s ease;
  will-change: transform, filter;
}

.cg-editorPreview__empty {
  position: relative;
  z-index: 1;
  color: rgba(255, 255, 255, 0.58);
  padding: 26px;
  text-align: center;
  max-width: 380px;
  line-height: 1.55;
}

.cg-editorStage__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.cg-editorStage__actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.cg-editorZoomBtn {
  min-width: 44px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.95);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.16s ease,
    border-color 0.16s ease,
    transform 0.16s ease;
}

.cg-editorZoomBtn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.22);
}

.cg-editorZoomBtn:active {
  transform: translateY(1px);
}

.cg-editorZoomBtn:focus-visible {
  outline: 2px solid rgba(123, 97, 255, 0.9);
  outline-offset: 2px;
}

/* TM_CG_EDITOR_PREVIEW_TARGET_MODES_V1_DISABLED_V2
.cg-editorPreview.is-target-avatar img,
.cg-editorPreview.is-target-avatar video,
.cg-editorPreview.is-target-cover img,
.cg-editorPreview.is-target-cover video,
.cg-editorPreview.is-target-gallery img,
.cg-editorPreview.is-target-gallery video {
}

.cg-editorInlineActions {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.cg-editorBtn {
  min-height: 46px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    background 0.16s ease,
    border-color 0.16s ease,
    opacity 0.16s ease;
}

.cg-editorBtn:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(140, 88, 255, 0.45);
}

.cg-editorBtn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
  transform: none;
}

/* TM_CG_EDITOR_REAL_PREVIEW_SHELL_V1 */
.cg-editorPreviewShell {
  position: relative;
  z-index: 1;
  width: 100%;
  height: clamp(340px, 62vh, 760px);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.cg-editorPreviewShell img,
.cg-editorPreviewShell video {
  width: 100%;
  height: 100%;
  display: block;
}

.cg-editorPreviewShell.is-target-avatar {
  width: min(72%, 360px);
  height: auto;
  aspect-ratio: 1 / 1;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.22);
  box-shadow:
    0 24px 56px rgba(0, 0, 0, 0.34),
    0 0 0 10px rgba(255, 255, 255, 0.04),
    0 0 0 1px rgba(255, 255, 255, 0.12);
}

.cg-editorPreviewShell.is-target-avatar::after {
  content: "Profilová bublina";
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  z-index: 4;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(10, 10, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.86);
  font-size: 12px;
  line-height: 1;
  backdrop-filter: blur(10px);
}

.cg-editorPreviewShell.is-target-avatar img,
.cg-editorPreviewShell.is-target-avatar video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.cg-editorPreviewShell.is-target-cover {
  width: 94%;
  height: clamp(220px, 42vh, 360px);
  border-radius: 24px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.18);
  box-shadow:
    0 26px 62px rgba(0, 0, 0, 0.34),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

.cg-editorPreviewShell.is-target-cover::after {
  content: "Úvodní fotka";
  position: absolute;
  left: 22px;
  bottom: 18px;
  z-index: 4;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(10, 10, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.86);
  font-size: 12px;
  line-height: 1;
  backdrop-filter: blur(10px);
}

.cg-editorPreviewShell.is-target-cover img,
.cg-editorPreviewShell.is-target-cover video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.cg-editorPreviewShell.is-target-gallery {
  width: 100%;
  height: clamp(340px, 62vh, 760px);
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.cg-editorPreviewShell.is-target-gallery img,
.cg-editorPreviewShell.is-target-gallery video {
  width: 100%;
  height: clamp(340px, 62vh, 760px);
}

@media (max-width: 980px) {
  .cg-editorPreviewShell.is-target-avatar {
    width: min(74%, 300px);
  }

  .cg-editorPreviewShell.is-target-cover {
    width: 100%;
    height: 320px;
    border-radius: 20px;
  }
}

@media (max-width: 640px) {
  .cg-editorPreviewShell.is-target-avatar {
    width: min(78%, 220px);
  }

  .cg-editorPreviewShell.is-target-cover {
    height: 220px;
    border-radius: 18px;
  }

  .cg-editorPreviewShell.is-target-avatar::after,
  .cg-editorPreviewShell.is-target-cover::after {
    font-size: 11px;
    padding: 7px 10px;
    bottom: 12px;
  }
}

.cg-editorLayer {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 3;
  transform-origin: center center;
  border: 0;
  background: transparent;
  color: #fff;
  padding: 0;
  cursor: grab;
  user-select: none;
  touch-action: none;
  text-shadow:
    0 3px 14px rgba(0, 0, 0, 0.45),
    0 1px 2px rgba(0, 0, 0, 0.7);
}

.cg-editorLayer.is-active {
  outline: 1px dashed rgba(140, 88, 255, 0.8);
  outline-offset: 8px;
}

.cg-editorLayer.is-emoji {
  font-size: clamp(34px, 5vw, 76px);
  line-height: 1;
}

.cg-editorLayer.is-text {
  min-width: 80px;
}

.cg-editorLayer__text {
  display: inline-block;
  padding: 10px 14px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(8px);
  font-weight: 800;
  font-size: clamp(18px, 2.2vw, 34px);
  line-height: 1.2;
  white-space: pre-wrap;
  text-align: center;
}

.cg-editorLayer__delete {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(18, 18, 24, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  font-size: 14px;
  line-height: 1;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
}
.cg-input--textarea {
  min-height: 108px;
  height: auto;
  padding: 12px 14px;
  resize: vertical;
}

@media (max-width: 1280px) {
  .cg-editorWorkspace {
    grid-template-columns: minmax(240px, 290px) minmax(0, 1fr);
  }

  .cg-editorRail--right {
    grid-column: 1 / -1;
    position: relative;
    top: auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 980px) {
  .cg-editorWorkspace {
    grid-template-columns: 1fr;
  }

  .cg-editorRail--left,
  .cg-editorRail--right {
    position: relative;
    top: auto;
  }

  .cg-editorStage {
    order: -1;
  }

  .cg-editorPreview,
  .cg-editorPreview img,
  .cg-editorPreview video {
    min-height: 420px;
    height: 420px;
  }
}

@media (max-width: 640px) {
  .cg-editorCard {
    padding: 16px;
    border-radius: 22px;
  }

  .cg-editorAdvanced,
  .cg-editorRail--right {
    grid-template-columns: 1fr;
  }

  .cg-presetChips {
    gap: 6px;
  }

  .cg-presetChip {
    min-height: 36px;
    padding: 0 10px;
    font-size: 12px;
  }

  .cg-editorPreview,
  .cg-editorPreview img,
  .cg-editorPreview video {
    min-height: 300px;
    height: 300px;
    border-radius: 22px;
  }

  .cg-editorStage__bar {
    padding: 10px 12px;
  }
}

/* TM_CREATOR_GALLERY_RESPONSIVE_MOBILE_V1 */
@media (max-width: 980px) {
  .cg-page {
    overflow: visible;
  }

  .cg-shell {
    width: min(100%, calc(100% - 20px));
    gap: 16px;
  }

  .cg-hero__body {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .cg-hero__avatarWrap {
    display: flex;
    justify-content: center;
  }

  .cg-hero__meta {
    text-align: center;
  }

  .cg-stats {
    justify-content: center;
    flex-wrap: wrap;
  }

  .cg-manager__head,
  .cg-manager__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .cg-manager__grid {
    grid-template-columns: 1fr;
  }

  .cg-tabs,
  .cg-layerTabs {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }

  .cg-tabs {
    gap: 10px;
    padding-bottom: 4px;
  }

  .cg-tab,
  .cg-layerTab {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .cg-editorCard__head,
  .cg-editorCard__meta {
    flex-direction: column;
    align-items: stretch;
  }

  .cg-editorInlineActions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cg-grid,
  .cg-products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .cg-lightbox__close {
      top: 12px;
      right: 12px;
    }

    .cg-lightbox__nav {
      width: 44px;
      height: 44px;
      font-size: 28px;
    }

    .cg-lightbox__nav--prev {
      left: 10px;
    }

    .cg-lightbox__nav--next {
      right: 10px;
    }

    .cg-lightbox__card,
    .cg-lightbox__img,
    .cg-lightbox__video {
      max-width: 96vw;
    }
}

@media (max-width: 640px) {
  .cg-page {
    min-height: auto;
    overflow: visible;
  }

  .cg-shell {
    width: min(100%, calc(100% - 16px));
    gap: 14px;
  }

  .cg-hero,
  .cg-manager,
  .cg-tabs,
  .cg-editorCard,
  .cg-singleCard,
  .cg-product {
    border-radius: 20px;
  }

  .cg-hero__cover {
    min-height: 170px;
  }

  .cg-hero__body {
    gap: 12px;
  }

  .cg-hero__avatar {
    width: 84px;
    height: 84px;
    margin-top: -42px;
  }

  .cg-hero__name {
    font-size: clamp(24px, 7vw, 30px);
  }

  .cg-hero__bio {
    font-size: 14px;
  }

  .cg-stat {
    min-width: calc(50% - 8px);
    flex: 1 1 calc(50% - 8px);
  }

  .cg-manager {
    padding: 14px;
  }

  .cg-manager__grid {
    gap: 12px;
  }

  .cg-tabs {
    padding: 6px;
    gap: 8px;
  }

  .cg-tab {
    min-height: 44px;
    padding: 10px 12px;
  }

  .cg-layerTabs {
    gap: 8px;
    padding-bottom: 2px;
  }

  .cg-layerTab {
    min-height: 40px;
    padding: 0 12px;
  }

  .cg-singleCard img,
  .cg-singleCard--cover img {
    aspect-ratio: 16 / 11;
  }

  .cg-grid,
  .cg-products {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .cg-tile__meta,
  .cg-product__body {
    padding: 12px;
  }

  .cg-editorCard {
    padding: 14px;
    border-radius: 18px;
  }

  .cg-editorPanel {
    padding: 14px;
    border-radius: 16px;
  }

  .cg-editorStage__bar {
    padding: 10px 12px;
  }

  .cg-editorPreview,
  .cg-editorPreview img,
  .cg-editorPreview video {
    min-height: 260px;
    height: 260px;
    border-radius: 18px;
  }

  .cg-editorInlineActions {
    grid-template-columns: 1fr;
  }

  .cg-editorBtn,
  .cg-btn,
  .cg-input,
  .cg-range {
    width: 100%;
  }

  .cg-lightbox {
      padding: 10px;
    }

    .cg-lightbox__close {
      width: 40px;
      height: 40px;
      top: 10px;
      right: 10px;
    }

    .cg-lightbox__meta {
      left: 8px;
      right: 8px;
      top: 8px;
      gap: 8px;
    }

    .cg-lightbox__title,
    .cg-lightbox__count {
      font-size: 12px;
      padding: 7px 10px;
    }

    .cg-lightbox__nav {
      width: 40px;
      height: 40px;
      border-radius: 14px;
      font-size: 24px;
    }

    .cg-lightbox__nav--prev {
      left: 8px;
    }

    .cg-lightbox__nav--next {
      right: 8px;
    }
}
</style>
