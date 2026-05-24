<template>
  <section class="ts-home">
    <!-- =====================================================================
           TOP BAR / NAV
      ====================================================================== -->
    <header class="ts-topbar">
      <div class="ts-topbar__left">
        <!-- Logo + název → hlavní social hub (/app) -->
        <RouterLink
          class="ts-logo"
          :to="{ name: ROUTE_NAMES.SOCIAL_HOME }"
          aria-label="Trezzo Social – hlavní stránka"
        >
          <span class="ts-logo__badge">
            <img
              src="/assets/trezzo_logo.png"
              alt="TrezzoSocial"
              class="ts-logo__img"
            />
          </span>
          <span class="ts-logo__text"> Trezzo<span>Social</span>.cz </span>
        </RouterLink>

        <div class="ts-topbar__meta">
          <p class="ts-topbar__kicker">TrezzoSocial</p>
          <p class="ts-topbar__subtitle">Moderní sociální síť</p>
        </div>
      </div>

      <!-- Hlavní záložky (jen UI – filtrují feed / mood) -->
      <div class="ts-topbar__center">
        <nav class="ts-nav" aria-label="Sekce sociální sítě">
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'all' }"
            @click="setFilter('all')"
          >
            🏠 Feed
          </button>
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'marketplace' }"
            @click="goToMarketplace()"
          >
            🛒 Marketplace
          </button>
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'auctions' }"
            @click="setFilter('auctions')"
          >
            🎯 Aukce / Bazar
          </button>
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': $route.path === '/prace' }"
            @click="goToWorkFreelance()"
          >
            💼 Práce & freelance
          </button>
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'digital' }"
            @click="setFilter('digital')"
          >
            📦 Digitální produkty
          </button>

          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'affiliate' }"
            @click="goToAffiliate()"
          >
            🤝 Affiliate
          </button>
          <!-- TM_SOCIAL_TOPBAR_INTEGRATIONS_BTN_V1 -->
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': $route.path === '/social/integrations' }"
            @click="goToSocialIntegrations()"
          >
            🌍 Sítě
          </button>
          <!-- /TM_SOCIAL_TOPBAR_INTEGRATIONS_BTN_V1 -->
          <button
            type="button"
            class="ts-nav__item"
            :class="{ 'is-active': activeFilter === 'funnels' }"
            @click="goToFunnels()"
            data-tm-topbar-funnels-btn-v3="1"
          >
            🧩 Funnely
          </button>
          <button
            type="button"
            class="ts-nav__item"
            @click="goToFlixy()"
            data-tm-topbar-flixy-btn-v1="1"
          >
            🎬 Reels
          </button>
          <RouterLink
            class="ts-nav__item"
            to="/kurzy"
            data-tm-topbar-courses-btn-v1="1"
          >
            🎓 Kurzy
          </RouterLink>
        </nav>
      </div>

      <div class="ts-topbar__right">
        <!-- Košík – navázaný na /cart (reálné API) -->
        <button type="button" class="ts-cartpill" @click="goToCartPage">
          <div class="ts-cartpill__icon" aria-hidden="true">🧺</div>
          <div class="ts-cartpill__meta">
            <span class="ts-cartpill__label">
              Košík
              <span v-if="cartItemsCount">• {{ cartItemsCount }} položek</span>
            </span>
            <span class="ts-cartpill__value">
              <span v-if="cartTotal">{{ cartTotal }}</span>
              <span v-else>prázdný</span>
            </span>
          </div>
        </button>

        <div v-if="isAuthenticated" class="ts-usermenu">
          <button
            type="button"
            class="ts-userpill ts-userpill--menu"
            @click="topbarUserMenuOpen = !topbarUserMenuOpen"
          >
            <div class="ts-userpill__avatar" aria-hidden="true">
              <img
                v-if="currentUserAvatarUrl"
                :src="currentUserAvatarUrl"
                alt=""
                class="ts-userpill__avatar-img"
              />
              <span v-else>{{ userInitials }}</span>
            </div>

            <div class="ts-userpill__meta">
              <div class="ts-userpill__name">
                {{ shortEmail || "Uživatel Trezzo" }}
              </div>
              <div class="ts-userpill__sub">Online • {{ accountLabel }}</div>
            </div>
          </button>

          <div v-if="topbarUserMenuOpen" class="ts-usermenu__dropdown">
            <button
              type="button"
              class="ts-usermenu__item"
              @click="goRoleProfileFromHome"
            >
              ⚙ Profil
            </button>

            <RouterLink
              class="ts-usermenu__item"
              :to="{ name: 'CreatorProfileMe' }"
              @click="topbarUserMenuOpen = false"
            >
              👤 Tvůj Creator
            </RouterLink>

            <button
              type="button"
              class="ts-usermenu__item ts-usermenu__item--danger"
              @click="handleTopbarLogout"
            >
              🚪 Odhlásit
            </button>
          </div>
        </div>

        <RouterLink
          v-else
          class="ts-loginbtn"
          :to="{ name: ROUTE_NAMES.LOGIN }"
        >
          🔐 Přihlásit se
        </RouterLink>
      </div>
    </header>

    <!-- =========================================================================
           TM_TS_STORIES_HERO_V1
           Stories roztažené pod topbar
           ========================================================================= -->
    <section v-if="deferStoriesReady" class="ts-storiesHero">
      <div class="ts-storiesHero__inner">
        <header class="ts-storiesHero__head">
          <div class="ts-storiesHero__titleWrap">
            <h2>✨ Stories & rychlé momentky</h2>
            <span
              class="ts-muted"
              style="margin-left: 8px"
              v-if="isDev && storyTrays.length > 0"
              >({{ storyTrays.length }})</span
            >
          </div>

          <button
            type="button"
            class="ts-btn ts-btn--subtle"
            @click="goToStoryCreate"
          >
            ➕ Přidat story
          </button>
        </header>

        <div class="ts-stories ts-stories--hero">
          <button
            type="button"
            class="ts-story ts-story--mine"
            @click="goToStoryCreate"
          >
            <div class="ts-story__avatar ts-story__avatar--add">
              <img
                v-if="currentUserAvatarUrl"
                :src="currentUserAvatarUrl"
                alt=""
                class="ts-story__avatar-img"
              />
              <span v-else>＋</span>
              <span class="ts-story__plus" aria-hidden="true">+</span>
            </div>
            <div class="ts-story__name">Moje story</div>
          </button>

          <button
            v-for="t in storyTrays"
            :key="
              t.ownerId ||
              t.owner?.ownerId ||
              t.items?.[0]?.storyId ||
              t._id ||
              t.id ||
              JSON.stringify(t).slice(0, 80)
            "
            type="button"
            class="ts-story"
            @click="openStoryTray(t)"
          >
            <div class="ts-story__avatar">
              <img
                v-if="storyAvatarUrl(t)"
                :src="storyAvatarUrl(t)"
                alt=""
                class="ts-story__avatar-img"
              />
              <span v-else>{{
                (
                  t.owner?.displayName ||
                  t.ownerDisplayName ||
                  t.displayName ||
                  "Story"
                ).slice(0, 1)
              }}</span>
            </div>
            <span
              class="ts-story__badge"
              v-if="t.items && t.items.length && t.items.length > 1"
            >
              {{ t.items.length }}
            </span>
            <div class="ts-story__name">
              {{
                t.owner?.displayName ||
                t.ownerDisplayName ||
                t.displayName ||
                "Story"
              }}
            </div>
          </button>
        </div>
      </div>
    </section>

    <div
      v-if="false && isAuthenticated"
      class="ts-mobilePeopleTriggerWrap"
      data-tm-mobile-people-trigger-v1="1"
    >
      <button
        type="button"
        class="ts-mobilePeopleTrigger"
        @click="togglePeopleDockPanel()"
        :aria-label="socialRawT('Lidé pro tebe')"
        :title="socialRawT('Lidé pro tebe')"
      >
        <span class="ts-mobilePeopleTrigger__emoji" aria-hidden="true">🫶</span>
        <span class="ts-mobilePeopleTrigger__text">
          <strong>Lidé pro tebe</strong>
          <small>Najdi lidi v okolí a přidej si je do přátel</small>
        </span>
        <span class="ts-mobilePeopleTrigger__cta" aria-hidden="true">›</span>
      </button>
    </div>

    <!-- =====================================================================
           MAIN LAYOUT (3 columns)
      ====================================================================== -->
    <main class="ts-main">
      <!-- ================================================================
             LEFT COLUMN – Moje Trezzo & rychlé akce
        ================================================================= -->
      <aside class="ts-col ts-col--left">
        <!-- Creator Hub (tvorba) -->
        <section class="ts-card ts-card--creatorHub">
          <header class="ts-card__head">
            <h2>🧩 Creator Hub</h2>
            <p class="ts-card__desc">
              Tady tvoříš všechno napříč Trezzo: příspěvky, stories, inzeráty,
              canvas a Flixy.
            </p>
          </header>

          <div class="ts-creatorgrid">
            <button
              type="button"
              class="ts-quicklist__item ts-quicklist__item--primary"
              @click="focusComposer()"
            >
              <span class="ts-quicklist__emoji">✍️</span>
              <span>Napsat příspěvek</span>
            </button>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToStoryCreate"
            >
              <span class="ts-quicklist__emoji">✨</span>
              <span>Vytvořit story</span>
            </button>

            <RouterLink
              v-if="isAuthenticated"
              class="ts-quicklist__item"
              to="/inzerat/novy"
            >
              <span class="ts-quicklist__emoji">🛒</span>
              <span>Vytvořit inzerát</span>
            </RouterLink>
            <button
              v-else
              type="button"
              class="ts-quicklist__item"
              @click="toast('Pro vytvoření inzerátu se přihlas.')"
            >
              <span class="ts-quicklist__emoji">🛒</span>
              <span>Vytvořit inzerát</span>
            </button>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToDigitalHome()"
            >
              <span class="ts-quicklist__emoji">🎨</span>
              <span>Canvas / Creator Studio</span>
            </button>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToFlixy()"
            >
              <span class="ts-quicklist__emoji">🎬</span>
              <span>Flixy Studio</span>
            </button>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToAffiliate()"
            >
              <span class="ts-quicklist__emoji">🤝</span>
              <span>Affiliate / Funnels</span>
            </button>

            <RouterLink
              class="ts-quicklist__item"
              to="/kurzy"
              data-tm-courses-entry-creator-v2="1"
            >
              <span class="ts-quicklist__emoji">🎓</span>
              <span>Kurzy / školení</span>
            </RouterLink>
          </div>
        </section>

        <!-- Zkratky (navigace jako FB) -->
        <section class="ts-card ts-card--shortcuts">
          <header class="ts-card__head ts-card__head--row">
            <h2>📌 Zkratky</h2>
          </header>

          <div class="ts-quicklist">
            <RouterLink
              class="ts-quicklist__item"
              :to="{ name: ROUTE_NAMES.SOCIAL_HOME }"
            >
              <span class="ts-quicklist__emoji">🏠</span>
              <span>Domů (Feed)</span>
            </RouterLink>

            <RouterLink class="ts-quicklist__item" to="/inzeraty">
              <span class="ts-quicklist__emoji">🛍️</span>
              <span>Marketplace</span>
            </RouterLink>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToMessenger()"
            >
              <span class="ts-quicklist__emoji">💬</span>
              <span>Messenger</span>
            </button>

            <RouterLink
              class="ts-quicklist__item"
              :to="{ name: ROUTE_NAMES.MEMBERSHIP }"
            >
              <span class="ts-quicklist__emoji">💎</span>
              <span>Členství</span>
            </RouterLink>

            <button
              type="button"
              class="ts-quicklist__item"
              @click="goToDigitalHome()"
            >
              <span class="ts-quicklist__emoji">📦</span>
              <span>Digitální hub</span>
            </button>
          </div>
        </section>
      </aside>

      <!-- ================================================================
             CENTER COLUMN – Stories, composer, feed
        ================================================================= -->
      <section class="ts-col ts-col--center">
        <!-- TM_STORIES_VIEWER_TMPL_V3 -->
        <div
          v-if="storyViewer && storyViewer.open"
          class="ts-storyviewer"
          ref="storyViewerOverlay"
          tabindex="0"
          @keydown.esc="closeStoryViewer()"
          @click.self="closeStoryViewer()"
        >
          <div class="ts-storyviewer__card" role="dialog" aria-modal="true">
            <button
              type="button"
              class="ts-storyviewer__close"
              @click="closeStoryViewer()"
            >
              ×
            </button>

            <div class="ts-storyviewer__head">
              <!-- TM_STORIES_IG_BARS_V1 -->
              <div class="ts-storyviewer__bars" aria-hidden="true">
                <div
                  v-for="(it, i) in storyViewer.activeTray?.items || []"
                  :key="String(it.storyId || it._id || i)"
                  class="ts-storyviewer__bar"
                >
                  <div
                    class="ts-storyviewer__barFill"
                    :style="{ width: storyBarPct(i) + '%' }"
                  ></div>
                </div>
              </div>
              <div class="ts-storyviewer__who">
                {{
                  storyViewer.owner?.displayName ||
                  storyViewer.ownerDisplayName ||
                  storyViewer.displayName ||
                  "Story"
                }}
              </div>
            </div>

            <div
              class="ts-storyviewer__body"
              @mousedown="onStoryHoldStart"
              @mouseup="onStoryHoldEnd"
              @mouseleave="onStoryHoldEnd"
              @touchstart.passive="onStoryHoldStart"
              @touchend="onStoryHoldEnd"
            >
              <!-- TM_STORIES_IG_TAPZONES_V1 -->
              <button
                type="button"
                class="ts-storyviewer__tap ts-storyviewer__tap--left"
                @click.stop="onStoryTapLeft"
                aria-label="Předchozí story"
              ></button>
              <button
                type="button"
                class="ts-storyviewer__tap ts-storyviewer__tap--right"
                @click.stop="onStoryTapRight"
                aria-label="Další story"
              ></button>
              <!-- TM_STORIES_TAPMID_REACTIONS_V6_1 -->
              <button
                type="button"
                class="ts-storyviewer__tap ts-storyviewer__tap--mid"
                @click.stop="onStoryTapMid"
                aria-label="Reakce"
              ></button>
              <video
                v-if="
                  storyViewer &&
                  storyViewer.mediaUrl &&
                  storyViewer.activeItem &&
                  storyViewer.activeItem.mediaKind === 'video'
                "
                class="ts-storyviewer__media"
                ref="storyVideo"
                :src="storyViewer.mediaUrl"
                autoplay
                muted
                playsinline
                @loadedmetadata="onMediaLoaded"
                @error="onMediaError"
                @ended="nextStory"
              />

              <img
                v-else-if="storyViewer && storyViewer.mediaUrl"
                class="ts-storyviewer__media"
                ref="storyImg"
                :src="storyViewer.mediaUrl"
                alt=""
                @load="onMediaLoaded"
                @error="onMediaError"
              />
              <div v-else class="ts-storyviewer__loading">
                Načítám…
                <button
                  type="button"
                  class="ts-storyviewer__retry"
                  @click="retryResolveMedia()"
                >
                  Zkusit znovu
                </button>
              </div>
              <div
                v-if="storyViewer && storyViewer.mediaError"
                class="ts-storyviewer__error"
              >
                {{ storyViewer.mediaError }}
              </div>
            </div>

            <audio
              v-if="storyViewer?.editor?.music?.trackId"
              ref="storyAudio"
              class="ts-storyviewer__audioHidden"
              :src="resolveStoryMusicUrl(storyViewer.editor.music.trackId)"
              autoplay
              preload="none"
            ></audio>

            <div
              v-if="
                storyViewer &&
                (storyViewer.caption || storyViewer.editor?.layers?.length)
              "
              class="ts-storyViewer__overlay"
            >
              <div
                v-for="(layer, i) in storyViewer.editor?.layers || []"
                :key="String(layer?.id || i)"
                class="ts-storyViewer__layer"
                :style="{
                  left: String(Number(layer?.x || 0)) + '%',
                  top: String(Number(layer?.y || 0)) + '%',
                  transform:
                    'translate(-50%, -50%) ' +
                    'scale(' +
                    String(Number(layer?.scale || 1)) +
                    ') ' +
                    'rotate(' +
                    String(Number(layer?.rotate || 0)) +
                    'deg)',
                  color: String(layer?.color || '#ffffff'),
                  fontSize:
                    String(
                      Number(
                        layer?.fontSize || (layer?.kind === 'emoji' ? 42 : 28),
                      ),
                    ) + 'px',
                }"
              >
                <template v-if="layer?.kind === 'text'"
                  >{{ layer?.text }}
                </template>
                <template v-else-if="layer?.kind === 'emoji'">{{
                  layer?.emoji
                }}</template>
                <template v-else-if="layer?.kind === 'sticker'">{{
                  layer?.sticker
                }}</template>
              </div>

              <div v-if="storyViewer.caption" class="ts-storyViewer__caption">
                {{ storyViewer.caption }}
              </div>
            </div>

            <!-- TM_STORIES_VIEWER_RAIL_V1 -->
            <!-- TM_STORIES_RAIL_SVG_FINAL_V1 -->
            <div class="ts-storyviewer__rail" aria-label="Akce">
              <button
                type="button"
                class="ts-storyviewer__railBtn"
                :class="{ 'is-active': isStoryLiked() }"
                :title="isStoryLiked() ? 'Odebrat like' : 'To se mi líbí'"
                @click.stop="toggleStoryLike()"
              >
                <span class="ts-storyviewer__railIco" aria-hidden="true">
                  ❤️
                </span>
                <span
                  class="ts-storyviewer__railCnt"
                  v-if="storyViewer?.meta?.counts?.like"
                  >{{ storyViewer.meta.counts.like }}</span
                >
              </button>

              <button
                type="button"
                class="ts-storyviewer__railBtn"
                title="Odpovědět"
                @click.stop="focusStoryReply()"
              >
                <span class="ts-storyviewer__railIco" aria-hidden="true">
                  💬
                </span>
                <span
                  class="ts-storyviewer__railCnt"
                  v-if="storyViewer?.meta?.repliesCount"
                  >{{ storyViewer.meta.repliesCount }}</span
                >
              </button>

              <button
                type="button"
                class="ts-storyviewer__railBtn"
                title="Sdílet"
                @click.stop="shareStory()"
              >
                <span class="ts-storyviewer__railIco" aria-hidden="true">
                  ↗️
                </span>
              </button>
            </div>
            <!-- /TM_STORIES_VIEWER_RAIL_V1 -->

            <!-- TM_STORIES_TAPMID_REACTIONS_PANEL_V6_1 -->
            <div
              v-if="storyViewer && storyViewer.showReactions"
              class="ts-storyviewer__reactions"
              @click.stop
              role="dialog"
              aria-label="Reakce"
            >
              <div class="ts-storyviewer__reactionsRow">
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('❤️')"
                >
                  ❤️
                </button>
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('🔥')"
                >
                  🔥
                </button>
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('😂')"
                >
                  😂
                </button>
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('😮')"
                >
                  😮
                </button>
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('👏')"
                >
                  👏
                </button>
                <button
                  type="button"
                  class="ts-storyviewer__reactionBtn"
                  @click.stop="pickStoryReaction('😡')"
                >
                  😡
                </button>
              </div>
              <button
                type="button"
                class="ts-storyviewer__reactionsClose"
                @click.stop="storyViewer.showReactions = false"
                aria-label="Zavřít"
              >
                ×
              </button>
            </div>
            <!-- /TM_STORIES_TAPMID_REACTIONS_PANEL_V6_1 -->

            <!-- TM_STORIES_VIEWER_ACTIONS_V1 -->
            <div class="ts-storyviewer__foot">
              <!-- TM_STORIES_VIEWER_ACTIONS_V1_DEDUPED: actions are in RIGHT RAIL -->
              <div class="ts-storyviewer__reply">
                <input
                  v-model="storyViewer.replyDraft"
                  class="ts-storyviewer__replyInput"
                  type="text"
                  maxlength="280"
                  placeholder="Odpovědět…"
                  @focus="pauseStory()"
                  @blur="resumeStory()"
                  @keydown.enter.prevent="sendStoryReply()"
                  ref="storyReplyInput"
                />
                <button
                  type="button"
                  class="ts-storyviewer__replyBtn"
                  @click.stop="sendStoryReply()"
                  :disabled="
                    !(storyViewer.replyDraft || '').trim() ||
                    storyViewer.replyBusy
                  "
                >
                  <span v-if="storyViewer.replyBusy">⏳</span>
                  <span v-else>Odeslat</span>
                </button>
              </div>

              <div v-if="storyViewer.actionMsg" class="ts-storyviewer__msg">
                {{ storyViewer.actionMsg }}
              </div>
            </div>
          </div>
        </div>
        <!-- /TM_STORIES_VIEWER_TMPL_V3 -->

        <!-- TM_SOCIAL_PEOPLE_BUBBLES_V1: people suggestions (FB/IG-like) -->
        <section
          v-if="deferPeopleReady && isAuthenticated && isPeopleDockOpen"
          class="ts-card ts-card--people ts-peopleDockPanel ts-peopleInlineCards"
        >
          <!-- __TM_SOCIAL_PEOPLE_CARDS_CLICK_V1__ -->
          <!-- TM_SOCIAL_PEOPLE_STRIP_BAR_V4 -->
          <div class="ts-peopleStrip__bar" v-if="isAuthenticated">
            <div class="ts-peopleStrip__lead">
              <span class="ts-peopleStrip__emoji" aria-hidden="true">🫶</span>
              <div class="ts-peopleStrip__titles">
                <div class="ts-peopleStrip__title">{{ socialRawT("Lidé pro tebe") }}</div>
                <div class="ts-peopleStrip__status">
                  <span v-if="peopleIncomingCount"
                    >Žádosti: <b>{{ peopleIncomingCount }}</b></span
                  >
                  <span v-else>{{ socialT("social.people.discover", "Objev nové lidi") }}</span>
                </div>
              </div>
            </div>

            <div class="ts-peopleStrip__actions">
              <button
                type="button"
                class="ts-peopleStrip__refresh"
                :disabled="peopleBusy"
                @click="fetchPeopleBubbles()"
              >
                {{ peopleBusy ? socialRawT("Načítám…") : socialT("common.refresh", "Obnovit") }}
              </button>
              <button
                type="button"
                class="ts-peopleStrip__refresh"
                :disabled="peopleSearchBusy"
                @click="togglePeopleSearchPanel()"
              >
                {{ peopleSearchOpen ? socialT("social.people.closeSearch", "Zavřít hledání") : socialRawT("Vyhledat") }}
              </button>

              <button
                type="button"
                class="ts-peopleStrip__close"
                @click="closePeopleDockPanel()"
                :aria-label="socialT('social.people.closePanel', 'Zavřít panel lidí')"
                :title="socialRawT('Zavřít')"
              >
                ✕
              </button>
            </div>
          </div>

          <div v-if="!isAuthenticated" class="ts-hint">
            Pro zobrazení lidí se přihlas.
          </div>
          <div
            v-if="isAuthenticated && peopleSearchOpen"
            class="ts-peopleSearchBox"
          >
            <input
              v-model="peopleSearchQuery"
              type="text"
              class="ts-peopleSearchBox__input"
              placeholder="Hledat podle jména, příjmení, e-mailu, @handle nebo lokality"
              @input="queuePeopleSearch()"
              @keydown.enter.prevent="runPeopleSearch()"
            />

            <div class="ts-peopleSearchBox__meta">
              <span v-if="peopleSearchBusy">Vyhledávám…</span>
              <span v-else-if="peopleSearchQueryTrimmed"
                >Výsledky: <b>{{ peopleSearchItems.length }}</b></span
              >
              <span v-else>Zadej jméno, e-mail, přezdívku nebo lokalitu.</span>
            </div>
          </div>

          <div v-if="isAuthenticated" class="ts-people ts-people--strip">
            <div
              v-if="
                !peopleVisibleItems.length && !peopleBusy && !peopleSearchBusy
              "
              class="ts-hint"
            >
              {{ peopleEmptyLabel }}
            </div>

            <article
              v-for="p in peopleVisibleItems"
              :key="p.userId"
              class="ts-person ts-person--bubble"
            >
              <div
                class="ts-person__avatar ts-person__avatar--bubble"
                role="button"
                tabindex="0"
                @click="openPeopleProfile(p)"
                @keydown.enter.prevent="openPeopleProfile(p)"
                @keydown.space.prevent="openPeopleProfile(p)"
              >
                <img
                  v-if="peopleAvatarUrl(p)"
                  :src="peopleAvatarUrl(p)"
                  alt=""
                  class="ts-person__avatarImg"
                />
                <span v-else>{{
                  (p.displayName || p.username || p.handle || "U")
                    .slice(0, 2)
                    .toUpperCase()
                }}</span>
              </div>
              <div class="ts-person__meta ts-person__meta--bubble">
                <div
                  class="ts-person__name ts-person__name--bubble"
                  role="button"
                  tabindex="0"
                  @click="openPeopleProfile(p)"
                  @keydown.enter.prevent="openPeopleProfile(p)"
                  @keydown.space.prevent="openPeopleProfile(p)"
                >
                  {{
                    p.displayName ||
                    p.username ||
                    p.handle ||
                    "Uživatel " + p.userId.slice(-6)
                  }}
                </div>
                <div class="ts-person__sub ts-person__sub--bubble">
                  {{ peopleSecondaryText(p) }}
                </div>
              </div>

              <div class="ts-person__actions ts-person__actions--bubble">
                <button
                  v-if="p.state === 'incoming'"
                  type="button"
                  class="ts-btn ts-btn--ok"
                  :disabled="peopleBusy"
                  title="Přijmout žádost"
                  @click="acceptFriend(p.userId)"
                >
                  ✅ Přijmout
                </button>
                <button
                  v-if="p.state === 'incoming'"
                  type="button"
                  class="ts-btn ts-btn--ghost"
                  :disabled="peopleBusy"
                  title="Odmítnout žádost"
                  @click="declineFriend(p.userId)"
                >
                  ✕ Odmítnout
                </button>

                <button
                  v-else-if="p.state === 'outgoing'"
                  type="button"
                  class="ts-btn ts-btn--ok"
                  :disabled="peopleBusy"
                  title="Žádost odeslána"
                  @click="cancelFriend(p.userId)"
                >
                  ✅ Odesláno
                </button>
                <button
                  v-else-if="p.state === 'friends'"
                  type="button"
                  class="ts-btn ts-btn--ghost"
                  disabled
                  title="Už jste přátelé"
                >
                  ✅ Přátelé
                </button>
                <div v-else class="ts-personQuickActions">
                  <button
                    type="button"
                    class="ts-btn ts-btn--primary ts-personQuickBtn ts-personQuickBtn--add"
                    :disabled="peopleBusy"
                    title="Přidat do přátel"
                    @click="requestFriend(p.userId)"
                  >
                    👤+ Přidat
                  </button>
                  <button
                    type="button"
                    class="ts-btn ts-btn--ghost ts-personQuickBtn ts-personQuickBtn--dismiss"
                    :disabled="peopleBusy"
                    title="Skrýt z tohoto seznamu"
                    @click="dismissPeopleBubble(p.userId)"
                  >
                    ❌
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>
        <!-- /TM_SOCIAL_PEOPLE_BUBBLES_V1 -->
        <!-- TM_SOCIAL_MODULESTRIP_V1: quick modules (Funnely + Flixy) -->
        <section class="ts-card ts-card--modules" data-tm-modulestrip-v1="1">
          <header class="ts-card__head ts-card__head--row">
            <h2>⚡ {{ socialRawT("Rychlé moduly") }}</h2>
            <div class="ts-card__headRight">
              <span class="ts-muted">{{ socialT("social.modules.creatorCampaignsVideos", "Creator → tvorba kampaní & videí") }}</span>
            </div>
          </header>

          <div class="ts-modgrid">
            <button
              type="button"
              class="ts-modcard"
              @click="goToFunnels()"
              data-tm-modcard-funnely-v1="1"
            >
              <div class="ts-modcard__icon" aria-hidden="true">🧩</div>
              <div class="ts-modcard__body">
                <div class="ts-modcard__title">Funnely</div>
                <div class="ts-modcard__sub">
                  Stránky, kroky, upsell/downsell, A/B
                </div>
              </div>
              <div class="ts-modcard__cta" aria-hidden="true">›</div>
            </button>

            <button
              type="button"
              class="ts-modcard"
              @click="goToFlixy()"
              data-tm-modcard-flixy-v1="1"
            >
              <div class="ts-modcard__icon" aria-hidden="true">🎬</div>
              <div class="ts-modcard__body">
                <div class="ts-modcard__title">Reels</div>
                <div class="ts-modcard__sub">
                  Klip, editace, publikace, napojení na prodej
                </div>
              </div>
              <div class="ts-modcard__cta" aria-hidden="true">›</div>
            </button>

            <RouterLink
              class="ts-modcard"
              to="/kurzy"
              data-tm-courses-module-card-v3="1"
            >
              <div class="ts-modcard__icon" aria-hidden="true">🎓</div>
              <div class="ts-modcard__body">
                <div class="ts-modcard__title">Kurzy a školení</div>
                <div class="ts-modcard__sub">
                  Online kurzy, firemní akademie, lekce a vzdělávání
                </div>
              </div>
              <div class="ts-modcard__cta" aria-hidden="true">›</div>
            </RouterLink>
          </div>
        </section>

        <!-- Composer (nový příspěvek) -->
        <section class="ts-composerPanel" data-tm-social-composer-v2="1">
          <header class="ts-composerPanel__head">
            <div class="ts-composer__avatar">
              <img
                v-if="currentUserAvatarUrl"
                :src="currentUserAvatarUrl"
                alt=""
                class="ts-composer__avatar-img"
              />
              <span v-else-if="userInitials">{{ userInitials }}</span>
              <span v-else>✍</span>
            </div>

            <div class="ts-composerPanel__prompt">
              <p class="ts-composerPanel__title">{{ socialRawT("Sdílej myšlenku") }}</p>
              <!-- TM_SOCIAL_COMPOSER_UX_V2 -->
              <input
                v-model="composerMediaUrl"
                type="url"
                class="ts-composer__input"
                :placeholder="socialT('social.composer.urlPlaceholder', '🔗 Vložit URL příspěvku, obrázku nebo videa')"
                style="margin-top: 8px"
              />
            </div>
          </header>

          <div class="ts-composerPanel__body">
            <textarea
              ref="composerTextareaRef"
              v-model="composerText"
              class="ts-composer__input"
              rows="3"
              :placeholder="
                isAuthenticated
                  ? socialT('social.composer.placeholder', 'Sdílej myšlenku...')
                  : socialRawT('Pro sdílení příspěvků se nejdříve přihlas.')
              "
            />
            <input
              ref="composerFileInput"
              type="file"
              class="ts-hiddenInput"
              data-tm-social-composer-filepick-v4="1"
              :accept="composerFileAccept"
              @change="onComposerFileChange"
              style="display: none"
            />
          </div>

          <footer class="ts-composerPanel__footer">
            <div class="ts-composerPanel__actions">
              <button
                v-for="type in composerTypes"
                :key="type.id"
                type="button"
                class="ts-composerAction"
                :class="{ 'is-active': composerType === type.id }"
                @click="onComposerTypeClick(type)"
              >
                <span class="ts-composerAction__emoji">{{ type.icon }}</span>
                <span>{{ type.label }}</span>
              </button>
              <button
                type="button"
                class="ts-btn ts-btn--ghost ts-btn--tiny ts-emojiBtn ts-emojiBtn--composer"
                @click="openEmojiPicker('composer', $event)"
                :title="socialRawT('Vložit emoji')"
              >
                😊 Emoji
              </button>
              <select
                v-model="composerVisibility"
                class="ts-composer__input"
                :aria-label="socialRawT('Viditelnost příspěvku')"
                style="
                  width: auto;
                  min-width: 152px;
                  margin-left: 8px;
                  padding: 10px 12px;
                "
              >
                <option value="public">🌍 {{ socialRawT('Veřejný') }}</option>
                <option value="followers">👥 {{ socialT('social.visibility.followers', 'Followers') }}</option>
                <option value="friends">🤝 {{ socialRawT('Přátelé') }}</option>
                <option value="private">🔒 {{ socialRawT('Soukromý') }}</option>
                <option value="unlisted">🔗 {{ socialRawT('Neveřejný odkaz') }}</option>
              </select>
            </div>

            <button
              type="button"
              class="ts-btn ts-btn--primary"
              :disabled="isPublishing || composerUploadBusy"
              @click="simulatePost"
            >
              <span v-if="isPublishing">⏳ {{ socialT('social.composer.publishing', 'Publikuji…') }}</span>
              <span v-else>🚀 {{ socialRawT('Sdílet') }}</span>
            </button>
          </footer>
        </section>

        <!-- Feed – příspěvky -->
        <section class="ts-card ts-card--feed">
          <p v-if="isLoadingFeed" class="ts-feedstatus">
            {{ socialRawT("Načítám sociální feed…") }}
          </p>

          <p v-else-if="feedError" class="ts-feedstatus ts-feedstatus--error">
            {{ feedError }}
          </p>

          <template v-else>
            <!-- TM_FIX_STRAY_VFOR_TEMPLATEWRAP_V1 -->
            <!-- TM_SOCIAL_LATEST_MARKET_TEMPLATE_V1 -->

            <article
              v-for="post in filteredFeed"
              :key="post.id"
              class="ts-post"
            >
              <header class="ts-post__head">
                <div
                  class="ts-post__avatar ts-post__avatar--clickable"
                  role="button"
                  tabindex="0"
                  @click="openPostCreator(post)"
                  @keydown.enter.prevent="openPostCreator(post)"
                  @keydown.space.prevent="openPostCreator(post)"
                >
                  <img
                    v-if="postAvatarUrl(post)"
                    :src="postAvatarUrl(post)"
                    alt=""
                    class="ts-post__avatarImg"
                  />
                  <span v-else>{{
                    (
                      post.creatorName ||
                      post.author ||
                      post.creatorHandle ||
                      post.authorHandle ||
                      "U"
                    )
                      .slice(0, 2)
                      .toUpperCase()
                  }}</span>
                </div>
                <div class="ts-post__meta">
                  <button
                    type="button"
                    class="ts-post__author ts-post__author--link"
                    @click="openPostCreator(post)"
                    data-tm-social-author-clickable-v1="1"
                  >
                    <span class="ts-post__authorName">{{
                      post.creatorName || post.author || "Uživatel Trezzo"
                    }}</span>
                    <span
                      v-if="post.creatorHandle || post.authorHandle"
                      class="ts-post__handle"
                    >
                      @{{ post.creatorHandle || post.authorHandle }}
                    </span>
                    <span
                      class="ts-post__badge ts-post__badge--neutral"
                      aria-hidden="true"
                      >{{
                        post.type === "marketplace"
                          ? "🛒"
                          : post.type === "digital"
                            ? "📦"
                            : ""
                      }}</span
                    >
                  </button>
                  <div class="ts-post__sub">
                    {{ post.timeAgo }}
                    <span v-if="post.meta"> • {{ postMetaText(post) }}</span>
                  </div>
                </div>

                <div
                  class="ts-post__menuWrap"
                  data-tm="TM_SOCIAL_POST_ACTIONS_MENU_V9"
                >
                  <button
                    type="button"
                    class="ts-post__more"
                    @click.stop="togglePostMenu(post)"
                  >
                    ⋯
                  </button>

                  <div
                    v-if="isPostMenuOpen(post)"
                    class="ts-post__menu"
                    @click.stop
                  >
                    <template v-if="canManageSocialPost(post)">
                      <button
                        type="button"
                        class="ts-post__menuItem"
                        @click.stop="startEditPost(post)"
                      >
                        ✏️ Upravit
                      </button>
                      <button
                        type="button"
                        class="ts-post__menuItem ts-post__menuItem--danger"
                        @click.stop="removePost(post)"
                      >
                        🗑️ Smazat
                      </button>
                    </template>
                    <template v-else>
                      <button
                        type="button"
                        class="ts-post__menuItem"
                        @click.stop="
                          toast('Nahlášení / skrytí dopojíme v dalším kroku.')
                        "
                      >
                        🚩 Nahlásit
                      </button>
                    </template>
                  </div>
                </div>
              </header>

              <div
                class="ts-post__body"
                :class="{
                  'ts-post__body--clickable':
                    !!post.to || post.type === 'digital' || (post.type === 'auctions' || post.type === 'auction'),
                  'ts-post__body--marketplace': post.type === 'marketplace',
                }"
                @click="
                    post.type === 'marketplace'
                      ? null
                      : (post.type === 'auctions' || post.type === 'auction')
                        ? openAuctionFeedTarget(post)
                        : openFeedTarget(post)
                  "
              >
                <template
                  v-if="
                    post.type === 'marketplace' || (post.type === 'auctions' || post.type === 'auction') || isDigitalProductCard(post)
                  "
                >
                  <div
                    :class="
                      isDigitalProductCard(post)
                        ? 'ts-digitalLockedCard'
                        : (post.type === 'auctions' || post.type === 'auction')
                          ? 'ts-auctionFeed'
                          : 'ts-marketFeed'
                    "
                  >
                    <template v-if="isDigitalProductCard(post)">
                      <div class="ts-digitalLockedCard__body">
                        <div class="ts-digitalLockedCard__left">
                          <div class="ts-digitalLockedCard__authorMeta">
                            <div class="ts-digitalLockedCard__type">
                              📦 Digitální produkt
                            </div>
                          </div>

                          <h3 class="ts-digitalLockedCard__title">
                            {{
                              post.title ||
                              post.description ||
                              post.text ||
                              "Digitální produkt"
                            }}
                          </h3>

                          <div class="ts-digitalLockedCard__sub">
                            {{ post.typeLabel || "Digitální produkt" }}
                          </div>

                          <button
                            type="button"
                            class="ts-digitalLockedCard__cta"
                            @click.stop="(post.type === 'auctions' || post.type === 'auction') ? openAuctionFeedTarget(post) : openFeedTarget(post)"
                          >
                            📦 {{ post.ctaLabel || "Otevřít produkt" }}
                          </button>
                        </div>

                        <div
                          v-if="
                            isDigitalProductCard(post) ||
                            digitalLockedPreviewUrl(post) ||
                            digitalLockedPlayableUrl(post)
                          "
                          class="ts-digitalLockedCard__right"
                          @click.stop="(post.type === 'auctions' || post.type === 'auction') ? openAuctionFeedTarget(post) : openFeedTarget(post)"
                        >
                          <img
                            v-if="digitalLockedPreviewUrl(post)"
                            :src="digitalLockedPreviewUrl(post)"
                            alt=""
                            loading="lazy"
                            class="ts-digitalLockedCard__image"
                            draggable="false"
                          />
                          <div
                            v-else
                            class="ts-digitalLockedCard__image ts-digitalLockedCard__fallback"
                            :class="{
                              'ts-digitalLockedCard__fallback--ebook':
                                isCanvasEbookDigitalCard(post),
                            }"
                          >
                            <template v-if="isCanvasEbookDigitalCard(post)">
                              <!-- TM_CANVAS_EBOOK_SOCIAL_BOOK_MOCKUP_V1 -->
                              <div
                                class="ts-ebookMockup"
                                :aria-label="socialT('social.digitalBook', 'Digitální kniha')"
                              >
                                <div class="ts-ebookMockup__book">
                                  <div class="ts-ebookMockup__spine"></div>
                                  <div class="ts-ebookMockup__cover">
                                    <div class="ts-ebookMockup__badge">📘</div>
                                    <div class="ts-ebookMockup__eyebrow">
                                      Trezzo e-book
                                    </div>
                                    <div class="ts-ebookMockup__title">
                                      {{ post.title || "Digitální kniha" }}
                                    </div>
                                    <div class="ts-ebookMockup__author">
                                      {{
                                        post.author ||
                                        post.creatorName ||
                                        "Autor"
                                      }}
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  class="ts-digitalLockedCard__fallbackCta"
                                  @click.stop="(post.type === 'auctions' || post.type === 'auction') ? openAuctionFeedTarget(post) : openFeedTarget(post)"
                                >
                                  {{ canvasEbookOpenLabel(post) }}
                                </button>
                              </div>
                            </template>

                            <template v-else>
                              <div class="ts-digitalLockedCard__fallbackBadge">
                                📦
                              </div>
                              <div class="ts-digitalLockedCard__fallbackTitle">
                                Digitální produkt
                              </div>
                              <div class="ts-digitalLockedCard__fallbackSub">
                                Prodejní karta
                              </div>
                            </template>
                          </div>
                          <div
                            v-if="post.price != null"
                            class="ts-digitalLockedCard__priceBadge"
                          >
                            {{ post.price }} {{ post.currency || "CZK" }}
                          </div>
                        </div>
                      </div>
                    </template>

                    <template v-else>
                      <!-- TM_SOCIAL_AUCTION_CARD_REDESIGN_V4 -->
                      <template v-if="(post.type === 'auctions' || post.type === 'auction')">
                        <section class="ts-auctionFeed__card" @click.stop="openAuctionFeedTarget(post)">
                          <div class="ts-auctionFeed__media">
                            <img
                              v-if="getRenderedPostMedia(post).length"
                              :src="feedMediaPreviewUrl(getRenderedPostMedia(post)[0]) || feedMediaSrc(getRenderedPostMedia(post)[0])"
                              :alt="post.title || 'Aukce'"
                              loading="lazy"
                              draggable="false"
                            />
                            <div v-else class="ts-auctionFeed__fallback">🎯</div>
                            <div class="ts-auctionFeed__status">
                              <span>🎯 {{ socialT('social.auctions.bazaar', 'Aukce / bazar') }}</span>
                              <span v-if="post.highlight">{{ post.highlight }}</span>
                            </div>
                          </div>
                          <div class="ts-auctionFeed__body">
                            <div class="ts-auctionFeed__head">
                              <div>
                                <p class="ts-auctionFeed__kicker">{{ post.meta || post.typeLabel || "Aukce" }}</p>
                                <h3>{{ post.title || "Aukční položka" }}</h3>
                                <p v-if="post.description || post.text">{{ post.description || post.text }}</p>
                              </div>
                              <strong v-if="post.price != null">{{ post.price }} {{ post.currency || "CZK" }}</strong>
                            </div>
                            <div class="ts-auctionFeed__stats">
                              <div><span>{{ socialT('social.auctions.currentPrice', 'Aktuální cena') }}</span><strong>{{ post.price != null ? post.price + " " + (post.currency || "CZK") : socialT('social.auctions.byAuction', 'Dle aukce') }}</strong></div>
                              <div><span>{{ socialT('social.auctions.bids', 'Příhozy') }}</span><strong>{{ post.bidsCount || post.bidCount || "0" }}</strong></div>
                              <div><span>{{ socialT('social.auctions.seller', 'Prodejce') }}</span><strong>{{ post.sellerName || post.author || socialT('social.user.trezzoUser', 'Trezzo uživatel') }}</strong></div>
                            </div>
                            <div class="ts-auctionFeed__actions">
                              <span>{{ post.location || post.city || "Česká republika" }}</span>
                              <button type="button" @click.stop="openAuctionFeedTarget(post)">{{ post.ctaLabel || "Přihodit nebo koupit hned" }}</button>
                            </div>
                          </div>
                        </section>
                      </template>
                      <template v-else>
                      <div
                        v-if="getRenderedPostMedia(post).length"
                        class="ts-post__media ts-post__media--marketplace"
                        @click.stop
                      >
                        <button
                          v-if="getRenderedPostMedia(post).length > 1"
                          type="button"
                          class="ts-mediaNav ts-mediaNav--prev"
                          :aria-label="socialT('social.media.previous', 'Předchozí médium')"
                          @click.stop="scrollFeedMedia(post, -1)"
                        >
                          ‹
                        </button>

                        <div
                          class="ts-media__track ts-media__track--marketplace"
                          role="group"
                          :aria-label="socialT('social.media.productMedia', 'Média produktu')"
                          :ref="(el) => onFeedMediaTrackRef(post, el)"
                          @scroll.passive="onFeedMediaTrackScroll(post)"
                          @click.stop
                        >
                          <div
                            v-for="(u, idx) in getRenderedPostMedia(post)"
                            :key="String(post.id) + '_m_' + idx"
                            class="ts-media__item ts-media__item--marketplace"
                          >
                            <video
                              v-if="
                                idx ===
                                  (activeIndexByPost[String(post.id)] || 0) &&
                                feedMediaDirectPlayableUrl(u)
                              "
                              :src="feedMediaDirectPlayableUrl(u)"
                              :poster="feedMediaPreviewUrl(u) || ''"
                              class="ts-media__img ts-media__video ts-media__img--marketplace"
                              playsinline
                              controls
                              preload="metadata"
                              @click.stop
                            ></video>

                            <iframe
                              v-else-if="
                                idx ===
                                  (activeIndexByPost[String(post.id)] || 0) &&
                                feedMediaEmbedUrl(u)
                              "
                              :src="feedMediaEmbedUrl(u)"
                              class="ts-media__img ts-media__video ts-media__img--marketplace"
                              frameborder="0"
                              allow="
                                accelerometer;
                                autoplay;
                                clipboard-write;
                                encrypted-media;
                                gyroscope;
                                picture-in-picture;
                                web-share;
                              "
                              allowfullscreen
                              referrerpolicy="strict-origin-when-cross-origin"
                              :title="socialT('social.media.videoPreview', 'Video preview')"
                              @click.stop
                            ></iframe>

                            <img
                              v-else
                              :src="feedMediaPreviewUrl(u) || feedMediaSrc(u)"
                              alt=""
                              loading="lazy"
                              class="ts-media__img ts-media__img--marketplace"
                              @click.stop
                              draggable="false"
                            />
                          </div>
                        </div>

                        <button
                          v-if="getRenderedPostMedia(post).length > 1"
                          type="button"
                          class="ts-mediaNav ts-mediaNav--next"
                          :aria-label="socialT('social.media.next', 'Další médium')"
                          @click.stop="scrollFeedMedia(post, 1)"
                        >
                          ›
                        </button>

                        <div
                          v-if="getRenderedPostMedia(post).length > 1"
                          class="ts-media__dots ts-media__dots--marketplace"
                          aria-hidden="true"
                        >
                          <span
                            v-for="(u, idx) in getRenderedPostMedia(post)"
                            :key="String(post.id) + '_d_' + idx"
                            class="ts-media__dot"
                            :class="{
                              'is-active':
                                (activeIndexByPost[String(post.id)] || 0) ===
                                idx,
                            }"
                          ></span>
                        </div>

                        <div
                          v-if="isDigitalVideoCard(post)"
                          class="ts-digitalFeed__badges"
                        >
                          <div class="ts-digitalFeed__type">
                            🎬 Video produkt
                          </div>
                          <div
                            v-if="post.price != null"
                            class="ts-digitalFeed__priceBadge"
                          >
                            {{ post.price }} {{ post.currency || "CZK" }}
                          </div>
                        </div>
                      </div>

                      <div class="ts-marketFeed__body">
                        <div class="ts-marketFeed__top">
                          <div class="ts-marketFeed__titleWrap">
                            <h3 class="ts-marketFeed__title">
                              {{
                                post.title ||
                                (isDigitalProductCard(post)
                                  ? "Digitální produkt"
                                  : "Marketplace inzerát")
                              }}
                            </h3>

                            <div
                              v-if="
                                post.city || post.location || post.categorySlug
                              "
                              class="ts-marketFeed__meta"
                            >
                              <span v-if="post.city || post.location">
                                {{ post.city || post.location }}
                              </span>
                              <span
                                v-if="
                                  (post.city || post.location) &&
                                  post.categorySlug
                                "
                                >•</span
                              >
                              <span v-if="post.categorySlug">
                                {{ post.categorySlug }}
                              </span>
                            </div>
                          </div>

                          <div
                            v-if="
                              post.price != null && !isDigitalProductCard(post)
                            "
                            class="ts-marketFeed__price"
                          >
                            {{ post.price }} {{ post.currency || "CZK" }}
                          </div>
                        </div>

                        <div
                          v-if="post.description || post.text"
                          class="ts-marketFeed__desc"
                        >
                          {{ post.description || post.text }}
                        </div>
                      </div>
                      </template>
                    </template>
                  </div>
                </template>

                <template v-else>
                  <!-- TM_SOCIAL_FEED_MEDIA_CAROUSEL_V2: IG-like media carousel (scroll-snap) -->
                  <div
                    v-if="post.media && post.media.length"
                    class="ts-post__media"
                    @click.stop
                  >
                    <div
                      class="ts-media__track"
                      role="group"
                      :aria-label="socialT('social.media.postMedia', 'Média příspěvku')"
                      :ref="(el) => onFeedMediaTrackRef(post, el)"
                      @scroll.passive="onFeedMediaTrackScroll(post)"
                    >
                      <div
                        v-for="(u, idx) in getRenderedPostMedia(post)"
                        :key="String(post.id) + '_m_' + idx"
                        class="ts-media__item"
                      >
                        <video
                          v-if="
                            idx === (activeIndexByPost[String(post.id)] || 0) &&
                            feedMediaDirectPlayableUrl(u)
                          "
                          :src="feedMediaDirectPlayableUrl(u)"
                          :poster="feedMediaPreviewUrl(u) || ''"
                          class="ts-media__img ts-media__video"
                          playsinline
                          controls
                          preload="metadata"
                        ></video>

                        <iframe
                          v-else-if="
                            idx === (activeIndexByPost[String(post.id)] || 0) &&
                            feedMediaEmbedUrl(u)
                          "
                          :src="feedMediaEmbedUrl(u)"
                          class="ts-media__img ts-media__video"
                          frameborder="0"
                          allow="
                            accelerometer;
                            autoplay;
                            clipboard-write;
                            encrypted-media;
                            gyroscope;
                            picture-in-picture;
                            web-share;
                          "
                          allowfullscreen
                          referrerpolicy="strict-origin-when-cross-origin"
                          :title="socialT('social.media.videoPreview', 'Video preview')"
                        ></iframe>

                        <img
                          v-else
                          :src="feedMediaPreviewUrl(u) || feedMediaSrc(u)"
                          alt=""
                          loading="lazy"
                          class="ts-media__img"
                        />
                      </div>
                    </div>

                    <div
                      v-if="getRenderedPostMedia(post).length > 1"
                      class="ts-media__dots"
                      aria-hidden="true"
                    >
                      <span
                        v-for="(u, idx) in getRenderedPostMedia(post)"
                        :key="String(post.id) + '_d_' + idx"
                        class="ts-media__dot"
                        :class="{
                          'is-active':
                            (activeIndexByPost[String(post.id)] || 0) === idx,
                        }"
                      ></span>
                    </div>
                  </div>

                  <!-- TM_SOCIAL_FEED_MEDIA_CAROUSEL_V3_2_FIX_TEXT_INDENT -->

                  <div v-if="post.highlight" class="ts-post__highlight">
                    {{ post.highlight }}
                  </div>
                </template>
              </div>

              <div
                v-if="
                  !isPostEditing(post) &&
                  !isDigitalProductCard(post) &&
                  post.text &&
                  String(post.text).trim() &&
                  post.text !== 'Bez textu'
                "
                class="ts-post__caption"
                data-tm="TM_SOCIAL_CAPTION_UNDER_LIKES_V3"
              >
                {{ post.text }}
              </div>

              <footer class="ts-post__footer">
                <div class="ts-post__actions">
                  <button
                    type="button"
                    class="ts-postbtn"
                    :class="{ 'is-active': !!post.liked }"
                    @click.stop="toggleLike(post)"
                    :title="post.liked ? socialT('social.likes.remove', 'Odebrat like') : socialT('social.likes.like', 'To se mi líbí')"
                  >
                    <span class="ts-postbtn__icon">❤️</span>
                    <span
                      v-if="Number(post.likesCount || 0) > 0"
                      class="ts-postbtn__count"
                    >
                      {{ Number(post.likesCount || 0) }}
                    </span>
                  </button>
                  <button
                    type="button"
                    class="ts-postbtn"
                    @click.stop="toggleComments(post)"
                  >
                    💬 {{ post.commentsCount || 0 }} komentářů
                  </button>
                  <button
                    type="button"
                    class="ts-postbtn"
                    @click="
                      toast('Sdílení může propojit feed s Flixy / kampaněmi.')
                    "
                  >
                    🔁 Sdílet
                  </button>

                  <div
                    v-if="Number(post.likesCount || 0) > 0"
                    class="ts-post__likesMeta ts-post__likesMeta--inline"
                    data-tm="TM_SOCIAL_LIKES_INLINE_BUBBLES_V2"
                    @click.stop="openLikes(post)"
                    role="button"
                    tabindex="0"
                    @keydown.enter.prevent="openLikes(post)"
                    @keydown.space.prevent="openLikes(post)"
                  >
                    <div class="ts-post__likesBubbles">
                      <template
                        v-for="(u, idx) in likePreviewUsers(post)"
                        :key="String(u?.id || u?.userId || u?.user?.id || idx)"
                      >
                        <img
                          v-if="likeUserAvatar(u)"
                          :src="likeUserAvatar(u)"
                          class="ts-post__likesBubble"
                          alt=""
                        />
                        <span
                          v-else
                          class="ts-post__likesBubble ts-post__likesBubble--fallback"
                        >
                          {{ likeUserInitial(u) }}
                        </span>
                      </template>
                    </div>

                    <div class="ts-post__likesText">
                      <template v-if="likePreviewUsers(post).length === 1">
                        <strong>{{
                          likeUserName(likePreviewUsers(post)[0])
                        }}</strong>
                      </template>
                      <template v-else-if="likePreviewUsers(post).length >= 2">
                        <strong>{{
                          likeUserName(likePreviewUsers(post)[0])
                        }}</strong>
                        <span>
                          a
                          {{ Math.max(0, Number(post.likesCount || 0) - 1) }}
                          další
                        </span>
                      </template>
                    </div>
                  </div>
                </div>

                <div
                  v-if="
                    post.to ||
                    post.type === 'digital' ||
                    post.type === 'marketplace' ||
                    (post.type === 'auctions' || post.type === 'auction')
                  "
                  class="ts-post__cta"
                >
                  <button
                    type="button"
                    class="ts-btn ts-btn--ghost ts-btn--tiny"
                    :class="{ 'ts-btn--digitalCta': isDigitalVideoCard(post) }"
                    @click.stop="(post.type === 'auctions' || post.type === 'auction') ? openAuctionFeedTarget(post) : openFeedTarget(post)"
                  >
                    {{
                      isDigitalVideoCard(post)
                        ? post.ctaLabel || "🎬 Otevřít produkt"
                        : post.ctaLabel || "Otevřít detail"
                    }}
                  </button>
                </div>
              </footer>

              <div
                v-if="isPostEditing(post)"
                class="ts-post__editBox"
                data-tm="TM_SOCIAL_POST_EDIT_BOX_V9"
              >
                <textarea
                  v-model="editingPostText"
                  class="ts-post__editTextarea"
                  rows="4"
                  :placeholder="socialT('social.post.editCaption', 'Uprav popisek příspěvku…')"
                />
                <div class="ts-post__editActions">
                  <button
                    type="button"
                    class="ts-btn ts-btn--ghost ts-btn--tiny"
                    :class="{ 'ts-btn--digitalCta': isDigitalVideoCard(post) }"
                    @click.stop="cancelEditPost()"
                  >
                    Zrušit
                  </button>
                  <button
                    type="button"
                    class="ts-btn ts-btn--primary ts-btn--tiny"
                    @click.stop="saveEditPost(post)"
                  >
                    Uložit
                  </button>
                </div>
              </div>
              <!-- COMMENTS -->

              <div
                v-if="post.showComments"
                class="ts-post__comments"
                data-tm="TM_SOCIAL_COMMENTS_V1"
              >
                <div class="ts-comments__list">
                  <div v-if="post.commentsLoading" class="ts-comments__loading">
                    Načítám komentáře…
                  </div>

                  <div v-else>
                    <div
                      v-for="c in post.comments"
                      :key="getMiniConversationId(c) || c.id"
                      class="ts-comment"
                    >
                      <img
                        v-if="c.avatarUrl"
                        :src="c.avatarUrl"
                        class="ts-comment__avatar"
                      />

                      <div class="ts-comment__body">
                        <div class="ts-comment__authorRow">
                          <div class="ts-comment__authorMeta">
                            <div class="ts-comment__author">
                              {{ c.author || c.creatorName || "Uživatel" }}
                            </div>

                            <div v-if="c.editedAt" class="ts-comment__edited">
                              upraveno
                            </div>
                          </div>

                          <div class="ts-comment__actions">
                            <button
                              type="button"
                              class="ts-comment__action"
                              :class="{ 'is-active': !!c.liked }"
                              @click="toggleCommentLike(c)"
                              :title="
                                c.liked ? 'Odebrat like' : 'To se mi líbí'
                              "
                            >
                              ❤️ {{ c.likesCount || 0 }}
                            </button>

                            <button
                              v-if="c.likesCount > 0"
                              type="button"
                              class="ts-comment__action"
                              @click="openCommentLikes(c)"
                              :title="socialT('social.likes.showPeople', 'Zobrazit, komu se líbí')"
                            >
                              👥
                            </button>

                            <template v-if="c.isOwnComment">
                              <button
                                type="button"
                                class="ts-comment__action"
                                @click="startEditComment(c)"
                                :title="socialT('social.comments.edit', 'Upravit komentář')"
                              >
                                ✏️ Upravit
                              </button>

                              <button
                                type="button"
                                class="ts-comment__action ts-comment__action--danger"
                                @click="deleteComment(post, c)"
                                :title="socialT('social.comments.delete', 'Smazat komentář')"
                              >
                                🗑 Smazat
                              </button>
                            </template>
                          </div>
                        </div>

                        <template v-if="c.editing">
                          <div class="ts-comment__editBox">
                            <textarea
                              :ref="(el) => setCommentEditRef(c.id, el)"
                              v-model="c.editText"
                              class="ts-comment__textarea"
                              rows="2"
                            ></textarea>
                            <div class="ts-comment__editTools">
                              <button
                                type="button"
                                class="ts-btn ts-btn--tiny ts-btn--ghost ts-emojiBtn"
                                @click="
                                  openEmojiPicker('comment-edit', $event, {
                                    commentId: c.id,
                                  })
                                "
                                :title="socialRawT('Vložit emoji')"
                              >
                                😊
                              </button>
                            </div>
                            <div class="ts-comment__editActions">
                              <button
                                type="button"
                                class="ts-btn ts-btn--tiny ts-btn--primary"
                                @click="saveComment(post, c)"
                              >
                                💾 Uložit
                              </button>

                              <button
                                type="button"
                                class="ts-btn ts-btn--tiny"
                                @click="cancelEditComment(c)"
                              >
                                Zrušit
                              </button>
                            </div>
                          </div>
                        </template>

                        <div v-else class="ts-comment__text">
                          {{ c.text }}
                        </div>
                      </div>
                    </div>

                    <div
                      v-if="!post.comments?.length"
                      class="ts-comments__empty"
                    >
                      Zatím žádné komentáře.
                    </div>
                  </div>

                  <div class="ts-comment__form">
                    <button
                      type="button"
                      class="ts-btn ts-btn--tiny ts-btn--ghost ts-emojiBtn ts-emojiBtn--inline"
                      @click="
                        openEmojiPicker('comment', $event, { postId: post.id })
                      "
                      :title="socialRawT('Vložit emoji')"
                    >
                      😊
                    </button>

                    <input
                      :ref="(el) => setCommentInputRef(post.id, el)"
                      v-model="post.newComment"
                      class="ts-comment__input"
                      :placeholder="socialT('social.comments.placeholder', 'Napiš komentář…')"
                      @keydown.enter="sendComment(post)"
                    />

                    <button
                      class="ts-btn ts-btn--tiny ts-btn--primary"
                      @click="sendComment(post)"
                    >
                      Odeslat
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </template>

          <p v-if="!isLoadingFeed && !filteredFeed.length" class="ts-empty">
            V tomhle filtru zatím nic není. Zkus jinou kategorii nebo sdílej
            první příspěvek. 😊
          </p>
        </section>
      </section>

      <!-- ================================================================
             RIGHT COLUMN – Aktivita, doporučení z kategorií
        ================================================================= -->
      <aside class="ts-col ts-col--right">
        <!-- Co se teď děje -->
        <section class="ts-card ts-card--activity">
          <header class="ts-card__head">
            <h2>📈 {{ socialT('social.now.title', 'Co se teď děje') }}</h2>
            <p class="ts-card__desc">
              Shrnutí toho, co se děje napříč Trezzo – digitál, marketplace,
              práce, messenger.
            </p>
          </header>

          <ul class="ts-activity">
            <li v-for="a in activity" :key="a.id" class="ts-activity__item">
              <span class="ts-activity__emoji">
                {{ a.icon }}
              </span>
              <div class="ts-activity__body">
                <div class="ts-activity__text">
                  {{ a.text }}
                </div>
                <div class="ts-activity__meta">
                  {{ a.meta }}
                </div>
              </div>
            </li>
          </ul>
        </section>

        <!-- 🏠 Marketplace (kategorie) -->
        <section class="ts-card ts-card--miniMsg">
          <header class="ts-card__head ts-card__head--row">
            <h2>💬 {{ socialT('nav.messenger', 'Messenger') }}</h2>
            <button
              type="button"
              class="ts-btn ts-btn--subtle ts-btn--tiny"
              @click="goToMessenger()"
              :title="socialT('social.messenger.open', 'Otevřít Messenger')"
            >
              Otevřít
            </button>
          </header>

          <div class="ts-miniMsg__body">
            <p class="ts-card__desc">
              Rychlý přehled posledních konverzací (mini panel jako FB).
            </p>

            <ul v-if="miniConversations.length" class="ts-miniMsg__list">
              <li
                v-for="c in miniConversations"
                :key="getMiniConversationId(c) || c.id"
                class="ts-miniMsg__item"
              >
                <button
                  type="button"
                  class="ts-miniMsg__btn"
                  @click="openConversationThread(c.id)"
                >
                  <span class="ts-miniMsg__avatar" aria-hidden="true">
                    <img
                      v-if="miniMsgAvatarUrl(c)"
                      :src="miniMsgAvatarUrl(c)"
                      alt=""
                      class="ts-miniMsg__avatarImg"
                    />
                    <span v-else>{{ c.avatar }}</span>
                  </span>
                  <span class="ts-miniMsg__text">
                    <strong class="ts-miniMsg__name">{{ c.name }}</strong>
                    <span class="ts-miniMsg__snippet">{{ c.snippet }}</span>
                  </span>
                  <span class="ts-miniMsg__meta">
                    <span class="ts-miniMsg__time">{{ c.time }}</span>
                    <span v-if="c.unread" class="ts-miniMsg__badge">{{
                      c.unread
                    }}</span>
                  </span>
                </button>
              </li>
            </ul>

            <p v-else class="ts-empty">
              Zatím žádné konverzace. Jakmile ti někdo napíše, uvidíš to tady.
              🙂
            </p>
          </div>
        </section>
      </aside>
    </main>

    <!-- =========================================================================
           TM_TS_RIGHT_RAIL_V2
           Floating right rail (desktop)
           ========================================================================= -->
    <nav
      v-if="isAuthenticated"
      class="ts-rightRail"
      :aria-label="socialT('social.quickNav', 'Rychlá navigace')"
    >
      <button
        type="button"
        class="ts-rightRail__item is-active"
        @click="setFilter('all')"
        :aria-label="socialT('nav.home', 'Domů')"
        :title="socialT('nav.home', 'Domů')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">⌂</span>
        <span class="ts-rightRail__txt">{{ socialT('nav.home', 'Domů') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        @click="goToFlixy()"
        aria-label="Flixy"
        title="Flixy"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">▷</span>
        <span class="ts-rightRail__txt">{{ socialT('nav.reels', 'Reels') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        @click="goToMessenger()"
        :aria-label="socialT('nav.messages', 'Zprávy')"
        :title="socialT('nav.messages', 'Zprávy')"
      >
        <span class="ts-rightRail__icoWrap">
          <span class="ts-rightRail__ico" aria-hidden="true">✉</span>
          <span
            v-if="miniConversations.some((c) => Number(c.unread || 0) > 0)"
            class="ts-rightRail__badge"
            aria-hidden="true"
            >{{
              miniConversations.reduce((n, c) => n + Number(c.unread || 0), 0)
            }}</span
          >
        </span>
        <span class="ts-rightRail__txt">{{ socialT('nav.messages', 'Zprávy') }}</span>
      </button>

      <!-- TM_SOCIAL_CALLS_RAIL_ITEM_V3 -->
      <button
        type="button"
        class="ts-rightRail__item"
        @click="goToCalls()"
        :aria-label="socialRawT('Hovory')"
        :title="socialRawT('Hovory')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">🎥</span>
        <span class="ts-rightRail__txt">{{ socialRawT('Hovory') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        @click="goToSearch()"
        :aria-label="socialRawT('Vyhledat')"
        :title="socialRawT('Vyhledat')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">⌕</span>
        <span class="ts-rightRail__txt">{{ socialRawT('Vyhledat') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        @click="goToNotifications()"
        :aria-label="socialRawT('Upozornění')"
        :title="socialRawT('Upozornění')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">♡</span>
        <span class="ts-rightRail__txt">{{ socialRawT('Upozornění') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        :class="{ 'is-active': isPeopleDockOpen }"
        @click="togglePeopleDockPanel()"
        :aria-label="socialRawT('Lidé pro tebe')"
        :title="socialRawT('Lidé pro tebe')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">🫶</span>
        <span class="ts-rightRail__txt">{{ socialT('social.people.short', 'Lidé') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightRail__item"
        :class="{ 'is-active': isCreateHubOpen }"
        @click="toggleCreateHub()"
        :aria-label="socialT('social.create', 'Vytvořit')"
        :title="socialT('social.create', 'Vytvořit')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">＋</span>
        <span class="ts-rightRail__txt">{{ socialT('social.create', 'Vytvořit') }}</span>
      </button>

      <RouterLink
        class="ts-rightRail__item ts-rightRail__item--link"
        :to="{ name: 'CreatorProfileMe' }"
        :aria-label="socialT('nav.profile', 'Profil')"
        :title="socialT('nav.profile', 'Profil')"
      >
        <span class="ts-rightRail__avatar" aria-hidden="true">
          <img
            v-if="currentUserAvatarUrl"
            :src="currentUserAvatarUrl"
            alt=""
            class="ts-rightRail__avatarImg"
          />
          <span v-else>{{ userInitials }}</span>
        </span>
        <span class="ts-rightRail__txt">{{ socialT('nav.profile', 'Profil') }}</span>
      </RouterLink>

      <button
        type="button"
        class="ts-rightRail__item"
        @click="toast('Další sekce navážeš do rozbalovacího menu.')"
        :aria-label="socialT('common.more', 'Více')"
        :title="socialT('common.more', 'Více')"
      >
        <span class="ts-rightRail__ico" aria-hidden="true">☰</span>
        <span class="ts-rightRail__txt">{{ socialT('common.more', 'Více') }}</span>
      </button>
    </nav>
    <aside
      v-if="isAuthenticated && isCreateHubOpen"
      class="ts-createHubPanel"
      data-tm-social-createhub-panel="1"
    >
      <div class="ts-createHubPanel__head">
        <div class="ts-createHubPanel__title">✨ {{ socialT('social.create', 'Vytvořit') }}</div>
        <button
          type="button"
          class="ts-createHubPanel__close"
          @click="isCreateHubOpen = false"
          :aria-label="socialT('social.create.closePanel', 'Zavřít panel vytvořit')"
          :title="socialRawT('Zavřít')"
        >
          ✕
        </button>
      </div>

      <div class="ts-createHubPanel__list">
        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="focusComposer()"
        >
          <span class="ts-createHubPanel__emoji">✍️</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.post', 'Příspěvek') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToStoryCreate()"
        >
          <span class="ts-createHubPanel__emoji">✨</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.storyEditor', 'Story editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToFlixyEditor()"
        >
          <span class="ts-createHubPanel__emoji">🎬</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.flixyEditor', 'Flixy editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToFunnelBuilder()"
        >
          <span class="ts-createHubPanel__emoji">🧠</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.funnelEditor', 'Funnel editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToCanvasStudio()"
        >
          <span class="ts-createHubPanel__emoji">🎨</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.canvasStudio', 'Canvas studio') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToCanvasEditorDirect()"
        >
          <span class="ts-createHubPanel__emoji">🖼️</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.canvasEditor', 'Canvas editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToEbookEditor()"
        >
          <span class="ts-createHubPanel__emoji">📘</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.ebookEditor', 'E-book editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToAudioEditor()"
        >
          <span class="ts-createHubPanel__emoji">🎧</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.audioEditor', 'Audio editor') }}</span>
        </button>

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToCreatorStudioEditor()"
        >
          <span class="ts-createHubPanel__emoji">🛍️</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.create.creatorStudioEditor', 'Creator studio editor') }}</span>
        </button>

        <!-- TM_SOCIAL_CREATEHUB_AUCTION_CTA_V1 -->
        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToAuctionCreate()"
        >
          <span class="ts-createHubPanel__emoji">🎯</span>
          <span class="ts-createHubPanel__label">{{ socialT('social.auctions.bazaar', 'Aukce / Bazar') }}</span>
        </button>
        <!-- /TM_SOCIAL_CREATEHUB_AUCTION_CTA_V1 -->

        <button
          type="button"
          class="ts-createHubPanel__item"
          @click="goToAffiliate()"
        >
          <span class="ts-createHubPanel__emoji">🤝</span>
          <span class="ts-createHubPanel__label">Affiliate</span>
        </button>
      </div>
    </aside>
    <nav
      v-if="isAuthenticated"
      class="ts-rightEmojiDock"
      :aria-label="socialT('social.friendsAndRequests', 'Přátelé a žádosti')"
    >
      <button
        type="button"
        class="ts-rightEmojiDock__item ts-rightEmojiDock__item--notifications"
        @click="goToNotifications()"
        :aria-label="socialRawT('Upozornění')"
        :title="socialRawT('Upozornění')"
      >
        <span class="ts-rightEmojiDock__emoji" aria-hidden="true">🔔</span>
        <span class="ts-rightEmojiDock__label">{{ socialRawT('Upozornění') }}</span>
      </button>
      <button
        type="button"
        class="ts-rightEmojiDock__item ts-rightEmojiDock__item--friends"
        @click="openFriendsDock('friends')"
        :aria-label="socialRawT('Přátelé')"
        :title="socialRawT('Přátelé')"
      >
        <span class="ts-rightEmojiDock__emoji" aria-hidden="true">👥</span>
        <span class="ts-rightEmojiDock__label">{{ socialRawT('Přátelé') }}</span>
      </button>

      <button
        type="button"
        class="ts-rightEmojiDock__item ts-rightEmojiDock__item--requests"
        @click="openFriendsDock('requests')"
        :aria-label="socialT('social.friendRequests', 'Žádosti o přátelství')"
        :title="socialT('social.friendRequests', 'Žádosti o přátelství')"
      >
        <span class="ts-rightEmojiDock__emoji" aria-hidden="true">💌</span>
        <span class="ts-rightEmojiDock__label">{{ socialT('social.requests', 'Žádosti') }}</span>
      </button>
      <div
        v-if="isAuthenticated && isFriendsDockOpen"
        class="ts-friendsDockPanel"
        data-tm-friends-dock-panel="1"
      >
        <button
          type="button"
          class="ts-friendsDockPanel__close"
          @click="
            isFriendsDockOpen = false;
            activeFriendsDockTab = '';
          "
          :aria-label="socialT('social.closeFriendsPanel', 'Zavřít panel přátel')"
          :title="socialRawT('Zavřít')"
        >
          ✕
        </button>
        <FriendsPanel />
      </div>
      <button
        type="button"
        class="ts-rightEmojiDock__item ts-rightEmojiDock__item--people"
        @click="togglePeopleDockPanel()"
        :aria-label="socialRawT('Lidé pro tebe')"
        :title="socialRawT('Lidé pro tebe')"
      >
        <span class="ts-rightEmojiDock__emoji" aria-hidden="true">🫶</span>
        <span class="ts-rightEmojiDock__label">{{ socialT('social.people.short', 'Lidé') }}</span>
      </button>
    </nav>
    <!-- =====================================================================
           TOAST – inline info
      ====================================================================== -->

    <!-- =====================================================================
           TM_SOCIAL_FLOATCHAT_TEMPLATE_V1
           Floating messenger window (bottom-right)
      ====================================================================== -->

    <transition name="ts-toast">
      <button
        v-if="false && isAuthenticated && !isChatDockOpen && miniIncomingBubble"
        type="button"
        class="ts-miniIncoming ts-miniIncoming--avatarOnly"
        @click="openMiniIncomingBubbleThread()"
        :title="miniIncomingBubble.name || 'Zpráva'"
        :aria-label="socialT('social.messages.openNew', 'Otevřít novou zprávu')"
      >
        <span class="ts-miniIncoming__avatar" aria-hidden="true">
          <img
            v-if="miniIncomingBubble.avatarUrl"
            :src="miniIncomingBubble.avatarUrl"
            alt=""
            class="ts-miniIncoming__avatarImg"
          />
          <span v-else>{{ miniIncomingBubble.avatar }}</span>

          <span
            v-if="Number(miniIncomingBubble.unread || 0) > 0"
            class="ts-miniIncoming__badge ts-miniIncoming__badge--avatar"
            aria-hidden="true"
            >{{ miniIncomingBubble.unread }}</span
          >
        </span>
      </button>
    </transition>

    <button
      v-if="false && isAuthenticated && !isChatDockOpen"
      type="button"
      class="ts-floatChat__fab ts-floatChat__fab--pill"
      @click="
        isChatDockOpen = true;
        closeMiniIncomingBubble();
        loadMiniConversations();
      "
      :aria-label="socialT('social.messages.open', 'Otevřít zprávy')"
      :title="socialT('social.messages.open', 'Otevřít zprávy')"
    >
      <span class="ts-floatChat__fabIcon" aria-hidden="true">💬</span>
      <span class="ts-floatChat__fabText">{{ socialT('nav.messages', 'Zprávy') }}</span>
      <span
        v-if="miniConversations.some((c) => Number(c.unread || 0) > 0)"
        class="ts-miniMsg__badge"
        style="margin-left: 8px"
        aria-hidden="true"
        >{{
          miniConversations.reduce((n, c) => n + Number(c.unread || 0), 0)
        }}</span
      >
      <span class="ts-floatChat__fabPeople" aria-hidden="true">
        <template
          v-for="(person, idx) in miniLauncherPeople"
          :key="person.id || idx"
        >
          <img
            v-if="person.avatarUrl"
            :src="person.avatarUrl"
            alt=""
            class="ts-floatChat__fabAvatarImg"
            :class="`ts-floatChat__fabAvatarImg--${idx + 1}`"
          />
          <span
            v-else
            class="ts-floatChat__fabPerson"
            :class="`ts-floatChat__fabPerson--${idx + 1}`"
          >
            {{ person.avatar }}
          </span>
        </template>
      </span>
    </button>

    <section
      v-if="false && isAuthenticated"
      class="ts-floatChat"
      :class="{ 'is-hidden': !isChatDockOpen }"
      role="dialog"
      :aria-label="socialT('nav.messenger', 'Messenger')"
    >
      <header class="ts-floatChat__head">
        <div class="ts-floatChat__title">
          <div class="ts-floatChat__badge">💬</div>
          <div class="ts-floatChat__meta">
            <strong>{{ socialT('nav.messenger', 'Messenger') }}</strong>
            <span>{{ socialT('social.messages.recent', 'Nedávné konverzace') }}</span>
          </div>
        </div>

        <div class="ts-floatChat__actions">
          <button
            type="button"
            class="ts-btn ts-btn--subtle ts-btn--tiny"
            @click="goToMessenger()"
            :title="socialT('social.messenger.openFull', 'Otevřít plný Messenger')"
          >
            Otevřít
          </button>
          <button
            type="button"
            class="ts-btn ts-btn--subtle ts-btn--tiny"
            @click="isChatDockOpen = false"
            :title="socialRawT('Zavřít')"
          >
            ✕
          </button>
        </div>
      </header>

      <div class="ts-floatChat__body">
        <!-- TM_FIX_REMOVE_DEAD_MESSENGERWINDOW_RENDER_IMPORT_V1: dead local MessengerWindow render removed -->

        <template>
          <p v-if="loadingMiniMsg" class="ts-feedstatus">{{ socialT('social.messages.loadingConversations', 'Načítám konverzace…') }}</p>

          <ul v-else-if="miniConversations.length" class="ts-miniMsg__list">
            <li
              v-for="c in miniConversations"
              :key="getMiniConversationId(c) || c.id"
              class="ts-miniMsg__item"
            >
              <button
                type="button"
                class="ts-miniMsg__btn"
                @click="
                  openMiniConversationThreadById(
                    getMiniConversationId(c) || c.id,
                  )
                "
              >
                <span class="ts-miniMsg__avatar" aria-hidden="true">
                  <img
                    v-if="miniMsgAvatarUrl(c)"
                    :src="miniMsgAvatarUrl(c)"
                    alt=""
                    class="ts-miniMsg__avatarImg"
                  />
                  <span v-else>{{ c.avatar }}</span>
                </span>
                <span class="ts-miniMsg__text">
                  <strong class="ts-miniMsg__name">{{ c.name }}</strong>
                  <span class="ts-miniMsg__snippet">{{ c.snippet }}</span>
                </span>
                <span class="ts-miniMsg__meta">
                  <span class="ts-miniMsg__time">{{ c.time }}</span>
                  <span v-if="c.unread" class="ts-miniMsg__badge">{{
                    c.unread
                  }}</span>
                </span>
              </button>
            </li>
          </ul>

          <p v-else class="ts-empty">
            Zatím žádné konverzace. Jakmile ti někdo napíše, uvidíš to tady. 🙂
          </p>
        </template>
      </div>
    </section>
    <div class="ts-legal-strip">
      <span>© 2026 TrezzoSocial / Trezzo. Všechna práva vyhrazena</span>
      <span class="ts-legal-links">
        <a href="/legal/privacy.html">GDPR</a>
        <a href="/legal/terms.html">Podmínky</a>
        <a href="/legal/cookies.html">Cookies</a>
      </span>
    </div>
    <transition name="ts-toast">
      <div v-if="toastMsg" class="ts-toast" role="status" aria-live="polite">
        {{ toastMsg }}
      </div>
    </transition>
    <!-- LIKES MODAL -->
    <div
      v-if="likesModalOpen"
      class="ts-likesModal"
      @click.self="likesModalOpen = false"
    >
      <div class="ts-likesCard">
        <div class="ts-likesHeader">
          <span>❤️ {{ likesList.length }} lajků</span>
          <button type="button" @click="likesModalOpen = false">✖</button>
        </div>

        <div class="ts-likesUsers">
          <div
            v-for="(u, idx) in likesList"
            :key="String(u?.id || u?.userId || u?.user?.id || idx)"
            class="ts-likesUser"
          >
            <img
              v-if="likeUserAvatar(u)"
              :src="likeUserAvatar(u)"
              class="ts-likesAvatar"
              alt=""
            />
            <div v-else class="ts-likesAvatar ts-likesAvatar--fallback">
              {{ likeUserInitial(u) }}
            </div>
            <span>{{ likeUserName(u) }}</span>
          </div>
        </div>
      </div>
    </div>
    <EmojiPicker
      :open="emojiPickerOpen"
      :x="emojiPickerX"
      :y="emojiPickerY"
      @close="closeEmojiPicker"
      @pick="onEmojiPick"
    />
  </section>
</template>

<script setup>
import { useTrezzoI18n } from "@/i18n";
import {
  computed,
  reactive,
  inject,
  onBeforeUnmount,
  onMounted,
  ref,
  unref,
  watch,
  watchEffect,
  nextTick,
} from "vue";
import MarketListingCard from "@/components/market/MarketListingCard.vue";
import { marketplaceApi } from "@/lib/api/marketplaceApi";
import { useCartStore } from "@/stores/cartStore";
import EmojiPicker from "../../components/ui/EmojiPicker.vue";

import { useRouter, useRoute } from "vue-router";
import FriendsPanel from "@/components/social/FriendsPanel.vue";

// TM_SOCIAL_FRIENDS_WIRE_V5
import { ROUTE_NAMES } from "@/router";
import { get, post } from "@/api/httpClient";

import { getCreatorOverlay } from "@/api/ssotClient.js";
const { t: uiT, tRaw: uiRawT } = useTrezzoI18n();

const router = useRouter();
const route = useRoute();
const logoutFn = inject("logout", null);
const topbarUserMenuOpen = ref(false);

// TM_SOCIAL_ROLE_PROFILE_CLICK_V1
function goRoleProfileFromHome() {
  try {
    topbarUserMenuOpen.value = false;
  } catch {}

  try {
    const rawType = String(
      currentUser.value?.accountType ||
        currentUser.value?.plan ||
        currentUser.value?.role ||
        "FREE",
    )
      .trim()
      .toUpperCase();

    if (rawType === "ADMIN") {
      router.push({ name: "AdminDashboardHome" }).catch(() => {});
      return;
    }
    if (rawType === "BIZ") {
      router.push("/ucet/biz").catch(() => {});
      return;
    }
    if (rawType === "PLUS") {
      router.push("/ucet/plus").catch(() => {});
      return;
    }

    router.push("/ucet/free").catch(() => {});
  } catch {}
}

// TM_SOCIAL_AUTHOR_OPEN_CREATOR_V1
// Click author -> open public Creator profile (route param auto-detected from routes.js)
function openPostCreator(post) {
  try {
    const p = post || {};

    const vo = p.viewerOverlay || {};
    const c = vo && vo.creator ? vo.creator : vo.creator || null;

    const rawHandle =
      p.creatorSlug ||
      p.creatorHandle ||
      p.authorHandle ||
      (c && (c.slug || c.handle || c.username)) ||
      vo.creatorHandle ||
      "";

    const handle = String(rawHandle || "").trim();
    if (!handle) return;

    const params = { handle };

    try {
      router
        .push({ name: ROUTE_NAMES.CREATOR_PROFILE, params })
        .catch(() => {});
      return;
    } catch {}

    try {
      router.push({ path: "/u/" + encodeURIComponent(handle) }).catch(() => {});
      return;
    } catch {}
  } catch {}
}

function openFeedTarget(post) {
  try {
    const p = post || {};

    if (p?.to && typeof p.to === "object") {
      router.push(p.to).catch(() => {});
      return;
    }

    const isDigitalTarget =
      String(p?.type || "")
        .trim()
        .toLowerCase() === "digital" ||
      String(p?.targetType || "")
        .trim()
        .toLowerCase() === "digital_product" ||
      !!String(p?.productSlug || "").trim() ||
      !!String(p?.productId || "").trim();

    if (isDigitalTarget) {
      const slug = String(
        p.productSlug ||
          p?.target?.productSlug ||
          p?.meta?.productSlug ||
          p?.product?.slug ||
          p?.digitalProduct?.slug ||
          p?.book?.slug ||
          "",
      ).trim();
      const id = String(
        p.productId ||
          p?.target?.productId ||
          p?.target?.id ||
          p?.targetId ||
          p?.meta?.productId ||
          p?.meta?.digitalProductId ||
          p?.meta?.bookId ||
          p?.product?.id ||
          p?.product?._id ||
          p?.digitalProduct?.id ||
          p?.digitalProduct?._id ||
          p?.book?.id ||
          p?.book?._id ||
          p.id ||
          "",
      ).trim();

      // TM_SOCIAL_DIGITAL_OPEN_BY_ID_FIRST_V1
      if (id) {
        router
          .push({ name: "DigitalProductDetail", params: { id } })
          .catch(() => {});
        return;
      }

      if (slug) {
        router
          .push({ name: "DigitalProductDetailSlug", params: { slug } })
          .catch(() => {});
        return;
      }
    }

    if (p?.type === "marketplace") {
      const id = String(p.listingId || p.id || "").trim();
      if (id) {
        router.push("/inzerat/" + encodeURIComponent(id)).catch(() => {});
      }
    }
  } catch {}
}

// __TM_SOCIAL_OPEN_PEOPLE_PROFILE_V1__
// Click person card (avatar/name) -> open public Creator profile (/u/:handle)
function openPeopleProfile(p) {
  try {
    const x = p || {};
    const rawHandle =
      x.creatorHandle || x.creatorSlug || x.handle || x.username || "";
    const handle = String(rawHandle || "").trim();
    if (!handle) return;

    const uid = String(
      x.userId ||
        x.ownerUserId ||
        x.accountUserId ||
        x.profileUserId ||
        x.id ||
        "",
    ).trim();

    const params = { handle };
    const query = uid ? { uid } : undefined;

    try {
      router
        .push({ name: ROUTE_NAMES.CREATOR_PROFILE, params, query })
        .catch(() => {});
      return;
    } catch {}
    try {
      const target = uid
        ? "/u/" + encodeURIComponent(handle) + "?uid=" + encodeURIComponent(uid)
        : "/u/" + encodeURIComponent(handle);
      router.push({ path: target }).catch(() => {});
      return;
    } catch {}
  } catch {}
}
// /__TM_SOCIAL_OPEN_PEOPLE_PROFILE_V1__

// ---------------------------------------------------------------------------
// TM_SOCIAL_MINIMSG_OPEN_THREAD_V1
// Open Messenger with preselected conversation via ?cid=
// ---------------------------------------------------------------------------
function openConversationThread(conversationId) {
  const cid = String(conversationId || "").trim();
  if (!cid) {
    try {
      isChatDockOpen.value = true;
      loadMiniConversations().catch(() => {});
    } catch (_) {}
    return;
  }

  // TM_FIX_USE_GLOBAL_MESSENGER_V2
  router
    .push({
      name: ROUTE_NAMES.MESSENGER,
      query: { cid },
    })
    .catch(() => {});
}

function getMarketplaceRecipientId(post) {
  try {
    const p = post || {};
    return String(
      p.ownerId ||
        p.owner?._id ||
        p.owner?.id ||
        p.owner?.ownerId ||
        p.sellerId ||
        p.seller?._id ||
        p.seller?.id ||
        p.authorId ||
        p.author?._id ||
        p.author?.id ||
        p.userId ||
        p.creatorId ||
        "",
    ).trim();
  } catch {
    return "";
  }
}

async function openMarketplaceChat(post) {
  try {
    const recipientId = getMarketplaceRecipientId(post);
    if (!recipientId) {
      toast(socialT("social.toast.marketplaceMissingSellerId", "U inzerátu chybí userId prodávajícího."));
      return;
    }

    const res = await fetch("/api/chat/conversations/open", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId }),
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      throw new Error(
        data?.message || data?.error || data?.code || `HTTP_${res.status}`,
      );
    }

    const cid = String(
      data?.conversation?._id ||
        data?.conversation?.id ||
        data?.item?._id ||
        data?.item?.id ||
        "",
    ).trim();

    if (!cid) {
      throw new Error("CHAT_OPEN_NO_CONVERSATION_ID");
    }

    openConversationThread(cid);
  } catch (e) {
    toast(
      "Messenger se nepodařilo otevřít: " +
        String(e?.message || e || "unknown_error"),
    );
  }
}

function handleMarketCardAction(payload) {
  try {
    const type = String(payload?.type || "").trim();
    const item = payload?.item || null;

    if (type === "message") {
      openMarketplaceChat(item);
      return;
    }

    if (type === "share") {
      toast(socialT("social.toast.shareListingLater", "Sdílení inzerátu doladíme v dalším kroku."));
      return;
    }

    if (type === "more") {
      toast(socialT("social.toast.moreListingActionsLater", "Další akce pro inzerát doladíme v dalším kroku."));
    }
  } catch {}
}

const isClient = typeof window !== "undefined";

// ---------------------------------------------------------------------------
// Safe inject + currentUser (stejný princip jako Home.vue / UserProfile.vue)
// ---------------------------------------------------------------------------
function safeInject(key, fallback) {
  try {
    const v = inject(key, fallback);
    return v === undefined ? fallback : v;
  } catch {
    return fallback;
  }
}

function normalizeUser(val) {
  const u = unref(val);
  return u && typeof u === "object" ? u : null;
}

const injectedCurrentUser = safeInject("currentUser", null);
const currentUser = computed(() => normalizeUser(injectedCurrentUser));

const currentUserAvatarUrl = computed(() => {
  const raw =
    currentUser.value?.avatarUrl ||
    currentUser.value?.profile?.avatarUrl ||
    currentUser.value?._raw?.avatarUrl ||
    currentUser.value?._raw?.profile?.avatarUrl ||
    "";

  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("data:")) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("uploads/")) return "/" + s;
  return s;
});

function normalizeAvatarUrl(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (s.startsWith("data:")) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("uploads/")) return "/" + s;
  return s;
}

function storyAvatarUrl(t) {
  return normalizeAvatarUrl(
    t?.owner?.avatarUrl ||
      t?.owner?.profile?.avatarUrl ||
      t?.owner?.user?.avatarUrl ||
      t?.owner?.user?.profile?.avatarUrl ||
      t?.user?.avatarUrl ||
      t?.user?.profile?.avatarUrl ||
      t?.avatarUrl ||
      "",
  );
}

function peopleAvatarUrl(p) {
  return normalizeAvatarUrl(
    p?.avatarUrl ||
      p?.profile?.avatarUrl ||
      p?.user?.avatarUrl ||
      p?.user?.profile?.avatarUrl ||
      "",
  );
}

function postAvatarUrl(post) {
  const postOwnerId = String(
    post?.ownerUserId ||
      post?.authorUserId ||
      post?.userId ||
      post?.creatorUserId ||
      post?._ownerId ||
      "",
  ).trim();

  const meId = String(
    currentUser.value?._id ||
      currentUser.value?.id ||
      currentUser.value?.userId ||
      "",
  ).trim();

  // TM_PLUS_POST_AVATAR_PRIORITY_V5
  // For own posts, prefer hydrated viewerOverlay/creator avatar first, then currentUser.
  if (postOwnerId && meId && postOwnerId === meId) {
    const overlayMine = normalizeAvatarUrl(
      post?.viewerOverlay?.creator?.avatarUrl ||
        post?.viewerOverlay?.creator?.profile?.avatarUrl ||
        post?.viewerOverlay?.user?.avatarUrl ||
        post?.viewerOverlay?.user?.profile?.avatarUrl ||
        "",
    );
    if (overlayMine) return overlayMine;

    const mine = normalizeAvatarUrl(
      currentUser.value?.avatarUrl ||
        currentUser.value?.profile?.avatarUrl ||
        currentUser.value?._raw?.avatarUrl ||
        currentUser.value?._raw?.profile?.avatarUrl ||
        "",
    );
    if (mine) return mine;
  }

  const resolved = normalizeAvatarUrl(
    post?.avatarUrl ||
      post?.author?.avatarUrl ||
      post?.author?.profile?.avatarUrl ||
      post?.author?.user?.avatarUrl ||
      post?.author?.user?.profile?.avatarUrl ||
      post?.creator?.avatarUrl ||
      post?.creator?.profile?.avatarUrl ||
      post?.creator?.user?.avatarUrl ||
      post?.creator?.user?.profile?.avatarUrl ||
      post?.creatorProfile?.avatarUrl ||
      post?.creatorProfile?.profile?.avatarUrl ||
      post?.creatorProfile?.user?.avatarUrl ||
      post?.creatorProfile?.user?.profile?.avatarUrl ||
      post?.user?.avatarUrl ||
      post?.user?.profile?.avatarUrl ||
      post?.owner?.avatarUrl ||
      post?.owner?.profile?.avatarUrl ||
      "",
  );
  if (resolved) return resolved;

  return "";
}
function miniMsgAvatarUrl(c) {
  return normalizeAvatarUrl(
    c?.avatarUrl || c?.user?.avatarUrl || c?.profile?.avatarUrl || "",
  );
}

function normalizeCommentItem(raw) {
  const c = raw && typeof raw === "object" ? { ...raw } : {};

  c.id = String(c.id || c.commentId || c._id || "").trim();
  c.commentId = String(c.commentId || c.id || c._id || "").trim();

  c.author =
    String(
      c.author ||
        c.creatorName ||
        c.creator?.creatorName ||
        c.creator?.displayName ||
        c.creator?.name ||
        c.user?.displayName ||
        c.user?.name ||
        "",
    ).trim() || "Uživatel";

  c.creatorName =
    String(
      c.creatorName ||
        c.creator?.creatorName ||
        c.creator?.displayName ||
        c.creator?.name ||
        c.author ||
        "",
    ).trim() || c.author;

  c.avatarUrl = normalizeAvatarUrl(
    c.avatarUrl ||
      c.authorAvatarUrl ||
      c.creator?.avatarUrl ||
      c.creator?.profile?.avatarUrl ||
      c.creator?.user?.avatarUrl ||
      c.creator?.user?.profile?.avatarUrl ||
      c.user?.avatarUrl ||
      c.user?.profile?.avatarUrl ||
      c.owner?.avatarUrl ||
      c.owner?.profile?.avatarUrl ||
      "",
  );

  c.liked = !!c.liked;
  c.likesCount = Number(c.likesCount || 0);
  c.likesPreview = Array.isArray(c.likesPreview) ? c.likesPreview : [];
  c.isOwnComment = !!c.isOwnComment;

  return c;
}
// CREATOR OVERLAY (viewer context: FREE/PLUS/BIZ/ADMIN)
const creatorOverlay = computed(() => getCreatorOverlay());

const isAuthenticated = computed(() => {
  const u = currentUser.value;
  const id = u?.id || u?._id;
  return !!(u && id);
});

const shortEmail = computed(() => {
  const email = String(currentUser.value?.email || "");
  if (!email) return "";
  if (email.length <= 24) return email;
  return `${email.slice(0, 10)}…${email.slice(-8)}`;
});

const userInitials = computed(() => {
  const email = currentUser.value?.email;
  if (!email) return "";
  const [namePart] = email.split("@");
  if (!namePart) return email[0]?.toUpperCase() || "";
  const chunks = namePart.split(/[._-]/).filter(Boolean);
  if (!chunks.length) return namePart[0]?.toUpperCase() || "";
  if (chunks.length === 1) return chunks[0][0]?.toUpperCase() || "";
  return (chunks[0][0] + chunks[1][0]).toUpperCase();
});

const accountLabel = computed(() => {
  const rawType = String(
    currentUser.value?.accountType || currentUser.value?.role || "",
  ).toUpperCase();

  if (rawType === "PLUS") return "PLUS účet";
  if (rawType === "BIZ") return "BIZ účet";
  if (rawType === "ADMIN") return "ADMIN";
  if (rawType === "FREE") return "FREE účet";
  return "Host";
});

// ---------------------------------------------------------------------------
// Toast (malé info vpravo dole)
// ---------------------------------------------------------------------------
const toastMsg = ref("");
let toastT = null;

const miniIncomingBubble = ref(null);
let miniIncomingBubbleT = null;
let __tmMiniIncomingSig = "";
let __tmMiniIncomingUnreadTotal = 0;

function closeMiniIncomingBubble() {
  try {
    if (miniIncomingBubbleT) clearTimeout(miniIncomingBubbleT);
  } catch (_) {}
  miniIncomingBubbleT = null;
  miniIncomingBubble.value = null;
}

function __tmMiniMsgLooksOpaque(value) {
  const s = String(value || "").trim();
  if (!s) return false;
  if (/^[a-f0-9]{24,}$/i.test(s)) return true;
  if (/^[A-Za-z0-9_-]{16,}$/.test(s) && !/\s/.test(s)) return true;
  return false;
}

function __tmMiniMsgLooksGenericName(value) {
  const s = String(value || "")
    .trim()
    .toLowerCase();
  return !s || s === "zpráva" || s === "nová zpráva" || s === "konverzace";
}

function __tmMiniMsgLooksGenericSnippet(value) {
  const s = String(value || "")
    .trim()
    .toLowerCase();
  return !s || s === "nová zpráva" || s === "—";
}

function __tmMiniMsgCurrentIdentity() {
  const meEmail = String(getGlobalCurrentEmail?.() || "")
    .trim()
    .toLowerCase();
  const u = _tmGetRuntimeUser?.() || null;
  const meId = String(u?._id || u?.id || u?.userId || "").trim();
  return { meEmail, meId };
}

function __tmMiniMsgPickOtherParticipant(conv) {
  const raw = conv?.raw || conv || {};
  const participants = Array.isArray(raw?.participants) ? raw.participants : [];
  const { meEmail, meId } = __tmMiniMsgCurrentIdentity();

  const normalized = participants
    .map((p) => {
      if (!p) return null;
      if (typeof p === "string") {
        const v = String(p || "").trim();
        return {
          id: v,
          email: v,
          name: v,
          avatarUrl: "",
        };
      }
      return {
        id: String(p?._id || p?.id || p?.userId || "").trim(),
        email: String(p?.email || p?.profile?.email || "")
          .trim()
          .toLowerCase(),
        name: String(
          p?.displayName ||
            p?.name ||
            p?.fullName ||
            p?.username ||
            p?.handle ||
            p?.profile?.displayName ||
            p?.profile?.name ||
            p?.profile?.fullName ||
            p?.profile?.username ||
            p?.profile?.handle ||
            p?.email ||
            "",
        ).trim(),
        avatarUrl: String(
          p?.avatarUrl ||
            p?.avatar ||
            p?.photoUrl ||
            p?.profile?.avatarUrl ||
            p?.profile?.avatar ||
            p?.profile?.photoUrl ||
            "",
        ).trim(),
      };
    })
    .filter(Boolean)
    .filter((p) => p.id || p.email || p.name);

  return (
    normalized.find((p) => {
      if (meEmail && p.email && p.email === meEmail) return false;
      if (meId && p.id && p.id === meId) return false;
      return true;
    }) ||
    normalized[0] ||
    null
  );
}

function __tmMiniMsgResolvedName(conv) {
  const raw = conv?.raw || conv || {};
  const other = __tmMiniMsgPickOtherParticipant(conv) || {};
  const lastFrom = raw?.lastMessage?.from || raw?.message?.from || {};
  const candidates = [
    raw?.otherParticipant?.displayName,
    raw?.otherParticipant?.name,
    raw?.otherParticipant?.fullName,
    raw?.otherParticipant?.username,
    raw?.otherParticipant?.handle,
    raw?.otherParticipant?.profile?.displayName,
    raw?.otherParticipant?.profile?.name,
    raw?.otherParticipant?.profile?.fullName,
    raw?.otherParticipant?.profile?.username,
    raw?.otherParticipant?.profile?.handle,

    raw?.partner?.displayName,
    raw?.partner?.name,
    raw?.partner?.fullName,
    raw?.partner?.username,
    raw?.partner?.handle,
    raw?.partner?.profile?.displayName,
    raw?.partner?.profile?.name,
    raw?.partner?.profile?.fullName,
    raw?.partner?.profile?.username,
    raw?.partner?.profile?.handle,

    lastFrom?.displayName,
    lastFrom?.name,
    lastFrom?.fullName,
    lastFrom?.username,
    lastFrom?.handle,
    lastFrom?.profile?.displayName,
    lastFrom?.profile?.name,
    lastFrom?.profile?.fullName,
    lastFrom?.profile?.username,
    lastFrom?.profile?.handle,

    other?.displayName,
    other?.name,
    other?.fullName,
    other?.username,
    other?.handle,
    other?.profile?.displayName,
    other?.profile?.name,
    other?.profile?.fullName,
    other?.profile?.username,
    other?.profile?.handle,

    raw?.displayName,
    raw?.name,
    raw?.title,
    conv?.name,
    other?.email,
  ];

  for (const c of candidates) {
    const s = String(c || "").trim();
    if (!s) continue;
    if (__tmMiniMsgLooksOpaque(s)) continue;
    if (__tmMiniMsgLooksGenericName(s)) continue;
    return s;
  }

  return "Kontakt";
}

function __tmMiniMsgResolvedAvatarUrl(conv) {
  const raw = conv?.raw || conv || {};
  const other = __tmMiniMsgPickOtherParticipant(conv) || {};
  const lastFrom = raw?.lastMessage?.from || raw?.message?.from || {};
  const candidates = [
    conv?.avatarUrl,
    raw?.avatarUrl,
    raw?.otherParticipant?.avatarUrl,
    raw?.otherParticipant?.avatar,
    raw?.partner?.avatarUrl,
    raw?.partner?.avatar,
    lastFrom?.avatarUrl,
    lastFrom?.avatar,
    lastFrom?.photoUrl,
    lastFrom?.profile?.avatarUrl,
    lastFrom?.profile?.avatar,
    lastFrom?.profile?.photoUrl,
    other?.avatarUrl,
  ];

  for (const c of candidates) {
    const s = String(c || "").trim();
    if (!s) continue;
    if (s.startsWith("data:")) continue;
    return s;
  }

  return "";
}

function __tmMiniMsgResolvedSnippet(conv) {
  const raw = conv?.raw || conv || {};
  const candidates = [
    raw?.lastMessage?.text,
    raw?.lastMessage?.body,
    raw?.message?.text,
    raw?.message?.body,
    conv?.snippet,
  ];

  for (const c of candidates) {
    const s = String(c || "").trim();
    if (!s) continue;
    if (__tmMiniMsgLooksOpaque(s)) continue;
    if (__tmMiniMsgLooksGenericSnippet(s)) continue;
    return s;
  }

  return "Máš novou zprávu";
}

function showMiniIncomingBubble(conv) {
  try {
    if (!conv) return;
    const resolvedName = __tmMiniMsgResolvedName(conv);
    const resolvedAvatarUrl = __tmMiniMsgResolvedAvatarUrl(conv);
    const resolvedSnippet = __tmMiniMsgResolvedSnippet(conv);

    miniIncomingBubble.value = {
      id: getMiniConversationId(conv),
      name: resolvedName,
      snippet: resolvedSnippet,
      avatar:
        String(
          conv?.avatar || _miniAvatarFromName(resolvedName) || "💬",
        ).trim() || "💬",
      avatarUrl: resolvedAvatarUrl,
      unread: Number(conv?.unread || 0) || 0,
    };
  } catch (_) {}
}

function syncMiniIncomingBubbleFromConversations() {
  try {
    const list = Array.isArray(miniConversations.value)
      ? miniConversations.value
      : [];
    const unreadItems = list.filter((c) => Number(c?.unread || 0) > 0);
    const unreadTotal = unreadItems.reduce(
      (n, c) => n + (Number(c?.unread || 0) || 0),
      0,
    );
    const target = unreadItems[0] || null;
    const sig = target
      ? [
          getMiniConversationId(target),
          String(target?.snippet || ""),
          String(Number(target?.unread || 0) || 0),
        ].join("|")
      : "";

    if (!target) {
      __tmMiniIncomingUnreadTotal = 0;
      __tmMiniIncomingSig = "";
      closeMiniIncomingBubble();
      return;
    }

    const shouldShow =
      !isChatDockOpen.value &&
      !!sig &&
      (!miniIncomingBubble.value ||
        !__tmMiniIncomingSig ||
        unreadTotal > __tmMiniIncomingUnreadTotal ||
        sig !== __tmMiniIncomingSig);

    __tmMiniIncomingUnreadTotal = unreadTotal;
    __tmMiniIncomingSig = sig;

    if (shouldShow) {
      showMiniIncomingBubble(target);
    }
  } catch (_) {}
}

function openMiniIncomingBubbleThread() {
  try {
    let cid = String(miniIncomingBubble.value?.id || "").trim();

    if (!cid) {
      const unreadItems = (
        Array.isArray(miniConversations.value) ? miniConversations.value : []
      ).filter((c) => Number(c?.unread || 0) > 0);
      cid = getMiniConversationId(unreadItems[0] || null);
    }

    if (!cid) {
      closeMiniIncomingBubble();
      try {
        isChatDockOpen.value = true;
        loadMiniConversations().catch(() => {});
      } catch (_) {}
      return;
    }

    closeMiniIncomingBubble();
    isChatDockOpen.value = true;
    openMiniConversationThreadById(cid).catch(() => {});
  } catch (_) {
    try {
      closeMiniIncomingBubble();
      isChatDockOpen.value = true;
      loadMiniConversations().catch(() => {});
    } catch (__) {}
  }
}

function socialT(key, fallback, params = {}) {
  try {
    const rawKey = String(key || "");
    const value = uiT(rawKey, params);
    const out = value == null ? "" : String(value).trim();

    if (!out || out === rawKey || out.startsWith(rawKey + ".")) {
      return fallback;
    }

    return value;
  } catch (_e) {
    return fallback;
  }
}

function socialRawT(text, params = {}) {
  try {
    const value = uiRawT(text, params);
    return value == null || String(value).trim() === "" ? text : value;
  } catch (_e) {
    return text;
  }
}

function toast(msg) {
  toastMsg.value = String(msg || "");
  try {
    if (toastT) clearTimeout(toastT);
  } catch {
    // ignore
  }
  toastT = setTimeout(() => {
    toastMsg.value = "";
  }, 2600);
}

onBeforeUnmount(() => {
  try {
    if (toastT) clearTimeout(toastT);
  } catch {
    // ignore
  }
});

// ---------------------------------------------------------------------------
// Stories – statické UI (placeholder na social modul)
// ---------------------------------------------------------------------------
const storyUsers = ref([
  { id: 1, name: "Fitness creator", emoji: "💪" },
  { id: 2, name: "Web dev studio", emoji: "💻" },
  { id: 3, name: "Nutri kouč", emoji: "🥗" },
  { id: 4, name: "Freelance design", emoji: "🎨" },
]);

// ---------------------------------------------------------------------------
// FEED TYPE META
// ---------------------------------------------------------------------------
const FEED_TYPE_META = {
  all: { id: "all", get label() { return socialT("social.feedTypes.all", "Všechno"); }, icon: "🏠" },
  marketplace: { id: "marketplace", get label() { return socialT("social.feedTypes.marketplace", "Marketplace nabídka"); }, icon: "🛒" },
  auctions: { id: "auctions", get label() { return socialT("social.feedTypes.auctions", "Aukce / bazar"); }, icon: "🎯" },
  jobs: { id: "jobs", get label() { return socialT("social.feedTypes.jobs", "Práce & projekty"); }, icon: "💼" },
  digital: { id: "digital", get label() { return socialT("social.feedTypes.digital", "Digitální produkt"); }, icon: "📦" },
  wanted: { id: "wanted", get label() { return socialT("social.feedTypes.wanted", "Poptávka / sháním"); }, icon: "🧲" },
  update: { id: "update", get label() { return socialT("social.feedTypes.update", "Novinky z platformy"); }, icon: "🧭" },
};

// ---------------------------------------------------------------------------
// Composer – reálné POST /social/posts (API-ready)
// ---------------------------------------------------------------------------
const composerText = ref("");
const composerType = ref("post");
const composerMediaUrl = ref("");
const composerVisibility = ref("public");
const openPostMenuId = ref(""); // TM_SOCIAL_POST_ACTIONS_MENU_V9
const editingPostId = ref("");
const editingPostText = ref("");
const currentUserId = computed(() =>
  String(
    currentUser.value?._id ||
      currentUser.value?.id ||
      currentUser.value?.userId ||
      "",
  ).trim(),
);

const composerTypes = computed(() => [
  { id: "photo", label: socialT("social.composer.photo", "Foto"), icon: "📷" },
  { id: "video", label: socialT("social.composer.video", "Video"), icon: "🎬" },
  { id: "product", label: socialT("social.composer.product", "Produkt"), icon: "📦" },
]);

const isPublishing = ref(false);
const composerUploadBusy = ref(false);
const composerFileInput = ref(null);
const composerFileAccept = computed(() =>
  composerType.value === "video" ? "video/*" : "image/*",
);

// TM_SOCIAL_COMPOSER_FILEPICK_V4
function _tmSocialNormalizeUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("uploads/")) return "/" + s;
  return s;
}

function _tmSocialExtractUploadedUrl(out) {
  const candidates = [
    out?.data?.url,
    out?.url,
    out?.data?.publicUrl,
    out?.publicUrl,
    out?.data?.asset?.url,
    out?.asset?.url,
    out?.data?.asset?.publicUrl,
    out?.asset?.publicUrl,
    out?.data?.asset?.storage?.url,
    out?.asset?.storage?.url,
    out?.data?.asset?.storage?.publicUrl,
    out?.asset?.storage?.publicUrl,
    out?.data?.asset?.path,
    out?.asset?.path,
    out?.data?.asset?.storage?.path,
    out?.asset?.storage?.path,
    out?.data?.path,
    out?.path,
  ];
  for (const c of candidates) {
    const v = _tmSocialNormalizeUrl(c);
    if (v) return v;
  }
  return "";
}

function openComposerFilePicker(kind = "image") {
  try {
    composerType.value = kind === "video" ? "video" : "photo";
    const el = composerFileInput.value;
    if (!el) {
      toast(socialT("social.toast.filePickerNotReady", "Výběr souboru není připraven."));
      return;
    }
    const accept = kind === "video" ? "video/*" : "image/*";
    try {
      el.setAttribute("accept", accept);
    } catch {}
    el.value = "";
    el.click();
  } catch {
    toast(socialT("social.toast.filePickerOpenFailed", "Nepodařilo se otevřít výběr souboru."));
  }
}

function onComposerTypeClick(type) {
  const id = String(type?.id || "").trim();
  if (id === "photo") return openComposerFilePicker("image");
  if (id === "video") return openComposerFilePicker("video");
  composerType.value = composerType.value === id ? "post" : id;
}

async function onComposerFileChange(event) {
  const input = event?.target;
  const file = input?.files?.[0] || null;
  if (!file) return;

  if (!isAuthenticated.value) {
    toast(socialT("social.toast.loginToUploadMedia", "Pro nahrání média se nejdříve přihlas."));
    try {
      router
        .push({
          name: ROUTE_NAMES.LOGIN,
          query: { redirect: router.currentRoute.value.fullPath },
        })
        .catch(() => {});
    } catch {}
    try {
      input.value = "";
    } catch {}
    return;
  }

  if (composerUploadBusy.value) return;

  composerUploadBusy.value = true;
  try {
    const mime = String(file.type || "").toLowerCase();
    composerType.value = mime.startsWith("video/") ? "video" : "photo";

    const fd = new FormData();
    fd.append("file", file, file.name || "upload");

    const res = await fetch("/api/digital/assets/upload", {
      method: "POST",
      credentials: "include",
      body: fd,
    });

    let out = null;
    try {
      out = await res.json();
    } catch {
      out = null;
    }

    if (!res.ok) {
      throw new Error(
        String(out?.message || out?.error || out?.code || "HTTP_" + res.status),
      );
    }

    const url = _tmSocialExtractUploadedUrl(out);
    if (!url) throw new Error("UPLOAD_URL_NOT_FOUND");

    composerMediaUrl.value = url;
    toast(socialT("social.toast.mediaAttached", "Médium bylo připojeno k příspěvku. ✨"));
  } catch (e) {
    console.error("[Social] composer media upload error:", e);
    toast(
      "Nepodařilo se nahrát médium: " +
        String(e?.message || e || "unknown_error"),
    );
  } finally {
    composerUploadBusy.value = false;
    try {
      if (input) input.value = "";
    } catch {}
  }
}

// ---------------------------------------------------------------------------
// Helper – time ago
// ---------------------------------------------------------------------------
// TM_SOCIAL_MEDIAREF_FIX_V3
const __tmFeedMediaTrackRefs = new Map();

function onFeedMediaTrackRef(post, el) {
  try {
    const id = String(post?.id || post?._id || "").trim();
    if (!id) return;
    if (el) __tmFeedMediaTrackRefs.set(id, el);
    else __tmFeedMediaTrackRefs.delete(id);
  } catch {}
}

function feedMediaKind(m) {
  try {
    const kind = String(m?.kind || m?.type || "")
      .trim()
      .toLowerCase();
    const src = String(m?.url || m?.src || "")
      .trim()
      .toLowerCase();
    if (
      kind === "video" ||
      src.includes(".mp4") ||
      src.includes(".webm") ||
      src.includes(".ogg") ||
      src.includes(".mov") ||
      src.includes("video") ||
      /\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(src)
    ) {
      return "video";
    }
  } catch {}
  return "image";
}
function feedMediaSrc(m) {
  try {
    return String(m?.url || m?.src || m?.href || m?.path || "").trim();
  } catch {}
  return "";
}

function feedMediaPreviewUrl(m) {
  try {
    return String(
      m?.previewUrl ||
        m?.thumbUrl ||
        m?.thumbnailUrl ||
        m?.posterUrl ||
        m?.coverUrl ||
        m?.imageUrl ||
        m?.metadata?.previewUrl ||
        m?.metadata?.thumbUrl ||
        m?.metadata?.thumbnailUrl ||
        m?.metadata?.posterUrl ||
        m?.metadata?.coverUrl ||
        m?.metadata?.imageUrl ||
        m?.url ||
        m?.src ||
        m?.href ||
        m?.path ||
        "",
    ).trim();
  } catch {}
  return "";
}

function isDirectPlayableFeedVideoUrl(url) {
  const s = String(url || "").trim();
  if (!s) return false;
  return /\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(s);
}

function feedMediaDirectPlayableUrl(m) {
  try {
    const primary = String(
      m?.videoUrl ||
        m?.url ||
        m?.src ||
        m?.href ||
        m?.path ||
        m?.metadata?.videoUrl ||
        m?.metadata?.url ||
        "",
    ).trim();

    const kind = String(m?.kind || m?.type || "")
      .trim()
      .toLowerCase();

    if (
      primary &&
      (kind === "video" || isDirectPlayableFeedVideoUrl(primary))
    ) {
      if (isDirectPlayableFeedVideoUrl(primary)) return primary;
    }
  } catch {}
  return "";
}

function feedMediaEmbedUrl(m) {
  const candidates = [
    m?.embedUrl,
    m?.watchUrl,
    m?.videoUrl,
    m?.url,
    m?.src,
    m?.href,
    m?.path,
    m?.metadata?.embedUrl,
    m?.metadata?.watchUrl,
    m?.metadata?.videoUrl,
    m?.metadata?.url,
  ];

  for (const raw of candidates) {
    const url = String(raw || "").trim();
    if (!url) continue;

    if (/youtube\.com\/embed\//i.test(url)) return url;

    const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/i);
    if (shortMatch && shortMatch[1]) {
      return "https://www.youtube.com/embed/" + shortMatch[1];
    }

    const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{6,})/i);
    if (watchMatch && watchMatch[1]) {
      return "https://www.youtube.com/embed/" + watchMatch[1];
    }
  }

  return "";
}

function getRenderedPostMedia(post) {
  // TM_DIGITAL_CANVAS_EBOOK_FEED_CARD_V1
  // fix: canvas ebook URL nesmí jít do <img>
  try {
    const isDigital =
      String(post?.type || "").toLowerCase() === "digital" ||
      String(
        post?.targetType || post?.target?.targetType || "",
      ).toLowerCase() === "digital_product";

    if (isDigital) {
      const media = Array.isArray(post?.media) ? post.media : [];
      const first = media[0] || {};

      const url = String(first?.url || first?.src || "").trim();

      if (url.includes("/canvas/ebook")) {
        // TM_DIGITAL_CANVAS_EBOOK_NO_FAKE_IMAGE_V2
        // Interní Canvas e-book URL není obrázek. Nevracíme logo ani /canvas/ebook do <img>.
        return [];
      }
    }
  } catch {}

  try {
    const cached = Array.isArray(post?.__tmHeroMedia) ? post.__tmHeroMedia : [];
    if (cached.length > 0) return cached;

    const media = Array.isArray(post?.media) ? post.media : [];
    if (media.length > 0) return media;

    const cover = String(post?.coverUrl || "").trim();
    if (cover) return [{ url: cover, kind: "image" }];
  } catch {}
  return [];
}

function postMetaText(post) {
  try {
    const m = post?.meta;
    if (typeof m === "string") return m;
    if (m && typeof m === "object") {
      return String(m.text || m.label || m.summary || "").trim();
    }
  } catch {}
  return "";
}

function isCanvasEbookDigitalCard(post) {
  try {
    if (!isDigitalProductCard(post)) return false;

    const candidates = [
      post?.fileUrl,
      post?.fileMeta?.url,
      post?.fileMeta?.path,
      post?.coverUrl,
      post?.imageUrl,
      post?.previewUrl,
      post?.thumbnailUrl,
      post?.meta?.fileUrl,
      post?.meta?.fileMeta?.url,
      post?.meta?.fileMeta?.path,
      post?.meta?.coverUrl,
      post?.meta?.previewUrl,
      post?.meta?.thumbnailUrl,
      post?.target?.fileUrl,
      post?.target?.fileMeta?.url,
      post?.target?.fileMeta?.path,
      post?.target?.coverUrl,
      post?.target?.previewUrl,
      post?.target?.thumbnailUrl,
      post?.sourceEditor,
      post?.editor,
      post?.target?.sourceEditor,
      post?.target?.editor,
      post?.meta?.sourceEditor,
      post?.meta?.editor,
    ];

    for (const raw of candidates) {
      const val = String(raw || "")
        .trim()
        .toLowerCase();
      if (
        val.includes("/canvas/ebook") ||
        val.includes("canvas-ebook") ||
        val.includes("trezzo-canvas-ebook")
      ) {
        return true;
      }
    }

    const media = Array.isArray(post?.media) ? post.media : [];
    return media.some((m) => {
      const val = String(
        m?.url ||
          m?.src ||
          m?.path ||
          m?.previewUrl ||
          m?.fileUrl ||
          m?.fileMeta?.url ||
          m?.fileMeta?.path ||
          m?.metadata?.url ||
          m?.metadata?.path ||
          m?.metadata?.fileUrl ||
          m?.metadata?.fileMeta?.url ||
          m?.metadata?.fileMeta?.path ||
          "",
      ).toLowerCase();

      return (
        val.includes("/canvas/ebook") ||
        val.includes("canvas-ebook") ||
        val.includes("trezzo-canvas-ebook")
      );
    });
  } catch {}
  return false;
}

function canvasEbookOpenLabel(post) {
  try {
    return (
      String(post?.ctaLabel || post?.target?.ctaLabel || "").trim() ||
      "Otevřít knihu"
    );
  } catch {}
  return "Otevřít knihu";
}

function isDigitalProductCard(post) {
  try {
    const tt = String(post?.targetType || "")
      .trim()
      .toLowerCase();
    const type = String(post?.type || "")
      .trim()
      .toLowerCase();
    return tt === "digital_product" || type === "digital";
  } catch {}
  return false;
}

function feedHasVideo(post) {
  try {
    const media = getRenderedPostMedia(post);
    return media.some((m) => feedMediaKind(m) === "video");
  } catch {}
  return false;
}

function isDigitalVideoCard(post) {
  try {
    return isDigitalProductCard(post) && feedHasVideo(post);
  } catch {}
  return false;
}

function isPaidLockedDigitalVideo(post) {
  try {
    if (!isDigitalProductCard(post)) return false;
    const price = Number(post?.price ?? 0);
    return Number.isFinite(price) && price > 0;
  } catch {}
  return false;
}

function isUnsafeDigitalPreviewImageUrl(value) {
  const url = String(value || "")
    .trim()
    .toLowerCase();
  return (
    !url ||
    url.includes("/canvas/ebook") ||
    url.includes(".html") ||
    url.includes(".htm")
  );
}

function digitalLockedPreviewUrl(post) {
  try {
    // TM_SOCIAL_DIGITAL_ASSET_COVER_V1
    // Real product covers can arrive inside assets/storage/file metadata from CreatorFinalizeView flow.
    const pickAssetCoverUrl = (node) => {
      try {
        const stack = [];
        const push = (v) => {
          if (!v) return;
          if (Array.isArray(v)) {
            v.forEach(push);
            return;
          }
          if (typeof v === "object") stack.push(v);
        };

        push(node?.assets);
        push(node?.asset);
        push(node?.files);
        push(node?.file);
        push(node?.media);
        push(node?.gallery);
        push(node?.images);
        push(node?.coverAsset);
        push(node?.cover);
        push(node?.preview);
        push(node?.productAssets);
        push(node?.digitalAssets);

        for (const a of stack) {
          const storage = a?.storage || a?.file || a?.meta?.storage || {};
          const meta = a?.meta || a?.metadata || {};
          const url = String(
            a?.coverUrl ||
              a?.coverImageUrl ||
              a?.imageUrl ||
              a?.thumbnailUrl ||
              a?.posterUrl ||
              a?.previewUrl ||
              a?.publicUrl ||
              a?.url ||
              a?.src ||
              storage?.coverUrl ||
              storage?.coverImageUrl ||
              storage?.imageUrl ||
              storage?.thumbnailUrl ||
              storage?.posterUrl ||
              storage?.previewUrl ||
              storage?.publicUrl ||
              storage?.url ||
              meta?.coverUrl ||
              meta?.coverImageUrl ||
              meta?.imageUrl ||
              meta?.thumbnailUrl ||
              meta?.posterUrl ||
              meta?.previewUrl ||
              meta?.publicUrl ||
              meta?.url ||
              "",
          ).trim();

          if (url && !isUnsafeDigitalPreviewImageUrl(url)) return url;
        }
      } catch {}
      return "";
    };

    const assetCover = String(
      pickAssetCoverUrl(post) ||
        pickAssetCoverUrl(post?.target) ||
        pickAssetCoverUrl(post?.meta) ||
        pickAssetCoverUrl(post?.product) ||
        pickAssetCoverUrl(post?.digitalProduct) ||
        pickAssetCoverUrl(post?.book) ||
        "",
    ).trim();

    if (assetCover && !isUnsafeDigitalPreviewImageUrl(assetCover))
      return assetCover;

    // TM_DIGITAL_BOOK_COVER_PROPAGATE_V1
    // Prefer real product/book cover before Canvas e-book fallback.
    const explicitCover = String(
      post?.coverImage ||
        post?.coverImageUrl ||
        post?.imageUrl ||
        post?.thumbnailUrl ||
        post?.posterUrl ||
        post?.coverUrl ||
        post?.previewUrl ||
        post?.target?.coverImage ||
        post?.target?.coverImageUrl ||
        post?.target?.imageUrl ||
        post?.target?.thumbnailUrl ||
        post?.target?.posterUrl ||
        post?.target?.coverUrl ||
        post?.target?.previewUrl ||
        post?.meta?.coverImage ||
        post?.meta?.coverImageUrl ||
        post?.meta?.imageUrl ||
        post?.meta?.thumbnailUrl ||
        post?.meta?.posterUrl ||
        post?.meta?.coverUrl ||
        post?.meta?.previewUrl ||
        post?.product?.coverImage ||
        post?.product?.coverImageUrl ||
        post?.product?.imageUrl ||
        post?.product?.thumbnailUrl ||
        post?.product?.posterUrl ||
        post?.product?.coverUrl ||
        post?.digitalProduct?.coverImage ||
        post?.digitalProduct?.coverImageUrl ||
        post?.digitalProduct?.imageUrl ||
        post?.digitalProduct?.thumbnailUrl ||
        post?.digitalProduct?.posterUrl ||
        post?.digitalProduct?.coverUrl ||
        post?.book?.coverImage ||
        post?.book?.coverImageUrl ||
        post?.book?.imageUrl ||
        post?.book?.thumbnailUrl ||
        post?.book?.posterUrl ||
        post?.book?.coverUrl ||
        "",
    ).trim();

    // TM_CANVAS_EBOOK_REAL_COVER_V1
    // Pokud backend pošle reálný cover obrázek, použij ho i pro Canvas e-book.
    // Fallback kniha se použije jen když žádný cover není.
    if (explicitCover && !isUnsafeDigitalPreviewImageUrl(explicitCover))
      return explicitCover;

    // TM_CANVAS_EBOOK_NO_IMG_SRC_V3
    // Canvas e-book bez reálného coveru musí spadnout do vlastní fallback knihy.
    if (isCanvasEbookDigitalCard(post)) return "";

    const media = getRenderedPostMedia(post);

    for (const m of media) {
      if (!m) continue;

      const kind = feedMediaKind(m);
      if (kind !== "video") {
        const u = feedMediaSrc(m);
        if (u && !isUnsafeDigitalPreviewImageUrl(u)) return u;
      }

      const thumb = String(
        m?.thumbnailUrl ||
          m?.posterUrl ||
          m?.coverUrl ||
          m?.previewUrl ||
          m?.metadata?.thumbnailUrl ||
          m?.metadata?.posterUrl ||
          m?.metadata?.coverUrl ||
          "",
      ).trim();

      if (thumb && !isUnsafeDigitalPreviewImageUrl(thumb)) return thumb;
    }

    const fallback = String(
      post?.thumbnailUrl ||
        post?.posterUrl ||
        post?.coverUrl ||
        post?.meta?.thumbnailUrl ||
        post?.meta?.posterUrl ||
        post?.meta?.coverUrl ||
        post?.meta?.previewUrl ||
        "",
    ).trim();

    if (fallback && !isUnsafeDigitalPreviewImageUrl(fallback)) return fallback;
  } catch {}

  return "";
}

function digitalLockedPlayableUrl(post) {
  try {
    const media = getRenderedPostMedia(post);

    for (const m of media) {
      if (!m) continue;
      if (feedMediaKind(m) === "video") {
        const u = feedMediaSrc(m);
        if (u) return u;
      }
    }

    const fallback = String(
      post?.videoUrl ||
        post?.hlsUrl ||
        post?.meta?.videoUrl ||
        post?.meta?.hlsUrl ||
        post?.meta?.fileUrl ||
        "",
    ).trim();

    if (fallback && /\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(fallback)) {
      return fallback;
    }
  } catch {}

  return "";
}

function onFeedMediaTrackScroll(post) {
  try {
    const id = String(post?.id || post?._id || "").trim();
    if (!id) return;
    const el = __tmFeedMediaTrackRefs.get(id);
    if (!el) return;
    const w = el.clientWidth || 1;
    activeIndexByPost[id] = Math.max(
      0,
      Math.min((post?.media?.length || 1) - 1, Math.round(el.scrollLeft / w)),
    );
  } catch {}
}
async function __tmFetchCsrfToken() {
  try {
    const r = await fetch("/api/auth/csrf-token", {
      credentials: "include",
    });
    const d = await r.json().catch(() => ({}));
    return String(d?.csrfToken || "").trim();
  } catch {}
  return "";
}

async function toggleLike(post) {
  try {
    const postId = String(post?.postId || post?._id || post?.id || "").trim();
    if (!postId) {
      console.warn(
        "[TrezzoSocialHomeView] like skipped: missing post id",
        post,
      );
      return;
    }

    const csrfToken = await __tmFetchCsrfToken();
    const r = await fetch(
      `/api/social/posts/${encodeURIComponent(postId)}/like`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          accept: "application/json",
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
      },
    );

    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d?.message || "Like request failed");

    post.likesCount = Number(d?.likesCount ?? d?.data?.likesCount ?? 0);
    post.liked = !!(d?.liked ?? d?.data?.liked);
    await hydrateLikesPreview(post);
  } catch (e) {
    console.error(e);
  }
}

function feedActionId(post) {
  return String(post?.postId || post?._id || post?.id || "").trim();
}

function isPostMenuOpen(post) {
  return openPostMenuId.value === feedActionId(post);
}

function isPostEditing(post) {
  return editingPostId.value === feedActionId(post);
}

function hasRealSocialPostId(post) {
  return !!String(post?.postId || post?._id || post?.id || "").trim();
}

function isPostOwner(post) {
  if (!hasRealSocialPostId(post)) return false;

  const me = String(
    currentUserId.value ||
      currentUser.value?._id ||
      currentUser.value?.id ||
      currentUser.value?.userId ||
      "",
  ).trim();
  const owner = String(
    post?.ownerUserId ||
      post?.authorUserId ||
      post?.creatorUserId ||
      post?.creator?.userId ||
      post?.creator?.ownerUserId ||
      post?.ownerId ||
      post?.owner?._id ||
      post?.owner?.id ||
      post?.owner?.userId ||
      post?.authorId ||
      post?.author?._id ||
      post?.author?.id ||
      post?.author?.userId ||
      post?._ownerId ||
      "",
  ).trim();

  if (!me || !owner) return false;
  return me === owner;
}

function togglePostMenu(post) {
  const id = feedActionId(post);
  openPostMenuId.value = openPostMenuId.value === id ? "" : id;
}

function startEditPost(post) {
  editingPostId.value = feedActionId(post);
  editingPostText.value = String(post?.text || "");
  openPostMenuId.value = "";
}

function cancelEditPost() {
  editingPostId.value = "";
  editingPostText.value = "";
}

async function saveEditPost(post) {
  try {
    const id = feedActionId(post);
    const text = String(editingPostText.value || "").trim();
    if (!id) return;
    if (!text) {
      toast(socialT("social.toast.captionRequired", "Popisek nesmí být prázdný."));
      return;
    }

    const r = await fetch(`/api/social/posts/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se upravit příspěvek.");
      return;
    }

    const updated = d?.data?.post || d?.post || { ...post, text };
    const nextItem = withViewerOverlay(normalizeFeedItem(updated));
    nextItem.ownerUserId = String(
      updated?.ownerUserId || post?.ownerUserId || currentUserId.value || "",
    ).trim();
    nextItem.isOwnPost = true;

    const idx = feed.value.findIndex((x) => String(x?.id || "") === id);
    if (idx >= 0) feed.value.splice(idx, 1, nextItem);

    cancelEditPost();
    toast(socialT("social.toast.postUpdated", "Příspěvek byl upraven."));
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.postUpdateFailed", "Nepodařilo se upravit příspěvek."));
  }
}

const deletingPostIds = new Set();

function getSocialPostDeleteId(post) {
  try {
    if (!post || typeof post !== "object") return "";
    const type = String(post?.type || "")
      .trim()
      .toLowerCase();
    const feedOrigin = String(post?.__feedOrigin || post?.feedOrigin || "")
      .trim()
      .toLowerCase();
    if (type === "marketplace" || type === "auctions" || type === "auction" || type === "jobs")
      return "";

    const postId = String(post?.postId || post?._id || post?.id || "").trim();
    if (postId) return postId;

    if (type === "social" || type === "update") {
      return String(post?.id || "").trim();
    }

    return "";
  } catch {
    return "";
  }
}

function canManageSocialPost(post) {
  return !!getSocialPostDeleteId(post) && isPostOwner(post);
}

async function removePost(post) {
  let id = "";
  try {
    const isDigital =
      isDigitalProductCard(post) ||
      String(post?.type || "")
        .trim()
        .toLowerCase() === "digital" ||
      String(post?.targetType || post?.target?.targetType || "")
        .trim()
        .toLowerCase() === "digital_product";

    id = isDigital
      ? String(
          post?.productId || post?.target?.productId || post?.id || "",
        ).trim()
      : getSocialPostDeleteId(post);

    if (!id) {
      toast(
        isDigital
          ? "Tento digitální produkt nemá ID pro smazání."
          : "Tento typ příspěvku nejde mazat přes social feed.",
      );
      return;
    }
    if (deletingPostIds.has(id)) return;
    if (!window.confirm("Opravdu chceš tento příspěvek smazat?")) return;
    deletingPostIds.add(id);

    const csrfBoot = await fetch("/api/auth/csrf-token", {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    });

    const csrfData = await csrfBoot.json().catch(() => ({}));
    const csrfHeaderName =
      String(csrfData?.headerName || "x-csrf-token").trim() || "x-csrf-token";
    const csrfToken = String(csrfData?.csrfToken || "").trim();

    const deleteHeaders = {};
    if (csrfToken) deleteHeaders[csrfHeaderName] = csrfToken;

    const deleteUrl = isDigital
      ? "/api/plus/digital/products/" + encodeURIComponent(id)
      : "/api/social/posts/" + encodeURIComponent(id);

    const r = await fetch(deleteUrl, {
      method: "DELETE",
      credentials: "include",
      headers: deleteHeaders,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      if (r?.status === 404) {
        openPostMenuId.value = "";
        cancelEditPost();
        toast(
          isDigital
            ? "Digitální produkt nebyl na /api/plus/digital/products nalezen."
            : "Tento záznam není SocialPost a nelze ho smazat přes /api/social/posts.",
        );
        return;
      }
      toast(
        d?.message ||
          (isDigital
            ? "Nepodařilo se smazat digitální produkt."
            : "Nepodařilo se smazat příspěvek."),
      );
      return;
    }

    feed.value = feed.value.filter((x) => {
      const xid = String(
        x?.productId ||
          x?.target?.productId ||
          x?.id ||
          x?._id ||
          x?.postId ||
          "",
      ).trim();
      return xid !== id;
    });

    openPostMenuId.value = "";
    cancelEditPost();
    toast(
      isDigital ? "Digitální produkt byl smazán." : "Příspěvek byl smazán.",
    );
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.postDeleteFailed", "Nepodařilo se smazat příspěvek."));
  } finally {
    if (id) deletingPostIds.delete(id);
  }
}

// TM_SOCIAL_REAL_LIKE_V2

const likesModalOpen = ref(false);
const likesList = ref([]);
const likesModalPost = ref(null);

function likeUserName(u) {
  const raw = String(
    u?.name ||
      u?.displayName ||
      u?.fullName ||
      u?.handle ||
      u?.username ||
      u?.profile?.displayName ||
      u?.profile?.name ||
      u?.user?.name ||
      u?.user?.displayName ||
      u?.user?.fullName ||
      u?.user?.handle ||
      u?.user?.username ||
      u?.user?.profile?.displayName ||
      u?.user?.profile?.name ||
      u?.email ||
      u?.user?.email ||
      "",
  ).trim();

  if (!raw) return "Někdo";
  if (raw.includes("@")) return raw.split("@")[0];
  // TM_SOCIAL_NORMALIZE_LIKES_V2
  return raw
    .replace(/^@+/, "")
    .replace(/\s*[✅✔️☑️]+\s*$/u, "")
    .trim();
}

function likeUserAvatar(u) {
  return String(
    u?.avatarUrl ||
      u?.profile?.avatarUrl ||
      u?.user?.avatarUrl ||
      u?.user?.profile?.avatarUrl ||
      u?.creator?.avatarUrl ||
      u?.creator?.profile?.avatarUrl ||
      "",
  ).trim();
}

function likeUserInitial(u) {
  return (likeUserName(u).slice(0, 1) || "N").toUpperCase();
}

function likePreviewUsers(post) {
  const arr = Array.isArray(post?.likesPreview) ? post.likesPreview : [];
  return arr.filter(Boolean).slice(0, 3);
}

async function hydrateLikesPreview(post) {
  try {
    if (!post?.id) return;
    const r = await fetch("/api/social/posts/" + post.id + "/likes", {
      credentials: "include",
    });
    const d = await r.json();
    const items = Array.isArray(d?.items) ? d.items : [];
    post.likesPreview = items.slice(0, 3);
    if (typeof d?.likesCount !== "undefined") {
      post.likesCount = Number(d.likesCount || 0);
    } else if (!post.likesCount) {
      post.likesCount = items.length;
    }
  } catch (e) {
    console.error(e);
  }
}

async function openLikes(post) {
  try {
    const r = await fetch("/api/social/posts/" + post.id + "/likes", {
      credentials: "include",
    });
    const d = await r.json();
    const items = Array.isArray(d?.items) ? d.items : [];
    likesList.value = items;
    likesModalPost.value = post || null;
    if (post) {
      post.likesPreview = items.slice(0, 3);
      if (typeof d?.likesCount !== "undefined") {
        post.likesCount = Number(d.likesCount || 0);
      }
    }
    likesModalOpen.value = true;
  } catch (e) {
    console.error(e);
  }
}

const emojiPickerOpen = ref(false);
const emojiPickerX = ref(null);
const emojiPickerY = ref(null);
const emojiPickerMode = ref("composer");
const emojiPickerTargetPostId = ref("");
const emojiPickerTargetCommentId = ref("");

const composerTextareaRef = ref(null);
const commentInputRefs = ref({});
const commentEditRefs = ref({});

function setCommentInputRef(postId, el) {
  const id = String(postId || "").trim();
  if (!id) return;
  if (el) commentInputRefs.value[id] = el;
  else delete commentInputRefs.value[id];
}

function setCommentEditRef(commentId, el) {
  const id = String(commentId || "").trim();
  if (!id) return;
  if (el) commentEditRefs.value[id] = el;
  else delete commentEditRefs.value[id];
}

function getEmojiPickerPos(event) {
  try {
    const btn = event?.currentTarget;
    if (!btn?.getBoundingClientRect) return { x: null, y: null };

    const r = btn.getBoundingClientRect();

    const pickerWidth = 400;
    const pickerHeight = 460;
    const gap = 10;
    const edge = 12;

    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;

    let x = Math.round(r.left);
    let y = Math.round(r.bottom + gap);

    // Když by picker přetékal doprava, posuň ho doleva
    if (x + pickerWidth > vw - edge) {
      x = Math.max(edge, vw - pickerWidth - edge);
    }

    // Když dole není místo, otevři ho NAD tlačítkem
    if (y + pickerHeight > vh - edge) {
      y = Math.round(r.top - pickerHeight - gap);
    }

    // Když ani nahoře není dost místa, clampni do viewportu
    if (y < edge) y = edge;

    return { x, y };
  } catch (_) {
    return { x: null, y: null };
  }
}

function openEmojiPicker(mode, event, payload = null) {
  const pos = getEmojiPickerPos(event);
  emojiPickerMode.value = String(mode || "composer");
  emojiPickerTargetPostId.value = String(payload?.postId || "").trim();
  emojiPickerTargetCommentId.value = String(payload?.commentId || "").trim();
  emojiPickerX.value = pos.x;
  emojiPickerY.value = pos.y;
  emojiPickerOpen.value = true;
}

function closeEmojiPicker() {
  emojiPickerOpen.value = false;
}

function insertEmojiAtCursor(currentValue, el, emoji) {
  const value = String(currentValue || "");
  if (el && typeof el.selectionStart === "number") {
    const start = Number(el.selectionStart || 0);
    const end = Number(el.selectionEnd ?? start);
    const nextValue = value.slice(0, start) + emoji + value.slice(end);
    const nextPos = start + emoji.length;

    setTimeout(() => {
      try {
        el.focus();
        el.setSelectionRange(nextPos, nextPos);
      } catch (_) {}
    }, 0);

    return nextValue;
  }

  return value + emoji;
}

function findFeedPostById(postId) {
  const id = String(postId || "").trim();
  if (!id) return null;
  return (
    (Array.isArray(feed.value) ? feed.value : []).find(
      (p) => String(p?.id || "").trim() === id,
    ) || null
  );
}

function findFeedCommentById(commentId) {
  const id = String(commentId || "").trim();
  if (!id) return null;

  for (const post of Array.isArray(feed.value) ? feed.value : []) {
    const items = Array.isArray(post?.comments) ? post.comments : [];
    const comment = items.find(
      (c) => String(c?.id || c?.commentId || "").trim() === id,
    );
    if (comment) return { post, comment };
  }

  return null;
}

function onEmojiPick(item) {
  const emoji = String(item?.char || item || "").trim();
  if (!emoji) return;

  if (emojiPickerMode.value === "composer") {
    composerText.value = insertEmojiAtCursor(
      composerText.value,
      composerTextareaRef.value,
      emoji,
    );
    setTimeout(() => {
      try {
        composerTextareaRef.value?.focus();
      } catch (_) {}
    }, 0);
    return;
  }

  if (emojiPickerMode.value === "comment") {
    const post = findFeedPostById(emojiPickerTargetPostId.value);
    if (!post) return;

    const el = commentInputRefs.value[String(post.id || "").trim()] || null;
    post.newComment = insertEmojiAtCursor(post.newComment, el, emoji);

    setTimeout(() => {
      try {
        el?.focus();
      } catch (_) {}
    }, 0);
    return;
  }

  if (emojiPickerMode.value === "comment-edit") {
    const hit = findFeedCommentById(emojiPickerTargetCommentId.value);
    if (!hit?.comment) return;

    const commentId = String(
      hit.comment?.id || hit.comment?.commentId || "",
    ).trim();

    const el = commentEditRefs.value[commentId] || null;
    hit.comment.editText = insertEmojiAtCursor(hit.comment.editText, el, emoji);

    setTimeout(() => {
      try {
        el?.focus();
      } catch (_) {}
    }, 0);
  }
}

function formatTimeAgo(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "právě teď";
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "právě teď";
  if (diffMin < 60) return `${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD} d`;
  return d.toLocaleDateString(isClient ? "cs-CZ" : undefined);
}

async function toggleComments(post) {
  post.showComments = !post.showComments;

  if (!post.showComments) return;

  if (post.commentsLoaded) return;

  post.commentsLoading = true;

  try {
    const r = await fetch(`/api/social/posts/${post.id}/comments`, {
      credentials: "include",
    });

    const d = await r.json();

    const items = Array.isArray(d?.items) ? d.items : d?.data?.items || [];

    post.comments = items.map((x) => normalizeCommentItem(x));
    post.commentsLoaded = true;

    post.commentsCount = post.comments.length;
  } catch (e) {
    console.error(e);
  } finally {
    post.commentsLoading = false;
  }
}

async function sendComment(post) {
  const text = String(post.newComment || "").trim();
  if (!text) return;

  try {
    const csrfToken = await __tmFetchCsrfToken();

    const r = await fetch(`/api/social/posts/${post.id}/comments`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
      },
      body: JSON.stringify({ text }),
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se odeslat komentář.");
      return;
    }

    const comment = d?.comment || d?.data?.comment;

    if (!comment) return;

    if (!Array.isArray(post.comments)) post.comments = [];

    const normalizedComment = normalizeCommentItem(comment);

    post.comments.unshift(normalizedComment);
    post.newComment = "";

    post.commentsCount = Number(post.commentsCount || 0) + 1;
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.commentSendFailed", "Nepodařilo se odeslat komentář."));
  }
}

async function deleteComment(post, comment) {
  try {
    const commentId = String(comment?.id || comment?.commentId || "").trim();
    if (!commentId) return;

    if (!window.confirm("Opravdu chceš tento komentář smazat?")) return;

    const csrfToken = await __tmFetchCsrfToken();

    const r = await fetch(`/api/social/comments/${commentId}`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
      },
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se smazat komentář.");
      return;
    }

    if (Array.isArray(post.comments)) {
      post.comments = post.comments.filter(
        (x) => String(x?.id || x?.commentId || "") !== commentId,
      );
    }

    if (typeof d?.data?.commentsCount !== "undefined") {
      post.commentsCount = Number(d.data.commentsCount || 0);
    } else {
      post.commentsCount = Math.max(0, Number(post.commentsCount || 0) - 1);
    }

    toast(socialT("social.toast.commentDeleted", "Komentář byl smazán."));
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.commentDeleteFailed", "Nepodařilo se smazat komentář."));
  }
}

function startEditComment(comment) {
  comment.editing = true;
  comment.editText = comment.text;
}

function cancelEditComment(comment) {
  comment.editing = false;
  comment.editText = "";
}

async function saveComment(post, comment) {
  const text = String(comment.editText || "").trim();
  if (!text) return;

  const commentId = String(comment?.id || comment?.commentId || "").trim();

  try {
    const csrfToken = await __tmFetchCsrfToken();

    const r = await fetch(`/api/social/comments/${commentId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
      },
      body: JSON.stringify({ text }),
    });

    const d = await r.json();

    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se upravit komentář.");
      return;
    }

    comment.text = text;
    comment.editing = false;
    comment.editText = "";

    toast(socialT("social.toast.commentUpdated", "Komentář upraven."));
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.commentUpdateFailed", "Nepodařilo se upravit komentář."));
  }
}

async function toggleCommentLike(comment) {
  try {
    const commentId = String(comment?.id || comment?.commentId || "").trim();
    if (!commentId) return;

    const csrfToken = await __tmFetchCsrfToken();

    const r = await fetch(`/api/social/comments/${commentId}/like`, {
      method: "POST",
      credentials: "include",
      headers: {
        ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
      },
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se olajkovat komentář.");
      return;
    }

    comment.liked = !!(d?.liked ?? d?.data?.liked);
    comment.likesCount = Number(
      d?.likesCount ?? d?.data?.likesCount ?? comment.likesCount ?? 0,
    );

    if (d?.comment || d?.data?.comment) {
      const updated = d?.comment || d?.data?.comment;
      comment.likesPreview = Array.isArray(updated?.likesPreview)
        ? updated.likesPreview
        : comment.likesPreview || [];
      comment.editedAt = updated?.editedAt || comment.editedAt || null;
    }
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.commentLikeFailed", "Nepodařilo se olajkovat komentář."));
  }
}

async function openCommentLikes(comment) {
  try {
    const commentId = String(comment?.id || comment?.commentId || "").trim();
    if (!commentId) return;

    const r = await fetch(`/api/social/comments/${commentId}/likes`, {
      credentials: "include",
    });

    const d = await r.json().catch(() => ({}));
    if (!r.ok || d?.ok === false) {
      toast(d?.message || "Nepodařilo se načíst lajky komentáře.");
      return;
    }

    likesUsers.value = Array.isArray(d?.items) ? d.items : d?.data?.items || [];
    likesModalPost.value = {
      id: commentId,
      text: comment.text || "Komentář",
    };
    likesModalOpen.value = true;
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.commentLikesLoadFailed", "Nepodařilo se načíst lajky komentáře."));
  }
}

// ---------------------------------------------------------------------------
// Mock feed – fallback, když API spadne nebo vrátí prázdno
// ---------------------------------------------------------------------------
function buildMockFeed() {
  return [
    {
      id: "f1",
      type: "marketplace",
      typeLabel: "Marketplace nabídka",
      emoji: "🛒",
      author: "Fitness trenér",
      timeAgo: "před 10 min",
      meta: "Fitness / digitální jídelníček",
      text: "Spouštím nový digitální balíček: 8týdenní jídelníček + tréninkový plán, vše jako PDF + tabulky.",
      highlight: "📦 Digitální balíček • 890 Kč • BONUS: soukromá Q&A skupina",
      to: { name: ROUTE_NAMES.KATEGORIE, query: { tab: "marketplace" } },
      ctaLabel: "Zobrazit podobné nabídky",
    },
    {
      id: "f2",
      type: "auctions",
      typeLabel: "Aukce / bazar",
      emoji: "🎯",
      author: "SBĚRATEL • Retro konzole",
      timeAgo: "před 25 min",
      meta: "Aukce / elektronika",
      text: "Otevírám aukci na limitovanou retro konzoli s originálním balením. Končí dnes večer.",
      highlight: "⏱ Aktuální příhoz: 2 900 Kč • Zbývá 5 hodin",
      to: { name: ROUTE_NAMES.KATEGORIE, query: { tab: "auctions" } },
      ctaLabel: "Mrknout na aukce",
    },
    {
      id: "f3",
      type: "jobs",
      typeLabel: "Práce & projekty",
      emoji: "💼",
      author: "Web studio Trezzo Dev",
      timeAgo: "před 1 h",
      meta: "Frontend / Vue / remote",
      text: "Hledáme freelance Vue vývojáře na dlouhodobou spolupráci. Moderní stack, remote, rozumné deadliny.",
      highlight: "💻 Freelance • Vue 3 / Vite • dlouhodobě",
      to: { name: ROUTE_NAMES.KATEGORIE, query: { tab: "jobs" } },
      ctaLabel: "Zobrazit nabídky práce",
    },
    {
      id: "f4",
      type: "digital",
      typeLabel: "Digitální produkt",
      emoji: "📦",
      author: "Content creator • Flixy",
      timeAgo: "před 2 h",
      meta: "Video kurz / členství",
      text: "Právě jsem nahrál nový modul do video kurzu: jak nastavit funnel pro digitální produkty na Trezzu.",
      highlight: "🎬 Flixy + Digitální produkt • dostupné pro PLUS / BIZ",
      to: { name: ROUTE_NAMES.DIGITAL_MARKET },
      ctaLabel: "Otevřít digitální sekci",
    },
    {
      id: "f5",
      type: "update",
      typeLabel: "Komunitní update",
      emoji: "🗣️",
      author: "Trezzo tým",
      timeAgo: "před 3 h",
      meta: "Platforma / roadmap",
      text: "Připravujeme social modul: stories, reakce, komentáře a propojení s messengerem.",
      highlight:
        "🧩 Social layer nad marketplace, Jobs a Digitálem – všechno v jedné appce.",
      to: null,
      ctaLabel: null,
    },
  ];
}

// ---------------------------------------------------------------------------
// FEED STATE
// ---------------------------------------------------------------------------
const feed = ref(
  ((buildMockFeed && buildMockFeed()) || []).map(withViewerOverlay),
);
const isLoadingFeed = ref(false);
const feedError = ref(null);
// ---------------------------------------------------------------------------
// TM_SOCIAL_LATEST_MARKET_V1
// Latest Marketplace listings (small, limited) → keeps Social feed fast.
// ---------------------------------------------------------------------------
const latestMarket = ref([]);
const isLoadingMarket = ref(false);
const marketError = ref(null);

async function loadLatestMarket() {
  isLoadingMarket.value = true;
  marketError.value = null;
  try {
    // best-effort: backend may ignore unknown params; we keep it safe + small.
    const res = await marketplaceApi.list({
      limit: 8,
      page: 1,
      status: "PUBLISHED",
      sort: "createdAt:desc",
    });
    const items = res?.data?.items || res?.items || [];
    latestMarket.value = (Array.isArray(items) ? items : []).slice(0, 8);
  } catch (e) {
    console.error("[Social] latest market error:", e);
    marketError.value = "Nepodařilo se načíst nejnovější inzeráty.";
    latestMarket.value = [];
  } finally {
    isLoadingMarket.value = false;
  }
}

// aktivní filtr
const activeFilter = ref("all");

const feedFilters = [
  FEED_TYPE_META.all,
  FEED_TYPE_META.marketplace,
  FEED_TYPE_META.auctions,
  FEED_TYPE_META.jobs,
  FEED_TYPE_META.digital,
  FEED_TYPE_META.wanted,
  FEED_TYPE_META.update,
];

// ---------------------------------------------------------------------------
// Normalizace itemu z API → FE struktura
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// TM_SOCIAL_VIEWER_OVERLAY_V1
// Attach viewer (SSoT) context to any feed item (API + mock + newly created)
// ---------------------------------------------------------------------------
function withViewerOverlay(item) {
  const it = item && typeof item === "object" ? item : null;
  const overlay = creatorOverlay?.value || null;
  if (!it) return it;
  // do not mutate source object (defensive copy)
  const out = Array.isArray(it) ? it.slice() : { ...it };
  out.viewerOverlay = overlay;
  // TM_SOCIAL_VIEWER_OVERLAY_PROPAGATE_HANDLE_V1
  // If API item has no creatorHandle/slug, propagate from viewer overlay (SSoT)
  try {
    const oc = overlay && overlay.creator ? overlay.creator : null;
    if (oc) {
      const oh = String(oc.handle || oc.slug || oc.username || "").trim();
      const os = String(oc.slug || oc.handle || oc.username || "").trim();
      if (!String(out.creatorHandle || "").trim() && oh) out.creatorHandle = oh;
      if (!String(out.creatorSlug || "").trim() && os) out.creatorSlug = os;
      if (!String(out.authorHandle || "").trim() && oh) out.authorHandle = oh;
    }
  } catch {}
  // /TM_SOCIAL_VIEWER_OVERLAY_PROPAGATE_HANDLE_V1
  return out;
}

/* TM_SOCIAL_AUCTION_FEED_TARGET_V1 */
function auctionFeedHref(post) {
  const rawId = String(post?.auctionId || post?.id || "").replace(/^auction_/, "").trim();
  const href = String(post?.href || "").trim();
  if (href) return href;
  return rawId ? "/auction/" + encodeURIComponent(rawId) : "";
}

function openAuctionFeedTarget(post) {
  const href = auctionFeedHref(post);
  if (!href) {
    toast(socialT("social.toast.auctionOpenFailed", "Aukci se nepodařilo otevřít."));
    return;
  }
  router.push(href).catch(() => {});
}
/* /TM_SOCIAL_AUCTION_FEED_TARGET_V1 */

function normalizeFeedItem(raw) {
  const rawType = String(raw?.type || "").toLowerCase();
  const rawTargetType = String(
    raw?.targetType || raw?.target?.targetType || "",
  ).toLowerCase();

  const typeAliases = {
    social: "update",
    photo: "update",
    video: "update",
    market: "marketplace",
    market_listing: "marketplace",
    listing: "marketplace",
    digital_product: "digital",
    product: "digital",
    auction: "auctions",
    auctions_feed_card: "auctions",
    auction_feed_card: "auctions",
  };

  const typeKey = FEED_TYPE_META[rawType]
    ? rawType
    : FEED_TYPE_META[rawTargetType]
      ? rawTargetType
      : typeAliases[rawType] || typeAliases[rawTargetType] || "update";

  const meta = FEED_TYPE_META[typeKey];

  const createdAt = raw.createdAt || raw.created_at || new Date().toISOString();

  const feedOrigin = String(raw?.__feedOrigin || raw?.feedOrigin || "").trim();

  const canonicalPostId = String(
    raw.postId || raw._id || raw.target?.postId || raw.meta?.postId || "",
  ).trim();

  const displayId = String(
    canonicalPostId ||
      raw.id ||
        raw.auctionId ||
      raw.productId ||
      raw.listingId ||
      raw._id ||
      "",
  ).trim();

  return {
    id: displayId || Math.random().toString(36).slice(2),
    _id: canonicalPostId,
    postId: canonicalPostId,
    type: typeKey,
    __feedOrigin: feedOrigin || null,
    typeLabel: raw.typeLabel || meta.label,
    emoji: raw.emoji || meta.icon,
    avatarUrl:
      raw.avatarUrl ||
      raw.authorAvatarUrl ||
      raw.author?.avatarUrl ||
      raw.author?.profile?.avatarUrl ||
      raw.author?.user?.avatarUrl ||
      raw.author?.user?.profile?.avatarUrl ||
      raw.creator?.avatarUrl ||
      raw.creator?.profile?.avatarUrl ||
      raw.creator?.user?.avatarUrl ||
      raw.creator?.user?.profile?.avatarUrl ||
      raw.creatorProfile?.avatarUrl ||
      raw.creatorProfile?.profile?.avatarUrl ||
      raw.creatorProfile?.user?.avatarUrl ||
      raw.creatorProfile?.user?.profile?.avatarUrl ||
      raw.user?.avatarUrl ||
      raw.user?.profile?.avatarUrl ||
      raw.owner?.avatarUrl ||
      raw.owner?.profile?.avatarUrl ||
      (String(
        raw.ownerUserId || raw.authorUserId || raw.creatorUserId || "",
      ).trim() &&
      String(
        raw.ownerUserId || raw.authorUserId || raw.creatorUserId || "",
      ).trim() === String(currentUserId.value || "").trim()
        ? currentUser.value?.avatarUrl ||
          currentUser.value?.profile?.avatarUrl ||
          currentUser.value?._raw?.avatarUrl ||
          currentUser.value?._raw?.profile?.avatarUrl ||
          ""
        : ""),
    author:
      raw.creatorName ||
      raw.creator?.displayName ||
      raw.creator?.name ||
      raw.creatorProfile?.displayName ||
      raw.creatorProfile?.name ||
      raw.authorName ||
      raw.author?.name ||
      raw.author?.email ||
      raw.author ||
      "Uživatel Trezzo",
    // TM_SOCIAL_AUTHOR_HANDLE_FIELDS_V1
    creatorHandle:
      raw.creatorHandle ||
      raw.creator?.handle ||
      raw.creator?.slug ||
      raw.creator?.username ||
      raw.authorHandle ||
      raw.author?.handle ||
      raw.author?.slug ||
      raw.author?.username ||
      "",
    // TM_SOCIAL_AUTHOR_SLUG_FIELDS_V1
    creatorSlug:
      raw.creatorSlug ||
      raw.creator?.slug ||
      raw.creator?.handle ||
      raw.creator?.username ||
      raw.creatorHandle ||
      raw.authorHandle ||
      raw.author?.slug ||
      raw.author?.handle ||
      raw.author?.username ||
      "",
    creatorName:
      raw.creatorName ||
      raw.creator?.displayName ||
      raw.creator?.name ||
      raw.authorName ||
      raw.author?.name ||
      "",
    authorHandle:
      raw.authorHandle ||
      raw.author?.handle ||
      raw.author?.slug ||
      raw.author?.username ||
      "",
    ownerUserId: String(
      raw.ownerUserId ||
        raw.authorUserId ||
        raw.author?.userId ||
        raw.author?._id ||
        raw.creator?.userId ||
        raw.creator?.ownerUserId ||
        raw.owner?.userId ||
        raw.owner?._id ||
        "",
    ).trim(),
    isOwnPost:
      String(
        raw.ownerUserId ||
          raw.authorUserId ||
          raw.author?.userId ||
          raw.author?._id ||
          raw.creator?.userId ||
          raw.creator?.ownerUserId ||
          raw.owner?.userId ||
          raw.owner?._id ||
          "",
      ).trim() &&
      String(
        raw.ownerUserId ||
          raw.authorUserId ||
          raw.author?.userId ||
          raw.author?._id ||
          raw.creator?.userId ||
          raw.creator?.ownerUserId ||
          raw.owner?.userId ||
          raw.owner?._id ||
          "",
      ).trim() === String(currentUserId.value || "").trim(),
    timeAgo: raw.timeAgo || formatTimeAgo(createdAt),
    // TM_SOCIAL_EBOOK_FEED_CARD_V6
    meta:
      raw.meta?.text ||
      raw.metaText ||
      raw.context ||
      (String(
        raw?.targetType || raw?.target?.targetType || "",
      ).toLowerCase() === "digital_product"
        ? "📘 E-book / digitální produkt"
        : raw.meta || ""),
    text:
      String(
        raw.text ||
          raw.content ||
          raw.description ||
          raw.excerpt ||
          raw.target?.description ||
          raw.meta?.description ||
          "",
      ).trim() || "Bez textu",

    title: raw.title || raw.target?.title || raw.name || "",

    description:
      raw.description || raw.target?.description || raw.excerpt || "",

    price: raw.price ?? raw.target?.price ?? null,

    currency: raw.currency || raw.target?.currency || "CZK",

    categorySlug: raw.categorySlug || raw.target?.categorySlug || "",

    coverUrl:
      raw.coverUrl ||
      raw.target?.coverUrl ||
      raw.thumbnailUrl ||
      raw.target?.thumbnailUrl ||
      raw.posterUrl ||
      raw.target?.posterUrl ||
      raw.meta?.coverUrl ||
      raw.meta?.thumbnailUrl ||
      raw.meta?.posterUrl ||
      raw.meta?.previewUrl ||
      raw.meta?.fileUrl ||
      raw.cover ||
      raw.target?.cover ||
      raw.imageUrl ||
      raw.target?.imageUrl ||
      "",

    images: (() => {
      const acc = [];
      const pushArr = (v) => {
        if (!v) return;
        if (Array.isArray(v)) acc.push(...v);
        else acc.push(v);
      };
      pushArr(raw.images);
      pushArr(raw.target?.images);
      pushArr(raw.photos);
      pushArr(raw.target?.photos);
      pushArr(raw.gallery);
      pushArr(raw.target?.gallery);
      pushArr(raw.imageUrl);
      pushArr(raw.target?.imageUrl);
      pushArr(raw.coverUrl);
      pushArr(raw.target?.coverUrl);
      pushArr(raw.thumbnailUrl);
      pushArr(raw.target?.thumbnailUrl);
      pushArr(raw.posterUrl);
      pushArr(raw.target?.posterUrl);
      pushArr(raw.meta?.coverUrl);
      pushArr(raw.meta?.previewUrl);
      pushArr(raw.meta?.fileUrl);
      const urls = acc
        .map((m) => {
          if (!m) return null;
          if (typeof m === "string") return m;
          if (typeof m === "object")
            return m.url || m.src || m.href || m.path || null;
          return null;
        })
        .filter(Boolean);
      return Array.from(new Set(urls)).slice(0, 12);
    })(),

    city:
      raw.city ||
      raw.location?.city ||
      raw.target?.city ||
      raw.target?.location?.city ||
      "",

    location:
      raw.location?.city ||
      raw.city ||
      raw.target?.location?.city ||
      raw.target?.city ||
      "",

    likesCount: Number(raw.likesCount || raw.stats?.likes || 0),
    commentsCount: Number(raw.commentsCount || raw.stats?.comments || 0),
    liked: !!raw.liked,
    likesPreview: Array.isArray(raw.likesPreview) ? raw.likesPreview : [],
    media: (function pickMedia(r) {
      const acc = [];
      const pushArr = (v) => {
        if (!v) return;
        if (Array.isArray(v)) acc.push(...v);
        else acc.push(v);
      };

      const isDigital =
        String(r?.type || "")
          .trim()
          .toLowerCase() === "digital" ||
        String(r?.targetType || r?.target?.targetType || "")
          .trim()
          .toLowerCase() === "digital_product";

      const explicitMedia = Array.isArray(r?.media) ? r.media : [];

      if (isDigital && explicitMedia.length > 0) {
        pushArr(explicitMedia);
      } else {
        pushArr(r.images);
        pushArr(r.photos);
        pushArr(r.media);
        pushArr(r.coverUrl);
        pushArr(r.target?.coverUrl);
        pushArr(r.thumbnailUrl);
        pushArr(r.target?.thumbnailUrl);
        pushArr(r.posterUrl);
        pushArr(r.target?.posterUrl);
        pushArr(r.meta?.coverUrl);
        pushArr(r.meta?.thumbnailUrl);
        pushArr(r.meta?.posterUrl);
        pushArr(r.meta?.previewUrl);
        pushArr(r.meta?.fileUrl);
      }

      const seen = new Set();
      const out = [];
      for (const m of acc) {
        if (!m) continue;
        if (typeof m === "string") {
          const url = String(m || "").trim();
          if (!url || seen.has(url)) continue;
          seen.add(url);
          out.push({
            url,
            kind: /\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(url)
              ? "video"
              : "image",
          });
          continue;
        }
        if (typeof m === "object") {
          const url = String(m.url || m.src || m.href || m.path || "").trim();
          if (!url || seen.has(url)) continue;
          seen.add(url);
          out.push({
            ...m,
            url,
            kind:
              String(m.kind || m.type || "")
                .trim()
                .toLowerCase() ||
              (/\.(mp4|webm|mov|m4v|m3u8)(\?|#|$)/i.test(url)
                ? "video"
                : "image"),
          });
        }
      }
      return out.slice(0, 10);
    })(raw),

    highlight:
      raw.highlight ||
      (String(
        raw?.targetType || raw?.target?.targetType || "",
      ).toLowerCase() === "digital_product"
        ? String(raw.excerpt || raw.description || raw.text || "").slice(0, 260)
        : ""),
    to:
      raw.to ||
      (raw.routeName
        ? {
            name: raw.routeName,
            params: raw.routeParams || {},
            query: raw.routeQuery || {},
          }
        : null),

    ctaLabel:
      raw.ctaLabel ||
      raw.target?.ctaLabel ||
      (String(
        raw?.targetType || raw?.target?.targetType || "",
      ).toLowerCase() === "digital_product"
        ? "Zobrazit produkt"
        : null),
    targetType: raw.targetType || raw.target?.targetType || null,
    productId:
      raw.productId ||
      raw.target?.productId ||
      raw.target?.id ||
      raw.targetId ||
      raw.meta?.productId ||
      raw.meta?.digitalProductId ||
      raw.meta?.bookId ||
      raw.product?.id ||
      raw.product?._id ||
      raw.digitalProduct?.id ||
      raw.digitalProduct?._id ||
      raw.book?.id ||
      raw.book?._id ||
      null,
    productSlug:
      raw.productSlug ||
      raw.target?.productSlug ||
      raw.meta?.productSlug ||
      raw.product?.slug ||
      raw.digitalProduct?.slug ||
      raw.book?.slug ||
      null,
    coverImage:
      raw.coverImage ||
      raw.target?.coverImage ||
      raw.meta?.coverImage ||
      raw.product?.coverImage ||
      raw.digitalProduct?.coverImage ||
      raw.book?.coverImage ||
      null,
    coverImageUrl:
      raw.coverImageUrl ||
      raw.target?.coverImageUrl ||
      raw.meta?.coverImageUrl ||
      raw.product?.coverImageUrl ||
      raw.digitalProduct?.coverImageUrl ||
      raw.book?.coverImageUrl ||
      null,
    imageUrl:
      raw.imageUrl ||
      raw.target?.imageUrl ||
      raw.meta?.imageUrl ||
      raw.product?.imageUrl ||
      raw.digitalProduct?.imageUrl ||
      raw.book?.imageUrl ||
      null,
    coverUrl:
      raw.coverUrl ||
      raw.target?.coverUrl ||
      raw.meta?.coverUrl ||
      raw.product?.coverUrl ||
      raw.digitalProduct?.coverUrl ||
      raw.book?.coverUrl ||
      null,
    thumbnailUrl:
      raw.thumbnailUrl ||
      raw.target?.thumbnailUrl ||
      raw.meta?.thumbnailUrl ||
      raw.product?.thumbnailUrl ||
      raw.digitalProduct?.thumbnailUrl ||
      raw.book?.thumbnailUrl ||
      null,
    posterUrl:
      raw.posterUrl ||
      raw.target?.posterUrl ||
      raw.meta?.posterUrl ||
      raw.product?.posterUrl ||
      raw.digitalProduct?.posterUrl ||
      raw.book?.posterUrl ||
      null,
    previewUrl:
      raw.previewUrl ||
      raw.target?.previewUrl ||
      raw.meta?.previewUrl ||
      raw.product?.previewUrl ||
      raw.digitalProduct?.previewUrl ||
      raw.book?.previewUrl ||
      null,
    listingId:
      raw.listingId || raw.target?.listingId || raw.meta?.listingId || null,
    listingSlug:
      raw.listingSlug ||
      raw.target?.listingSlug ||
      raw.meta?.listingSlug ||
      null,
  };
}

// ---------------------------------------------------------------------------
// Načtení feedu z reálného API (/api/social/feed)
// ---------------------------------------------------------------------------

// TM_STORIES_REALFEED_V3 (script)
// Real stories trays (/api/stories/feed). Keeps UI lightweight; viewer later.
const storyTrays = ref([]);
const isDev = import.meta.env.DEV;
let __storiesLoadInFlight = null;
let __storiesLoadedOnce = false;

// TM_STORIES_ONMOUNT_LOAD_V1
try {
  onMounted(() => {
    // dedupe: stories load is handled by the main lifecycle mount below
  });
} catch (_) {}
// /TM_STORIES_ONMOUNT_LOAD_V1
/* TM_STORIES_REFETCH_ON_ROUTE_V2 */
try {
  const _storyRoute = useRoute();
  watch(
    () => String(_storyRoute.query?.r || ""),
    () => {
      try {
        loadStories();
      } catch {}
    },
    { immediate: false },
  );
} catch {}
/* /TM_STORIES_REFETCH_ON_ROUTE_V2 */

async function loadStories() {
  try {
    const qs = new URLSearchParams();
    qs.set("limitOwners", "10");
    const res = await fetch(`/api/stories/feed?${qs.toString()}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    const payload = await res.json().catch(() => ({}));
    const trays = Array.isArray(payload)
      ? payload
      : payload?.trays ||
        payload?.items ||
        payload?.data?.trays ||
        payload?.data?.items ||
        [];
    const traysArr = Array.isArray(trays) ? trays : [];

    storyTrays.value = traysArr;
  } catch (e) {
    console.error("[Stories] loadStories error:", e);
    storyTrays.value = [];
  }
}

function openStoryTray(t) {
  try {
    const tray = t || null;
    const items = Array.isArray(tray?.items) ? tray.items : [];
    if (!tray || !items.length) return;

    storyViewer.open = true;
    storyViewer.activeTray = tray;
    storyViewer.items = items;
    storyViewer.activeIndex = 0;
    storyViewer.mediaUrl = "";
    storyViewer.mediaError = "";

    storyViewer.owner = tray?.owner || null;
    storyViewer.caption = String(items?.[0]?.caption || "");
    storyViewer.linkUrl = "";
    storyViewer.editor = null;

    storyViewer.reaction = "";
    storyViewer.replyDraft = "";
    storyViewer.replyBusy = false;
    storyViewer.actionMsg = "";
    storyViewer.showReactions = false;
    storyViewer.paused = false;

    _resetStoryProgress();
    _resolveActiveMedia();
    _startStoryTicker();

    try {
      if (typeof _loadActiveStoryDetail === "function")
        _loadActiveStoryDetail();
    } catch (_) {}

    try {
      if (typeof _markActiveSeen === "function") _markActiveSeen();
    } catch (_) {}
  } catch (e) {
    console.error("[Stories] openStoryTray error", e);
    try {
      toast("Story viewer error");
    } catch (_) {}
  }
} // /TM_STORIES_REALFEED_V3 (script)

// TM_STORIES_VIEWER_V1 (state + helpers)
const storyVideo = ref(null);
const storyImg = ref(null);
const storyAudio = ref(null);
const storyViewerOverlay = ref(null);

const storyViewer = reactive({
  _seenIds: null,
  open: false,
  activeTray: null,
  activeIndex: 0,
  mediaUrl: "",
  mediaError: "",

  owner: null,
  caption: "",
  linkUrl: "",
  editor: null,
  reaction: "",
  replyDraft: "",
  replyBusy: false,
  actionMsg: "",
  showReactions: false,
  paused: false,
  items: [],

  // TM_STORIES_META_V1 (counts + replies)
  meta: { counts: {}, repliesCount: 0 },
  progressMs: 0,
  durationMs: 6500,
  _ticker: null,
  _openedAt: 0,
  _resolving: false,
});

// TM_STORIES_ESC_CLOSE_V1: focus overlay so @keydown works (ESC closes)
try {
  watch(
    () => !!storyViewer.open,
    (v) => {
      if (!v) return;
      nextTick(() => {
        try {
          storyViewerOverlay?.value?.focus?.();
        } catch (_) {}
      });
    },
  );
} catch (_) {}
const canPrev = computed(() => {
  const idx = Number(storyViewer.activeIndex || 0);
  return idx > 0;
});
const canNext = computed(() => {
  const arr = storyViewer.activeTray?.items || [];
  const idx = Number(storyViewer.activeIndex || 0);
  return idx < arr.length - 1;
});
const activeItem = computed(() => {
  const arr = storyViewer.activeTray?.items || [];
  return arr[Number(storyViewer.activeIndex || 0)] || null;
});
Object.defineProperty(storyViewer, "activeItem", {
  get() {
    return activeItem.value;
  },
});

function closeStoryViewer() {
  try {
    if (storyViewer) storyViewer.showReactions = false;
  } catch (_) {}

  storyViewer.open = false;
  storyViewer.activeTray = null;
  storyViewer.activeIndex = 0;
  storyViewer.mediaUrl = "";
  storyViewer.mediaError = "";

  storyViewer.owner = null;
  storyViewer.caption = "";
  storyViewer.linkUrl = "";
  storyViewer.editor = null;
  storyViewer.items = [];
  storyViewer.paused = false;

  storyViewer.reaction = "";
  storyViewer.replyDraft = "";
  storyViewer.replyBusy = false;
  storyViewer.actionMsg = "";
  storyViewer.progressMs = 0;
  storyViewer.durationMs = 40000;
  storyViewer._openedAt = 0;

  try {
    if (storyAudio.value) {
      storyAudio.value.pause();
      storyAudio.value.currentTime = 0;
    }
  } catch (_) {}

  _stopStoryTicker();
}

// TM_STORIES_IG_VIEWER_V1 (progress bars + tap + hold pause)
function storyBarPct(i) {
  const items = storyViewer.items || storyViewer.activeTray?.items || [];
  const n = Array.isArray(items) ? items.length : 0;
  if (!n) return 0;
  const cur = Number(storyViewer.activeIndex || 0);
  if (i < cur) return 100;
  if (i > cur) return 0;
  const d = Math.max(1, Number(storyViewer.durationMs || 6500));
  const p = Math.max(0, Math.min(1, Number(storyViewer.progressMs || 0) / d));
  return Math.round(p * 1000) / 10;
}

function onStoryTapLeft() {
  // TM_STORIES_TAPLEFT_ALWAYS_PREV_V2
  prevStory();
}

function onStoryTapRight() {
  nextStory();
}

function onStoryTapMid() {
  // TM_STORIES_TAPMID_REACTIONS_V6_1
  try {
    if (!storyViewer) return;
    storyViewer.showReactions = !storyViewer.showReactions;
    if (storyViewer.showReactions) pauseStory();
    else resumeStory();
  } catch (_) {}
}

function pickStoryReaction(emoji) {
  // TM_STORIES_TAPMID_REACTIONS_V6_1 + REAL API wire
  try {
    if (!storyViewer) return;

    // map UI emoji -> BE enum (story reactions)
    const map = {
      "❤️": "love",
      "🔥": "fire",
      "😂": "laugh",
      "😮": "wow",
      "👏": "like",
      "😡": "angry",
    };

    const e = String(emoji || "");
    const r = map[e] || "like";

    storyViewer.showReactions = false;
    storyViewer.actionMsg = "Reakce: " + e;

    // send to BE
    try {
      storyReact(r);
    } catch (_) {}

    setTimeout(() => {
      try {
        if (
          storyViewer &&
          storyViewer.actionMsg &&
          String(storyViewer.actionMsg).indexOf("Reakce:") === 0
        ) {
          storyViewer.actionMsg = "";
        }
      } catch (_) {}
    }, 1200);

    resumeStory();
  } catch (_) {}
}

function onStoryHoldStart() {
  if (!storyViewer.open) return;
  storyViewer.paused = true;
  const v = storyViewer._videoEl;
  try {
    if (v && typeof v.pause === "function") v.pause();
  } catch {}
}

function onStoryHoldEnd() {
  if (!storyViewer.open) return;
  if (!storyViewer.paused) return;
  storyViewer.paused = false;
  // keep progress where it was
  storyViewer._openedAt = Date.now() - Number(storyViewer.progressMs || 0);
  const v = storyViewer._videoEl;
  try {
    if (
      v &&
      typeof v.play === "function" &&
      storyViewer.activeItem?.mediaKind === "video"
    )
      v.play();
  } catch {}
}

// TM_STORIES_PAUSE_RESUME_V1 (IG: pause while typing/reply UI)
function pauseStory() {
  try {
    if (!storyViewer.open) return;
    storyViewer.paused = true;
    const v = storyViewer._videoEl;
    try {
      if (v && typeof v.pause === "function") v.pause();
    } catch {}
  } catch {}
}

function resumeStory() {
  try {
    if (!storyViewer.open) return;
    if (!storyViewer.paused) return;
    storyViewer.paused = false;
    // continue from current progress
    storyViewer._openedAt = Date.now() - Number(storyViewer.progressMs || 0);
    const v = storyViewer._videoEl;
    try {
      if (
        v &&
        typeof v.play === "function" &&
        storyViewer.activeItem?.mediaKind === "video"
      )
        v.play();
    } catch {}
  } catch {}
}

// keep latest media refs (optional)
function _syncStoryMediaRefs() {
  try {
    const v = storyVideo && storyVideo.value ? storyVideo.value : null;
    storyViewer._videoEl = v || null;
  } catch {}
}

function prevStory() {
  if (!storyViewer.open) return;

  // IG: if at first story -> go to previous tray (last story)
  try {
    const curIdx = Number(storyViewer.activeIndex || 0);
    if (curIdx <= 0) {
      const trayKey = (t) =>
        String(
          t?.ownerId ||
            t?.owner?._id ||
            t?.owner?.id ||
            t?.ownerEmail ||
            t?.displayName ||
            "",
        );
      const activeKey = trayKey(storyViewer.activeTray || null);
      const trays = Array.isArray(storyTrays?.value) ? storyTrays.value : [];
      let pos = -1;
      for (let i = 0; i < trays.length; i++) {
        if (trayKey(trays[i]) === activeKey) {
          pos = i;
          break;
        }
      }
      if (pos > 0) {
        const prevTray = trays[pos - 1];
        const items = Array.isArray(prevTray?.items) ? prevTray.items : [];
        const last = Math.max(0, items.length - 1);

        storyViewer.activeTray = prevTray || null;
        storyViewer.items = items;
        storyViewer.activeIndex = last;

        _resetStoryProgress();
        _resolveActiveMedia();
        _loadActiveStoryDetail();
        _markActiveSeen();
        return;
      }
      // no previous tray -> restart current
      _resetStoryProgress();
      _resolveActiveMedia();
      _loadActiveStoryDetail();
      _markActiveSeen();
      return;
    }
  } catch (_) {}

  // normal: prev within tray
  if (!canPrev.value) return;
  storyViewer.activeIndex = Math.max(
    0,
    Number(storyViewer.activeIndex || 0) - 1,
  );
  storyViewer.caption = "";
  storyViewer.linkUrl = "";
  storyViewer.editor = null;
  try {
    if (storyAudio.value) {
      storyAudio.value.pause();
      storyAudio.value.currentTime = 0;
    }
  } catch (_) {}
  _resetStoryProgress();
  _resolveActiveMedia();
  _loadActiveStoryDetail();
  _markActiveSeen();
}

function nextStory() {
  if (!storyViewer.open) return;

  // normal: next within tray
  if (canNext.value) {
    storyViewer.activeIndex = Number(storyViewer.activeIndex || 0) + 1;
    storyViewer.caption = "";
    storyViewer.linkUrl = "";
    storyViewer.editor = null;
    try {
      if (storyAudio.value) {
        storyAudio.value.pause();
        storyAudio.value.currentTime = 0;
      }
    } catch (_) {}
    _resetStoryProgress();
    _resolveActiveMedia();
    _loadActiveStoryDetail();
    _markActiveSeen();
    return;
  }

  // TM_STORIES_NEXT_TRAY_V1 (IG): at last story -> go to next tray (first story)
  try {
    const trayKey = (t) =>
      String(
        t?.ownerId ||
          t?.owner?._id ||
          t?.owner?.id ||
          t?.ownerEmail ||
          t?.displayName ||
          "",
      );
    const activeKey = trayKey(storyViewer.activeTray || null);
    const trays = Array.isArray(storyTrays?.value) ? storyTrays.value : [];
    let pos = -1;
    for (let i = 0; i < trays.length; i++) {
      if (trayKey(trays[i]) === activeKey) {
        pos = i;
        break;
      }
    }

    if (pos >= 0 && pos < trays.length - 1) {
      const nextTray = trays[pos + 1];
      const items = Array.isArray(nextTray?.items) ? nextTray.items : [];

      storyViewer.activeTray = nextTray || null;
      storyViewer.items = items;
      storyViewer.activeIndex = 0;
      storyViewer.caption = "";
      storyViewer.linkUrl = "";
      storyViewer.editor = null;

      try {
        if (storyAudio.value) {
          storyAudio.value.pause();
          storyAudio.value.currentTime = 0;
        }
      } catch (_) {}

      _resetStoryProgress();
      _resolveActiveMedia();
      _loadActiveStoryDetail();
      _markActiveSeen();
      return;
    }
  } catch (_) {}

  // no next tray -> close viewer
  closeStoryViewer();
}

function resolveStoryMusicUrl(trackId) {
  const tid = String(trackId || "").trim();
  if (!tid) return "";

  const sid = typeof _activeStoryId === "function" ? _activeStoryId() : "";
  if (sid) {
    return "/api/stories/" + encodeURIComponent(sid) + "/music";
  }

  const TEST_TRACKS = {
    "test-track-001":
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    "test-track-002":
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  };

  return TEST_TRACKS[tid] || "";
}

watch(
  () => String(storyViewer?.editor?.music?.trackId || ""),
  async () => {
    await nextTick();
    try {
      const a = storyAudio.value;
      if (!a) return;
      a.pause();
      a.currentTime = 0;
      a.load();
      const p = a.play?.();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    } catch (_) {}
  },
);

function _resetStoryProgress() {
  storyViewer.progressMs = 0;
  storyViewer._openedAt = Date.now();
  // duration will be adjusted on media load for video
  // duration: image short loop; video keeps real dur from onMediaLoaded
  if (storyViewer.activeItem?.mediaKind === "image")
    storyViewer.durationMs = 6500;
  else if (storyViewer.activeItem?.mediaKind !== "video")
    storyViewer.durationMs = 40000;
}

function barFill(idx) {
  const cur = Number(storyViewer.activeIndex || 0);
  if (idx < cur) return 1;
  if (idx > cur) return 0;
  const d = Math.max(1, Number(storyViewer.durationMs || 6500));
  const p = Math.max(0, Math.min(1, Number(storyViewer.progressMs || 0) / d));
  return p;
}

function formatWhen(iso) {
  try {
    if (!iso) return "";
    const t = new Date(iso).getTime();
    if (!Number.isFinite(t)) return "";
    const diff = Date.now() - t;
    const m = Math.floor(diff / 60000);
    if (m < 1) return "právě teď";
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} h`;
    const d = Math.floor(h / 24);
    return `${d} d`;
  } catch {
    return "";
  }
}

function _startStoryTicker() {
  _stopStoryTicker();
  storyViewer._ticker = setInterval(() => {
    if (!storyViewer.open) return;
    if (storyViewer.paused) return;
    storyViewer.progressMs = Date.now() - (storyViewer._openedAt || Date.now());
    if (storyViewer.progressMs >= (storyViewer.durationMs || 6500)) nextStory();
  }, 120);
}
function _stopStoryTicker() {
  try {
    if (storyViewer._ticker) clearInterval(storyViewer._ticker);
  } catch {}
  storyViewer._ticker = null;
}

function onMediaLoaded(ev) {
  _syncStoryMediaRefs();
  try {
    // if video, use real duration
    const it = storyViewer.activeItem;
    if (it?.mediaKind === "video") {
      const el = ev?.target;
      const dur =
        el && Number.isFinite(el.duration)
          ? Math.floor(el.duration * 1000)
          : 10000;

      // image: duration handled by _resetStoryProgress()
    } else {
      // image: duration handled by _resetStoryProgress()
    }
    storyViewer.mediaError = "";
    _resetStoryProgress();
  } catch {}
}
function onMediaError() {
  storyViewer.mediaError = storyViewer.mediaError || "onerror";
}

// media URL resolver: tries multiple common patterns (until we confirm canonical BE route)

async function _resolveActiveMedia() {
  const it = storyViewer.activeItem;
  storyViewer.mediaUrl = "";
  storyViewer.mediaError = "";
  if (!it?.storyId) return;

  const sid = String(it.storyId || "").trim();
  if (!sid) return;

  // TM_STORIES_VIEWER_MEDIA_CANON_V5
  // Canonical BE route:
  storyViewer.mediaUrl = "/api/stories/" + encodeURIComponent(sid) + "/media";
}
function retryResolveMedia() {
  _resolveActiveMedia();

  _markActiveSeen();
}

// TM_STORIES_VIEWER_SEEN_V1
// TM_STORIES_VIEWER_SEEN_V1_CALLS
async function _markActiveSeen() {
  try {
    if (!storyViewer.open) return;
    const it = storyViewer.activeItem;
    const sid = String(it?.storyId || "").trim();
    if (!sid) return;
    if (!storyViewer._seenIds) storyViewer._seenIds = new Set();
    if (storyViewer._seenIds.has(sid)) return;
    storyViewer._seenIds.add(sid);

    await fetch(`/api/stories/${encodeURIComponent(sid)}/seen`, {
      method: "POST",
      credentials: "include",
      headers: {
        "content-type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ completionPct: 100 }),
    }).catch(() => {});
  } catch (_) {}
}

// TM_STORIES_VIEWER_ACTIONS_V1_CALLS
// TM_STORIES_VIEWER_RAIL_CALLS_V1
const storyReplyInput = ref(null);
function focusStoryReply() {
  try {
    const el =
      storyReplyInput?.value ||
      document.querySelector(".ts-storyviewer__replyInput");
    if (el && typeof el.focus === "function") el.focus();
  } catch (_) {}
}
async function shareStory() {
  try {
    const sid = typeof _activeStoryId === "function" ? _activeStoryId() : "";
    const txt = sid ? "Trezzo Story: " + sid : storyViewer?.mediaUrl || "";
    if (!txt) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ text: txt });
      return;
    }
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      navigator.clipboard.writeText
    ) {
      await navigator.clipboard.writeText(txt);
      storyViewer.actionMsg = "Zkopírováno ✅";
      return;
    }
    storyViewer.actionMsg = txt;
  } catch (_) {
    try {
      storyViewer.actionMsg = "Sdílení se nepovedlo.";
    } catch {}
  }
}

async function _loadActiveStoryDetail() {
  const requestedSid = _activeStoryId();
  try {
    const sid = _activeStoryId();
    if (!sid) return;

    const res = await fetch(`/api/stories/${encodeURIComponent(sid)}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });

    const j = await res.json().catch(() => ({}));
    if (!res.ok || j?.ok === false) return;

    const s = j?.story || j?.data?.story || null;
    if (!s) return;
    if (!requestedSid || String(s?.storyId || "") !== String(requestedSid))
      return;

    storyViewer.caption = String(s.caption || "");
    storyViewer.linkUrl = String(s.linkUrl || "");
    storyViewer.editor = s.editor || null;
    storyViewer.meta = s.stats
      ? {
          ...storyViewer.meta,
          counts: storyViewer.meta?.counts || {},
          repliesCount: storyViewer.meta?.repliesCount || 0,
        }
      : storyViewer.meta;
  } catch (_) {}
}
// /TM_STORIES_VIEWER_RAIL_CALLS_V1

function _activeStoryId() {
  try {
    const tray =
      storyViewer && storyViewer.activeTray ? storyViewer.activeTray : null;
    const items = Array.isArray(tray?.items) ? tray.items : [];
    const idx = Number(storyViewer?.activeIndex || 0);
    const it = items[idx] || null;
    return String(it?.storyId || it?._id || "").trim();
  } catch (_) {
    return "";
  }
}

// TM_STORIES_IG_LIKE_HELPERS_FINAL_V1

function isStoryLiked() {
  try {
    return String(storyViewer?.reaction || "") === "like";
  } catch {
    return false;
  }
}

async function toggleStoryLike() {
  try {
    if (!storyViewer || !storyViewer.open) return;

    const next = isStoryLiked() ? null : "like";

    await storyReact(next);
  } catch {}
}

async function storyReact(reaction) {
  try {
    if (!storyViewer || !storyViewer.open) return;
    const sid = _activeStoryId();
    if (!sid) return;
    const r =
      reaction === undefined || reaction === null
        ? null
        : String(reaction).trim();
    if (r === null) {
      // TM_STORY_REACTIONS_DELETE_V1
      // unlike: remove reaction
      const url = "/api/stories/" + encodeURIComponent(sid) + "/react";

      // canonical: POST {remove:true} (matches BE tests)
      let res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: {
          "content-type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ remove: true }),
      }).catch(() => null);

      // fallback: if server doesnt support POST remove, try DELETE
      if (!res) {
        res = await fetch(url, {
          method: "DELETE",
          credentials: "include",
          headers: { Accept: "application/json" },
        }).catch(() => null);
      }

      const j = res ? await res.json().catch(() => ({})) : {};
      if (!res.ok || j?.ok === false || j?.success === false) {
        storyViewer.actionMsg =
          j?.error?.message || j?.message || "Reakce se nepovedla.";
        return;
      }
      storyViewer.actionMsg = "Reakce odebrána ✅";
      storyViewer.reaction = "";
      return;
    }

    storyViewer.actionMsg = "";
    storyViewer.reaction = r;

    const url = "/api/stories/" + encodeURIComponent(sid) + "/react";
    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        "content-type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ emoji: r, reaction: r }),
    });

    const j = await res.json().catch(() => ({}));
    if (!res.ok || j?.ok === false || j?.success === false) {
      storyViewer.actionMsg =
        j?.error?.message || j?.message || "Reakce se nepovedla.";
      return;
    }
    storyViewer.actionMsg = "Reakce odeslána ✅";
  } catch (_) {
    try {
      storyViewer.actionMsg = "Reakce se nepovedla.";
    } catch {}
  }
}

async function sendStoryReply() {
  try {
    if (!storyViewer || !storyViewer.open) return;
    const sid = _activeStoryId();
    if (!sid) return;

    const msg = String(storyViewer.replyDraft || "").trim();
    if (!msg) return;

    storyViewer.replyBusy = true;
    storyViewer.actionMsg = "";

    const url = "/api/stories/" + encodeURIComponent(sid) + "/reply";
    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        "content-type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ message: msg }),
    });

    const j = await res.json().catch(() => ({}));
    if (!res.ok || j?.ok === false || j?.success === false) {
      storyViewer.actionMsg =
        j?.error?.message || j?.message || "Odpověď se nepovedla.";
      storyViewer.replyBusy = false;
      return;
    }

    storyViewer.replyDraft = "";
    storyViewer.actionMsg = "Odpověď odeslána ✅";
    storyViewer.replyBusy = false;
  } catch (_) {
    try {
      storyViewer.replyBusy = false;
      storyViewer.actionMsg = "Odpověď se nepovedla.";
    } catch {}
  }
}

onBeforeUnmount(() => {
  _stopStoryTicker();
});

/* TM_SOCIAL_MARKETPLACE_RUNTIME_FIX_V6 */
const mediaTrackRefs = new Map();
const activeIndexByPost = reactive({});

function scrollFeedMedia(post, dir) {
  const id = String(post?.id || post?._id || "").trim();
  if (!id) return;
  const el = __tmFeedMediaTrackRefs.get(id);
  if (!el) return;
  const total = Math.max(1, Number(getRenderedPostMedia(post)?.length || 1));
  const current = Math.max(
    0,
    Math.min(total - 1, Number(activeIndexByPost[id] || 0)),
  );
  const next = Math.max(0, Math.min(total - 1, current + Number(dir || 0)));
  el.scrollTo({
    left: next * (el.clientWidth || 1),
    behavior: "smooth",
  });
  activeIndexByPost[id] = next;
}

function __tmFeedSortTs(item) {
  try {
    const x = item || {};
    const raw =
      x.publishedAt || x.createdAt || x.updatedAt || x.scheduledAt || null;
    const t = raw ? new Date(raw).getTime() : 0;
    return Number.isFinite(t) ? t : 0;
  } catch {
    return 0;
  }
}

/* /TM_SOCIAL_MARKETPLACE_RUNTIME_FIX_V6 */

let __tmInitialFeedBootDone = false;
let __tmInitialFeedBootPromise = null;

function __tmAfterFirstPaint(task) {
  try {
    const run = () => {
      try {
        if (typeof task === "function") task();
      } catch (_) {}
    };

    if (
      typeof window !== "undefined" &&
      typeof window.requestAnimationFrame === "function"
    ) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.setTimeout(run, 0);
        });
      });
      return;
    }

    setTimeout(run, 0);
  } catch (_) {}
}

function __tmBootFeedOnce() {
  if (__tmInitialFeedBootDone && __tmInitialFeedBootPromise) {
    return __tmInitialFeedBootPromise;
  }

  __tmInitialFeedBootDone = true;
  __tmInitialFeedBootPromise = loadFeed().catch((e) => {
    __tmInitialFeedBootDone = false;
    throw e;
  });

  return __tmInitialFeedBootPromise;
}

async function loadFeed() {
  isLoadingFeed.value = true;
  feedError.value = null;
  try {
    // TM_SOCIAL_NO_AFFILIATE_BLOCK_V1
    // Affiliate feed is intentionally not loaded in SocialHome initial boot.
    // On production it can return auth-gated 401 and delay first render.
    const socialRes = await get(
      "/social/feed?includeDigital=1&limit=18&digitalLimit=12",
    );

    const socialItems = Array.isArray(socialRes?.data?.items)
      ? socialRes.data.items
      : Array.isArray(socialRes?.items)
        ? socialRes.items
        : [];

    /* TM_SOCIAL_AUCTIONS_FEED_FETCH_V1 */
    let auctionItems = [];
    try {
      const auctionRes = await fetch("/api/auctions/feed/cards?status=ACTIVE&limit=12", {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const auctionPayload = await auctionRes.json().catch(() => ({}));
      auctionItems = Array.isArray(auctionPayload?.data)
        ? auctionPayload.data
        : Array.isArray(auctionPayload?.items)
          ? auctionPayload.items
          : [];
    } catch (auctionErr) {
      console.error("[Social] auctions feed error:", auctionErr);
      auctionItems = [];
    }
    /* /TM_SOCIAL_AUCTIONS_FEED_FETCH_V1 */

    const mergedItems = [
      ...socialItems.map((x) => ({ ...(x || {}), __feedOrigin: "social" })),
      ...auctionItems.map((x) => ({
        ...(x || {}),
        type: "auction",
        targetType: "auction",
        __feedOrigin: "auctions",
      })),
    ];

    if (Array.isArray(mergedItems) && mergedItems.length) {
      const seen = new Set();
      feed.value = mergedItems
        .map((i) => {
          const item = withViewerOverlay(normalizeFeedItem(i));
          try {
            item.__tmHeroMedia = Array.isArray(postHeroMedia(item))
              ? postHeroMedia(item)
              : [];
          } catch (_) {
            item.__tmHeroMedia = [];
          }
          return item;
        })
        .filter((item) => {
          const productKey = String(item?.productId || "").trim();
          const targetType = String(item?.targetType || "")
            .trim()
            .toLowerCase();
          const type = String(item?.type || "")
            .trim()
            .toLowerCase();
          const isLinkedDigital =
            !!productKey &&
            (type === "digital" || targetType === "digital_product");
          const key = isLinkedDigital
            ? "digital_product:" + productKey
            : String(item?.id || "").trim();
          if (!key) return true;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .sort((a, b) => __tmFeedSortTs(b) - __tmFeedSortTs(a));
    } else {
      // API vrátilo prázdný feed -> necháváme prázdno (žádné mocky)
      feed.value = [];
    }
  } catch (e) {
    console.error("[Social] feed error:", e);
    feedError.value = "Nepodařilo se načíst sociální feed.";
    // fallback: držíme reálný stav (žádné mocky)
    feed.value = [];
  } finally {
    isLoadingFeed.value = false;
  }
}

// ---------------------------------------------------------------------------
// Filtry feedu
// ---------------------------------------------------------------------------
function setFilter(id) {
  activeFilter.value = id;
}

const filteredFeed = computed(() => {
  const filter = String(activeFilter.value || "all").trim();
  const items = Array.isArray(feed.value) ? feed.value : [];

  if (filter === "all") return items;

  return items.filter((p) => {
    const type = String(p?.type || "").trim().toLowerCase();

    if (filter === "auctions") {
      return type === "auctions" || type === "auction";
    }

    return type === filter;
  });
});

// ---------------------------------------------------------------------------
// PŘIDÁNÍ PŘÍSPĚVKU – POST /social/posts
// ---------------------------------------------------------------------------
async function simulatePost() {
  const text = composerText.value.trim();
  if (!text) {
    toast(socialT("social.toast.writeSomethingFirst", "Nejdřív napiš, co chceš sdílet. 😊"));
    return;
  }
  if (isPublishing.value) return;

  if (!isAuthenticated.value) {
    toast(socialT("social.toast.loginToPublish", "Pro publikování příspěvku se přihlas."));
    router
      .push({
        name: ROUTE_NAMES.LOGIN,
        query: { redirect: router.currentRoute.value.fullPath },
      })
      .catch(() => {});
    return;
  }

  isPublishing.value = true;
  try {
    const mediaUrl = composerMediaUrl.value.trim();
    const visibility = String(composerVisibility.value || "public")
      .trim()
      .toLowerCase();

    const media = mediaUrl
      ? [
          {
            kind: composerType.value === "video" ? "video" : "image",
            url: mediaUrl,
          },
        ]
      : [];

    const payload = {
      text,
      type: composerType.value,
      visibility,
      media,
    };

    const res = await post("/social/posts", payload);
    const created = res?.data?.post ||
      res?.post || {
        ...payload,
        createdAt: new Date().toISOString(),
      };

    const item = withViewerOverlay(normalizeFeedItem(created));
    item.ownerUserId = String(
      created?.ownerUserId || currentUserId.value || "",
    ).trim();
    item.isOwnPost = true;
    feed.value = [item, ...feed.value];

    composerText.value = "";
    composerType.value = "post";
    composerMediaUrl.value = "";
    composerVisibility.value = "public";
    toast(socialT("social.toast.postPublished", "Příspěvek byl publikován do sociálního feedu."));
  } catch (e) {
    console.error("[Social] publish error:", e);
    toast(socialT("social.toast.postPublishFailed", "Nepodařilo se publikovat příspěvek na social API."));
  } finally {
    isPublishing.value = false;
  }
}

// ---------------------------------------------------------------------------
// Pravý sloupec – aktivita + doporučené kategorie
// ---------------------------------------------------------------------------
const activity = ref([
  {
    id: "a1",
    icon: "📈",
    text: "Za posledních 24 h přibylo 37 nových digitálních produktů.",
    meta: "Digitální sekce / marketplace",
  },
  {
    id: "a2",
    icon: "💬",
    text: "Proběhlo 129 nových chatů mezi prodávajícími a kupujícími.",
    meta: "Messenger modul",
  },
  {
    id: "a3",
    icon: "💼",
    text: "7 nových nabídek práce ve freelancing / IT.",
    meta: "Jobs & projekty",
  },
  {
    id: "a4",
    icon: "🎬",
    text: "Tvůrci přidali 5 nových Flixy videí k produktům.",
    meta: "Flixy / video obsah",
  },
]);

// TM_SOCIAL_PEOPLE_MENU_V1: 1-button + dots menu state
const peopleMenuOpen = ref("");
function togglePeopleMenu(id) {
  peopleMenuOpen.value = peopleMenuOpen.value === id ? "" : id;
}
function closePeopleMenu() {
  peopleMenuOpen.value = "";
}
function __peopleMenuOnDocClick(e) {
  if (!peopleMenuOpen.value) return;
  const t = e && e.target;
  if (
    t &&
    t.closest &&
    (t.closest(".ts-person__menu") || t.closest(".ts-person__dots"))
  )
    return;
  closePeopleMenu();
}
function __peopleMenuOnKey(e) {
  if (!peopleMenuOpen.value) return;
  if (e && (e.key === "Escape" || e.key === "Esc")) {
    closePeopleMenu();
  }
}

const peopleItems = ref([]);
const peopleBusy = ref(false);
const peopleIncomingCount = ref(0);
const peopleSearchOpen = ref(false);
const deferStoriesReady = ref(false);
const deferPeopleReady = ref(false);
const deferMiniMessengerReady = ref(false);
const peopleSearchBusy = ref(false);
const peopleSearchQuery = ref("");
const peopleSearchItems = ref([]);

async function ensurePeoplePanelReady(options = {}) {
  const refresh = !!options.refresh;

  if (!deferPeopleReady.value) deferPeopleReady.value = true;
  if (!isPeopleDockOpen.value) isPeopleDockOpen.value = true;

  const hasItems =
    Array.isArray(peopleItems.value) && peopleItems.value.length > 0;
  const hasIncoming = Number(peopleIncomingCount.value || 0) > 0;

  if (peopleBusy.value) return;
  if (!refresh && (hasItems || hasIncoming)) return;

  await fetchPeopleBubbles();
}
let __peopleSearchTimer = null;

const peopleSearchRouteQuery = computed(() =>
  String(route?.query?.q || "").trim(),
);
const peopleSearchRouteOpen = computed(() => {
  const raw = String(route?.query?.peopleSearch || "")
    .trim()
    .toLowerCase();
  return raw === "1" || raw === "true" || raw === "yes" || raw === "open";
});

const peopleSearchQueryTrimmed = computed(() =>
  String(peopleSearchQuery.value || "").trim(),
);

const peopleVisibleItems = computed(() => {
  if (peopleSearchOpen.value && peopleSearchQueryTrimmed.value) {
    return Array.isArray(peopleSearchItems.value)
      ? peopleSearchItems.value
      : [];
  }
  return Array.isArray(peopleItems.value) ? peopleItems.value : [];
});

const peopleEmptyLabel = computed(() => {
  if (peopleSearchOpen.value && peopleSearchQueryTrimmed.value) {
    return "Nikdo nebyl nalezen pro zadaný dotaz.";
  }
  return "Zatím nemáš doporučené lidi.";
});
const _peopleFriends = ref(new Set());
const _peopleIncoming = ref(new Set());
const _peopleOutgoing = ref(new Set());

function _setFromList(refSet, arr, key) {
  try {
    const s = new Set();
    for (const x of arr || []) s.add(String(key ? x?.[key] : x));
    refSet.value = s;
  } catch {
    refSet.value = new Set();
  }
}

function _decoratePeople(items) {
  const friends = _peopleFriends.value;
  const inc = _peopleIncoming.value;
  const out = _peopleOutgoing.value;
  return (items || []).map((p) => {
    const uid = String(p.userId || p.id || "");
    let state = "none";
    if (friends.has(uid)) state = "friends";
    else if (inc.has(uid)) state = "incoming";
    else if (out.has(uid)) state = "outgoing";
    return {
      ...p,
      userId: uid,
      state,
      avatarUrl:
        p.avatarUrl ||
        p.profile?.avatarUrl ||
        p.user?.avatarUrl ||
        p.user?.profile?.avatarUrl ||
        "",
    };
  });
}

function dismissPeopleBubble(userId) {
  const id = String(userId || "").trim();
  if (!id) return;

  try {
    peopleItems.value = (
      Array.isArray(peopleItems.value) ? peopleItems.value : []
    ).filter((p) => String(p?.userId || p?.id || "").trim() !== id);
  } catch {}

  try {
    peopleSearchItems.value = (
      Array.isArray(peopleSearchItems.value) ? peopleSearchItems.value : []
    ).filter((p) => String(p?.userId || p?.id || "").trim() !== id);
  } catch {}

  try {
    const next = Number(peopleIncomingCount.value || 0) - 1;
    peopleIncomingCount.value = next > 0 ? next : 0;
  } catch {}
}

function peopleSecondaryText(p) {
  const locationPrimary = String(p?.location || "").trim();
  const city = String(p?.city || "").trim();
  const region = String(p?.region || "").trim();
  const reason = String(p?.reason || "").trim();

  if (locationPrimary) return locationPrimary;

  const locationParts = [city, region].filter(Boolean);
  if (locationParts.length) return locationParts.join(", ");

  return reason || "Doporučeno";
}

async function fetchPeopleBubbles() {
  if (!isAuthenticated.value) return;
  peopleBusy.value = true;
  try {
    const [friends, inc, out, sug] = await Promise.all([
      get("/me/friends"),
      get("/me/friends/requests/incoming?limit=200&includeProfiles=1"),
      get("/me/friends/requests/outgoing?limit=200&includeProfiles=1"),
      get("/me/suggestions/people?limit=20"),
    ]);
    _setFromList(_peopleFriends, friends?.items, null);
    _setFromList(_peopleIncoming, inc?.items, "fromUserId");
    _setFromList(_peopleOutgoing, out?.items, "toUserId");
    peopleIncomingCount.value = Array.isArray(inc?.items)
      ? inc.items.length
      : 0;

    const incomingProfilesById = inc?.profilesById || {};
    const incomingItems = (Array.isArray(inc?.items) ? inc.items : []).map(
      (x) => {
        const uid = String(x?.fromUserId || "");
        const p = incomingProfilesById[uid] || {};
        return {
          id: uid,
          userId: uid,
          displayName:
            p.displayName || p.name || p.username || p.handle || null,
          handle: p.handle || p.username || p.slug || null,
          username: p.username || p.handle || p.slug || null,
          avatarUrl:
            p.avatarUrl || p.photoUrl || p.profilePhoto || p.avatar || "",
          bio: p.bio || null,
          website: p.website || null,
          isVerified: !!p.isVerified,
          reason: "Žádost o přátelství",
          since: x?.since || null,
        };
      },
    );

    const incomingIds = new Set(
      incomingItems.map((x) => String(x.userId || x.id || "")).filter(Boolean),
    );
    const suggestionItems = (Array.isArray(sug?.items) ? sug.items : []).filter(
      (x) => {
        const uid = String(x?.userId || x?.id || "");
        return uid && !incomingIds.has(uid);
      },
    );

    peopleItems.value = _decoratePeople([...incomingItems, ...suggestionItems]);
  } catch (e) {
    console.error("[People] fetch error", e);
    toast(socialT("social.toast.peopleLoadFailed", "Nepodařilo se načíst lidi."));
  } finally {
    peopleBusy.value = false;
  }
}

async function requestFriend(userId) {
  if (!userId) return;
  peopleBusy.value = true;
  try {
    await post("/users/" + encodeURIComponent(userId) + "/friends/request", {});
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.requestFailed", "Žádost se nepodařila."));
  } finally {
    peopleBusy.value = false;
    await fetchPeopleBubbles();
  }
}
async function acceptFriend(userId) {
  if (!userId) return;
  peopleBusy.value = true;
  try {
    await post("/users/" + encodeURIComponent(userId) + "/friends/accept", {});
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.acceptFailed", "Přijetí se nepodařilo."));
  } finally {
    peopleBusy.value = false;
    await fetchPeopleBubbles();
  }
}
async function declineFriend(userId) {
  if (!userId) return;
  peopleBusy.value = true;
  try {
    await post("/users/" + encodeURIComponent(userId) + "/friends/decline", {});
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.declineFailed", "Odmítnutí se nepodařilo."));
  } finally {
    peopleBusy.value = false;
    await fetchPeopleBubbles();
  }
}
async function cancelFriend(userId) {
  if (!userId) return;
  peopleBusy.value = true;
  try {
    await post("/users/" + encodeURIComponent(userId) + "/friends/cancel", {});
  } catch (e) {
    console.error(e);
    toast(socialT("social.toast.cancelFailed", "Zrušení se nepodařilo."));
  } finally {
    peopleBusy.value = false;
    await fetchPeopleBubbles();
  }
}

async function togglePeopleSearchPanel() {
  peopleSearchOpen.value = !peopleSearchOpen.value;
  if (!peopleSearchOpen.value) {
    peopleSearchQuery.value = "";
    peopleSearchItems.value = [];
    peopleSearchBusy.value = false;
    if (__peopleSearchTimer) {
      clearTimeout(__peopleSearchTimer);
      __peopleSearchTimer = null;
    }
    return;
  }

  try {
    await ensurePeoplePanelReady();
  } catch {}
}

function queuePeopleSearch() {
  if (__peopleSearchTimer) clearTimeout(__peopleSearchTimer);
  __peopleSearchTimer = setTimeout(() => {
    runPeopleSearch();
  }, 220);
}

async function runPeopleSearch() {
  if (!isAuthenticated.value) return;

  const q = String(peopleSearchQuery.value || "").trim();
  if (!q) {
    peopleSearchItems.value = [];
    peopleSearchBusy.value = false;
    return;
  }

  peopleSearchBusy.value = true;
  try {
    const qs = new URLSearchParams();
    qs.set("q", q);
    qs.set("limit", "30");

    const out = await get("/me/people/search?" + qs.toString());
    const raw = Array.isArray(out?.items) ? out.items : [];
    peopleSearchItems.value = _decoratePeople(raw);
  } catch (e) {
    console.error("[PeopleSearch] search error", e);
    peopleSearchItems.value = [];
    toast(socialT("social.toast.peopleSearchFailed", "Vyhledávání lidí se nepodařilo."));
  } finally {
    peopleSearchBusy.value = false;
  }
}

// auto-load when view mounts
onMounted(() => {
  // deferred from the main lifecycle boot below
});

const suggestCategories = ref([
  {
    id: "s1",
    slug: "marketplace",
    icon: "🛒",
    label: "Marketplace",
    sub: "Nabídky z modulu Marketplace.",
  },
  {
    id: "s2",
    slug: "auctions",
    icon: "🎯",
    label: "Aukce & bazar",
    sub: "Aukce, bazar a speciální nabídky.",
  },
  {
    id: "s3",
    slug: "jobs",
    icon: "💼",
    label: "Práce & freelance",
    sub: "Nabídky práce, projekty a spolupráce.",
  },
  {
    id: "s4",
    slug: "digital",
    icon: "📦",
    label: "Digitální produkty",
    sub: "E-booky, kurzy, šablony, licence… vše v jednom.",
  },
]);

// ---------------------------------------------------------------------------
// Mini messenger (mock) – později napojíme na messenger API
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// TM_SOCIAL_MINIMSG_REALDATA_V1
// Floating mini messenger uses the same real chat API as Messenger.vue
// ---------------------------------------------------------------------------
const isChatDockOpen = ref(false);
const isFriendsDockOpen = ref(false);
const isPeopleDockOpen = ref(false);

// TM_SOCIAL_PEOPLE_ROUTE_WATCHER_AFTER_DOCK_STATE_V1
watch(
  () => [peopleSearchRouteOpen.value, peopleSearchRouteQuery.value],
  async ([shouldOpen, q]) => {
    if (!shouldOpen) return;

    // TM_SOCIAL_PEOPLE_ROUTE_OPEN_AWAIT_V1
    peopleSearchOpen.value = true;
    peopleSearchQuery.value = String(q || "").trim();
    isPeopleDockOpen.value = true;
    deferPeopleReady.value = true;

    try {
      await ensurePeoplePanelReady();
    } catch {}

    if (!peopleSearchQuery.value) {
      peopleSearchItems.value = [];
      peopleSearchBusy.value = false;
      if (__peopleSearchTimer) {
        clearTimeout(__peopleSearchTimer);
        __peopleSearchTimer = null;
      }
      return;
    }

    queuePeopleSearch();
  },
  { immediate: true },
);

const isMobilePeopleViewport = ref(false);

function syncPeopleViewport() {
  if (typeof window === "undefined") return;
  isMobilePeopleViewport.value = (window.innerWidth || 0) <= 1100;
}

const activeFriendsDockTab = ref("");
const loadingMiniMsg = ref(false);
const miniConversations = ref([]);
// TM_FIX_REMOVE_DEAD_LOCAL_MINI_RUNTIME_V1
// dead local mini-window state/helpers removed

function getMiniConversationId(conv) {
  return String(
    conv?.id || conv?._id || conv?.raw?._id || conv?.raw?.id || "",
  ).trim();
}

// TM_FIX_REMOVE_DEAD_LOCAL_MINI_RUNTIME_V1
// dead local mini-thread helpers removed

async function openMiniConversationThreadById(conversationId) {
  const cid = String(conversationId || "").trim();
  if (!cid) return;

  try {
    closeMiniIncomingBubble();
  } catch (_) {}

  // TM_FIX_SOCIALHOME_ROUTE_MINI_THREAD_TO_GLOBAL_V1
  openConversationThread(cid);
}

function __tmHandleGlobalMiniMessengerOpenThread(event) {
  try {
    const cid = String(
      event?.detail?.cid || event?.detail?.conversationId || "",
    ).trim();
    if (!cid) return;

    closeMiniIncomingBubble();
    isChatDockOpen.value = true;
    openMiniConversationThreadById(cid).catch(() => {});
  } catch (_) {}
}

// TM_FIX_REMOVE_DEAD_LOCAL_MINI_RUNTIME_V1
// dead local mini-thread send removed

// TM_FIX_REMOVE_DEAD_LOCAL_MINI_RUNTIME_V1
// dead local mini realtime/socket helpers removed

// TM_SOCIAL_MESSAGES_PILL_PRELOAD_V1
onMounted(() => {
  syncPeopleViewport();
  window.addEventListener("resize", syncPeopleViewport, { passive: true });

  deferStoriesReady.value = true;

  if (!isMobilePeopleViewport.value) {
    deferPeopleReady.value = true;
    nextTick(() => {
      try {
        fetchPeopleBubbles();
      } catch {}
    });
  }

  // unread preload deferred from the main lifecycle boot below
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", syncPeopleViewport);
});

const friendsPanelAnchor = ref(null);

function openFriendsDock(which = "friends") {
  if (isFriendsDockOpen.value && activeFriendsDockTab.value === which) {
    isFriendsDockOpen.value = false;
    activeFriendsDockTab.value = "";
    return;
  }

  isPeopleDockOpen.value = false;
  isFriendsDockOpen.value = true;
  activeFriendsDockTab.value = which;

  nextTick(() => {
    scrollToFriendsPanel(which);
  });
}

function closePeopleDockPanel() {
  isPeopleDockOpen.value = false;
  peopleSearchOpen.value = false;
  closePeopleMenu();
}

function togglePeopleDockPanel() {
  if (isPeopleDockOpen.value) {
    isPeopleDockOpen.value = false;
    return;
  }

  isFriendsDockOpen.value = false;
  activeFriendsDockTab.value = "";

  nextTick(() => {
    try {
      ensurePeoplePanelReady({ refresh: true });
    } catch {}
  });
}

function scrollToFriendsPanel(which = "friends") {
  nextTick(() => {
    const root =
      friendsPanelAnchor.value ||
      document.querySelector('[data-tm-friends-panel-anchor="1"]') ||
      document.querySelector('[data-tm-friends-panel-v1="1"]');

    if (!root) return;

    if (which === "requests") {
      const requestsBlock = root.querySelector(".ts-friends__block") || root;
      requestsBlock.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
      return;
    }

    const friendBlocks = root.querySelectorAll(".ts-friends__block");
    const friendsBlock = friendBlocks?.[1] || root;

    friendsBlock.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "nearest",
    });
  });
}

const miniLauncherPeople = computed(() =>
  (Array.isArray(miniConversations.value) ? miniConversations.value : []).slice(
    0,
    3,
  ),
);

function _miniAvatarFromName(name) {
  const n = String(name || "").trim();
  if (!n) return "🙂";
  return n.slice(0, 1).toUpperCase();
}

function _miniTime(iso) {
  const d = iso ? new Date(iso) : null;
  if (!d || isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function _miniDisplayName(conv) {
  const u = currentUser.value || {};
  const myId = String(u.id || u._id || "");
  const parts = Array.isArray(conv?.participants) ? conv.participants : [];
  const other =
    parts.find(
      (p) =>
        String(p?._id || p?.id || "") && String(p?._id || p?.id || "") !== myId,
    ) ||
    parts[0] ||
    null;

  return String(
    other?.displayName ||
      other?.name ||
      other?.fullName ||
      other?.username ||
      other?.handle ||
      other?.profile?.displayName ||
      other?.profile?.name ||
      other?.profile?.fullName ||
      other?.profile?.username ||
      other?.profile?.handle ||
      other?.user?.displayName ||
      other?.user?.name ||
      other?.user?.fullName ||
      other?.user?.username ||
      other?.user?.handle ||
      other?.email ||
      "Konverzace",
  ).trim();
}

function _miniAvatarUrl(conv) {
  const u = currentUser.value || {};
  const myId = String(u.id || u._id || "");
  const parts = Array.isArray(conv?.participants) ? conv.participants : [];
  const other =
    parts.find(
      (p) =>
        String(p?._id || p?.id || "") && String(p?._id || p?.id || "") !== myId,
    ) ||
    parts[0] ||
    null;

  return normalizeAvatarUrl(
    other?.avatarUrl ||
      other?.avatar ||
      other?.photoUrl ||
      other?.profile?.avatarUrl ||
      other?.profile?.avatar ||
      other?.profile?.photoUrl ||
      other?.user?.avatarUrl ||
      other?.user?.avatar ||
      other?.user?.photoUrl ||
      other?.user?.profile?.avatarUrl ||
      other?.user?.profile?.avatar ||
      other?.user?.profile?.photoUrl ||
      "",
  );
}

function _miniUnreadCount(conv) {
  try {
    const direct =
      Number(
        conv?.unreadCount ??
          conv?.unread ??
          conv?.unreadMessages ??
          conv?.unread_messages ??
          conv?.raw?.unreadCount ??
          conv?.raw?.unread ??
          conv?.raw?.unreadMessages ??
          conv?.lastMessage?.unreadCount ??
          0,
      ) || 0;
    if (direct > 0) return direct;

    const myId = String(
      currentUser.value?.id || currentUser.value?._id || "",
    ).trim();
    const myEmail = String(currentUser.value?.email || "")
      .trim()
      .toLowerCase();
    const unreadBy = conv?.unreadBy ?? conv?.raw?.unreadBy ?? null;
    if (!unreadBy) return 0;

    if (Array.isArray(unreadBy)) {
      let total = 0;
      for (const item of unreadBy) {
        if (item == null) continue;

        if (typeof item === "string") {
          const ref = String(item || "")
            .trim()
            .toLowerCase();
          if (
            (myId && ref === myId.toLowerCase()) ||
            (myEmail && ref === myEmail)
          )
            total += 1;
          continue;
        }

        const ref = String(
          item?.userId ||
            item?.id ||
            item?.email ||
            item?.user?._id ||
            item?.user?.id ||
            item?.user?.email ||
            "",
        )
          .trim()
          .toLowerCase();

        const count =
          Number(item?.count ?? item?.unread ?? item?.value ?? 1) || 0;

        if (
          (myId && ref === myId.toLowerCase()) ||
          (myEmail && ref === myEmail)
        ) {
          total += Math.max(1, count);
        }
      }
      return total;
    }

    if (typeof unreadBy === "object") {
      const byId = myId
        ? Number(unreadBy?.[myId] ?? unreadBy?.[myId.toLowerCase()] ?? 0) || 0
        : 0;
      const byEmail = myEmail ? Number(unreadBy?.[myEmail] ?? 0) || 0 : 0;
      return Math.max(byId, byEmail, 0);
    }

    const lastFrom = String(
      conv?.lastMessage?.from ||
        conv?.lastMessage?.senderId ||
        conv?.lastMessage?.sender?._id ||
        conv?.lastMessage?.sender?.id ||
        "",
    )
      .trim()
      .toLowerCase();

    const readBy = Array.isArray(conv?.lastMessage?.readBy)
      ? conv?.lastMessage?.readBy
      : [];
    const hasMeInReadBy = readBy.some((x) => {
      const ref = String(
        x?.userId ||
          x?.id ||
          x?.email ||
          x?.user?._id ||
          x?.user?.id ||
          x?.user?.email ||
          x ||
          "",
      )
        .trim()
        .toLowerCase();
      return (
        (myId && ref === myId.toLowerCase()) || (myEmail && ref === myEmail)
      );
    });

    if (lastFrom) {
      const mine =
        (myId && lastFrom === myId.toLowerCase()) ||
        (myEmail && lastFrom === myEmail);
      if (!mine && !hasMeInReadBy) return 1;
    }

    return 0;
  } catch (_) {
    return 0;
  }
}

async function loadMiniConversations() {
  if (!isAuthenticated.value) {
    miniConversations.value = [];
    return;
  }
  loadingMiniMsg.value = true;
  try {
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("limit", "6");
    const res = await fetch(`/api/chat/conversations?${params.toString()}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    const list =
      (Array.isArray(data?.items) && data.items) ||
      (Array.isArray(data?.conversations) && data.conversations) ||
      [];
    miniConversations.value = list.map((conv) => {
      const name = _miniDisplayName(conv);
      const lastTxt = String(
        conv?.lastMessage?.text || conv?.lastMessage?.body || "",
      ).trim();
      return {
        id: String(
          conv?._id || conv?.id || conv?.conversationId || conv?.threadId || "",
        ),
        raw: conv,
        avatarUrl: _miniAvatarUrl(conv),
        avatar: _miniAvatarFromName(name),
        name,
        snippet: lastTxt || "—",
        time: _miniTime(conv?.updatedAt || conv?.lastMessage?.createdAt),
        unread: _miniUnreadCount(conv),
      };
    });

    // TM_SOCIAL_MINIMSG_ID_FILTER_V1
    miniConversations.value = (
      Array.isArray(miniConversations.value) ? miniConversations.value : []
    ).filter((x) => String(x?.id || "").trim());

    syncMiniIncomingBubbleFromConversations();
  } catch (e) {
    console.error("Mini messenger load failed", e);
    miniConversations.value = [];
  } finally {
    loadingMiniMsg.value = false;
  }
}

let __tmMiniMsgPoll = null;

function refreshMiniMessengerUnread() {
  // TM_SOCIAL_LOCAL_MINIMSG_DISABLED_V1
  // SocialHome nesmí bootovat vlastní mini messenger vrstvu.
  // App.vue řeší globální příchozí zprávy; nový /messenger řeší plný Apple Messenger.
  return;
}

// TM_FIX_REMOVE_DEAD_LOCAL_MINI_RUNTIME_V1
// dead local mini polling/visibility helpers removed

function focusComposer() {
  if (typeof window === "undefined") return;
  try {
    const el =
      document.querySelector(".ts-card--composer textarea") ||
      document.querySelector(".ts-composer textarea") ||
      document.querySelector("textarea");
    if (el && typeof el.focus === "function") {
      el.focus();
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  } catch (_) {}
}

const isCreateHubOpen = ref(false);

function toggleCreateHub() {
  isCreateHubOpen.value = !isCreateHubOpen.value;
}

function goToKategorie(slug) {
  const c = String(slug || "").trim();
  router
    .push({ path: "/inzeraty", query: { category: c || undefined, page: "1" } })
    .catch(() => {});
}

function goToMessenger() {
  if (!ROUTE_NAMES.MESSENGER) return;
  router.push({ name: ROUTE_NAMES.MESSENGER }).catch(() => {});
}

function goToCalls() {
  router.push("/calls").catch(() => {});
}

function goToSearch() {
  if (ROUTE_NAMES.SEARCH_HUB) {
    router.push({ name: ROUTE_NAMES.SEARCH_HUB }).catch(() => {});
    return;
  }
  router.push("/social/search").catch(() => {});
}

function goToNotifications() {
  router.push("/ucet/upozorneni").catch(() => {});
}

function goToAffiliate() {
  if (!ROUTE_NAMES.AFFILIATE_CENTER) return;
  router.push({ name: ROUTE_NAMES.AFFILIATE_CENTER }).catch(() => {});
}

function goToSocialIntegrations() {
  router.push("/social/integrations").catch(() => {});
}

function goToFunnels() {
  try {
    if (typeof setFilter === "function") setFilter("funnels");
    else if (
      activeFilter &&
      typeof activeFilter === "object" &&
      "value" in activeFilter
    )
      activeFilter.value = "funnels";
  } catch (_) {}

  try {
    router.push("/funnels");
  } catch (_) {
    try {
      window.location.href = "/funnels";
    } catch (__) {}
  }
}

function goToStoryCreate() {
  router.push({ name: ROUTE_NAMES.STORY_CREATE }).catch(() => {});
}

function goToFlixy() {
  if (!ROUTE_NAMES.FLIXY_LAB) return;
  router.push({ name: ROUTE_NAMES.FLIXY_LAB }).catch(() => {});
}

// Digitální hub – hlavní stránka digitálních produktů
function goToDigitalHome() {
  if (ROUTE_NAMES.DIGITAL_MARKET) {
    router.push({ name: ROUTE_NAMES.DIGITAL_MARKET }).catch(() => {});
  } else {
    // fallback – kdyby route jmenovala jinak
    router
      .push({ name: ROUTE_NAMES.KATEGORIE, query: { tab: "digital" } })
      .catch(() => {});
  }
}

function goToMarketplace() {
  try {
    router.push({ name: ROUTE_NAMES.MARKET_LISTINGS }).catch(() => {});
  } catch {
    router.push("/inzeraty").catch(() => {});
  }
}


/* TM_SOCIAL_GO_TO_AUCTION_CREATE_V1 */
function goToAuctionCreate() {
  try {
    isCreateHubOpen.value = false;
  } catch (_) {}

  const candidates = [
    ROUTE_NAMES?.AUCTION_CREATE,
    ROUTE_NAMES?.CREATE_AUCTION,
    ROUTE_NAMES?.AUCTIONS_CREATE,
    "AUCTION_CREATE",
    "CREATE_AUCTION",
    "AUCTIONS_CREATE",
  ].filter(Boolean);

  for (const name of candidates) {
    try {
      const resolved = router.resolve({ name });
      if (resolved && resolved.matched && resolved.matched.length) {
        router.push({ name }).catch(() => {});
        return;
      }
    } catch (_) {}
  }

  const paths = ["/auction/create", "/auctions/create", "/aukce/vytvorit", "/aukce/nova"];
  for (const path of paths) {
    try {
      const resolved = router.resolve(path);
      if (resolved && resolved.matched && resolved.matched.length) {
        router.push(path).catch(() => {});
        return;
      }
    } catch (_) {}
  }

  router.push("/auction/create").catch(() => {});
}
/* /TM_SOCIAL_GO_TO_AUCTION_CREATE_V1 */

function goToCategoriesHome() {
  router.push({ path: "/kategorie" }).catch(() => {});
}

function goToFlixyEditor() {
  router.push("/flixy/editor").catch(() => {});
}

function goToFunnelBuilder() {
  router.push("/funnels/builder").catch(() => {});
}

function goToCanvasStudio() {
  router.push("/canvas").catch(() => {});
}

function goToCanvasEditorDirect() {
  router.push("/canvas/demo").catch(() => {});
}

function goToEbookEditor() {
  router.push("/canvas/ebook").catch(() => {});
}

function goToAudioEditor() {
  router.push("/studio/audio").catch(() => {});
}

function goToWorkFreelance() {
  router.push("/prace").catch(() => {});
}

function goToCreatorStudioEditor() {
  router.push("/creator-studio/editor").catch(() => {});
}
// ---------------------------------------------------------------------------
// KOŠÍK – shrnutí ze store (no API)
// ---------------------------------------------------------------------------

const cartSummary = ref({
  itemsCount: 0,
  subtotalMinor: 0,
  discountMinor: 0,
  totalMinor: 0,
  currency: "CZK",
});

// === SYNC_CART_SUMMARY_FROM_STORE (no API) ===============================
// Derive SocialHome cart summary directly from Pinia cart store.
// This keeps existing template bindings (cartSummary/itemsCount/totalMinor) stable.
const cartStore = useCartStore();

watchEffect(() => {
  // items array (support a few common field names)
  const items = Array.isArray(cartStore.items)
    ? cartStore.items
    : Array.isArray(cartStore.cartItems)
      ? cartStore.cartItems
      : Array.isArray(cartStore.lines)
        ? cartStore.lines
        : [];

  const itemsCount = items.reduce((acc, it) => {
    const q = Number(it?.qty ?? it?.quantity ?? it?.count ?? 1);
    return acc + (Number.isFinite(q) ? q : 1);
  }, 0);

  const currency =
    cartStore.currency ?? cartStore.selectedCurrency ?? cartStore.ccy ?? "CZK";

  const subtotalMinorRaw =
    cartStore.subtotalMinor ??
    cartStore.subtotalCents ??
    cartStore.subtotal ??
    0;

  const totalMinorRaw =
    cartStore.totalMinor ??
    cartStore.totalCents ??
    cartStore.total ??
    subtotalMinorRaw ??
    0;

  const subtotalMinor = Number(subtotalMinorRaw) || 0;
  const totalMinor = Number(totalMinorRaw) || 0;

  cartSummary.value = {
    itemsCount,
    subtotalMinor,
    totalMinor,
    currency,
  };
});
// =========================================================================
const cartLoading = ref(false);
const cartError = ref(null);

const cartItemsCount = computed(() => cartSummary.value.itemsCount || 0);

const cartTotal = computed(() => {
  const n = Number(cartSummary.value.totalMinor || 0);
  if (!Number.isFinite(n) || n <= 0) return null;
  return (n / 100).toLocaleString("cs-CZ", {
    style: "currency",
    currency: cartSummary.value.currency || "CZK",
    maximumFractionDigits: 0,
  });
});

function goToCartPage() {
  if (ROUTE_NAMES.CART) {
    router.push({ name: ROUTE_NAMES.CART }).catch(() => {});
    return;
  }
  router.push({ name: ROUTE_NAMES.DIGITAL_MARKET }).catch(() => {});
}

async function handleTopbarLogout() {
  try {
    topbarUserMenuOpen.value = false;
    if (typeof logoutFn === "function") {
      await logoutFn({ redirectToHome: true });
      return;
    }
    await router.push({ name: ROUTE_NAMES.LOGIN }).catch(() => {});
  } catch (e) {
    console.error(e);
    await router.push({ name: ROUTE_NAMES.LOGIN }).catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
onMounted(() => {
  __tmAfterFirstPaint(() => {
    try {
      __tmBootFeedOnce();
    } catch (_) {}
  });

  __tmAfterFirstPaint(() => {
    try {
      loadLatestMarket();
    } catch (_) {}

    if (isAuthenticated.value) {
      try {
        refreshMiniMessengerUnread();
      } catch (_) {}
    }
  });

  // TM_SOCIAL_MINIMSG_ONMOUNT_V1
  // dedupe: local SocialHome mini preload disabled; App.vue already bootstraps messenger
});

// když se uživatel přihlásí / odhlásí → refresh košíku + případně feedu
watch(
  () => isAuthenticated.value,
  (nextAuth, prevAuth) => {
    // první sync po mountu přeskočíme; initial boot řeší __tmBootFeedOnce()
    if (typeof prevAuth === "undefined") return;
    if (nextAuth === prevAuth) return;

    // feed může být personalization-based, takže po loginu/odhlášení ho umíme přenačíst
    loadFeed();
  },
);

// ---------------------------------------------------------------------------
// Expose pro devtools / debug (není nutné, ale handy)
// ---------------------------------------------------------------------------
defineExpose({
  currentUser,
  isAuthenticated,
  shortEmail,
  userInitials,
  accountLabel,

  toastMsg,
  toast,

  storyUsers,

  composerText,
  composerType,
  composerTypes,
  isPublishing,
  simulatePost,

  feed,
  filteredFeed,
  feedFilters,
  activeFilter,
  setFilter,
  isLoadingFeed,
  feedError,
  loadFeed,

  activity,
  suggestCategories,
  goToKategorie,
  goToMessenger,
  goToCalls,
  goToAffiliate,
  goToFlixy,
  goToDigitalHome,

  cartSummary,
  cartLoading,
  cartError,
  cartItemsCount,
  cartTotal,

  isFriendsDockOpen,
  isPeopleDockOpen,
  openFriendsDock,
  togglePeopleDockPanel,
  closePeopleDockPanel,

  goToCartPage,
  isCreateHubOpen,
  toggleCreateHub,
});
</script>

<style scoped>
.ts-person__avatarImg {
  width: 100%;
  height: 100%;
  object-fit: contain !important;
  border-radius: 999px;
  display: block;
}

/* RESET / BASE ------------------------------------------------------------ */
.ts-home *,
.ts-home *::before,
.ts-home *::after {
  box-sizing: border-box;
}

/* ROOT LAYOUT ------------------------------------------------------------- */
.ts-home {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 0.9rem;
  background:
    radial-gradient(circle at 12% 8%, rgba(56, 189, 248, 0.3), transparent 28%),
    radial-gradient(
      circle at 88% 10%,
      rgba(168, 85, 247, 0.32),
      transparent 30%
    ),
    radial-gradient(
      circle at 50% 85%,
      rgba(99, 102, 241, 0.22),
      transparent 34%
    ),
    radial-gradient(
      circle at 35% 55%,
      rgba(59, 130, 246, 0.12),
      transparent 42%
    ),
    linear-gradient(180deg, #040816 0%, #060b1f 42%, #090f26 72%, #070b1c 100%);
  color: #e5e7eb;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Inter",
    sans-serif;
}

.ts-home::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(
      circle at 20% 18%,
      rgba(255, 255, 255, 0.05),
      transparent 18%
    ),
    radial-gradient(
      circle at 78% 22%,
      rgba(255, 255, 255, 0.04),
      transparent 16%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.03),
      transparent 30%,
      rgba(255, 255, 255, 0.02) 70%,
      transparent 100%
    );
  mix-blend-mode: screen;
  opacity: 0.7;
}
/* TOPBAR ------------------------------------------------------------------ */

/* TM_STORIES_BADGE_V1 (style) */
.ts-story {
  position: relative;
}
.ts-story__badge {
  position: absolute;
  top: 8px;
  right: 8px;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  background: rgba(56, 189, 248, 0.18);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: #e5e7eb;
  backdrop-filter: blur(6px);
}
/* /TM_STORIES_BADGE_V1 (style) */

.ts-storyViewer__overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
}

.ts-storyViewer__layer {
  position: absolute;
  max-width: 78%;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.15;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
}

.ts-storyViewer__caption {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 84px;
  z-index: 7;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.34);
  color: #fff;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.35;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
}

.ts-topbar {
  width: min(1200px, calc(100% - 2rem));

  border-radius: 1.1rem;
  padding: 0.8rem 1rem;
  background:
    radial-gradient(circle at 0 0, rgba(56, 189, 248, 0.18), transparent 55%),
    radial-gradient(
      circle at 100% 0,
      rgba(129, 140, 248, 0.18),
      transparent 55%
    ),
    rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.24);
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1.6fr) minmax(0, 1.4fr);
  gap: 0.8rem;
  align-items: stretch;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.45);
}

.ts-topbar__left,
.ts-topbar__center,
.ts-topbar__right {
  box-sizing: border-box;
  min-width: 0;
  flex-wrap: nowrap;
}

.ts-topbar__left {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

/* LOGO -------------------------------------------------------------------- */
.ts-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  text-decoration: none;
  color: inherit;
  white-space: nowrap;
}
.ts-logo__badge {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 0, #a5b4fc, #22d3ee);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(34, 211, 238, 0.5);
}
.ts-logo__img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}
.ts-logo__text {
  font-weight: 750;
  letter-spacing: 0.04em;
  font-size: 1rem;
}
.ts-logo__text span {
  color: #22d3ee;
}

/* Meta text --------------------------------------------------------------- */
.ts-topbar__meta {
  min-width: 0;
}
.ts-topbar__kicker {
  margin: 0;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #cbd5f5;
}
.ts-topbar__subtitle {
  margin: 0.15rem 0 0;
  font-size: 0.9rem;
  color: #e5e7eb;
}

/* NAV (center) ------------------------------------------------------------ */
.ts-topbar__center {
  display: flex;
  justify-content: center;
}
.ts-nav {
  display: inline-flex;
  flex-wrap: nowrap;
  gap: 0.35rem;
  background: rgba(15, 23, 42, 0.96);
  border-radius: 999px;
  padding: 0.25rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  max-width: 100%;
  overflow-x: auto;
}
.ts-nav::-webkit-scrollbar {
  height: 6px;
}
.ts-nav::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 999px;
}
.ts-nav__item {
  border-radius: 999px;
  border: none;
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
  background: transparent;
  color: #e5e7eb;
  cursor: pointer;
  transition: 0.16s ease;
  white-space: nowrap;
}
.ts-nav__item:hover {
  background: rgba(30, 64, 175, 0.45);
}
.ts-nav__item.is-active {
  background: linear-gradient(135deg, #38bdf8, #818cf8);
  color: #020617;
  box-shadow:
    0 0 0 1px rgba(56, 189, 248, 0.6),
    0 12px 24px rgba(15, 23, 42, 0.9);
}

/* RIGHT (user pill + cart) ----------------------------------------------- */
.ts-topbar__right {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}

.ts-post__body--clickable {
  cursor: pointer;
}

/* Cart pill --------------------------------------------------------------- */
.ts-cartpill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background:
    radial-gradient(circle at 0 0, rgba(34, 197, 94, 0.2), transparent 60%),
    rgba(15, 23, 42, 0.98);
  cursor: pointer;
  font-size: 0.78rem;
  transition: 0.16s ease;
}
.ts-cartpill:hover {
  border-color: rgba(34, 197, 94, 0.7);
  box-shadow: 0 12px 30px rgba(22, 163, 74, 0.6);
}
.ts-cartpill[disabled],
.ts-cartpill:disabled {
  opacity: 0.6;
  cursor: default;
  box-shadow: none;
}
.ts-cartpill__icon {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 1);
}
.ts-cartpill__meta {
  display: flex;
  flex-direction: column;
}
.ts-cartpill__label {
  font-size: 0.78rem;
}
.ts-cartpill__value {
  font-size: 0.76rem;
  color: #bbf7d0;
}

/* User pill --------------------------------------------------------------- */
.ts-userpill {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(148, 163, 184, 0.3);
  transition: 0.16s ease;
}
.ts-userpill:hover {
  border-color: rgba(56, 189, 248, 0.7);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.9);
}
.ts-userpill__avatar-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  border-radius: 999px;
}
.ts-userpill__avatar {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  background: radial-gradient(circle at 0 0, #10b981, #22c55e);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  color: #022c22;
}
.ts-userpill__meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ts-userpill__name {
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ts-userpill__sub {
  font-size: 0.74rem;
  color: #9ca3af;
}
.ts-userpill__btn {
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 1);
  font-size: 0.76rem;
  text-decoration: none;
  color: #e5e7eb;
  transition: 0.16s ease;
}
.ts-userpill__btn:hover {
  border-color: rgba(56, 189, 248, 0.7);
}
.ts-loginbtn {
  border-radius: 999px;
  padding: 0.35rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.96);
  color: #e5e7eb;
  font-size: 0.8rem;
  text-decoration: none;
  transition: 0.16s ease;
}
.ts-loginbtn:hover {
  border-color: rgba(56, 189, 248, 0.7);
}

.ts-createHubPanel {
  position: absolute;
  left: 246px;
  top: 320px;
  z-index: 90;
  width: 290px;
  padding: 14px;
  border-radius: 20px;
  background: linear-gradient(
    180deg,
    rgba(16, 24, 40, 0.96),
    rgba(9, 14, 28, 0.98)
  );
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow:
    0 24px 60px rgba(2, 6, 23, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.03) inset;
  backdrop-filter: blur(14px);
}

.ts-createHubPanel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.ts-createHubPanel__title {
  font-size: 15px;
  font-weight: 800;
  color: #f8fafc;
}

.ts-createHubPanel__close {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.ts-createHubPanel__close:hover {
  background: rgba(255, 255, 255, 0.12);
}

.ts-createHubPanel__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 520px;
  overflow-y: auto;
  padding-right: 4px;
}

.ts-createHubPanel__item {
  width: 100%;
  border: 0;
  border-radius: 14px;
  min-height: 48px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.04);
  transition:
    transform 0.14s ease,
    background 0.14s ease;
}

.ts-createHubPanel__item:hover {
  background: rgba(255, 255, 255, 0.09);
  transform: translateX(2px);
}

.ts-createHubPanel__emoji {
  width: 30px;
  min-width: 30px;
  display: grid;
  place-items: center;
  font-size: 18px;
}

.ts-createHubPanel__label {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.15;
}

/* MAIN GRID --------------------------------------------------------------- */
.ts-main {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.8fr) minmax(0, 1.05fr);
  gap: 0.8rem;
  align-items: flex-start;
}

/* COLUMNS ----------------------------------------------------------------- */
.ts-col {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
}

/* CARDS ------------------------------------------------------------------- */
.ts-card {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.23);
  background: rgba(15, 23, 42, 0.96);
  box-shadow:
    0 18px 55px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.032);
  padding: 0.85rem 0.9rem;
}
.ts-card__head {
  margin-bottom: 0.5rem;
}
.ts-card__head--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}
.ts-card__head h2 {
  margin: 0;
  font-size: 1rem;
}
.ts-card__head p {
  margin: 0.25rem 0 0;
  font-size: 0.84rem;
  color: #cbd5f5;
}
.ts-card__desc {
  color: #cbd5f5;
  font-size: 0.84rem;
}

/* USER / LEFT ------------------------------------------------------------- */
.ts-card--user p {
  font-size: 0.86rem;
}
.ts-userquick {
  margin-top: 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.ts-userquick__item {
  border-radius: 0.8rem;
  padding: 0.6rem 0.65rem;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(15, 23, 42, 0.98);
  text-decoration: none;
  color: inherit;
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  transition: 0.16s ease;
}
.ts-userquick__item:hover {
  border-color: rgba(56, 189, 248, 0.6);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.7);
}
.ts-userquick__item--btn {
  cursor: pointer;
}
.ts-userquick__icon {
  width: 32px;
  height: 32px;
  border-radius: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.28);
}
.ts-userquick__text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.ts-userquick__title {
  font-size: 0.9rem;
  font-weight: 600;
}
.ts-userquick__sub {
  font-size: 0.8rem;
  color: #9ca3af;
}

/* QUICK LIST -------------------------------------------------------------- */
.ts-quicklist {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.ts-quicklist__item {
  border-radius: 999px;
  padding: 0.35rem 0.55rem;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(15, 23, 42, 0.98);
  display: flex;
  gap: 0.4rem;
  align-items: center;
  font-size: 0.82rem;
  cursor: pointer;
  transition: 0.16s ease;
}
.ts-quicklist__item:hover {
  border-color: rgba(56, 189, 248, 0.7);
}
.ts-quicklist__emoji {
  font-size: 1rem;
}

/* STORIES ----------------------------------------------------------------- */
.ts-card--stories {
  padding-bottom: 0.8rem;
}
.ts-stories {
  margin-top: 0.4rem;
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.2rem;
}
.ts-stories::-webkit-scrollbar {
  height: 8px;
}
.ts-stories::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.3);
  border-radius: 999px;
}
.ts-story {
  flex: 0 0 auto;
  width: 82px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}
.ts-story__avatar {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  border: 2px solid transparent;
  background: radial-gradient(circle at 0 0, #fb923c, #a855f7);
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ts-story__avatar-img,
.ts-composer__avatar-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  border-radius: 999px;
}
.ts-story__avatar > span {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: #020617;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}
.ts-story__avatar--add {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  border: 2px dashed rgba(148, 163, 184, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}
.ts-story__name {
  font-size: 0.78rem;
  text-align: center;
  color: #e5e7eb;
}

.ts-mobilePeopleTriggerWrap {
  display: none;
}

.ts-mobilePeopleTrigger {
  width: 100%;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.98),
    rgba(2, 6, 23, 0.98)
  );
  box-shadow:
    0 16px 40px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  color: #e5e7eb;
  border-radius: 1rem;
  padding: 0.9rem 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  text-align: left;
  cursor: pointer;
}

.ts-mobilePeopleTrigger__emoji {
  width: 44px;
  height: 44px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  background: radial-gradient(circle at 0 0, #fb7185, #a855f7);
  box-shadow: 0 10px 24px rgba(168, 85, 247, 0.28);
  flex: 0 0 44px;
}

.ts-mobilePeopleTrigger__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.ts-mobilePeopleTrigger__text strong {
  font-size: 0.95rem;
  line-height: 1.2;
}

.ts-mobilePeopleTrigger__text small {
  font-size: 0.78rem;
  color: #cbd5e1;
  line-height: 1.25;
}

.ts-mobilePeopleTrigger__cta {
  margin-left: auto;
  font-size: 1.15rem;
  color: #93c5fd;
}

@media (max-width: 1100px) {
  .ts-mobilePeopleTriggerWrap {
    display: block;
    margin: 0.7rem 0 0.15rem;
  }
}

/* COMPOSER ---------------------------------------------------------------- */
.ts-card--composer {
  padding: 0.8rem 0.9rem 0.75rem;
}
.ts-composer__head {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.ts-composer__avatar {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: radial-gradient(circle at 0 0, #22c55e, #4ade80);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #022c22;
  font-size: 0.9rem;
  font-weight: 700;
}
.ts-composer__prompt {
  min-width: 0;
}
.ts-composer__title {
  margin: 0;
  font-size: 0.92rem;
}
.ts-composer__sub {
  margin: 0.1rem 0 0;
  font-size: 0.8rem;
  color: #9ca3af;
}
.ts-composer__body {
  margin-top: 0.5rem;
}
.ts-composer__input {
  width: 100%;
  border-radius: 0.7rem;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.98);
  padding: 0.45rem 0.6rem;
  color: #e5e7eb;
  font-size: 0.86rem;
  resize: vertical;
}
.ts-composer__input::placeholder {
  color: #6b7280;
}
.ts-composer__footer {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.ts-composer__types {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

/* TAGS (composer typy) ---------------------------------------------------- */
.ts-tag {
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.98);
  font-size: 0.78rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
  transition: 0.16s ease;
}
.ts-tag.is-active {
  border-color: rgba(56, 189, 248, 0.8);
  background: rgba(15, 23, 42, 1);
}
.ts-tag__emoji {
  font-size: 1rem;
}

/* BUTTONS ----------------------------------------------------------------- */
.ts-btn {
  border-radius: 999px;
  padding: 0.4rem 0.9rem;
  border: 1px solid transparent;
  background: rgba(15, 23, 42, 0.95);
  color: #e5e7eb;
  font-size: 0.8rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  transition: 0.16s ease;
}
.ts-btn--primary {
  border-color: transparent;
  background: linear-gradient(135deg, #22c55e, #4ade80);
  color: #022c22;
  font-weight: 700;
  box-shadow: 0 14px 40px rgba(22, 163, 74, 0.6);
}
.ts-btn--primary:disabled,
.ts-btn--primary[disabled] {
  opacity: 0.6;
  cursor: default;
  box-shadow: none;
}
.ts-btn--subtle {
  border-color: rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.98);
}
.ts-btn--ghost {
  border-color: rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.98);
}
.ts-btn--tiny {
  padding: 0.25rem 0.7rem;
  font-size: 0.76rem;
}

/* FEED FILTERS ------------------------------------------------------------ */
.ts-feedfilter {
  margin-top: 0.2rem;
  margin-bottom: 0.2rem;
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  align-items: center;
  flex-wrap: wrap;
}
.ts-feedfilter__left {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.ts-feedfilter__right {
  display: flex;
}

/* PILLS (feed filters) ---------------------------------------------------- */
.ts-pill {
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.98);
  font-size: 0.78rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
  transition: 0.16s ease;
}
.ts-pill.is-active {
  border-color: rgba(56, 189, 248, 0.8);
  background: rgba(15, 23, 42, 1);
}
.ts-pill__emoji {
  font-size: 0.96rem;
}

/* FEED -------------------------------------------------------------------- */
.ts-card--feed {
  padding-top: 0.7rem;
}
.ts-feedstatus {
  font-size: 0.8rem;
  color: #9ca3af;
  margin: 0 0 0.4rem;
}
.ts-feedstatus--error {
  color: #fecaca;
}
.ts-post {
  border-radius: 0.8rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.98);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5);
  margin-top: 0.6rem;
}
.ts-post:first-of-type {
  margin-top: 0;
}
.ts-post__head {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
}
.ts-post__avatarImg,
.ts-miniMsg__avatarImg {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  border-radius: 999px;
}
.ts-post__avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 1);
}
.ts-post__meta {
  flex: 1;
  min-width: 0;
}
.ts-post__author {
  /* TM_SOCIAL_AUTHOR_BTN_CSS_V1 */
  /* author is now a button -> keep same visual */
  &.ts-post__author--link {
    cursor: pointer;
    background: transparent;
    border: 0;
    padding: 0;
    text-align: left;
  }
  &.ts-post__author--link:focus {
    outline: none;
  }

  font-size: 0.9rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}
.ts-post__badge {
  font-size: 0.7rem;
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 1);
}
.ts-post__sub {
  font-size: 0.76rem;
  color: #9ca3af;
}
.ts-post__more {
  border: none;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}
.ts-post__body {
  margin-top: 0.45rem;
}
.ts-post__text {
  margin: 0;
  font-size: 0.86rem;
}
.ts-post__highlight {
  margin-top: 0.35rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(56, 189, 248, 0.45);
  background: rgba(15, 23, 42, 1);
  font-size: 0.8rem;
  color: #e0f2fe;
}
.ts-post__footer {
  margin-top: 0.45rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.ts-post__actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.ts-postbtn {
  border: none;
  background: transparent;
  color: #cbd5f5;
  font-size: 0.8rem;
  cursor: pointer;
}
.ts-postbtn:hover {
  color: #e5e7eb;
}
.ts-post__cta {
  display: inline-flex;
}

/* RIGHT COLUMN ------------------------------------------------------------ */
.ts-activity {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.ts-activity__item {
  display: flex;
  gap: 0.5rem;
  font-size: 0.82rem;
}
.ts-activity__emoji {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(148, 163, 184, 0.35);
}
.ts-activity__text {
  font-size: 0.84rem;
}
.ts-activity__meta {
  font-size: 0.76rem;
  color: #9ca3af;
}

/* SUGGEST CATEGORIES ------------------------------------------------------ */

/* TM_SOCIAL_PEOPLE_MENU_V1_CSS: actions dots + dropdown */
.ts-btn--pill {
  border-radius: 999px;
}
.ts-person__dots {
  width: 34px;
  height: 30px;
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  padding: 0;
}
.ts-person__actions {
  position: relative;
}
.ts-person__menu {
  position: absolute;
  top: 34px;
  right: 0;
  min-width: 160px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(20, 20, 20, 0.95);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  z-index: 50;
}
.ts-person__menuItem {
  width: 100%;
  text-align: left;
  padding: 10px 10px;
  border-radius: 10px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-weight: 800;
  font-size: 12px;
}
.ts-person__menuItem:hover {
  background: rgba(255, 255, 255, 0.06);
}
.ts-person__menuItem:disabled {
  opacity: 0.6;
  cursor: default;
}

.ts-card--people {
  margin-top: 12px;
}
.ts-card--people {
  max-height: 70vh;
  overflow-y: auto;
}
.ts-peoplebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.ts-peoplebar__refresh {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}
.ts-peoplebar__refresh:disabled {
  opacity: 0.6;
  cursor: default;
}
.ts-peoplebar__meta {
  font-size: 12px;
  opacity: 0.85;
}

.ts-people {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 8px 2px 6px;
  scroll-snap-type: x mandatory;
}
.ts-people::-webkit-scrollbar {
  height: 8px;
}
.ts-people::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 999px;
}

.ts-person {
  flex: 0 0 auto;
  width: 88px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  scroll-snap-align: start;
}
.ts-person__avatar {
  width: 64px;
  height: 64px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-weight: 900;
  letter-spacing: 0.4px;
  border: 2px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  user-select: none;
}
.ts-person__avatar:hover {
  border-color: rgba(255, 255, 255, 0.22);
}
.ts-person__meta {
  min-width: 0;
  width: 100%;
  text-align: center;
}
.ts-person__name {
  font-weight: 800;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.ts-person__sub {
  font-size: 11px;
  opacity: 0.75;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ts-person__actions {
  display: flex;
  gap: 6px;
  justify-content: center;
  flex-wrap: wrap;
}
.ts-person__actions .ts-btn {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
}
.ts-btn {
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
}
.ts-btn--primary {
  background: rgba(255, 255, 255, 0.12);
}
.ts-btn--ok {
  background: rgba(0, 255, 160, 0.12);
}
.ts-btn--ghost {
  background: rgba(255, 255, 255, 0.03);
}

.ts-suggest {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.ts-suggest__btn {
  width: 100%;
  border-radius: 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(15, 23, 42, 0.98);
  padding: 0.5rem 0.55rem;
  display: flex;
  gap: 0.5rem;
  align-items: center;
  cursor: pointer;
  transition: 0.16s ease;
}
.ts-suggest__btn:hover {
  border-color: rgba(56, 189, 248, 0.7);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.9);
}
.ts-suggest__emoji {
  font-size: 1.1rem;
}
.ts-suggest__text {
  display: flex;
  flex-direction: column;
  font-size: 0.82rem;
}
.ts-suggest__sub {
  font-size: 0.76rem;
  color: #9ca3af;
}

/* EMPTY STATE ------------------------------------------------------------- */
.ts-empty {
  margin: 0.3rem 0 0;
  font-size: 0.82rem;
  color: #9ca3af;
}

/* TOAST ------------------------------------------------------------------- */
.ts-toast {
  position: sticky;
  bottom: 20px;
  transform: none;
  padding: 0.5rem 0.85rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.98);
  color: #e5e7eb;
  font-size: 0.8rem;
  max-width: 100%;
  text-align: center;
  z-index: 60;
}
.ts-toast-enter-active,
.ts-toast-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.ts-toast-enter-from,
.ts-toast-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

/* TM_FIX_REMOVE_DEAD_LOCAL_MESSENGER_CSS_V1 */
/* removed dead local mini incoming bubble css */

/* =======================================================================
     TM_SOCIAL_FIXED_COLUMNS_V1
   - left/right fixed
   - center is the only scroll container (infinite feed)
   ======================================================================= */

/* TM_SOCIAL_ONE_SCROLL_STICKY_TOPBAR_V1 */
/* Normalized: natural page scroll, responsive layout preserved */
.ts-home {
  height: auto !important;
  min-height: 100% !important;
  overflow: visible !important;
  overflow-x: hidden !important;
  overscroll-behavior: auto;
}

.ts-main {
  height: auto !important;
  min-height: 0 !important;
  overflow: visible !important;
}

.ts-col {
  min-height: 0;
}

.ts-col--left,
.ts-col--center,
.ts-col--right {
  height: auto !important;
  overflow: visible !important;
}

.ts-topbar {
  position: static !important;
  top: auto !important;
  z-index: 20 !important;
}

:root {
  --ts-topbar-h: 72px; /* fallback */
}
/* /TM_SOCIAL_ONE_SCROLL_STICKY_TOPBAR_V1 */

/* =======================================================================
   TM_SOCIAL_FLOATCHAT_V1
   - floating chat panel from bottom-right
   - resizable (like desktop widgets)
   ======================================================================= */

/* TM_IG_NEUTRAL_FLOATCHAT_RESP_V2 */
/* Tablet: hide right column to avoid clutter/overlap; keep IG center feed */
@media (max-width: 1100px) {
  .ts-col--right {
    display: none !important;
  }
}

/* Tablet: float chat smaller + no resize (touch friendly) */
@media (max-width: 1100px) {
  .ts-floatChat {
    width: min(360px, calc(100vw - 24px));
    height: min(360px, calc(60vh));
  }
  .ts-floatChat__body {
    resize: none;
  }
}

.ts-multiMiniChatRow {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  width: 100%;
  overflow-x: auto;
  overflow-y: visible;
  padding-bottom: 4px;
}

.ts-multiMiniChatRow > * {
  flex: 0 0 340px;
  min-width: 340px;
}

/* Mobile: FAB only (panel never overlays the feed) */
@media (max-width: 820px) {
  .ts-floatChat {
    display: none !important;
  }
  .ts-floatChat__fab {
    right: 14px;
    bottom: 14px;
  }
}

/* IG neutral badge: icon-only, subtle */
.ts-post__badge--neutral {
  font-size: 12px;
  padding: 4px 10px;
  opacity: 0.75;
}
/* TM_IG_NEUTRAL_FLOATCHAT_RESP_V2 */

.ts-floatChat {
  position: fixed;
  right: 18px;
  bottom: 18px;
  width: min(420px, calc(100vw - 24px));
  height: 420px;
  z-index: 70;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.92);
  backdrop-filter: blur(10px);
  box-shadow: 0 22px 80px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.ts-floatChat.is-hidden {
  display: none;
}

.ts-floatChat__head {
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.ts-floatChat__title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.ts-floatChat__badge {
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-weight: 900;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.25);
}
.ts-floatChat__meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.ts-floatChat__meta strong {
  font-size: 13px;
  letter-spacing: 0.02em;
}
.ts-floatChat__meta span {
  font-size: 12px;
  opacity: 0.72;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ts-floatChat__actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.ts-floatChat__body {
  height: calc(100% - 52px);
  padding: 10px 12px 12px;
  overflow: auto;
  resize: both; /* ✅ user can resize from bottom-right */
  min-width: 280px;
  min-height: 220px;
  max-width: min(720px, calc(100vw - 24px));
  max-height: min(720px, calc(100vh - 120px));
}

/* reuse mini list styles but ensure inside float looks great */
.ts-floatChat .ts-miniMsg__btn {
  width: 100%;
  text-align: left;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(2, 6, 23, 0.28);
  padding: 9px 10px;
  display: grid;
  grid-template-columns: 34px 1fr auto;
  gap: 10px;
  align-items: center;
  cursor: pointer;
  transition: 0.14s ease;
}
.ts-floatChat .ts-miniMsg__btn:hover {
  border-color: rgba(56, 189, 248, 0.55);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
}

.ts-floatChat__fab {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 69;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  border: 1px solid rgba(56, 189, 248, 0.3);
  background: rgba(15, 23, 42, 0.92);
  backdrop-filter: blur(10px);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.ts-floatChat__fab:hover {
  border-color: rgba(56, 189, 248, 0.6);
}
.ts-floatChat__fab span {
  font-size: 18px;
}

/* -------------------------------------------------------------------------- */
/* TM_SOCIAL_FEED_CARD_STACK_V1                                                */
/* Instagram-like: each feed item is its own card, with spacing between cards. */
/* -------------------------------------------------------------------------- */

.feed {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ts-post {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
}

/* pokud je uvnitř itemu wrapper co dává padding, necháme; jinak přidáme jemný */
.ts-post :is(.ts-post__body, .ts-card__body, .content, .body) {
  padding: 12px 12px;
}

/* “slepený střed” často dělá wrapper background/border → udržíme to jen na kartách */
.feed > * {
  margin: 0 !important;
}

/* responsivní “IG column” feeling: karta ať není ultra široká na desktopu */
@media (min-width: 1100px) {
  .feed {
    max-width: 720px;
    margin-left: auto;
    margin-right: auto;
  }
}

/* TM_SOCIAL_FEED_UNCARD_WRAPPER_V2
   Feed wrapper (ts-card--feed) must NOT look like one giant card.
   Individual posts (.ts-post) are the cards (IG style).
*/
.ts-card.ts-card--feed {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
}
.ts-card.ts-card--feed > .ts-card__head {
  margin-bottom: 10px;
}
.ts-card.ts-card--feed > .ts-card__body {
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* TM_SOCIAL_FEED_IG_STACK_V1
   IG-like feed: each .ts-post is its own card, not “glued”.
   Wrapper feed body becomes a vertical stack with gap.
*/
/* feed stack */
.ts-card.ts-card--feed > .ts-card__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* post card */
.ts-post {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

/* header/footer spacing like IG */
.ts-post__head {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.ts-post__avatar {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.ts-post__avatar--clickable {
  cursor: pointer;
}
.ts-post__meta {
  min-width: 0;
  flex: 1;
}
.ts-post__author {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  line-height: 1.2;
  flex-wrap: wrap;
}
.ts-post__authorName {
  font-weight: 800;
}
.ts-post__handle {
  font-size: 12px;
  opacity: 0.72;
}
.ts-post__badge {
  font-weight: 700;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}
.ts-post__sub {
  opacity: 0.75;
  font-size: 12px;
  margin-top: 3px;
}
.ts-post__more {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}

/* body: if it is text post, give padding; marketplace card handles its own layout */
.ts-post__body {
  padding: 0;
}
.ts-post__text {
  padding: 10px 14px 0 14px;
  margin: 0;
}
.ts-post__highlight {
  margin: 10px 14px 0 14px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}

/* actions like IG */
.ts-post__footer {
  padding: 10px 14px 14px 14px;
}
.ts-post__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ts-postbtn {
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  padding: 8px 12px;
  font-weight: 700;
}
.ts-post__cta {
  margin-top: 10px;
}

/* TM_SOCIAL_FEED_MEDIA_CAROUSEL_V2
   Simple IG-like carousel (no JS). Horizontal scroll-snap + dots.
*/
.ts-post__media {
  margin-top: 10px;
}
.ts-media__track {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 0 14px;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}
.ts-media__track::-webkit-scrollbar {
  height: 0;
}
.ts-media__item {
  flex: 0 0 100%;
  scroll-snap-align: start;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
}
.ts-media__img {
  width: 100%;
  height: auto;
  display: block;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.ts-media__dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 10px 0 0 0;
  opacity: 0.75;
}
.ts-media__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
}

/* TM_SOCIAL_FEED_MEDIA_CAROUSEL_V2 */
/* TM_SOCIAL_FEED_MEDIA_CAROUSEL_V3_ACTIVE_DOT */

/* TM_SOCIAL_FEED_MEDIA_CAROUSEL_V3_ACTIVE_DOT */
.ts-media__dot.is-active {
  background: rgba(255, 255, 255, 0.75);
  transform: scale(1.15);
}

/* TM_SOCIAL_APP_SCROLL_FIX_V1
   Fix: topbar overlaying posts + page not anchored (locked layout)
   Approach: do NOT lock viewport scroll; do NOT use fixed main layout here.
*/
.ts-home {
  height: auto !important;
  min-height: 100% !important;
  overflow: visible !important;
  width: 100% !important;

  /* IMPORTANT: prevent topbar "travelling" before it sticks */
  padding-top: 0 !important;
  margin-top: 0 !important;
}

/* keep topbar visible but inside normal flow (no overlap of first post) */
.ts-topbar {
  position: static !important; /* TM_TS_TOPBAR_UNPIN_V1 */
  top: auto !important;

  /* NEVER cover App.vue topbar/header */
  z-index: 20 !important;

  /* align with cards container (.ts-main: max-width 1400 + padding 14px) */
  width: 100% !important;
  max-width: 1400px !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: 14px !important;
  padding-right: 14px !important;
  box-sizing: border-box !important;

  /* tiny nudge to the right */
  transform: none !important; /* TM_TS_TOPBAR_ALIGN_STORIES_V1 */
}

/* main must be normal flow (fixed causes overlay + bad anchoring) */
.ts-main {
  position: static !important;
  inset: auto !important;
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
  height: auto !important;
  overflow: visible !important;
}

/* columns must not trap scroll */
.ts-col--left,
.ts-col--center,
.ts-col--right {
  height: auto !important;
  overflow: visible !important;
}

/* /TM_SOCIAL_APP_SCROLL_FIX_V1 */

/* TM_SOCIAL_RESP_LAYOUT_V3 */
/* Container: centers + adapts to any window width (desktop/tablet/phone) */
.ts-home {
  width: 100%;
}

/* Main: keep it centered on wide screens, padded on small screens */
.ts-main {
  width: 100%;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
  padding-left: 14px;
  padding-right: 14px;
  padding-bottom: 22px;
  box-sizing: border-box;
}

/* Prevent grid children from forcing overflow */
.ts-col {
  min-width: 0;
}

/* Tablet: slightly tighter padding */
@media (max-width: 1100px) {
  .ts-main {
    max-width: 100%;
    padding-left: 12px;
    padding-right: 12px;
  }
}

/* Smaller tablet / “half window”: only center column (feed) */
@media (max-width: 900px) {
  .ts-col--left {
    display: none !important;
  }
  .ts-col--right {
    display: none !important;
  }
  .ts-main {
    grid-template-columns: 1fr !important;
  }
}

/* Mobile: topbar tabs should not overflow — allow horizontal scroll */
@media (max-width: 780px) {
  .ts-topbar {
    padding-left: 10px;
    padding-right: 10px;
  }
  .ts-topbar__center {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .ts-nav {
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  .ts-topbar__center::-webkit-scrollbar {
    height: 0px;
  }
}
/* TM_SOCIAL_RESP_LAYOUT_V3 */

/* TM_TOPBAR_RIGHT_NOWRAP_V1 */
@media (max-width: 980px) {
  .ts-topbar__right {
    flex-wrap: wrap;
  }
}
/* /TM_TOPBAR_RIGHT_NOWRAP_V1 */
/* TM_SOCIAL_MODULESTRIP_V1 (styles) */
.ts-card--modules {
  margin-top: 14px;
}
.ts-muted {
  opacity: 0.82;
  font-size: 12px;
  letter-spacing: 0.01em;
} /* grid */
.ts-modgrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}
/* card */
.ts-modcard {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 12px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(15, 23, 42, 0.55);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
  cursor: pointer;
  text-align: left;
  transition:
    transform 140ms ease,
    filter 140ms ease,
    border-color 140ms ease,
    background 140ms ease;
}
.ts-modcard:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
  border-color: rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.68);
}
.ts-modcard:active {
  transform: translateY(0px);
  filter: brightness(1.02);
}
.ts-modcard:focus-visible {
  outline: 2px solid rgba(96, 165, 250, 0.65);
  outline-offset: 2px;
}
.ts-modcard__icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 20px;
  background: rgba(2, 6, 23, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.14);
  flex: 0 0 auto;
}
.ts-modcard__body {
  min-width: 0;
  flex: 1 1 auto;
}
.ts-modcard__title {
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 0.01em;
}
.ts-modcard__sub {
  opacity: 0.82;
  font-size: 12px;
  margin-top: 2px;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ts-modcard__cta {
  opacity: 0.55;
  font-size: 20px;
  margin-left: 6px;
  flex: 0 0 auto;
} /* mobile */
@media (max-width: 820px) {
  .ts-modgrid {
    grid-template-columns: minmax(0, 1fr);
  }
  .ts-modcard__sub {
    white-space: normal;
  }
}
.ts-card--modules {
  margin-top: 14px;
}
.ts-muted {
  opacity: 0.8;
  font-size: 12px;
}
.ts-modgrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.ts-modcard {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(18, 22, 46, 0.55);
  transition:
    transform 0.15s ease,
    filter 0.15s ease,
    border-color 0.15s ease;
}
.ts-modcard:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
  border-color: rgba(255, 255, 255, 0.18);
}
.ts-modcard__icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset;
  font-size: 18px;
}
.ts-modcard__title {
  font-weight: 800;
  font-size: 14px;
  line-height: 1.1;
}
.ts-modcard__sub {
  opacity: 0.85;
  font-size: 12px;
  margin-top: 2px;
}
.ts-modcard__cta {
  margin-left: auto;
  opacity: 0.7;
  font-size: 18px;
}
@media (max-width: 860px) {
  .ts-modgrid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* TM_STORIES_VIEWER_CSS_V1 */
.ts-storyViewer {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
}
.ts-storyViewer__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  border: 0;
}
.ts-storyViewer__panel {
  position: relative;
  width: min(420px, calc(100vw - 24px));
  height: min(820px, calc(100vh - 24px));
  border-radius: 18px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.98);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: grid;
  grid-template-rows: auto 1fr auto;
}
.ts-storyViewer__top {
  padding: 10px 10px 8px 10px;
}
.ts-storyViewer__bars {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 6px;
  margin-bottom: 10px;
}
.ts-storyViewer__bar {
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
  overflow: hidden;
  position: relative;
}
.ts-storyViewer__barFill {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  transform: scaleX(0);
  background: rgba(255, 255, 255, 0.95);
}
.ts-storyViewer__bar.is-done .ts-storyViewer__barFill {
  transform: scaleX(1);
}
.ts-storyViewer__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.ts-storyViewer__who {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.ts-storyViewer__avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  display: grid;
  place-items: center;
  font-weight: 800;
}
.ts-storyViewer__whoText {
  min-width: 0;
}
.ts-storyViewer__name {
  font-weight: 800;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ts-storyViewer__time {
  font-size: 12px;
  opacity: 0.75;
}
.ts-storyViewer__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ts-storyViewer__body {
  position: relative;
  display: grid;
  place-items: center;
}
.ts-storyViewer__tap {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 35%;
  border: 0;
  background: transparent;
}
.ts-storyViewer__tap--left {
  left: 0;
}
.ts-storyViewer__tap--right {
  right: 0;
}
.ts-storyViewer__mediaWrap {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
}
.ts-storyViewer__img,
.ts-storyViewer__video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ts-storyViewer__loading,
.ts-storyViewer__err {
  padding: 18px;
  text-align: center;
}
.ts-storyViewer__bottom {
  padding: 10px 12px 12px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.ts-storyViewer__caption {
  font-size: 14px;
  line-height: 1.35;
}
/* /TM_STORIES_VIEWER_CSS_V1 */

/* TM_STORIES_VIEWER_STYLE_V3 */
.ts-storyviewer {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.ts-storyviewer__card {
  width: min(720px, 96vw);
  max-height: min(88vh, 880px);
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(15, 23, 42, 0.98);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.55);
  position: relative;
}
.ts-storyviewer__close {
  z-index: 6;
  position: absolute;
  top: 10px;
  right: 12px;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(2, 6, 23, 0.55);
  color: #e5e7eb;
  font-size: 22px;
  cursor: pointer;
}
.ts-storyviewer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

/* TM_STORIES_IG_BARS_CSS_V1 */
.ts-storyviewer__head {
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  padding-top: 12px;
  padding-bottom: 12px;
}

.ts-storyviewer__bars {
  display: flex;
  gap: 6px;
  width: 100%;
}
.ts-storyviewer__bar {
  position: relative;
  flex: 1 1 0;
  height: 3px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(148, 163, 184, 0.22);
}
.ts-storyviewer__barFill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0%;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  transition: width 120ms linear;
  will-change: width;
}
/* /TM_STORIES_IG_BARS_CSS_V1 */

.ts-storyviewer__who {
  font-weight: 700;
}
.ts-storyviewer__meta {
  opacity: 0.8;
  font-size: 13px;
}
.ts-storyviewer__body {
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 6, 23, 0.35);
}
.ts-storyviewer__img {
  width: 100%;
  height: auto;
  max-height: 78vh;
  object-fit: contain;
  display: block;
}
.ts-storyviewer__debug {
  width: 100%;
  max-height: 78vh;
  overflow: auto;
  padding: 16px;
  margin: 0;
  color: #e5e7eb;
  font-size: 12px;
  line-height: 1.35;
}
/* /TM_STORIES_VIEWER_STYLE_V3 */

/* TM_STORIES_TAPMID_REACTIONS_CSS_V6_1 */
.ts-storyviewer__tap {
  position: absolute;
  top: 0;
  bottom: 0;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  z-index: 2;
}
.ts-storyviewer__tap--left {
  left: 0;
  width: 45%;
}
.ts-storyviewer__tap--right {
  right: 0;
  width: 45%;
}
.ts-storyviewer__tap--mid {
  left: 45%;
  width: 10%;
  z-index: 3;
}

.ts-storyviewer__reactions {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 14px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.92);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.ts-storyviewer__reactionsRow {
  display: flex;
  gap: 8px;
}
.ts-storyviewer__reactionBtn {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.ts-storyviewer__reactionsClose {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}

/* TM_STORIES_ZINDEX_OVERRIDE_V1 */
.ts-storyviewer__tap {
  z-index: 1 !important;
}
.ts-storyviewer__tap--mid {
  z-index: 1 !important;
}

.ts-storyviewer__close,
.ts-storyviewer__reactions,
.ts-storyviewer__rail,
.ts-storyviewer__foot {
  position: relative;
  z-index: 10;
}
/* /TM_STORIES_ZINDEX_OVERRIDE_V1 */

.ts-storyviewer__audioHidden {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
}
/* ==========================================================================
   TM_SOCIAL_DESKTOP_CENTER_SCROLL_V1
   Desktop / wide screens:
   - page is one app shell
   - center column is the only main scroll area
   - tablet/mobile keep current natural responsive flow
   ========================================================================== */
@media (min-width: 1101px) {
  .ts-home {
    height: 100vh !important;
    min-height: 100vh !important;
    overflow: hidden !important;
  }

  .ts-topbar {
    flex: 0 0 auto;
    width: min(1400px, calc(100% - 28px)) !important;
    margin-left: auto !important;
    margin-right: auto !important;
  }

  .ts-main {
    flex: 1 1 auto;
    min-height: 0 !important;
    height: auto !important;
    width: min(1400px, 100%) !important;
    max-width: 1400px !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding-left: 14px !important;
    padding-right: 14px !important;
    padding-bottom: 14px !important;
    overflow: hidden !important;
    align-items: stretch !important;
  }

  .ts-col {
    min-height: 0 !important;
  }

  .ts-col--left,
  .ts-col--right {
    min-height: 0 !important;
    max-height: 100%;
    overflow: auto !important;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
  }

  .ts-col--center {
    min-height: 0 !important;
    max-height: 100%;
    overflow: auto !important;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding-right: 6px;
  }
}
/* /TM_SOCIAL_DESKTOP_CENTER_SCROLL_V1 */

/* ==========================================================================
   TM_TS_RIGHT_RAIL_V2
   Desktop floating right rail
   ========================================================================== */
@media (min-width: 1101px) {
  .ts-col--left,
  .ts-col--right {
    display: none !important;
  }

  .ts-rightRail {
    position: absolute;
    left: 28px;
    top: 320px;
    transform: none;
    z-index: 82;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 220px;
  }

  .ts-rightRail__item,
  .ts-rightRail__item--link {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 48px;
    padding: 8px 10px;
    border: 0;
    border-radius: 16px;
    background: transparent;
    color: #f3f4f6;
    text-decoration: none;
    cursor: pointer;
    transition:
      background 0.16s ease,
      transform 0.16s ease,
      opacity 0.16s ease;
  }

  .ts-rightRail__item:hover,
  .ts-rightRail__item--link:hover {
    background: rgba(255, 255, 255, 0.04);
    transform: translateX(-2px);
  }

  .ts-rightRail__item.is-active {
    font-weight: 800;
  }

  .ts-rightRail__ico,
  .ts-rightRail__icoWrap {
    width: 36px;
    min-width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    position: relative;
    font-size: 26px;
    line-height: 1;
    color: #f8fafc;
  }

  .ts-rightRail__txt {
    font-size: 15px;
    line-height: 1.1;
    font-weight: 600;
    white-space: nowrap;
  }

  .ts-rightRail__avatar {
    width: 36px;
    min-width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 999px;
    position: relative;
    background: rgba(255, 255, 255, 0.08);
    color: #f8fafc;
    font-size: 13px;
    line-height: 1;
    font-weight: 800;
    box-shadow:
      0 0 0 1px rgba(148, 163, 184, 0.18),
      0 6px 18px rgba(2, 6, 23, 0.22);
  }

  .ts-rightRail__avatarImg {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    border-radius: 999px;
  }

  .ts-rightRail__badge {
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #ff375f;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    border: 2px solid rgba(2, 6, 23, 0.95);
  }

  .ts-main {
    padding-left: 250px !important;
    padding-right: 14px !important;
  }

  .ts-floatChat {
    right: 28px;
    bottom: 24px;
  }

  .ts-floatChat__fab {
    right: 28px;
    bottom: 24px;
  }
}

@media (max-width: 1100px) {
  .ts-rightRail {
    display: none !important;
  }
}
/* /TM_TS_RIGHT_RAIL_V2 */

/* ==========================================================================
   TM_TS_LAYOUT_V3_1
   Stories hero + left rail + lighter center
   ========================================================================== */
.ts-storiesHero {
  width: 100%;
}

.ts-storiesHero__inner {
  width: min(1400px, calc(100% - 28px));
  margin: 0 auto;
  padding: 4px 14px 4px;
}

.ts-storiesHero__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.ts-storiesHero__titleWrap {
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.ts-storiesHero__head h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}

.ts-stories--hero {
  margin-top: 0;
  padding-bottom: 4px;
}

@media (min-width: 1101px) {
  .ts-home {
    background:
      radial-gradient(
        circle at 10% 0%,
        rgba(59, 130, 246, 0.25),
        transparent 30%
      ),
      radial-gradient(
        circle at 90% 0%,
        rgba(168, 85, 247, 0.28),
        transparent 35%
      ),
      radial-gradient(
        circle at 30% 100%,
        rgba(99, 102, 241, 0.2),
        transparent 35%
      ),
      linear-gradient(180deg, #050816 0%, #070b1b 45%, #0a0f25 100%);
  }

  .ts-main {
    grid-template-columns: minmax(0, 1fr) !important;
    max-width: 980px !important;
  }

  .ts-col--center {
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
  }

  .ts-post {
    max-width: 680px;
    margin-left: auto;
    margin-right: auto;
  }
}

@media (max-width: 1100px) {
  .ts-storiesHero__inner {
    width: 100%;
    padding-left: 12px;
    padding-right: 12px;
  }
}

@media (max-width: 780px) {
  .ts-storiesHero__head {
    flex-direction: column;
    align-items: flex-start;
  }

  .ts-storiesHero__inner {
    padding-left: 10px;
    padding-right: 10px;
  }
}
/* /TM_TS_LAYOUT_V3_1 */
\n\n

/* ==========================================================================
   TM_TS_LAYOUT_V3_3
   Hide stories hero heading/button for cleaner IG-like look
   ========================================================================== */
.ts-storiesHero__head {
  display: none !important;
}

.ts-storiesHero__inner {
  padding-top: 2px !important;
}

.ts-stories--hero {
  margin-top: 0 !important;
  padding-top: 0 !important;
}
/* /TM_TS_LAYOUT_V3_3 */

/* ==========================================================================
   TM_TS_LAYOUT_V3_2B
   Polish: plus badge + rail lower + more spacing
   ========================================================================== */
.ts-story__avatar--add {
  position: relative;
}

.ts-story__plus {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 19px;
  height: 19px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 900;
  line-height: 1;
  color: #eff6ff;
  background: linear-gradient(135deg, #38bdf8, #8b5cf6);
  border: 2px solid rgba(5, 8, 22, 0.96);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
}

.ts-storiesHero__inner {
  padding-top: 10px;
  padding-bottom: 12px;
}

.ts-stories--hero {
  gap: 14px;
  padding-top: 6px;
  padding-bottom: 10px;
}

@media (min-width: 1101px) {
  .ts-main {
    margin-top: 22px !important;
  }
}

@media (max-width: 1100px) {
  .ts-storiesHero__inner {
    padding-top: 8px;
    padding-bottom: 10px;
  }
}
/* /TM_TS_LAYOUT_V3_2B */
/* ==========================================================================
   TM_TS_LAYOUT_V3_3B
   Force-hide stories hero heading/button
   ========================================================================== */
.ts-storiesHero__head {
  display: none !important;
}

.ts-storiesHero__inner {
  padding-top: 2px !important;
}

.ts-stories--hero {
  margin-top: 0 !important;
  padding-top: 0 !important;
}
/* /TM_TS_LAYOUT_V3_3B */

/* ==========================================================================
   TM_SOCIAL_FRIENDS_EMOJI_DOCK_V1
   Right-side anchored emoji dock for friends / requests
   ========================================================================== */
@media (min-width: 1101px) {
  .ts-peopleDockPanel {
    position: fixed !important;
    right: 180px !important;
    bottom: 94px !important;
    z-index: 68 !important;
    width: 380px !important;
    max-width: calc(100vw - 220px) !important;
    max-height: min(72vh, 760px) !important;
    margin: 0 !important;
    padding: 14px !important;
    border-radius: 28px !important;
    background:
      radial-gradient(
        circle at top right,
        rgba(99, 102, 241, 0.18),
        transparent 32%
      ),
      radial-gradient(
        circle at top left,
        rgba(236, 72, 153, 0.14),
        transparent 28%
      ),
      linear-gradient(180deg, rgba(9, 14, 28, 0.96), rgba(10, 16, 30, 0.94)) !important;
    border: 1px solid rgba(148, 163, 184, 0.14) !important;
    box-shadow:
      0 28px 70px rgba(2, 6, 23, 0.46),
      inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
    overflow: hidden !important;
    backdrop-filter: blur(16px) !important;
  }

  .ts-peopleDockPanel .ts-people {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    max-height: calc(min(72vh, 760px) - 84px) !important;
    padding: 4px 2px 2px !important;
  }
}

.ts-friendsPanelAnchor {
  scroll-margin-top: 120px;
}

@media (min-width: 1101px) {
  .ts-rightEmojiDock {
    position: absolute !important;
    top: 430px !important;
    right: 26px !important;
    z-index: 80 !important;
    width: 150px !important;
    min-width: 150px !important;
    max-width: 150px !important;
    pointer-events: none !important;
  }

  .ts-rightEmojiDock__item {
    position: absolute !important;
    pointer-events: auto !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 10px !important;
    min-height: 36px !important;
    padding: 9px 14px !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    border-radius: 999px !important;
    color: #f8fafc !important;
    cursor: pointer !important;
    white-space: nowrap !important;
    backdrop-filter: blur(14px) !important;
    box-shadow:
      0 14px 34px rgba(0, 0, 0, 0.28),
      inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease,
      border-color 0.18s ease !important;
  }

  .ts-rightEmojiDock__item:hover {
    transform: translateY(-2px) scale(1.02) !important;
    border-color: rgba(125, 211, 252, 0.42) !important;
    box-shadow:
      0 18px 42px rgba(0, 0, 0, 0.34),
      0 0 18px rgba(96, 165, 250, 0.12) !important;
  }

  .ts-rightEmojiDock__item--friends {
    top: 0 !important;
    right: 0 !important;
    transform: rotate(-3deg) !important;
    background:
      radial-gradient(
        circle at 18% 20%,
        rgba(56, 189, 248, 0.26),
        transparent 42%
      ),
      linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.92)) !important;
  }

  .ts-rightEmojiDock__item--notifications {
    top: -74px !important;
    right: 2px !important;
    transform: rotate(-2deg) !important;
    background:
      radial-gradient(
        circle at 18% 20%,
        rgba(250, 204, 21, 0.26),
        transparent 42%
      ),
      linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(51, 65, 85, 0.92)) !important;
  }

  .ts-rightEmojiDock__item--requests {
    top: 74px !important;
    right: 30px !important;
    transform: rotate(4deg) !important;
    background:
      radial-gradient(
        circle at 18% 20%,
        rgba(168, 85, 247, 0.24),
        transparent 42%
      ),
      linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(36, 24, 58, 0.92)) !important;
  }

  .ts-rightEmojiDock__item--people {
    top: 148px !important;
    right: 10px !important;
    transform: rotate(2deg) !important;
    background:
      radial-gradient(
        circle at 18% 20%,
        rgba(244, 114, 182, 0.24),
        transparent 42%
      ),
      linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(49, 46, 129, 0.92)) !important;
  }

  .ts-rightEmojiDock__emoji {
    width: 28px !important;
    height: 28px !important;
    min-width: 28px !important;
    display: grid !important;
    place-items: center !important;
    border-radius: 999px !important;
    font-size: 15px !important;
    background: rgba(255, 255, 255, 0.06) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  }

  .ts-rightEmojiDock__label {
    font-size: 14px !important;
    font-weight: 800 !important;
    letter-spacing: -0.01em !important;
  }
}

@media (max-width: 1100px) {
  .ts-rightEmojiDock {
    display: none !important;
  }
}
/* /TM_SOCIAL_FRIENDS_EMOJI_DOCK_V1 */

/* TM_FIX_REMOVE_DEAD_LOCAL_MESSENGER_CSS_V1 */
/* removed dead local messages pill css */

@media (min-width: 1101px) {
  .ts-friendsDockPanel {
    position: fixed;
    right: 24px;
    bottom: 94px;
    z-index: 68;
    width: 320px;
    max-width: calc(100vw - 32px);
  }

  .ts-friendsDockPanel .ts-card--friends {
    margin: 0 !important;
  }
}

@media (max-width: 1100px) {
  .ts-friendsDockPanel {
    display: none !important;
  }
}

.ts-friendsDockPanel {
  position: fixed;
}

.ts-friendsDockPanel__close {
  position: absolute !important;
  top: 10px !important;
  right: 10px !important;
  z-index: 999 !important;
  pointer-events: auto !important;
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  background: rgba(15, 23, 42, 0.96) !important;
  color: #f8fafc !important;
  border-radius: 999px !important;
  display: inline-grid !important;
  place-items: center !important;
  font-weight: 800 !important;
  cursor: pointer !important;
}

.ts-friendsDockPanel > .ts-card--friends {
  position: relative !important;
  z-index: 1 !important;
  padding-top: 48px !important;
}
/* ==========================================================================
   TM_SOCIAL_PEOPLE_STRIP_STYLES_V4
   ========================================================================== */
.ts-peopleStrip {
  position: relative;
  margin: 14px 0 18px;
  padding: 0;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

.ts-peopleStrip__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin: 0 0 14px;
  padding: 0 2px;
}

.ts-peopleStrip__lead {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 auto;
}

.ts-peopleStrip__emoji {
  width: 44px;
  height: 44px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 20px;
  background:
    radial-gradient(
      circle at 30% 25%,
      rgba(125, 211, 252, 0.28),
      transparent 52%
    ),
    linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.92));
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow:
    0 14px 34px rgba(2, 6, 23, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.ts-peopleStrip__title {
  font-size: 1rem;
  line-height: 1.1;
  font-weight: 800;
  color: #f8fafc;
}

.ts-peopleStrip__status {
  margin-top: 4px;
  font-size: 0.83rem;
  color: rgba(226, 232, 240, 0.72);
}

.ts-peopleStrip__refresh {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  border-radius: 999px;
  height: 38px;
  padding: 0 14px;
  font-weight: 700;
  cursor: pointer;
}

.ts-people--strip {
  display: flex !important;
  gap: 14px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 4px 2px 6px;
  scroll-snap-type: x proximity;
}

.ts-person--bubble {
  flex: 0 0 142px;
  min-width: 142px;
  max-width: 142px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 10px 10px 12px;
  border-radius: 26px;
  scroll-snap-align: start;
  background:
    radial-gradient(
      circle at 50% 0%,
      rgba(56, 189, 248, 0.12),
      transparent 52%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.035),
      rgba(255, 255, 255, 0.01)
    );
  border: 1px solid rgba(148, 163, 184, 0.12);
  box-shadow:
    0 16px 36px rgba(2, 6, 23, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(10px);
}

.ts-person__avatar--bubble {
  width: 82px !important;
  height: 82px !important;
  border-radius: 999px !important;
  margin: 0 auto !important;
  overflow: hidden;
  border: 2px solid rgba(125, 211, 252, 0.28);
}

.ts-person__meta--bubble {
  width: 100%;
  text-align: center;
  min-width: 0;
}

.ts-person__name--bubble {
  width: 100%;
  font-weight: 800;
  font-size: 0.92rem;
  line-height: 1.15;
  color: #f8fafc;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ts-person__sub--bubble {
  margin-top: 4px;
  min-height: 18px;
  font-size: 0.76rem;
  line-height: 1.2;
  color: rgba(226, 232, 240, 0.68);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ts-person__actions--bubble {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: stretch;
}

.ts-person__actions--bubble .ts-btn {
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 800;
}

.ts-peopleStrip__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  margin-left: auto;
}

.ts-peopleSearchBox {
  display: grid;
  gap: 8px;
  margin: 10px 0 14px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
}

.ts-peopleSearchBox__input {
  width: 100%;
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.18);
  color: inherit;
  padding: 0 14px;
  outline: none;
}

.ts-peopleSearchBox__meta {
  font-size: 13px;
  opacity: 0.82;
}

.ts-peopleStrip__close {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: #f8fafc;
  width: 38px;
  height: 38px;
  min-width: 38px;
  flex: 0 0 38px;
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  font-weight: 800;
  cursor: pointer;
}

.ts-legal-strip {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 0 16px;

  background: #0b0b0c;
  border-top: 1px solid rgba(255, 255, 255, 0.08);

  font-size: 12px;
  color: #9ca3af;
  z-index: 50;
}

.ts-legal-links {
  display: flex;
  gap: 12px;
}

.ts-legal-links a {
  color: #9ca3af;
  text-decoration: none;
}

.ts-legal-links a:hover {
  color: #fff;
}

/* /TM_SOCIAL_PEOPLE_STRIP_STYLES_V4 */

/* ==========================================================================
   TM_SOCIAL_RESPONSIVE_OVERRIDE_V2
   ========================================================================== */
.ts-topbar {
  grid-template-columns: minmax(260px, 1.15fr) minmax(420px, 1.7fr) minmax(
      260px,
      1.15fr
    ) !important;
  gap: 1rem !important;
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
}

.ts-main {
  grid-template-columns: 240px minmax(860px, 980px) 260px !important;
  grid-template-areas: "left center right";

  gap: 1rem !important;
  justify-content: center !important;
  width: 100% !important;
}

.ts-col--center {
  width: 100% !important;
  max-width: 980px !important;
  margin: 0 auto !important;
}

@media (max-width: 1280px) {
  .ts-main {
    grid-template-columns: 220px minmax(0, 900px) !important;
    grid-template-areas:
      "left center"
      "right center" !important;
    justify-content: center !important;
  }

  .ts-col--center {
    max-width: 900px !important;
  }
}

@media (max-width: 1100px) {
  .ts-topbar {
    grid-template-columns: minmax(0, 1fr) minmax(0, auto) !important;
    grid-template-rows: auto auto !important;
    grid-template-areas:
      "left right"
      "center center" !important;
    gap: 0.35rem !important;
  }

  .ts-topbar__left {
    grid-area: left !important;
  }

  .ts-topbar__center {
    grid-area: center !important;
    justify-content: flex-start !important;
  }

  .ts-topbar__right {
    grid-area: right !important;
    justify-content: flex-end !important;
  }

  .ts-main {
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-areas: "center" !important;
    justify-content: stretch !important;
  }

  .ts-col--left,
  .ts-col--right {
    display: none !important;
  }

  .ts-col--center {
    max-width: 860px !important;
  }
}

@media (max-width: 780px) {
  .ts-topbar {
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-areas:
      "left"
      "center"
      "right" !important;
  }

  .ts-topbar__left,
  .ts-topbar__center,
  .ts-topbar__right {
    justify-content: flex-start !important;
  }

  .ts-topbar__meta {
    display: none !important;
  }

  .ts-col--center {
    max-width: none !important;
  }
}

/* FIX GRID AREAS */
.ts-col--left {
  grid-area: left;
}

.ts-col--center {
  grid-area: center;
}

.ts-col--right {
  grid-area: right;
}
/* /TM_SOCIAL_RESPONSIVE_OVERRIDE_V2 */

/* ==========================================================================
   TM_SOCIAL_SHELL_FINAL_V1
   Final shell only:
   - desktop/tablet: page is one window
   - no document-like vertical scroll on whole view
   - ONLY center column scrolls
   - DOES NOT change feed width
   ========================================================================== */
.ts-home {
  height: calc(100vh - 34px) !important;
  min-height: calc(100vh - 34px) !important;
  max-height: calc(100vh - 34px) !important;
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
}

.ts-topbar {
  flex: 0 0 auto !important;
}

.ts-main {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  max-height: 100% !important;
  overflow: hidden !important;
}

.ts-col--left,
.ts-col--right,
.ts-col--center {
  min-height: 0 !important;
  max-height: 100% !important;
}

.ts-col--left,
.ts-col--right {
  overflow: auto !important;
}

.ts-col--center {
  overflow-y: auto !important;
  overflow-x: hidden !important;
  overscroll-behavior: contain;
  padding-bottom: 48px !important;
}

@media (max-width: 1100px) {
  .ts-home {
    height: calc(100vh - 34px) !important;
    min-height: calc(100vh - 34px) !important;
    max-height: calc(100vh - 34px) !important;
    overflow: hidden !important;
  }

  .ts-main {
    min-height: 0 !important;
    max-height: 100% !important;
    overflow: hidden !important;
  }

  .ts-col--center {
    min-height: 0 !important;
    max-height: 100% !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
  }
}

@media (max-width: 780px) {
  .ts-home {
    height: auto !important;
    min-height: calc(100vh - 34px) !important;
    max-height: none !important;
    overflow: visible !important;
  }

  .ts-main {
    overflow: visible !important;
    max-height: none !important;
  }

  .ts-col--center {
    max-height: none !important;
    overflow: visible !important;
  }
}
/* /TM_SOCIAL_SHELL_FINAL_V1 */

/* ==========================================================================
   TM_TS_ONEWINDOW_FINAL_V1
   Final winner override:
   - desktop/tablet = one app window
   - whole page does NOT scroll
   - only center column scrolls
   - keeps existing feed width logic
   ========================================================================== */
.ts-home {
  height: calc(100vh - 34px) !important;
  min-height: calc(100vh - 34px) !important;
  max-height: calc(100vh - 34px) !important;
  overflow: hidden !important;
  overflow-x: hidden !important;
  overflow-y: hidden !important;
}

.ts-topbar {
  flex: 0 0 auto !important;
}

.ts-main {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  max-height: 100% !important;
  overflow: hidden !important;
  align-items: stretch !important;
}

.ts-col--left,
.ts-col--center,
.ts-col--right {
  min-height: 0 !important;
  max-height: 100% !important;
}

.ts-col--left,
.ts-col--right {
  overflow: hidden !important;
}

.ts-col--center {
  overflow-x: hidden !important;
  overflow-y: auto !important;
  min-height: 0 !important;
  max-height: 100% !important;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

/* tablet */
@media (max-width: 1100px) {
  .ts-home {
    height: calc(100vh - 34px) !important;
    min-height: calc(100vh - 34px) !important;
    max-height: calc(100vh - 34px) !important;
    overflow: hidden !important;
  }

  .ts-main {
    min-height: 0 !important;
    max-height: 100% !important;
    overflow: hidden !important;
  }

  .ts-col--left,
  .ts-col--right {
    display: none !important;
  }

  .ts-col--center {
    min-height: 0 !important;
    max-height: 100% !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
  }
}

/* mobile: natural flow */
@media (max-width: 780px) {
  .ts-home {
    height: auto !important;
    min-height: calc(100vh - 34px) !important;
    max-height: none !important;
    overflow: visible !important;
  }

  .ts-main {
    max-height: none !important;
    overflow: visible !important;
  }

  .ts-col--center {
    max-height: none !important;
    overflow: visible !important;
  }
}
/* /TM_TS_ONEWINDOW_FINAL_V1 */

/* TM_SOCIAL_COMPOSER_PANEL_V2_4 ------------------------------------------- */
.ts-storiesHero__inner {
  width: min(820px, 100%);
  margin: 0 auto;
  padding-inline: 0.2rem;
}

.ts-stories--hero {
  gap: 0.55rem;
}

.ts-story {
  width: 78px;
}

.ts-story__avatar,
.ts-story__avatar--add {
  width: 52px;
  height: 52px;
}

.ts-story__name {
  font-size: 0.75rem;
}

.ts-composerPanel {
  width: min(1080px, 100%);
  margin: 0 auto 0.42rem;
  padding: 0.45rem 0.8rem 0.45rem;
  border-radius: 20px;
  position: relative;
  overflow: hidden;

  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.03),
      rgba(255, 255, 255, 0.01)
    ),
    linear-gradient(120deg, rgba(59, 130, 246, 0.08), rgba(168, 85, 247, 0.08)),
    rgba(8, 14, 30, 0.65);

  border: 1px solid rgba(96, 165, 250, 0.12);

  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.02),
    0 10px 24px rgba(2, 6, 23, 0.22);

  backdrop-filter: blur(10px);
}

.ts-composerPanel::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.02),
    inset 0 -18px 32px rgba(15, 23, 42, 0.16);
}

.ts-composerPanel__head {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.ts-composerPanel__prompt {
  min-width: 0;
  display: flex;
  align-items: center;
}

.ts-composerPanel__title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
  color: #f3f4f6;
  letter-spacing: 0.01em;
}

.ts-composerPanel__body {
  margin-top: 0.72rem;
}

.ts-composer__input {
  min-height: 88px;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(15, 23, 42, 0.5);
  padding: 0.9rem 1rem;
  color: #e5e7eb;
  font-size: 0.95rem;
  line-height: 1.5;
  resize: vertical;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

.ts-composer__input:focus {
  outline: none;
  border-color: rgba(56, 189, 248, 0.38);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.02),
    0 0 0 3px rgba(56, 189, 248, 0.07);
}

.ts-composer__input::placeholder {
  color: rgba(226, 232, 240, 0.56);
}

.ts-composerPanel__footer {
  margin-top: 0.82rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.ts-composerPanel__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.ts-composerAction {
  border: none;
  font-size: 0.85rem;
  background: transparent;
  color: #dbe4f0;
  border-radius: 999px;
  padding: 0.28rem 0.55rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  cursor: pointer;
  transition: 0.18s ease;
}

.ts-composerAction:hover {
  background: rgba(255, 255, 255, 0.04);
}

.ts-composerAction.is-active {
  background: rgba(56, 189, 248, 0.12);
  color: #f8fafc;
  box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.24);
}

.ts-composerAction__emoji {
  font-size: 1rem;
  line-height: 1;
}
/* /TM_SOCIAL_COMPOSER_PANEL_V2_4 ------------------------------------------ */

/* TM_SOCIAL_COMPOSER_SHELL_FIX_V1 ----------------------------------------- */
[data-tm-modulestrip-v1="1"] {
  display: none !important;
}

.ts-col--center > .ts-composerPanel {
  display: block !important;
  flex: 0 0 auto !important;
  align-self: stretch !important;
  width: min(760px, 100%) !important;
  min-height: 0 !important;
  max-height: none !important;
  overflow: visible !important;
  margin: 0 auto 0.38rem !important;
}

.ts-composerPanel__head,
.ts-composerPanel__body,
.ts-composerPanel__footer {
  position: relative;
  z-index: 1;
}

.ts-composerPanel__head {
  display: flex !important;
  align-items: center !important;
  gap: 0.8rem !important;
}

.ts-composerPanel__body {
  display: block !important;
  margin-top: 0.25rem !important;
  overflow: visible !important;
}

.ts-composerPanel .ts-composer__input {
  display: block !important;
  width: 100% !important;
  min-height: 36px !important;
  height: auto !important;
  max-height: none !important;
  overflow: auto !important;
  resize: vertical !important;
}

.ts-composerPanel__footer {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 0.8rem !important;
  flex-wrap: wrap !important;
}

.ts-composerPanel__actions {
  display: flex !important;
  align-items: center !important;
  gap: 0.28rem !important;
  flex-wrap: wrap !important;
}
/* /TM_SOCIAL_COMPOSER_SHELL_FIX_V1 ---------------------------------------- */

/* TM_SOCIAL_COMPOSER_FINAL_TUNE_V1 ---------------------------------------- */
.ts-composerPanel .ts-composerAction {
  padding: 0.18rem 0.42rem !important;
  font-size: 0.78rem !important;
  gap: 0.28rem !important;
  opacity: 0.92;
}

.ts-composerPanel .ts-composerAction__emoji {
  font-size: 0.86rem !important;
}

.ts-composerPanel .ts-btn--primary {
  padding: 0.28rem 0.72rem !important;
  font-size: 0.76rem !important;
  box-shadow: 0 8px 18px rgba(22, 163, 74, 0.22) !important;
}

.ts-composerPanel {
  border-color: rgba(96, 165, 250, 0.09) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.02),
    0 8px 18px rgba(2, 6, 23, 0.16) !important;
}
/* /TM_SOCIAL_COMPOSER_FINAL_TUNE_V1 --------------------------------------- */

/* TM_SOCIAL_COMPOSER_SCALE_V1 ------------------------------------ */

.ts-composerPanel {
  padding: 0.55rem !important;
  border-radius: 16px !important;
}

.ts-composerPanel .ts-composer__input {
  font-size: 0.82rem !important;
  padding: 0.35rem 0.55rem !important;
}

.ts-composerPanel .ts-composerAction {
  padding: 0.12rem 0.35rem !important;
  font-size: 0.72rem !important;
}

.ts-composerPanel .ts-composerAction__emoji {
  font-size: 0.78rem !important;
}

.ts-composerPanel .ts-btn--primary {
  padding: 0.18rem 0.55rem !important;
  font-size: 0.72rem !important;
}

/* /TM_SOCIAL_COMPOSER_SCALE_V1 ----------------------------------- */

/* TM_SOCIAL_POSTCARDS_IG_V3_CSS ------------------------------------------- */
.ts-post {
  width: 100%;
  max-width: 760px;
  margin: 0 auto 18px;
  border-radius: 24px;
  overflow: hidden;
  box-sizing: border-box;
}

.ts-post__body {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  padding: 0;
  box-sizing: border-box;
}

.ts-post__body > .mlc {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  box-sizing: border-box;
}

.ts-post__body > .mlc .mlc__cover {
  aspect-ratio: 4 / 3;
}

.ts-post__media {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  border-radius: 18px;
  box-sizing: border-box;
}

.ts-media__track {
  display: flex;
  flex-wrap: nowrap;
  gap: 0;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.ts-media__track::-webkit-scrollbar {
  display: none;
}

.ts-media__item {
  flex: 0 0 100%;
  min-width: 100%;
  max-width: 100%;
  scroll-snap-align: start;
  box-sizing: border-box;
}

.ts-media__item img,
.ts-media__item video,
.ts-media__item .ts-media__img,
.ts-media__item .ts-media__video {
  display: block;
  width: 100%;
  height: auto;
  max-height: 520px;
  object-fit: cover;
  border-radius: 18px;
}

.ts-media__item {
  min-width: 100%;
  flex: 0 0 100%;
  scroll-snap-align: start;
  background: rgba(2, 6, 23, 0.98);
  border: 0;
  border-radius: 0;
}

.ts-media__img,
.ts-media__video {
  display: block;
  width: 100%;
}

.ts-postbtn.is-active {
  color: #ff6b81;
  transform: scale(1.03);
}

.ts-postbtn__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.ts-postbtn__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
}

.ts-postbtn.is-active .ts-postbtn__count {
  background: rgba(255, 107, 129, 0.18);
  color: #ff9aae;
}

.ts-likesModal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 12px;
}

.ts-likesCard {
  width: min(380px, calc(100vw - 24px));
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 20px 60px rgba(2, 6, 23, 0.45);
}

.ts-likesHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.ts-likesHeader button {
  border: 0;
  background: transparent;
  color: #f8fafc;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

.ts-likesUsers {
  display: grid;
  gap: 8px;
  max-height: min(50vh, 420px);
  overflow: auto;
}

.ts-likesUser {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.ts-likesAvatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex: 0 0 32px;
  object-fit: cover;
}

.ts-likesAvatar--fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  font-weight: 700;
  color: #f8fafc;
}

/* TM_SOCIAL_LIKES_INLINE_BUBBLES_V2_CSS */
.ts-post__likesMeta--inline {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  cursor: pointer;
  user-select: none;
  padding-left: 2px;
}

.ts-post__likesBubbles {
  display: flex;
  align-items: center;
  padding-left: 2px;
}

.ts-post__likesBubble {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  object-fit: cover;
  border: 2px solid rgba(15, 23, 42, 0.96);
  margin-left: -6px;
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 4px 10px rgba(2, 6, 23, 0.22);
}

.ts-post__likesBubble:first-child {
  margin-left: 0;
}

.ts-post__likesBubble--fallback {
  background: rgba(255, 255, 255, 0.12);
}

.ts-post__likesText {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: rgba(226, 232, 240, 0.92);
  line-height: 1.2;
  flex-wrap: wrap;
}

.ts-post__likesText strong {
  color: #f8fafc;
  font-weight: 800;
}

/* TM_SOCIAL_CAPTION_UNDER_LIKES_V3 */
.ts-post__caption {
  margin: 10px 16px 8px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(15, 23, 42, 0.32);
  box-shadow: none;
  font-size: 0.94rem;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: -0.01em;
  color: rgba(248, 250, 252, 0.96);
  white-space: pre-wrap;
  word-break: break-word;
}

/* TM_SOCIAL_POST_ACTIONS_MENU_V9 */
.ts-post__menuWrap {
  position: relative;
  margin-left: auto;
}

.ts-post__menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  display: grid;
  gap: 4px;
  padding: 8px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.98);
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 18px 44px rgba(2, 6, 23, 0.42);
  z-index: 30;
}

.ts-post__menuItem {
  border: 0;
  background: transparent;
  color: #f8fafc;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
}

.ts-post__menuItem:hover {
  background: rgba(255, 255, 255, 0.08);
}

.ts-post__menuItem--danger {
  color: #fda4af;
}

.ts-post__editBox {
  margin-top: 10px;
  display: grid;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(255, 255, 255, 0.03);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
}

.ts-post__editTextarea {
  width: 100%;
  min-height: 110px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.84);
  color: #f8fafc;
  padding: 12px 14px;
  resize: vertical;
}

.ts-post__editActions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* COMMENTS */

.ts-post__comments {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  max-height: 320px;
  overflow-y: auto;
  padding-right: 4px;
}

.ts-post__comments::-webkit-scrollbar {
  width: 6px;
}

.ts-post__comments::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 10px;
}

.ts-post__comments::-webkit-scrollbar-track {
  background: transparent;
}

.ts-comment {
  display: flex;
  gap: 10px;
}

.ts-comment__avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}

.ts-comment__body {
  flex: 1;
  min-width: 0;
  background: rgba(255, 255, 255, 0.04);
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  max-width: none;
}

.ts-comment__authorRow {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.ts-comment__author {
  font-weight: 700;
  font-size: 12px;
  color: #f8fafc;
  min-width: 0;
}

.ts-comment__actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex-wrap: nowrap;
  white-space: nowrap;
}

.ts-comment__action {
  border: 0;
  background: transparent;
  color: rgba(226, 232, 240, 0.72);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}

.ts-comment__action:hover {
  color: #f8fafc;
}

.ts-comment__action--danger:hover {
  color: #fda4af;
}

.ts-comment__text {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(248, 250, 252, 0.96);
  white-space: pre-wrap;
  word-break: break-word;
}

.ts-comment__editBox {
  margin-top: 8px;
  display: grid;
  gap: 8px;
}

.ts-comment__textarea {
  width: 100%;
  min-height: 74px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.84);
  color: white;
  padding: 10px 12px;
  resize: vertical;
}

.ts-comment__editActions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
}

.ts-comment__form {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.ts-comment__input {
  flex: 1;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.8);
  color: white;
  padding: 8px 10px;
}

.ts-comments__list {
  max-height: 320px;
  overflow-y: auto;
  padding-right: 4px;
}

.ts-comment__authorMeta {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ts-comment__edited {
  font-size: 11px;
  color: rgba(148, 163, 184, 0.9);
}

.ts-comment__action.is-active {
  color: #fda4af;
}

.ts-comment__action.is-active:hover {
  color: #fecdd3;
}

.ts-composerPanel__quickTools {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: 8px;
}

.ts-comment__editTools {
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
}

.ts-comment__form {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

.ts-emojiBtn {
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  flex: 0 0 auto;
}

.ts-emojiBtn--composer {
  white-space: nowrap;
}

.ts-emojiBtn--inline {
  min-width: 42px;
}

.ts-usermenu {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.ts-userpill--menu {
  cursor: pointer;
}

.ts-usermenu__dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.98);
  box-shadow: 0 18px 44px rgba(2, 6, 23, 0.42);
  backdrop-filter: blur(14px);
  z-index: 120;
}

.ts-usermenu__item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  border: 0;
  background: rgba(255, 255, 255, 0.04);
  color: #f8fafc;
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
}

.ts-usermenu__item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.ts-usermenu__item--danger {
  color: #fecaca;
}

.ts-usermenu__item--danger:hover {
  background: rgba(239, 68, 68, 0.14);
  color: #fff;
}

.ts-post__body--marketplace {
  padding: 0 !important;
  overflow: hidden;
}

.ts-marketFeed {
  width: 100%;
}

.ts-post__media--marketplace {
  position: relative;
  margin: 0;
  border-radius: 0;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.96);
}

.ts-media__track--marketplace {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.ts-media__track--marketplace::-webkit-scrollbar {
  display: none;
}

.ts-media__item--marketplace {
  flex: 0 0 100%;
  min-width: 100%;
  scroll-snap-align: start;
}

.ts-media__img--marketplace {
  width: 100%;
  height: clamp(180px, 30vh, 260px) !important;
  display: block;
  object-fit: cover;
  user-select: none;
  -webkit-user-drag: none;
  background: rgba(2, 6, 23, 0.96);
}

.ts-marketFeed__body {
  padding: 16px;
  display: grid;
  gap: 10px;
}

.ts-marketFeed__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.ts-marketFeed__titleWrap {
  min-width: 0;
  display: grid;
  gap: 6px;
}

.ts-marketFeed__title {
  margin: 0;
  font-size: 24px;
  line-height: 1.15;
  font-weight: 800;
  color: #f8fafc;
}

.ts-marketFeed__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 13px;
  color: rgba(226, 232, 240, 0.78);
}

.ts-marketFeed__price {
  flex: 0 0 auto;
  align-self: flex-start;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.24);
  color: #f8fafc;
  font-weight: 800;
  font-size: 20px;
  line-height: 1;
  white-space: nowrap;
}

.ts-marketFeed__desc {
  color: rgba(241, 245, 249, 0.92);
  font-size: 14px;
  line-height: 1.55;
}

.ts-mediaNav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 4;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: rgba(15, 23, 42, 0.72);
  color: #fff;
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 28px rgba(2, 6, 23, 0.32);
}

.ts-mediaNav--prev {
  left: 12px;
}

.ts-mediaNav--next {
  right: 12px;
}

.ts-media__dots--marketplace {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  z-index: 4;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.44);
  backdrop-filter: blur(8px);
}

@media (max-width: 820px) {
  .ts-media__img--marketplace {
    height: clamp(150px, 24vh, 190px) !important;
  }

  .ts-marketFeed__top {
    flex-direction: column;
    align-items: flex-start;
  }

  .ts-marketFeed__price {
    font-size: 18px;
  }

  .ts-marketFeed__title {
    font-size: 20px;
  }
}
/* TM_TS_MOBILE_DOCK_V1 */
@media (max-width: 1100px) {
  .ts-home {
    padding-bottom: 104px !important;
  }

  .ts-main {
    grid-template-columns: minmax(0, 1fr) !important;
  }

  .ts-col--left,
  .ts-col--right {
    display: none !important;
  }

  .ts-rightEmojiDock,
  .ts-floatChat,
  .ts-floatChat__fab {
    display: none !important;
  }

  .ts-rightRail {
    position: fixed !important;
    left: 12px !important;
    right: 12px !important;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 10px) !important;
    top: auto !important;
    width: auto !important;
    max-width: none !important;
    transform: none !important;
    z-index: 140 !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: stretch !important;
    gap: 8px !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    padding: 10px !important;
    border-radius: 22px !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    background: rgba(7, 11, 22, 0.86) !important;
    backdrop-filter: blur(18px) !important;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.38) !important;
    -webkit-overflow-scrolling: touch;
  }

  .ts-rightRail::-webkit-scrollbar {
    display: none;
  }

  .ts-rightRail__item,
  .ts-rightRail__item--link {
    flex: 0 0 auto !important;
    min-width: max-content !important;
    min-height: 52px !important;
    padding: 10px 14px !important;
    border-radius: 16px !important;
    background: rgba(255, 255, 255, 0.04) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 10px !important;
    text-decoration: none !important;
    white-space: nowrap !important;
  }

  .ts-rightRail__item.is-active {
    background: linear-gradient(
      135deg,
      rgba(123, 97, 255, 0.26),
      rgba(236, 72, 153, 0.18)
    ) !important;
    border-color: rgba(167, 139, 250, 0.42) !important;
    box-shadow: 0 10px 24px rgba(123, 97, 255, 0.2) !important;
  }

  .ts-rightRail__ico,
  .ts-rightRail__icoWrap,
  .ts-rightRail__avatar {
    width: 28px !important;
    min-width: 28px !important;
    height: 28px !important;
    font-size: 18px !important;
  }

  .ts-rightRail__txt {
    font-size: 13px !important;
    line-height: 1 !important;
    font-weight: 700 !important;
  }

  .ts-rightRail__badge {
    top: -4px !important;
    right: -4px !important;
  }
}

@media (max-width: 640px) {
  .ts-home {
    padding-bottom: 96px !important;
  }

  .ts-rightRail {
    left: 8px !important;
    right: 8px !important;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 8px) !important;
    gap: 6px !important;
    padding: 8px !important;
    border-radius: 18px !important;
  }

  .ts-rightRail__item,
  .ts-rightRail__item--link {
    min-height: 48px !important;
    padding: 10px 12px !important;
    gap: 8px !important;
    border-radius: 14px !important;
  }

  .ts-rightRail__txt {
    font-size: 12px !important;
  }
}

/* TM_TS_CREATEPANEL_LIFT_V1 */
@media (max-width: 1100px) {
  .ts-createHubPanel {
    position: fixed !important;
    left: 12px !important;
    right: 12px !important;
    top: auto !important;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 84px) !important;
    width: auto !important;
    max-width: none !important;
    max-height: min(68vh, 560px) !important;
    z-index: 155 !important;
    overflow: hidden !important;
    border-radius: 22px !important;
  }

  .ts-createHubPanel__list {
    max-height: calc(min(68vh, 560px) - 74px) !important;
    overflow-y: auto !important;
    padding-bottom: 6px !important;
  }
}

@media (max-width: 640px) {
  .ts-createHubPanel {
    left: 8px !important;
    right: 8px !important;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 78px) !important;
    max-height: min(72vh, 520px) !important;
    border-radius: 18px !important;
  }

  .ts-createHubPanel__list {
    max-height: calc(min(72vh, 520px) - 72px) !important;
  }
}

/* TM_SOCIAL_PEOPLE_INLINE_MOBILE_V1 */
@media (max-width: 1100px) {
  .ts-peopleInlineCards {
    position: static !important;
    right: auto !important;
    bottom: auto !important;
    z-index: auto !important;
    width: 100% !important;
    max-width: 100% !important;
    max-height: none !important;
    margin: 14px 0 18px !important;
    padding: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    overflow: visible !important;
    backdrop-filter: none !important;
  }

  .ts-peopleInlineCards .ts-peopleStrip__bar {
    margin: 0 0 12px !important;
    padding: 0 2px !important;
  }

  .ts-peopleInlineCards .ts-people {
    display: flex !important;
    gap: 12px !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    padding: 2px 2px 8px !important;
    max-height: none !important;
    scroll-snap-type: x mandatory !important;
    -webkit-overflow-scrolling: touch !important;
  }

  .ts-peopleInlineCards .ts-person--bubble {
    flex: 0 0 168px !important;
    min-width: 168px !important;
    max-width: 168px !important;
    scroll-snap-align: start !important;
    border-radius: 22px !important;
    padding: 12px !important;
  }

  .ts-peopleInlineCards .ts-person__avatar--bubble {
    width: 74px !important;
    height: 74px !important;
  }

  .ts-peopleInlineCards .ts-person__name--bubble {
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }

  .ts-peopleInlineCards .ts-person__sub--bubble {
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }

  .ts-peopleInlineCards .ts-person__actions--bubble {
    display: flex !important;
    flex-direction: column !important;
    gap: 6px !important;
  }

  .ts-peopleInlineCards .ts-person__actions--bubble .ts-btn {
    min-height: 36px !important;
    width: 100% !important;
  }
}

@media (max-width: 640px) {
  .ts-peopleInlineCards .ts-person--bubble {
    flex: 0 0 156px !important;
    min-width: 156px !important;
    max-width: 156px !important;
  }

  .ts-peopleInlineCards .ts-person__avatar--bubble {
    width: 68px !important;
    height: 68px !important;
  }
}
/* /TM_SOCIAL_PEOPLE_INLINE_MOBILE_V1 */

/* TM_FIX_SOCIAL_RESPONSIVE_WIDTHS_MOBILE_TABLET_LAPTOP_V2 */
@media (max-width: 1360px) {
  .ts-rightEmojiDock {
    display: none !important;
  }
}

@media (max-width: 1100px) {
  .ts-home {
    padding-top: 0.55rem !important;
    padding-bottom: 104px !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  .ts-topbar {
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
  }

  .ts-main,
  .ts-col--center,
  .feed {
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    box-sizing: border-box !important;
  }

  .ts-storiesHero__inner,
  .ts-composerPanel,
  .ts-col--center > .ts-composerPanel {
    width: auto !important;
    max-width: none !important;
    margin-left: 12px !important;
    margin-right: 12px !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    box-sizing: border-box !important;
  }

  .ts-post {
    width: auto !important;
    max-width: none !important;
    margin: 0 12px 12px !important;
    box-sizing: border-box !important;
  }
}

@media (max-width: 820px) {
  .ts-home {
    padding-top: 0.35rem !important;
    padding-bottom: 104px !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  .ts-storiesHero__inner,
  .ts-composerPanel,
  .ts-col--center > .ts-composerPanel {
    margin-left: 10px !important;
    margin-right: 10px !important;
  }

  .ts-post {
    margin: 0 10px 12px !important;
    border-radius: 18px !important;
  }
}

@media (max-width: 640px) {
  .ts-home {
    padding-top: 0.22rem !important;
    padding-bottom: 96px !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    gap: 0.45rem !important;
  }

  .ts-topbar {
    border-radius: 14px !important;
    padding: 0.65rem 0.7rem !important;
  }

  .ts-storiesHero__inner,
  .ts-composerPanel,
  .ts-col--center > .ts-composerPanel {
    margin-left: 8px !important;
    margin-right: 8px !important;
  }

  .ts-post {
    width: auto !important;
    max-width: none !important;
    margin: 0 8px 10px !important;
    border-radius: 16px !important;
  }
}
/* /TM_FIX_SOCIAL_RESPONSIVE_WIDTHS_MOBILE_TABLET_LAPTOP_V2 */

/* TM_FIX_SOCIAL_MOBILE_POSTCARD_GLOW_V1 */
@media (max-width: 1100px) {
  .ts-post {
    border: 1px solid rgba(96, 165, 250, 0.18) !important;
    box-shadow:
      0 16px 36px rgba(2, 6, 23, 0.34),
      0 0 0 1px rgba(59, 130, 246, 0.06),
      0 0 22px rgba(168, 85, 247, 0.1) !important;
  }
}

@media (max-width: 820px) {
  .ts-post {
    border: 1px solid rgba(96, 165, 250, 0.24) !important;
    box-shadow:
      0 18px 40px rgba(2, 6, 23, 0.4),
      0 0 0 1px rgba(59, 130, 246, 0.08),
      0 0 26px rgba(168, 85, 247, 0.14) !important;
  }
}

@media (max-width: 640px) {
  .ts-post {
    border: 1px solid rgba(96, 165, 250, 0.28) !important;
    background:
      linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.045),
        rgba(255, 255, 255, 0.025)
      ),
      rgba(15, 23, 42, 0.98) !important;
    box-shadow:
      0 18px 42px rgba(2, 6, 23, 0.46),
      0 0 0 1px rgba(59, 130, 246, 0.1),
      0 0 30px rgba(168, 85, 247, 0.16) !important;
  }
}
/* /TM_FIX_SOCIAL_MOBILE_POSTCARD_GLOW_V1 */

/* TM_PAID_DIGITAL_CARD_SCREENSHOT_V1 */
.ts-digitalLockedCard {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid rgba(157, 139, 255, 0.18);
  background:
    radial-gradient(
      120% 140% at 0% 0%,
      rgba(129, 140, 248, 0.16),
      transparent 52%
    ),
    radial-gradient(
      120% 140% at 100% 100%,
      rgba(168, 85, 247, 0.14),
      transparent 54%
    ),
    linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.045),
      rgba(255, 255, 255, 0.018)
    ),
    rgba(20, 24, 44, 0.94);
  box-shadow:
    0 24px 60px rgba(2, 6, 23, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
}

.ts-digitalLockedCard__body {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.95fr);
  align-items: stretch;
  min-height: 280px;
}

.ts-digitalLockedCard__left {
  min-width: 0;
  display: grid;
  align-content: center;
  gap: 16px;
  padding: 28px 28px 24px;
}

.ts-digitalLockedCard__authorMeta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ts-digitalLockedCard__type {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(148, 163, 184, 0.16);
  color: rgba(226, 232, 240, 0.86);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.01em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.ts-digitalLockedCard__title {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(30px, 3vw, 46px);
  line-height: 1.06;
  font-weight: 900;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.ts-digitalLockedCard__sub {
  color: rgba(226, 232, 240, 0.78);
  font-size: 15px;
  line-height: 1.55;
  padding-top: 14px;
  border-top: 1px solid rgba(148, 163, 184, 0.14);
}

.ts-digitalLockedCard__cta {
  width: fit-content;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.08),
      rgba(255, 255, 255, 0.03)
    ),
    rgba(99, 102, 241, 0.16);
  color: #f8fafc;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.01em;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 10px 24px rgba(30, 41, 59, 0.22);
}

.ts-digitalLockedCard__cta:hover {
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.11),
      rgba(255, 255, 255, 0.05)
    ),
    rgba(99, 102, 241, 0.22);
}

.ts-digitalLockedCard__right {
  position: relative;
  min-width: 0;
  min-height: 100%;
  display: flex;
  align-items: stretch;
  justify-content: stretch;
  padding: 18px 18px 18px 0;
}

.ts-digitalLockedCard__image {
  width: 100%;
  height: 100%;
  min-height: 244px;
  display: block;
  object-fit: cover;
  border-radius: 24px;
  background: rgba(2, 6, 23, 0.96);
  box-shadow:
    0 20px 44px rgba(2, 6, 23, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  user-select: none;
  -webkit-user-drag: none;
}

.ts-digitalLockedCard__priceBadge {
  position: absolute;
  right: 20px;
  bottom: 20px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  min-height: 46px;
  padding: 8px 16px;
  border-radius: 16px;
  background: linear-gradient(
    180deg,
    rgba(234, 179, 8, 0.96),
    rgba(180, 83, 9, 0.94)
  );
  color: #fff7ed;
  font-size: 16px;
  font-weight: 900;
  letter-spacing: -0.015em;
  box-shadow:
    0 14px 28px rgba(120, 53, 15, 0.36),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

@media (max-width: 980px) {
  .ts-digitalLockedCard__body {
    grid-template-columns: minmax(0, 1fr) minmax(240px, 0.88fr);
    min-height: 240px;
  }

  .ts-digitalLockedCard__left {
    padding: 22px 22px 20px;
    gap: 14px;
  }

  .ts-digitalLockedCard__title {
    font-size: clamp(24px, 2.8vw, 34px);
  }

  .ts-digitalLockedCard__image {
    min-height: 208px;
  }
}

@media (max-width: 820px) {
  .ts-digitalLockedCard__body {
    grid-template-columns: minmax(0, 1fr) minmax(180px, 0.82fr);
    min-height: 220px;
  }

  .ts-digitalLockedCard__left {
    padding: 18px 18px 16px;
    gap: 12px;
  }

  .ts-digitalLockedCard__title {
    font-size: 24px;
    line-height: 1.1;
  }

  .ts-digitalLockedCard__sub {
    font-size: 14px;
    padding-top: 12px;
  }

  .ts-digitalLockedCard__cta {
    min-height: 44px;
    padding: 0 16px;
    font-size: 14px;
  }

  .ts-digitalLockedCard__right {
    padding: 14px 14px 14px 0;
  }

  .ts-digitalLockedCard__image {
    min-height: 188px;
    border-radius: 20px;
  }

  .ts-digitalLockedCard__priceBadge {
    right: 16px;
    bottom: 16px;
    min-height: 40px;
    padding: 7px 13px;
    border-radius: 14px;
    font-size: 14px;
  }
}

@media (max-width: 640px) {
  .ts-digitalLockedCard {
    border-radius: 20px;
  }

  .ts-digitalLockedCard__body {
    grid-template-columns: minmax(0, 1fr) minmax(148px, 0.74fr);
    min-height: 196px;
  }

  .ts-digitalLockedCard__left {
    padding: 16px 14px 14px;
    gap: 10px;
  }

  .ts-digitalLockedCard__type {
    min-height: 28px;
    padding: 5px 10px;
    font-size: 11px;
  }

  .ts-digitalLockedCard__title {
    font-size: 18px;
    line-height: 1.12;
    letter-spacing: -0.02em;
  }

  .ts-digitalLockedCard__sub {
    font-size: 13px;
    line-height: 1.45;
    padding-top: 10px;
  }

  .ts-digitalLockedCard__cta {
    min-height: 40px;
    padding: 0 14px;
    font-size: 13px;
  }

  .ts-digitalLockedCard__right {
    padding: 10px 10px 10px 0;
  }

  .ts-digitalLockedCard__image {
    min-height: 164px;
    border-radius: 18px;
  }

  .ts-digitalLockedCard__priceBadge {
    right: 12px;
    bottom: 12px;
    min-height: 34px;
    padding: 6px 10px;
    border-radius: 12px;
    font-size: 12px;
  }
}
/* /TM_PAID_DIGITAL_CARD_SCREENSHOT_V1 */

/* TM_SOCIAL_DIGITAL_CARD_HEIGHT_TAME_V1 */
.ts-post__body .ts-digitalLockedCard__body {
  min-height: 240px !important;
  max-height: 320px !important;
  overflow: hidden !important;
}

.ts-post__body .ts-digitalLockedCard__image {
  height: clamp(220px, 26vw, 300px) !important;
  min-height: 0 !important;
  max-height: 300px !important;
  object-fit: cover !important;
}

@media (max-width: 820px) {
  .ts-post__body .ts-digitalLockedCard__body {
    min-height: 220px !important;
    max-height: 280px !important;
  }

  .ts-post__body .ts-digitalLockedCard__image {
    height: 240px !important;
    max-height: 240px !important;
  }
}
/* /TM_SOCIAL_DIGITAL_CARD_HEIGHT_TAME_V1 */

/* TM_SOCIAL_MOBILE_PERF_V1
   Mobile paint optimization: reduce expensive blur/glow layers only on mobile/tablet.
   Keeps desktop visual untouched. */
@media (max-width: 820px) {
  .ts-home,
  .ts-main,
  .ts-col--center,
  .ts-card,
  .ts-post,
  .ts-composerPanel,
  .ts-rightRail,
  .ts-createHubPanel,
  .ts-likesModal,
  .ts-post__menu,
  .ts-digitalLockedCard,
  .ts-media__nav,
  .ts-peopleInlineCards,
  .ts-storyBubble,
  .ts-person--bubble {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  .ts-post,
  .ts-card,
  .ts-composerPanel,
  .ts-digitalLockedCard {
    box-shadow: 0 8px 18px rgba(2, 6, 23, 0.24) !important;
  }

  .ts-post,
  .ts-card,
  .ts-digitalLockedCard {
    background-image: none !important;
  }

  .ts-rightRail,
  .ts-createHubPanel,
  .ts-likesModal {
    box-shadow: 0 10px 24px rgba(2, 6, 23, 0.28) !important;
  }

  .ts-postbtn,
  .ts-pill,
  .ts-rightRail__item {
    transition: none !important;
  }
}
/* /TM_SOCIAL_MOBILE_PERF_V1 */

/* TM_DIGITAL_PRODUCT_CARD_FALLBACK_V1 */
.ts-digitalLockedCard__fallback {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 10px;
  min-height: 220px;
  padding: 22px;
  text-align: center;
  background:
    radial-gradient(
      circle at 35% 20%,
      rgba(251, 191, 36, 0.22),
      transparent 36%
    ),
    radial-gradient(
      circle at 78% 80%,
      rgba(124, 58, 237, 0.28),
      transparent 42%
    ),
    linear-gradient(145deg, rgba(15, 23, 42, 0.98), rgba(30, 41, 59, 0.94));
}

.ts-digitalLockedCard__fallbackBadge {
  width: 58px;
  height: 58px;
  border-radius: 22px;
  display: grid;
  place-items: center;
  font-size: 28px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.28);
}

.ts-digitalLockedCard__fallbackTitle {
  font-size: 18px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.96);
}

.ts-digitalLockedCard__fallbackSub {
  font-size: 13px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.66);
}

/* TM_CANVAS_EBOOK_SOCIAL_BOOK_MOCKUP_V1 */
.ts-digitalLockedCard__fallback--ebook {
  min-height: 244px;
  padding: 18px;
  overflow: hidden;
}

.ts-ebookMockup {
  width: 100%;
  min-height: 220px;
  display: grid;
  place-items: center;
  gap: 14px;
}

.ts-ebookMockup__book {
  width: min(78%, 220px);
  min-height: 178px;
  position: relative;
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  transform: rotate(-4deg);
  filter: drop-shadow(0 24px 42px rgba(2, 6, 23, 0.52));
}

.ts-ebookMockup__spine {
  border-radius: 16px 0 0 16px;
  background:
    linear-gradient(180deg, rgba(30, 41, 59, 0.95), rgba(88, 28, 135, 0.9)),
    #111827;
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.16);
}

.ts-ebookMockup__cover {
  min-height: 178px;
  display: grid;
  align-content: space-between;
  gap: 10px;
  padding: 18px;
  border-radius: 0 22px 22px 0;
  background:
    radial-gradient(
      circle at 24% 18%,
      rgba(255, 255, 255, 0.24),
      transparent 28%
    ),
    radial-gradient(
      circle at 76% 78%,
      rgba(56, 189, 248, 0.22),
      transparent 34%
    ),
    linear-gradient(
      145deg,
      rgba(99, 102, 241, 0.94),
      rgba(124, 58, 237, 0.92) 48%,
      rgba(15, 23, 42, 0.96)
    );
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    inset -14px 0 22px rgba(15, 23, 42, 0.18);
}

.ts-ebookMockup__badge {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  font-size: 24px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.ts-ebookMockup__eyebrow {
  color: rgba(255, 255, 255, 0.72);
  font-size: 11px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}

.ts-ebookMockup__title {
  color: #ffffff;
  font-size: clamp(18px, 2.1vw, 28px);
  line-height: 1.05;
  font-weight: 950;
  letter-spacing: -0.04em;
  display: -webkit-box;
  line-clamp: 3;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ts-ebookMockup__author {
  color: rgba(255, 255, 255, 0.76);
  font-size: 12px;
  font-weight: 800;
}

.ts-digitalLockedCard__fallbackCta {
  min-height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 10px 22px rgba(2, 6, 23, 0.24);
}

/* TM_SOCIAL_MOBILE_CAPTION_CLAMP_V1
   Mobile feed: long book/product captions stay compact in the feed. */
@media (max-width: 640px) {
  .ts-post__caption {
    margin: 8px 12px 8px !important;
    padding: 9px 10px !important;
    font-size: 13px !important;
    line-height: 1.38 !important;
    display: -webkit-box !important;
    line-clamp: 4 !important;
    -webkit-line-clamp: 4 !important;
    -webkit-box-orient: vertical !important;
    overflow: hidden !important;
    white-space: normal !important;
    word-break: break-word !important;
  }
}
/* /TM_SOCIAL_MOBILE_CAPTION_CLAMP_V1 */

/* TM_SOCIAL_MOBILE_CAPTION_CLAMP_V2
   Strong mobile/tablet clamp for long book captions under digital product cards. */
@media (max-width: 820px) {
  .ts-post .ts-post__caption,
  .ts-col--center .ts-post__caption,
  .feed .ts-post__caption {
    max-height: 5.6em !important;
    margin: 8px 12px 8px !important;
    padding: 9px 10px !important;
    font-size: 13px !important;
    line-height: 1.4 !important;
    display: -webkit-box !important;
    line-clamp: 4 !important;
    -webkit-line-clamp: 4 !important;
    -webkit-box-orient: vertical !important;
    overflow: hidden !important;
    white-space: normal !important;
    word-break: break-word !important;
  }
}
/* /TM_SOCIAL_MOBILE_CAPTION_CLAMP_V2 */

/* TM_SOCIAL_AUCTION_CARD_V1 */
.ts-auctionFeed { width: 100%; cursor: pointer; }

.ts-auctionFeed__card {
  width: 100%;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 24px;
  background: radial-gradient(circle at 12% 0%, rgba(249, 115, 22, 0.18), transparent 36%), rgba(15, 23, 42, 0.78);
  box-shadow: 0 18px 44px rgba(2, 6, 23, 0.24);
}

.ts-auctionFeed__media {
  position: relative;
  min-height: clamp(210px, 30vw, 320px);
  background: rgba(2, 6, 23, 0.72);
}

.ts-auctionFeed__media img,
.ts-auctionFeed__fallback {
  width: 100%;
  height: clamp(210px, 30vw, 320px);
  display: grid;
  place-items: center;
  object-fit: cover;
  font-size: 54px;
}

.ts-auctionFeed__status {
  position: absolute;
  left: 14px;
  right: 14px;
  top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ts-auctionFeed__status span {
  border: 1px solid rgba(251, 146, 60, 0.28);
  border-radius: 999px;
  padding: 7px 11px;
  background: rgba(15, 23, 42, 0.82);
  color: #fed7aa;
  font-size: 12px;
  font-weight: 950;
  backdrop-filter: blur(12px);
}

.ts-auctionFeed__body {
  padding: 16px;
  display: grid;
  gap: 14px;
}

.ts-auctionFeed__head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: flex-start;
}

.ts-auctionFeed__kicker {
  margin: 0 0 7px;
  color: #fdba74;
  font-size: 12px;
  font-weight: 950;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.ts-auctionFeed__head h3 {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(24px, 3vw, 36px);
  line-height: 1.04;
  letter-spacing: -0.045em;
}

.ts-auctionFeed__head p {
  margin: 8px 0 0;
  color: #cbd5e1;
  line-height: 1.45;
}

.ts-auctionFeed__head > strong {
  flex: 0 0 auto;
  border-radius: 18px;
  padding: 10px 13px;
  color: #111827;
  background: linear-gradient(135deg, #f97316, #fdba74);
  font-size: clamp(18px, 2.5vw, 26px);
  font-weight: 950;
  white-space: nowrap;
}

.ts-auctionFeed__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.ts-auctionFeed__stats div {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.045);
  padding: 12px;
}

.ts-auctionFeed__stats span,
.ts-auctionFeed__actions span {
  color: #94a3b8;
  font-size: 12px;
  font-weight: 850;
}

.ts-auctionFeed__stats strong {
  display: block;
  margin-top: 5px;
  color: #f8fafc;
  font-size: 14px;
  font-weight: 950;
}

.ts-auctionFeed__actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.ts-auctionFeed__actions button {
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #f97316, #fdba74);
  color: #111827;
  padding: 11px 15px;
  font: inherit;
  font-size: 13px;
  font-weight: 950;
  cursor: pointer;
}

@media (max-width: 720px) {
  .ts-auctionFeed__head,
  .ts-auctionFeed__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .ts-auctionFeed__head > strong {
    white-space: normal;
    text-align: center;
  }

  .ts-auctionFeed__stats {
    grid-template-columns: 1fr;
  }
}
/* /TM_SOCIAL_AUCTION_CARD_V1 */

</style>

