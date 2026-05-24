<!-- ~/Desktop/trezzo_marketplace/frontend/src/components/digital/CreatorDesignCanvas.vue -->
<template>
  <section class="tm-card tm-subpanel tm-subpanel--canvas">
    <!-- =======================================================
         HLAVIČKA CANVASU – název, mód, meta, módy, toolbar
    ======================================================== -->
    <div class="tm-subpanel__header tm-subpanel__header--canvas">
      <!-- LEVÁ ČÁST – popis + meta -->
      <div class="tm-subpanel__headerMain">
        <div class="tm-subpanel__titleRow">
          <div class="tm-subpanel__title">
            <!-- 🔙 ZPĚT – reálná navigace (handleBackClick ve scriptu) -->
            <button
              type="button"
              class="tm-btn tm-btn--tiny tm-btn--ghost tm-btn--back"
              @click="handleBackClick"
            >
              ← Zpět
            </button>
            🎨 Creator canvas
          </div>
          <div class="tm-subpanel__badgeRow">
            <span class="tm-pill tm-pill--tag"> Central Studio </span>
            <span class="tm-pill tm-pill--ghost" v-if="designPages && designPages.length">
              Stránek: {{ designPages.length }}
            </span>
            <span
              v-if="canvasMode === 'DESIGN' || canvasMode === 'DOC'"
              class="tm-pill tm-pill--ghost"
            >
              Aktivní mód: {{ canvasModeLabel }}
            </span>
            <span v-if="bindingLabel" class="tm-pill tm-pill--ghost">
              Binding: {{ bindingLabel }}
            </span>
          </div>
        </div>

        <div class="tm-subpanel__sub">
          Centralizovaný editor pro obálky, fotky, video kurz, tabulky a doc slidy jednoho
          digitálního produktu – vše v jednom „Trezzo Canva Studio“.
        </div>

        <!-- DOLNÍ META ŘÁDEK -->
        <div v-if="currentDesignPage" class="tm-subpanel__meta tm-subpanel__meta--canvas">
          <span class="tm-pill tm-pill--ghost"> Mód plátna: {{ canvasModeLabel }} </span>

          <span
            v-if="canvasMode === 'DESIGN' || canvasMode === 'DOC'"
            class="tm-pill tm-pill--ghost"
          >
            Stránka:
            {{
              currentDesignPage.name ||
              (canvasMode === 'DOC'
                ? 'Slid ' + (activePageIndex + 1)
                : 'Stránka ' + (activePageIndex + 1))
            }}
          </span>

          <span
            v-if="canvasMode === 'DESIGN' || canvasMode === 'DOC'"
            class="tm-pill tm-pill--ghost"
          >
            Prvky: {{ currentDesignPage.elements?.length || 0 }}
          </span>

          <!-- indikátor neuložených změn -->
          <span v-if="isDirty" class="tm-pill tm-pill--warn"> 💾 Neuložené změny </span>
        </div>
      </div>

      <!-- PRAVÁ ČÁST – přepínače módů + toolbar + Save/AutoSave -->
      <div class="tm-subpanel__headerSide">
        <!-- MÓDY CANVASU -->
        <div class="tm-canvasModeTabs">
          <button
            v-for="mode in modeOptions"
            :key="mode.value"
            type="button"
            class="tm-tab tm-tab--tiny tm-tab--mode"
            :class="{ 'is-active': canvasMode === mode.value }"
            @click="setCanvasMode(mode.value)"
          >
            <span class="tm-tab__label">{{ mode.label }}</span>
            <span class="tm-tab__sub">{{ mode.desc }}</span>
          </button>
        </div>

        <!-- TOP RIGHT: UNDO/REDO + SNAP + PREVIEW + SAVE/AUTOSAVE -->
        <div class="tm-canvasHeaderActions">
          <button type="button" class="tm-iconBtn" :disabled="!canUndo" @click="undo">↶</button>
          <button type="button" class="tm-iconBtn" :disabled="!canRedo" @click="redo">↷</button>

          <button
            type="button"
            class="tm-pill tm-pill--ghost tm-pill--clickable"
            :class="{ 'is-active': snapToGrid }"
            @click="toggleSnapToGrid"
          >
            ⬛ Snap
          </button>

          <button type="button" class="tm-btn tm-btn--tiny tm-btn--ghost" @click="openPreview">
            👁 Náhled
          </button>

          <!-- AutoSave toggle -->
          <div class="tm-autoSaveToggle">
            <span class="tm-muted">AutoSave</span>
            <label class="tm-switch">
              <input type="checkbox" v-model="autoSaveEnabled" @change="onAutoSaveToggle" />
              <span class="tm-switch__slider"></span>
            </label>
          </div>

          <!-- Save now -->
          <button type="button" class="tm-btn tm-btn--tiny tm-btn--primary" @click="onSaveNow">
            💾 Uložit teď
          </button>
        </div>

        <!-- TOOLBAR PRO DESIGN / DOC -->
        <div v-if="canvasMode === 'DESIGN' || canvasMode === 'DOC'" class="tm-canvasToolbar">
          <!-- LEVÁ SKUPINA – přidávání prvků -->
          <div class="tm-canvasToolbar__group">
            <button class="tm-btn tm-btn--tiny" type="button" @click="addTextBlock">
              <span class="tm-btn__icon">T</span>
              <span>Text blok</span>
            </button>
            <button class="tm-btn tm-btn--tiny" type="button" @click="addShape">
              <span class="tm-btn__icon">◼︎</span>
              <span>Shape</span>
            </button>
            <button class="tm-btn tm-btn--tiny" type="button" @click="addImage">
              <span class="tm-btn__icon">🖼</span>
              <span>Obrázek</span>
            </button>
            <button class="tm-btn tm-btn--tiny" type="button" @click="openStickerPanel">
              <span class="tm-btn__icon">⭐️</span>
              <span>Sticker</span>
            </button>
          </div>

          <!-- STŘED – info o aktivním prvku -->
          <div class="tm-canvasToolbar__group tm-canvasToolbar__group--info">
            <div class="tm-canvasToolbar__label">
              <span class="tm-muted">Aktivní prvek:</span>
              <span v-if="activeElement" class="tm-strong">
                {{ activeElement.name || '#' + activeElement.id.slice(0, 6) }}
                · {{ activeElement.type }}
              </span>
              <span v-else class="tm-muted"> Žádný – klikni na prvek na plátně </span>
            </div>
          </div>

          <!-- PRAVÁ STRANA – quick meta + zarovnání / vrstvy -->
          <div class="tm-canvasToolbar__group tm-canvasToolbar__group--meta">
            <span class="tm-pill tm-pill--ghost">
              Canvas:
              <span class="tm-strong">
                {{ (currentDesignPage && currentDesignPage.width) || 1200 }}
                ×
                {{ (currentDesignPage && currentDesignPage.height) || 675 }} px
              </span>
            </span>
            <span class="tm-pill tm-pill--ghost">
              Zoom: <span class="tm-strong">{{ zoomLabel }}</span>
            </span>

            <!-- alignment + layers (aktivní prvek) -->
            <div v-if="activeElement" class="tm-canvasToolbar__miniGroup">
              <button
                type="button"
                class="tm-iconBtn"
                @click="alignActive('left')"
                title="Zarovnat vlevo"
              >
                ⬅
              </button>
              <button
                type="button"
                class="tm-iconBtn"
                @click="alignActive('center')"
                title="Zarovnat na střed"
              >
                ⬌
              </button>
              <button
                type="button"
                class="tm-iconBtn"
                @click="alignActive('right')"
                title="Zarovnat vpravo"
              >
                ➡
              </button>
              <button type="button" class="tm-iconBtn" @click="bringToFront" title="Přenést nahoru">
                ⬆
              </button>
              <button type="button" class="tm-iconBtn" @click="sendToBack" title="Přenést dolů">
                ⬇
              </button>
              <button type="button" class="tm-iconBtn" @click="duplicateActive" title="Duplikovat">
                ⧉
              </button>
              <button
                type="button"
                class="tm-iconBtn tm-iconBtn--danger"
                @click="deleteActive"
                title="Smazat"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =======================================================
         LAYOUT PODLE MÓDU
    ======================================================== -->
    <div class="tm-canvasLayout">
      <!-- ===============================================
           DESIGN / DOC MÓD – plnohodnotný layout
      ================================================ -->
      <template v-if="canvasMode === 'DESIGN' || canvasMode === 'DOC'">
        <!-- LEVÁ STRANA: PAGES + LAYERS -->
        <aside class="tm-canvasSidebar">
          <!-- SEZNAM STRÁNEK / SLIDŮ -->
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">
              {{ canvasMode === 'DOC' ? 'Slidy / stránky obálky' : 'Stránky / slidy' }}
            </div>

            <ul class="tm-list tm-list--compact">
              <li
                v-for="(page, idx) in designPages"
                :key="page.id"
                class="tm-list__item tm-canvasSidebar__pageItem"
                :class="{ 'is-active': idx === activePageIndex }"
                @click="setActivePage(idx)"
              >
                <div class="tm-list__title">
                  {{
                    page.name ||
                    (canvasMode === 'DOC' ? 'Slid ' + (idx + 1) : 'Stránka ' + (idx + 1))
                  }}
                </div>
                <div class="tm-list__sub">{{ page.elements?.length || 0 }} prvků</div>
              </li>
            </ul>

            <button
              class="tm-btn tm-btn--tiny tm-btn--ghost tm-btn--full"
              type="button"
              @click="addPage"
            >
              + Přidat
              {{ canvasMode === 'DOC' ? 'slid' : 'stránku' }}
            </button>
          </div>

          <!-- VRSTVY AKTUÁLNÍ STRÁNKY -->
          <div
            v-if="currentDesignPage"
            class="tm-canvasSidebar__section tm-canvasSidebar__section--layers"
          >
            <div class="tm-canvasSidebar__title">Vrstvy (aktuální stránka)</div>

            <div
              v-if="!currentDesignPage.elements || currentDesignPage.elements.length === 0"
              class="tm-muted tm-canvasSidebar__empty"
            >
              Zatím žádné prvky – přidej text, shape nebo obrázek.
            </div>

            <ul v-else class="tm-list tm-list--compact tm-list--layers">
              <!-- Zobrazíme odshora (poslední = navrchu) -->
              <li
                v-for="el in [...currentDesignPage.elements].slice().reverse()"
                :key="el.id"
                class="tm-list__item tm-layerItem"
                :class="{
                  'is-selected': activeElement && activeElement.id === el.id,
                }"
                @click="selectElement(el.id)"
              >
                <div class="tm-layerItem__main">
                  <span class="tm-layerItem__type">
                    <span v-if="el.type === 'text'">T</span>
                    <span v-else-if="el.type === 'shape'">◼︎</span>
                    <span v-else-if="el.type === 'image'">🖼</span>
                    <span v-else>•</span>
                  </span>
                  <span class="tm-layerItem__title">
                    {{ el.name || el.text || el.type + ' #' + el.id.slice(0, 4) }}
                  </span>
                </div>
                <div class="tm-layerItem__meta">
                  <span class="tm-muted">
                    {{ Math.round(el.x || 0) }} ×
                    {{ Math.round(el.y || 0) }}
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <!-- MINI PANEL – STORY PRESETS (Instagram styl) -->
          <div class="tm-canvasSidebar__section tm-canvasSidebar__section--presets">
            <div class="tm-canvasSidebar__title">Story presety</div>
            <div class="tm-presetChips">
              <button
                v-for="preset in designPresets"
                :key="preset.value"
                type="button"
                class="tm-pill tm-pill--ghost tm-pill--clickable"
                @click="applyDesignPreset(preset.value)"
              >
                {{ preset.label }}
              </button>
            </div>
          </div>
        </aside>

        <!-- STŘED: CANVAS -->
        <div class="tm-canvas">
          <div class="tm-canvas__frame tm-canvas__frame--grid">
            <!-- Grid background (pro snapping) -->
            <div v-if="snapToGrid" class="tm-canvas__gridOverlay"></div>

            <div class="tm-canvas__inner">
              <!-- JEDNOTLIVÉ PRVKY NA PLÁTNĚ -->
              <div
                v-for="el in currentDesignPage && currentDesignPage.elements
                  ? currentDesignPage.elements
                  : []"
                :key="el.id"
                :class="[
                  'tm-canvasEl',
                  'tm-canvasEl--' + (el.type || 'unknown'),
                  {
                    'is-selected': activeElement && activeElement.id === el.id,
                  },
                ]"
                :style="elStyle(el)"
                @mousedown.stop.prevent="onElementMouseDown(el, $event)"
                @click.stop="selectElement(el.id)"
              >
                <!-- HANDLES pro resize + rotaci (jen když je vybraný) -->
                <template v-if="activeElement && activeElement.id === el.id">
                  <!-- 4 rohové handly -->
                  <div
                    class="tm-canvasEl__handle tm-canvasEl__handle--nw"
                    @mousedown.stop.prevent="onResizeHandleMouseDown(el, 'nw', $event)"
                  ></div>
                  <div
                    class="tm-canvasEl__handle tm-canvasEl__handle--ne"
                    @mousedown.stop.prevent="onResizeHandleMouseDown(el, 'ne', $event)"
                  ></div>
                  <div
                    class="tm-canvasEl__handle tm-canvasEl__handle--sw"
                    @mousedown.stop.prevent="onResizeHandleMouseDown(el, 'sw', $event)"
                  ></div>
                  <div
                    class="tm-canvasEl__handle tm-canvasEl__handle--se"
                    @mousedown.stop.prevent="onResizeHandleMouseDown(el, 'se', $event)"
                  ></div>

                  <!-- rotační kolečko -->
                  <div
                    class="tm-canvasEl__rotateHandle"
                    @mousedown.stop.prevent="onRotateHandleMouseDown(el, $event)"
                  >
                    ⟳
                  </div>
                </template>

                <!-- TEXT PRVEK -->
                <template v-if="el.type === 'text'">
                  <div
                    class="tm-canvasEl__text"
                    contenteditable="true"
                    spellcheck="false"
                    :style="{
                      color: el.color || '#f9fafb',
                      fontSize: (el.fontSize || 20) + 'px',
                      fontWeight: el.bold ? '700' : el.fontWeight || 500,
                      fontStyle: el.italic ? 'italic' : 'normal',
                      textDecoration: el.underline ? 'underline' : 'none',
                      fontFamily:
                        el.fontFamily || 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
                      textAlign: el.textAlign || 'left',
                      lineHeight: el.lineHeight || 1.3,
                      textTransform: el.uppercase ? 'uppercase' : 'none',
                      textShadow: el.textShadowCss || 'none',
                      opacity: typeof el.opacity === 'number' ? el.opacity : 1,
                    }"
                    @input="onTextInput($event, el)"
                  >
                    {{ el.text }}
                  </div>
                </template>

                <!-- SHAPE PRVEK -->
                <template v-else-if="el.type === 'shape'">
                  <div
                    class="tm-canvasEl__shape"
                    :style="{
                      background:
                        el.gradient && el.gradient.enabled && el.gradient.css
                          ? el.gradient.css
                          : el.color || '#1f2937',
                      borderRadius: (el.borderRadius || 12) + 'px',
                      opacity: typeof el.opacity === 'number' ? el.opacity : 1,
                      border:
                        el.border && el.border.width
                          ? el.border.width + 'px solid ' + (el.border.color || '#ffffff33')
                          : 'none',
                    }"
                  ></div>
                </template>

                <!-- IMAGE PRVEK -->
                <template v-else-if="el.type === 'image'">
                  <div
                    class="tm-canvasEl__imageWrap"
                    :style="{
                      borderRadius: (el.borderRadius || 8) + 'px',
                      overflow: 'hidden',
                      opacity: typeof el.opacity === 'number' ? el.opacity : 1,
                      filter: el.filterCss || 'none',
                    }"
                  >
                    <img :src="el.src" alt="" class="tm-canvasEl__image" />
                  </div>
                </template>

                <!-- REZERVA PRO BUDOUCÍ TYPY -->
                <template v-else>
                  <div class="tm-canvasEl__placeholder">{{ el.type }} prvek</div>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- PRAVÁ STRANA: PROPERTIES / INSPECTOR -->
        <aside class="tm-canvasInspector">
          <div class="tm-canvasInspector__title">Vlastnosti</div>

          <div v-if="!activeElement" class="tm-muted tm-canvasInspector__empty">
            Vyber prvek na plátně pro úpravu vlastností. Klikni na text, shape nebo obrázek.
          </div>

          <div v-else class="tm-canvasInspector__body">
            <!-- OBECNÉ -->
            <div class="tm-field">
              <label class="tm-label">Název vrstvy (interní)</label>
              <input
                v-model="activeElement.name"
                class="tm-input"
                type="text"
                placeholder="např. Titulek, Podtitul, Hero obr."
                @input="emitChange"
              />
            </div>

            <!-- QUICK PRESETS pro aktivní typ -->
            <div class="tm-canvasInspector__section tm-canvasInspector__section--chips">
              <div class="tm-canvasInspector__sectionTitle">Rychlé styly</div>
              <div class="tm-presetChips">
                <button
                  v-for="preset in activeElementPresets"
                  :key="preset.value"
                  type="button"
                  class="tm-pill tm-pill--ghost tm-pill--clickable"
                  @click="applyElementPreset(preset.value)"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <!-- TEXT SPECIFICKÉ -->
            <div v-if="activeElement.type === 'text'" class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Text</div>

              <div class="tm-field">
                <label class="tm-label">Text</label>
                <textarea
                  v-model="activeElement.text"
                  class="tm-textarea"
                  rows="3"
                  @input="emitChange"
                ></textarea>
              </div>

              <!-- FONT SIZE SLIDER + INPUT -->
              <div class="tm-field">
                <label class="tm-label">Velikost písma</label>
                <div class="tm-rangeRow">
                  <input
                    v-model.number="activeElement.fontSize"
                    class="tm-range"
                    type="range"
                    min="10"
                    max="96"
                    step="1"
                    @input="emitChange"
                  />
                  <input
                    v-model.number="activeElement.fontSize"
                    class="tm-input tm-input--xs"
                    type="number"
                    min="10"
                    max="96"
                    @input="emitChange"
                  />
                  <span class="tm-rangeUnit">px</span>
                </div>
              </div>

              <!-- FONT FAMILY + B/I/U -->
              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Font</label>
                  <select v-model="activeElement.fontFamily" class="tm-select" @change="emitChange">
                    <option value="system-ui, -apple-system, BlinkMacSystemFont, sans-serif">
                      System
                    </option>
                    <option value="'Inter', system-ui, sans-serif">Inter</option>
                    <option value="'Poppins', system-ui, sans-serif">Poppins</option>
                    <option value="'Roboto', system-ui, sans-serif">Roboto</option>
                    <option value="'Playfair Display', serif">Playfair (serif)</option>
                    <option value="'Space Mono', monospace">Mono</option>
                  </select>
                </div>
                <div class="tm-field">
                  <label class="tm-label">Styl</label>
                  <div class="tm-btnGroup tm-btnGroup--tiny">
                    <button
                      type="button"
                      class="tm-btn tm-btn--tiny"
                      :class="{ 'tm-btn--primary': activeElement.bold }"
                      @click="toggleTextStyle('bold')"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      class="tm-btn tm-btn--tiny"
                      :class="{ 'tm-btn--primary': activeElement.italic }"
                      @click="toggleTextStyle('italic')"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      class="tm-btn tm-btn--tiny"
                      :class="{ 'tm-btn--primary': activeElement.underline }"
                      @click="toggleTextStyle('underline')"
                    >
                      U
                    </button>
                  </div>
                </div>
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Zarovnání</label>
                  <select v-model="activeElement.textAlign" class="tm-select" @change="emitChange">
                    <option value="left">Vlevo</option>
                    <option value="center">Na střed</option>
                    <option value="right">Vpravo</option>
                  </select>
                </div>
                <div class="tm-field">
                  <label class="tm-label">Řádkování</label>
                  <input
                    v-model.number="activeElement.lineHeight"
                    class="tm-input"
                    type="number"
                    step="0.05"
                    min="0.8"
                    max="3"
                    @input="emitChange"
                  />
                </div>
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field tm-field--inline">
                  <label class="tm-label">Caps</label>
                  <label class="tm-switch">
                    <input type="checkbox" v-model="activeElement.uppercase" @change="emitChange" />
                    <span class="tm-switch__slider"></span>
                  </label>
                </div>
                <div class="tm-field">
                  <label class="tm-label">Barva textu</label>
                  <input
                    v-model="activeElement.color"
                    class="tm-input"
                    type="text"
                    placeholder="#f9fafb"
                    @input="emitChange"
                  />
                </div>
              </div>

              <!-- PRŮHLEDNOST TEXTU -->
              <div class="tm-field">
                <label class="tm-label">Průhlednost textu</label>
                <div class="tm-rangeRow">
                  <input
                    v-model.number="activeElement.opacity"
                    class="tm-range"
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    @input="emitChange"
                  />
                  <input
                    v-model.number="activeElement.opacity"
                    class="tm-input tm-input--xs"
                    type="number"
                    min="0.1"
                    max="1"
                    step="0.05"
                    @input="emitChange"
                  />
                </div>
              </div>

              <!-- TEXT SHADOW -->
              <div class="tm-canvasInspector__section">
                <div class="tm-canvasInspector__sectionTitle">Stín textu</div>
                <div class="tm-grid3 tm-tabletRow--compact">
                  <div class="tm-field">
                    <label class="tm-label">Offset X</label>
                    <input
                      v-model.number="activeElement.shadowOffsetX"
                      class="tm-input"
                      type="number"
                      step="1"
                      @input="emitChange"
                    />
                  </div>
                  <div class="tm-field">
                    <label class="tm-label">Offset Y</label>
                    <input
                      v-model.number="activeElement.shadowOffsetY"
                      class="tm-input"
                      type="number"
                      step="1"
                      @input="emitChange"
                    />
                  </div>
                  <div class="tm-field">
                    <label class="tm-label">Blur</label>
                    <input
                      v-model.number="activeElement.shadowBlur"
                      class="tm-input"
                      type="number"
                      min="0"
                      step="1"
                      @input="emitChange"
                    />
                  </div>
                </div>
                <div class="tm-field">
                  <label class="tm-label">Barva stínu</label>
                  <input
                    v-model="activeElement.shadowColor"
                    class="tm-input"
                    type="text"
                    placeholder="#00000080"
                    @input="emitChange"
                  />
                </div>
              </div>

              <!-- Emoji picker (mini) -->
              <div class="tm-field tm-field--emoji">
                <label class="tm-label">Emoji & ikony</label>
                <div class="tm-emojiRow">
                  <button
                    v-for="emoji in emojiQuickList"
                    :key="emoji"
                    type="button"
                    class="tm-emojiBtn"
                    @click="insertEmoji(emoji)"
                  >
                    {{ emoji }}
                  </button>
                  <button
                    type="button"
                    class="tm-btn tm-btn--tiny tm-btn--ghost"
                    @click="openEmojiPicker"
                  >
                    Více…
                  </button>
                </div>
              </div>
            </div>

            <!-- SHAPE / IMAGE SPOLEČNÉ -->
            <div
              v-if="activeElement.type === 'shape' || activeElement.type === 'image'"
              class="tm-canvasInspector__section"
            >
              <div class="tm-canvasInspector__sectionTitle">Vzhled prvku</div>

              <div class="tm-field">
                <label class="tm-label">Barva (fill)</label>
                <input
                  v-model="activeElement.color"
                  class="tm-input"
                  type="text"
                  placeholder="#1f2937"
                  @input="emitChange"
                />
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Zaoblení (px)</label>
                  <input
                    v-model.number="activeElement.borderRadius"
                    class="tm-input"
                    type="number"
                    min="0"
                    max="64"
                    @input="emitChange"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Průhlednost</label>
                  <input
                    v-model.number="activeElement.opacity"
                    class="tm-input"
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="1"
                    @input="emitChange"
                  />
                </div>
              </div>

              <!-- Gradient + border toggle (hlavně pro SHAPE) -->
              <div v-if="activeElement.type === 'shape'" class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field tm-field--inline">
                  <label class="tm-label">Gradient</label>
                  <label class="tm-switch">
                    <input
                      type="checkbox"
                      v-model="activeElement.gradient.enabled"
                      @change="emitChange"
                    />
                    <span class="tm-switch__slider"></span>
                  </label>
                </div>
                <div class="tm-field">
                  <label class="tm-label">Border (px)</label>
                  <input
                    v-model.number="activeElement.border.width"
                    class="tm-input"
                    type="number"
                    min="0"
                    max="16"
                    @input="emitChange"
                  />
                </div>
              </div>

              <div v-if="activeElement.type === 'shape'" class="tm-field">
                <label class="tm-label">Barva borderu</label>
                <input
                  v-model="activeElement.border.color"
                  class="tm-input"
                  type="text"
                  placeholder="#ffffff33"
                  @input="emitChange"
                />
              </div>

              <div v-if="activeElement.type === 'image'" class="tm-field">
                <label class="tm-label">URL obrázku</label>
                <input
                  v-model="activeElement.src"
                  class="tm-input"
                  type="text"
                  placeholder="https://... náhled obálky / mockup"
                  @input="emitChange"
                />
              </div>
            </div>

            <!-- POZICE & VELIKOST -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Pozice &amp; velikost (px)</div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">X</label>
                  <input
                    v-model.number="activeElement.x"
                    class="tm-input"
                    type="number"
                    @input="emitChange"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Y</label>
                  <input
                    v-model.number="activeElement.y"
                    class="tm-input"
                    type="number"
                    @input="emitChange"
                  />
                </div>
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Šířka</label>
                  <input
                    v-model.number="activeElement.width"
                    class="tm-input"
                    type="number"
                    min="0"
                    @input="emitChange"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Výška</label>
                  <input
                    v-model.number="activeElement.height"
                    class="tm-input"
                    type="number"
                    min="0"
                    @input="emitChange"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>
      </template>

      <!-- ===============================================
           PHOTO MÓD – zoom, posun, crop, filtry, retuš
      ================================================ -->
      <template v-else-if="canvasMode === 'PHOTO'">
        <aside class="tm-canvasSidebar">
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Photo preset</div>

            <div class="tm-field">
              <label class="tm-label">Zdroj obrázku (URL)</label>
              <input
                v-model="photoConfig.src"
                class="tm-input"
                type="text"
                placeholder="https://... hlavní fotka produktu"
                @input="onPhotoChanged"
              />
              <div class="tm-hint">
                Můžeš vložit přímo URL z CDN / mocku, nebo níže nahrát soubor z disku.
              </div>
            </div>

            <div class="tm-field">
              <label class="tm-label">Interní název</label>
              <input
                v-model="photoConfig.name"
                class="tm-input"
                type="text"
                placeholder="např. hero-cover, thumb-1…"
                @input="onPhotoChanged"
              />
            </div>
          </div>

          <!-- Upload z disku -->
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Nahrát fotku</div>

            <label class="tm-uploadZone">
              <input
                type="file"
                accept="image/*"
                class="tm-uploadZone__input"
                @change="onPhotoFileSelected"
              />
              <div class="tm-uploadZone__icon">🖼</div>
              <div class="tm-uploadZone__text">Přetáhni obrázek sem nebo klikni pro výběr</div>
              <div class="tm-uploadZone__sub">Podporované: JPG, PNG, WEBP · max 10 MB</div>
            </label>

            <div v-if="photoAssets.length" class="tm-assetSection">
              <div class="tm-assetSection__header">
                <div class="tm-assetSection__title">Knihovna obrázků</div>
                <div class="tm-assetSection__sub">Kliknutím vybereš fotku jako hlavní.</div>
              </div>

              <div class="tm-assetGrid">
                <button
                  v-for="asset in photoAssets"
                  :key="asset.id"
                  type="button"
                  class="tm-assetThumb"
                  :class="{
                    'is-active': asset.src === photoConfig.src,
                  }"
                  @click="usePhotoAsset(asset)"
                >
                  <div class="tm-assetThumb__imgWrap">
                    <img :src="asset.src" alt="" class="tm-assetThumb__img" />
                  </div>
                  <div class="tm-assetThumb__meta">
                    <div class="tm-assetThumb__name">
                      {{ asset.name || 'Obrázek' }}
                    </div>
                    <div class="tm-assetThumb__size">
                      {{ asset.prettySize || 'lokální náhled' }}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Photo presety -->
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Presety filtrů</div>
            <div class="tm-presetChips">
              <button
                v-for="preset in photoPresets"
                :key="preset.value"
                type="button"
                class="tm-pill tm-pill--ghost tm-pill--clickable"
                @click="applyPhotoPreset(preset.value)"
              >
                {{ preset.label }}
              </button>
            </div>
          </div>
        </aside>

        <!-- STŘED: Photo canvas s crop rámem -->
        <div class="tm-canvas tm-canvas--photo">
          <div class="tm-canvas__frame tm-canvas__frame--photo">
            <div class="tm-photoPreview" :style="photoPreviewStyle">
              <img
                v-if="photoConfig.src"
                :src="photoConfig.src"
                alt="Náhled"
                class="tm-photoPreview__img"
              />
              <div v-else class="tm-photoPreview__placeholder">
                Vlož URL obrázku vlevo – tady uvidíš náhled s aplikovanými parametry.
              </div>

              <!-- Rám pro crop (řízený parametry) -->
              <div
                v-if="photoConfig.cropWidth && photoConfig.cropHeight"
                class="tm-photoPreview__frameOverlay"
              >
                <div class="tm-photoPreview__frameHint">
                  Výřez je řízený cropWidth / cropHeight a posunem X/Y – fotka se drží uvnitř rámu,
                  ne přetéká ven.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- PRAVÁ STRANA: Photo parametry -->
        <aside class="tm-canvasInspector">
          <div class="tm-canvasInspector__title">Photo parametry</div>
          <div class="tm-canvasInspector__body">
            <!-- FIT / CONTAIN / COVER -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Režim umístění</div>
              <div class="tm-field">
                <label class="tm-label">Object-fit</label>
                <select v-model="photoConfig.objectFit" class="tm-select" @change="onPhotoChanged">
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                  <option value="fill">Fill</option>
                  <option value="scale-down">Scale-down</option>
                </select>
                <div class="tm-hint">
                  Jen náhled – backend může použít tyto meta data pro generování různých variant
                  thumbnailů.
                </div>
              </div>
            </div>

            <!-- ZOOM + ROTACE -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Transformace</div>

              <div class="tm-field">
                <label class="tm-label">Zoom</label>
                <div class="tm-rangeRow">
                  <input
                    v-model.number="photoConfig.zoom"
                    class="tm-range"
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.1"
                    @input="onPhotoChanged"
                  />
                  <input
                    v-model.number="photoConfig.zoom"
                    class="tm-input tm-input--xs"
                    type="number"
                    min="0.5"
                    max="3"
                    step="0.1"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>

              <div class="tm-field">
                <label class="tm-label">Rotace (°)</label>
                <div class="tm-rangeRow">
                  <input
                    v-model.number="photoConfig.rotate"
                    class="tm-range"
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    @input="onPhotoChanged"
                  />
                  <input
                    v-model.number="photoConfig.rotate"
                    class="tm-input tm-input--xs"
                    type="number"
                    min="-180"
                    max="180"
                    step="1"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>
            </div>

            <!-- POSUN X / Y -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Posun v rámci výřezu</div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Posun X (px)</label>
                  <input
                    v-model.number="photoConfig.offsetX"
                    class="tm-input"
                    type="number"
                    step="1"
                    @input="onPhotoChanged"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Posun Y (px)</label>
                  <input
                    v-model.number="photoConfig.offsetY"
                    class="tm-input"
                    type="number"
                    step="1"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>
              <div class="tm-hint">
                Fotka se posouvá pod rámem výřezu – FE drží offset X/Y, backend může spočítat reálný
                crop.
              </div>
            </div>

            <!-- CROP (RÁMEC) -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Crop (výřez)</div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Crop šířka (px)</label>
                  <input
                    v-model.number="photoConfig.cropWidth"
                    class="tm-input"
                    type="number"
                    min="50"
                    step="10"
                    @input="onPhotoChanged"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Crop výška (px)</label>
                  <input
                    v-model.number="photoConfig.cropHeight"
                    class="tm-input"
                    type="number"
                    min="50"
                    step="10"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>
              <div class="tm-hint">
                Slouží jako cílový výřez – backend pak může podle těchto parametrů generovat finální
                thumbnail.
              </div>
            </div>

            <!-- ZÁKLADNÍ FILTRY -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Základní filtry</div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Brightness</label>
                  <input
                    v-model.number="photoConfig.brightness"
                    class="tm-input"
                    type="number"
                    min="0.3"
                    max="2"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Contrast</label>
                  <input
                    v-model.number="photoConfig.contrast"
                    class="tm-input"
                    type="number"
                    min="0.3"
                    max="2"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Saturace</label>
                  <input
                    v-model.number="photoConfig.saturation"
                    class="tm-input"
                    type="number"
                    min="0"
                    max="2"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Blur (px)</label>
                  <input
                    v-model.number="photoConfig.blur"
                    class="tm-input"
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>

              <div class="tm-grid2 tm-tabletRow--compact">
                <div class="tm-field">
                  <label class="tm-label">Vignette</label>
                  <input
                    v-model.number="photoConfig.vignette"
                    class="tm-input"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                </div>
                <div class="tm-field">
                  <label class="tm-label">Teplota (%)</label>
                  <input
                    v-model.number="photoConfig.temperature"
                    class="tm-input"
                    type="number"
                    min="-100"
                    max="100"
                    step="1"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>

              <div class="tm-field">
                <label class="tm-label">Odstín (Hue °)</label>
                <input
                  v-model.number="photoConfig.hue"
                  class="tm-input"
                  type="number"
                  min="-180"
                  max="180"
                  step="1"
                  @input="onPhotoChanged"
                />
              </div>
            </div>

            <!-- RETUŠ NÁSTROJE -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Retuš / AI nastavení</div>

              <div class="tm-field">
                <label class="tm-label">Intenzita retuše</label>
                <div class="tm-rangeRow">
                  <input
                    v-model.number="photoConfig.retouchLevel"
                    class="tm-range"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                  <input
                    v-model.number="photoConfig.retouchLevel"
                    class="tm-input tm-input--xs"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    @input="onPhotoChanged"
                  />
                </div>
              </div>

              <div class="tm-grid3 tm-tabletRow--compact">
                <div class="tm-field tm-field--inline">
                  <label class="tm-label">Vyhladit pleť</label>
                  <label class="tm-switch">
                    <input
                      type="checkbox"
                      v-model="photoConfig.retouchSmoothSkin"
                      @change="onPhotoChanged"
                    />
                    <span class="tm-switch__slider"></span>
                  </label>
                </div>
                <div class="tm-field tm-field--inline">
                  <label class="tm-label">Odstranit pozadí</label>
                  <label class="tm-switch">
                    <input
                      type="checkbox"
                      v-model="photoConfig.retouchRemoveBg"
                      @change="onPhotoChanged"
                    />
                    <span class="tm-switch__slider"></span>
                  </label>
                </div>
                <div class="tm-field tm-field--inline">
                  <label class="tm-label">Bělení zubů</label>
                  <label class="tm-switch">
                    <input
                      type="checkbox"
                      v-model="photoConfig.retouchWhitenTeeth"
                      @change="onPhotoChanged"
                    />
                    <span class="tm-switch__slider"></span>
                  </label>
                </div>
              </div>

              <div class="tm-field">
                <div class="tm-hint">
                  FE jen drží parametry; backend / AI si z nich vezme vstup pro reálnou retuš (skin
                  smoothing, odstranění pozadí, atd.).
                </div>
              </div>
            </div>
          </div>
        </aside>
      </template>

      <!-- ===============================================
           VIDEO MÓD – preview, timeline, markers, notes
      ================================================ -->
      <template v-else-if="canvasMode === 'VIDEO'">
        <aside class="tm-canvasSidebar">
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Video kurz – zdroj</div>

            <div class="tm-field">
              <label class="tm-label">Preview frame (sekundy)</label>
              <input
                v-model.number="videoConfig.previewFrame"
                class="tm-input"
                type="number"
                min="0"
                step="1"
                @input="onVideoChanged"
              />
              <div class="tm-hint">
                Čas, ze kterého má být thumbnail (backend si vezme frame v tomhle čase).
              </div>
            </div>

            <!-- Výběr videa -->
            <div class="tm-field">
              <label class="tm-label">Video URL</label>
              <input
                v-model="videoConfig.src"
                class="tm-input"
                type="text"
                placeholder="https://cdn.trezzo/video/kurz.mp4"
                @input="onVideoChanged"
              />
              <div class="tm-hint">
                URL na video soubor (CDN / storage). Lokální upload viz níže.
              </div>
            </div>

            <div class="tm-field">
              <label class="tm-label">Interní název videa</label>
              <input
                v-model="videoConfig.name"
                class="tm-input"
                type="text"
                placeholder="např. Hlavní kurz, Modul 1…"
                @input="onVideoChanged"
              />
            </div>
          </div>

          <!-- Upload videa -->
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Nahrát video</div>

            <label class="tm-uploadZone tm-uploadZone--video">
              <input
                type="file"
                accept="video/*"
                class="tm-uploadZone__input"
                @change="onVideoFileSelected"
              />
              <div class="tm-uploadZone__icon">🎬</div>
              <div class="tm-uploadZone__text">Přetáhni video sem nebo klikni pro výběr</div>
              <div class="tm-uploadZone__sub">
                Podporované: MP4, WEBM · doporučeno &lt; 500 MB (reálně na storage).
              </div>
            </label>

            <div v-if="videoAssets.length" class="tm-assetSection">
              <div class="tm-assetSection__header">
                <div class="tm-assetSection__title">Knihovna videí</div>
                <div class="tm-assetSection__sub">
                  Vyber video, které editor používá jako zdroj.
                </div>
              </div>

              <div class="tm-assetGrid tm-assetGrid--video">
                <button
                  v-for="asset in videoAssets"
                  :key="asset.id"
                  type="button"
                  class="tm-assetThumb tm-assetThumb--video"
                  :class="{
                    'is-active': asset.src === videoConfig.src,
                  }"
                  @click="useVideoAsset(asset)"
                >
                  <div class="tm-assetThumb__icon">🎬</div>
                  <div class="tm-assetThumb__meta">
                    <div class="tm-assetThumb__name">
                      {{ asset.name || 'Video' }}
                    </div>
                    <div class="tm-assetThumb__size">
                      {{ asset.prettySize || 'lokální náhled' }}
                    </div>
                    <div v-if="asset.duration" class="tm-assetThumb__duration">
                      ~ {{ Math.round(asset.duration) }} s
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Kapitoly / sekce -->
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Kapitoly / sekce</div>

            <div class="tm-field">
              <button class="tm-btn tm-btn--tiny tm-btn--full" type="button" @click="addMarker">
                + Přidat kapitolu v čase preview
              </button>
            </div>

            <div v-if="!videoConfig.markers.length" class="tm-muted tm-canvasSidebar__empty">
              Zatím žádné kapitoly – přidej první tlačítkem výše.
            </div>

            <ul v-else class="tm-list tm-list--compact tm-list--markers">
              <li
                v-for="(m, idx) in videoConfig.markers"
                :key="m.id"
                class="tm-list__item tm-markerItem"
                :class="{
                  'is-active': selectedMarker && selectedMarker.id === m.id,
                }"
                @click="selectMarker(m.id)"
              >
                <div class="tm-markerItem__main">
                  <div class="tm-markerItem__time">
                    {{ formatSeconds(m.at || 0) }}
                  </div>
                  <div class="tm-markerItem__label">
                    {{ m.label || 'Bez názvu' }}
                  </div>
                </div>
                <div class="tm-markerItem__actions">
                  <button type="button" class="tm-iconBtn" @click.stop="moveMarker(idx, -1)">
                    ↑
                  </button>
                  <button type="button" class="tm-iconBtn" @click.stop="moveMarker(idx, 1)">
                    ↓
                  </button>
                  <button
                    type="button"
                    class="tm-iconBtn tm-iconBtn--danger"
                    @click.stop="removeMarker(idx)"
                  >
                    ✕
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </aside>

        <!-- STŘED – VIDEO PREVIEW + TIMELINE (klik = seek) -->
        <div class="tm-canvas tm-canvas--video">
          <div class="tm-canvas__frame tm-canvas__frame--video">
            <div class="tm-videoStub">
              <div class="tm-videoStub__player">
                <div class="tm-videoStub__screen">
                  <div class="tm-videoStub__time">
                    Preview: {{ formatSeconds(videoConfig.previewFrame || 0) }}
                  </div>
                  <div class="tm-videoStub__hint">
                    Sem můžeš později dát reálný &lt;video&gt; s URL z lekce / kurzu.
                  </div>
                </div>
              </div>
              <div class="tm-videoStub__timeline">
                <!-- Klik na timeline = seek (onTimelineClick ve scriptu) -->
                <div class="tm-videoStub__timelineBar" @click="onTimelineClick($event)">
                  <div
                    v-for="m in videoConfig.markers"
                    :key="m.id"
                    class="tm-videoStub__marker"
                    :style="{ left: markerPosition(m.at) + '%' }"
                  >
                    <span class="tm-videoStub__markerDot"></span>
                    <span class="tm-videoStub__markerLabel">
                      {{ m.label || formatSeconds(m.at) }}
                    </span>
                  </div>
                </div>
                <div class="tm-videoStub__timelineScale">
                  <span
                    v-for="tick in timelineTicks"
                    :key="tick"
                    class="tm-videoStub__tick"
                    :style="{ left: markerPosition(tick) + '%' }"
                  >
                    {{ formatSeconds(tick) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- PRAVÁ STRANA – DETAIL KAPITOLY + SUBTITLES/NOTES -->
        <aside class="tm-canvasInspector">
          <div class="tm-canvasInspector__title">Detail kapitoly</div>

          <div v-if="!selectedMarker" class="tm-muted tm-canvasInspector__empty">
            Vyber kapitolu vlevo pro úpravu detailů (čas, název, poznámky / titulky).
          </div>

          <div class="tm-canvasInspector__body" v-else>
            <div class="tm-field">
              <label class="tm-label">Čas (sekundy)</label>
              <input
                v-model.number="selectedMarker.at"
                class="tm-input"
                type="number"
                min="0"
                step="1"
                @input="onVideoChanged"
              />
            </div>

            <div class="tm-field">
              <label class="tm-label">Název kapitoly</label>
              <input
                v-model="selectedMarker.label"
                class="tm-input"
                type="text"
                placeholder="Intro, Modul 1, Q&A…"
                @input="onVideoChanged"
              />
            </div>

            <div class="tm-field">
              <label class="tm-label">Poznámky / titulky</label>
              <textarea
                v-model="selectedMarker.notes"
                class="tm-textarea"
                rows="4"
                placeholder="Titulkový text, shrnutí, úkoly pro studenta…"
                @input="onVideoChanged"
              ></textarea>
            </div>

            <div class="tm-field">
              <label class="tm-label">Přiřazená lekce (index)</label>
              <input
                v-model="selectedMarker.lessonIndex"
                class="tm-input"
                type="number"
                min="0"
                step="1"
                @input="onVideoChanged"
              />
              <div class="tm-hint">
                Volitelné – můžeš přiřadit marker k určité lekci z pole
                <code>lessons[]</code> v parentu.
              </div>
            </div>
          </div>
        </aside>
      </template>

      <!-- ===============================================
           SHEET MÓD – presetový editor tabulek
      ================================================ -->
      <template v-else-if="canvasMode === 'SHEET'">
        <!-- LEVÝ SIDEBAR – typ tabulky (HIGH LEVEL) -->
        <aside class="tm-canvasSidebar">
          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Typ tabulky</div>
            <div class="tm-sheetTypeList">
              <button
                v-for="t in sheetTypes"
                :key="t.value"
                type="button"
                class="tm-btn tm-btn--tiny tm-btn--full"
                :class="{ 'tm-btn--primary': sheetConfig.type === t.value }"
                @click="applySheetType(t.value)"
              >
                {{ t.label }}
                <span class="tm-btn__sub">{{ t.desc }}</span>
              </button>
            </div>
          </div>

          <div class="tm-canvasSidebar__section">
            <div class="tm-canvasSidebar__title">Jak se to používá</div>
            <div class="tm-canvasSidebar__empty">
              Canvas řeší <b>logiku a preset</b> tabulky (typ, sloupce, vzorová data). Reálný editor
              tabulky běží v TABLE / FORM části editoru.
            </div>
          </div>
        </aside>

        <!-- STŘED – vizuální náhled presetu / tabulky -->
        <div class="tm-canvas tm-canvas--sheet">
          <div class="tm-canvas__frame tm-canvas__frame--sheet">
            <div class="tm-sheetPreview">
              <div class="tm-sheetPreview__header">
                <div class="tm-sheetPreview__title">
                  {{ sheetTypeLabel }}
                  <span
                    v-if="activeSheetPreset"
                    class="tm-pill tm-pill--ghost"
                    style="margin-left: 6px"
                  >
                    {{ activeSheetPreset.label }}
                  </span>
                </div>
                <div class="tm-sheetPreview__sub">
                  Tohle je meta k tabulkovému editoru – canvas říká,
                  <b>jakou šablonu / logiku</b> použít. Parent může reagovat na event
                  <code>sheet-preset</code> a z něj si přegenerovat
                  <code>table.columns / table.rows</code>.
                </div>
              </div>

              <!-- Náhled tabulky podle vybraného presetu -->
              <div v-if="activeSheetPreset">
                <div class="tm-tablewrap--editor">
                  <table class="tm-table--sheet">
                    <thead>
                      <tr>
                        <th class="tm-tableIndex">#</th>
                        <th v-for="col in activeSheetPreset.columns" :key="col.key">
                          <div class="tm-tableHeadCell">
                            <span>{{ col.label }}</span>
                            <span v-if="col.meta" class="tm-muted">
                              {{ col.meta }}
                            </span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in activeSheetPreset.sampleRows" :key="rIdx">
                        <td class="tm-tableIndex">{{ rIdx + 1 }}</td>
                        <td v-for="col in activeSheetPreset.columns" :key="col.key">
                          {{ row[col.key] ?? '—' }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="tm-previewDetails">
                  <div class="tm-previewDetails__section">
                    <div class="tm-previewDetails__title">Co preset dělá</div>
                    <div class="tm-previewDetails__body">
                      {{ activeSheetPreset.description }}
                    </div>
                  </div>
                  <div class="tm-previewDetails__section">
                    <div class="tm-previewDetails__title">Jak to parent může použít</div>
                    <div class="tm-previewDetails__body">
                      Po kliknutí na <b>Použít preset do tabulky</b> vyšleme event
                      <code>sheet-preset</code> s payloadem:
                      <code>{ key, title, columns, sampleRows }</code>.
                    </div>
                  </div>
                </div>
              </div>

              <!-- Když není vybraný preset -->
              <div v-else class="tm-empty">
                Zatím není vybraný žádný preset. Vpravo vyber šablonu a použij ji do tabulky.
              </div>
            </div>
          </div>
        </div>

        <!-- PRAVÝ INSPECTOR – výběr presetu + meta -->
        <aside class="tm-canvasInspector">
          <div class="tm-canvasInspector__title">Sheet preset</div>
          <div class="tm-canvasInspector__body">
            <!-- Výběr konkrétní šablony (PPL, jídelníček, budget…) -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Preset šablony</div>

              <div class="tm-field">
                <label class="tm-label">Vybrat šablonu</label>
                <select v-model="sheetPresetKey" class="tm-select">
                  <option value="">– žádný preset –</option>
                  <option v-for="preset in sheetPresets" :key="preset.key" :value="preset.key">
                    {{ preset.label }}
                  </option>
                </select>
                <div class="tm-hint" v-if="activeSheetPreset">
                  {{ activeSheetPreset.desc }}
                </div>
              </div>

              <div class="tm-field">
                <label class="tm-label"> Název listu / tabulky </label>
                <input
                  v-model="sheetTitle"
                  class="tm-input"
                  type="text"
                  placeholder="např. Cvičební plán PPL, Rozpočet domácnosti…"
                />
                <div class="tm-hint">
                  Tenhle název může parent použít jako název listu v tabulkovém editoru.
                </div>
              </div>

              <button
                type="button"
                class="tm-btn tm-btn--primary tm-btn--full"
                :disabled="!activeSheetPreset"
                @click="applySheetPreset"
              >
                ⚙️ Použít preset do tabulky
              </button>
            </div>

            <!-- Detailní meta (původní sheetConfig) -->
            <div class="tm-canvasInspector__section">
              <div class="tm-canvasInspector__sectionTitle">Sheet meta (interní)</div>

              <div class="tm-field">
                <label class="tm-label">Interní název šablony</label>
                <input
                  v-model="sheetConfig.name"
                  class="tm-input"
                  type="text"
                  placeholder="např. MealPlan7d, WorkoutPPL12w…"
                  @input="onSheetChanged"
                />
              </div>

              <div class="tm-field">
                <label class="tm-label">Popis logiky</label>
                <textarea
                  v-model="sheetConfig.description"
                  class="tm-textarea"
                  rows="4"
                  placeholder="Jak tabulka funguje – co znamenají sloupce, řádky, jak se počítají součty…"
                  @input="onSheetChanged"
                ></textarea>
              </div>
            </div>
          </div>
        </aside>
      </template>

      <!-- Fallback (nemělo by nastat) -->
      <template v-else>
        <div class="tm-muted">Neznámý mód canvasu: {{ canvasMode }}.</div>
      </template>
    </div>
  </section>
</template>

<script setup>
/**
 * CreatorDesignCanvas.vue – ULTRA FULL (JS, bez TS) v3.2 PROD
 *
 * Canva-style canvas pro:
 *  - DESIGN / DOC: slidy, obálky, karty (pages + elements)
 *  - PHOTO: 1 hlavní fotka + parametry (zoom, rotate, posun, crop, filtry…)
 *  - VIDEO: markers/kapitoly na timeline + zdroj videa
 *  - SHEET: typ tabulky (jídelníček, PPL, finance…), propojení na TABLE editor
 *
 * Napojení na reálné API:
 *  - PATCH přes digitalApi.updateStudioProduct(productId, { canvas }, {})
 *  - autosave (debounce 800 ms) + manuální saveNow() přes defineExpose
 */

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import digitalApi from '@/api/digitalApi.js'

// ---------------------------------------------------------------------------
// PROPS & EMITS
// ---------------------------------------------------------------------------

const props = defineProps({
  productId: {
    type: String,
    required: true,
  },

  modelValue: {
    type: Object,
    default: () => ({}),
  },

  editorMode: {
    type: String,
    default: 'DOC',
  },

  autoSaveToApi: {
    type: Boolean,
    default: true,
  },

  // label bindování (např. "ebook", "course"…) – jen zobrazování v badge
  bindingLabel: {
    type: String,
    default: '',
  },
})

const emit = defineEmits([
  'update:modelValue',
  'dirty', // bool – neuložené změny
  'sheet-preset', // parent si chytá preset pro TABLE editor
])

const router = useRouter()

// ---------------------------------------------------------------------------
// Helpery – timeout + error normalizace
// ---------------------------------------------------------------------------

const DEFAULT_TIMEOUT_MS = 20000

async function withTimeout(promise, ms = DEFAULT_TIMEOUT_MS) {
  let t = null
  const timeout = new Promise((_, rej) => {
    t = window.setTimeout(() => rej(new Error('timeout')), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (t != null) window.clearTimeout(t)
  }
}

function normalizeErrorCode(e) {
  if (!e) return 'unknown_error'
  const any = e

  if (any.name === 'HttpError') {
    if (any.code) return String(any.code)
    if (any.status) return `http_${any.status}`
  }

  const msg = any.message || any.error || any.code
  if (!msg) return 'unknown_error'
  return String(msg)
}

function friendlyError(e, fallback = 'unknown_error') {
  const code = normalizeErrorCode(e) || fallback
  const lower = code.toLowerCase()

  if (lower === 'timeout') return 'Request timeout (server nereaguje).'
  if (lower.startsWith('http_5')) return 'Serverová chyba (zkus to prosím později).'
  if (lower === 'http_401' || lower === 'http_403')
    return 'Nemáš oprávnění pro tuto operaci (zkontroluj přihlášení a typ účtu).'

  return code
}

function isOkResponse(res) {
  if (!res) return false
  if (typeof res.success === 'boolean') return !!res.success
  if (typeof res.ok === 'boolean') return !!res.ok
  return true
}

function unwrapData(res) {
  if (!res || typeof res !== 'object') return res
  if ('data' in res && res.data != null) return res.data
  return res
}

function prettyBytes(bytes) {
  if (!bytes || bytes <= 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let value = bytes
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[i]}`
}

// ---------------------------------------------------------------------------
// INTERNÍ STAV – normalizace canvas payloadu
// ---------------------------------------------------------------------------

function createId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function guessInitialMode(editorMode) {
  const m = String(editorMode || '').toUpperCase()
  if (m === 'VIDEO') return 'VIDEO'
  if (m === 'TABLE') return 'SHEET'
  if (m === 'SLIDES') return 'DOC'
  if (m === 'DOC') return 'DOC'
  return 'DESIGN'
}

const initialModel = props.modelValue || {}

const internal = reactive({
  mode: initialModel.mode || guessInitialMode(props.editorMode),

  design: {
    pages: Array.isArray(initialModel.design?.pages)
      ? initialModel.design.pages
      : [
          {
            id: createId(),
            name: 'Úvodní obálka',
            elements: [],
          },
        ],
  },

  photo: {
    src: initialModel.photo?.src || '',
    name: initialModel.photo?.name || '',
    zoom: initialModel.photo?.zoom ?? 1,
    rotate: initialModel.photo?.rotate ?? 0,
    brightness: initialModel.photo?.brightness ?? 1,
    contrast: initialModel.photo?.contrast ?? 1,
    blur: initialModel.photo?.blur ?? 0,
    vignette: initialModel.photo?.vignette ?? 0,
    objectFit: initialModel.photo?.objectFit || 'cover',
    offsetX: initialModel.photo?.offsetX ?? 0,
    offsetY: initialModel.photo?.offsetY ?? 0,
    cropWidth: initialModel.photo?.cropWidth ?? 0,
    cropHeight: initialModel.photo?.cropHeight ?? 0,
    saturation: initialModel.photo?.saturation ?? 1,
    temperature: initialModel.photo?.temperature ?? 0,
    hue: initialModel.photo?.hue ?? 0,
    retouchLevel: initialModel.photo?.retouchLevel ?? 0,
    retouchSmoothSkin: !!initialModel.photo?.retouchSmoothSkin,
    retouchRemoveBg: !!initialModel.photo?.retouchRemoveBg,
    retouchWhitenTeeth: !!initialModel.photo?.retouchWhitenTeeth,
  },

  video: {
    previewFrame: initialModel.video?.previewFrame ?? 0,
    markers: Array.isArray(initialModel.video?.markers) ? [...initialModel.video.markers] : [],
    src: initialModel.video?.src || '',
    name: initialModel.video?.name || '',
  },

  sheet: {
    type: initialModel.sheet?.type || 'custom',
    name: initialModel.sheet?.name || '',
    description: initialModel.sheet?.description || '',
    // nové pole pro preset a název listu
    presetKey: initialModel.sheet?.presetKey || '',
    title: initialModel.sheet?.title || '',
  },

  doc: initialModel.doc || {},
})

const photoAssets = ref([]) // [{ id, src, name, size, prettySize }]
const videoAssets = ref([]) // [{ id, src, name, size, prettySize, duration? }]

const isDirty = ref(false)
const objectUrls = new Set()

// AutoSave toggle (UI)
const autoSaveEnabled = ref(!!props.autoSaveToApi)

// ---------------------------------------------------------------------------
// MODE – DESIGN / PHOTO / VIDEO / SHEET / DOC
// ---------------------------------------------------------------------------

const modeOptions = [
  {
    value: 'DESIGN',
    label: 'Design',
    desc: 'Obálky, slidy, dashboard karty – vizuální layout.',
  },
  {
    value: 'PHOTO',
    label: 'Photo',
    desc: 'Jedna hlavní fotka + zoom, rotace, filtry.',
  },
  {
    value: 'VIDEO',
    label: 'Video',
    desc: 'Timeline, kapitoly, Q&A segmenty pro kurz.',
  },
  {
    value: 'SHEET',
    label: 'Sheet',
    desc: 'Logika tabulek – jídelníček, PPL, finance…',
  },
  {
    value: 'DOC',
    label: 'Doc',
    desc: 'Slidy / stránky dokumentu (kurz, prezentace).',
  },
]

const canvasMode = ref(internal.mode || 'DESIGN')

const canvasModeLabel = computed(() => {
  const found = modeOptions.find((m) => m.value === canvasMode.value)
  return found ? found.label : canvasMode.value
})

function setCanvasMode(mode) {
  canvasMode.value = mode
  internal.mode = mode
  markDirty()
  syncOut()
}

// ---------------------------------------------------------------------------
// DESIGN / DOC – stránky, vrstvy, prvky
// ---------------------------------------------------------------------------

const pages = ref(
  internal.design.pages && internal.design.pages.length
    ? internal.design.pages
    : [
        {
          id: createId(),
          name: canvasMode.value === 'DOC' ? 'Slid 1' : 'Stránka 1',
          elements: [],
        },
      ]
)

const designPages = pages

const activePageIndex = ref(0)

const activePage = computed(() => {
  if (!pages.value.length) return null
  const idx = Math.min(Math.max(0, activePageIndex.value), pages.value.length - 1)
  return pages.value[idx]
})

const currentDesignPage = activePage

const activeElementId = ref(null)

const activeElement = computed(() => {
  if (!activePage.value || !Array.isArray(activePage.value.elements)) return null
  return activePage.value.elements.find((el) => el.id === activeElementId.value) || null
})

function ensurePageElements(page) {
  if (!page.elements || !Array.isArray(page.elements)) {
    page.elements = []
  }
}

function setActivePage(idx) {
  if (idx < 0 || idx >= pages.value.length) return
  activePageIndex.value = idx
  const page = pages.value[idx]
  activeElementId.value =
    page && Array.isArray(page.elements) && page.elements.length ? page.elements[0].id : null
}

function addPage() {
  pages.value.push({
    id: createId(),
    name:
      canvasMode.value === 'DOC'
        ? `Slid ${pages.value.length + 1}`
        : `Stránka ${pages.value.length + 1}`,
    elements: [],
  })
  activePageIndex.value = pages.value.length - 1
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function addTextBlock() {
  if (!activePage.value) return
  ensurePageElements(activePage.value)
  const el = {
    id: createId(),
    type: 'text',
    name: 'Text',
    text: 'Nový text',
    x: 40,
    y: 40,
    width: 260,
    height: 80,
    color: '#f9fafb',
    fontSize: 22,
    fontWeight: 600,
    textAlign: 'left',
    lineHeight: 1.3,
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    uppercase: false,
    bold: false,
    italic: false,
    underline: false,
    opacity: 1,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    shadowBlur: 0,
    shadowColor: '#00000080',
    textShadowCss: '',
    rotate: 0,
  }
  updateTextShadowCss(el)
  activePage.value.elements.push(el)
  activeElementId.value = el.id
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function addShape() {
  if (!activePage.value) return
  ensurePageElements(activePage.value)
  const el = {
    id: createId(),
    type: 'shape',
    name: 'Box',
    x: 30,
    y: 120,
    width: 280,
    height: 120,
    color: '#1f2937',
    borderRadius: 16,
    opacity: 1,
    border: {
      width: 0,
      color: '#ffffff33',
    },
    gradient: {
      enabled: false,
      css: '',
    },
    rotate: 0,
  }
  activePage.value.elements.push(el)
  activeElementId.value = el.id
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function addImage() {
  if (!activePage.value) return
  ensurePageElements(activePage.value)
  const el = {
    id: createId(),
    type: 'image',
    name: 'Obrázek',
    x: 200,
    y: 80,
    width: 220,
    height: 140,
    src: '',
    color: '#000000',
    borderRadius: 12,
    opacity: 1,
    filterCss: '',
    rotate: 0,
  }
  activePage.value.elements.push(el)
  activeElementId.value = el.id
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function selectElement(id) {
  activeElementId.value = id
}

function onTextInput(evt, el) {
  el.text = evt.target.innerText
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function updateTextShadowCss(el) {
  if (!el) return
  const x = el.shadowOffsetX ?? 0
  const y = el.shadowOffsetY ?? 0
  const blur = el.shadowBlur ?? 0
  const color = el.shadowColor || '#00000080'
  el.textShadowCss = `${x}px ${y}px ${blur}px ${color}`
}

// styl pro element – pozice + velikost + rotace
function elStyle(el) {
  const rotate = el.rotate || 0
  return {
    left: (el.x || 0) + 'px',
    top: (el.y || 0) + 'px',
    width: (el.width || 0) + 'px',
    height: (el.height || 0) + 'px',
    transform: rotate ? `rotate(${rotate}deg)` : 'none',
  }
}

function emitChange() {
  if (activeElement.value && activeElement.value.type === 'text') {
    updateTextShadowCss(activeElement.value)
  }
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

// ---------------------------------------------------------------------------
// DRAG / RESIZE / ROTATE (DESIGN / DOC)
// ---------------------------------------------------------------------------

const GRID_SIZE = 8
const snapToGrid = ref(true)

function toggleSnapToGrid() {
  snapToGrid.value = !snapToGrid.value
}

function snapValue(v) {
  if (!snapToGrid.value) return Math.round(v)
  return Math.round(v / GRID_SIZE) * GRID_SIZE
}

const isDraggingElement = ref(false)

const dragState = reactive({
  elementId: null,
  startClientX: 0,
  startClientY: 0,
  origX: 0,
  origY: 0,
})

let dragMoveHandler = null
let dragUpHandler = null
let keydownHandler = null

function onElementMouseDown(el, evt) {
  if (!el || !activePage.value) return

  const target = evt.target
  if (target && target.classList?.contains('tm-canvasEl__text')) {
    activeElementId.value = el.id
    return
  }

  evt.preventDefault()
  evt.stopPropagation()

  activeElementId.value = el.id

  dragState.elementId = el.id
  dragState.startClientX = evt.clientX
  dragState.startClientY = evt.clientY
  dragState.origX = el.x || 0
  dragState.origY = el.y || 0
  isDraggingElement.value = true

  const onMove = (moveEvt) => {
    if (!isDraggingElement.value || !dragState.elementId) return
    const dx = moveEvt.clientX - dragState.startClientX
    const dy = moveEvt.clientY - dragState.startClientY

    const page = activePage.value
    if (!page || !Array.isArray(page.elements)) return
    const moving = page.elements.find((item) => item.id === dragState.elementId)
    if (!moving) return

    moving.x = snapValue(dragState.origX + dx)
    moving.y = snapValue(dragState.origY + dy)

    internal.design.pages = pages.value
  }

  const onUp = () => {
    if (!isDraggingElement.value) return
    isDraggingElement.value = false
    dragState.elementId = null
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)

    internal.design.pages = pages.value
    markDirty()
    syncOut()
  }

  dragMoveHandler = onMove
  dragUpHandler = onUp

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

// Resize – jednoduché 4 rohy
const isResizingElement = ref(false)
const resizeState = reactive({
  elementId: null,
  corner: 'se',
  startClientX: 0,
  startClientY: 0,
  origX: 0,
  origY: 0,
  origWidth: 0,
  origHeight: 0,
})

function onResizeHandleMouseDown(el, corner, evt) {
  if (!el || !activePage.value) return

  evt.preventDefault()
  evt.stopPropagation()

  activeElementId.value = el.id

  resizeState.elementId = el.id
  resizeState.corner = corner
  resizeState.startClientX = evt.clientX
  resizeState.startClientY = evt.clientY
  resizeState.origX = el.x || 0
  resizeState.origY = el.y || 0
  resizeState.origWidth = el.width || 0
  resizeState.origHeight = el.height || 0
  isResizingElement.value = true

  const onMove = (moveEvt) => {
    if (!isResizingElement.value || !resizeState.elementId) return
    const dx = moveEvt.clientX - resizeState.startClientX
    const dy = moveEvt.clientY - resizeState.startClientY

    const page = activePage.value
    if (!page || !Array.isArray(page.elements)) return
    const resizing = page.elements.find((item) => item.id === resizeState.elementId)
    if (!resizing) return

    let newX = resizeState.origX
    let newY = resizeState.origY
    let newW = resizeState.origWidth
    let newH = resizeState.origHeight

    if (resizeState.corner.includes('e')) {
      newW = resizeState.origWidth + dx
    }
    if (resizeState.corner.includes('s')) {
      newH = resizeState.origHeight + dy
    }
    if (resizeState.corner.includes('w')) {
      newW = resizeState.origWidth - dx
      newX = resizeState.origX + dx
    }
    if (resizeState.corner.includes('n')) {
      newH = resizeState.origHeight - dy
      newY = resizeState.origY + dy
    }

    newW = Math.max(10, newW)
    newH = Math.max(10, newH)

    resizing.x = snapValue(newX)
    resizing.y = snapValue(newY)
    resizing.width = snapValue(newW)
    resizing.height = snapValue(newH)

    internal.design.pages = pages.value
  }

  const onUp = () => {
    if (!isResizingElement.value) return
    isResizingElement.value = false
    resizeState.elementId = null
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)

    internal.design.pages = pages.value
    markDirty()
    syncOut()
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

// Rotace kolečkem nad objektem
const isRotatingElement = ref(false)
const rotateState = reactive({
  elementId: null,
  centerX: 0,
  centerY: 0,
  startAngle: 0,
  origRotate: 0,
})

function onRotateHandleMouseDown(el, evt) {
  if (!el || !activePage.value) return

  evt.preventDefault()
  evt.stopPropagation()

  const target = evt.currentTarget?.parentElement
  if (!target) return
  const rect = target.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2

  const dx = evt.clientX - centerX
  const dy = evt.clientY - centerY
  const angle = Math.atan2(dy, dx) * (180 / Math.PI)

  rotateState.elementId = el.id
  rotateState.centerX = centerX
  rotateState.centerY = centerY
  rotateState.startAngle = angle
  rotateState.origRotate = el.rotate || 0
  isRotatingElement.value = true

  const onMove = (moveEvt) => {
    if (!isRotatingElement.value || !rotateState.elementId) return
    const page = activePage.value
    if (!page || !Array.isArray(page.elements)) return
    const rotating = page.elements.find((item) => item.id === rotateState.elementId)
    if (!rotating) return

    const dx2 = moveEvt.clientX - rotateState.centerX
    const dy2 = moveEvt.clientY - rotateState.centerY
    const angle2 = Math.atan2(dy2, dx2) * (180 / Math.PI)
    const delta = angle2 - rotateState.startAngle

    rotating.rotate = Math.round(rotateState.origRotate + delta)
    internal.design.pages = pages.value
  }

  const onUp = () => {
    if (!isRotatingElement.value) return
    isRotatingElement.value = false
    rotateState.elementId = null
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)

    internal.design.pages = pages.value
    markDirty()
    syncOut()
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}

function deleteActiveElement() {
  if (!activePage.value || !activeElement.value) return
  const idx = activePage.value.elements.findIndex((el) => el.id === activeElementId.value)
  if (idx === -1) return
  activePage.value.elements.splice(idx, 1)
  activeElementId.value = null
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function deleteActive() {
  deleteActiveElement()
}

function nudgeActiveElement(dx, dy) {
  if (!activeElement.value) return
  const el = activeElement.value
  el.x = snapValue((el.x || 0) + dx)
  el.y = snapValue((el.y || 0) + dy)
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function alignActive(direction) {
  if (!activeElement.value || !currentDesignPage.value) return
  const el = activeElement.value
  const pageWidth = currentDesignPage.value.width || 1200
  const width = el.width || 0

  if (direction === 'left') {
    el.x = 0
  } else if (direction === 'center') {
    el.x = Math.round((pageWidth - width) / 2)
  } else if (direction === 'right') {
    el.x = pageWidth - width
  }

  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function bringToFront() {
  if (!activePage.value || !activeElement.value) return
  const arr = activePage.value.elements
  const idx = arr.findIndex((el) => el.id === activeElementId.value)
  if (idx === -1) return
  const [item] = arr.splice(idx, 1)
  arr.push(item)
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function sendToBack() {
  if (!activePage.value || !activeElement.value) return
  const arr = activePage.value.elements
  const idx = arr.findIndex((el) => el.id === activeElementId.value)
  if (idx === -1) return
  const [item] = arr.splice(idx, 1)
  arr.unshift(item)
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function duplicateActive() {
  if (!activePage.value || !activeElement.value) return
  ensurePageElements(activePage.value)
  const clone = JSON.parse(JSON.stringify(activeElement.value))
  clone.id = createId()
  clone.x = (clone.x || 0) + 16
  clone.y = (clone.y || 0) + 16
  activePage.value.elements.push(clone)
  activeElementId.value = clone.id
  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

// klávesové zkratky – DEL a šipky
onMounted(() => {
  keydownHandler = (evt) => {
    const target = evt.target
    const tag = target?.tagName
    const isFormField = tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable
    if (isFormField) return
    if (!activeElement.value) return

    if (evt.key === 'Delete' || (evt.key === 'Backspace' && evt.metaKey)) {
      evt.preventDefault()
      deleteActiveElement()
      return
    }

    const step = evt.shiftKey ? 10 : 1
    if (evt.key === 'ArrowUp') {
      evt.preventDefault()
      nudgeActiveElement(0, -step)
    } else if (evt.key === 'ArrowDown') {
      evt.preventDefault()
      nudgeActiveElement(0, step)
    } else if (evt.key === 'ArrowLeft') {
      evt.preventDefault()
      nudgeActiveElement(-step, 0)
    } else if (evt.key === 'ArrowRight') {
      evt.preventDefault()
      nudgeActiveElement(step, 0)
    }
  }

  window.addEventListener('keydown', keydownHandler)
})

// ---------------------------------------------------------------------------
// TEXT – B/I/U, font, emoji
// ---------------------------------------------------------------------------

function toggleTextStyle(kind) {
  if (!activeElement.value || activeElement.value.type !== 'text') return
  if (kind === 'bold') {
    activeElement.value.bold = !activeElement.value.bold
  } else if (kind === 'italic') {
    activeElement.value.italic = !activeElement.value.italic
  } else if (kind === 'underline') {
    activeElement.value.underline = !activeElement.value.underline
  }
  emitChange()
}

const emojiQuickList = ['✨', '🔥', '⭐️', '✅', '🚀', '📚', '🎧', '📈']

function insertEmoji(emoji) {
  if (!activeElement.value || activeElement.value.type !== 'text') return
  activeElement.value.text = (activeElement.value.text || '') + emoji
  emitChange()
}

function openEmojiPicker() {
  // zatím jen placeholder – můžeš později napojit reálný emoji picker
  console.info('[CreatorDesignCanvas] openEmojiPicker – TODO napojit picker')
}

// Presety pro aktuální element (text/shape/image)
const activeElementPresets = computed(() => {
  if (!activeElement.value) return []
  const type = activeElement.value.type
  if (type === 'text') {
    return [
      { value: 'heading', label: 'Nadpis' },
      { value: 'subtitle', label: 'Podnadpis' },
      { value: 'badge', label: 'Badge' },
      { value: 'cta', label: 'CTA tlačítko text' },
    ]
  }
  if (type === 'shape') {
    return [
      { value: 'chip', label: 'Štítek' },
      { value: 'card', label: 'Karta' },
      { value: 'pill', label: 'Pill' },
    ]
  }
  if (type === 'image') {
    return [
      { value: 'rounded', label: 'Zaoblený náhled' },
      { value: 'circle', label: 'Kruh' },
      { value: 'shadowed', label: 'Náhled se stínem' },
    ]
  }
  return []
})

function applyElementPreset(preset) {
  if (!activeElement.value) return
  const el = activeElement.value

  if (el.type === 'text') {
    if (preset === 'heading') {
      el.fontSize = 32
      el.bold = true
      el.lineHeight = 1.1
    } else if (preset === 'subtitle') {
      el.fontSize = 20
      el.bold = false
      el.lineHeight = 1.3
    } else if (preset === 'badge') {
      el.fontSize = 14
      el.bold = true
      el.uppercase = true
    } else if (preset === 'cta') {
      el.fontSize = 18
      el.bold = true
    }
  } else if (el.type === 'shape') {
    if (preset === 'chip') {
      el.borderRadius = 999
      el.opacity = 0.9
    } else if (preset === 'card') {
      el.borderRadius = 16
      el.opacity = 0.95
    } else if (preset === 'pill') {
      el.borderRadius = 999
      el.opacity = 0.85
    }
  } else if (el.type === 'image') {
    if (preset === 'rounded') {
      el.borderRadius = 16
    } else if (preset === 'circle') {
      el.borderRadius = 999
    } else if (preset === 'shadowed') {
      el.filterCss = 'drop-shadow(0 10px 25px rgba(0,0,0,0.35))'
    }
  }

  emitChange()
}

// ---------------------------------------------------------------------------
// DESIGN PRESETS – Story presety (sidebar)
// ---------------------------------------------------------------------------

const designPresets = [
  {
    value: 'story-hero',
    label: 'Hero story',
  },
  {
    value: 'story-quote',
    label: 'Quote slide',
  },
  {
    value: 'story-list',
    label: 'Checklist',
  },
]

function applyDesignPreset(preset) {
  if (!activePage.value) return
  ensurePageElements(activePage.value)
  const page = activePage.value

  if (preset === 'story-hero') {
    page.elements = []
    page.elements.push(
      {
        id: createId(),
        type: 'shape',
        name: 'Hero bg',
        x: 32,
        y: 32,
        width: 1036,
        height: 520,
        color: '#020617',
        borderRadius: 32,
        opacity: 1,
        gradient: {
          enabled: true,
          css: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(168,85,247,0.4))',
        },
        border: { width: 1, color: '#ffffff1a' },
        rotate: 0,
      },
      {
        id: createId(),
        type: 'text',
        name: 'Hero title',
        text: 'Tvůj digitální kurz ve stylu Netflixu',
        x: 96,
        y: 96,
        width: 600,
        height: 120,
        color: '#f9fafb',
        fontSize: 40,
        fontWeight: 700,
        bold: true,
        italic: false,
        underline: false,
        fontFamily: "'Inter', system-ui, sans-serif",
        textAlign: 'left',
        lineHeight: 1.15,
        uppercase: false,
        opacity: 1,
        shadowOffsetX: 0,
        shadowOffsetY: 2,
        shadowBlur: 16,
        shadowColor: '#00000080',
        textShadowCss: '',
        rotate: 0,
      }
    )
    updateTextShadowCss(page.elements[1])
  } else if (preset === 'story-quote') {
    page.elements.push({
      id: createId(),
      type: 'text',
      name: 'Quote',
      text: '„Nejlepší kurz je ten, který studenti opravdu dokončí.“',
      x: 80,
      y: 120,
      width: 700,
      height: 160,
      color: '#e5e7eb',
      fontSize: 28,
      fontWeight: 500,
      bold: false,
      italic: true,
      underline: false,
      fontFamily: "'Playfair Display', serif",
      textAlign: 'left',
      lineHeight: 1.4,
      uppercase: false,
      opacity: 1,
      shadowOffsetX: 0,
      shadowOffsetY: 1,
      shadowBlur: 10,
      shadowColor: '#00000060',
      textShadowCss: '',
      rotate: 0,
    })
    updateTextShadowCss(page.elements[page.elements.length - 1])
  } else if (preset === 'story-list') {
    page.elements.push({
      id: createId(),
      type: 'text',
      name: 'Checklist',
      text: '✅ Modul 1: Základy\n✅ Modul 2: Praxe\n✅ Modul 3: Automatizace',
      x: 80,
      y: 140,
      width: 420,
      height: 200,
      color: '#bbf7d0',
      fontSize: 20,
      fontWeight: 500,
      bold: false,
      italic: false,
      underline: false,
      fontFamily: "'Inter', system-ui, sans-serif",
      textAlign: 'left',
      lineHeight: 1.5,
      uppercase: false,
      opacity: 1,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      shadowBlur: 0,
      shadowColor: '#00000000',
      textShadowCss: '',
      rotate: 0,
    })
  }

  internal.design.pages = pages.value
  markDirty()
  syncOut()
}

function openStickerPanel() {
  console.info('[CreatorDesignCanvas] openStickerPanel – TODO napojit sticker knihovnu')
}

// ---------------------------------------------------------------------------
// PHOTO – zoom, posun, crop, filtry, retuš
// ---------------------------------------------------------------------------

const photoConfig = reactive({
  src: internal.photo.src,
  name: internal.photo.name,
  zoom: internal.photo.zoom,
  rotate: internal.photo.rotate,
  brightness: internal.photo.brightness,
  contrast: internal.photo.contrast,
  blur: internal.photo.blur,
  vignette: internal.photo.vignette,
  objectFit: internal.photo.objectFit,
  offsetX: internal.photo.offsetX,
  offsetY: internal.photo.offsetY,
  cropWidth: internal.photo.cropWidth,
  cropHeight: internal.photo.cropHeight,
  saturation: internal.photo.saturation,
  temperature: internal.photo.temperature,
  hue: internal.photo.hue,
  retouchLevel: internal.photo.retouchLevel,
  retouchSmoothSkin: internal.photo.retouchSmoothSkin,
  retouchRemoveBg: internal.photo.retouchRemoveBg,
  retouchWhitenTeeth: internal.photo.retouchWhitenTeeth,
})

const photoPreviewStyle = computed(() => {
  const p = photoConfig
  const zoom = p.zoom || 1
  const rotate = p.rotate || 0
  const brightness = p.brightness || 1
  const contrast = p.contrast || 1
  const blur = p.blur || 0
  const saturation = p.saturation || 1
  const hue = p.hue || 0

  // "teplota" – jen jemné přibarvení přes sepia() + hue-rotate
  const temp = p.temperature || 0
  const temperatureFilter =
    temp === 0 ? '' : ` sepia(${Math.abs(temp) / 100}) hue-rotate(${temp > 0 ? 15 : -15}deg)`

  return {
    '--tm-photo-zoom': zoom,
    '--tm-photo-rotate': `${rotate}deg`,
    '--tm-photo-object-fit': p.objectFit || 'cover',
    '--tm-photo-offset-x': `${p.offsetX || 0}px`,
    '--tm-photo-offset-y': `${p.offsetY || 0}px`,
    '--tm-photo-crop-width': p.cropWidth ? `${p.cropWidth}px` : 'auto',
    '--tm-photo-crop-height': p.cropHeight ? `${p.cropHeight}px` : 'auto',
    filter:
      `brightness(${brightness}) contrast(${contrast}) saturate(${saturation}) blur(${blur}px) hue-rotate(${hue}deg)` +
      temperatureFilter,
  }
})

function onPhotoChanged() {
  internal.photo = { ...photoConfig }
  markDirty()
  syncOut()
}

function onPhotoFileSelected(evt) {
  const file = evt.target.files?.[0]
  if (!file) return

  const url = URL.createObjectURL(file)
  objectUrls.add(url)

  const asset = {
    id: createId(),
    src: url,
    name: file.name,
    size: file.size,
    prettySize: prettyBytes(file.size),
  }
  photoAssets.value.unshift(asset)

  photoConfig.src = url
  if (!photoConfig.name) {
    photoConfig.name = file.name
  }
  onPhotoChanged()
}

function usePhotoAsset(asset) {
  if (!asset) return
  photoConfig.src = asset.src
  if (!photoConfig.name && asset.name) {
    photoConfig.name = asset.name
  }
  onPhotoChanged()
}

const photoPresets = [
  { value: 'clean', label: 'Clean' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'bw', label: 'B&W' },
  { value: 'warm', label: 'Teplé' },
  { value: 'cool', label: 'Studené' },
]

function applyPhotoPreset(preset) {
  if (preset === 'clean') {
    photoConfig.brightness = 1
    photoConfig.contrast = 1
    photoConfig.saturation = 1
    photoConfig.blur = 0
    photoConfig.vignette = 0
    photoConfig.hue = 0
    photoConfig.temperature = 0
  } else if (preset === 'cinematic') {
    photoConfig.brightness = 0.95
    photoConfig.contrast = 1.2
    photoConfig.saturation = 1.1
    photoConfig.blur = 0
    photoConfig.vignette = 0.35
    photoConfig.hue = 0
  } else if (preset === 'bw') {
    photoConfig.brightness = 1
    photoConfig.contrast = 1.1
    photoConfig.saturation = 0
    photoConfig.blur = 0
    photoConfig.vignette = 0.25
  } else if (preset === 'warm') {
    photoConfig.temperature = 40
    photoConfig.saturation = 1.15
  } else if (preset === 'cool') {
    photoConfig.temperature = -35
    photoConfig.saturation = 1.05
  }
  onPhotoChanged()
}

// ---------------------------------------------------------------------------
// VIDEO – timeline, markers, assets, klik na timeline
// ---------------------------------------------------------------------------

const videoConfig = reactive({
  previewFrame: internal.video.previewFrame ?? 0,
  markers: internal.video.markers ? [...internal.video.markers] : [],
  src: internal.video.src || '',
  name: internal.video.name || '',
})

const selectedMarkerId = ref(null)

const selectedMarker = computed(
  () => videoConfig.markers.find((m) => m.id === selectedMarkerId.value) || null
)

const timelineLengthSeconds = computed(() => {
  const maxMarker = videoConfig.markers.reduce((max, m) => Math.max(max, m.at || 0), 0)
  return maxMarker || 300
})

const timelineTicks = computed(() => {
  const total = timelineLengthSeconds.value
  const step = total <= 300 ? 30 : 60
  const ticks = []
  for (let t = 0; t <= total; t += step) {
    ticks.push(t)
  }
  return ticks
})

function markerPosition(seconds) {
  const total = timelineLengthSeconds.value || 1
  return Math.min(100, Math.max(0, (seconds / total) * 100))
}

function addMarker() {
  const at = Math.round(videoConfig.previewFrame || 0)
  const m = {
    id: createId(),
    at,
    label: '',
    notes: '',
    lessonIndex: 0,
  }
  videoConfig.markers.push(m)
  if (!selectedMarkerId.value) selectedMarkerId.value = m.id
  onVideoChanged()
}

function selectMarker(id) {
  selectedMarkerId.value = id
}

function moveMarker(idx, dir) {
  const next = idx + dir
  if (next < 0 || next >= videoConfig.markers.length) return
  const arr = videoConfig.markers
  const [item] = arr.splice(idx, 1)
  arr.splice(next, 0, item)
  onVideoChanged()
}

function removeMarker(idx) {
  const removed = videoConfig.markers.splice(idx, 1)[0]
  if (removed && removed.id === selectedMarkerId.value) {
    selectedMarkerId.value = videoConfig.markers.length > 0 ? videoConfig.markers[0].id : null
  }
  onVideoChanged()
}

function onVideoChanged() {
  internal.video = {
    previewFrame: videoConfig.previewFrame,
    markers: videoConfig.markers.map((m) => ({ ...m })),
    src: videoConfig.src,
    name: videoConfig.name,
  }
  markDirty()
  syncOut()
}

function onVideoFileSelected(evt) {
  const file = evt.target.files?.[0]
  if (!file) return

  const url = URL.createObjectURL(file)
  objectUrls.add(url)

  const asset = {
    id: createId(),
    src: url,
    name: file.name,
    size: file.size,
    prettySize: prettyBytes(file.size),
  }
  videoAssets.value.unshift(asset)

  videoConfig.src = url
  if (!videoConfig.name) {
    videoConfig.name = file.name
  }
  onVideoChanged()
}

function useVideoAsset(asset) {
  if (!asset) return
  videoConfig.src = asset.src
  if (!videoConfig.name && asset.name) {
    videoConfig.name = asset.name
  }
  onVideoChanged()
}

function formatSeconds(s) {
  s = Math.max(0, Math.round(s || 0))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

// klik na timeline bar = seek (přepočet na vteřiny)
function onTimelineClick(evt) {
  const bar = evt.currentTarget
  if (!bar) return
  const rect = bar.getBoundingClientRect()
  const x = evt.clientX - rect.left
  const ratio = Math.min(1, Math.max(0, x / rect.width))
  const total = timelineLengthSeconds.value || 1
  const seconds = Math.round(total * ratio)
  videoConfig.previewFrame = seconds
  onVideoChanged()
}

// ---------------------------------------------------------------------------
// SHEET – typ tabulky + meta, PRESETY + sheet-preset event
// ---------------------------------------------------------------------------

const sheetConfig = reactive({
  type: internal.sheet.type,
  name: internal.sheet.name,
  description: internal.sheet.description,
  presetKey: internal.sheet.presetKey || '',
  title: internal.sheet.title || '',
})

const sheetTypes = [
  {
    value: 'custom',
    label: 'Vlastní tabulka',
    desc: 'Libovolná struktura – nastavíš si sám.',
  },
  {
    value: 'meal-plan-7',
    label: 'Jídelníček 7 dní',
    desc: 'Snídaně / oběd / svačina / večeře.',
  },
  {
    value: 'ppl-split',
    label: 'Cvičební plán PPL',
    desc: 'Push / Pull / Legs – split.',
  },
  {
    value: 'finance-annual',
    label: 'Finanční plán 12 měsíců',
    desc: 'Příjmy / výdaje / cashflow.',
  },
]

const sheetTypeLabel = computed(() => {
  const found = sheetTypes.find((t) => t.value === sheetConfig.type)
  return found ? found.label : 'Vlastní tabulka'
})

// Presety pro konkrétní tabulku (PPL, jídelníček, finance)
const sheetPresets = [
  {
    key: 'workout_ppl',
    label: 'Cvičební plán PPL',
    desc: 'Tréninkový plán Push / Pull / Legs na více týdnů.',
    description:
      'Preset pro fitness trénink typu PPL. Sloupce řeší den, část těla, cvik, série, opakování a poznámky.',
    columns: [
      { key: 'day', label: 'Den', meta: 'např. Po / Út / St…' },
      { key: 'block', label: 'Blok', meta: 'Push / Pull / Legs' },
      { key: 'exercise', label: 'Cvik' },
      { key: 'sets', label: 'Série' },
      { key: 'reps', label: 'Opak.' },
      { key: 'notes', label: 'Poznámky' },
    ],
    sampleRows: [
      {
        day: 'Po',
        block: 'PUSH',
        exercise: 'Bench press',
        sets: '4',
        reps: '6–8',
        notes: 'Střední váha, poslední série do blízka selhání.',
      },
      {
        day: 'St',
        block: 'PULL',
        exercise: 'Přítahy v předklonu',
        sets: '4',
        reps: '8–10',
        notes: 'Kontrolovaný pohyb, důraz na lopatky.',
      },
    ],
  },
  {
    key: 'meal_plan',
    label: 'Jídelníček – 7 dní',
    desc: 'Tabulka pro plánování jídel na týden.',
    description: 'Preset pro plán jídel – řeší den, jídlo, kalorie, makra a poznámky.',
    columns: [
      { key: 'day', label: 'Den' },
      { key: 'meal', label: 'Jídlo' },
      { key: 'kcal', label: 'kcal' },
      { key: 'protein', label: 'Bílkoviny (g)' },
      { key: 'carbs', label: 'Sacharidy (g)' },
      { key: 'fat', label: 'Tuky (g)' },
    ],
    sampleRows: [
      {
        day: 'Po',
        meal: 'Snídaně – ovesná kaše',
        kcal: '450',
        protein: '25',
        carbs: '55',
        fat: '12',
      },
      {
        day: 'Po',
        meal: 'Oběd – kuře s rýží',
        kcal: '650',
        protein: '45',
        carbs: '70',
        fat: '15',
      },
    ],
  },
  {
    key: 'budget_basic',
    label: 'Finanční plán – domácnost',
    desc: 'Měsíční budget pro domácnost.',
    description: 'Preset pro domácí finance – kategorizované příjmy a výdaje s přehledem zůstatku.',
    columns: [
      { key: 'category', label: 'Kategorie' },
      { key: 'item', label: 'Položka' },
      { key: 'type', label: 'Typ', meta: 'Příjem / Výdaj' },
      { key: 'amount', label: 'Částka' },
      { key: 'month', label: 'Měsíc' },
    ],
    sampleRows: [
      {
        category: 'Bydlení',
        item: 'Nájem',
        type: 'Výdaj',
        amount: '14 000 Kč',
        month: 'Leden',
      },
      {
        category: 'Příjem',
        item: 'Výplata',
        type: 'Příjem',
        amount: '32 000 Kč',
        month: 'Leden',
      },
    ],
  },
]

const sheetPresetKey = ref(sheetConfig.presetKey || '')
const sheetTitle = ref(sheetConfig.title || '')

const activeSheetPreset = computed(
  () => sheetPresets.find((p) => p.key === sheetPresetKey.value) || null
)

function applySheetType(type) {
  sheetConfig.type = type
  onSheetChanged()
  // typ tabulky jen přepíná "kategorii", preset se řeší extra
}

function applySheetPreset() {
  if (!activeSheetPreset.value) return

  // uložíme preset i do interního stavu, ať se to vrací z API
  sheetConfig.presetKey = activeSheetPreset.value.key
  sheetConfig.title = sheetTitle.value || activeSheetPreset.value.label || ''

  onSheetChanged()

  emit('sheet-preset', {
    key: activeSheetPreset.value.key,
    title: sheetTitle.value || activeSheetPreset.value.label,
    columns: activeSheetPreset.value.columns,
    sampleRows: activeSheetPreset.value.sampleRows,
  })
}

function onSheetChanged() {
  internal.sheet = {
    ...sheetConfig,
    presetKey: sheetPresetKey.value || sheetConfig.presetKey || '',
    title: sheetTitle.value || sheetConfig.title || '',
  }
  markDirty()
  syncOut()
}

// ---------------------------------------------------------------------------
// SYNC VEN – v-model + autosave (PATCH na API)
// ---------------------------------------------------------------------------

function currentPayload() {
  return {
    mode: canvasMode.value,
    design: {
      pages: pages.value,
    },
    photo: { ...photoConfig },
    video: {
      previewFrame: videoConfig.previewFrame,
      markers: videoConfig.markers.map((m) => ({ ...m })),
      src: videoConfig.src,
      name: videoConfig.name,
    },
    sheet: {
      ...sheetConfig,
      presetKey: sheetPresetKey.value || sheetConfig.presetKey || '',
      title: sheetTitle.value || sheetConfig.title || '',
    },
    doc: internal.doc || {},
  }
}

const history = ref([]) // pole snapshotů payloadu
const historyIndex = ref(-1)
let isRestoringHistory = false

function recordHistory() {
  if (isRestoringHistory) return
  const snapshot = currentPayload()
  const json = JSON.parse(JSON.stringify(snapshot))
  if (historyIndex.value < history.value.length - 1) {
    history.value.splice(historyIndex.value + 1)
  }
  history.value.push(json)
  historyIndex.value = history.value.length - 1
}

const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(
  () => historyIndex.value >= 0 && historyIndex.value < history.value.length - 1
)

function undo() {
  if (!canUndo.value) return
  isRestoringHistory = true
  historyIndex.value -= 1
  hydrateFromModel(history.value[historyIndex.value])
  isRestoringHistory = false
  emit('update:modelValue', currentPayload())
  markDirty()
}

function redo() {
  if (!canRedo.value) return
  isRestoringHistory = true
  historyIndex.value += 1
  hydrateFromModel(history.value[historyIndex.value])
  isRestoringHistory = false
  emit('update:modelValue', currentPayload())
  markDirty()
}

function markDirty() {
  if (!isDirty.value) {
    isDirty.value = true
    emit('dirty', true)
  }
}

let saveTimeout = null

function syncOut() {
  const payload = currentPayload()
  emit('update:modelValue', payload)

  recordHistory()

  if (!props.autoSaveToApi || !autoSaveEnabled.value || !props.productId) {
    return
  }

  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }

  saveTimeout = window.setTimeout(() => {
    saveTimeout = null
    void saveCanvasToApi(payload)
  }, 800)
}

async function saveCanvasToApi(payload) {
  try {
    const res = await withTimeout(
      digitalApi.updateStudioProduct(props.productId, { canvas: payload }, {})
    )
    if (!isOkResponse(res)) {
      throw new Error(res?.message || res?.code || 'canvas_save_failed')
    }
    const d = unwrapData(res)
    if (d && typeof d === 'object' && d.canvas) {
      hydrateFromModel(d.canvas)
    }
    isDirty.value = false
    emit('dirty', false)
  } catch (e) {
    const msg = friendlyError(e)
    console.error('[CreatorDesignCanvas] saveCanvasToApi error:', msg, e)
  }
}

function hydrateFromModel(canvas) {
  if (!canvas || typeof canvas !== 'object') return

  internal.mode = canvas.mode || internal.mode
  canvasMode.value = internal.mode

  internal.design.pages = Array.isArray(canvas.design?.pages)
    ? canvas.design.pages
    : internal.design.pages
  pages.value = internal.design.pages

  Object.assign(photoConfig, canvas.photo || {})
  internal.photo = { ...photoConfig }

  videoConfig.previewFrame = canvas.video?.previewFrame ?? videoConfig.previewFrame
  videoConfig.markers = canvas.video?.markers ? [...canvas.video.markers] : []
  videoConfig.src = canvas.video?.src || ''
  videoConfig.name = canvas.video?.name || ''
  internal.video = {
    previewFrame: videoConfig.previewFrame,
    markers: videoConfig.markers.map((m) => ({ ...m })),
    src: videoConfig.src,
    name: videoConfig.name,
  }

  // SHEET – načtení včetně presetKey + title
  Object.assign(sheetConfig, canvas.sheet || {})
  sheetPresetKey.value = canvas.sheet?.presetKey || sheetConfig.presetKey || ''
  sheetTitle.value = canvas.sheet?.title || sheetConfig.title || ''
  internal.sheet = {
    ...sheetConfig,
    presetKey: sheetPresetKey.value || sheetConfig.presetKey || '',
    title: sheetTitle.value || sheetConfig.title || '',
  }

  internal.doc = canvas.doc || internal.doc

  isDirty.value = false
  emit('dirty', false)
}

watch(
  () => props.modelValue,
  (val) => {
    if (!val) return
    hydrateFromModel(val)
  },
  { deep: true }
)

// ---------------------------------------------------------------------------
// AutoSave toggle + manuální Save
// ---------------------------------------------------------------------------

function onAutoSaveToggle() {
  if (autoSaveEnabled.value && isDirty.value && props.productId) {
    const payload = currentPayload()
    if (saveTimeout) {
      clearTimeout(saveTimeout)
      saveTimeout = null
    }
    void saveCanvasToApi(payload)
  }
}

async function onSaveNow() {
  const payload = currentPayload()
  await saveCanvasToApi(payload)
}

// zoom label – zatím fixní 100 %, můžeš později navázat na vlastní zoom
const canvasZoom = ref(1)
const zoomLabel = computed(() => `${Math.round(canvasZoom.value * 100)}%`)

// ---------------------------------------------------------------------------
// NAVIGACE ZPĚT (top bar)
// ---------------------------------------------------------------------------

function handleBackClick() {
  try {
    router.back()
  } catch {
    // fallback – nic
  }
}

// ---------------------------------------------------------------------------
// ON MOUNT – init history
// ---------------------------------------------------------------------------

recordHistory()

// ---------------------------------------------------------------------------
// UNMOUNT – cleanup
// ---------------------------------------------------------------------------

onBeforeUnmount(() => {
  for (const url of objectUrls) {
    try {
      URL.revokeObjectURL(url)
    } catch {
      // ignore
    }
  }
  objectUrls.clear()

  if (dragMoveHandler) {
    window.removeEventListener('mousemove', dragMoveHandler)
    dragMoveHandler = null
  }
  if (dragUpHandler) {
    window.removeEventListener('mouseup', dragUpHandler)
    dragUpHandler = null
  }
  if (keydownHandler) {
    window.removeEventListener('keydown', keydownHandler)
    keydownHandler = null
  }

  if (saveTimeout) {
    clearTimeout(saveTimeout)
    saveTimeout = null
  }
})

// ---------------------------------------------------------------------------
// EXPOSE – parent může ručně uložit
// ---------------------------------------------------------------------------

defineExpose({
  saveNow() {
    return saveCanvasToApi(currentPayload())
  },
})
</script>

<style scoped>
/* =========================================================
       Trezzo Creator Design Canvas – LUX PRO v5.2
       - produkční vzhled pro CreatorDesignCanvas.vue
       - žádná změna HTML / scriptu
    ========================================================= */

/* ---------------------------------------------------------
       Základní stránka + pozadí
    --------------------------------------------------------- */

.tm-page {
  position: relative;
  min-height: 100vh;
  padding: 28px 40px 40px;
  color: #e5e7eb;
  font-size: 15px;
  line-height: 1.6;
  background: linear-gradient(
    180deg,
    #020617 0%,
    #020617 12%,
    #0b1120 26%,
    #111827 48%,
    #020617 100%
  );
  background-attachment: fixed;
}

/* pozadí – jemná textura */

.tm-bg-orbit,
.tm-bg-grid {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.tm-bg-orbit {
  background:
    radial-gradient(650px 400px at 15% 0%, rgba(79, 70, 229, 0.32), transparent 60%),
    radial-gradient(650px 420px at 85% 10%, rgba(56, 189, 248, 0.28), transparent 60%);
  mix-blend-mode: screen;
}

.tm-bg-grid {
  background-image:
    linear-gradient(to right, rgba(15, 23, 42, 0.6) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.6) 1px, transparent 1px);
  background-size: 48px 48px;
  opacity: 0.25;
  mask-image: radial-gradient(900px 600px at 50% 18%, black 40%, transparent 70%);
}

/* kontejnery – nic není full width */

.tm-topbar,
.tm-shell--editor,
.tm-alert {
  margin-left: auto;
  margin-right: auto;
  max-width: 1180px;
}

/* ---------------------------------------------------------
       Doplňky – logo, diagnostika, summary pod topbarem
    --------------------------------------------------------- */

.tm-logoBtn {
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}

/* home pill */

.tm-homeBtn {
  border-radius: 999px;
  padding: 7px 11px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(15, 23, 42, 0.98);
  color: #e5e7eb;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition:
    background 0.12s ease,
    border-color 0.12s ease,
    transform 0.08s ease,
    box-shadow 0.12s ease,
    opacity 0.12s ease;
}

.tm-homeBtn:hover {
  transform: translateY(-1px);
  border-color: #a5b4fc;
  background: rgba(15, 23, 42, 1);
  box-shadow: 0 10px 22px rgba(15, 23, 42, 0.9);
}

.tm-homeBtn span[aria-hidden='true'] {
  font-size: 13px;
}

.tm-pill--tiny {
  padding: 3px 8px;
  font-size: 10px;
  border-radius: 999px;
}

.tm-diagnostic {
  margin-top: 6px;
  padding: 9px 10px;
  border-radius: 14px;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.28), transparent 55%),
    rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(55, 65, 81, 0.95);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.9);
  display: grid;
  gap: 6px;
}

.tm-diagnostic__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.tm-editorNav__subtitle {
  margin-top: 10px;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.7;
}

/* summary panel pod topbarem (dashboard feeling) */

.tm-panel--summary .tm-panel__header {
  display: none;
}

.tm-panel--summary .tm-panel__body {
  padding: 14px 18px 16px;
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 16px;
  align-items: flex-start;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.22), transparent 55%),
    radial-gradient(circle at bottom right, rgba(124, 58, 237, 0.22), transparent 60%),
    rgba(2, 6, 23, 0.98);
}

.tm-summary__main {
  display: grid;
  gap: 6px;
}

.tm-summary__label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  opacity: 0.7;
}

.tm-summary__title {
  font-size: 18px;
  font-weight: 800;
}

.tm-summary__sub {
  font-size: 13px;
  opacity: 0.9;
}

.tm-summary__chips {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tm-summary__side {
  justify-self: flex-end;
  max-width: 260px;
}

.tm-summary__hint {
  padding: 10px 11px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(55, 65, 81, 0.9);
  font-size: 12px;
  line-height: 1.5;
}

.tm-summary__hintTitle {
  font-weight: 700;
  font-size: 12px;
  margin-bottom: 4px;
}

.tm-summary__hint ol {
  margin: 0;
  padding-left: 16px;
}

.tm-summary__hint li + li {
  margin-top: 2px;
}

/* jemný hover pro hlavní panely */

.tm-panel.tm-panel--step:hover {
  box-shadow:
    0 26px 58px rgba(15, 23, 42, 0.98),
    0 0 0 1px rgba(148, 163, 184, 0.4);
}

/* ---------------------------------------------------------
       TOPBAR – hlavička editoru
    --------------------------------------------------------- */

.tm-topbar {
  position: relative;
  z-index: 2;
  display: flex;
  gap: 24px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px 20px;
  border-radius: 22px;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.45), transparent 55%),
    rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(129, 140, 248, 0.6);
  box-shadow:
    0 24px 60px rgba(15, 23, 42, 0.95),
    0 0 0 1px rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(16px);
}

.tm-topbar__left {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 720px;
}

.tm-topbar__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14px;
}

/* logo + domů */

.tm-topbar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tm-logo-sm {
  height: 86px;
  width: auto;
  max-width: 300px;
  opacity: 0.96;
  display: block;
}

/* titul + badge */

.tm-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.tm-title__badge {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 0, #4f46e5, #111827 60%);
  border: 1px solid rgba(129, 140, 248, 0.9);
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #e5e7eb;
  box-shadow: 0 12px 28px rgba(79, 70, 229, 0.7);
}

.tm-title__text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.tm-title__h {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.02em;
}

.tm-title__s {
  font-size: 13px;
  opacity: 0.85;
  margin-top: 2px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

/* tabs pro typy */

.tm-tabs--types {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tm-tab {
  border-radius: 14px;
  padding: 9px 12px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(2, 6, 23, 0.96);
  color: #e5e7eb;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition:
    border-color 0.15s ease,
    background 0.15s ease,
    transform 0.08s ease,
    box-shadow 0.15s ease;
}

.tm-tab--type {
  min-width: 170px;
}

.tm-tab__label {
  font-size: 13px;
  font-weight: 700;
}

.tm-tab__sub {
  font-size: 12px;
  opacity: 0.78;
}

.tm-tab.is-active {
  background: radial-gradient(circle at top left, rgba(79, 70, 229, 0.65), #020617 70%);
  border-color: rgba(129, 140, 248, 0.95);
  box-shadow: 0 14px 32px rgba(55, 65, 81, 0.9);
  transform: translateY(-1px);
}

.tm-tab:hover:not(.is-active) {
  border-color: rgba(148, 163, 184, 0.95);
  background: rgba(15, 23, 42, 0.98);
}

/* meta + akce v topbaru */

.tm-topbar__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.tm-metaItem {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.tm-metaItem__label {
  font-size: 11px;
  opacity: 0.72;
}

.tm-metaItem__value {
  font-size: 13px;
  font-weight: 700;
}

.tm-topbar__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

/* ---------------------------------------------------------
       Tlačítka
    --------------------------------------------------------- */

.tm-btn {
  border-radius: 999px;
  padding: 9px 14px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(2, 6, 23, 0.96);
  color: #e5e7eb;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition:
    background 0.12s ease,
    border-color 0.12s ease,
    transform 0.08s ease,
    opacity 0.12s ease,
    box-shadow 0.12s ease;
}

.tm-btn--tiny {
  padding: 7px 11px;
  font-size: 12px;
}

.tm-btn--ghost {
  background: rgba(2, 6, 23, 0.9);
}

.tm-btn--primary {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border-color: #818cf8;
  color: #ffffff;
  box-shadow: 0 12px 30px rgba(79, 70, 229, 0.8);
}

.tm-btn--accent {
  background: linear-gradient(135deg, #10b981, #22c55e);
  border-color: #34d399;
  color: #022c22;
}

.tm-btn--danger {
  background: linear-gradient(135deg, #b91c1c, #ef4444);
  border-color: #f97373;
  color: #fee2e2;
}

.tm-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: #a5b4fc;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.9);
}

.tm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

/* ---------------------------------------------------------
       Layout editoru – levý sticky panel + pravý obsah
    --------------------------------------------------------- */

.tm-shell--editor {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 22px;
  margin-top: 22px;
}

/* levý panel – kroky */

.tm-editorNav {
  position: sticky;
  top: 26px;
  align-self: flex-start;
  border-radius: 18px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(55, 65, 81, 0.9);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.95);
  padding: 14px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: calc(100vh - 60px);
  backdrop-filter: blur(14px);
}

.tm-editorNav__title {
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.9;
}

.tm-steps {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
  overflow-y: auto;
  padding-right: 4px;
}

.tm-steps::-webkit-scrollbar {
  width: 4px;
}

.tm-steps::-webkit-scrollbar-thumb {
  background: rgba(75, 85, 99, 0.9);
  border-radius: 999px;
}

.tm-step {
  border-radius: 14px;
}

.tm-step__btn {
  width: 100%;
  border: none;
  background: transparent;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 9px 10px;
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
  transition:
    background 0.12s ease,
    border-color 0.12s ease,
    transform 0.08s ease,
    box-shadow 0.12s ease;
}

.tm-step__index {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: #111827;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
}

.tm-step__body {
  flex: 1;
}

.tm-step__title {
  font-size: 13px;
  font-weight: 700;
}

.tm-step__desc {
  font-size: 12px;
  opacity: 0.78;
}

.tm-step.is-active .tm-step__btn {
  background: rgba(15, 23, 42, 0.98);
  border: 1px solid #6366f1;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.9);
  transform: translateY(-1px);
}

.tm-step.is-done .tm-step__btn {
  background: rgba(22, 163, 74, 0.14);
  border: 1px solid #10b981;
}

.tm-editorNav__meta {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid rgba(31, 41, 55, 0.9);
  display: grid;
  gap: 7px;
}

.tm-editorMetaRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.tm-code--small {
  font-size: 11px;
}

.tm-editorNav__debugToggle {
  margin-top: 4px;
}

/* toggle */

.tm-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 12px;
}

.tm-toggle__track {
  width: 34px;
  height: 19px;
  border-radius: 999px;
  background: #0b1120;
  border: 1px solid #4b5563;
  position: relative;
}

.tm-toggle__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #e5e7eb;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.8);
  transition: transform 0.15s ease;
}

.tm-toggle input {
  display: none;
}

.tm-toggle input:checked + .tm-toggle__track .tm-toggle__thumb {
  transform: translateX(13px);
}

.tm-toggle__label {
  opacity: 0.9;
}

/* pravý hlavní sloupec */

.tm-editorMain {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ---------------------------------------------------------
       Karty / panely / formuláře
    --------------------------------------------------------- */

.tm-card {
  border-radius: 20px;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 55%),
    radial-gradient(circle at bottom right, rgba(124, 58, 237, 0.18), transparent 55%),
    rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(129, 140, 248, 0.6);
  box-shadow:
    0 22px 50px rgba(15, 23, 42, 0.95),
    0 0 0 1px rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(16px);
}

.tm-panel {
  padding: 0;
  overflow: hidden;
}

.tm-panel__header {
  padding: 14px 18px 12px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
  background: rgba(2, 6, 23, 0.96);
}

.tm-panel__title {
  font-weight: 700;
  font-size: 15px;
}

.tm-panel__sub {
  font-size: 13px;
  opacity: 0.85;
  margin-top: 4px;
}

.tm-panel__body {
  padding: 16px 18px 18px;
  display: grid;
  gap: 14px;
}

.tm-panel__body--content {
  display: grid;
  gap: 16px;
}

.tm-grid2 {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px;
}

.tm-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.tm-field--full {
  grid-column: 1 / -1;
}

.tm-label {
  font-size: 12px;
  opacity: 0.85;
  font-weight: 600;
}

.tm-input,
.tm-select,
.tm-textarea {
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  color: #e5e7eb;
  border-radius: 12px;
  padding: 9px 11px;
  outline: none;
  font-size: 13px;
}

.tm-input:focus,
.tm-select:focus,
.tm-textarea:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 1px rgba(79, 70, 229, 0.7);
}

.tm-input--sm,
.tm-select--sm {
  padding: 7px 9px;
  font-size: 12px;
}

.tm-textarea {
  resize: vertical;
  min-height: 96px;
}

.tm-hint {
  font-size: 12px;
  opacity: 0.78;
  margin-top: 2px;
}

/* alerty */

.tm-alert {
  position: relative;
  margin-top: 14px;
  margin-bottom: 12px;
  padding: 12px 16px;
  border-radius: 16px;
  border: 1px solid rgba(59, 130, 246, 0.7);
  background: rgba(2, 6, 23, 0.96);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.85);
}

.tm-alert__title {
  font-weight: 700;
  font-size: 13px;
}

.tm-alert__text {
  font-size: 13px;
  opacity: 0.92;
}

.tm-alert__btn {
  border-radius: 999px;
  padding: 8px 11px;
  font-size: 12px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(2, 6, 23, 0.96);
  color: #e5e7eb;
  cursor: pointer;
}

.tm-alert--error {
  border-color: rgba(239, 68, 68, 0.9);
}

/* chips + code */

.tm-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(2, 6, 23, 0.96);
}

.tm-pill--good {
  border-color: #10b981;
  color: #bbf7d0;
}

.tm-pill--warn {
  border-color: #f59e0b;
  color: #fed7aa;
}

.tm-pill--ghost {
  opacity: 0.9;
}

.tm-pill--tag {
  border-color: #6366f1;
  color: #c7d2fe;
}

.tm-pill--plan {
  border-color: #38bdf8;
  color: #e0f2fe;
}

.tm-code {
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  padding: 3px 7px;
  border-radius: 9px;
  font-size: 12px;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
    monospace;
}

.tm-dot {
  opacity: 0.6;
}

/* mode summary */

.tm-modeSummary {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 11px 13px;
  border-radius: 13px;
  border: 1px dashed rgba(55, 65, 81, 0.9);
  background: rgba(2, 6, 23, 0.96);
}

.tm-modeSummary__left {
  max-width: 520px;
}

.tm-modeSummary__title {
  font-weight: 700;
  font-size: 14px;
}

.tm-modeSummary__desc {
  font-size: 13px;
  opacity: 0.88;
  margin-top: 2px;
}

.tm-modeSummary__right {
  display: flex;
  flex-direction: column;
  gap: 7px;
  align-items: flex-end;
}

/* subpanely */

.tm-subpanel {
  padding: 0 0 13px 0;
}

.tm-subpanel__header {
  padding: 11px 15px 9px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.tm-subpanel__title {
  font-weight: 700;
  font-size: 14px;
}

.tm-subpanel__sub {
  font-size: 13px;
  opacity: 0.85;
  margin-top: 2px;
}

.tm-subpanel__actions {
  display: flex;
  gap: 6px;
  align-items: center;
}

.tm-subpanel__footer {
  padding: 9px 15px 0;
}

/* bloky */

.tm-block {
  padding: 11px 15px 13px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-block:last-child {
  border-bottom: none;
}

.tm-block__header {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  margin-bottom: 8px;
}

.tm-block__title {
  font-size: 14px;
  font-weight: 700;
}

.tm-block__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tm-block__footer {
  margin-top: 6px;
  font-size: 12px;
  opacity: 0.8;
}

/* checklist */

.tm-checklist {
  display: grid;
  gap: 7px;
}

.tm-checklist__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px;
}

/* kanban */

.tm-kanban {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
  margin-top: 4px;
}

.tm-kanban__col {
  border-radius: 13px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  padding: 9px 9px 10px;
}

.tm-kanban__colHeader {
  margin-bottom: 7px;
}

.tm-kanban__cards {
  display: grid;
  gap: 5px;
  margin-bottom: 6px;
}

.tm-kanban__card {
  border-radius: 9px;
  background: #030712;
  padding: 5px 6px;
  font-size: 12px;
}

/* tabulky */

.tm-tablewrap--editor {
  margin-top: 11px;
}

.tm-table--sheet {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.tm-table--sheet th,
.tm-table--sheet td {
  padding: 7px 9px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-tableIndex {
  opacity: 0.7;
}

.tm-tableHeadCell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 4px;
  align-items: center;
}

/* preview */

.tm-previewGrid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 14px;
}

.tm-previewCard {
  padding: 16px;
  display: grid;
  gap: 9px;
}

.tm-previewCard__badge {
  font-size: 12px;
  font-weight: 700;
  opacity: 0.88;
}

.tm-previewCard__title {
  font-size: 17px;
  font-weight: 800;
}

.tm-previewCard__subtitle {
  font-size: 13px;
  opacity: 0.86;
}

.tm-previewCard__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.tm-previewCard__desc {
  font-size: 13px;
  opacity: 0.92;
}

.tm-previewCard__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.tm-previewDetails {
  padding: 11px 13px 13px;
  display: grid;
  gap: 11px;
}

.tm-previewDetails__section {
  border-radius: 13px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  padding: 9px 10px 10px;
}

.tm-previewDetails__title {
  font-weight: 700;
  font-size: 13px;
}

.tm-previewDetails__body {
  margin-top: 4px;
  font-size: 13px;
}

.tm-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 6px;
}

.tm-list__item {
  padding: 7px 8px;
  border-radius: 9px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-list__title {
  font-weight: 700;
  font-size: 13px;
}

.tm-list__sub {
  font-size: 12px;
  opacity: 0.82;
  margin-top: 2px;
}

/* cena */

.tm-displayPrice {
  padding: 9px 10px;
  border-radius: 13px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-displayPrice__value {
  font-weight: 800;
  font-size: 16px;
}

.tm-displayPrice__sub {
  font-size: 12px;
  opacity: 0.85;
  margin-top: 2px;
}

/* empty states */

.tm-empty {
  padding: 11px 13px;
  font-size: 13px;
  opacity: 0.85;
}

/* mini meta */

.tm-miniMeta {
  display: grid;
  gap: 7px;
  font-size: 13px;
}

.tm-miniMeta__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tm-muted {
  opacity: 0.78;
}

.tm-strong {
  font-weight: 700;
}

.tm-good {
  color: #4ade80;
  font-weight: 700;
}

/* debug panel */

.tm-panel--debug {
  font-size: 12px;
}

.tm-debugBody {
  padding: 9px 11px;
  max-height: 420px;
  overflow-y: auto;
  background: rgba(2, 6, 23, 0.96);
  border-radius: 13px;
  border: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-debugPre {
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
  opacity: 0.96;
}

/* ---------------------------------------------------------
       LAUNCHER – luxusní startovní dlaždice (step "launcher")
    --------------------------------------------------------- */

.tm-launcherGrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.tm-launchTile {
  position: relative;
  border-radius: 18px;
  padding: 16px 15px 14px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.38), transparent 58%),
    radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.25), transparent 60%), #020617;
  color: #e5e7eb;
  cursor: pointer;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: flex-start;
  text-align: left;
  overflow: hidden;
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.9),
    0 0 0 1px rgba(15, 23, 42, 0.9);
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease,
    border-color 0.16s ease,
    background 0.16s ease;
}

.tm-launchTile::after {
  content: '';
  position: absolute;
  inset: -20%;
  background: radial-gradient(circle at 0 0, rgba(249, 250, 251, 0.18), transparent 55%);
  opacity: 0;
  transition: opacity 0.16s ease;
}

.tm-launchTile:hover {
  transform: translateY(-3px) scale(1.01);
  border-color: #a5b4fc;
  box-shadow:
    0 26px 60px rgba(15, 23, 42, 0.98),
    0 0 0 1px rgba(129, 140, 248, 0.9);
}

.tm-launchTile:hover::after {
  opacity: 1;
}

.tm-launchTile__icon {
  width: 46px;
  height: 46px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 24px;
  background: radial-gradient(circle at 30% 0, rgba(248, 250, 252, 0.15), transparent 60%);
  border: 1px solid rgba(148, 163, 184, 0.7);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.95);
}

.tm-launchTile__body {
  display: grid;
  gap: 6px;
}

.tm-launchTile__title {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.01em;
}

.tm-launchTile__sub {
  font-size: 13px;
  opacity: 0.88;
}

.tm-launchTile__meta {
  margin-top: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* ---------------------------------------------------------
       Busy overlay + toasty
    --------------------------------------------------------- */

.tm-busyOverlay {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(15, 23, 42, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
}

.tm-busyBox {
  background: rgba(2, 6, 23, 0.98);
  border-radius: 18px;
  padding: 22px 28px;
  text-align: center;
  border: 1px solid #6366f1;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.95);
}

.tm-busySpinner {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid rgba(55, 65, 81, 0.9);
  border-top-color: #e5e7eb;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 9px;
}

.tm-busyText {
  font-size: 13px;
  opacity: 0.92;
}

.tm-toasts {
  position: fixed;
  bottom: 22px;
  right: 22px;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.tm-toast {
  padding: 11px 15px;
  border-radius: 13px;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(12px);
  min-width: 220px;
  max-width: 360px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.95);
}

.tm-toast--good {
  background: rgba(16, 185, 129, 0.22);
  border: 1px solid #22c55e;
}

.tm-toast--warn {
  background: rgba(245, 158, 11, 0.22);
  border: 1px solid #fbbf24;
}

.tm-toast--bad {
  background: rgba(239, 68, 68, 0.22);
  border: 1px solid #f97373;
}

/* animace */

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* =========================================================
       Creator tablet – vizuální launcher pro STEP 1
    ========================================================= */

.tm-panel--tablet .tm-panel__body {
  padding: 14px 16px 16px;
}

.tm-panel__body--tablet {
  padding: 0;
}

.tm-tablet {
  width: 100%;
  display: flex;
  justify-content: center;
}

.tm-tablet__frame {
  position: relative;
  width: 100%;
  max-width: 980px;
  border-radius: 32px;
  padding: 16px 18px 14px;
  background: radial-gradient(circle at top left, rgba(15, 23, 42, 0.85), #020617 70%);
  box-shadow:
    0 28px 70px rgba(15, 23, 42, 0.98),
    0 0 0 1px rgba(30, 64, 175, 0.7);
  border: 1px solid rgba(148, 163, 184, 0.4);
}

/* horní “rámeček” – kamera + meta */

.tm-tablet__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(31, 41, 55, 0.9);
}

.tm-tablet__cam {
  width: 44px;
  height: 8px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 0, #111827, #020617 70%);
  position: relative;
}

.tm-tablet__cam::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 0, #22d3ee, #020617 75%);
  transform: translate(-50%, -50%);
}

.tm-tablet__topMeta {
  font-size: 12px;
  opacity: 0.82;
  display: flex;
  gap: 8px;
  align-items: center;
}

/* hlavní obrazovka */

.tm-tablet__screen {
  margin-top: 10px;
  border-radius: 20px;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.24), transparent 55%),
    radial-gradient(circle at bottom right, rgba(124, 58, 237, 0.24), transparent 60%),
    rgba(2, 6, 23, 0.98);
  border: 1px solid rgba(55, 65, 81, 0.95);
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
  gap: 0;
  overflow: hidden;
}

/* sidebar s appkami */

.tm-tablet__sidebar {
  border-right: 1px solid rgba(31, 41, 55, 0.95);
  padding: 12px 10px;
  display: grid;
  gap: 8px;
  background: radial-gradient(circle at top left, rgba(15, 23, 42, 0.95), #020617 80%);
}

.tm-tabletApp {
  border-radius: 14px;
  padding: 8px 9px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(55, 65, 81, 0.95);
  display: grid;
  gap: 3px;
  cursor: default;
}

.tm-tabletApp__icon {
  font-size: 17px;
}

.tm-tabletApp__label {
  font-size: 12px;
  font-weight: 700;
}

.tm-tabletApp__hint {
  font-size: 11px;
  opacity: 0.78;
}

/* obsahová plocha */

.tm-tablet__content {
  padding: 12px 14px 14px;
  display: grid;
  gap: 10px;
}

.tm-tabletRow {
  width: 100%;
}

.tm-tabletRow--compact {
  align-items: flex-start;
}

/* spodní “dock” */

.tm-tablet__dock {
  margin-top: 10px;
  border-radius: 18px;
  padding: 8px 11px;
  background: radial-gradient(circle at top, rgba(37, 99, 235, 0.3), rgba(15, 23, 42, 0.98));
  border: 1px solid rgba(129, 140, 248, 0.8);
  font-size: 12px;
  text-align: center;
  opacity: 0.95;
}

.tm-tablet__dockText b {
  font-weight: 700;
}

/* responsive */

@media (max-width: 960px) {
  .tm-tablet__screen {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-tablet__sidebar {
    display: flex;
    overflow-x: auto;
    padding: 8px 10px;
  }

  .tm-tabletApp {
    min-width: 150px;
  }
}

/* ---------------------------------------------------------
       Responsive
    --------------------------------------------------------- */

@media (max-width: 1100px) {
  .tm-shell--editor {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-editorNav {
    position: static;
    max-height: none;
    order: -1;
    margin-bottom: 10px;
  }

  .tm-editorMain {
    order: 0;
  }

  .tm-panel--summary .tm-panel__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-summary__side {
    justify-self: stretch;
    max-width: none;
  }

  .tm-launcherGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .tm-page {
    padding: 18px 16px 26px;
    font-size: 14px;
  }

  .tm-topbar {
    flex-direction: column;
    align-items: flex-start;
    padding: 14px 15px;
    gap: 14px;
  }

  .tm-topbar__brand {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .tm-logo-sm {
    height: 56px;
  }

  .tm-topbar__left {
    width: 100%;
  }

  .tm-topbar__right {
    align-items: flex-start;
    width: 100%;
  }

  .tm-topbar__actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .tm-grid2 {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-previewGrid {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-modeSummary {
    flex-direction: column;
    align-items: flex-start;
  }

  .tm-modeSummary__right {
    width: 100%;
    align-items: flex-start;
  }

  .tm-launcherGrid {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-toasts {
    right: 10px;
    left: 10px;
    align-items: stretch;
  }

  .tm-toast {
    width: 100%;
    max-width: none;
  }
}

/* ---------------------------------------------------------
       DOPLŇKY PRO FILE STEP, PRICING, PREVIEW, SHELL
    --------------------------------------------------------- */

/* Shell – zarovnání s topbarem / summary */
.tm-shell {
  margin-top: 18px;
}

/* Obecný vzhled krokových panelů */
.tm-panel--step {
  position: relative;
  transition:
    box-shadow 0.18s ease,
    transform 0.12s ease,
    border-color 0.18s ease;
}

.tm-panel--step::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 20px;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle at top left, rgba(129, 140, 248, 0.23), transparent 60%);
  transition: opacity 0.2s ease;
}

.tm-panel--step:hover::before {
  opacity: 1;
}

.tm-panel--step:hover {
  transform: translateY(-1px);
}

/* Split hlavička (nadpis vlevo + akce vpravo) */
.tm-panel__header--split {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.tm-panel__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

/* Split tělo – File step */
.tm-panel__body--split {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 18px;
}

/* Label badge (např. “povinné pro publikaci”) */
.tm-label__badge {
  margin-left: 6px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  background: rgba(37, 99, 235, 0.18);
  border: 1px solid rgba(129, 140, 248, 0.9);
  color: #e0e7ff;
}

/* Inline wrapper (např. cena + měna) */
.tm-inline {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* File box – levá část File stepu */
.tm-fileBox {
  border-radius: 18px;
  padding: 14px 15px 16px;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.22), transparent 60%),
    rgba(2, 6, 23, 0.98);
  border: 1px solid rgba(55, 65, 81, 0.95);
  box-shadow:
    0 22px 50px rgba(15, 23, 42, 0.95),
    0 0 0 1px rgba(15, 23, 42, 0.9);
  display: grid;
  gap: 14px;
}

.tm-fileBox__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.tm-fileBox__title {
  font-size: 15px;
  font-weight: 800;
}

.tm-fileBox__sub {
  font-size: 13px;
  opacity: 0.88;
  margin-top: 3px;
}

.tm-fileBox__status {
  display: flex;
  align-items: center;
}

/* mini meta pro typ/cenu ve File stepu */
.tm-fileBox__hints {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 11px;
  border-radius: 13px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px dashed rgba(55, 65, 81, 0.9);
}

.tm-fileBox__hintText {
  font-size: 12px;
  opacity: 0.9;
}

/* spodní část – info o uloženém souboru + meta */
.tm-fileBox__footer {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid rgba(31, 41, 55, 0.9);
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  font-size: 12px;
}

.tm-fileBox__hint {
  max-width: 340px;
}

.tm-fileBox__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
}

/* File sidebar – pravá strana File stepu */
.tm-fileSidebar {
  display: grid;
  gap: 10px;
}

.tm-card--soft {
  border-radius: 18px;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.15), transparent 60%),
    rgba(2, 6, 23, 0.98);
  border: 1px solid rgba(55, 65, 81, 0.95);
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.95),
    0 0 0 1px rgba(15, 23, 42, 0.9);
}

.tm-fileSidebar__header {
  padding: 12px 14px 8px;
}

.tm-fileSidebar__title {
  font-size: 14px;
  font-weight: 800;
}

.tm-fileSidebar__sub {
  font-size: 13px;
  opacity: 0.9;
  margin-top: 3px;
}

/* Ready checklist (URL souboru, MIME, velikost…) */
.tm-readyChecklist {
  padding: 9px 14px 10px;
  display: grid;
  gap: 7px;
}

.tm-readyChecklist__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.tm-fileSidebar__note {
  padding: 0 14px 10px;
  font-size: 12px;
}

.tm-fileSidebar__note .tm-list--compact {
  margin-top: 4px;
}

/* Soft alert (draft warning v sidebaru) */
.tm-alert--soft {
  margin: 10px 14px 12px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(59, 130, 246, 0.5);
  background: rgba(15, 23, 42, 0.96);
  box-shadow: none;
}

/* navigace dole ve File sidebaru */
.tm-fileSidebar__nav {
  padding: 4px 0 0;
  display: grid;
  gap: 6px;
}

.tm-btn--full {
  width: 100%;
  justify-content: center;
}

/* zhuštěný seznam pro poznámky / checklisty */
.tm-list--compact .tm-list__item {
  padding: 4px 6px;
  font-size: 12px;
}

/* Pricing step – jemný upgrade */
/* Pokud chceš speciální vzhled pro pricing panel, dej mu class="tm-panel tm-panel--pricing" */
.tm-panel--pricing .tm-panel__body {
  align-items: flex-start;
}

.tm-field textarea.tm-textarea {
  min-height: 90px;
}

/* Veřejně aktivní – jemný glow, když je aktivní */
.tm-pill.tm-pill--good {
  box-shadow:
    0 0 0 1px rgba(16, 185, 129, 0.45),
    0 0 20px rgba(16, 185, 129, 0.28);
}

/* Neuložené změny – ať si toho fakt všimneš :) */
.tm-pill--warn {
  box-shadow:
    0 0 0 1px rgba(245, 158, 11, 0.6),
    0 0 18px rgba(245, 158, 11, 0.3);
}

/* Preview panel – jemný hover na kartě struktury */
.tm-previewDetails__section:hover {
  border-color: rgba(129, 140, 248, 0.9);
}

/* UI error alert – ať vyleze nad obsahem */
.tm-alert--error {
  box-shadow:
    0 16px 36px rgba(127, 29, 29, 0.6),
    0 0 0 1px rgba(127, 29, 29, 0.7);
}

/* Jemnější scrollbary pro debug + levé kroky */
.tm-debugBody::-webkit-scrollbar,
.tm-steps::-webkit-scrollbar {
  width: 5px;
}

.tm-debugBody::-webkit-scrollbar-thumb,
.tm-steps::-webkit-scrollbar-thumb {
  background: rgba(75, 85, 99, 0.9);
  border-radius: 999px;
}

/* ---------------------------------------------------------
       Extra responsive úpravy pro File step / split layout
    --------------------------------------------------------- */

@media (max-width: 1100px) {
  .tm-panel__body--split {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-fileBox__footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .tm-fileBox__meta {
    align-items: flex-start;
  }
}

@media (max-width: 768px) {
  .tm-fileBox {
    padding: 12px 12px 13px;
  }

  .tm-fileSidebar__header {
    padding: 10px 11px 7px;
  }

  .tm-readyChecklist {
    padding: 8px 11px 9px;
  }
}

/* =========================================================
       CANVAS EDITOR – plátno, sidebar, inspector, asset knihovna
    ========================================================= */

.tm-subpanel--canvas {
  margin-top: 4px;
}

.tm-subpanel__header--canvas {
  align-items: flex-start;
}

/* Layout: sidebar – canvas – inspector */

.tm-canvasLayout {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr) 260px;
  gap: 14px;
  padding: 10px 15px 12px;
}

.tm-canvasSidebar,
.tm-canvasInspector {
  border-radius: 16px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  padding: 10px 11px 11px;
  display: grid;
  gap: 10px;
}

.tm-canvasSidebar__section {
  border-radius: 12px;
  padding: 9px 9px 10px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.95);
}

.tm-canvasSidebar__title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.9;
  margin-bottom: 6px;
}

.tm-canvasSidebar__empty {
  font-size: 12px;
}

/* Canvas – střed */

.tm-canvas {
  border-radius: 18px;
  background: radial-gradient(circle at top, rgba(15, 23, 42, 0.92), #020617 80%);
  border: 1px solid rgba(55, 65, 81, 0.95);
  box-shadow:
    inset 0 0 0 1px rgba(15, 23, 42, 0.9),
    0 18px 40px rgba(15, 23, 42, 0.95);
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tm-canvas__frame {
  width: 100%;
  max-width: 780px;
  aspect-ratio: 16 / 9;
  border-radius: 16px;
  background: linear-gradient(180deg, #020617 0%, #020617 40%, #030712 100%);
  border: 1px solid rgba(31, 41, 55, 0.95);
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.98),
    0 0 0 1px rgba(15, 23, 42, 0.9);
  position: relative;
  overflow: hidden;
}

.tm-canvas__inner {
  position: relative;
  width: 100%;
  height: 100%;
  background-image:
    linear-gradient(to right, rgba(31, 41, 55, 0.4) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(31, 41, 55, 0.4) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* Canvas elementy */

.tm-canvasEl {
  position: absolute;
  box-sizing: border-box;
  cursor: move;
  border-radius: 10px;
  transition:
    box-shadow 0.12s ease,
    border-color 0.12s ease,
    transform 0.06s ease;
}

.tm-canvasEl.is-selected {
  box-shadow:
    0 0 0 1px rgba(129, 140, 248, 0.9),
    0 0 0 3px rgba(79, 70, 229, 0.3);
}

/* Text prvek */

.tm-canvasEl--text .tm-canvasEl__text {
  width: 100%;
  height: 100%;
  padding: 8px 10px;
  outline: none;
  border-radius: 10px;
  background: transparent;
  overflow: hidden;
  white-space: pre-wrap;
  word-break: break-word;
}

/* Shape prvek */

.tm-canvasEl__shape {
  width: 100%;
  height: 100%;
}

/* Image prvek */

.tm-canvasEl__imageWrap {
  width: 100%;
  height: 100%;
}

.tm-canvasEl__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Inspector */

.tm-canvasInspector__title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.9;
}

.tm-canvasInspector__body {
  margin-top: 8px;
  display: grid;
  gap: 9px;
}

.tm-canvasInspector__section {
  border-radius: 12px;
  padding: 8px 9px 9px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.95);
}

.tm-canvasInspector__sectionTitle {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.9;
  margin-bottom: 6px;
}

.tm-canvasInspector__empty {
  font-size: 12px;
  margin-top: 6px;
}

/* Toolbar + mode tabs */

.tm-canvasToolbar {
  margin-top: 8px;
  padding: 7px 10px 8px;
  border-radius: 13px;
  background: rgba(2, 6, 23, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.9);
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.tm-canvasToolbar__group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tm-canvasToolbar__group--info {
  flex: 1;
  justify-content: flex-end;
}

.tm-canvasToolbar__label {
  font-size: 12px;
}

.tm-canvasModeTabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* Layers list */

.tm-list--layers .tm-layerItem {
  cursor: pointer;
}

.tm-layerItem {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.tm-layerItem__main {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tm-layerItem__type {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(55, 65, 81, 0.9);
  display: grid;
  place-items: center;
  font-size: 11px;
}

.tm-layerItem__title {
  font-size: 12px;
}

.tm-layerItem__meta {
  font-size: 11px;
  opacity: 0.75;
}

.tm-layerItem.is-selected {
  border-color: #6366f1;
}

/* PHOTO – canvas */

.tm-canvas--photo .tm-canvas__frame {
  max-width: 620px;
}

.tm-photoPreview {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at top, #020617, #020617 60%, #030712 100%);
}

.tm-photoPreview__img {
  max-width: 100%;
  max-height: 100%;
  transform: scale(var(--tm-photo-zoom, 1)) rotate(var(--tm-photo-rotate, 0deg));
  filter: var(--tm-photo-filter, none);
  transition:
    transform 0.15s ease,
    filter 0.15s ease;
}

.tm-photoPreview__placeholder {
  font-size: 13px;
  opacity: 0.82;
  padding: 0 18px;
  text-align: center;
}

/* VIDEO – timeline stub */

.tm-canvas--video .tm-canvas__frame {
  max-width: 780px;
}

.tm-videoStub {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
}

.tm-videoStub__player {
  padding: 14px 16px 10px;
}

.tm-videoStub__screen {
  border-radius: 14px;
  border: 1px solid rgba(31, 41, 55, 0.9);
  background: radial-gradient(circle at top, #020617, #030712 80%);
  display: grid;
  place-items: center;
  text-align: center;
  padding: 16px;
}

.tm-videoStub__time {
  font-size: 12px;
  opacity: 0.85;
  margin-bottom: 4px;
}

.tm-videoStub__hint {
  font-size: 13px;
  opacity: 0.82;
}

.tm-videoStub__timeline {
  padding: 8px 16px 11px;
}

.tm-videoStub__timelineBar {
  position: relative;
  height: 26px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.95);
}

.tm-videoStub__marker {
  position: absolute;
  top: 3px;
  transform: translateX(-50%);
  text-align: center;
}

.tm-videoStub__markerDot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #22c55e;
  display: block;
  margin: 0 auto 2px;
}

.tm-videoStub__markerLabel {
  font-size: 10px;
  opacity: 0.85;
}

.tm-videoStub__timelineScale {
  margin-top: 4px;
  position: relative;
  height: 16px;
}

.tm-videoStub__tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-size: 10px;
  opacity: 0.7;
}

/* SHEET – preview */

.tm-canvas--sheet .tm-canvas__frame {
  max-width: 720px;
}

.tm-sheetPreview {
  width: 100%;
  height: 100%;
  padding: 14px 15px;
  display: grid;
  gap: 10px;
  overflow: auto;
}

/* Upload zone + asset knihovna */

.tm-uploadZone {
  margin-top: 6px;
  border-radius: 14px;
  padding: 12px 11px 11px;
  border: 1px dashed rgba(75, 85, 99, 0.9);
  background: rgba(15, 23, 42, 0.96);
  text-align: center;
  cursor: pointer;
  display: grid;
  gap: 4px;
}

.tm-uploadZone--video {
  border-color: rgba(59, 130, 246, 0.9);
}

.tm-uploadZone__input {
  display: none;
}

.tm-uploadZone__icon {
  font-size: 22px;
}

.tm-uploadZone__text {
  font-size: 13px;
  font-weight: 600;
}

.tm-uploadZone__sub {
  font-size: 11px;
  opacity: 0.8;
}

.tm-assetSection__header {
  margin-top: 8px;
  margin-bottom: 4px;
}

.tm-assetSection__title {
  font-size: 12px;
  font-weight: 700;
}

.tm-assetSection__sub {
  font-size: 11px;
  opacity: 0.8;
}

.tm-assetGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin-top: 4px;
}

.tm-assetGrid--video {
  grid-template-columns: minmax(0, 1fr);
}

.tm-assetThumb {
  border-radius: 11px;
  padding: 6px 7px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(31, 41, 55, 0.95);
  display: grid;
  gap: 5px;
  cursor: pointer;
  text-align: left;
}

.tm-assetThumb__imgWrap {
  border-radius: 9px;
  overflow: hidden;
  background: #020617;
}

.tm-assetThumb__img {
  width: 100%;
  height: 64px;
  object-fit: cover;
}

.tm-assetThumb__icon {
  font-size: 20px;
}

.tm-assetThumb__meta {
  font-size: 11px;
}

.tm-assetThumb__name {
  font-weight: 600;
}

.tm-assetThumb__size,
.tm-assetThumb__duration {
  opacity: 0.78;
}

.tm-assetThumb.is-active {
  border-color: #6366f1;
  box-shadow:
    0 0 0 1px rgba(129, 140, 248, 0.8),
    0 0 18px rgba(79, 70, 229, 0.5);
}

/* Responsive pro canvas layout */

@media (max-width: 1100px) {
  .tm-canvasLayout {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-canvasSidebar,
  .tm-canvasInspector {
    order: 0;
  }

  .tm-canvas {
    order: -1;
  }
}
</style>
