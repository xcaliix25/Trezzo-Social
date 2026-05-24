<template>
  <div class="tm-sfc-root">
    <div class="cp">
      <!-- Background -->
      <div class="cp-bg" aria-hidden="true"></div>

      <!-- Top bar -->
      <header class="cp-top" data-tm="cp-topbar">
        <button
          class="cp-back"
          type="button"
          @click="goBack"
          title="Zpět"
          aria-label="Zpět"
        >
          ←
        </button>

        <div class="cp-top-mid">
          <div class="cp-title">
            <span class="cp-title-emoji">🧑‍🎨</span>
            <span class="cp-title-text">Creator profil</span>
          </div>
          <div class="cp-subtitle">
            <span v-if="profile?.handle">@{{ profile.handle }}</span>
            <span v-else class="muted">—</span>
          </div>
        </div>

        <div class="cp-top-actions">
          <button
            class="cp-icon"
            type="button"
            @click="copyProfileUrl"
            title="Kopírovat odkaz"
            aria-label="Kopírovat odkaz"
          >
            🔗
          </button>
          <button
            class="cp-icon"
            type="button"
            @click="refreshAll"
            title="Reload"
            aria-label="Reload"
          >
            🔄
          </button>
          <button
            v-if="!isOwner"
            class="cp-icon"
            type="button"
            @click="openProfileMenu()"
            title="Menu"
            aria-label="Menu"
          >
            ⋯
          </button>
        </div>
      </header>

      <!-- Main -->
      <main class="cp-main" data-tm="cp-main">
        <!-- Loading / error -->
        <section v-if="loading" class="card card--center" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <div class="muted">Načítám profil…</div>
        </section>

        <section v-else-if="error" class="card" role="alert">
          <div class="err-title">⚠️ Profil se nepodařilo načíst</div>
          <div class="err-msg">{{ error }}</div>
          <div class="row gap" style="flex-wrap: wrap">
            <button class="btn" type="button" @click="refreshAll">
              Zkusit znovu
            </button>
            <button class="btn btn--ghost" type="button" @click="goHome">
              Domů
            </button>
          </div>
        </section>

        <!-- Profile header -->
        <!-- TM_CP_SHELL_REBUILD_V2 -->
        <section v-else class="nsp-profile" data-tm="nsp-profile">
          <div class="nsp-cover">
            <img
              v-if="
                profile?.bannerUrl ||
                profile?.banner ||
                profile?.coverUrl ||
                profile?.cover
              "
              class="nsp-cover__img"
              :src="
                profile.bannerUrl ||
                profile.banner ||
                profile.coverUrl ||
                profile.cover
              "
              alt=""
              loading="lazy"
            />
            <div v-else class="nsp-cover__ph"></div>
            <div class="nsp-cover__shade"></div>

            <div v-if="isOwner" class="nsp-cover__actions">
              <button
                class="btn btn--ghost"
                type="button"
                @click="pickCover()"
                title="Změnit cover"
              >
                🖼️ Změnit cover
              </button>
            </div>
          </div>

          <div class="nsp-profile__inner">
            <div class="nsp-avatarWrap">
              <div class="nsp-avatar">
                <img
                  v-if="profile?.avatarUrl"
                  :src="profile.avatarUrl"
                  alt=""
                />
                <div v-else class="nsp-avatar__ph">
                  {{
                    (profile?.displayName || profile?.handle || "T")
                      .slice(0, 1)
                      .toUpperCase()
                  }}
                </div>

                <button
                  v-if="isOwner"
                  class="nsp-avatar__edit btn btn--ghost"
                  type="button"
                  @click="pickAvatar()"
                  title="Změnit profilovou fotku"
                  aria-label="Změnit profilovou fotku"
                >
                  ✏️
                </button>
              </div>
            </div>

            <div class="nsp-main">
              <div class="nsp-main__top">
                <div class="nsp-identity">
                  <div class="nsp-identity__nameRow">
                    <h1 class="nsp-identity__name">
                      {{ profile?.displayName || "—" }}
                    </h1>
                    <span v-if="profile?.verified" class="nsp-badge"
                      >✅ Ověřený</span
                    >
                    <span v-if="profile?.pro" class="nsp-badge">💎 PRO</span>
                  </div>

                  <div class="nsp-identity__meta">
                    <span class="nsp-pill">@{{ profile?.handle || "—" }}</span>
                    <span
                      v-if="
                        profile?.location || profile?.city || profile?.country
                      "
                      class="nsp-pill nsp-pill--ghost"
                    >
                      📍
                      {{ profile.location || profile.city || profile.country }}
                    </span>
                    <span
                      v-if="profile?.website"
                      class="nsp-pill nsp-pill--ghost"
                    >
                      🌐 {{ shortLink(profile.website) }}
                    </span>
                  </div>
                </div>

                <div class="nsp-actions">
                  <template v-if="isOwner">
                    <button
                      class="btn btn--primary"
                      type="button"
                      @click="openEditProfile()"
                    >
                      ⚙️ Upravit profil
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="goToStudio"
                    >
                      ✨ Studio
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="goToMyDashboard"
                    >
                      🧭 Dashboard
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="copyProfileUrl"
                    >
                      🔗 Odkaz
                    </button>
                  </template>

                  <template v-else>
                    <button
                      class="btn btn--primary"
                      type="button"
                      :disabled="messageBusy"
                      @click="openMessage()"
                    >
                      💬 Napsat
                    </button>

                    <button
                      v-if="!isAuthenticated"
                      class="btn btn--ghost"
                      type="button"
                      @click="goLoginForFriend"
                    >
                      🔐 Přihlásit se
                    </button>

                    <template v-else>
                      <button
                        v-if="friendshipState === 'friends'"
                        class="btn btn--ghost"
                        type="button"
                        disabled
                      >
                        ✅ Přátelé
                      </button>

                      <template v-else-if="friendshipState === 'incoming'">
                        <button
                          class="btn btn--primary"
                          type="button"
                          :disabled="friendBusy"
                          @click="acceptFriend"
                        >
                          ✅ Přijmout
                        </button>
                        <button
                          class="btn btn--ghost"
                          type="button"
                          :disabled="friendBusy"
                          @click="declineFriend"
                        >
                          ✖️ Odmítnout
                        </button>
                      </template>

                      <button
                        v-else-if="friendshipState === 'outgoing'"
                        class="btn btn--ghost"
                        type="button"
                        :disabled="friendBusy"
                        @click="cancelFriend"
                      >
                        ⏳ Zrušit žádost
                      </button>

                      <button
                        v-else
                        class="btn btn--primary"
                        type="button"
                        :disabled="friendBusy"
                        @click="requestFriend"
                      >
                        ➕ Přidat
                      </button>
                    </template>

                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="copyProfileUrl"
                    >
                      🔗 Odkaz
                    </button>

                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="reportProfile()"
                    >
                      🚩 Nahlásit
                    </button>
                  </template>
                </div>
              </div>

              <div class="nsp-bio" v-if="profile?.bio">{{ profile.bio }}</div>
              <div class="nsp-bio muted" v-else>Bez bio zatím.</div>

              <div
                class="nsp-links"
                v-if="Array.isArray(profile?.links) && profile.links.length"
              >
                <a
                  v-for="(l, i) in profile.links"
                  :key="String(i) + String(l)"
                  class="nsp-link"
                  :href="normalizeLink(l)"
                  target="_blank"
                  rel="noreferrer"
                  title="Otevřít odkaz"
                >
                  🌐 {{ shortLink(l) }}
                </a>
              </div>

              <div
                class="nsp-tags"
                v-if="
                  (profile?.badges || []).length || (profile?.tags || []).length
                "
              >
                <span
                  v-for="(b, i) in profile?.badges || []"
                  :key="'b-' + String(i) + String(b)"
                  class="nsp-pill nsp-pill--ghost"
                >
                  🏷️ {{ b }}
                </span>
                <span
                  v-for="(t, i) in profile?.tags || []"
                  :key="'t-' + String(i) + String(t)"
                  class="nsp-pill nsp-pill--ghost"
                >
                  ✨ {{ t }}
                </span>
              </div>

              <div
                class="nsp-stats"
                role="list"
                aria-label="Statistiky profilu"
              >
                <button
                  class="nsp-stat"
                  type="button"
                  role="listitem"
                  @click="openFollowers()"
                >
                  <span>Sledující</span>
                  <b>{{ fmt(stats?.followers) }}</b>
                </button>
                <button
                  class="nsp-stat"
                  type="button"
                  role="listitem"
                  @click="openFollowing()"
                >
                  <span>Sleduje</span>
                  <b>{{ fmt(stats?.following) }}</b>
                </button>
                <button
                  class="nsp-stat"
                  type="button"
                  role="listitem"
                  @click="setTab('posts')"
                >
                  <span>Posty</span>
                  <b>{{ fmt(stats?.posts) }}</b>
                </button>
                <button
                  class="nsp-stat"
                  type="button"
                  role="listitem"
                  @click="setTab('products')"
                >
                  <span>Produkty</span>
                  <b>{{ fmt(stats?.products) }}</b>
                </button>
                <button
                  v-if="stats?.salesTotal != null"
                  class="nsp-stat"
                  type="button"
                  role="listitem"
                  @click="openSalesInfo()"
                >
                  <span>Prodeje</span>
                  <b>{{ fmt(stats?.salesTotal) }}</b>
                </button>
              </div>

              <div v-if="ownerHint" class="nsp-ownerHint">🔒 Jsi to ty</div>
            </div>
          </div>
        </section>
        <!-- /TM_CP_SHELL_REBUILD_V2 -->

        <!-- Sticky subnav (tabs + filters) -->
        <section v-if="!loading && !error" class="tabs" data-tm="cp-tabs">
          <button
            v-for="t in tabs"
            :key="t.key"
            class="tab"
            :class="{ active: activeTab === t.key }"
            type="button"
            @click="
              t.key === 'flixy' && isOwner ? goToFlixyEditor() : setTab(t.key)
            "
          >
            <span class="tab-emoji">{{ t.emoji }}</span>
            <span class="tab-label">{{ t.label }}</span>
            <span class="tab-count" v-if="t.count != null"
              >({{ fmt(t.count) }})</span
            >
          </button>

          <div
            class="tabs-right row gap"
            style="margin-left: auto; flex-wrap: wrap"
          >
            <button
              class="btn btn--ghost"
              type="button"
              @click="openSearch()"
              title="Hledat na profilu"
            >
              🔎 Hledat
            </button>
            <button
              class="btn btn--ghost"
              type="button"
              @click="openSort()"
              title="Řazení"
            >
              ↕️ Řazení
            </button>
          </div>
        </section>

        <!-- Page grid -->
        <div v-if="!loading && !error" class="nsp-layout">
          <aside class="nsp-layout__side">
            <section class="card nsp-sideCard">
              <div class="nsp-sideCard__label">O profilu</div>

              <div class="nsp-about">
                <div class="nsp-about__row">
                  <span class="nsp-about__emoji">👤</span>
                  <div class="nsp-about__content">
                    <b>{{ profile?.displayName || "—" }}</b>
                    <span>@{{ profile?.handle || "—" }}</span>
                  </div>
                </div>

                <div
                  v-if="profile?.location || profile?.city || profile?.country"
                  class="nsp-about__row"
                >
                  <span class="nsp-about__emoji">📍</span>
                  <div class="nsp-about__content">
                    {{ profile.location || profile.city || profile.country }}
                  </div>
                </div>

                <a
                  v-if="profile?.website"
                  class="nsp-about__row nsp-about__row--link"
                  :href="normalizeLink(profile.website)"
                  target="_blank"
                  rel="noreferrer"
                  title="Otevřít web"
                >
                  <span class="nsp-about__emoji">🌐</span>
                  <div class="nsp-about__content">
                    {{ shortLink(profile.website) }}
                  </div>
                </a>
              </div>
            </section>

            <section class="card nsp-sideCard">
              <div class="nsp-sideCard__label">Navigace</div>
              <div class="nsp-nav">
                <button
                  v-for="t in tabs"
                  :key="'nsp-' + t.key"
                  class="nsp-nav__item"
                  :class="{ active: activeTab === t.key }"
                  type="button"
                  @click="
                    t.key === 'flixy' && isOwner
                      ? goToFlixyEditor()
                      : setTab(t.key)
                  "
                >
                  <span class="nsp-nav__emoji">{{ t.emoji }}</span>
                  <span class="nsp-nav__text">{{ t.label }}</span>
                </button>
              </div>
            </section>

            <section class="card cp-social-card cp-social-spotlight">
              <div class="cp-social-card__label">Spotlight</div>

              <div
                v-if="Array.isArray(pinnedItems) && pinnedItems.length"
                class="cp-social-spotlightList"
              >
                <button
                  v-for="it in pinnedItems.slice(0, 2)"
                  :key="it.id || it._id || it.key || it.title"
                  type="button"
                  class="cp-social-spotlightItem"
                  @click.prevent.stop="openPinned(it)"
                  title="Otevřít"
                >
                  <div class="cp-social-spotlightItem__top">
                    <span>{{ it.emoji || "📌" }}</span>
                    <b>{{ it.title || "Položka" }}</b>
                  </div>
                  <div class="cp-social-spotlightItem__desc">
                    {{ it.subtitle || it.description || "—" }}
                  </div>
                </button>
              </div>

              <div v-else class="cp-social-empty">
                <div class="cp-social-empty__emoji">📌</div>
                <div class="cp-social-empty__title">Zatím nic připnutého</div>
                <div class="cp-social-empty__text">
                  Tady budou vybrané věci z profilu.
                </div>
              </div>
            </section>

            <section class="card cp-social-card cp-social-gallery">
              <div class="cp-social-card__label">Galerie</div>

              <div
                v-if="galleryItems && galleryItems.length"
                class="cp-social-galleryGrid"
              >
                <button
                  v-for="it in galleryItems.slice(0, 4)"
                  :key="it.id"
                  class="cp-social-galleryTile"
                  type="button"
                  @click="openLightbox(it)"
                  title="Otevřít"
                >
                  <img :src="it.url" :alt="it.label || it.kind || ''" />
                </button>
              </div>

              <div v-else class="cp-social-empty">
                <div class="cp-social-empty__emoji">🖼️</div>
                <div class="cp-social-empty__title">Zatím žádné fotky</div>
                <div class="cp-social-empty__text">
                  Až přidáš média, objeví se tady.
                </div>
              </div>
            </section>
          </aside>

          <section class="nsp-layout__main">
            <div class="nsp-mainHead">
              <div class="nsp-mainHead__left">
                <div class="nsp-mainHead__eyebrow">Creator Space</div>
                <div class="nsp-mainHead__title">
                  {{ currentTab?.emoji }} {{ currentTab?.label }}
                </div>
                <div class="nsp-mainHead__meta" v-if="tabMeta">
                  {{ tabMeta }}
                </div>
              </div>

              <div class="nsp-mainHead__actions">
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="openSearch()"
                >
                  🔎 Hledat
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="refreshTab"
                >
                  🔄 Reload
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="openFilter()"
                >
                  🧰 Filtry
                </button>
              </div>
            </div>

            <div class="tab-head">
              <div class="tab-head-title">
                {{ currentTab?.emoji }} {{ currentTab?.label }}
              </div>
              <div class="muted" v-if="tabMeta">{{ tabMeta }}</div>

              <div
                class="tab-head-actions row gap"
                style="margin-left: auto; flex-wrap: wrap"
              >
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="refreshTab"
                >
                  🔄 Reload
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="openFilter()"
                >
                  🧰 Filtry
                </button>
              </div>
            </div>

            <!-- PRODUCTS -->
            <div v-if="activeTab === 'products'">
              <div v-if="tabLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span>
                Načítám…
              </div>

              <div v-else-if="tabError" class="muted">⚠️ {{ tabError }}</div>

              <div v-else-if="Array.isArray(products) && products.length">
                <div class="grid">
                  <article
                    v-for="p in products"
                    :key="p._id || p.id"
                    class="tile"
                    role="button"
                    tabindex="0"
                    @click.prevent.stop="openProduct(p)"
                    @keydown.enter.prevent="openProduct(p)"
                    @keydown.space.prevent="openProduct(p)"
                  >
                    <div class="tile-top">
                      <div class="tile-emoji">🧩</div>
                      <div class="tile-title">
                        {{ p.title || p.name || "Produkt" }}
                      </div>
                    </div>
                    <div class="tile-desc">
                      {{ p.description || p.summary || "—" }}
                    </div>
                    <div class="tile-foot">
                      <span class="pill">💎 {{ priceLabel(p) }}</span>
                      <span class="pill pill--ghost"
                        >👀 {{ fmt(p.views || p.viewCount || 0) }}</span
                      >
                    </div>
                  </article>
                </div>

                <div class="row gap" style="margin-top: 12px; flex-wrap: wrap">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="openAllProducts()"
                  >
                    🧩 Zobrazit vše
                  </button>
                  <button
                    v-if="isOwner"
                    class="btn btn--primary"
                    type="button"
                    @click="goToDigitalEditor()"
                  >
                    ✨ Vytvořit produkt
                  </button>
                </div>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">🧩</div>
                <div class="empty-title">Zatím žádné veřejné produkty</div>
                <div class="empty-msg">
                  Jakmile budou produkty zveřejněné, objeví se tady.
                </div>
                <button
                  v-if="isOwner"
                  class="btn btn--primary"
                  type="button"
                  @click="goToDigitalEditor"
                >
                  ✨ Vytvořit produkt
                </button>
              </div>
            </div>

            <!-- POSTS / TIMELINE -->
            <div v-else-if="activeTab === 'posts'">
              <div class="row gap" style="flex-wrap: wrap; margin-bottom: 10px">
                <button
                  class="btn btn--ghost"
                  type="button"
                  :class="{ active: postFilter === 'all' }"
                  @click="setPostFilter('all')"
                >
                  🧾 Vše
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  :class="{ active: postFilter === 'media' }"
                  @click="setPostFilter('media')"
                >
                  🖼️ Média
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  :class="{ active: postFilter === 'links' }"
                  @click="setPostFilter('links')"
                >
                  🔗 Odkazy
                </button>
              </div>

              <div v-if="tabLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span>
                Načítám…
              </div>
              <div v-else-if="tabError" class="muted">⚠️ {{ tabError }}</div>

              <div
                v-else-if="Array.isArray(filteredPosts) && filteredPosts.length"
                class="feed"
              >
                <!-- pinned post -->
                <article
                  v-if="pinnedPost"
                  class="feed-card feed-card--pinned"
                  data-tm="cp-pinned-post"
                >
                  <div
                    class="feed-head row gap"
                    style="justify-content: space-between; align-items: center"
                  >
                    <div class="row gap" style="align-items: center">
                      <span class="pill pill--ghost">📌 Připnuto</span>
                      <span class="muted">{{
                        pinnedPost.createdAt
                          ? fmtDate(pinnedPost.createdAt)
                          : ""
                      }}</span>
                    </div>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="openPostMenu(pinnedPost)"
                      title="Menu"
                    >
                      ⋯
                    </button>
                  </div>
                  <div class="feed-body">
                    <div class="feed-title">
                      <b>{{
                        pinnedPost.title || pinnedPost.caption || "Příspěvek"
                      }}</b>
                    </div>
                    <div class="feed-text">
                      {{ pinnedPost.text || pinnedPost.caption || "—" }}
                    </div>
                    <div
                      class="feed-media"
                      v-if="
                        Array.isArray(pinnedPost.media) &&
                        pinnedPost.media.length
                      "
                    >
                      <button
                        v-for="m in pinnedPost.media.slice(0, 4)"
                        :key="m.url || m.id"
                        class="media-tile"
                        type="button"
                        @click="openMedia(m)"
                        title="Otevřít"
                      >
                        <img v-if="m.type !== 'video'" :src="m.url" alt="" />
                        <div v-else class="media-video-ph">🎬</div>
                      </button>
                    </div>
                  </div>
                  <div class="feed-foot row gap" style="flex-wrap: wrap">
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="likePost(pinnedPost)"
                    >
                      ❤️ {{ fmt(pinnedPost.likes || 0) }}
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="commentPost(pinnedPost)"
                    >
                      💬 {{ fmt(pinnedPost.comments || 0) }}
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="sharePost(pinnedPost)"
                    >
                      ↗️ Sdílet
                    </button>
                  </div>
                </article>

                <!-- normal feed -->
                <article
                  v-for="p in filteredPosts"
                  :key="p._id || p.id"
                  class="feed-card"
                  data-tm="cp-post"
                >
                  <div
                    class="feed-head row gap"
                    style="justify-content: space-between; align-items: center"
                  >
                    <div class="row gap" style="align-items: center">
                      <div class="feed-ava">
                        <img
                          v-if="profile?.avatarUrl"
                          :src="profile.avatarUrl"
                          alt=""
                        />
                        <div v-else class="feed-ava__ph">
                          {{
                            (profile?.displayName || "T")
                              .slice(0, 1)
                              .toUpperCase()
                          }}
                        </div>
                      </div>
                      <div class="feed-meta">
                        <div class="feed-name">
                          <b>{{ profile?.displayName || "—" }}</b>
                          <span class="muted"
                            >@{{ profile?.handle || "—" }}</span
                          >
                        </div>
                        <div class="feed-time muted">
                          {{ p.createdAt ? fmtDate(p.createdAt) : "—" }}
                        </div>
                      </div>
                    </div>

                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="openPostMenu(p)"
                      title="Menu"
                    >
                      ⋯
                    </button>
                  </div>

                  <div class="feed-body">
                    <div class="feed-title" v-if="p.title || p.caption">
                      <b>{{ p.title || p.caption }}</b>
                    </div>
                    <div class="feed-text">
                      {{ p.text || p.caption || "—" }}
                    </div>

                    <div
                      class="feed-media"
                      v-if="Array.isArray(p.media) && p.media.length"
                    >
                      <button
                        v-for="m in p.media.slice(0, 6)"
                        :key="m.url || m.id"
                        class="media-tile"
                        type="button"
                        @click="openMedia(m)"
                        title="Otevřít"
                      >
                        <img v-if="m.type !== 'video'" :src="m.url" alt="" />
                        <div v-else class="media-video-ph">🎬</div>
                      </button>
                    </div>
                  </div>

                  <div class="feed-foot row gap" style="flex-wrap: wrap">
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="likePost(p)"
                    >
                      ❤️ {{ fmt(p.likes || 0) }}
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="commentPost(p)"
                    >
                      💬 {{ fmt(p.comments || 0) }}
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="sharePost(p)"
                    >
                      ↗️ Sdílet
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="savePost(p)"
                    >
                      🔖 Uložit
                    </button>
                  </div>
                </article>

                <div
                  class="row gap"
                  style="
                    margin-top: 14px;
                    justify-content: center;
                    flex-wrap: wrap;
                  "
                >
                  <button
                    class="btn btn--ghost"
                    type="button"
                    :disabled="postsBusy"
                    @click="loadMorePosts()"
                  >
                    ➕ Načíst další
                  </button>
                </div>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">📸</div>
                <div class="empty-title">Zatím žádné posty</div>
                <div class="empty-msg">
                  Jakmile budou posty viditelné veřejně, zobrazí se tady.
                </div>
              </div>
            </div>

            <!-- ADS -->
            <div v-else-if="activeTab === 'ads'">
              <div v-if="tabLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span>
                Načítám…
              </div>

              <div v-else-if="tabError" class="muted">⚠️ {{ tabError }}</div>

              <div v-else-if="Array.isArray(ads) && ads.length">
                <div class="grid">
                  <article
                    v-for="a in ads"
                    :key="a._id || a.id"
                    class="tile"
                    role="button"
                    tabindex="0"
                    @click.prevent.stop="openAd(a)"
                    @keydown.enter.prevent="openAd(a)"
                    @keydown.space.prevent="openAd(a)"
                  >
                    <div class="tile-top">
                      <div class="tile-emoji">📣</div>
                      <div class="tile-title">
                        {{ a.title || a.name || "Inzerát" }}
                      </div>
                    </div>
                    <div class="tile-desc">
                      {{ a.description || a.summary || "—" }}
                    </div>
                    <div class="tile-foot">
                      <span class="pill">💰 {{ priceLabel(a) }}</span>
                      <span class="pill pill--ghost"
                        >👀 {{ fmt(a.views || a.viewCount || 0) }}</span
                      >
                    </div>
                  </article>
                </div>

                <div class="row gap" style="margin-top: 12px; flex-wrap: wrap">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="openAllAds()"
                  >
                    📣 Zobrazit vše
                  </button>
                  <button
                    v-if="isOwner"
                    class="btn btn--primary"
                    type="button"
                    @click="goToNewListing()"
                  >
                    ✨ Vytvořit inzerát
                  </button>
                </div>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">📣</div>
                <div class="empty-title">Zatím žádné veřejné inzeráty</div>
                <div class="empty-msg">
                  Jakmile budou inzeráty zveřejněné, objeví se tady.
                </div>
                <button
                  v-if="isOwner"
                  class="btn btn--primary"
                  type="button"
                  @click="goToNewListing()"
                >
                  ✨ Vytvořit inzerát
                </button>
              </div>
            </div>

            <!-- CANVAS -->
            <div v-else-if="activeTab === 'canvas'">
              <div class="info">🖼️ Projekty a ukázky.</div>
              <div class="row gap" style="flex-wrap: wrap">
                <button
                  v-if="isOwner"
                  class="btn btn--primary"
                  type="button"
                  @click="goToCanvasStudio"
                >
                  ✨ Otevřít Studio
                </button>
                <button class="btn" type="button" @click="refreshTab">
                  🔄 Reload
                </button>
              </div>

              <div
                v-if="Array.isArray(canvasItems) && canvasItems.length"
                class="grid"
                style="margin-top: 12px"
              >
                <article
                  v-for="c in canvasItems"
                  :key="c.id || c._id"
                  class="tile"
                  role="button"
                  tabindex="0"
                  @click.prevent.stop="openCanvas(c)"
                >
                  <div class="tile-top">
                    <div class="tile-emoji">🖼️</div>
                    <div class="tile-title">
                      {{ c.title || c.name || "Canvas" }}
                    </div>
                  </div>
                  <div class="tile-desc">
                    {{ c.summary || c.description || "—" }}
                  </div>
                  <div class="tile-foot">
                    <span class="pill pill--ghost"
                      >👀 {{ fmt(c.views || 0) }}</span
                    >
                    <span class="pill pill--ghost" v-if="c.updatedAt"
                      >🕒 {{ fmtDate(c.updatedAt) }}</span
                    >
                  </div>
                </article>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">🖼️</div>
                <div class="empty-title">Zatím žádné ukázky</div>
                <div class="empty-msg">
                  Až budou veřejné ukázky, zobrazí se tady.
                </div>
              </div>
            </div>

            <!-- FLIXY -->
            <div v-else-if="activeTab === 'flixy'">
              <div v-if="tabLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span>
                Načítám…
              </div>
              <div v-else-if="tabError" class="muted">⚠️ {{ tabError }}</div>

              <div
                v-else-if="Array.isArray(flixy) && flixy.length"
                class="grid"
              >
                <article
                  v-for="f in flixy"
                  :key="f._id || f.id"
                  class="tile"
                  role="button"
                  tabindex="0"
                  @click.prevent.stop="openFlixy(f)"
                  @keydown.enter.prevent="openFlixy(f)"
                  @keydown.space.prevent="openFlixy(f)"
                >
                  <div class="tile-top">
                    <div class="tile-emoji">🎬</div>
                    <div class="tile-title">{{ f.title || "Flixy" }}</div>
                  </div>
                  <div class="tile-desc">
                    {{ f.caption || f.description || "—" }}
                  </div>
                  <div class="tile-foot">
                    <span class="pill pill--ghost"
                      >👀 {{ fmt(f.views || 0) }}</span
                    >
                    <span class="pill pill--ghost"
                      >❤️ {{ fmt(f.likes || 0) }}</span
                    >
                  </div>
                </article>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">🎬</div>
                <div class="empty-title">Zatím žádné Flixy</div>
                <div class="empty-msg">
                  Jakmile budou videa viditelná veřejně, zobrazí se tady.
                </div>
              </div>
            </div>

            <!-- FUNNELS -->
            <div v-else-if="activeTab === 'funnels'">
              <div class="info">🧠 Veřejné prezentace a ukázky.</div>
              <div class="row gap" style="flex-wrap: wrap">
                <button
                  v-if="isOwner"
                  class="btn btn--primary"
                  type="button"
                  @click="goToFunnelBuilder"
                >
                  ✨ Otevřít Studio
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="refreshTab"
                >
                  🔄 Reload
                </button>
              </div>

              <div
                v-if="Array.isArray(funnels) && funnels.length"
                class="grid"
                style="margin-top: 12px"
              >
                <article
                  v-for="fn in funnels"
                  :key="fn.id || fn._id"
                  class="tile"
                  role="button"
                  tabindex="0"
                  @click.prevent.stop="openFunnel(fn)"
                >
                  <div class="tile-top">
                    <div class="tile-emoji">🧠</div>
                    <div class="tile-title">
                      {{ fn.title || fn.name || "Funnel" }}
                    </div>
                  </div>
                  <div class="tile-desc">
                    {{ fn.summary || fn.description || "—" }}
                  </div>
                  <div class="tile-foot">
                    <span class="pill pill--ghost"
                      >👀 {{ fmt(fn.views || 0) }}</span
                    >
                    <span class="pill pill--ghost" v-if="fn.slug"
                      >🔗 {{ fn.slug }}</span
                    >
                  </div>
                </article>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">🧠</div>
                <div class="empty-title">Zatím žádné ukázky</div>
                <div class="empty-msg">
                  Až budou veřejné ukázky, zobrazí se tady.
                </div>
              </div>
            </div>

            <!-- AFFILIATE -->
            <div v-else-if="activeTab === 'affiliate'">
              <div class="info">🤝 Odkazy a promo.</div>
              <div class="row gap" style="flex-wrap: wrap">
                <button
                  v-if="isOwner"
                  class="btn btn--primary"
                  type="button"
                  @click="goToAffiliateCenter"
                >
                  ✨ Otevřít Studio
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="refreshTab"
                >
                  🔄 Reload
                </button>
              </div>

              <div
                v-if="Array.isArray(affiliateItems) && affiliateItems.length"
                class="grid"
                style="margin-top: 12px"
              >
                <article
                  v-for="a in affiliateItems"
                  :key="a.id || a._id"
                  class="tile"
                  role="button"
                  tabindex="0"
                  @click.prevent.stop="openAffiliate(a)"
                >
                  <div class="tile-top">
                    <div class="tile-emoji">🤝</div>
                    <div class="tile-title">
                      {{ a.title || a.name || "Promo" }}
                    </div>
                  </div>
                  <div class="tile-desc">
                    {{ a.summary || a.description || "—" }}
                  </div>
                  <div class="tile-foot">
                    <span class="pill pill--ghost" v-if="a.code"
                      >🏷️ {{ a.code }}</span
                    >
                    <span class="pill pill--ghost" v-if="a.url"
                      >🔗 {{ shortLink(a.url) }}</span
                    >
                  </div>
                </article>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">🤝</div>
                <div class="empty-title">Zatím nic veřejného</div>
                <div class="empty-msg">
                  Až budou veřejné promo položky, zobrazí se tady.
                </div>
              </div>
            </div>

            <!-- FALLBACK -->
            <div v-else class="empty">
              <div class="empty-emoji">🧑‍🎨</div>
              <div class="empty-title">Sekce není dostupná</div>
              <div class="empty-msg">
                Zkus přepnout záložku nebo obnovit profil.
              </div>
              <button class="btn" type="button" @click="refreshAll">
                🔄 Aktualizovat
              </button>
            </div>
          </section>
        </div>

        <!-- Lightbox -->
        <div
          v-if="lightbox"
          class="lb-backdrop"
          @click.self="closeLightbox()"
          data-tm="cp-lightbox"
        >
          <div class="lb" role="dialog" aria-modal="true">
            <div class="lb-head">
              <div class="lb-title">
                🖼️
                {{
                  lightbox && (lightbox.label || lightbox.kind)
                    ? lightbox.label || lightbox.kind
                    : "Foto"
                }}
              </div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeLightbox()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>
            <div class="lb-body">
              <img
                :src="lightbox.url"
                :alt="lightbox && lightbox.label ? lightbox.label : ''"
              />
              <div
                class="lb-meta row gap"
                style="
                  margin-top: 10px;
                  flex-wrap: wrap;
                  justify-content: space-between;
                "
              >
                <div class="muted">
                  <span v-if="lightbox.kind">🏷️ {{ lightbox.kind }}</span>
                  <span v-if="lightbox.createdAt">
                    · 🕒 {{ fmtDate(lightbox.createdAt) }}</span
                  >
                </div>
                <div class="row gap" style="flex-wrap: wrap">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="downloadMedia(lightbox)"
                  >
                    ⬇️ Stáhnout
                  </button>
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="shareMedia(lightbox)"
                  >
                    ↗️ Sdílet
                  </button>
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="openMediaMenu(lightbox)"
                  >
                    ⋯
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Crop modal -->
        <div
          v-if="cropOpen"
          class="crop-backdrop"
          @click.self="closeCrop()"
          data-tm="cp-crop"
        >
          <div class="crop" role="dialog" aria-modal="true">
            <div class="crop-head">
              <div class="crop-title">
                Ořez fotky
                <span class="muted"
                  >({{ cropKind === "cover" ? "úvodní" : "profilová" }})</span
                >
              </div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeCrop()"
                aria-label="Zavřít"
              >
                X
              </button>
            </div>

            <div class="crop-body">
              <div
                class="crop-stage"
                :class="cropKind === 'cover' ? 'is-cover' : 'is-avatar'"
              >
                <img
                  v-if="cropSrc"
                  :src="cropSrc"
                  alt=""
                  class="crop-img"
                  :style="{ transform: 'scale(' + cropZoom + ')' }"
                />
                <div v-else class="crop-ph">Vyber fotku…</div>
                <div class="crop-frame"></div>
              </div>

              <div class="crop-controls">
                <div
                  class="row gap"
                  style="align-items: center; justify-content: space-between"
                >
                  <div class="muted">Zoom</div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.01"
                    v-model.number="cropZoom"
                    style="width: min(420px, 72vw)"
                  />
                  <div class="muted" style="min-width: 56px; text-align: right">
                    {{ Number(cropZoom || 1).toFixed(2) }}x
                  </div>
                </div>

                <div
                  class="row gap"
                  style="justify-content: flex-end; flex-wrap: wrap"
                >
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="closeCrop()"
                  >
                    Zrušit
                  </button>
                  <button
                    class="btn btn--primary"
                    type="button"
                    :disabled="!cropSrc"
                    @click="applyCrop()"
                  >
                    Uložit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Edit modal -->
        <div
          v-if="editOpen"
          class="modal-backdrop"
          @click.self="closeEditProfile()"
          data-tm="cp-edit-modal"
        >
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">⚙️ Upravit profil</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeEditProfile()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <div class="form-row">
                <div class="form-k">Profilová fotka</div>
                <div class="form-v">
                  <div class="preview-row">
                    <img
                      v-if="avatarPreview"
                      :src="avatarPreview"
                      class="preview-img preview-img--avatar"
                      alt=""
                    />
                    <div v-else class="preview-ph">—</div>
                    <div class="row gap" style="flex-wrap: wrap">
                      <button
                        class="btn btn--primary"
                        type="button"
                        @click="pickAvatar()"
                      >
                        Vybrat
                      </button>
                      <button
                        class="btn btn--ghost"
                        type="button"
                        @click="clearAvatar()"
                        :disabled="!avatarPreview"
                      >
                        Smazat
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Úvodní fotka</div>
                <div class="form-v">
                  <div class="preview-row">
                    <img
                      v-if="coverPreview"
                      :src="coverPreview"
                      class="preview-img"
                      alt=""
                    />
                    <div v-else class="preview-ph">—</div>
                    <div class="row gap" style="flex-wrap: wrap">
                      <button
                        class="btn btn--primary"
                        type="button"
                        @click="pickCover()"
                      >
                        Vybrat
                      </button>
                      <button
                        class="btn btn--ghost"
                        type="button"
                        @click="clearCover()"
                        :disabled="!coverPreview"
                      >
                        Smazat
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Bio</div>
                <div class="form-v">
                  <textarea
                    v-model="bioDraft"
                    class="input"
                    rows="3"
                    placeholder="Napiš krátké bio…"
                  ></textarea>
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Odkazy</div>
                <div class="form-v">
                  <input
                    v-model="linksDraft"
                    class="input"
                    type="text"
                    placeholder="https://… , https://… (odděl čárkou)"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Kategorie</div>
                <div class="form-v">
                  <input
                    v-model="categoriesDraft"
                    class="input"
                    type="text"
                    placeholder="např. Video, Design, Marketplace… (odděl čárkou)"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Veřejný kontakt</div>
                <div class="form-v">
                  <input
                    v-model="emailPublicDraft"
                    class="input"
                    type="email"
                    placeholder="email (volitelně)"
                  />
                  <div style="height: 8px"></div>
                  <input
                    v-model="phonePublicDraft"
                    class="input"
                    type="text"
                    placeholder="telefon (volitelně)"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-k">Lokalita</div>
                <div class="form-v">
                  <input
                    v-model="locationDraft"
                    class="input"
                    type="text"
                    placeholder="město / kraj / země"
                  />
                </div>
              </div>
            </div>

            <div class="modal-foot">
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeEditProfile()"
              >
                Zrušit
              </button>
              <button
                class="btn btn--primary"
                type="button"
                @click="saveEditProfile()"
              >
                Uložit
              </button>
            </div>
          </div>
        </div>
        <!-- TM_CP_GLOBAL_FILE_INPUTS_V1 -->
        <input
          ref="fileAvatar"
          class="sr-only"
          type="file"
          accept="image/*"
          @change="onPickAvatar"
        />
        <input
          ref="fileCover"
          class="sr-only"
          type="file"
          accept="image/*"
          @change="onPickCover"
        />
        <input
          ref="fileGallery"
          class="sr-only"
          type="file"
          accept="image/*,video/*"
          multiple
          @change="onPickGallery"
        />
        <!-- TM_CP_GLOBAL_FILE_INPUTS_V1 END -->

        <!-- Profile menu (3-dots) -->
        <div
          v-if="profileMenuOpen"
          class="modal-backdrop"
          @click.self="closeProfileMenu()"
          data-tm="cp-profile-menu"
        >
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">⋯ Menu profilu</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeProfileMenu()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <div class="stack" style="gap: 10px">
                <button class="btn" type="button" @click="copyProfileUrl">
                  🔗 Kopírovat odkaz
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="openShare()"
                >
                  ↗️ Sdílet
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="muteProfile()"
                >
                  🔇 Ztlumit
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="blockProfile()"
                >
                  ⛔ Zablokovat
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="reportProfile()"
                >
                  🚩 Nahlásit
                </button>
              </div>
            </div>

            <div class="modal-foot">
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeProfileMenu()"
              >
                Zavřít
              </button>
            </div>
          </div>
        </div>

        <!-- Add gallery link modal -->
        <div
          v-if="galleryAddOpen"
          class="modal-backdrop"
          @click.self="closeGalleryAdd()"
          data-tm="TM_CP_GALLERY_ADD_LINK_MODAL_V1"
        >
          <!-- TM_CP_GALLERY_ADDLINK_MODAL_FIX_V2 -->
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">➕ Přidat odkaz</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeGalleryAdd()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <div class="form-row">
                <div class="form-k">Odkaz</div>
                <div class="form-v">
                  <input
                    v-model="galleryUrlDraft"
                    class="input"
                    type="text"
                    placeholder="https://…"
                    @keydown.enter.prevent="submitGalleryUrl()"
                  />
                  <div class="muted" style="margin-top: 6px; font-size: 12px">
                    Vlož přímý odkaz na fotku (veřejně dostupný).
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-foot">
              <div
                class="row gap"
                style="justify-content: flex-end; flex-wrap: wrap"
              >
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="closeGalleryAdd()"
                >
                  Zrušit
                </button>
                <button
                  class="btn btn--primary"
                  type="button"
                  :disabled="
                    galleryAddBusy || !String(galleryUrlDraft || '').trim()
                  "
                  @click="submitGalleryUrl()"
                >
                  Přidat
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Followers modal -->
        <div
          v-if="followersOpen"
          class="modal-backdrop"
          @click.self="closeFollowers()"
          data-tm="cp-followers"
        >
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">👥 Sledující</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeFollowers()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <div v-if="followersLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span> Načítám…
              </div>

              <div
                v-else-if="Array.isArray(followers) && followers.length"
                class="stack"
                style="gap: 10px"
              >
                <button
                  v-for="u in followers"
                  :key="u.id || u._id || u.handle"
                  type="button"
                  class="mini-person"
                  @click="openPerson(u)"
                  title="Otevřít"
                >
                  <div class="mini-person__ava">
                    <img v-if="u.avatarUrl" :src="u.avatarUrl" alt="" />
                    <div v-else class="mini-person__ava-ph">
                      {{
                        (u.name || u.handle || "U").slice(0, 1).toUpperCase()
                      }}
                    </div>
                  </div>
                  <div class="mini-person__meta">
                    <div class="mini-person__name">
                      <b>{{ u.name || "—" }}</b>
                    </div>
                    <div class="mini-person__handle muted">
                      @{{ u.handle || "—" }}
                    </div>
                  </div>
                  <div class="mini-person__cta">
                    <span class="pill pill--ghost" v-if="u.mutualCount != null"
                      >🤝 {{ fmt(u.mutualCount) }}</span
                    >
                  </div>
                </button>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">👥</div>
                <div class="empty-title">Zatím nic</div>
                <div class="empty-msg">
                  Jakmile budou data, zobrazí se tady.
                </div>
              </div>
            </div>

            <div class="modal-foot">
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeFollowers()"
              >
                Zavřít
              </button>
            </div>
          </div>
        </div>

        <!-- Following modal -->
        <div
          v-if="followingOpen"
          class="modal-backdrop"
          @click.self="closeFollowing()"
          data-tm="cp-following"
        >
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">➡️ Sleduje</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeFollowing()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <div v-if="followingLoading" class="mini-loading">
                <span class="spinner small" aria-hidden="true"></span> Načítám…
              </div>

              <div
                v-else-if="Array.isArray(following) && following.length"
                class="stack"
                style="gap: 10px"
              >
                <button
                  v-for="u in following"
                  :key="u.id || u._id || u.handle"
                  type="button"
                  class="mini-person"
                  @click="openPerson(u)"
                  title="Otevřít"
                >
                  <div class="mini-person__ava">
                    <img v-if="u.avatarUrl" :src="u.avatarUrl" alt="" />
                    <div v-else class="mini-person__ava-ph">
                      {{
                        (u.name || u.handle || "U").slice(0, 1).toUpperCase()
                      }}
                    </div>
                  </div>
                  <div class="mini-person__meta">
                    <div class="mini-person__name">
                      <b>{{ u.name || "—" }}</b>
                    </div>
                    <div class="mini-person__handle muted">
                      @{{ u.handle || "—" }}
                    </div>
                  </div>
                </button>
              </div>

              <div v-else class="empty">
                <div class="empty-emoji">➡️</div>
                <div class="empty-title">Zatím nic</div>
                <div class="empty-msg">
                  Jakmile budou data, zobrazí se tady.
                </div>
              </div>
            </div>

            <div class="modal-foot">
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeFollowing()"
              >
                Zavřít
              </button>
            </div>
          </div>
        </div>

        <!-- Search modal -->
        <div
          v-if="searchOpen"
          class="modal-backdrop"
          @click.self="closeSearch()"
          data-tm="cp-search"
        >
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div class="modal-title">🔎 Hledat na profilu</div>
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeSearch()"
                aria-label="Zavřít"
              >
                ✖️
              </button>
            </div>

            <div class="modal-body">
              <input
                v-model="searchQuery"
                class="input"
                type="text"
                placeholder="Hledej v příspěvcích / produktech / inzerátech…"
              />
              <div style="height: 10px"></div>
              <div class="row gap" style="flex-wrap: wrap">
                <button
                  class="btn btn--primary"
                  type="button"
                  @click="applySearch()"
                >
                  Hledat
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  @click="clearSearch()"
                >
                  Vymazat
                </button>
              </div>

              <div v-if="searchHint" class="muted" style="margin-top: 10px">
                {{ searchHint }}
              </div>
            </div>

            <div class="modal-foot">
              <button
                class="btn btn--ghost"
                type="button"
                @click="closeSearch()"
              >
                Zavřít
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
const router = useRouter();

// TM_CP_ROUTE_INIT_GUARD_V1
const route = useRoute();
const __cpInitReady = ref(false);
onMounted(() => {
  __cpInitReady.value = true;
  try {
    // TM_CP_SETTAB_REFRESH_GUARD_V1
    if (
      typeof __cpInitReady !== "undefined" &&
      __cpInitReady &&
      __cpInitReady.value !== true
    ) {
      // before mount: skip
    } else {
    }
    // TM_CP_SETTAB_REFRESH_GUARD_V1 END
  } catch (_e) {}
});
// TM_CP_ROUTE_INIT_GUARD_V1 END

// TM_CP_TABS_URLSYNC_V4
function __cpNormalizeTab(k, tabsArr) {
  const kk = String(k || "");
  const keys = Array.isArray(tabsArr)
    ? tabsArr.map((t) => String((t && t.key) || ""))
    : [];
  if (keys.includes(kk)) return kk;
  return keys.includes("posts")
    ? "posts"
    : keys.includes("products")
      ? "products"
      : keys[0] || "posts";
}

function __cpSetUrlTab(k) {
  // Avoid router navigation for tab query sync (prevents scroll-to-top/jump).
  try {
    const url = new URL(window.location.href);
    if (k) url.searchParams.set("tab", String(k));
    else url.searchParams.delete("tab");
    window.history.replaceState(window.history.state || {}, "", url.toString());
  } catch (_e) {}
}

const props = defineProps({ handle: { type: String, default: "" } });

/* TM_CREATORPROFILE_HANDLEPARAM_V1
   Unified handle source for /u/:handle and /u/__me routes.
   Prefer props.handle (route props), fallback to route.params.handle.
*/
const handleParam = computed(() => {
  try {
    const fromProps = props && props.handle ? String(props.handle) : "";
    const fromParams =
      route && route.params && route.params.handle
        ? String(route.params.handle)
        : "";
    const q = route && route.query ? route.query : {};
    const fromQuery =
      q && (q.handle || q.h || q.u || q.user)
        ? String(q.handle || q.h || q.u || q.user)
        : "";

    // last resort: parse from current URL path (handles legacy navigation bugs)
    let fromPath = "";
    try {
      const p = String(
        (route && route.path) ||
          (window && window.location && window.location.pathname) ||
          "",
      );
      const m = p.match(/\/u\/([^\/?#]+)/);
      if (m && m[1]) fromPath = String(decodeURIComponent(m[1]));
    } catch (_e) {}

    const h = fromProps || fromParams || fromQuery || fromPath || "";
    return String(h || "")
      .replace(/^@/, "")
      .trim();
  } catch (_e) {
    return "";
  }
});
/* TM_CREATORPROFILE_HANDLEPARAM_V1 END */

/* TM_CREATORPROFILE_ME_ALIAS_REDIRECT_V1
   If route/prop handle is "__me", redirect to real handle after /api/auth/me.
*/
const meHandle = computed(() => {
  const c = me.value?.creator || null;
  const u = me.value?.user || null;
  // REAL: creator.slug is the canonical public handle
  const h =
    c?.slug ||
    c?.handle ||
    u?.handle ||
    u?.username ||
    u?.slug ||
    u?.publicHandle ||
    "";
  return String(h || "")
    .replace(/^@/, "")
    .trim();
});

async function ensureMeAliasRedirect() {
  const raw = String(handleParam.value || "").trim();
  if (raw !== "__me") return;
  // TM_CP_ME_ALIAS_HARD_RESET_V1
  // HARD RESET: prevent stale profile/me state leaking into __me flow
  try {
    loading.value = true;
  } catch (_e) {}
  try {
    error.value = "";
  } catch (_e) {}
  try {
    profile.value = {};
  } catch (_e) {}
  try {
    stats.value = null;
  } catch (_e) {}
  try {
    me.value = { user: null, creator: null, _raw: null };
  } catch (_e) {}
  // TM_CP_ME_ALIAS_HARD_RESET_V1 END
  // loadMe() should exist in this file; if not, we just stop here.
  try {
    if (typeof loadMe === "function") await loadMe();
  } catch (_) {}
  const h = meHandle.value;
  if (!h) return;
  // keep query (?from=...) so you don't lose context
  router
    .replace({ path: `/u/${encodeURIComponent(h)}`, query: route.query })
    .catch(() => {});
}
/* TM_CREATORPROFILE_ME_ALIAS_REDIRECT_V1 END */

const loading = ref(true);

const error = ref("");

// TM_CP_POSTFILTER_REF_V1
const postFilter = ref("all");
// TM_CP_POSTFILTER_REF_V1 END
// TM_CP_MISSING_REFS_V1
const profileMenuOpen = ref(false);
const followersOpen = ref(false);
const followingOpen = ref(false);
const searchOpen = ref(false);

const pinnedItems = ref([]);
const peoplePreview = ref([]);

// TM_CP_MISSING_REFS_V1_EXTRA
// lists used by tabs (template expects these to exist)
const canvasItems = ref([]);
const funnels = ref([]);
const affiliateItems = ref([]);

// drafts used by edit modal (template v-model expects these to exist)
const categoriesDraft = ref("");
const emailPublicDraft = ref("");
const phonePublicDraft = ref("");
const locationDraft = ref("");
// TM_CP_MISSING_REFS_V1_EXTRA END

// TM_CP_MISSING_REFS_V1 END

const profile = ref({});
const messageBusy = ref(false); // TM_CP_MESSAGEBUSY_V1
const stats = ref(null);

// Owner detection (reálně přes /api/auth/me + porovnání id)
const me = ref(null);

// TM_CP_WATCH_HANDLEPARAM_LOADPROFILE_V1
// Keep profile in sync with route handle (also ensures __me redirect triggers reliably).
watch(
  () => String(handleParam.value || "").trim(),
  async () => {
    try {
      if (typeof loadProfile === "function") await loadProfile();
    } catch (_e) {}
  },
  { immediate: true },
);
// TM_CP_WATCH_HANDLEPARAM_LOADPROFILE_V1 END

const isOwner = computed(() => {
  const u = me.value?.user || null;
  const myUserId = u?.id || u?._id || me.value?.userId || null;

  const p = profile.value || null;
  const target =
    p?.userId ||
    p?.ownerUserId ||
    p?.ownerId ||
    p?.creatorUserId ||
    p?._id ||
    p?.id ||
    null;

  return !!myUserId && !!target && String(myUserId) === String(target);
});

const ownerHint = computed(() => isOwner.value);

// ---------------------------------------------------------------------------
// TM_CP_FRIENDSHIP_CTA_V1 (SSoT: /api/* social endpoints)
// ---------------------------------------------------------------------------
const isAuthenticated = computed(() => {
  const u = me.value?.user || null;
  return !!(u && (u.id || u._id || me.value?.userId));
});

const friendBusy = ref(false);
const friendshipState = ref("none"); // none | outgoing | incoming | friends | anon
const _friendsSet = ref(new Set());
const _incomingSet = ref(new Set()); // fromUserId
const _outgoingSet = ref(new Set()); // toUserId

function _setFromListToSet(arr, key) {
  try {
    const s = new Set();
    for (const x of arr || []) s.add(String(key ? x?.[key] : x));
    return s;
  } catch {
    return new Set();
  }
}

function targetUserId() {
  const p = profile.value || null;
  return String(
    p?.userId ||
      p?.ownerUserId ||
      p?.ownerId ||
      p?.creatorUserId ||
      p?._id ||
      p?.id ||
      "",
  );
}

async function _apiJsonSoft(path, opts = {}) {
  const res = await fetch(path, {
    method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "include",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) return { __unauth: true, status: 401, data };
    throw new Error(
      (data && (data.message || data.error)) || `HTTP ${res.status}`,
    );
  }
  return data;
}

async function refreshFriendship() {
  if (isOwner.value) return;
  const uid = targetUserId();
  if (!uid) return;

  if (!isAuthenticated.value) {
    friendshipState.value = "anon";
    return;
  }

  friendBusy.value = true;
  try {
    const [friends, inc, out] = await Promise.all([
      _apiJsonSoft("/api/me/friends"),
      _apiJsonSoft("/api/me/friends/requests/incoming?limit=200"),
      _apiJsonSoft("/api/me/friends/requests/outgoing?limit=200"),
    ]);

    _friendsSet.value = _setFromListToSet(friends?.items, null);
    _incomingSet.value = _setFromListToSet(inc?.items, "fromUserId");
    _outgoingSet.value = _setFromListToSet(out?.items, "toUserId");

    if (_friendsSet.value.has(uid)) friendshipState.value = "friends";
    else if (_incomingSet.value.has(uid)) friendshipState.value = "incoming";
    else if (_outgoingSet.value.has(uid)) friendshipState.value = "outgoing";
    else friendshipState.value = "none";
  } catch (e) {
    console.error("[CreatorProfile] refreshFriendship error", e);
    friendshipState.value = "anon";
  } finally {
    friendBusy.value = false;
  }
}

async function requestFriend() {
  const uid = targetUserId();
  if (!uid || friendBusy.value) return;
  friendBusy.value = true;
  try {
    await _apiJsonSoft(
      "/api/users/" + encodeURIComponent(uid) + "/friends/request",
      {
        method: "POST",
        body: {},
      },
    );
  } catch (e) {
    console.error(e);
  } finally {
    friendBusy.value = false;
    await refreshFriendship();
  }
}

async function cancelFriend() {
  const uid = targetUserId();
  if (!uid || friendBusy.value) return;
  friendBusy.value = true;
  try {
    await _apiJsonSoft(
      "/api/users/" + encodeURIComponent(uid) + "/friends/cancel",
      {
        method: "POST",
        body: {},
      },
    );
  } catch (e) {
    console.error(e);
  } finally {
    friendBusy.value = false;
    await refreshFriendship();
  }
}

async function acceptFriend() {
  const uid = targetUserId();
  if (!uid || friendBusy.value) return;
  friendBusy.value = true;
  try {
    await _apiJsonSoft(
      "/api/users/" + encodeURIComponent(uid) + "/friends/accept",
      {
        method: "POST",
        body: {},
      },
    );
  } catch (e) {
    console.error(e);
  } finally {
    friendBusy.value = false;
    await refreshFriendship();
  }
}

async function declineFriend() {
  const uid = targetUserId();
  if (!uid || friendBusy.value) return;
  friendBusy.value = true;
  try {
    await _apiJsonSoft(
      "/api/users/" + encodeURIComponent(uid) + "/friends/decline",
      {
        method: "POST",
        body: {},
      },
    );
  } catch (e) {
    console.error(e);
  } finally {
    friendBusy.value = false;
    await refreshFriendship();
  }
}

function goLoginForFriend() {
  router
    .push({
      name: "login",
      query: { redirect: router.currentRoute.value.fullPath },
    })
    .catch(() => {});
}
// TM_CP_FRIENDSHIP_CTA_V1 END

// Tabs
// TM_CP_PUBLIC_PROFILE_COMPLETE_V3

// TM_CP_PUBLIC_GALLERY_STATE_V1 (FE-only: avatar/cover/gallery + edit modal)
import { ref as _ref } from "vue";

const editOpen = _ref(false);
const galleryAddOpen = _ref(false);
const galleryUrlDraft = _ref("");
const galleryAddBusy = _ref(false);
// TM_CP_GALLERY_ADD_LINK_STATE_V1
const bioDraft = _ref("");
const linksDraft = _ref("");

const avatarPreview = _ref("");
const coverPreview = _ref("");

const galleryItems = _ref([]);
const galleryTab = _ref("public");

const avatarGalleryItems = _ref([]);
const coverGalleryItems = _ref([]);

// TM_CP_PUBLIC_GALLERY_MANAGE_V1 (FE-only: delete/reorder + persist to draft)
function _galleryIndexById(id) {
  try {
    const arr = Array.isArray(galleryItems.value) ? galleryItems.value : [];
    return arr.findIndex((x) => String(x && x.id) === String(id));
  } catch (_) {}
  return -1;
}

function galleryRemove(it) {
  try {
    const id = it && it.id ? it.id : null;
    if (!id) return;
    const idx = _galleryIndexById(id);
    if (idx < 0) return;
    galleryItems.value.splice(idx, 1);
    try {
      _saveDraft({ galleryItems: galleryItems.value });
    } catch (_) {}
    try {
      if (
        lightbox &&
        lightbox.value &&
        String(lightbox.value.id) === String(id)
      )
        closeLightbox();
    } catch (_) {}
  } catch (_) {}
}

function galleryMove(it, dir) {
  try {
    const id = it && it.id ? it.id : null;
    if (!id) return;
    const idx = _galleryIndexById(id);
    if (idx < 0) return;
    const a = Array.isArray(galleryItems.value) ? galleryItems.value : [];
    const next = idx + (Number(dir) < 0 ? -1 : 1);
    if (next < 0 || next >= a.length) return;
    const tmp = a[idx];
    a[idx] = a[next];
    a[next] = tmp;
    galleryItems.value = a;
    try {
      _saveDraft({ galleryItems: galleryItems.value });
    } catch (_) {}
  } catch (_) {}
}
// TM_CP_PUBLIC_GALLERY_MANAGE_V1 END

const lightbox = _ref(null);

const fileAvatar = _ref(null);
const fileCover = _ref(null);
const fileGallery = _ref(null);

function openEditProfile() {
  // TM_CP_OPEN_EDITPROFILE_TO_SETTINGS_V1
  try {
    if (typeof goToCreatorSettings === "function") return goToCreatorSettings();
  } catch (_) {}
}

function closeEditProfile() {
  editOpen.value = false;
}

// TM_CP_PROFILE_SAVE_TO_BACKEND_V4
async function saveEditProfile() {
  try {
    const links = String(linksDraft.value || "")
      .split(",")
      .map((s) => String(s || "").trim())
      .filter(Boolean)
      .slice(0, 12);

    const splitList = (s, lim) => {
      const raw = String(s || "").split(",");
      const out = [];
      const seen = new Set();
      for (let i = 0; i < raw.length; i++) {
        const v = String(raw[i] || "").trim();
        if (!v) continue;
        if (seen.has(v)) continue;
        seen.add(v);
        out.push(v);
        if (typeof lim === "number" && out.length >= lim) break;
      }
      return out;
    };

    const categories = splitList(
      categoriesDraft && categoriesDraft.value ? categoriesDraft.value : "",
      16,
    )
      .map((x) =>
        String(x || "")
          .trim()
          .slice(0, 40),
      )
      .filter(Boolean);

    const p = profile && profile.value ? profile.value : null;

    const payload = {
      bio: String(bioDraft.value || "").slice(0, 800),
      website: String((p && typeof p === "object" ? p.website || "" : "") || "")
        .trim()
        .slice(0, 240),
      avatarUrl: String(
        (p && typeof p === "object" ? p.avatarUrl || "" : "") || "",
      )
        .trim()
        .slice(0, 500),
      coverUrl: String(
        (p && typeof p === "object" ? p.coverUrl || p.bannerUrl || "" : "") ||
          "",
      )
        .trim()
        .slice(0, 500),
      links,
      categories,
      emailPublic: String(
        emailPublicDraft && emailPublicDraft.value
          ? emailPublicDraft.value
          : "",
      )
        .trim()
        .slice(0, 120),
      phonePublic: String(
        phonePublicDraft && phonePublicDraft.value
          ? phonePublicDraft.value
          : "",
      )
        .trim()
        .slice(0, 60),
      location: String(
        locationDraft && locationDraft.value ? locationDraft.value : "",
      )
        .trim()
        .slice(0, 120),
    };

    const out = await apiJson("/api/v1/creators/me/settings", {
      method: "PATCH",
      body: { profile: payload },
    });

    // TM_CP_SAVE_REFRESH_SAFE_V3_2
    if (out && out.ok === false) {
      throw new Error(out?.error?.message || "SAVE_PROFILE_FAILED");
    }
    // TM_CP_SAVE_REFRESH_SAFE_V3_2 END

    const fresh = out?.data?.settings?.profile || payload;

    if (p && typeof p === "object") {
      p.bio = String(fresh.bio || "");
      p.links = Array.isArray(fresh.links) ? fresh.links : [];
      p.categories = Array.isArray(fresh.categories) ? fresh.categories : [];
      p.emailPublic = String(fresh.emailPublic || "");
      p.phonePublic = String(fresh.phonePublic || "");
      p.location = String(fresh.location || "");

      // TM_CP_SAVE_REFRESH_SAFE_V3_2_PROFILEFIELDS
      p.website = String(fresh.website || "");
      if (typeof fresh.avatarUrl === "string")
        p.avatarUrl = String(fresh.avatarUrl || "");
      if (typeof fresh.coverUrl === "string") {
        p.coverUrl = String(fresh.coverUrl || "");
        if (!p.bannerUrl) p.bannerUrl = p.coverUrl;
      }
      if (p.bannerUrl && !p.coverUrl) p.coverUrl = p.bannerUrl;
      // TM_CP_SAVE_REFRESH_SAFE_V3_2_PROFILEFIELDS END
    }

    // keep local previews behavior (do NOT push base64 in this PATCH)
    try {
      if (p && typeof p === "object") {
        if (avatarPreview && avatarPreview.value)
          p.avatarUrl = avatarPreview.value;
        if (coverPreview && coverPreview.value)
          p.bannerUrl = coverPreview.value;
      }
    } catch (_e) {}

    try {
      __cpToast && __cpToast("Uloženo ✅");
    } catch (_e) {}

    // TM_CP_PROFILE_SAVE_DISCARD_DRAFT_V1
    try {
      if (typeof discardProfileDraft === "function") discardProfileDraft();
    } catch (_e) {}
    // TM_CP_PROFILE_SAVE_DISCARD_DRAFT_V1 END

    // TM_CP_SAVE_REFRESH_SAFE_V3_2_RELOAD
    try {
      if (typeof loadProfile === "function") await loadProfile();
    } catch (_e) {}
    // TM_CP_SAVE_REFRESH_SAFE_V3_2_RELOAD END
  } catch (e) {
    console.error("[CreatorProfile] saveEditProfile failed", e);
    try {
      __cpToast && __cpToast(String(e?.message || e || "Uložení se nepovedlo"));
    } catch (_e) {}
  }
  editOpen.value = false;
}
// TM_CP_PROFILE_SAVE_TO_BACKEND_V4 END

function pickAvatar() {
  try {
    fileAvatar.value && fileAvatar.value.click();
  } catch (_e) {}
}
function pickCover() {
  try {
    fileCover.value && fileCover.value.click();
  } catch (_e) {}
}
// TM_CP_MEDIA_ADD_BY_URL_V2
// TM_CP_GALLERY_ADD_LINK_LOGIC_V1
function openGalleryAdd() {
  try {
    galleryUrlDraft.value = "";
  } catch (_) {}
  try {
    galleryAddBusy.value = false;
  } catch (_) {}
  try {
    galleryAddOpen.value = true;
  } catch (_) {}
}

function closeGalleryAdd() {
  try {
    galleryAddOpen.value = false;
  } catch (_) {}
  try {
    galleryAddBusy.value = false;
  } catch (_) {}
}

async function submitGalleryUrl() {
  if (galleryAddBusy && galleryAddBusy.value) return;
  try {
    galleryAddBusy.value = true;
  } catch (_) {}
  try {
    const url = String(
      galleryUrlDraft && galleryUrlDraft.value ? galleryUrlDraft.value : "",
    ).trim();
    if (!url) {
      try {
        __cpToast("Vlož odkaz na fotku.");
      } catch (_) {}
      return;
    }
    const out = await apiJson(
      "/api/v1/creators/me/settings/profile/media/add",
      {
        method: "POST",
        body: { url, type: "image" },
      },
    );
    if (!out?.ok) throw new Error(out?.error?.message || "MEDIA_ADD_FAILED");
    try {
      __cpToast("Přidáno do galerie.");
    } catch (_) {}
    try {
      closeGalleryAdd();
    } catch (_) {}
    try {
      await __cpRefresh3Galleries();
    } catch (_) {}
  } catch (e) {
    try {
      __cpToast(
        "Odkaz se nepodařilo přidat. Zkontroluj, že je platný a veřejně dostupný.",
      );
    } catch (_) {}
  } finally {
    try {
      galleryAddBusy.value = false;
    } catch (_) {}
  }
}

async function pickGallery() {
  // TM_CP_GALLERY_PICK_FROM_DEVICE_V1
  try {
    fileGallery.value && fileGallery.value.click();
  } catch (_e) {}
  // TM_CP_GALLERY_PICK_FROM_DEVICE_V1 END
}

// TM_CP_MEDIA_ADD_BY_URL_V2 END

function clearAvatar() {
  avatarPreview.value = "";
  try {
    if (profile && typeof profile === "object") profile.avatarUrl = null;
    else if (profile?.value) profile.value.avatarUrl = null;
  } catch (_e) {}
}
function clearCover() {
  coverPreview.value = "";
  try {
    if (profile && typeof profile === "object") profile.bannerUrl = null;
    else if (profile?.value) profile.value.bannerUrl = null;
  } catch (_e) {}
}

function _fileToUrl(file) {
  try {
    return URL.createObjectURL(file);
  } catch {
    return "";
  }
}
// TM_CP_CREATOR_UPLOAD_HELPERS_V2
async function __cpUploadMultipart(url, file) {
  const u = String(url || "");
  if (!u || !file) throw new Error("UPLOAD_BAD_INPUT");
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch(u, {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j || j.ok !== true) {
    const msg =
      (j && j.error && (j.error.message || j.error.code)) ||
      (j && j.message) ||
      "HTTP_" + String(r.status);
    throw new Error(String(msg || "UPLOAD_FAILED"));
  }
  return j;
}

function __cpSyncRuntimeAvatar(url) {
  try {
    const raw = String(url || "").trim();
    if (!raw) return "";
    const norm = typeof __tmAssetUrl === "function" ? __tmAssetUrl(raw) : raw;

    try {
      if (profile && profile.value) {
        profile.value.avatarUrl = norm;
      }
    } catch (_) {}

    try {
      if (
        me &&
        me.value &&
        me.value.user &&
        typeof me.value.user === "object"
      ) {
        me.value.user.avatarUrl = norm;
        if (
          me.value.user.profile &&
          typeof me.value.user.profile === "object"
        ) {
          me.value.user.profile.avatarUrl = norm;
        }
      }
    } catch (_) {}

    try {
      const app =
        typeof window !== "undefined" && window.__TREZZO_APP__
          ? window.__TREZZO_APP__
          : null;

      if (app && app.currentUser && typeof app.currentUser === "object") {
        app.currentUser.avatarUrl = norm;

        if (
          app.currentUser.profile &&
          typeof app.currentUser.profile === "object"
        ) {
          app.currentUser.profile.avatarUrl = norm;
        }
      }
    } catch (_) {}

    return norm;
  } catch (_) {
    return "";
  }
}
// TM_CP_CREATOR_UPLOAD_HELPERS_V
// TM_CP_CREATOR_UPLOAD_HELPERS_V3 END

async function __cpRefresh3Galleries() {
  try {
    // TM_CP_3GALLERIES_HANDLEPREF_V1
    const hp = String(handleParam.value || "").trim();

    // allow __me: resolve handle from loaded profile (and optionally force-load once)
    let h = "";
    if (hp && hp !== "__me") h = String(hp || "").trim();

    if (!h) {
      h = String(
        (profile.value
          ? profile.value.handle || profile.value.slug || ""
          : "") || "",
      ).trim();
    }

    if (!h) {
      try {
        if (typeof loadProfile === "function") await loadProfile();
      } catch (_e) {}
      h = String(
        (profile.value
          ? profile.value.handle || profile.value.slug || ""
          : "") || "",
      ).trim();
    }

    if (!h) return;
    const base = "/api/v1/public/creators/" + encodeURIComponent(h);

    // TM_CP_3GALLERIES_HANDLEPREF_V1 END
    const [a, c, m] = await Promise.allSettled([
      apiJson(`${base}/avatar-gallery`),
      apiJson(`${base}/cover-gallery`),
      apiJson(`${base}/media`),
    ]);
    // TM_CP_3GALLERIES_REFRESH_V1
    try {
      const ao2 = a && a.status === "fulfilled" ? a.value : null;
      const items = ao2?.data?.items || ao2?.items || [];
      const mapped = (Array.isArray(items) ? items : [])
        .map((x, i) => {
          try {
            if (!x) return null;
            if (typeof x === "string") {
              const u = String(x || "").trim();
              if (!u) return null;
              return {
                id: "a" + String(i + 1),
                url: __tmAssetUrl(u),
                kind: "",
                label: "",
              };
            }
            if (typeof x === "object") {
              const u = String(
                x.url || x.src || x.path || x.value || "",
              ).trim();
              if (!u) return null;
              const id = String(x.id || x._id || x.key || "a" + String(i + 1));
              const kind = String(x.kind || x.type || "").trim();
              const label = String(
                x.label || x.title || x.caption || "",
              ).trim();
              return {
                id,
                url: __tmAssetUrl(u),
                kind,
                label,
                createdAt: x.createdAt || x.updatedAt || "",
              };
            }
          } catch (_) {}
          return null;
        })
        .filter((it) => it && it.url);
      avatarGalleryItems.value = mapped;
    } catch (_) {}

    try {
      const co2 = c && c.status === "fulfilled" ? c.value : null;
      const items = co2?.data?.items || co2?.items || [];
      const mapped = (Array.isArray(items) ? items : [])
        .map((x, i) => {
          try {
            if (!x) return null;
            if (typeof x === "string") {
              const u = String(x || "").trim();
              if (!u) return null;
              return {
                id: "c" + String(i + 1),
                url: __tmAssetUrl(u),
                kind: "",
                label: "",
              };
            }
            if (typeof x === "object") {
              const u = String(
                x.url || x.src || x.path || x.value || "",
              ).trim();
              if (!u) return null;
              const id = String(x.id || x._id || x.key || "c" + String(i + 1));
              const kind = String(x.kind || x.type || "").trim();
              const label = String(
                x.label || x.title || x.caption || "",
              ).trim();
              return {
                id,
                url: __tmAssetUrl(u),
                kind,
                label,
                createdAt: x.createdAt || x.updatedAt || "",
              };
            }
          } catch (_) {}
          return null;
        })
        .filter((it) => it && it.url);
      coverGalleryItems.value = mapped;
    } catch (_) {}
    // TM_CP_3GALLERIES_REFRESH_V1 END

    try {
      const ao = a && a.status === "fulfilled" ? a.value : null;
      const au = ao?.data?.avatarUrl || ao?.avatarUrl || "";
      if (au) {
        try {
          if (profile && profile.value)
            profile.value.avatarUrl = __tmAssetUrl(au);
        } catch (_) {}
        try {
          __cpSyncRuntimeAvatar(au);
        } catch (_) {}
      }
    } catch (_) {}

    try {
      const co = c && c.status === "fulfilled" ? c.value : null;
      const cu = co?.data?.coverUrl || co?.coverUrl || "";
      if (cu) {
        try {
          if (profile && profile.value) {
            profile.value.coverUrl = __tmAssetUrl(cu);
            if (!profile.value.bannerUrl)
              profile.value.bannerUrl = __tmAssetUrl(cu);
            if (!profile.value.coverUrl)
              profile.value.coverUrl = __tmAssetUrl(cu);
          }
        } catch (_) {}
      }
    } catch (_) {}

    try {
      const mo = m && m.status === "fulfilled" ? m.value : null;
      const items = mo?.data?.items || mo?.items || [];
      const mapped = (Array.isArray(items) ? items : [])
        .map((x, i) => {
          try {
            if (!x) return null;
            if (typeof x === "string") {
              const u = String(x || "").trim();
              if (!u) return null;
              return {
                id: "m" + String(i + 1),
                url: __tmAssetUrl(u),
                kind: "",
                label: "",
              };
            }
            if (typeof x === "object") {
              const u = String(
                x.url || x.src || x.path || x.value || "",
              ).trim();
              if (!u) return null;
              const id = String(x.id || x._id || x.key || "m" + String(i + 1));
              const kind = String(x.kind || x.type || "").trim();
              const label = String(
                x.label || x.title || x.caption || "",
              ).trim();
              return {
                id,
                url: __tmAssetUrl(u),
                kind,
                label,
                createdAt: x.createdAt || x.updatedAt || "",
              };
            }
          } catch (_) {}
          return null;
        })
        .filter((it) => it && it.url);
      try {
        galleryItems.value = mapped;
      } catch (_) {}
    } catch (_) {}
  } catch (_) {}
}
// TM_CP_CREATOR_UPLOAD_HELPERS_V2 END

function onPickAvatar(e) {
  // TM_CP_AVATAR_UPLOAD_REAL_V2
  try {
    if (e && e.target) e.target.value = "";
  } catch (_) {}
  const f = e?.target?.files?.[0];
  if (!f) return;
  (async () => {
    try {
      await __cpUploadMultipart(
        "/api/v1/creators/me/settings/profile/avatar",
        f,
      );
      try {
        __cpToast("Avatar nahran.");
      } catch (_) {}
      try {
        await __cpRefresh3Galleries();
      } catch (_) {}
    } catch (err) {
      try {
        __cpToast(
          "Avatar upload fail: " + String(err?.message || err || "error"),
        );
      } catch (_) {}
    }
  })();
  // TM_CP_AVATAR_UPLOAD_REAL_V2 END
}

// TM_CP_CROP_INPUT_CLEAR_V1
try {
  if (e && e.target) e.target.value = "";
} catch (_e) {}
// /TM_CP_CROP_INPUT_CLEAR_V1

function onPickCover(e) {
  // TM_CP_COVER_UPLOAD_REAL_V2
  try {
    if (e && e.target) e.target.value = "";
  } catch (_) {}
  const f = e?.target?.files?.[0];
  if (!f) return;
  (async () => {
    try {
      await __cpUploadMultipart(
        "/api/v1/creators/me/settings/profile/cover",
        f,
      );
      try {
        __cpToast("Cover nahran.");
      } catch (_) {}
      try {
        await __cpRefresh3Galleries();
      } catch (_) {}
    } catch (err) {
      try {
        __cpToast(
          "Cover upload fail: " + String(err?.message || err || "error"),
        );
      } catch (_) {}
    }
  })();
  // TM_CP_COVER_UPLOAD_REAL_V2 END
}

// TM_CP_CROP_INPUT_CLEAR_V1_COVER
try {
  if (e && e.target) e.target.value = "";
} catch (_e) {}
// /TM_CP_CROP_INPUT_CLEAR_V1_COVER

function onPickGallery(e) {
  const input = e?.target || null;
  const files = Array.from(input?.files || []).filter(Boolean);
  if (!files.length) return;

  (async () => {
    try {
      const up = await __cpUploadMultipartMany(
        "/api/v1/creators/me/settings/profile/media/upload",
        files.slice(0, 12),
        "files",
      );
      const urls = up?.data?.urls || up?.urls || [];
      const list = Array.isArray(urls) ? urls : [];
      if (!list.length) throw new Error("NO_URLS");

      for (const u of list) {
        const url = String(u || "").trim();
        if (!url) continue;
        const out = await apiJson(
          "/api/v1/creators/me/settings/profile/media/add",
          {
            method: "POST",
            body: { url, type: "image" },
          },
        );
        if (!out?.ok)
          throw new Error(out?.error?.message || "MEDIA_ADD_FAILED");
      }

      try {
        if (input) input.value = "";
      } catch (_) {}
      try {
        __cpToast("Fotky přidány do galerie.");
      } catch (_) {}
      try {
        await __cpRefresh3Galleries();
      } catch (_) {}
    } catch (err) {
      try {
        __cpToast(
          "Upload galerie selhal: " + String(err?.message || err || "error"),
        );
      } catch (_) {}
    }
  })();
}

// TM_CP_PUBLIC_GALLERY_LIGHTBOX_ESC_V1
function _onKeydownLightbox(e) {
  try {
    if (!lightbox || !lightbox.value) return;
    const k = e && (e.key || e.code || "");
    if (k === "Escape" || k === "Esc") {
      if (e && e.preventDefault) e.preventDefault();
      closeLightbox();
    }
  } catch (_e) {}
}

onMounted(() => {
  try {
    window.addEventListener("keydown", _onKeydownLightbox);
  } catch (_e) {}
});

onBeforeUnmount(() => {
  try {
    window.removeEventListener("keydown", _onKeydownLightbox);
  } catch (_e) {}
});

// TM_CP_PUBLIC_GALLERY_LIGHTBOX_SCROLLLOCK_V1
let _lbPrevOverflow = "";
function _setLightboxScrollLock(on) {
  try {
    const b = document && document.body ? document.body : null;
    if (!b) return;
    if (on) {
      if (!_lbPrevOverflow) _lbPrevOverflow = String(b.style.overflow || "");
      b.style.overflow = "hidden";
    } else {
      b.style.overflow = _lbPrevOverflow;
      _lbPrevOverflow = "";
    }
  } catch (_e) {}
}

watch(
  () => !!(lightbox && lightbox.value),
  (on) => _setLightboxScrollLock(!!on),
  { immediate: true },
);

onBeforeUnmount(() => {
  try {
    _setLightboxScrollLock(false);
  } catch (_e) {}
});
// /TM_CP_PUBLIC_GALLERY_LIGHTBOX_SCROLLLOCK_V1

// TM_CP_LOCAL_DRAFT_PROFILE_V1 (FE SSoT: persist bio/links/avatar/cover without backend)
const _draftKey = _ref("");
const hasProfileDraft = _ref(false);

function _mkDraftKey() {
  try {
    const h = String(
      (profile && profile.value ? profile.value.handle : "") || "",
    ).trim();
    if (!h) return "";
    return "TM_CP_DRAFT_PROFILE_V1_" + h;
  } catch {
    return "";
  }
}

function _loadDraft() {
  try {
    const k = _mkDraftKey();
    _draftKey.value = k;
    hasProfileDraft.value = false;
    if (!k) return;
    const raw = localStorage.getItem(k);
    if (!raw) return;
    const d = JSON.parse(raw || "{}") || {};
    const p = profile && profile.value ? profile.value : null;
    if (p && typeof p === "object") {
      // TM_CP_LOCALDRAFT_NEST_FIX_V3

      const __tmAllowTextDraft = !!(
        typeof editOpen !== "undefined" &&
        editOpen &&
        editOpen.value
      );

      if (__tmAllowTextDraft) {
        if (typeof d.bio === "string") p.bio = d.bio;

        if (Array.isArray(d.links)) p.links = d.links;
      }

      // /TM_CP_LOCALDRAFT_NEST_FIX_V3
      if (typeof d.avatarUrl === "string" && d.avatarUrl) {
        p.avatarUrl = d.avatarUrl;
        avatarPreview.value = d.avatarUrl;
      }
      if (typeof d.coverUrl === "string" && d.coverUrl) {
        p.bannerUrl = d.coverUrl;
        coverPreview.value = d.coverUrl;
      }
    }
    hasProfileDraft.value = true;
  } catch (_e) {}
}

function _saveDraft(partial) {
  try {
    const k = _draftKey.value || _mkDraftKey();
    if (!k) return;
    let cur = {};
    try {
      cur = JSON.parse(localStorage.getItem(k) || "{}") || {};
    } catch {
      cur = {};
    }
    const next = { ...cur, ...partial, ts: Date.now() };
    localStorage.setItem(k, JSON.stringify(next));
    hasProfileDraft.value = true;
  } catch (_e) {}
}

function discardProfileDraft() {
  try {
    const k = _draftKey.value || _mkDraftKey();
    if (k) localStorage.removeItem(k);
  } catch (_e) {}
  hasProfileDraft.value = false;
}

onMounted(() => {
  try {
    _loadDraft();
  } catch (_e) {}
});

watch(
  () => String((profile && profile.value ? profile.value.handle : "") || ""),
  () => {
    try {
      _loadDraft();
    } catch (_e) {}
  },
);
// /TM_CP_LOCAL_DRAFT_PROFILE_V1

// TM_CP_CROP_STATE_V1 (FB-like crop for avatar+cover)
const cropOpen = _ref(false);
const cropKind = _ref("avatar"); // avatar|cover
const cropSrc = _ref("");
const cropZoom = _ref(1.0);

// TM_CP_CROP_URL_REVOKE_V1
let _tmCpCropPrevUrl = "";
function _tmCpRevokeUrl(u) {
  try {
    const s = String(u || "");
    if (
      s &&
      s.indexOf("blob:") === 0 &&
      typeof URL !== "undefined" &&
      URL.revokeObjectURL
    ) {
      URL.revokeObjectURL(s);
    }
  } catch (_e) {}
}
function _tmCpSetCropSrc(u) {
  try {
    _tmCpRevokeUrl(_tmCpCropPrevUrl);
  } catch (_e) {}
  _tmCpCropPrevUrl = String(u || "");
  try {
    cropSrc.value = _tmCpCropPrevUrl;
  } catch (_e) {}
}
// /TM_CP_CROP_URL_REVOKE_V1

function openCrop(kind, file) {
  try {
    cropKind.value = kind === "cover" ? "cover" : "avatar";
    cropZoom.value = 1.0;
    _tmCpSetCropSrc(file ? _fileToUrl(file) : "");
    cropOpen.value = true;
  } catch (_e) {}
}

function closeCrop() {
  try {
    _tmCpRevokeUrl(_tmCpCropPrevUrl);
  } catch (_e) {}
  _tmCpCropPrevUrl = "";
  try {
    cropSrc.value = "";
  } catch (_e) {}
  try {
    try {
      _tmCpRevokeUrl(_tmCpCropPrevUrl);
    } catch (_e) {}
    _tmCpCropPrevUrl = "";
    try {
      cropSrc.value = "";
    } catch (_e) {}

    cropOpen.value = false;
  } catch (_e) {}
}

async function _cropToDataUrl(src, kind, zoom) {
  const z = Math.max(1, Math.min(3, Number(zoom || 1)));
  const isCover = String(kind) === "cover";
  const outW = isCover ? 1200 : 512;
  const outH = isCover ? 400 : 512;
  const aspect = outW / outH;

  const img = new Image();
  img.crossOrigin = "anonymous";

  const p = new Promise((resolve, reject) => {
    img.onload = () => resolve(true);
    img.onerror = () => reject(new Error("img_load_failed"));
  });
  img.src = src;
  await p;

  const w = Number(img.naturalWidth || img.width || 0);
  const h = Number(img.naturalHeight || img.height || 0);
  if (!w || !h) throw new Error("img_size_invalid");

  // base centered crop with desired aspect
  let cw = w;
  let ch = h;
  if (w / h > aspect) {
    ch = h;
    cw = h * aspect;
  } else {
    cw = w;
    ch = w / aspect;
  }

  // zoom-in: smaller crop rect
  cw = cw / z;
  ch = ch / z;

  const cx = Math.max(0, (w - cw) / 2);
  const cy = Math.max(0, (h - ch) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no_ctx");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, cx, cy, cw, ch, 0, 0, outW, outH);

  // jpeg is smaller; avatar/cover on web ok
  return canvas.toDataURL("image/jpeg", 0.92);
}

async function applyCrop() {
  try {
    if (!cropSrc.value) return;
    await nextTick();
    const dataUrl = await _cropToDataUrl(
      cropSrc.value,
      cropKind.value,
      cropZoom.value,
    );

    const p = profile && profile.value ? profile.value : null;
    if (cropKind.value === "cover") {
      coverPreview.value = dataUrl;
      if (p && typeof p === "object") p.bannerUrl = dataUrl;
      _saveDraft({ coverUrl: dataUrl });
    } else {
      avatarPreview.value = dataUrl;
      if (p && typeof p === "object") p.avatarUrl = dataUrl;
      _saveDraft({ avatarUrl: dataUrl });
    }

    cropOpen.value = false;
  } catch (e) {
    console && console.error && console.error(e);
  }
}
// /TM_CP_CROP_STATE_V1

// /TM_CP_PUBLIC_GALLERY_STATE_V1

const tabs = [
  { key: "posts", label: "Posty", emoji: "📸" },
  { key: "products", label: "Produkty", emoji: "🧩" },
  { key: "ads", label: "Inzeráty", emoji: "📣" },
  { key: "flixy", label: "Flixy", emoji: "🎬" },
  { key: "canvas", label: "Canvas", emoji: "🖼️" },
  { key: "funnels", label: "Funnels", emoji: "🧠" },
  { key: "affiliate", label: "Affiliate", emoji: "🤝" },
];

// TM_CP_TAB_LOADING_ERROR_STATE_V1
const tabLoading = ref(false);
const tabError = ref("");
// TM_CP_TAB_LOADING_ERROR_STATE_V1 END

// TM_CP_ACTIVE_TAB_REF_V1
const activeTab = ref(
  __cpNormalizeTab((route && route.query && route.query.tab) || "", tabs),
);
// TM_CP_ACTIVE_TAB_REF_V1 END

const currentTab = computed(() => tabs.find((t) => t.key === activeTab.value));

// TM_CP_POSTSBUSY_REF_V1
const postsBusy = ref(false);
// TM_CP_POSTSBUSY_REF_V1 END

const tabMeta = ref("");

// TM_CP_EDITOR_FIRST_TABS_V2
const tabShow = ref({
  canvas: false,
  flixy: false,
  funnels: false,
  affiliate: false,
  ads: false,
});
function __cpShowTab(key) {
  try {
    return !!(tabShow.value && tabShow.value[key]);
  } catch {
    return false;
  }
}
function __cpToggleTab(key) {
  try {
    tabShow.value = tabShow.value || {};
    tabShow.value[key] = !tabShow.value[key];
  } catch (_e) {}
}
// /TM_CP_EDITOR_FIRST_TABS_V2

// Tab data (reálná – žádný fake)
const products = ref([]);
const posts = ref([]);

// TM_CP_PINNEDPOST_COMPUTED_V1
const pinnedPost = computed(() => {
  const p = profile && profile.value ? profile.value : null;
  const pp = p && p.pinnedPost ? p.pinnedPost : null;
  if (pp) return pp;

  const pi = pinnedItems && pinnedItems.value ? pinnedItems.value : null;
  if (Array.isArray(pi) && pi.length) return pi[0] || null;

  const arr = posts && posts.value ? posts.value : null;
  if (!Array.isArray(arr)) return null;
  return (
    arr.find(
      (x) =>
        x &&
        (x.pinned === true ||
          x.isPinned === true ||
          x.pin === true ||
          x.pinnedAt),
    ) || null
  );
});

// TM_CP_DEBUG_EXPORT_V1
try {
  if (
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.DEV
  ) {
    window.__cpDebug = {
      posts,
      pinnedPost,
      profile,
      tabLoading,
      tabError,
      postsBusy,
    };
  }
} catch (_) {}
// TM_CP_DEBUG_EXPORT_V1 END

const flixy = ref([]);
const ads = ref([]);

/**
 * Minimal “Trezzo http” adapter:
 * - preferuj window.__trezzoHttp.apiJson (máš v projektu)
 * - fallback na fetch()
 */
async function apiJson(url, opts = {}) {
  try {
    const http = window?.__trezzoHttp;
    if (http?.apiJson) return await http.apiJson(url, opts);
  } catch (_e) {}
  const res = await fetch(url, {
    method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/**
 * Try multiple endpoints (NE fake):
 * - použij první, který existuje a vrátí ok=true
 * - pokud žádný nefunguje, vrátí chybu
 */
async function tryGetFirst(urls) {
  let lastErr = null;
  for (const u of urls) {
    try {
      const out = await apiJson(u);
      // některé tvoje endpoints vrací {ok:true}, jiné {success:true}
      const ok = out?.ok === true || out?.success === true;
      if (ok) return out;
      // pokud je to validní response, ale ok=false, bereme to jako “existuje”
      if (out && (out.ok === false || out.success === false)) return out;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("Veřejné API pro tento tab zatím není dostupné.");
}

function fmt(n) {
  const x = Number(n || 0);
  if (!Number.isFinite(x)) return "0";
  return new Intl.NumberFormat("cs-CZ").format(x);
}

// TM_CP_FMTDATE_V1
function fmtDate(v) {
  if (!v) return "";
  const d = new Date(v);
  if (!d || Number.isNaN(d.getTime && d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" }).format(d);
  } catch (_) {
    try {
      return d.toLocaleDateString("cs-CZ");
    } catch (__) {
      return "";
    }
  }
}
// TM_CP_FMTDATE_V1 END

// TM_CP_ASSET_URL_NORMALIZE_V1
function __tmAssetUrl(u) {
  try {
    const s0 = String(u || "").trim();
    if (!s0) return "";
    if (/^data:/i.test(s0)) return s0;
    if (/^https?:\/\//i.test(s0)) return s0;
    if (s0.startsWith("/uploads/")) return s0;

    // common backend variants -> normalize to /uploads/*
    if (s0.startsWith("uploads/")) return "/" + s0;
    if (s0.startsWith("/public/uploads/"))
      return "/uploads/" + s0.slice("/public/uploads/".length);
    if (s0.startsWith("public/uploads/"))
      return "/uploads/" + s0.slice("public/uploads/".length);
    if (s0.startsWith("creator/")) return "/uploads/" + s0;
    if (s0.startsWith("/creator/")) return "/uploads" + s0;
    if (s0.startsWith("canvas/")) return "/uploads/" + s0;
    if (s0.startsWith("digital/")) return "/uploads/" + s0;

    // if it is a root-relative missing leading slash
    if (!s0.startsWith("/")) return "/" + s0;
    return s0;
  } catch (_) {}
  return String(u || "");
}
// TM_CP_ASSET_URL_NORMALIZE_V1 END

function normalizeLink(l) {
  const s = String(l || "").trim();
  if (!s) return "#";
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

function shortLink(l) {
  const s = String(l || "")
    .trim()
    .replace(/^https?:\/\//i, "");
  return s.length > 28 ? s.slice(0, 28) + "…" : s;
}

function priceLabel(p) {
  const raw = p?.price ?? p?.amount ?? p?.priceCents ?? null;
  if (raw == null) return "—";
  const n = Number(raw);
  if (!Number.isFinite(n)) return "—";
  // kdybys měl cents
  const value = String(p?.priceCents ?? "").length ? n / 100 : n;
  const cur = p?.currency || "CZK";
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: cur,
    }).format(value);
  } catch {
    return `${value} ${cur}`;
  }
}

function goBack() {
  // bezpečně: pokud není history, jdi domů
  if (window.history.length > 1) router.back();
  else goHome();
}
function goHome() {
  // pokud máš route name "Home", použij ji
  router.push({ name: "Home" }).catch(() => router.push("/").catch(() => {}));
}

function copyHandle() {
  const h = profile.value?.handle ? `@${profile.value.handle}` : "";
  if (!h) return;
  navigator.clipboard?.writeText(h).catch(() => {});
}

function copyProfileUrl() {
  const url = window.location.href;
  navigator.clipboard?.writeText(url).catch(() => {});
}

// TM_CP_OPEN_COMPOSER_FIX_V1
function openComposer(kind) {
  // Fix: prevent runtime crash when clicking composer buttons.
  // Prefer navigating to a dedicated composer/editor route if it exists.
  const q = {};
  try {
    if (kind) q.kind = String(kind);
  } catch (_) {}
  try {
    const h =
      profile && profile.value && (profile.value.handle || profile.value.slug)
        ? profile.value.handle || profile.value.slug
        : handleParam && handleParam.value
          ? handleParam.value
          : "";
    if (h) q.handle = String(h).replace(/^@/, "");
  } catch (_) {}

  router.push({ path: "/composer", query: q }).catch(() => {
    router.push({ path: "/post/new", query: q }).catch(() => {
      try {
        if (typeof __cpToast === "function")
          __cpToast("Composer není napojený (zatím), ale UI už nepadá.");
        else console.warn("[CreatorProfile] openComposer: no route + no toast");
      } catch (_) {}
    });
  });
}
// TM_CP_OPEN_COMPOSER_FIX_V1 END

function goToStudio() {
  // Canonical: Creator Studio landing (cross-module hub)
  router.push({ path: "/creator-studio" }).catch(() => {
    router.push({ name: "CreatorStudio" }).catch(() => {});
  });
}

// TM_CP_GO_TO_MY_DASHBOARD_V3
function __cpAccountType() {
  const u = me && me.value ? me.value.user || null : null;
  const roles = Array.isArray(u && u.roles ? u.roles : []) ? u.roles : [];
  const t = String(
    (u && (u.accountType || u.tier || u.membership || u.plan || u.role)) ||
      (typeof localStorage !== "undefined"
        ? localStorage.getItem("trezzo_account_type")
        : "") ||
      "GUEST",
  ).toUpperCase();
  const rset = new Set(roles.map((x) => String(x).toUpperCase()));
  if (t === "ADMIN" || rset.has("ADMIN")) return "ADMIN";
  if (t === "BIZ") return "BIZ";
  if (t === "PLUS") return "PLUS";
  if (t === "FREE") return "FREE";
  return t || "GUEST";
}

function goToMyDashboard() {
  const t = __cpAccountType();
  if (t === "ADMIN") {
    router
      .push("/admin/dashboard")
      .catch(() => router.push("/admin").catch(() => {}));
    return;
  }
  if (t === "BIZ") {
    router.push("/biz/dashboard").catch(() => {});
    return;
  }
  if (t === "PLUS") {
    router.push("/plus/dashboard").catch(() => {});
    return;
  }
  router
    .push("/free/dashboard")
    .catch(() => router.push("/ucet").catch(() => {}));
}

// TM_CP_GO_TO_CREATOR_SETTINGS_V2
function goToCreatorSettings() {
  router.push({ name: "CreatorSettings" }).catch(() => {
    router.push("/creator/settings").catch(() => {});
  });
}
// /TM_CP_GO_TO_CREATOR_SETTINGS_V2
// /TM_CP_GO_TO_MY_DASHBOARD_V3

function goToDigitalEditor() {
  // Digital editor (not the landing)
  router.push({ name: "CreatorStudioEditor" }).catch(() => {
    router.push({ name: "PlusDigitalStudio" }).catch(() => {
      router.push({ path: "/creator-studio/editor" }).catch(() => {
        router.push({ path: "/plus/digital/studio" }).catch(() => {});
      });
    });
  });
}

function goToCanvasStudio() {
  // Canvas studio (CanvasEditor needs :id)
  router.push({ name: "CanvasStudio" }).catch(() => {
    router.push({ path: "/canvas" }).catch(() => {});
  });
}

// TM_CP_GO_TO_FLIXY_EDITOR_V2
function goToFlixyEditor() {
  router.push({ path: "/flixy/editor" }).catch(() => {
    router.push({ path: "/flixy/edit" }).catch(() => {});
  });
}
// /TM_CP_GO_TO_FLIXY_EDITOR_V2

function goToFunnelBuilder() {
  // Funnel builder route has no name, use path
  router.push({ path: "/funnels/builder" }).catch(() => {});
}

function goToAffiliateCenter() {
  router.push({ name: "AffiliateCenter" }).catch(() => {
    router.push({ path: "/affiliate" }).catch(() => {});
  });
}

function goToNewListing() {
  router.push({ path: "/inzerat/novy" }).catch(() => {});
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
function openPerson(u) {
  const h =
    u && (u.handle || u.slug || u.username)
      ? String(u.handle || u.slug || u.username)
      : "";
  if (h) {
    router
      .push({ path: "/u/" + encodeURIComponent(h.replace(/^@/, "")) })
      .catch(() => {});
    return;
  }
  __cpToast("Chybí handle profilu.");
}

function openMessage() {
  const uid = __cpTargetUserId();
  const h = __cpTargetHandle();
  // Prefer messenger route if exists; fallback to query-based.
  const q = {};
  if (uid) q.toUserId = String(uid);
  if (h) q.to = "@" + h;
  router.push({ path: "/messages", query: q }).catch(() => {
    router.push({ path: "/messenger", query: q }).catch(() => {
      __cpToast("Zprávy nejsou v tomto buildu dostupné.");
    });
  });
}

function openFollowers() {
  // If you have modal state in this file, keep it; otherwise just inform.
  try {
    if (typeof followersOpen !== "undefined" && followersOpen) {
      followersOpen.value = true;
      return;
    }
  } catch (_e) {}
  __cpToast(
    "Sledující: UI je připravené, napojení dat doplníme v dalším kroku.",
  );
}

function openFollowing() {
  try {
    if (typeof followingOpen !== "undefined" && followingOpen) {
      followingOpen.value = true;
      return;
    }
  } catch (_e) {}
  __cpToast("Sleduje: UI je připravené, napojení dat doplníme v dalším kroku.");
}

// TM_CP_OPEN_TILE_HANDLERS_V2
function openCanvas(c) {
  const id = c?.id || c?._id || null;
  if (!id) return __cpToast("Canvas nemá id.");
  return router
    .push({ path: "/canvas/" + encodeURIComponent(String(id)) })
    .catch(() => {});
}

function openFlixy(f) {
  const id = f?._id || f?.id || null;
  if (!id) return __cpToast("Flixy nemá id.");
  return router
    .push({ path: "/flixy/editor/" + encodeURIComponent(String(id)) })
    .catch(() => {
      router
        .push({ path: "/flixy/edit/" + encodeURIComponent(String(id)) })
        .catch(() => {});
    });
}

function openFunnel(fn) {
  const id = fn?.id || fn?._id || null;
  const slug = fn?.slug ? String(fn.slug) : "";
  if (slug)
    return router
      .push({ path: "/funnels/" + encodeURIComponent(slug) })
      .catch(() => {});
  if (!id) return __cpToast("Funnel nemá id/slug.");
  return router
    .push({ path: "/funnels/" + encodeURIComponent(String(id)) })
    .catch(() => {});
}

function openAffiliate(a) {
  const url = a?.url ? String(a.url).trim() : "";
  if (url) {
    try {
      window.open(url, "_blank", "noopener");
      return;
    } catch (_) {}
  }
  return router.push({ path: "/affiliate" }).catch(() => {});
}
// TM_CP_OPEN_TILE_HANDLERS_V2 END

function openPinned(it) {
  // Try route by kind; keep minimal sane behavior
  const kind = String(it?.kind || "").toLowerCase();
  const id = it?.id || it?._id || null;
  const slug = it?.slug || null;

  if (kind.includes("ad") || kind.includes("listing")) {
    if (id)
      return router
        .push({ path: "/inzerat/" + encodeURIComponent(String(id)) })
        .catch(() => {});
  }
  if (kind.includes("flix")) {
    if (id)
      return router
        .push({ path: "/flixy/editor/" + encodeURIComponent(String(id)) })
        .catch(() => {});
  }
  if (kind.includes("canvas")) {
    if (id)
      return router
        .push({ path: "/canvas/" + encodeURIComponent(String(id)) })
        .catch(() => {});
  }
  if (kind.includes("funnel")) {
    if (id)
      return router
        .push({ path: "/funnels/" + encodeURIComponent(String(id)) })
        .catch(() => {});
  }
  // default
  __cpToast("Připnutá položka zatím nemá cílovou routu.");
}

function openPinManager() {
  __cpToast("Správa připnutí: doplníme (SSoT) v dalším kroku.");
}

function openSearch() {
  try {
    if (typeof searchOpen !== "undefined" && searchOpen) {
      searchOpen.value = true;
      return;
    }
  } catch (_e) {}
  __cpToast("Hledání na profilu: doplníme UI/modal v dalším kroku.");
}

function openSort() {
  __cpToast("Řazení: doplníme (SSoT) v dalším kroku.");
}

function openFilter() {
  __cpToast("Filtry: doplníme (SSoT) v dalším kroku.");
}

function openShare() {
  try {
    copyProfileUrl();
  } catch (_e) {}
  __cpToast("Odkaz zkopírován.");
}

function muteProfile() {
  __cpToast("Ztlumit profil: doplníme (SSoT) později.");
}

function blockProfile() {
  __cpToast("Blokovat profil: doplníme (SSoT) později.");
}

function reportProfile() {
  __cpToast("Nahlášení profilu: doplníme (SSoT) později.");
}
// TM_CP_OPENLIGHTBOX_FIX_V1_1
function openLightbox(it) {
  try {
    if (!it) return;
    if (
      typeof lightbox !== "undefined" &&
      lightbox &&
      lightbox.value !== undefined
    ) {
      lightbox.value = it;
      return;
    }
  } catch (_e) {}
}
// /TM_CP_OPENLIGHTBOX_FIX_V1_1

// /TM_CP_WIRE_CTA_HANDLERS_V1

// TM_FE_CREATORPROFILE_REAL_CREATOR_ME_V2
async function loadMe() {
  try {
    // SSoT: Creator identity (slug) comes from /api/v1/creators/me
    // Keep /api/auth/me for user/account fields.
    const [a, c] = await Promise.allSettled([
      apiJson("/api/auth/me"),
      apiJson("/api/v1/creators/me"),
    ]);

    const auth = a && a.status === "fulfilled" ? a.value : null;
    const cm = c && c.status === "fulfilled" ? c.value : null;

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
// TM_FE_CREATORPROFILE_REAL_CREATOR_ME_V2 END

async function loadProfile() {
  // TM_CP_LOADPROFILE_ME_GUARD_V1
  const __hp = String(handleParam.value || "").trim();
  if (__hp === "__me") {
    try {
      await ensureMeAliasRedirect();
    } catch (_e) {}
    return;
  }
  // TM_CP_LOADPROFILE_ME_GUARD_V1 END
  // TM_CP_LOADPROFILE_DEDUP_MEGUARD_V1
  loading.value = true;
  error.value = "";
  profile.value = {};
  stats.value = null;

  const h = handleParam.value;
  if (!h) {
    error.value = "Chybí handle v URL.";
    loading.value = false;
    return;
  }

  try {
    const out = await apiJson(
      `/api/v1/public/creators/${encodeURIComponent(h)}`,
    );
    if (!out?.ok) throw new Error(out?.error || "NOT_FOUND");
    profile.value = out?.data?.profile || null;
    // TM_CP_PROFILE_ASSET_NORMALIZE_V1
    // Normalize public profile asset URLs (FREE/PLUS/BIZ):
    // - ensure bannerUrl/coverUrl are consistent
    // - normalize via __tmAssetUrl()
    try {
      const p = profile && profile.value ? profile.value : null;
      if (p) {
        const norm = (u) => {
          try {
            if (typeof __tmAssetUrl === "function") return __tmAssetUrl(u);
          } catch (_) {}
          return u;
        };

        try {
          if (String(p.avatarUrl || "").trim())
            p.avatarUrl = norm(String(p.avatarUrl || "").trim());
        } catch (_) {}

        try {
          if (String(p.bannerUrl || "").trim())
            p.bannerUrl = norm(String(p.bannerUrl || "").trim());
        } catch (_) {}

        try {
          if (String(p.coverUrl || "").trim())
            p.coverUrl = norm(String(p.coverUrl || "").trim());
        } catch (_) {}

        // fallbacks (keep both set if one exists)
        try {
          if (
            !String(p.bannerUrl || "").trim() &&
            String(p.coverUrl || "").trim()
          )
            p.bannerUrl = String(p.coverUrl || "").trim();
        } catch (_) {}
        try {
          if (
            !String(p.coverUrl || "").trim() &&
            String(p.bannerUrl || "").trim()
          )
            p.coverUrl = String(p.bannerUrl || "").trim();
        } catch (_) {}

        // final normalize after fallbacks
        try {
          if (String(p.bannerUrl || "").trim())
            p.bannerUrl = norm(String(p.bannerUrl || "").trim());
        } catch (_) {}
        try {
          if (String(p.coverUrl || "").trim())
            p.coverUrl = norm(String(p.coverUrl || "").trim());
        } catch (_) {}
      }
    } catch (_e) {}
    // TM_CP_PROFILE_ASSET_NORMALIZE_V1 END

    // TM_CP_MERGE_SETTINGS_PROFILE_OWNER_V1
    // Owner-only: merge SSoT settings.profile into public profile fields so UI reflects saved values immediately.
    try {
      if (typeof isOwner !== "undefined" && isOwner && isOwner.value) {
        const settingsRes =
          (await apiTryJson("/api/v1/creators/me/settings")) ||
          (await apiTryJson("/api/creators/me/settings")) ||
          null;

        const settings =
          settingsRes?.data?.settings ||
          settingsRes?.settings ||
          settingsRes?.data ||
          settingsRes ||
          null;

        const sp = settings?.profile || settings?.data?.profile || null;

        if (sp && profile && profile.value) {
          // text fields
          if (String(sp.bio || "").trim())
            profile.value.bio = String(sp.bio || "").trim();
          if (String(sp.website || "").trim())
            profile.value.website = String(sp.website || "").trim();
          if (String(sp.location || "").trim())
            profile.value.location = String(sp.location || "").trim();

          // arrays
          if (Array.isArray(sp.links)) profile.value.links = sp.links;
          // categories -> tags fallback (UI uses profile.tags in places)
          if (Array.isArray(sp.categories)) {
            try {
              profile.value.categories = sp.categories;
            } catch (_) {}
            try {
              profile.value.tags = sp.categories;
            } catch (_) {}
          }

          // media URLs (normalize via __tmAssetUrl if exists)
          try {
            const norm = (u) => {
              try {
                if (typeof __tmAssetUrl === "function") return __tmAssetUrl(u);
              } catch (_) {}
              return u;
            };
            if (String(sp.avatarUrl || "").trim())
              profile.value.avatarUrl = norm(String(sp.avatarUrl || "").trim());
            if (String(sp.coverUrl || "").trim()) {
              const cu = norm(String(sp.coverUrl || "").trim());
              profile.value.coverUrl = cu;
              if (!profile.value.bannerUrl) profile.value.bannerUrl = cu;
              if (!profile.value.coverUrl) profile.value.coverUrl = cu;
            }
          } catch (_) {}
        }
      }
    } catch (_e) {}
    // TM_CP_MERGE_SETTINGS_PROFILE_OWNER_V1 END
    stats.value = out?.data?.stats || null;

    // TM_CP_PUBLIC_GALLERY_FROM_API_V1
    // Load 3 public galleries (avatar/cover/media) from public endpoints.
    // Note: media is URL-only in BE (no multipart upload route for public media).
    try {
      const h2 = String(h || "").trim();
      if (h2) {
        const base = `/api/v1/public/creators/${encodeURIComponent(h2)}`;
        const [a, c, m] = await Promise.allSettled([
          apiJson(`${base}/avatar-gallery`),
          apiJson(`${base}/cover-gallery`),
          apiJson(`${base}/media`),
        ]);

        try {
          const ao = a && a.status === "fulfilled" ? a.value : null;
          const au = ao?.data?.avatarUrl || ao?.avatarUrl || "";
          if (au) {
            try {
              if (profile && profile.value)
                profile.value.avatarUrl = __tmAssetUrl(au);
            } catch (_) {}
            try {
              __cpSyncRuntimeAvatar(au);
            } catch (_) {}
          }
        } catch (_) {}

        try {
          const co = c && c.status === "fulfilled" ? c.value : null;
          const cu = co?.data?.coverUrl || co?.coverUrl || "";
          if (cu) {
            try {
              if (profile && profile.value) {
                profile.value.coverUrl = __tmAssetUrl(cu);
                if (!profile.value.bannerUrl)
                  profile.value.bannerUrl = __tmAssetUrl(cu);
                if (!profile.value.coverUrl)
                  profile.value.coverUrl = __tmAssetUrl(cu);
              }
            } catch (_) {}
          }
        } catch (_) {}

        try {
          const mo = m && m.status === "fulfilled" ? m.value : null;
          const items = mo?.data?.items || mo?.items || [];
          const mapped = (Array.isArray(items) ? items : [])
            .map((x, i) => {
              try {
                if (!x) return null;
                if (typeof x === "string") {
                  const u = String(x || "").trim();
                  if (!u) return null;
                  return {
                    id: "m" + String(i + 1),
                    url: __tmAssetUrl(u),
                    kind: "",
                    label: "",
                  };
                }
                if (typeof x === "object") {
                  const u = String(
                    x.url || x.src || x.path || x.value || "",
                  ).trim();
                  if (!u) return null;
                  const id = String(
                    x.id || x._id || x.key || "m" + String(i + 1),
                  );
                  const kind = String(x.kind || x.type || "").trim();
                  const label = String(
                    x.label || x.title || x.caption || "",
                  ).trim();
                  return {
                    id,
                    url: __tmAssetUrl(u),
                    kind,
                    label,
                    createdAt: x.createdAt || x.updatedAt || "",
                  };
                }
              } catch (_) {}
              return null;
            })
            .filter((it) => it && it.url);

          try {
            galleryItems.value = mapped;
          } catch (_) {}
        } catch (_) {}
      }
    } catch (_) {}
    // TM_CP_PUBLIC_GALLERY_FROM_API_V1 END
  } catch (e) {
    error.value = e?.message ? String(e.message) : "Server error";
  } finally {
    loading.value = false;
  }
}

function setTab(key) {
  // TM_CP_TABS_URLSYNC_SET_TAB_V4
  const nextKey = __cpNormalizeTab(
    key,
    typeof tabs !== "undefined" ? tabs : [],
  );
  try {
    if (
      typeof activeTab !== "undefined" &&
      activeTab &&
      activeTab.value !== undefined
    )
      activeTab.value = nextKey;
  } catch (_e) {}
  try {
    __cpSetUrlTab(nextKey);
  } catch (_e) {}
  try {
    if (typeof refreshTab === "function") refreshTab();
  } catch (_e) {}
}

async function refreshTab() {
  if (
    typeof tabError !== "undefined" &&
    tabError &&
    tabError.value !== undefined
  )
    tabError.value = "";
  tabMeta.value = "";
  // TM_CP_REFRESHTAB_HANDLEPREF_V1
  const hp = String(handleParam.value || "").trim();
  if (hp === "__me") {
    // __me should redirect via loadProfile()->ensureMeAliasRedirect(); do not load tab data here.
    try {
      tabLoading.value = false;
    } catch (_e) {}
    return;
  }
  const h = String(
    hp ||
      (profile.value ? profile.value.handle || profile.value.slug || "" : "") ||
      "",
  ).trim();
  if (!h) {
    try {
      tabLoading.value = false;
    } catch (_e) {}
    return;
  }
  tabLoading.value = true;
  // TM_CP_REFRESHTAB_HANDLEPREF_V1 END
  const id = profile.value?._id || null;

  try {
    if (activeTab.value === "products") {
      const handle = String(
        handleParam.value || profile.value?.handle || profile.value?.slug || "",
      ).trim();

      if (!handle) {
        products.value = [];
        tabMeta.value = "—";
        return;
      }

      const out = await apiJson(
        `/api/v1/public/creators/${encodeURIComponent(handle)}/products`,
      );

      const list =
        out?.data?.items ||
        out?.items ||
        out?.data?.products ||
        out?.products ||
        [];

      products.value = Array.isArray(list) ? list : [];
      tabMeta.value = `Nalezeno: ${fmt(products.value.length)}`;
      return;
    }

    if (activeTab.value === "posts") {
      const out = await tryGetFirst([
        `/api/v1/public/creators/${encodeURIComponent(h)}/posts`,
      ]);

      const list =
        out?.data?.items || out?.data?.posts || out?.items || out?.posts || [];
      posts.value = Array.isArray(list) ? list : [];
      tabMeta.value = `Nalezeno: ${fmt(posts.value.length)}`;
      return;
    }

    if (activeTab.value === "flixy") {
      const out = await tryGetFirst([
        // TM_FE_REMOVE_FLIXY_BY_V2 (keep only creator + query variants)

        `/api/public/flixy/creator/${encodeURIComponent(h)}`,
        `/api/public/flixy?creator=${encodeURIComponent(h)}`,
        `/api/public/flixy/by/${encodeURIComponent(h)}`,
      ]);

      const list =
        out?.data?.items || out?.data?.flixy || out?.items || out?.flixy || [];
      flixy.value = Array.isArray(list) ? list : [];
      tabMeta.value = `Nalezeno: ${fmt(flixy.value.length)}`;
      return;
    }

    if (activeTab.value === "ads") {
      const sellerId =
        profile.value?.userId ||
        profile.value?.ownerUserId ||
        profile.value?.ownerId ||
        profile.value?.creatorUserId ||
        null;

      if (!sellerId) {
        ads.value = [];
        tabMeta.value = "—";
        return;
      }

      const out = await apiJson(
        `/api/v1/market/listings?page=1&limit=24&sellerId=${encodeURIComponent(String(sellerId))}`,
      );

      const list =
        out?.data?.items ||
        out?.items ||
        out?.data?.listings ||
        out?.listings ||
        [];
      ads.value = Array.isArray(list) ? list : [];
      tabMeta.value = `Nalezeno: ${fmt(ads.value.length)}`;
      return;
    }

    // ostatní taby zatím nepotřebují fetch – nejsou fake, jen “info”
    tabMeta.value = "—";
  } catch (e) {
    tabError.value =
      (e?.message ? String(e.message) : "Chyba endpointu") +
      " (zkontroluj, jestli máš public endpoint pro tento tab)";
  } finally {
    tabLoading.value = false;
  }
}

function openAd(a) {
  const id = a?._id || a?.id || null;
  if (!id) return;
  // SSoT: used across app (e.g. Social feed) -> /inzeraty/:id
  router
    .push({ path: "/inzerat/" + encodeURIComponent(String(id)) })
    .catch(() => {});
}

const filteredPosts = computed(() => {
  const arr = Array.isArray(posts.value) ? posts.value : [];
  const mode = String(postFilter.value || "all")
    .trim()
    .toLowerCase();

  if (mode === "media") {
    return arr.filter((p) => Array.isArray(p?.media) && p.media.length > 0);
  }

  if (mode === "links") {
    return arr.filter((p) => {
      const txt = String(p?.text || p?.caption || "").trim();
      const targetUrl = String(
        p?.target?.url || p?.share?.sourceUrl || "",
      ).trim();
      return (
        /https?:\/\//i.test(txt) ||
        !!targetUrl ||
        !!p?.to ||
        !!p?.target?.routeName
      );
    });
  }

  return arr;
});

function setPostFilter(mode) {
  postFilter.value = ["all", "media", "links"].includes(
    String(mode || "").trim(),
  )
    ? String(mode).trim()
    : "all";
}

function openMedia(m) {
  try {
    const x = m && typeof m === "object" ? { ...m } : {};
    x.url = __tmAssetUrl(x.url || x.src || x.thumbUrl || x.previewUrl || "");
    lightbox.value = x;
  } catch (_) {}
}

function openPostMenu(p) {
  try {
    if (typeof __cpToast === "function") {
      __cpToast("Menu příspěvku navážeš na social modul.");
      return;
    }
  } catch (_) {}
  try {
    console.info("[CreatorProfile] openPostMenu", p);
  } catch (_) {}
}

function likePost(p) {
  try {
    if (p && typeof p === "object") {
      p.likes = Number(p.likes || 0) + 1;
    }
    if (typeof __cpToast === "function") {
      __cpToast("Like UI připraveno.");
    }
  } catch (_) {}
}

function commentPost(p) {
  try {
    if (typeof __cpToast === "function") {
      __cpToast("Komentáře UI připravené.");
      return;
    }
  } catch (_) {}
  try {
    console.info("[CreatorProfile] commentPost", p);
  } catch (_) {}
}

function sharePost(p) {
  try {
    const postId = String(p?._id || p?.id || p?.postId || "").trim();
    const handle = String(
      profile.value?.handle || profile.value?.slug || "",
    ).trim();
    const url = postId
      ? `${window.location.origin}/creator/${encodeURIComponent(handle)}?tab=posts#post-${encodeURIComponent(postId)}`
      : window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    if (typeof __cpToast === "function") {
      __cpToast("Odkaz na příspěvek zkopírován.");
    }
  } catch (_) {}
}

function savePost(p) {
  try {
    if (p && typeof p === "object") {
      p.saves = Number(p.saves || 0) + 1;
    }
    if (typeof __cpToast === "function") {
      __cpToast("Uložení UI připravené.");
    }
  } catch (_) {}
}

async function loadMorePosts() {
  if (postsBusy.value) return;
  postsBusy.value = true;
  try {
    const h = String(
      handleParam.value || profile.value?.handle || profile.value?.slug || "",
    ).trim();

    if (!h) return;

    const nextLimit = Math.max(
      12,
      (Array.isArray(posts.value) ? posts.value.length : 0) + 6,
    );

    const out = await tryGetFirst([
      `/api/v1/public/creators/${encodeURIComponent(h)}/posts?limit=${encodeURIComponent(String(nextLimit))}`,
    ]);

    const list =
      out?.data?.items || out?.data?.posts || out?.items || out?.posts || [];

    posts.value = Array.isArray(list) ? list : [];
    tabMeta.value = `Nalezeno: ${fmt(posts.value.length)}`;
  } catch (e) {
    tabError.value = e?.message
      ? String(e.message)
      : "Chyba při načítání dalších postů";
  } finally {
    postsBusy.value = false;
  }
}

function openProduct(p) {
  const id = p?._id || p?.id || null;
  const slug = p?.slug || null;

  if (slug) {
    router
      .push({ name: "DigitalProductDetailSlug", params: { slug } })
      .catch(() => {});
    return;
  }

  if (id) {
    router
      .push({ name: "DigitalProductDetail", params: { id } })
      .catch(() => {});
  }
}
async function refreshAll() {
  const hp = String(handleParam.value || "").trim();
  if (hp === "__me") {
    await loadMe();
    await loadProfile();
    await refreshTab();
    return;
  }
  await loadMe();
  await loadProfile();
  // TM_CP_FRIENDSHIP_CTA_HOOK_V1
  try {
    await refreshFriendship();
  } catch (_) {}
  // TM_CP_FRIENDSHIP_CTA_HOOK_V1 END
  await refreshTab();
}

watch(
  () => handleParam.value,
  async () => {
    await refreshAll();
  },
  { immediate: true },
);

watch(
  () => activeTab.value,
  async () => {
    await refreshTab();
  },
);

onMounted(async () => {
  // nic navíc – vše dělá watch(immediate)
});
</script>

<style scoped>
/* TM_CP_SR_ONLY_V2 */
.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
/* /TM_CP_SR_ONLY_V2 */
/* TM_CP_FB_GRID_CSS_V1 */
.cp-main {
  max-width: 1680px;
  /* TM_CP_MAIN_MAXWIDTH_WIDE_V1 */
}
.cp-grid {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 14px;
  align-items: start;
}
.cp-col {
  display: grid;
  gap: 14px;
} /* Composer */
.composer {
  padding: 14px;
}
.composer-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.composer-title {
  font-weight: 900;
  letter-spacing: 0.2px;
}
.composer-input {
  width: 100%;
  resize: vertical;
  min-height: 88px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.22);
  color: rgba(255, 255, 255, 0.92);
  padding: 12px;
  outline: none;
}
.composer-input:focus {
  border-color: rgba(124, 58, 237, 0.55);
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.18);
}
.composer-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  flex-wrap: wrap;
  margin-top: 10px;
}

/* TM_CP_FB_GRID_CSS_V1_OVERRIDES_V1 */
/* TM_CP_GRID_3COL_FB_V1 */
/* Layout: LEFT (cards) / CENTER (feed) / RIGHT (widgets) */
.cp-grid {
  display: grid;
  width: 100%;
  grid-template-columns: clamp(300px, 22vw, 360px) minmax(0, 820px) clamp(
      280px,
      20vw,
      360px
    );
  grid-template-areas: "left center right";
  gap: 14px;
  align-items: start;
}
.cp-left {
  grid-area: left;
}
.cp-right {
  grid-area: center;
  width: 100%;
  max-width: 820px;
  justify-self: start;
}
.cp-aside {
  grid-area: right;
}

/* Sticky right column like FB */
.cp-aside {
  position: sticky;
  top: 78px; /* below cp-top; tweak if needed */
  align-self: start;
}

@media (max-width: 1200px) {
  .cp-grid {
    grid-template-columns: clamp(300px, 28vw, 360px) minmax(0, 1fr);
    grid-template-areas: "left center";
  }
  .cp-aside {
    display: none;
  }
  .cp-right {
    max-width: 760px;
  }
}

@media (max-width: 980px) {
  .cp-grid {
    grid-template-columns: 1fr;
    grid-template-areas:
      "left"
      "center"
      "right";
  }
  .cp-aside {
    display: block;
    position: static;
    top: auto;
  }
  .cp-right {
    max-width: none;
  }
}
/* /TM_CP_GRID_3COL_FB_V1 */

.cp-grid {
  /* TM_CP_GRID_CENTER_V1 */
  /* TM_CP_GRID_STRETCH_V2 */
  display: grid;
  width: 100%;
  justify-content: center;
  grid-template-columns: clamp(300px, 26vw, 360px) minmax(0, 760px) minmax(
      0,
      1fr
    );
  /* TM_CP_GRID_3COL_V1 */
  gap: 14px;
  align-items: start;
}
.cp-col {
  display: grid;
  gap: 14px;
}

@media (max-width: 980px) {
  .cp-grid {
    grid-template-columns: 1fr;
  }
}

/* TM_CP_FB_MIDWIDTH_V1 */
/* FB-like: keep feed readable width on desktop */
.cp-right {
  width: 100%;
  max-width: 760px;
  justify-self: start;
}
@media (max-width: 980px) {
  .cp-right {
    max-width: none;
  }
}
/* /TM_CP_FB_MIDWIDTH_V1 */
/* /TM_CP_FB_GRID_CSS_V1_OVERRIDES_V1 */

/* /TM_CP_FB_GRID_CSS_V1 */

/* TM_CREATORPROFILE_EDITORS_CSS_STEP1_V1 */
.editors .editor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 12px;
}
.editor-tile {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
}
.editor-tile:hover {
  background: rgba(255, 255, 255, 0.06);
}
.editor-tile .emoji {
  font-size: 22px;
}
.editor-tile .label {
  font-weight: 700;
}
.editor-tile .small {
  font-size: 12px;
  opacity: 0.75;
}

/* TM_CP_EDITOR_CARDS_CSS_V1 */
.cp-editor-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 14px;
  margin: 12px 0 10px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  user-select: none;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.25);
}
.cp-editor-card:focus {
  outline: none;
  box-shadow:
    0 0 0 2px rgba(124, 58, 237, 0.35),
    0 18px 50px rgba(0, 0, 0, 0.25);
}
.cp-editor-card:hover {
  border-color: rgba(124, 58, 237, 0.35);
  background: rgba(255, 255, 255, 0.075);
}
.cp-editor-card__emoji {
  width: 44px;
  height: 44px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(124, 58, 237, 0.16);
  border: 1px solid rgba(124, 58, 237, 0.22);
  font-size: 18px;
  flex: 0 0 auto;
}
.cp-editor-card__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cp-editor-card__title {
  font-weight: 800;
  letter-spacing: 0.2px;
}
.cp-editor-card__sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.68);
}
.cp-editor-card__cta {
  margin-left: auto;
  opacity: 0.9;
  font-weight: 800;
  padding: 8px 10px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
}
/* TM_CP_EDITOR_CARDS_CSS_V1 END */

.cp {
  min-height: 100vh;
  position: relative;
  color: rgba(255, 255, 255, 0.92);
  background: #070812;
}

.cp-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      1200px 700px at 10% 10%,
      rgba(124, 58, 237, 0.28),
      transparent 60%
    ),
    radial-gradient(
      900px 600px at 90% 20%,
      rgba(236, 72, 153, 0.22),
      transparent 55%
    ),
    radial-gradient(
      900px 700px at 40% 110%,
      rgba(34, 197, 94, 0.12),
      transparent 55%
    ),
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 35%);
  pointer-events: none;
  filter: saturate(1.1);
}

.cp-top {
  position: sticky;
  top: 0;
  z-index: 10;
  display: grid;
  grid-template-columns: 56px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  background: rgba(8, 9, 18, 0.65);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.cp-back {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.92);
  font-size: 18px;
  cursor: pointer;
}

.cp-top-mid {
  line-height: 1.1;
}
.cp-title {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 800;
  letter-spacing: 0.2px;
}
.cp-title-emoji {
  font-size: 18px;
}
.cp-subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
}

.cp-top-actions {
  display: flex;
  gap: 10px;
}
.cp-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.92);
  cursor: pointer;
  font-size: 16px;
}

.cp-main {
  position: relative;
  padding: 10px 8px 22px;
  max-width: 860px;
  width: 100%;
  margin: 0 auto;
  display: grid;
  gap: 10px;
}

.card {
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  padding: 16px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.35);
}

.card--center {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 28px 16px;
}

.hero {
  display: grid;
  grid-template-columns: 92px 1fr 220px;
  gap: 16px;
  align-items: start;
}

@media (max-width: 920px) {
  .hero {
    grid-template-columns: 72px 1fr;
  }
  .hero-right {
    grid-column: 1 / -1;
  }
}

.avatar {
  width: 84px;
  height: 84px;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.2);
  display: grid;
  place-items: center;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.avatar-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 28px;
  background: radial-gradient(
    60px 60px at 30% 30%,
    rgba(124, 58, 237, 0.5),
    transparent 60%
  );
}

.hero-name {
  display: flex;
  gap: 10px;
  align-items: baseline;
  flex-wrap: wrap;
}
.dn {
  font-size: 22px;
  font-weight: 900;
}
.handle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

.hero-bio {
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.86);
  line-height: 1.5;
}

.hero-links {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stats {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stat-pill {
  padding: 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  font-size: 12px;
}
.stat-pill b {
  font-weight: 900;
}

.hero-right .stack {
  display: grid;
  gap: 10px;
}
.ownerHint {
  margin-top: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
}

.tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tab {
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.86);
  padding: 10px 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.tab.active {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.18);
}

.tab-emoji {
  font-size: 14px;
}
.tab-label {
  font-size: 13px;
  font-weight: 800;
}

.tab-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 12px;
}
.tab-head-title {
  font-size: 14px;
  font-weight: 900;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 980px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

.tile {
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.12);
  padding: 14px;
  cursor: pointer;
  transition:
    transform 120ms ease,
    border-color 120ms ease;
}
.tile:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.18);
}

.tile-top {
  display: flex;
  gap: 10px;
  align-items: center;
}
.tile-emoji {
  font-size: 18px;
}
.tile-title {
  font-weight: 900;
  font-size: 13px;
}

.tile-desc {
  margin-top: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.76);
  line-height: 1.45;
  min-height: 34px;
}

.tile-foot {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  font-size: 12px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.9);
}
.pill--ghost {
  background: transparent;
}
.link:hover {
  border-color: rgba(255, 255, 255, 0.2);
}

.row {
  display: flex;
  align-items: center;
}
.gap {
  gap: 10px;
  flex-wrap: wrap;
}

.btn {
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.92);
  padding: 12px 14px;
  font-weight: 900;
  cursor: pointer;
}
.btn--primary {
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.85),
    rgba(236, 72, 153, 0.7)
  );
  border-color: rgba(255, 255, 255, 0.2);
}
.btn--ghost {
  background: transparent;
}

.muted {
  color: rgba(255, 255, 255, 0.66);
}

.err-title {
  font-weight: 900;
  margin-bottom: 8px;
}
.err-msg {
  color: rgba(255, 255, 255, 0.72);
  margin-bottom: 12px;
}

.info {
  padding: 12px 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.5;
}

.empty {
  padding: 26px 10px;
  display: grid;
  justify-items: center;
  gap: 8px;
  text-align: center;
}
.empty-emoji {
  font-size: 26px;
}
.empty-title {
  font-weight: 900;
}
.empty-msg {
  color: rgba(255, 255, 255, 0.72);
  max-width: 560px;
  line-height: 1.5;
}

.spinner {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 3px solid rgba(255, 255, 255, 0.18);
  border-top-color: rgba(255, 255, 255, 0.75);
  animation: spin 900ms linear infinite;
}
.spinner.small {
  width: 18px;
  height: 18px;
  border-width: 2px;
}

.mini-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgba(255, 255, 255, 0.7);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* TM_CP_FB_HEADER_V1 */
/* TM_CP_FB_HEADER_V1_CANON_V3 */
/* FB/IG-like profile header + underline tabs (scoped to CreatorProfile) */

.card.hero {
  position: relative;
  overflow: hidden;

  /* cover occupies top, content sits under and avatar overlaps */
  padding: 178px 18px 16px;

  display: grid;
  grid-template-columns: 108px 1fr auto;
  column-gap: 16px;
  align-items: end;

  border-radius: 22px;
}

/* ensure hero inner columns sit above cover */
.card.hero .hero-left,
.card.hero .hero-mid,
.card.hero .hero-right {
  position: relative;
  z-index: 2;
  min-width: 0;
}

.card.hero .hero-left {
  margin-top: -58px;
  align-self: end;
}

.card.hero .hero-name {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
  min-width: 0;
}

.card.hero .hero-name .dn {
  font-size: 22px;
  font-weight: 1000;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.card.hero .hero-name .handle {
  font-size: 13px;
  font-weight: 900;
  opacity: 0.78;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
}

.card.hero .avatar {
  width: 96px;
  height: 96px;
  border-radius: 24px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.25);
  border: 2px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.35);
}

.card.hero .avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card.hero .hero-right .stack {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
  align-items: center;
}

.hero-cover {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 120px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background:
    radial-gradient(
      1200px 240px at 20% 10%,
      rgba(124, 58, 237, 0.55),
      transparent 60%
    ),
    radial-gradient(
      900px 200px at 80% 30%,
      rgba(236, 72, 153, 0.35),
      transparent 55%
    ),
    rgba(0, 0, 0, 0.25);
}

.hero-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(1.05) contrast(1.05);
  pointer-events: none;
}

.hero-cover__ph {
  width: 100%;
  height: 100%;
  opacity: 0.75;
  pointer-events: none;
}

@media (max-width: 920px) {
  .card.hero {
    grid-template-columns: 108px 1fr;
    grid-template-areas:
      "left mid"
      "right right";
    row-gap: 12px;
    padding: 168px 16px 14px;
    align-items: end;
  }
  .card.hero .hero-left {
    grid-area: left;
  }
  .card.hero .hero-mid {
    grid-area: mid;
  }
  .card.hero .hero-right {
    grid-area: right;
  }
  .card.hero .hero-right .stack {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .card.hero {
    grid-template-columns: 96px 1fr;
    column-gap: 12px;
    padding: 164px 14px 12px;
  }
  .card.hero .avatar {
    width: 84px;
    height: 84px;
    border-radius: 22px;
  }
  .card.hero .hero-name .dn {
    font-size: 18px;
  }
}

/* Tabs row (FB underline style) */
.tabs {
  position: sticky;
  top: 70px;
  z-index: 6;

  padding: 0;
  gap: 0;
  flex-wrap: nowrap;
  overflow-x: auto;

  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  background: rgba(0, 0, 0, 0.16);
  backdrop-filter: blur(14px);
}

.tabs::-webkit-scrollbar {
  height: 8px;
}
.tabs::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999px;
}

.tab {
  background: transparent;
  border: 0;
  border-radius: 0;
  padding: 12px 14px;
  margin: 0;
  white-space: nowrap;
  position: relative;
  color: rgba(255, 255, 255, 0.86);
}

.tab:hover {
  background: rgba(255, 255, 255, 0.04);
}

.tab.active {
  background: transparent;
  border-color: transparent;
  color: rgba(255, 255, 255, 0.96);
}

.tab.active::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 6px;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.95),
    rgba(236, 72, 153, 0.75)
  );
}

.tab-emoji {
  display: none;
}
.tab-label {
  font-weight: 900;
}

@media (max-width: 640px) {
  .tab {
    padding: 12px 12px;
  }
  .tab.active::after {
    left: 10px;
    right: 10px;
  }
}
/* /TM_CP_FB_HEADER_V1_CANON_V3 */
/* TM_CP_FB_HEADER_V1 END */

/* TM_CP_PUBLIC_GALLERY_LIGHTBOX_CSS_V1 */
.lb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(10px);
}
.lb {
  width: min(920px, 96vw);
  max-height: 90vh;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(14, 14, 22, 0.82);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
}
.lb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}
.lb-title {
  font-weight: 900;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.92);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lb-body {
  padding: 12px;
  overflow: auto;
}
.lb-body img {
  width: 100%;
  height: auto;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: block;
}
/* /TM_CP_PUBLIC_GALLERY_LIGHTBOX_CSS_V1 */

/* TM_CP_CROP_CSS_V1 */
.crop-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(10px);
}
.crop {
  width: min(980px, 96vw);
  max-height: 92vh;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(14, 14, 22, 0.86);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
}
.crop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}
.crop-title {
  font-weight: 900;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.92);
}

.crop-body {
  padding: 12px;
  display: grid;
  gap: 12px;
}
.crop-stage {
  position: relative;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.22);
  overflow: hidden;
  display: grid;
  place-items: center;
}
.crop-stage.is-avatar {
  height: min(420px, 56vh);
}
.crop-stage.is-cover {
  height: min(360px, 52vh);
}

.crop-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transform-origin: center;
}

.crop-frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.crop-stage.is-avatar .crop-frame {
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.52);
  -webkit-mask: radial-gradient(circle at center, transparent 0 46%, #000 47%);
  mask: radial-gradient(circle at center, transparent 0 46%, #000 47%);
}
.crop-stage.is-cover .crop-frame {
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.52);
  -webkit-mask: linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.crop-controls {
  display: grid;
  gap: 10px;
  padding: 10px 10px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}
/* /TM_CP_CROP_CSS_V1 */

/* === TM_CP_INSTAGRAM_SIDEBAR_V1 === */

.cp-col:first-child .card {
  background: transparent;
  border: none;
  backdrop-filter: none;
  box-shadow: none;
  padding: 10px 0;
}

.cp-col:first-child .card + .card {
  margin-top: 18px;
}

.cp-col:first-child .card h3,
.cp-col:first-child .card .card-title {
  font-size: 14px;
  opacity: 0.7;
  font-weight: 600;
}

/* === TM_CP_HERO_CLEAN_V1 === */

.hero-cover {
  height: 160px;
  border-radius: 18px;
  overflow: hidden;
}

.hero {
  gap: 14px;
}

.hero-name .dn {
  font-size: 22px;
  font-weight: 700;
}

/* === TM_CP_CARD_SOFT_V1 === */

.card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  box-shadow: none;
}

/* TM_CP_FB_LEFTPANEL_CSS_V1 */
/* Goal: FB-like sidebar cards + small photo thumbs in LEFT column (no huge gallery tiles) */
.cp-left {
  align-self: start;
}
@media (min-width: 981px) {
  .cp-left {
    position: sticky;
    top: 128px; /* below sticky topbar + tabs */
  }
}

/* left column cards look like FB: compact, stacked, clear headings */
.cp-left .card {
  padding: 14px;
}
.cp-left .tab-head {
  margin-bottom: 10px;
}
.cp-left .tab-head-title {
  font-weight: 800;
}

/* make any gallery grids inside LEFT column small thumbnails */
.cp-left .gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.cp-left .gallery-tile {
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 1 / 1;
}
.cp-left .gallery-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* prevent left sidebar media from stretching insanely */
.cp-left img {
  max-width: 100%;
  height: auto;
}

/* keep Lidé block compact */
.cp-left .people-grid,
.cp-left .friends-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
/* /TM_CP_FB_LEFTPANEL_CSS_V1 */

/* TM_CP_LEFTPANEL_FBCLEAN_V1 */
/* Fix: INSTAGRAM sidebar rules were nuking LEFT cards (transparent/borderless). Bring FB-like cards back. */
.cp-left .card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 14px;
  box-shadow: none;
  backdrop-filter: blur(10px);
}

/* Avoid double vertical spacing (cp-col grid already has gap) */
.cp-col:first-child .card + .card {
  margin-top: 0;
}

/* Make left headers consistent */
.cp-left .tab-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.cp-left .tab-head > div:first-child {
  min-width: 0;
}
.cp-left .tab-head-title {
  font-weight: 900;
  letter-spacing: 0.2px;
}

/* FB-like gallery card inside LEFT: vertical tabs, full-width buttons */
.cp-left [data-tm="cp-galleries"] .tab-head {
  flex-direction: column;
  align-items: stretch;
}
.cp-left [data-tm="cp-galleries"] .tab-head-actions {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  margin-top: 10px;
}
.cp-left [data-tm="cp-galleries"] .tab-head-actions .btn {
  width: 100%;
  justify-content: flex-start;
  text-align: left;
  padding: 10px 12px;
  border-radius: 14px;
}
.cp-left [data-tm="cp-galleries"] .tab-head-actions .btn.is-active,
.cp-left [data-tm="cp-galleries"] .tab-head-actions .btn.is-active:hover {
  border-color: rgba(124, 58, 237, 0.55);
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.16);
}

/* Gallery action row: align cleanly */
.cp-left [data-tm="cp-galleries"] .row.gap {
  margin-top: 10px !important;
  align-items: center;
}
/* /TM_CP_LEFTPANEL_FBCLEAN_V1 */

/* TM_CP_SOCIAL_PROFILE_FINAL_V1 */

@media (min-width: 981px) {
  .cp-main {
    width: min(1480px, calc(100% - 40px));
    margin: 0 auto;
  }

  .cp-grid {
    width: 100%;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 320px minmax(0, 1fr);
    grid-template-areas: "left center";
    gap: 24px;
    align-items: start;
  }

  .cp-left {
    grid-area: left;
    position: sticky;
    top: 88px;
    align-self: start;
  }

  .cp-right {
    grid-area: center;
    width: 100%;
    max-width: 980px;
    justify-self: stretch;
  }

  .cp-aside {
    display: none !important;
  }
}

@media (max-width: 980px) {
  .cp-main {
    width: min(100%, calc(100% - 24px));
    margin: 0 auto;
  }

  .cp-grid {
    grid-template-columns: 1fr !important;
    grid-template-areas:
      "center"
      "left" !important;
    gap: 18px;
  }

  .cp-left,
  .cp-right,
  .cp-aside {
    position: static !important;
    top: auto !important;
    max-width: none !important;
  }

  .cp-aside {
    display: none !important;
  }
}

.card.hero {
  position: relative;
  overflow: hidden;
  border-radius: 34px;
  padding-top: 176px;
  background:
    radial-gradient(
      1100px 280px at 8% 0%,
      rgba(124, 58, 237, 0.16),
      transparent 58%
    ),
    radial-gradient(
      920px 220px at 92% 0%,
      rgba(236, 72, 153, 0.14),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.055),
      rgba(255, 255, 255, 0.028)
    ),
    rgba(8, 10, 24, 0.74);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 36px 100px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.hero-cover {
  height: 154px;
  border-radius: 24px 24px 0 0;
  overflow: hidden;
  filter: brightness(0.88) saturate(1.08);
}

.hero-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card.hero .hero-left {
  margin-top: -54px;
}

.card.hero .avatar {
  width: 112px;
  height: 112px;
  border-radius: 30px;
  border: 2px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.42),
    0 0 0 6px rgba(8, 10, 24, 0.52);
}

.card.hero .hero-name .dn {
  font-size: 34px;
  line-height: 1.02;
  font-weight: 900;
}

.card.hero .hero-name .handle {
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.hero-bio {
  max-width: 74ch;
  font-size: 15px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.82);
}

.hero-links {
  gap: 8px;
}

.hero-links .pill {
  border-radius: 999px;
}

.hero-right,
.card.hero .hero-right,
.hero > .hero-right {
  display: none !important;
}

.stats {
  gap: 10px;
}

.stat-pill {
  border-radius: 16px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.11);
  box-shadow: none;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] {
  margin-top: 16px !important;
  gap: 10px !important;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] .btn {
  border-radius: 16px !important;
  padding: 12px 16px !important;
  background: rgba(255, 255, 255, 0.045) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] .btn--primary {
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.84),
    rgba(236, 72, 153, 0.72)
  ) !important;
  border: 0 !important;
  color: #fff !important;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(1),
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(2),
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(5) {
  display: none !important;
}

.tabs {
  top: 72px;
  border-radius: 22px;
  background: rgba(8, 10, 24, 0.56);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(18px);
}

.tab {
  border-radius: 14px;
}

.tab.active {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(124, 58, 237, 0.28);
}

.cp-left {
  gap: 16px;
}

.cp-left .card {
  border-radius: 28px;
  padding: 18px;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.022)
    ),
    rgba(9, 11, 26, 0.54) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  box-shadow:
    0 22px 50px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
}

.cp-left .tab-head {
  margin-bottom: 12px;
}

.cp-left .tab-head-title {
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.76);
}

[data-tm="cp-featured-photos"],
[data-tm="cp-people"] {
  display: none !important;
}

[data-tm="cp-intro"] .about-grid {
  gap: 10px;
}

[data-tm="cp-intro"] .about-item {
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.022);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 12px 13px;
}

[data-tm="cp-galleries"] .gallery-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

[data-tm="cp-galleries"] .gallery-tile {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(255, 255, 255, 0.02);
  min-height: 120px;
}

[data-tm="cp-galleries"] .gallery-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

[data-tm="cp-galleries"] .tab-head-actions .btn {
  border-radius: 14px;
}

[data-tm="cp-tabcontent"] {
  position: relative;
  min-width: 0;
  border-radius: 30px;
  padding: 20px;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.026)
    ),
    rgba(8, 10, 24, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 28px 76px rgba(0, 0, 0, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

[data-tm="cp-tabcontent"] > .tab-head {
  position: sticky;
  top: 0;
  z-index: 3;
  margin: -20px -20px 18px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: linear-gradient(
    180deg,
    rgba(10, 12, 28, 0.88),
    rgba(10, 12, 28, 0.66)
  );
  backdrop-filter: blur(18px);
}

[data-tm="cp-tabcontent"] > .tab-head .tab-head-title {
  font-size: 15px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.76);
}

[data-tm="cp-tabcontent"] .row.gap[style*="margin-bottom: 10px"] .btn {
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.07);
}

[data-tm="cp-tabcontent"] .row.gap[style*="margin-bottom: 10px"] .btn.active {
  background: rgba(124, 58, 237, 0.16);
  border-color: rgba(124, 58, 237, 0.3);
}

.feed {
  display: grid;
  gap: 16px;
}

.feed-card {
  position: relative;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.045),
      rgba(255, 255, 255, 0.018)
    ),
    rgba(9, 12, 28, 0.58);
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  padding: 18px 18px 16px;
  transition:
    transform 140ms ease,
    border-color 140ms ease,
    box-shadow 140ms ease;
}

.feed-card:hover {
  transform: translateY(-2px);
  border-color: rgba(124, 58, 237, 0.22);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.28),
    0 0 0 1px rgba(124, 58, 237, 0.06) inset;
}

.feed-card--pinned {
  border-color: rgba(124, 58, 237, 0.28);
  background:
    radial-gradient(
      700px 180px at 0% 0%,
      rgba(67, 97, 238, 0.08),
      transparent 55%
    ),
    radial-gradient(
      700px 180px at 100% 0%,
      rgba(236, 72, 153, 0.06),
      transparent 55%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.02)
    ),
    rgba(9, 12, 28, 0.6);
}

.feed-head,
.feed-body,
.feed-foot {
  position: relative;
  z-index: 1;
}

.feed-head {
  margin-bottom: 12px;
}

.feed-ava {
  width: 50px;
  height: 50px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  flex: 0 0 auto;
}

.feed-ava img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-ava__ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
}

.feed-name {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.feed-title {
  margin-bottom: 8px;
  font-size: 20px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.96);
}

.feed-text {
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.74;
  white-space: pre-wrap;
  font-size: 14px;
}

.feed-media {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.media-tile {
  border: 0;
  padding: 0;
  border-radius: 22px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  min-height: 220px;
}

.media-tile img {
  width: 100%;
  height: 100%;
  min-height: 220px;
  object-fit: cover;
  display: block;
}

.media-video-ph {
  min-height: 220px;
  display: grid;
  place-items: center;
  font-size: 34px;
  background:
    radial-gradient(
      220px 140px at 50% 20%,
      rgba(124, 58, 237, 0.24),
      transparent 60%
    ),
    rgba(255, 255, 255, 0.03);
}

.feed-foot {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  gap: 10px;
}

.feed-foot .btn {
  flex: 1 1 0;
  min-width: 0;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border-color: rgba(255, 255, 255, 0.08);
  padding: 10px 14px;
  box-shadow: none;
}

.grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.tile {
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.024)
    ),
    rgba(11, 14, 32, 0.48);
  padding: 16px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
}

.tile-title {
  font-size: 15px;
}

.tile-desc {
  line-height: 1.6;
  font-size: 13px;
}

.btn {
  box-shadow: none;
}

.btn--ghost {
  background: rgba(255, 255, 255, 0.016);
}

@media (max-width: 900px) {
  .feed-media {
    grid-template-columns: 1fr;
  }

  .media-tile,
  .media-tile img,
  .media-video-ph {
    min-height: 180px;
  }

  .feed-foot .btn {
    flex: 1 1 calc(50% - 10px);
  }

  .grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .card.hero {
    padding-top: 156px;
    border-radius: 28px;
  }

  .hero-cover {
    height: 132px;
  }

  .card.hero .avatar {
    width: 90px;
    height: 90px;
    border-radius: 24px;
  }

  .card.hero .hero-name .dn {
    font-size: 28px;
  }

  [data-tm="cp-tabcontent"] {
    padding: 16px;
    border-radius: 24px;
  }

  [data-tm="cp-tabcontent"] > .tab-head {
    margin: -16px -16px 14px;
    padding: 14px 16px 10px;
  }

  .cp-left .card {
    border-radius: 24px;
    padding: 16px;
  }

  .feed-card {
    padding: 14px;
    border-radius: 22px;
  }

  .feed-title {
    font-size: 17px;
  }

  .feed-text {
    font-size: 13px;
  }

  .feed-foot .btn {
    flex: 1 1 100%;
  }
}

/* /TM_CP_SOCIAL_PROFILE_FINAL_V1 */

/* TM_CP_SOCIAL_PROFILE_CLEAN_V2 */

/* ===== LAYOUT ===== */
.cp-main {
  width: min(1480px, calc(100% - 40px));
  margin: 0 auto;
}

.cp-grid {
  width: 100%;
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  grid-template-areas: "left center";
  gap: 24px;
  align-items: start;
}

.cp-left {
  grid-area: left;
  position: sticky;
  top: 88px;
  align-self: start;
  gap: 16px;
}

.cp-right {
  grid-area: center;
  width: 100%;
  max-width: 980px;
  justify-self: stretch;
  min-width: 0;
}

.cp-aside {
  display: none !important;
}

/* ===== HERO ===== */
.card.hero {
  position: relative;
  overflow: hidden;
  border-radius: 34px;
  padding-top: 176px;
  background:
    radial-gradient(
      1100px 280px at 8% 0%,
      rgba(124, 58, 237, 0.16),
      transparent 58%
    ),
    radial-gradient(
      920px 220px at 92% 0%,
      rgba(236, 72, 153, 0.14),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.055),
      rgba(255, 255, 255, 0.028)
    ),
    rgba(8, 10, 24, 0.74);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 36px 100px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.hero-cover {
  height: 154px;
  border-radius: 24px 24px 0 0;
  overflow: hidden;
  filter: brightness(0.88) saturate(1.08);
}

.hero-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card.hero .hero-left {
  margin-top: -54px;
}

.card.hero .avatar {
  width: 112px;
  height: 112px;
  border-radius: 30px;
  border: 2px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.42),
    0 0 0 6px rgba(8, 10, 24, 0.52);
}

.card.hero .hero-name .dn {
  font-size: 34px;
  line-height: 1.02;
  font-weight: 900;
}

.card.hero .hero-name .handle {
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.hero-bio {
  max-width: 74ch;
  font-size: 15px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.82);
}

.hero-links {
  gap: 8px;
}

.hero-links .pill {
  border-radius: 999px;
}

.hero-right,
.card.hero .hero-right,
.hero > .hero-right {
  display: none !important;
}

.stats {
  gap: 10px;
}

.stat-pill {
  border-radius: 16px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.11);
  box-shadow: none;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] {
  margin-top: 16px !important;
  gap: 10px !important;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] .btn {
  border-radius: 16px !important;
  padding: 12px 16px !important;
  background: rgba(255, 255, 255, 0.045) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
}

.hero-mid > .row.gap[style*="margin-top: 12px"] .btn--primary {
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.84),
    rgba(236, 72, 153, 0.72)
  ) !important;
  border: 0 !important;
  color: #fff !important;
}

/* schovej z hero řádku zbytečný bordel */
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(1),
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(2),
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn:nth-child(5) {
  display: none !important;
}

/* ===== TOP TABS ===== */
.tabs {
  top: 72px;
  border-radius: 22px;
  background: rgba(8, 10, 24, 0.56);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(18px);
}

.tab {
  border-radius: 14px;
}

.tab.active {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(124, 58, 237, 0.28);
}

/* ===== LEFT COLUMN ===== */
.cp-left .card {
  border-radius: 28px;
  padding: 18px;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.022)
    ),
    rgba(9, 11, 26, 0.54) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  box-shadow:
    0 22px 50px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
}

.cp-left .tab-head {
  margin-bottom: 12px;
}

.cp-left .tab-head-title {
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.76);
}

[data-tm="cp-featured-photos"],
[data-tm="cp-people"] {
  display: none !important;
}

[data-tm="cp-intro"] .about-grid {
  gap: 10px;
}

[data-tm="cp-intro"] .about-item {
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.022);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 12px 13px;
}

[data-tm="cp-galleries"] .gallery-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

[data-tm="cp-galleries"] .gallery-tile {
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(255, 255, 255, 0.02);
  min-height: 120px;
}

[data-tm="cp-galleries"] .gallery-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

[data-tm="cp-galleries"] .tab-head-actions .btn {
  border-radius: 14px;
}

/* ===== CENTER SHELL ===== */
[data-tm="cp-tabcontent"] {
  position: relative;
  min-width: 0;
  border-radius: 30px;
  padding: 20px;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.026)
    ),
    rgba(8, 10, 24, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 28px 76px rgba(0, 0, 0, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

[data-tm="cp-tabcontent"] > .tab-head {
  position: sticky;
  top: 0;
  z-index: 3;
  margin: -20px -20px 18px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: linear-gradient(
    180deg,
    rgba(10, 12, 28, 0.88),
    rgba(10, 12, 28, 0.66)
  );
  backdrop-filter: blur(18px);
}

[data-tm="cp-tabcontent"] > .tab-head .tab-head-title {
  font-size: 15px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.76);
}

[data-tm="cp-tabcontent"] .row.gap[style*="margin-bottom: 10px"] .btn {
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.07);
}

[data-tm="cp-tabcontent"] .row.gap[style*="margin-bottom: 10px"] .btn.active {
  background: rgba(124, 58, 237, 0.16);
  border-color: rgba(124, 58, 237, 0.3);
}

/* ===== FEED ===== */
.feed {
  display: grid;
  gap: 16px;
}

.feed-card {
  position: relative;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.045),
      rgba(255, 255, 255, 0.018)
    ),
    rgba(9, 12, 28, 0.58);
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  padding: 18px 18px 16px;
  transition:
    transform 140ms ease,
    border-color 140ms ease,
    box-shadow 140ms ease;
}

.feed-card:hover {
  transform: translateY(-2px);
  border-color: rgba(124, 58, 237, 0.22);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.28),
    0 0 0 1px rgba(124, 58, 237, 0.06) inset;
}

.feed-card--pinned {
  border-color: rgba(124, 58, 237, 0.28);
  background:
    radial-gradient(
      700px 180px at 0% 0%,
      rgba(67, 97, 238, 0.08),
      transparent 55%
    ),
    radial-gradient(
      700px 180px at 100% 0%,
      rgba(236, 72, 153, 0.06),
      transparent 55%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.02)
    ),
    rgba(9, 12, 28, 0.6);
}

.feed-head,
.feed-body,
.feed-foot {
  position: relative;
  z-index: 1;
}

.feed-head {
  margin-bottom: 12px;
}

.feed-ava {
  width: 50px;
  height: 50px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  flex: 0 0 auto;
}

.feed-ava img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-ava__ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
}

.feed-name {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.feed-title {
  margin-bottom: 8px;
  font-size: 20px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.96);
}

.feed-text {
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.74;
  white-space: pre-wrap;
  font-size: 14px;
}

.feed-media {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.media-tile {
  border: 0;
  padding: 0;
  border-radius: 22px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  min-height: 220px;
}

.media-tile img {
  width: 100%;
  height: 100%;
  min-height: 220px;
  object-fit: cover;
  display: block;
}

.media-video-ph {
  min-height: 220px;
  display: grid;
  place-items: center;
  font-size: 34px;
  background:
    radial-gradient(
      220px 140px at 50% 20%,
      rgba(124, 58, 237, 0.24),
      transparent 60%
    ),
    rgba(255, 255, 255, 0.03);
}

.feed-foot {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  gap: 10px;
}

.feed-foot .btn {
  flex: 1 1 0;
  min-width: 0;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.035);
  border-color: rgba(255, 255, 255, 0.08);
  padding: 10px 14px;
  box-shadow: none;
}

/* ===== OTHER TABS ===== */
.grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.tile {
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.024)
    ),
    rgba(11, 14, 32, 0.48);
  padding: 16px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
}

.tile-title {
  font-size: 15px;
}

.tile-desc {
  line-height: 1.6;
  font-size: 13px;
}

.btn {
  box-shadow: none;
}

.btn--ghost {
  background: rgba(255, 255, 255, 0.016);
}

/* ===== RESPONSIVE ===== */
@media (max-width: 900px) {
  .feed-media {
    grid-template-columns: 1fr;
  }

  .media-tile,
  .media-tile img,
  .media-video-ph {
    min-height: 180px;
  }

  .feed-foot .btn {
    flex: 1 1 calc(50% - 10px);
  }

  .grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .card.hero {
    padding-top: 156px;
    border-radius: 28px;
  }

  .hero-cover {
    height: 132px;
  }

  .card.hero .avatar {
    width: 90px;
    height: 90px;
    border-radius: 24px;
  }

  .card.hero .hero-name .dn {
    font-size: 28px;
  }

  [data-tm="cp-tabcontent"] {
    padding: 16px;
    border-radius: 24px;
  }

  [data-tm="cp-tabcontent"] > .tab-head {
    margin: -16px -16px 14px;
    padding: 14px 16px 10px;
  }

  .cp-left .card {
    border-radius: 24px;
    padding: 16px;
  }

  .feed-card {
    padding: 14px;
    border-radius: 22px;
  }

  .feed-title {
    font-size: 17px;
  }

  .feed-text {
    font-size: 13px;
  }

  .feed-foot .btn {
    flex: 1 1 100%;
  }
}

/* /TM_CP_SOCIAL_PROFILE_CLEAN_V2 */
/* TM_CP_SOCIAL_SAAS_PROFILE_V3_CSS */
.tabs,
.cp-aside,
[data-tm="cp-featured-photos"],
[data-tm="cp-people"] {
  display: none !important;
}

.cp-social-shell {
  width: min(1460px, calc(100% - 40px)) !important;
  margin: 18px auto 0 !important;
  display: grid !important;
  grid-template-columns: 320px minmax(0, 1fr) !important;
  gap: 24px !important;
  align-items: start !important;
}

.cp-social-rail {
  position: sticky;
  top: 92px;
  gap: 16px !important;
}

.cp-social-card,
.cp-social-shellhead,
.cp-social-shell [data-tm="cp-tabcontent"] {
  border-radius: 30px !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.022)
    ),
    rgba(9, 11, 26, 0.58) !important;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
  backdrop-filter: blur(18px);
}

.cp-social-card {
  padding: 18px !important;
}

.cp-social-profile__top {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.cp-social-profile__avatar {
  width: 84px;
  height: 84px;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.24);
}

.cp-social-profile__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cp-social-profile__avatarPh {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 28px;
  background:
    radial-gradient(
      60px 60px at 30% 30%,
      rgba(124, 58, 237, 0.45),
      transparent 65%
    ),
    rgba(255, 255, 255, 0.03);
}

.cp-social-profile__nameRow {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.cp-social-profile__name {
  font-size: 24px;
  line-height: 1.05;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.98);
}

.cp-social-profile__handle {
  margin-top: 4px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.58);
}

.cp-social-profile__bio {
  margin-top: 10px;
  line-height: 1.65;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.84);
}

.cp-social-stats {
  margin-top: 16px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.cp-social-stat {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  border-radius: 18px;
  padding: 12px 14px;
  text-align: left;
  color: inherit;
  cursor: pointer;
  box-shadow: none;
}

.cp-social-stat span {
  display: block;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.52);
  margin-bottom: 6px;
}

.cp-social-stat b {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.96);
}

.cp-social-actions {
  margin-top: 16px;
  display: grid;
  gap: 10px;
}

.cp-social-actions .btn {
  width: 100%;
  justify-content: center;
  border-radius: 18px !important;
  min-height: 46px;
}

.cp-social-card__label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: rgba(255, 255, 255, 0.48);
  margin-bottom: 12px;
}

.cp-social-navList {
  display: grid;
  gap: 10px;
}

.cp-social-navItem {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.025);
  border-radius: 18px;
  padding: 13px 14px;
  text-align: left;
  color: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
}

.cp-social-navItem.active {
  background: linear-gradient(
    135deg,
    rgba(67, 97, 238, 0.18),
    rgba(124, 58, 237, 0.18)
  );
  border-color: rgba(124, 58, 237, 0.34);
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.08);
}

.cp-social-navItem__emoji {
  font-size: 16px;
}
.cp-social-navItem__text {
  font-weight: 700;
}

.cp-social-spotlightList {
  display: grid;
  gap: 10px;
}

.cp-social-spotlightItem {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.025);
  border-radius: 20px;
  padding: 14px;
  text-align: left;
  color: inherit;
  cursor: pointer;
}

.cp-social-spotlightItem__top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.cp-social-spotlightItem__desc,
.cp-social-empty__text {
  color: rgba(255, 255, 255, 0.68);
  line-height: 1.55;
  font-size: 13px;
}

.cp-social-empty {
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 18px 16px;
  text-align: center;
  background: rgba(255, 255, 255, 0.018);
}

.cp-social-empty__emoji {
  font-size: 28px;
  margin-bottom: 8px;
}
.cp-social-empty__title {
  font-weight: 800;
  margin-bottom: 6px;
  color: rgba(255, 255, 255, 0.94);
}

.cp-social-galleryGrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.cp-social-galleryTile {
  border: 0;
  padding: 0;
  border-radius: 18px;
  overflow: hidden;
  min-height: 118px;
  background: rgba(255, 255, 255, 0.03);
  cursor: pointer;
}

.cp-social-galleryTile img {
  width: 100%;
  height: 100%;
  min-height: 118px;
  object-fit: cover;
  display: block;
}

.cp-social-shellhead {
  padding: 22px 24px !important;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 18px;
}

.cp-social-shellhead__eyebrow {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 8px;
}

.cp-social-shellhead__title {
  font-size: 32px;
  line-height: 1.02;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.98);
}

.cp-social-shellhead__meta {
  margin-top: 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.58);
}

.cp-social-shellhead__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.cp-social-shellhead__actions .btn {
  border-radius: 16px !important;
  min-height: 44px;
}

.cp-social-shell [data-tm="cp-tabcontent"] {
  padding: 22px !important;
  overflow: hidden;
}

.cp-social-shell [data-tm="cp-tabcontent"] > .tab-head {
  display: none !important;
}

.feed {
  display: grid;
  gap: 18px !important;
}

.feed-card {
  border-radius: 28px !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.022)
    ),
    rgba(10, 12, 28, 0.66) !important;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
  padding: 20px !important;
}

.feed-card--pinned {
  border-color: rgba(124, 58, 237, 0.34) !important;
  background:
    radial-gradient(
      900px 220px at 0% 0%,
      rgba(67, 97, 238, 0.1),
      transparent 55%
    ),
    radial-gradient(
      900px 220px at 100% 0%,
      rgba(236, 72, 153, 0.08),
      transparent 55%
    ),
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.06),
      rgba(255, 255, 255, 0.026)
    ),
    rgba(10, 12, 28, 0.7) !important;
}

.feed-head {
  margin-bottom: 14px !important;
}

.feed-ava {
  width: 52px !important;
  height: 52px !important;
  border-radius: 18px !important;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  flex: 0 0 auto;
}

.feed-ava img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.feed-ava__ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-weight: 900;
  background: radial-gradient(
    44px 44px at 30% 30%,
    rgba(124, 58, 237, 0.4),
    transparent 65%
  );
}

.feed-name {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.feed-title {
  margin-bottom: 10px !important;
  font-size: 18px !important;
  line-height: 1.35 !important;
  color: rgba(255, 255, 255, 0.98);
}

.feed-text {
  color: rgba(255, 255, 255, 0.84) !important;
  line-height: 1.72 !important;
  white-space: pre-wrap;
  font-size: 14px !important;
}

.feed-media {
  margin-top: 16px !important;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px !important;
}

.media-tile {
  border: 0;
  padding: 0;
  border-radius: 22px !important;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  min-height: 220px !important;
  cursor: pointer;
}

.media-tile img {
  width: 100%;
  height: 100%;
  min-height: 220px !important;
  object-fit: cover;
  display: block;
}

.media-video-ph {
  min-height: 220px !important;
  display: grid;
  place-items: center;
  font-size: 34px;
  background:
    radial-gradient(
      220px 140px at 50% 20%,
      rgba(124, 58, 237, 0.24),
      transparent 60%
    ),
    rgba(255, 255, 255, 0.03);
}

.feed-foot {
  margin-top: 16px !important;
  padding-top: 14px !important;
  border-top: 1px solid rgba(255, 255, 255, 0.08) !important;
  gap: 10px;
}

.feed-foot .btn {
  flex: 1 1 0;
  min-width: 0;
  justify-content: center;
  border-radius: 16px !important;
  padding: 10px 14px !important;
  background: rgba(255, 255, 255, 0.04) !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  box-shadow: none !important;
}

.grid {
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 14px !important;
}

.tile {
  border-radius: 24px !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.025)
    ),
    rgba(11, 14, 32, 0.48) !important;
  padding: 16px !important;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18) !important;
}

.tile-title {
  font-size: 15px !important;
}

.tile-desc {
  line-height: 1.6 !important;
  font-size: 13px !important;
}

.btn {
  box-shadow: none !important;
}
.btn--ghost {
  background: rgba(255, 255, 255, 0.02) !important;
}

@media (max-width: 1100px) {
  .cp-social-shell {
    grid-template-columns: 1fr !important;
    width: min(980px, calc(100% - 24px)) !important;
  }
  .cp-social-rail {
    position: static !important;
    top: auto !important;
  }
}

@media (max-width: 720px) {
  .cp-social-shellhead {
    flex-direction: column;
    align-items: stretch;
    padding: 18px !important;
  }

  .cp-social-shellhead__title {
    font-size: 26px;
  }

  .cp-social-shell [data-tm="cp-tabcontent"] {
    padding: 16px !important;
    border-radius: 24px !important;
  }

  .cp-social-card {
    padding: 16px !important;
    border-radius: 24px !important;
  }

  .cp-social-profile__top {
    grid-template-columns: 68px minmax(0, 1fr);
  }

  .cp-social-profile__avatar {
    width: 68px;
    height: 68px;
    border-radius: 20px;
  }

  .cp-social-stats {
    grid-template-columns: 1fr 1fr;
  }

  .feed-media {
    grid-template-columns: 1fr !important;
  }

  .media-tile,
  .media-tile img,
  .media-video-ph {
    min-height: 180px !important;
  }

  .grid {
    grid-template-columns: 1fr !important;
  }

  .feed-foot .btn {
    flex: 1 1 100%;
  }
}
/* /TM_CP_SOCIAL_SAAS_PROFILE_V3_CSS */

/* TM_CP_SOCIAL_SAAS_PROFILE_V3_VISUAL_FIX */

.cp-social-shell {
  grid-template-columns: 280px minmax(0, 1fr) !important;
  gap: 32px !important;
}

.cp-social-main {
  max-width: 820px;
}

.feed {
  gap: 28px !important;
}

.feed-card {
  padding: 26px !important;
  border-radius: 32px !important;
}

.feed-title {
  font-size: 20px !important;
}

.feed-text {
  font-size: 15px !important;
}

.feed-media {
  grid-template-columns: 1fr !important;
}

.media-tile,
.media-tile img {
  min-height: 260px !important;
}

/* odstraní dashboard feel */
.grid {
  grid-template-columns: 1fr !important;
}

.tile {
  padding: 20px !important;
  border-radius: 26px !important;
}

/* víc focus na content */
.cp-social-shellhead {
  margin-bottom: 8px;
}

/* /TM_CP_SOCIAL_SAAS_PROFILE_V3_VISUAL_FIX */

/* TM_CP_HERO_HARDREPLACE_V1 */
.hero-cover {
  position: absolute;
  inset: 0 0 auto 0;
  height: 86px !important;
  border-radius: 16px 16px 0 0 !important;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    rgba(18, 22, 42, 0.88),
    rgba(28, 18, 58, 0.72)
  );
}
.hero-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: brightness(0.86) saturate(1.04);
}
.hero-cover__ph {
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(25, 31, 61, 0.95),
    rgba(50, 24, 92, 0.78)
  );
}

.hero {
  grid-template-columns: 64px minmax(0, 1fr) 160px !important;
  gap: 10px !important;
}

.hero-left {
  position: relative;
  z-index: 2;
  margin-top: -6px;
}

.avatar {
  width: 64px !important;
  height: 64px !important;
  border-radius: 16px !important;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.26) !important;
  background: rgba(255, 255, 255, 0.04);
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.avatar-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 900;
}

.hero-mid {
  position: relative;
  z-index: 2;
  min-width: 0;
}
.hero-name {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.hero-name .dn {
  font-size: 18px !important;
  line-height: 1.04 !important;
  font-weight: 900 !important;
  color: rgba(255, 255, 255, 0.98);
}
.hero-name .handle {
  padding: 4px 8px;
  font-size: 10px !important;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.hero-bio {
  margin-top: 6px;
  max-width: 46ch;
  font-size: 11px !important;
  line-height: 1.35 !important;
  color: rgba(255, 255, 255, 0.82) !important;
}

.hero-links {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
}
.hero-links .pill {
  padding: 5px 8px !important;
  border-radius: 10px !important;
  font-size: 10px !important;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
}
.stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px !important;
  border-radius: 10px !important;
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
  font-size: 10px !important;
}
.stat-pill b {
  font-size: 11px !important;
}

.hero-mid > .row.gap[style*="margin-top: 14px"],
.hero-mid > .row.gap[style*="margin-top: 12px"] {
  gap: 6px !important;
  margin-top: 8px !important;
}
.hero-mid > .row.gap[style*="margin-top: 14px"] .btn,
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn {
  border-radius: 10px !important;
  padding: 6px 8px !important;
  font-size: 11px !important;
  min-height: auto !important;
  line-height: 1.15 !important;
  background: rgba(255, 255, 255, 0.045) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
}
.hero-mid > .row.gap[style*="margin-top: 14px"] .btn--primary,
.hero-mid > .row.gap[style*="margin-top: 12px"] .btn--primary {
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.84),
    rgba(236, 72, 153, 0.72)
  ) !important;
  border: 0 !important;
  color: #fff !important;
}

.hero-right,
.hero > .hero-right {
  display: flex !important;
  position: relative;
  z-index: 2;
}
.hero-right .stack {
  display: grid;
  gap: 6px;
  align-content: start;
}
.hero-right .btn {
  justify-content: center;
  border-radius: 10px !important;
  padding: 6px 8px !important;
  font-size: 11px !important;
}

.ownerHint {
  margin-top: 6px;
  opacity: 0.8;
  font-size: 11px !important;
}

@media (max-width: 1100px) {
  .hero {
    grid-template-columns: 64px minmax(0, 1fr) !important;
    padding: 96px 10px 10px !important;
    gap: 10px !important;
  }
  .hero-right {
    grid-column: 1 / -1;
  }
  .hero-right .stack {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .hero {
    grid-template-columns: 56px minmax(0, 1fr) !important;
    padding: 82px 8px 10px !important;
    border-radius: 14px !important;
    gap: 8px !important;
  }
  .hero-cover {
    height: 68px !important;
    border-radius: 14px 14px 0 0 !important;
  }
  .avatar {
    width: 56px !important;
    height: 56px !important;
    border-radius: 14px !important;
  }
  .hero-name .dn {
    font-size: 16px !important;
  }
  .hero-bio {
    font-size: 10px !important;
    line-height: 1.3 !important;
  }
  .stats {
    gap: 4px;
    margin-top: 6px;
  }
  .stat-pill {
    padding: 4px 7px !important;
  }
  .hero-right .stack {
    grid-template-columns: 1fr;
  }
}
/* /TM_CP_HERO_HARDREPLACE_V1 */

/* TM_CP_SOCIAL_REBUILD_V1 */
.cp-main {
  width: min(1400px, calc(100% - 28px)) !important;
  margin: 0 auto !important;
  padding: 14px 0 28px !important;
  gap: 16px !important;
}

.cpx-header {
  position: relative;
  overflow: hidden;
  padding: 0 !important;
  border-radius: 32px !important;
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.05),
      rgba(255, 255, 255, 0.025)
    ),
    rgba(8, 10, 24, 0.88) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  box-shadow:
    0 30px 90px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
}

.cpx-cover {
  position: relative;
  height: 240px;
  overflow: hidden;
  border-radius: 32px 32px 0 0;
  background: linear-gradient(
    135deg,
    rgba(29, 34, 66, 0.94),
    rgba(65, 31, 96, 0.76)
  );
}

.cpx-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: brightness(0.82) saturate(1.06);
}

.cpx-cover__ph {
  width: 100%;
  height: 100%;
  background:
    radial-gradient(
      1100px 300px at 10% 10%,
      rgba(124, 58, 237, 0.42),
      transparent 60%
    ),
    radial-gradient(
      900px 280px at 90% 0%,
      rgba(236, 72, 153, 0.22),
      transparent 58%
    ),
    linear-gradient(135deg, rgba(17, 22, 40, 0.96), rgba(51, 27, 82, 0.76));
}

.cpx-cover__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.04),
    rgba(0, 0, 0, 0.22) 48%,
    rgba(8, 10, 24, 0.88)
  );
  pointer-events: none;
}

.cpx-cover__actions {
  position: absolute;
  right: 18px;
  top: 18px;
  z-index: 2;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.cpx-header__body {
  position: relative;
  z-index: 2;
  margin-top: -56px;
  padding: 0 24px 24px;
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr) 280px;
  gap: 22px;
  align-items: end;
}

.cpx-header__avatarWrap {
  align-self: start;
}

.cpx-avatar {
  position: relative;
  width: 132px;
  height: 132px;
  border-radius: 34px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border: 3px solid rgba(255, 255, 255, 0.18);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.38),
    0 0 0 8px rgba(8, 10, 24, 0.54);
}

.cpx-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cpx-avatar__ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 42px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.96);
  background:
    radial-gradient(
      100px 100px at 30% 30%,
      rgba(124, 58, 237, 0.45),
      transparent 65%
    ),
    linear-gradient(135deg, rgba(23, 28, 54, 0.98), rgba(46, 24, 73, 0.84));
}

.cpx-avatar__edit {
  position: absolute;
  right: 8px;
  bottom: 8px;
  min-width: auto !important;
}

.cpx-header__main {
  min-width: 0;
  display: grid;
  gap: 14px;
  align-self: start;
  padding-top: 18px;
}

.cpx-identity {
  display: grid;
  gap: 8px;
}

.cpx-identity__nameRow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.cpx-identity__name {
  margin: 0;
  font-size: 34px;
  line-height: 1.04;
  font-weight: 900;
  letter-spacing: -0.02em;
  color: rgba(255, 255, 255, 0.98);
}

.cpx-identity__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cpx-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.94);
  font-size: 12px;
  font-weight: 700;
}

.cpx-chip--ghost {
  background: rgba(255, 255, 255, 0.045);
}

.cpx-bio {
  max-width: 72ch;
  color: rgba(255, 255, 255, 0.84);
  line-height: 1.6;
  font-size: 15px;
}

.cpx-links,
.cpx-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cpx-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.045);
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  font-size: 12px;
  font-weight: 700;
}

.cpx-link:hover {
  background: rgba(255, 255, 255, 0.07);
}

.cpx-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.cpx-stat {
  display: grid;
  gap: 4px;
  padding: 14px 14px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.045);
  color: rgba(255, 255, 255, 0.92);
  text-align: left;
  cursor: pointer;
}

.cpx-stat span {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.68);
}

.cpx-stat b {
  font-size: 18px;
  line-height: 1.1;
}

.cpx-header__actions {
  align-self: start;
  display: grid;
  gap: 10px;
  padding-top: 18px;
}

.cpx-ownerHint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
  padding: 2px 2px 0;
}

.cpx-about__stack {
  display: grid;
  gap: 12px;
}

.cpx-about__row {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
}

.cpx-about__row--link {
  color: rgba(255, 255, 255, 0.9);
}

.cpx-about__emoji {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
}

.cpx-about__content {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.cpx-about__content span {
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
}

.cpx-about__bio {
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.55;
  font-size: 14px;
}

.cpx-about__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cp-social-shell {
  grid-template-columns: 300px minmax(0, 1fr) !important;
  gap: 24px !important;
  align-items: start !important;
}

.cp-social-main {
  max-width: none !important;
}

.cp-social-rail {
  gap: 18px !important;
}

.cp-social-card {
  border-radius: 24px !important;
}

.cp-social-shellhead {
  margin-bottom: 10px;
}

.cp-social-shellhead__title {
  font-size: 28px !important;
  line-height: 1.06;
  font-weight: 900;
}

.feed {
  gap: 20px !important;
}

.feed-card {
  padding: 22px !important;
  border-radius: 26px !important;
}

.feed-media {
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
}

.media-tile,
.media-tile img {
  min-height: 220px !important;
}

@media (max-width: 1180px) {
  .cpx-header__body {
    grid-template-columns: 112px minmax(0, 1fr);
  }

  .cpx-header__actions {
    grid-column: 1 / -1;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding-top: 0;
  }

  .cpx-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .cp-social-shell {
    grid-template-columns: 260px minmax(0, 1fr) !important;
    gap: 20px !important;
  }
}

@media (max-width: 980px) {
  .cp-main {
    width: min(100%, calc(100% - 18px)) !important;
    padding: 10px 0 22px !important;
  }

  .cpx-cover {
    height: 210px;
    border-radius: 24px 24px 0 0;
  }

  .cpx-header {
    border-radius: 24px !important;
  }

  .cpx-header__body {
    margin-top: -44px;
    padding: 0 16px 18px;
    grid-template-columns: 100px minmax(0, 1fr);
    gap: 16px;
  }

  .cpx-avatar {
    width: 100px;
    height: 100px;
    border-radius: 28px;
  }

  .cpx-identity__name {
    font-size: 28px;
  }

  .cpx-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cpx-header__actions {
    grid-column: 1 / -1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cp-social-shell {
    grid-template-columns: 1fr !important;
    gap: 18px !important;
  }

  .cp-left {
    order: 2;
    position: static !important;
    top: auto !important;
  }

  .cp-right {
    order: 1;
    max-width: none !important;
  }

  .feed-media {
    grid-template-columns: 1fr !important;
  }
}

@media (max-width: 640px) {
  .cpx-cover {
    height: 160px;
    border-radius: 20px 20px 0 0;
  }

  .cpx-cover__actions {
    right: 10px;
    top: 10px;
  }

  .cpx-header {
    border-radius: 20px !important;
  }

  .cpx-header__body {
    margin-top: -34px;
    padding: 0 12px 14px;
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .cpx-header__avatarWrap {
    display: flex;
    justify-content: flex-start;
  }

  .cpx-avatar {
    width: 84px;
    height: 84px;
    border-radius: 22px;
    box-shadow:
      0 14px 34px rgba(0, 0, 0, 0.34),
      0 0 0 5px rgba(8, 10, 24, 0.56);
  }

  .cpx-avatar__ph {
    font-size: 30px;
  }

  .cpx-header__main {
    padding-top: 0;
    gap: 10px;
  }

  .cpx-header__actions {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .cpx-identity__name {
    font-size: 22px;
  }

  .cpx-chip,
  .cpx-link {
    padding: 7px 10px;
    font-size: 11px;
  }

  .cpx-bio {
    font-size: 13px;
    line-height: 1.5;
  }

  .cpx-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .cpx-stat {
    padding: 11px 10px;
    border-radius: 16px;
  }

  .cpx-stat b {
    font-size: 15px;
  }

  .cp-social-shellhead__title {
    font-size: 22px !important;
  }

  .feed-card {
    padding: 16px !important;
    border-radius: 20px !important;
  }

  .media-tile,
  .media-tile img {
    min-height: 180px !important;
  }
}
/* /TM_CP_SOCIAL_REBUILD_V1 */

/* TM_CP_SHELL_REBUILD_CSS_V2 */
.cp-main {
  width: min(1320px, calc(100% - 24px)) !important;
  margin: 0 auto !important;
  padding: 12px 0 28px !important;
  gap: 16px !important;
}

.nsp-profile {
  position: relative;
  overflow: hidden;
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background:
    linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.04),
      rgba(255, 255, 255, 0.02)
    ),
    rgba(7, 10, 22, 0.92);
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.nsp-cover {
  position: relative;
  height: 300px;
  overflow: hidden;
}

.nsp-cover__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: brightness(0.84) saturate(1.04);
}

.nsp-cover__ph {
  width: 100%;
  height: 100%;
  background:
    radial-gradient(
      1200px 360px at 12% 10%,
      rgba(124, 58, 237, 0.36),
      transparent 60%
    ),
    radial-gradient(
      900px 300px at 88% 0%,
      rgba(236, 72, 153, 0.18),
      transparent 58%
    ),
    linear-gradient(135deg, rgba(16, 22, 43, 0.98), rgba(43, 20, 73, 0.8));
}

.nsp-cover__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.04),
    rgba(0, 0, 0, 0.18) 50%,
    rgba(7, 10, 22, 0.92)
  );
  pointer-events: none;
}

.nsp-cover__actions {
  position: absolute;
  right: 18px;
  top: 18px;
  z-index: 2;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.nsp-profile__inner {
  position: relative;
  z-index: 2;
  margin-top: -72px;
  padding: 0 24px 22px;
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 24px;
  align-items: end;
}

.nsp-avatarWrap {
  display: flex;
  align-self: start;
}

.nsp-avatar {
  position: relative;
  width: 160px;
  height: 160px;
  border-radius: 34px;
  overflow: hidden;
  border: 4px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  box-shadow:
    0 22px 70px rgba(0, 0, 0, 0.38),
    0 0 0 8px rgba(7, 10, 22, 0.58);
}

.nsp-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.nsp-avatar__ph {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-size: 48px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.96);
  background:
    radial-gradient(
      120px 120px at 30% 30%,
      rgba(124, 58, 237, 0.45),
      transparent 65%
    ),
    linear-gradient(135deg, rgba(18, 26, 50, 0.98), rgba(46, 24, 74, 0.86));
}

.nsp-avatar__edit {
  position: absolute;
  right: 10px;
  bottom: 10px;
  min-width: auto !important;
}

.nsp-main {
  min-width: 0;
  display: grid;
  gap: 14px;
  align-self: start;
  padding-top: 20px;
}

.nsp-main__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 18px;
  align-items: start;
}

.nsp-identity {
  display: grid;
  gap: 10px;
}

.nsp-identity__nameRow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.nsp-identity__name {
  margin: 0;
  font-size: 40px;
  line-height: 1.02;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: rgba(255, 255, 255, 0.98);
}

.nsp-identity__meta,
.nsp-links,
.nsp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.nsp-pill,
.nsp-link,
.nsp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.92);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.nsp-pill--ghost,
.nsp-link {
  background: rgba(255, 255, 255, 0.035);
}

.nsp-bio {
  max-width: 76ch;
  color: rgba(255, 255, 255, 0.84);
  line-height: 1.62;
  font-size: 15px;
}

.nsp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.nsp-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.nsp-stat {
  display: grid;
  gap: 4px;
  padding: 14px 14px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.92);
  text-align: left;
  cursor: pointer;
}

.nsp-stat span {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.64);
}

.nsp-stat b {
  font-size: 18px;
  line-height: 1.1;
}

.nsp-ownerHint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.64);
}

.nsp-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}

.nsp-layout__side {
  display: grid;
  gap: 18px;
  position: sticky;
  top: 86px;
  align-self: start;
}

.nsp-layout__main {
  min-width: 0;
  display: grid;
  gap: 12px;
}

.nsp-sideCard {
  border-radius: 24px !important;
}

.nsp-sideCard__label {
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.44);
}

.nsp-about {
  display: grid;
  gap: 12px;
}

.nsp-about__row {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
}

.nsp-about__emoji {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
}

.nsp-about__content {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.nsp-about__content span {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.nsp-nav {
  display: grid;
  gap: 10px;
}

.nsp-nav__item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 0 16px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.9);
  text-align: left;
  cursor: pointer;
}

.nsp-nav__item.active {
  background: linear-gradient(
    135deg,
    rgba(124, 58, 237, 0.18),
    rgba(236, 72, 153, 0.1)
  );
  border-color: rgba(124, 58, 237, 0.34);
  box-shadow: 0 0 0 1px rgba(124, 58, 237, 0.12) inset;
}

.nsp-mainHead {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: flex-end;
  flex-wrap: wrap;
}

.nsp-mainHead__eyebrow {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.42);
}

.nsp-mainHead__title {
  font-size: 30px;
  line-height: 1.04;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.98);
}

.nsp-mainHead__meta {
  margin-top: 6px;
  color: rgba(255, 255, 255, 0.58);
  font-size: 13px;
}

.nsp-mainHead__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.feed {
  gap: 18px !important;
}

.feed-card {
  padding: 20px !important;
  border-radius: 24px !important;
}

.feed-media {
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
}

.media-tile,
.media-tile img {
  min-height: 220px !important;
}

@media (max-width: 1120px) {
  .nsp-profile__inner {
    grid-template-columns: 132px minmax(0, 1fr);
    margin-top: -58px;
  }

  .nsp-avatar {
    width: 132px;
    height: 132px;
    border-radius: 30px;
  }

  .nsp-main__top {
    grid-template-columns: 1fr;
  }

  .nsp-actions {
    justify-content: flex-start;
  }

  .nsp-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .nsp-layout {
    grid-template-columns: 1fr;
  }

  .nsp-layout__side {
    position: static;
    top: auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-self: auto;
  }
}

@media (max-width: 760px) {
  .cp-main {
    width: min(100%, calc(100% - 16px)) !important;
    padding: 10px 0 22px !important;
  }

  .nsp-cover {
    height: 220px;
  }

  .nsp-profile {
    border-radius: 22px;
  }

  .nsp-profile__inner {
    grid-template-columns: 1fr;
    margin-top: -40px;
    padding: 0 14px 16px;
    gap: 12px;
  }

  .nsp-avatar {
    width: 96px;
    height: 96px;
    border-radius: 24px;
    box-shadow:
      0 14px 38px rgba(0, 0, 0, 0.34),
      0 0 0 6px rgba(7, 10, 22, 0.56);
  }

  .nsp-avatar__ph {
    font-size: 32px;
  }

  .nsp-main {
    padding-top: 0;
    gap: 12px;
  }

  .nsp-identity__name {
    font-size: 26px;
  }

  .nsp-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .nsp-stat {
    padding: 12px 10px;
    border-radius: 16px;
  }

  .nsp-mainHead__title {
    font-size: 24px;
  }

  .nsp-layout__side {
    grid-template-columns: 1fr;
  }

  .feed-card {
    padding: 16px !important;
    border-radius: 20px !important;
  }

  .feed-media {
    grid-template-columns: 1fr !important;
  }

  .media-tile,
  .media-tile img {
    min-height: 180px !important;
  }
}
/* /TM_CP_SHELL_REBUILD_CSS_V2 */

/* === GLOBAL APP WIDTH FIX === */
.cp-main,
.nsp-profile {
  width: 100% !important;
  max-width: 1400px !important;
  margin: 0 auto !important;
}

/* odstraní ten „ostrůvek“ efekt */
.nsp-profile {
  padding: 0 16px;
}

/* cover bude větší a víc dominantní */
.nsp-cover {
  height: 360px !important;
  border-radius: 28px !important;
}

/* obsah víc roztáhnout */
.nsp-profile__inner {
  padding: 0 32px 24px !important;
}

/* grid víc „app-like“ */
.nsp-layout {
  grid-template-columns: 340px minmax(0, 1fr) !important;
  gap: 28px !important;
  margin-top: 24px !important;
}

/* sidebar víc jako panel */
.nsp-layout__side {
  background: rgba(255, 255, 255, 0.02);
  padding: 12px;
  border-radius: 20px;
}

/* hlavní content */
.nsp-layout__main {
  min-width: 0;
}
</style>
