<template>
  <div class="sp">
    <div class="sp-bg"></div>

    <div class="sp-shell">
      <aside class="sp-rail" aria-label="Social navigace">
        <button class="sp-railBtn" type="button" title="Domů" @click="goHome">
          ⌂
        </button>
        <button
          class="sp-railBtn"
          type="button"
          title="Hledat"
          @click="openSearch"
        >
          ⌕
        </button>
        <button
          class="sp-railBtn"
          type="button"
          :title="likesOnly ? 'Všechny posty' : 'Top lajky'"
          @click="openTopLikes"
        >
          ♡
        </button>
        <button
          class="sp-railBtn sp-railBtn--link"
          type="button"
          title="Galerie"
          data-tm="TM_SP_LEFT_GALLERY_BTN_V2"
          @click="openGallery"
        >
          ⎘
        </button>

        <button
          class="sp-railBtn"
          type="button"
          title="Digitální knihovna"
          @click="goToDigitalLibrary"
        >
          📚
        </button>
        <button
          class="sp-railBtn"
          type="button"
          title="Digitální prodeje"
          @click="goToDigitalSales"
        >
          💸
        </button>
        <button
          class="sp-railBtn"
          type="button"
          title="Zpráva"
          @click="openMessage"
        >
          ✉
        </button>
      </aside>

      <main class="sp-main">
        <section class="sp-profileCard">
          <div class="sp-cover">
            <button
              v-if="isOwner"
              class="sp-cover__hitbox"
              type="button"
              @click="goToCreatorSettings('cover')"
              title="Upravit úvodní fotku"
              aria-label="Upravit úvodní fotku"
            ></button>
            <img v-if="coverUrl" :src="coverUrl" alt="" class="sp-cover__img" />
            <div v-else class="sp-cover__fallback"></div>

            <div class="sp-coverStats">
              <button
                class="sp-stat sp-stat--cover"
                type="button"
                @click="setTab('posts')"
              >
                <span>Posty</span>
                <b>{{ fmt(postCount) }}</b>
              </button>
              <button
                class="sp-stat sp-stat--cover"
                type="button"
                @click="setTab('media')"
              >
                <span>Média</span>
                <b>{{ fmt(mediaCount) }}</b>
              </button>
              <button
                class="sp-stat sp-stat--cover"
                type="button"
                @click="openFollowers"
              >
                <span>Sledující</span>
                <b>{{ fmt(followerCount) }}</b>
              </button>
              <button
                class="sp-stat sp-stat--cover"
                type="button"
                @click="openFollowing"
              >
                <span>Sleduje</span>
                <b>{{ fmt(followingCount) }}</b>
              </button>
            </div>
            <button
              v-if="isOwner"
              class="sp-cover__edit"
              type="button"
              @click="goToCreatorSettings('cover')"
            >
              Změnit cover
            </button>
          </div>

          <div class="sp-profileBody">
            <div class="sp-avatarWrap">
              <button
                v-if="isOwner"
                class="sp-avatar sp-avatar--clickable"
                type="button"
                @click="goToCreatorSettings('avatar')"
                title="Upravit profilovou fotku"
              >
                <img v-if="avatarUrl" :src="avatarUrl" alt="" />
                <div v-else class="sp-avatar__fallback">
                  {{ avatarInitial }}
                </div>
              </button>

              <div v-else class="sp-avatar">
                <img v-if="avatarUrl" :src="avatarUrl" alt="" />
                <div v-else class="sp-avatar__fallback">
                  {{ avatarInitial }}
                </div>
              </div>
            </div>

            <div class="sp-profileMeta">
              <div class="sp-nameRow">
                <h1 class="sp-name">{{ displayName }}</h1>
                <span v-if="profile?.verified" class="sp-badge">✅</span>
              </div>
              <p class="sp-tagline">
                {{ profile?.tagline || "Tvůrce na Trezzo 🚀" }}
              </p>
              <!-- TM_SP_HEADER_FIX_V9 -->
              <div class="sp-headerMeta">
                <div class="sp-headerRow">
                  <div v-if="profile?.location" class="sp-metaItem">
                    <span class="sp-metaIcon">📍</span>
                    <span>{{ profile.location }}</span>
                  </div>

                  <div
                    v-if="
                      profile?.hometown &&
                      (isOwner ||
                        String(
                          profile?.hometownVisibility || '',
                        ).toUpperCase() === 'PUBLIC')
                    "
                    class="sp-metaItem"
                  >
                    <span class="sp-metaIcon">🏠</span>
                    <span>{{ profile.hometown }}</span>
                  </div>

                  <div
                    v-if="
                      birthdayText &&
                      (isOwner ||
                        String(
                          profile?.birthdayVisibility || '',
                        ).toUpperCase() === 'PUBLIC')
                    "
                    class="sp-metaItem"
                  >
                    <span class="sp-metaIcon">🎂</span>
                    <span>{{ birthdayText }}</span>
                  </div>
                </div>

                <div
                  class="sp-headerRow"
                  v-if="workItems.length || educationItems.length"
                >
                  <div
                    v-if="workItems.length"
                    class="sp-metaItem sp-metaItem--wide"
                  >
                    <span class="sp-metaIcon">💼</span>
                    <span>{{
                      [workItems[0]?.role, workItems[0]?.company]
                        .filter(Boolean)
                        .join(" — ") ||
                      workItems[0]?.company ||
                      "Práce"
                    }}</span>
                  </div>

                  <div
                    v-if="educationItems.length"
                    class="sp-metaItem sp-metaItem--wide"
                  >
                    <span class="sp-metaIcon">🎓</span>
                    <span>{{
                      [educationItems[0]?.field, educationItems[0]?.school]
                        .filter(Boolean)
                        .join(" — ") ||
                      educationItems[0]?.school ||
                      "Škola"
                    }}</span>
                  </div>
                </div>
              </div>

              <p v-if="bioText" class="sp-bio">
                {{ bioText }}
              </p>
            </div>

            <div class="sp-profileActionsWrap">
              <div class="sp-profileActions">
                <template v-if="isOwner">
                  <button
                    class="sp-btn sp-btn--primary"
                    type="button"
                    @click="goToCreatorSettingsPage"
                  >
                    Upravit profil
                  </button>
                  <button class="sp-btn" type="button" @click="goToStudio">
                    Studio
                  </button>
                  <button class="sp-btn" type="button" @click="goToMyDashboard">
                    Dashboard
                  </button>

                  <div class="sp-walletHero">
                    <button
                      class="sp-walletHero__visual"
                      type="button"
                      @click="openWallet"
                    >
                      <img
                        src="/assets/profile-wallet-hero.png"
                        alt="Moje peněženka a trezor"
                        class="sp-walletHero__img"
                      />
                    </button>

                    <div class="sp-walletHero__meta">
                      <div class="sp-walletHero__amounts">
                        <div class="sp-walletHero__pill">
                          <span>Peněženka</span>
                          <b>{{ walletMain }}</b>
                        </div>
                        <div class="sp-walletHero__pill">
                          <span>Trezor</span>
                          <b>{{ walletVault }}</b>
                        </div>
                        <div class="sp-walletHero__pill">
                          <span>Affiliate (5)</span>
                          <b>{{ walletAffiliate }}</b>
                        </div>
                      </div>

                      <div v-if="affiliateTxs.length" class="sp-headerMeta">
                        <div class="sp-headerRow">
                          <div class="sp-metaItem">
                            <span class="sp-metaIcon">🤝</span>
                            <span>Poslední affiliate provize</span>
                          </div>
                        </div>
                        <div
                          v-for="tx in affiliateTxs.slice(0, 3)"
                          :key="tx._id || tx.id || tx.createdAt || tx.orderId"
                          class="sp-headerRow"
                        >
                          <div class="sp-metaItem sp-metaItem--wide">
                            <span class="sp-metaIcon">💸</span>
                            <span>{{ affiliateTxLabel(tx) }}</span>
                          </div>
                        </div>
                      </div>

                      <div class="sp-walletHero__actions">
                        <button
                          class="sp-btn sp-btn--primary"
                          type="button"
                          @click="openWallet"
                        >
                          Otevřít peněženku
                        </button>
                        <button
                          class="sp-btn"
                          type="button"
                          @click="openWalletVault"
                        >
                          Otevřít trezor
                        </button>
                        <button class="sp-btn" type="button" @click="openMembership">Členství</button>
                        <button class="sp-btn" type="button" @click="openBilling">Fakturace</button>
                        <button class="sp-btn" type="button" @click="openPayouts">Výplaty</button>
                        <button class="sp-btn" type="button" @click="openBankDetails">Bankovní údaje</button>
                      </div>
                    </div>
                  </div>
                </template>

                <template v-else>
                  <!-- TM_SP_FRIEND_UI_BY_LINES_V1 -->
                  <button
                    class="sp-btn sp-btn--primary"
                    type="button"
                    :disabled="friendBusy"
                    @click="toggleFollow"
                  >
                    {{ profilePrimaryActionLabel }}
                  </button>
                  <button
                    v-if="showProfileDeclineAction"
                    class="sp-btn sp-btn--ghost"
                    type="button"
                    :disabled="friendBusy"
                    @click="declineProfileRelationship"
                  >
                    {{ profileSecondaryActionLabel }}
                  </button>
                  <button
                    v-else
                    class="sp-btn"
                    type="button"
                    :disabled="messageBusy"
                    @click="openMessage"
                  >
                    Zpráva
                  </button>
                </template>
              </div>
            </div>
          </div>
        </section>

        <div
          class="sp-profileExtra"
          data-tm="TM_SP_FRIENDS_ONLINE_CARD_MOUNT_V1"
        >
          <FriendsOnlineCard
            v-if="isOwner || profileFriendsCardTargetUserId"
            :target-user-id="profileFriendsCardTargetUserId"
          />
        </div>

        <!-- TM_SP_SOCIAL_LINK_CARD_V1 -->
        <section v-if="profileLinks.length" class="sp-socialLinkCard">
          <div class="sp-socialLinkCard__head">
            <div>
              <span>Propoj se</span>
              <strong>Sociální profily</strong>
            </div>
            <small>{{ profileLinks.length }}</small>
          </div>

          <div class="sp-socialLinkCard__grid">
            <a
              v-for="(lnk, i) in profileLinks"
              :key="'profile-social-card-' + i + '-' + lnk.url"
              class="sp-socialLinkCard__item"
              :class="'sp-socialLinkCard__item--' + lnk.platform"
              :href="normalizeLink(lnk.url)"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="sp-socialLinkCard__icon">{{ lnk.icon }}</span>
              <span>
                <b>{{ lnk.label }}</b>
                <em>Otevřít profil</em>
              </span>
            </a>
          </div>
        </section>
        <!-- /TM_SP_SOCIAL_LINK_CARD_V1 -->

        <SocialPersonalFolder v-if="isOwner" />

        <!-- TM_SP_MEMBERSHIP_CARD_MOUNT_V1 -->
        <SocialProfileMembershipCard
          v-if="isOwner"
          :is-owner="isOwner"
          :user-id="profileMembershipUserId"
          :profile="profile"
          :me="me"
        />
        <!-- /TM_SP_MEMBERSHIP_CARD_MOUNT_V1 -->
        <!-- TM_SP_MOBILE_RELATION_CARDS_MANUAL_V1 -->
        <div class="sp-mobileRelationCards" v-if="!isOwner">
          <button
            class="sp-mobileRelationCard sp-mobileRelationCard--primary"
            type="button"
            :disabled="friendBusy"
            @click="toggleFollow"
          >
            <div class="sp-mobileRelationCard__icon">👥</div>
            <div class="sp-mobileRelationCard__body">
              <strong>{{ profilePrimaryActionLabel }}</strong>
              <small>{{ profilePrimaryActionHint }}</small>
            </div>
          </button>

          <button
            v-if="showProfileDeclineAction"
            class="sp-mobileRelationCard sp-mobileRelationCard--danger"
            type="button"
            :disabled="friendBusy"
            @click="declineProfileRelationship"
          >
            <div class="sp-mobileRelationCard__icon">✕</div>
            <div class="sp-mobileRelationCard__body">
              <strong>{{ profileSecondaryActionLabel }}</strong>
              <small>Odmítnout příchozí žádost</small>
            </div>
          </button>

          <button
            v-else
            class="sp-mobileRelationCard"
            type="button"
            :disabled="messageBusy"
            @click="openMessage"
          >
            <div class="sp-mobileRelationCard__icon">💬</div>
            <div class="sp-mobileRelationCard__body">
              <strong>Zpráva</strong>
              <small>Napsat uživateli</small>
            </div>
          </button>
        </div>

        <section class="sp-composer" v-if="isOwner">
          <div class="sp-composer__row">
            <input
              v-model="composerText"
              class="sp-composer__input"
              type="text"
              placeholder="Co máš na mysli..."
              @keydown.enter.prevent="submitComposer"
            />
            <button
              class="sp-composer__submit"
              type="button"
              :disabled="composerBusy || !composerText.trim()"
              @click="submitComposer"
            >
              {{ composerBusy ? "..." : "Post" }}
            </button>
          </div>
        </section>

        <section class="sp-tabs">
          <button
            v-for="t in tabs"
            :key="t.key"
            class="sp-tab"
            :class="{ active: activeTab === t.key }"
            type="button"
            @click="setTab(t.key)"
          >
            <span>{{ t.label }}</span>
          </button>

          <div class="sp-tabs__tools" data-tm="TM_SP_TABS_TOOLS_V1">
            <div class="sp-searchBar" data-tm="TM_SP_SEARCH_LIKES_V2">
              <input
                ref="searchInputRef"
                v-model.trim="searchQuery"
                class="sp-searchInput"
                type="text"
                maxlength="80"
                placeholder="Hledat v příspěvcích tohoto profilu..."
              />
              <button
                v-if="searchQuery || likesOnly"
                class="sp-searchClear"
                type="button"
                @click="clearProfileFilters"
              >
                Vymazat
              </button>
            </div>

            <div class="sp-sortChips" data-tm="TM_SP_SORT_UI_V2">
              <button
                class="sp-sortChip"
                :class="{ 'is-active': sortMode === 'newest' && !likesOnly }"
                type="button"
                @click="sortMode = 'newest'"
              >
                Nejnovější
              </button>
              <button
                class="sp-sortChip"
                :class="{ 'is-active': sortMode === 'top' || likesOnly }"
                type="button"
                @click="sortMode = 'top'"
              >
                Nejvíc lajků
              </button>
            </div>
          </div>
        </section>

        <section v-if="loading" class="sp-state">Načítám profil…</section>

        <section v-else-if="error" class="sp-state sp-state--error">
          <div>{{ error }}</div>
          <button class="sp-btn" type="button" @click="refreshAll">
            Zkusit znovu
          </button>
        </section>

        <template v-else>
          <section v-if="activeTab === 'posts'" class="sp-feed">
            <article
              v-for="post in visiblePosts"
              :key="post._id || post.id || post.postId"
              class="sp-post"
            >
              <div class="sp-post__head">
                <div class="sp-post__author">
                  <div class="sp-post__avatar">
                    <img v-if="avatarUrl" :src="avatarUrl" alt="" />
                    <div v-else>{{ avatarInitial }}</div>
                  </div>

                  <div class="sp-post__meta">
                    <div class="sp-post__name">{{ displayName }}</div>
                    <div class="sp-post__sub">
                      @{{ handleText }}
                      <span v-if="fmtDate(post.createdAt || post.date)">
                        • {{ fmtDate(post.createdAt || post.date) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="sp-post__menuWrap">
                  <button
                    class="sp-post__menu"
                    type="button"
                    @click.stop="togglePostMenu(post)"
                  >
                    ⋯
                  </button>
                  <div
                    v-if="isPostMenuOpen(post)"
                    class="sp-post__menuDropdown"
                    @click.stop
                  >
                    <button
                      v-if="canManageProfilePost(post)"
                      type="button"
                      class="sp-post__menuItem"
                      @click.stop="removePost(post)"
                    >
                      🗑️ Smazat
                    </button>
                    <button
                      v-else
                      type="button"
                      class="sp-post__menuItem"
                      @click.stop="
                        notifyProfileToast('Nahlášení dopojíme v dalším kroku.')
                      "
                    >
                      🚩 Nahlásit
                    </button>
                  </div>
                </div>
              </div>
              <div v-if="shouldShowPostBody(post)" class="sp-post__body">
                {{ postText(post) }}
              </div>

              <!-- TM_SOCIALPROFILE_EXTERNAL_POST_CARD_V1 -->
              <button
                v-if="getExternalPreview(post) && !isDigitalPost(post)"
                class="sp-post__linkCard"
                type="button"
                @click="openPostTarget(post)"
              >
                <img
                  v-if="getExternalPreview(post)?.image"
                  :src="getExternalPreview(post).image"
                  alt=""
                  class="sp-post__linkImage"
                />
                <div class="sp-post__linkContent">
                  <div class="sp-post__linkTitle">
                    {{ getExternalPreview(post).title }}
                  </div>
                  <div
                    v-if="getExternalPreview(post)?.description"
                    class="sp-post__linkDesc"
                  >
                    {{ getExternalPreview(post).description }}
                  </div>
                  <div class="sp-post__linkUrl">
                    {{ getExternalPreviewHost(post) }}
                  </div>
                </div>
              </button>

              <!-- TM_SOCIALPROFILE_DIGITAL_RENDER_CARD_V1 -->
              <div v-if="isDigitalPost(post)" class="sp-post__digitalCard">
                <button
                  v-if="digitalPostCoverUrl(post)"
                  class="sp-post__digitalCover"
                  type="button"
                  @click="openPostTarget(post)"
                >
                  <img :src="digitalPostCoverUrl(post)" alt="" />
                </button>

                <div class="sp-post__digitalContent">
                  <div class="sp-post__digitalBadge">📦 Digitální produkt</div>
                  <div class="sp-post__digitalMeta">
                    <span v-if="getDigitalPostSlug(post)"
                      >Slug: {{ getDigitalPostSlug(post) }}</span
                    >
                    <span v-else-if="getDigitalPostId(post)"
                      >ID: {{ getDigitalPostId(post) }}</span
                    >
                    <span v-else>Produkt sdílený z profilu</span>
                  </div>
                  <button
                    class="sp-post__digitalBtn"
                    type="button"
                    @click="openPostTarget(post)"
                  >
                    Otevřít produkt
                  </button>
                </div>
              </div>

              <div
                v-if="safePostMedia(post).length"
                class="sp-post__mediaGrid"
                :class="{
                  'is-single': safePostMedia(post).length === 1,
                  'is-double': safePostMedia(post).length === 2,
                }"
              >
                <button
                  v-for="(m, i) in safePostMedia(post).slice(0, 4)"
                  :key="String(i) + String(m?.url || m?.src || '')"
                  class="sp-post__mediaTile"
                  type="button"
                  @click="openLightbox(m)"
                >
                  <template v-if="mediaKind(m) === 'video'">
                    <video
                      :src="mediaUrl(m)"
                      muted
                      playsinline
                      preload="metadata"
                      controls
                    ></video>
                  </template>
                  <img v-else :src="mediaUrl(m)" alt="" />
                </button>
              </div>

              <div class="sp-post__actions">
                <button class="sp-action" type="button" @click="likePost(post)">
                  {{ post.liked ? "❤️" : "♡" }}
                  {{ fmt((post.likesCount ?? post.likes) || 0) }}
                </button>
                <button
                  class="sp-action"
                  type="button"
                  @click="commentPost(post)"
                >
                  💬 {{ fmt(post.comments || post.commentCount || 0) }}
                </button>
                <button
                  class="sp-action"
                  type="button"
                  @click="sharePost(post)"
                >
                  ↗ Sdílet
                </button>
              </div>
            </article>

            <div v-if="!visiblePosts.length" class="sp-empty">
              Zatím žádné příspěvky.
            </div>
          </section>

          <section v-else-if="activeTab === 'media'" class="sp-mediaWall">
            <button
              v-for="(m, i) in mediaItems"
              :key="String(i) + String(m?.url || m?.src || '')"
              class="sp-mediaWall__tile"
              type="button"
              @click="openLightbox(m)"
            >
              <template v-if="mediaKind(m) === 'video'">
                <video
                  :src="mediaUrl(m)"
                  muted
                  playsinline
                  preload="metadata"
                  controls
                ></video>
              </template>
              <img v-else :src="mediaUrl(m)" alt="" />
            </button>

            <div v-if="!mediaItems.length" class="sp-empty">
              Zatím žádná média.
            </div>
          </section>
          <section v-else-if="activeTab === 'about'" class="sp-aboutCard">
            <div class="sp-aboutLine">
              <span>Jméno</span>
              <b>{{ displayName }}</b>
            </div>

            <div
              class="sp-aboutLine"
              v-if="profile?.firstName || profile?.lastName"
            >
              <span>Celé jméno</span>
              <b>{{
                [profile?.firstName, profile?.lastName]
                  .filter(Boolean)
                  .join(" ")
              }}</b>
            </div>

            <div class="sp-aboutLine">
              <span>Handle</span>
              <b>@{{ handleText }}</b>
            </div>

            <div class="sp-aboutLine sp-aboutLine--stack" v-if="bioText">
              <span>O sobě</span>
              <b class="sp-aboutText">{{ bioText }}</b>
            </div>

            <div
              class="sp-aboutLine"
              v-if="profile?.location || profile?.city || profile?.country"
            >
              <span>Lokalita</span>
              <b>{{
                profile?.location ||
                [profile?.city, profile?.country].filter(Boolean).join(", ")
              }}</b>
            </div>

            <div
              class="sp-aboutLine"
              v-if="
                profile?.hometown &&
                (isOwner ||
                  String(profile?.hometownVisibility || '').toUpperCase() ===
                    'PUBLIC')
              "
            >
              <span>Pochází z</span>
              <b>{{ profile?.hometown }}</b>
            </div>

            <div
              class="sp-aboutLine"
              v-if="
                birthdayText &&
                (isOwner ||
                  String(profile?.birthdayVisibility || '').toUpperCase() ===
                    'PUBLIC')
              "
            >
              <span>Narození</span>
              <b>{{ birthdayText }}</b>
            </div>

            <div
              class="sp-aboutLine"
              v-if="
                profile?.birthYear &&
                (isOwner ||
                  String(profile?.birthYearVisibility || '').toUpperCase() ===
                    'PUBLIC')
              "
            >
              <span>Rok narození</span>
              <b>{{ profile?.birthYear }}</b>
            </div>

            <!-- TM_SP_EXTERNAL_LINKS_UI_V1 -->
            <div
              class="sp-aboutLine sp-aboutLine--stack sp-aboutLine--links"
              v-if="profileLinks.length"
            >
              <span>Odkazy</span>
              <div class="sp-linkChips">
                <a
                  v-for="(lnk, i) in profileLinks"
                  :key="'profile-link-' + i + '-' + lnk.url"
                  class="sp-linkChip"
                  :class="'sp-linkChip--' + lnk.platform"
                  :href="normalizeLink(lnk.url)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span class="sp-linkChip__icon">{{ lnk.icon }}</span>
                  <span class="sp-linkChip__text">{{ lnk.label }}</span>
                </a>
              </div>
            </div>
            <!-- /TM_SP_EXTERNAL_LINKS_UI_V1 -->

            <div
              class="sp-aboutLine"
              v-if="
                profile?.emailPublic &&
                (isOwner ||
                  String(profile?.emailVisibility || '').toUpperCase() ===
                    'PUBLIC')
              "
            >
              <span>E-mail</span>
              <a :href="'mailto:' + profile.emailPublic">
                {{ profile.emailPublic }}
              </a>
            </div>

            <div
              class="sp-aboutLine"
              v-if="
                profile?.phonePublic &&
                (isOwner ||
                  String(profile?.phoneVisibility || '').toUpperCase() ===
                    'PUBLIC')
              "
            >
              <span>Telefon</span>
              <a :href="'tel:' + profile.phonePublic">
                {{ profile.phonePublic }}
              </a>
            </div>

            <div
              class="sp-aboutLine sp-aboutLine--stack"
              v-if="
                Array.isArray(profile?.categories) && profile.categories.length
              "
            >
              <span>Kategorie</span>
              <b class="sp-aboutText">{{
                profile.categories.filter(Boolean).join(" · ")
              }}</b>
            </div>

            <template v-if="educationItems.length">
              <div
                class="sp-aboutLine sp-aboutLine--stack"
                v-for="(edu, i) in educationItems"
                :key="'edu-' + (edu?.id || i)"
              >
                <span>{{ i === 0 ? "Škola" : "Škola " + (i + 1) }}</span>
                <div class="sp-aboutGroup">
                  <b>{{ edu?.school || "—" }}</b>
                  <div
                    v-if="
                      edu?.field ||
                      edu?.from ||
                      edu?.to ||
                      edu?.current ||
                      edu?.note
                    "
                    class="sp-aboutMeta"
                  >
                    {{
                      [
                        edu?.field,
                        edu?.from,
                        edu?.current ? "současnost" : edu?.to,
                        edu?.note,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    }}
                  </div>
                </div>
              </div>
            </template>

            <template v-if="workItems.length">
              <div
                class="sp-aboutLine sp-aboutLine--stack"
                v-for="(job, i) in workItems"
                :key="'work-' + (job?.id || i)"
              >
                <span>{{ i === 0 ? "Práce" : "Práce " + (i + 1) }}</span>
                <div class="sp-aboutGroup">
                  <b>{{ job?.role || job?.title || "—" }}</b>
                  <div
                    v-if="
                      job?.company ||
                      job?.from ||
                      job?.to ||
                      job?.current ||
                      job?.note
                    "
                    class="sp-aboutMeta"
                  >
                    {{
                      [
                        job?.company,
                        job?.from,
                        job?.current ? "současnost" : job?.to,
                        job?.note,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    }}
                  </div>
                </div>
              </div>
            </template>

            <!-- TM_SP_EXTERNAL_LINKS_UI_V1: old plain socialLinks render replaced by profileLinks chips above -->
          </section>
        </template>
      </main>
    </div>
    <div v-if="lightboxOpen" class="sp-lightbox" @click.self="closeLightbox">
      <button class="sp-lightbox__close" type="button" @click="closeLightbox">
        ✕
      </button>
      <img :src="lightboxUrl" alt="" class="sp-lightbox__img" />
    </div>
  </div>
</template>

<script setup>
import FriendsOnlineCard from "@/components/social/FriendsOnlineCard.vue";
import SocialPersonalFolder from "@/components/social/SocialPersonalFolder.vue";
import SocialProfileMembershipCard from "@/components/social/profile/SocialProfileMembershipCard.vue";
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

const props = defineProps({ handle: { type: String, default: "" } });

const router = useRouter();
const route = useRoute();

const loading = ref(true);
const error = ref("");
const profile = ref(null);
const me = ref(null);
const posts = ref([]);
const suggestions = ref([]);
const activeTab = ref("posts");
const searchQuery = ref("");
const searchInputRef = ref(null);
const likesOnly = ref(false);
const sortMode = ref("newest");

const composerText = ref("");
const composerBusy = ref(false);
const messageBusy = ref(false);
const friendBusy = ref(false);

const lightboxOpen = ref(false);
const lightboxUrl = ref("");

const walletMain = ref("0 Kč");
const walletVault = ref("0 Kč");
const walletAffiliate = ref("0 Kč");
const affiliateTxs = ref([]);


function walletNum(v) {
  const n = Number(v || 0);
  return Number.isFinite(n) ? n : 0;
}

function walletFmt(amount, currency = "CZK") {
  const cur = String(currency || "CZK").toUpperCase();
  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: 2,
    }).format(walletNum(amount));
  } catch {
    return `${walletNum(amount).toFixed(2)} ${cur}`;
  }
}

function walletPickDisplay(list, fallbackCurrency = "CZK") {
  if (!Array.isArray(list) || !list.length) {
    return walletFmt(0, fallbackCurrency);
  }
  const preferred = list.find((row) => walletNum(row?.amount) > 0) || list[0];
  return walletFmt(
    preferred?.amount || 0,
    preferred?.currency || fallbackCurrency,
  );
}

function walletHistoryItems(payload) {
  const dto = payload?.data || payload || {};
  const rows = Array.isArray(dto?.items)
    ? dto.items
    : Array.isArray(dto?.history)
      ? dto.history
      : Array.isArray(dto?.transactions)
        ? dto.transactions
        : Array.isArray(payload?.history)
          ? payload.history
          : Array.isArray(payload?.transactions)
            ? payload.transactions
            : [];

  return rows.map((tx) => ({
    ...tx,
    category: tx?.category || tx?.meta?.category || tx?.type || "",
  }));
}

function walletDateText(v) {
  if (!v) return "";
  try {
    return new Intl.DateTimeFormat("cs-CZ", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(v));
  } catch {
    return "";
  }
}

function affiliateTxLabel(tx) {
  const amount = walletFmt(tx?.amount || 0, tx?.currency || "CZK");
  const when = walletDateText(tx?.createdAt || tx?.date || tx?.updatedAt);
  const desc = String(tx?.description || "Affiliate provize").trim();
  return [amount, when, desc].filter(Boolean).join(" · ");
}

function openWallet() {
  router.push("/ucet/penezenka?tab=main").catch(() => {});
}

function openWalletVault() {
  router.push("/ucet/penezenka?tab=vault").catch(() => {});
}

function openMembership() {
  router.push("/clenstvi").catch(() => {});
}

function openBilling() {
  router.push("/ucet/fakturace").catch(() => {});
}

function openPayouts() {
  router.push("/ucet/penezenka?tab=payout").catch(() => {});
}

function openBankDetails() {
  router.push("/ucet/penezenka?tab=settings").catch(() => {});
}

async function loadWallet() {
  if (!isOwner.value) {
    walletMain.value = "0 Kč";
    walletVault.value = "0 Kč";
    walletAffiliate.value = "0 Kč";
    affiliateTxs.value = [];
    return;
  }

  try {
    const [walletRes, vaultRes, historyRes] = await Promise.all([
      apiJson("/wallet/me"),
      apiJson("/wallet/vault"),
      apiJson("/wallet/me/history?category=affiliate_commission&limit=5"),
    ]);

    const walletDto =
      walletRes?.wallet ||
      walletRes?.data?.wallet ||
      walletRes?.data ||
      walletRes ||
      {};

    const walletBalances = Array.isArray(walletDto?.balances)
      ? walletDto.balances
      : [];

    walletMain.value = walletPickDisplay(
      walletBalances,
      walletDto?.defaultCurrency || "CZK",
    );

    const vaultSummary =
      vaultRes?.summary ||
      vaultRes?.data?.summary ||
      vaultRes?.data ||
      vaultRes ||
      {};

    const vaultBalances = Array.isArray(vaultSummary?.balances)
      ? vaultSummary.balances
      : Array.isArray(vaultSummary?.vaults)
        ? vaultSummary.vaults.map((row) => ({
            currency: row?.currency,
            amount: row?.availableBalance ?? row?.balance ?? row?.amount ?? 0,
          }))
        : [];

    walletVault.value = walletPickDisplay(
      vaultBalances,
      walletDto?.defaultCurrency || "CZK",
    );

    const items = walletHistoryItems(historyRes).filter(
      (tx) => String(tx?.category || "") === "affiliate_commission",
    );
    affiliateTxs.value = items;

    const affiliateCurrency =
      items.find((tx) => String(tx?.currency || "").trim())?.currency ||
      walletDto?.defaultCurrency ||
      "CZK";

    const affiliateTotal = items.reduce(
      (sum, tx) => sum + walletNum(tx?.amount),
      0,
    );

    walletAffiliate.value = walletFmt(affiliateTotal, affiliateCurrency);
  } catch (e) {
    console.error("wallet load error", e);
    walletMain.value = "0 Kč";
    walletVault.value = "0 Kč";
    walletAffiliate.value = "0 Kč";
    affiliateTxs.value = [];
  }
}

const tabs = [
  { key: "posts", label: "Příspěvky" },
  { key: "media", label: "Média" },
  { key: "about", label: "O profilu" },
];

const trendingTags = ref(["#trezzo", "#marketplace", "#creator", "#social"]);

const handleParam = computed(() => {
  try {
    const fromProps = props && props.handle ? String(props.handle) : "";
    const fromRoute =
      route && route.params && route.params.handle
        ? String(route.params.handle)
        : "";
    const q = route && route.query ? route.query : {};
    const fromQuery =
      q && (q.handle || q.h || q.u || q.user)
        ? String(q.handle || q.h || q.u || q.user)
        : "";
    const fromPath =
      String(route && route.path ? route.path : "")
        .split("/")
        .filter(Boolean)
        .slice(-1)[0] || "";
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
  return String(h || "")
    .replace(/^@/, "")
    .trim();
});

async function ensureMeAliasRedirect() {
  const raw = String(handleParam.value || "").trim();
  if (raw !== "__me") return "";

  try {
    loading.value = true;
  } catch {}
  try {
    error.value = "";
  } catch {}
  try {
    profile.value = {};
  } catch {}
  try {
    me.value = { user: null, creator: null, _raw: null };
  } catch {}

  try {
    if (typeof loadMe === "function") await loadMe();
  } catch {}

  const h = normalizeHandleValue(meHandle.value);
  if (!h) return "";

  try {
    await router.replace({
      path: `/u/${encodeURIComponent(h)}`,
      query: route.query,
    });
  } catch {}

  return h;
}

const profileMembershipUserId = computed(() =>
  String(
    me.value?.user?.id ||
      me.value?.user?._id ||
      me.value?.userId ||
      profile.value?.userId ||
      profile.value?.ownerUserId ||
      "",
  ),
);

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

const coverUrl = computed(() => {
  const p = profile.value || {};
  return normalizeAssetUrl(
    p.bannerUrl || p.banner || p.coverUrl || p.cover || "",
  );
});

const avatarUrl = computed(() => {
  const p = profile.value || {};
  return normalizeAssetUrl(p.avatarUrl || p.avatar || p.photoUrl || "");
});

const displayName = computed(() => {
  const p = profile.value || {};
  return p.displayName || p.name || p.fullName || "Trezzo User";
});

const handleText = computed(() => {
  const p = profile.value || {};
  if (normalizeHandleValue(handleParam.value) === "__me") {
    return normalizeHandleValue(
      meHandle.value ||
        p.handle ||
        p.slug ||
        me.value?.user?.handle ||
        me.value?.user?.slug ||
        "trezzo",
    );
  }
  return normalizeHandleValue(p.handle || p.slug || "trezzo");
});

const resolvedPublicHandle = computed(() => {
  const p = profile.value || {};
  const raw =
    normalizeHandleValue(handleParam.value) === "__me"
      ? normalizeHandleValue(meHandle.value || p.handle || p.slug || "")
      : normalizeHandleValue(handleParam.value || p.handle || p.slug || "");
  return raw;
});

const galleryHref = computed(() => {
  const h = String(
    resolvedPublicHandle?.value ||
      handleParam?.value ||
      profile.value?.handle ||
      profile.value?.slug ||
      handleText?.value ||
      "",
  )
    .replace(/^@/, "")
    .trim();

  return h ? `/u/${encodeURIComponent(h)}/gallery` : "#";
});

const bioText = computed(() => {
  const p = profile.value || {};
  return String(p.bio || "").trim();
});

const birthdayText = computed(() => {
  const p = profile.value || {};
  const dd = String(p.birthDay || "").trim();
  const mm = String(p.birthMonth || "").trim();
  const yy = String(p.birthYear || "").trim();
  return [dd, mm, yy].filter(Boolean).join(". ");
});

const educationItems = computed(() => {
  const p = profile.value || {};
  return Array.isArray(p.education) ? p.education : [];
});

const workItems = computed(() => {
  const p = profile.value || {};
  if (Array.isArray(p.jobs)) return p.jobs;
  if (Array.isArray(p.work)) return p.work;
  return [];
});

const socialLinks = computed(() => {
  const p = profile.value || {};
  if (Array.isArray(p.socialLinks)) return p.socialLinks;
  if (Array.isArray(p.links)) return p.links;
  return [];
});

// TM_SP_EXTERNAL_LINKS_UI_V1
function profileLinkPlatform(raw = "") {
  const u = String(raw || "")
    .trim()
    .toLowerCase();

  if (u.includes("instagram.com")) {
    return { platform: "instagram", label: "Instagram", icon: "◎" };
  }
  if (u.includes("facebook.com") || u.includes("fb.com")) {
    return { platform: "facebook", label: "Facebook", icon: "f" };
  }
  if (u.includes("youtube.com") || u.includes("youtu.be")) {
    return { platform: "youtube", label: "YouTube", icon: "▶" };
  }
  if (u.includes("tiktok.com")) {
    return { platform: "tiktok", label: "TikTok", icon: "♪" };
  }
  if (u.includes("threads.net")) {
    return { platform: "threads", label: "Threads", icon: "@" };
  }
  if (u.includes("twitter.com") || u.includes("x.com")) {
    return { platform: "x", label: "X", icon: "𝕏" };
  }

  return { platform: "web", label: "Web", icon: "↗" };
}

const profileLinks = computed(() => {
  const p = profile.value || {};
  const raw = [];

  if (String(p.website || "").trim()) raw.push(p.website);

  for (const x of socialLinks.value || []) {
    const value =
      typeof x === "string"
        ? x
        : x?.url || x?.href || x?.link || x?.value || x?.website || "";
    if (String(value || "").trim()) raw.push(value);
  }

  const seen = new Set();
  return raw
    .map((x) => String(x || "").trim())
    .filter(Boolean)
    .filter((x) => {
      const key = normalizeLink(x).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12)
    .map((url) => ({ url, ...profileLinkPlatform(url) }));
});
// /TM_SP_EXTERNAL_LINKS_UI_V1

const avatarInitial = computed(() => {
  const x = String(displayName.value || "T").trim();
  return x ? x.slice(0, 1).toUpperCase() : "T";
});

const followerCount = computed(() => {
  const p = profile.value || {};
  const s = p.stats || {};
  return s.followers ?? p.followersCount ?? p.followers ?? 0;
});

const followingCount = computed(() => {
  const p = profile.value || {};
  const s = p.stats || {};
  return s.following ?? p.followingCount ?? p.following ?? 0;
});

const postCount = computed(() => {
  const p = profile.value || {};
  const s = p.stats || {};
  return s.posts ?? p.postsCount ?? posts.value.length ?? 0;
});

const mediaItems = computed(() => {
  const out = [];
  for (const post of Array.isArray(posts.value) ? posts.value : []) {
    if (Array.isArray(post?.media)) {
      for (const m of post.media) out.push(m);
    }
  }
  return out;
});

const mediaCount = computed(() => mediaItems.value.length);

const filteredPosts = computed(() =>
  Array.isArray(posts.value) ? posts.value : [],
);

const visiblePosts = computed(() => {
  let list = Array.isArray(filteredPosts.value) ? [...filteredPosts.value] : [];
  const q = String(searchQuery.value || "")
    .trim()
    .toLowerCase();

  if (q) {
    list = list.filter((post) => {
      const mediaText = Array.isArray(post?.media)
        ? post.media
            .map((m) => [m?.caption, m?.alt, m?.name].filter(Boolean).join(" "))
            .join(" ")
        : "";

      const haystack = [
        post?.caption,
        post?.text,
        post?.body,
        post?.title,
        mediaText,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }

  if (likesOnly.value) {
    list = list.filter(
      (post) => Number(post?.likesCount ?? post?.likes ?? 0) > 0,
    );
  }

  if (likesOnly.value || sortMode.value === "top") {
    list = [...list].sort(
      (a, b) =>
        Number(b?.likesCount ?? b?.likes ?? 0) -
        Number(a?.likesCount ?? a?.likes ?? 0),
    );
  } else {
    list = [...list].sort((a, b) => {
      const ta = new Date(a?.createdAt || a?.date || 0).getTime() || 0;
      const tb = new Date(b?.createdAt || b?.date || 0).getTime() || 0;
      return tb - ta;
    });
  }

  return list;
});

function normalizeRelationshipState(raw) {
  const state = String(raw || "")
    .trim()
    .toLowerCase();
  if (!state || state === "none" || state === "null" || state === "undefined")
    return "none";
  if (state === "pending" || state === "sent" || state === "request_sent")
    return "outgoing";
  if (state === "requested" || state === "outgoing") return "outgoing";
  if (
    state === "incoming" ||
    state === "received" ||
    state === "request_received"
  )
    return "incoming";
  if (state === "accepted" || state === "friend" || state === "friends")
    return "friends";
  if (state === "following") return "following";
  return state;
}

function getProfileRelationshipRawState() {
  return (
    profile.value?.friendshipState ||
    profile.value?.followState ||
    profile.value?.relationshipState ||
    profile.value?.friendState ||
    ""
  );
}

function getProfileRelationshipTargetUserId() {
  const p = profile.value || {};
  const routeUid = String(route?.query?.uid || "").trim();
  const meId = String(
    me.value?._id || me.value?.id || me.value?.userId || "",
  ).trim();
  const candidates = [
    routeUid,
    p.userId,
    p.ownerUserId,
    p.accountUserId,
    p.profileUserId,
    p.id,
    p._id,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    if (!candidate) continue;
    if (meId && candidate === meId) continue;
    return candidate;
  }
  return "";
}

function applyProfileRelationshipState(nextState) {
  if (!profile.value) return;
  const normalized = normalizeRelationshipState(nextState);
  profile.value = {
    ...profile.value,
    friendshipState: normalized,
    followState: normalized,
  };
}

const followLabel = computed(() => {
  const state = normalizeRelationshipState(getProfileRelationshipRawState());
  if (state === "following" || state === "friends") return "Sleduješ";
  if (state === "outgoing") return "Odesláno";
  return "Sledovat";
});

// TM_SP_PROFILE_RELATIONSHIP_STATE_V4
const relationshipState = computed(() =>
  normalizeRelationshipState(getProfileRelationshipRawState()),
);

const profilePrimaryActionLabel = computed(() => {
  const state = relationshipState.value;
  if (state === "incoming") return "Přijmout";
  if (state === "outgoing" || state === "requested") return "Zrušit žádost";
  if (state === "friends" || state === "following") return "✅ Jste přátelé";
  return "Přidat do přátel";
});

const profilePrimaryActionHint = computed(() => {
  const state = relationshipState.value;
  if (state === "friends" || state === "following") {
    return "Kliknutím odebereš z přátel";
  }
  if (state === "incoming") {
    return "Přijmout příchozí žádost";
  }
  if (state === "outgoing" || state === "requested") {
    return "Zrušit odeslanou žádost";
  }
  return "Správa vztahu s uživatelem";
});

const profileSecondaryActionLabel = computed(() => {
  if (relationshipState.value === "incoming") return "Odmítnout";
  return "Zpráva";
});

const showProfileDeclineAction = computed(
  () => relationshipState.value === "incoming",
);

const profileFriendsCardTargetUserId = computed(() => {
  if (isOwner.value) return "";
  return String(getProfileRelationshipTargetUserId() || "").trim();
});

function fmt(n) {
  const x = Number(n || 0);
  if (!Number.isFinite(x)) return "0";
  return new Intl.NumberFormat("cs-CZ").format(x);
}

function fmtDate(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" }).format(d);
  } catch {
    return "";
  }
}

function normalizeAssetUrl(u) {
  const s = String(u || "").trim();
  if (!s) return "";
  if (/^data:/i.test(s)) return s;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/")) return s;
  return `/${s}`;
}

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
  return s.length > 28 ? `${s.slice(0, 28)}…` : s;
}

function mediaKind(m) {
  try {
    const kind = String(m?.kind || m?.type || "")
      .trim()
      .toLowerCase();
    const src = String(
      typeof m === "string"
        ? m
        : m?.url ||
            m?.src ||
            m?.fileUrl ||
            m?.mediaUrl ||
            m?.path ||
            m?.href ||
            "",
    )
      .trim()
      .toLowerCase();
    if (
      kind === "video" ||
      src.includes(".mp4") ||
      src.includes(".webm") ||
      src.includes(".ogg") ||
      src.includes(".mov") ||
      src.includes("video")
    ) {
      return "video";
    }
  } catch {}
  return "image";
}

function mediaUrl(m) {
  try {
    if (typeof m === "string") return normalizeAssetUrl(String(m).trim());
    return normalizeAssetUrl(
      m?.url ||
        m?.src ||
        m?.fileUrl ||
        m?.mediaUrl ||
        m?.path ||
        m?.href ||
        m?.thumbUrl ||
        m?.previewUrl ||
        "",
    );
  } catch {}
  return "";
}

// TM_SOCIALPROFILE_DIGITAL_RENDER_V1
function isUnsafeDigitalImageUrl(url) {
  const s = String(url || "").trim().toLowerCase();
  return !s || s.includes("/canvas/ebook") || s.includes(".html") || s.includes(".htm");
}

function digitalPostCoverUrl(post) {
  try {
    const candidates = [
      post?.coverUrl,
      post?.coverImage,
      post?.coverImageUrl,
      post?.imageUrl,
      post?.thumbnailUrl,
      post?.previewUrl,
      post?.target?.coverUrl,
      post?.target?.coverImage,
      post?.target?.coverImageUrl,
      post?.target?.imageUrl,
      post?.target?.thumbnailUrl,
      post?.target?.previewUrl,
      post?.meta?.coverUrl,
      post?.meta?.coverImage,
      post?.meta?.coverImageUrl,
      post?.meta?.imageUrl,
      post?.meta?.thumbnailUrl,
      post?.meta?.previewUrl,
    ];

    for (const c of candidates) {
      const url = String(c || "").trim();
      if (url && !isUnsafeDigitalImageUrl(url)) return normalizeAssetUrl(url);
    }

    const media = Array.isArray(post?.media) ? post.media : [];
    for (const m of media) {
      const url = mediaUrl(m);
      if (url && !isUnsafeDigitalImageUrl(url)) return url;
    }
  } catch {}
  return "";
}

function safePostMedia(post) {
  try {
    const arr = Array.isArray(post?.media) ? post.media : [];
    // TM_SOCIALPROFILE_DIGITAL_NO_MEDIA_GRID_V1
    // Digital produkty mají vlastní produktovou kartu s coverem.
    // Media grid pod kartou nesmí renderovat /canvas/ebook ani YouTube jako <video>.
    if (isDigitalPost(post)) return [];
    return arr;
  } catch {}
  return [];
}
// /TM_SOCIALPROFILE_DIGITAL_RENDER_V1

// TM_SOCIALPROFILE_DIGITAL_POST_CARD_V2
function extractLegacyDigitalProductIdFromText(post) {
  try {
    const text = String(post?.text || post?.excerpt || post?.title || "");
    const m = text.match(/Produkt ID:\s*([a-f0-9]{24})/i);
    return m && m[1] ? String(m[1]).trim() : "";
  } catch {
    return "";
  }
}

function getDigitalPostId(post) {
  try {
    return String(
      post?.productId ||
        post?.target?.productId ||
        post?.meta?.productId ||
        post?.to?.params?.id ||
        extractLegacyDigitalProductIdFromText(post) ||
        "",
    ).trim();
  } catch {
    return "";
  }
}

function getDigitalPostSlug(post) {
  try {
    return String(
      post?.productSlug ||
        post?.slug ||
        post?.target?.productSlug ||
        post?.meta?.productSlug ||
        post?.to?.params?.slug ||
        "",
    ).trim();
  } catch {
    return "";
  }
}

function isDigitalPost(post) {
  try {
    const type = String(post?.type || "")
      .trim()
      .toLowerCase();
    const targetType = String(
      post?.targetType ||
        post?.target?.targetType ||
        post?.meta?.targetType ||
        "",
    )
      .trim()
      .toLowerCase();
    const routeName = String(post?.to?.name || "").trim();

    return (
      type === "digital" ||
      targetType === "digital_product" ||
      routeName === "DigitalProductDetail" ||
      routeName === "DigitalProductDetailSlug" ||
      !!getDigitalPostId(post) ||
      !!getDigitalPostSlug(post)
    );
  } catch {
    return false;
  }
}

function openPostTarget(post) {
  try {
    if (post?.to && typeof post.to === "object") {
      router.push(post.to).catch(() => {});
      return;
    }

    const slug = getDigitalPostSlug(post);
    const id = getDigitalPostId(post);
    const externalUrl = String(
      post?.targetUrl ||
        post?.canonicalUrl ||
        post?.linkUrl ||
        post?.website ||
        post?.href ||
        post?.url ||
        post?.target?.targetUrl ||
        post?.target?.canonicalUrl ||
        post?.target?.linkUrl ||
        post?.target?.website ||
        post?.target?.href ||
        post?.target?.url ||
        post?.meta?.targetUrl ||
        post?.meta?.canonicalUrl ||
        post?.meta?.linkUrl ||
        post?.meta?.website ||
        post?.meta?.href ||
        post?.meta?.url ||
        "",
    ).trim();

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
      return;
    }

    if (externalUrl) {
      try {
        window.open(
          normalizeLink(externalUrl),
          "_blank",
          "noopener,noreferrer",
        );
        return;
      } catch {}
    }
  } catch {}
}

const openPostMenuId = ref("");

function notifyProfileToast(message) {
  const msg = String(message || "").trim();
  if (!msg) return;

  try {
    const fn =
      (typeof window !== "undefined" && (window.__tmToast || window.toast)) ||
      null;
    if (typeof fn === "function") {
      fn(msg);
      return;
    }
  } catch {}

  try {
    console.info("[SocialProfile]", msg);
  } catch {}
}

function profilePostKey(post) {
  try {
    return String(
      post?.postId ||
        post?._id ||
        post?.id ||
        getDigitalPostId(post) ||
        post?.productId ||
        post?.target?.productId ||
        "",
    ).trim();
  } catch {
    return "";
  }
}

function isPostMenuOpen(post) {
  return openPostMenuId.value === profilePostKey(post);
}

function togglePostMenu(post) {
  const id = profilePostKey(post);
  if (!id) return;
  openPostMenuId.value = openPostMenuId.value === id ? "" : id;
}

function canManageProfilePost(post) {
  try {
    if (isOwner.value) return true;

    const meId = String(
      me.value?._id || me.value?.id || me.value?.userId || "",
    ).trim();

    const ownerId = String(
      post?.ownerUserId ||
        post?.authorUserId ||
        post?.creatorUserId ||
        post?.profileUserId ||
        post?.ownerId ||
        post?.authorId ||
        "",
    ).trim();

    return !!meId && !!ownerId && meId === ownerId;
  } catch {
    return false;
  }
}

async function removePost(post) {
  let id = "";
  try {
    const isDigital = isDigitalPost(post);
    id = isDigital
      ? String(getDigitalPostId(post) || post?.id || "").trim()
      : String(post?.postId || post?._id || post?.id || "").trim();

    if (!id) {
      notifyProfileToast(
        isDigital
          ? "Tento digitální produkt nemá ID pro smazání."
          : "Tento příspěvek nemá ID pro smazání.",
      );
      return;
    }

    if (!canManageProfilePost(post)) {
      notifyProfileToast("Tento příspěvek nemůžeš smazat.");
      return;
    }

    if (!window.confirm("Opravdu chceš tento příspěvek smazat?")) return;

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

    const headers = {};
    if (csrfToken) headers[csrfHeaderName] = csrfToken;

    const deleteUrl = isDigital
      ? "/api/plus/digital/products/" + encodeURIComponent(id)
      : "/api/social/posts/" + encodeURIComponent(id);

    const r = await fetch(deleteUrl, {
      method: "DELETE",
      credentials: "include",
      headers,
    });
    const d = await r.json().catch(() => ({}));

    if (!r.ok || d?.ok === false) {
      notifyProfileToast(
        d?.message ||
          (isDigital
            ? "Nepodařilo se smazat digitální produkt."
            : "Nepodařilo se smazat příspěvek."),
      );
      return;
    }

    posts.value = (Array.isArray(posts.value) ? posts.value : []).filter(
      (x) => {
        const xid = String(
          x?.productId ||
            x?.target?.productId ||
            x?.postId ||
            x?._id ||
            x?.id ||
            "",
        ).trim();
        return xid !== id;
      },
    );

    openPostMenuId.value = "";
    notifyProfileToast(
      isDigital ? "Digitální produkt byl smazán." : "Příspěvek byl smazán.",
    );
  } catch (e) {
    console.error(e);
    notifyProfileToast("Nepodařilo se smazat příspěvek.");
  }
}

function postText(post) {
  return (
    post?.text || post?.content || post?.caption || post?.body || "Bez textu"
  );
}

// TM_SOCIALPROFILE_EXTERNAL_POST_CARD_V1
function getExternalPreview(post) {
  try {
    const url = String(
      post?.targetUrl ||
        post?.canonicalUrl ||
        post?.linkUrl ||
        post?.website ||
        post?.href ||
        post?.url ||
        post?.target?.targetUrl ||
        post?.target?.canonicalUrl ||
        post?.target?.linkUrl ||
        post?.target?.website ||
        post?.target?.href ||
        post?.target?.url ||
        post?.meta?.targetUrl ||
        post?.meta?.canonicalUrl ||
        post?.meta?.linkUrl ||
        post?.meta?.website ||
        post?.meta?.href ||
        post?.meta?.url ||
        "",
    ).trim();

    if (!url) return null;

    const title = String(
      post?.meta?.title ||
        post?.ogTitle ||
        post?.headline ||
        post?.title ||
        post?.target?.title ||
        "Otevřít odkaz",
    ).trim();

    const description = String(
      post?.meta?.description ||
        post?.description ||
        post?.excerpt ||
        post?.summary ||
        post?.target?.description ||
        "",
    ).trim();

    const image = normalizeAssetUrl(
      String(
        post?.meta?.image ||
          post?.meta?.imageUrl ||
          post?.ogImage ||
          post?.image ||
          post?.imageUrl ||
          post?.coverUrl ||
          post?.thumbnail ||
          post?.thumbUrl ||
          post?.previewUrl ||
          post?.poster ||
          post?.target?.image ||
          post?.target?.imageUrl ||
          "",
      ).trim(),
    );

    return {
      url: normalizeLink(url),
      title: title || "Otevřít odkaz",
      description,
      image,
    };
  } catch {
    return null;
  }
}

function shouldShowPostBody(post) {
  try {
    const text = String(postText(post) || "").trim();
    if (!text) return false;

    const preview = getExternalPreview(post);
    if (!preview) return true;

    const normalizedText = text
      .replace(/^https?:\/\//i, "")
      .replace(/\/$/, "")
      .trim()
      .toLowerCase();

    const normalizedUrl = String(preview.url || "")
      .replace(/^https?:\/\//i, "")
      .replace(/\/$/, "")
      .trim()
      .toLowerCase();

    if (!normalizedText) return false;
    if (!normalizedUrl) return true;

    return normalizedText !== normalizedUrl;
  } catch {
    return true;
  }
}

function getExternalPreviewHost(post) {
  try {
    const preview = getExternalPreview(post);
    const raw = String(preview?.url || "").trim();
    if (!raw) return "";

    try {
      const u = new URL(raw);
      return String(u.host || raw).replace(/^www\./i, "");
    } catch {}

    return raw
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/.*$/, "")
      .trim();
  } catch {
    return "";
  }
}

function normalizeHandleValue(v) {
  return String(v || "")
    .trim()
    .replace(/^@+/, "");
}

function extractPostList(out) {
  return (
    out?.data?.items ||
    out?.data?.posts ||
    out?.items ||
    out?.posts ||
    out?.data ||
    []
  );
}

function collectPostHandles(post) {
  const vals = [
    post?.handle,
    post?.slug,
    post?.author?.handle,
    post?.author?.slug,
    post?.authorHandle,
    post?.authorSlug,
    post?.creator?.handle,
    post?.creator?.slug,
    post?.creatorHandle,
    post?.creatorSlug,
    post?.user?.handle,
    post?.user?.slug,
    post?.owner?.handle,
    post?.owner?.slug,
  ];
  return vals.map(normalizeHandleValue).filter(Boolean);
}

function collectPostIds(post) {
  const vals = [
    post?._id,
    post?.id,
    post?.postId,
    post?.authorId,
    post?.userId,
    post?.ownerUserId,
    post?.creatorId,
    post?.author?._id,
    post?.author?.id,
    post?.user?._id,
    post?.user?.id,
    post?.creator?._id,
    post?.creator?.id,
    post?.owner?._id,
    post?.owner?.id,
  ];
  return vals.map((v) => String(v || "").trim()).filter(Boolean);
}

function getProfileIdentityIds() {
  const p = profile.value || {};

  return [
    p._id,
    p.id,
    p.userId,
    p.ownerUserId,
    p.accountUserId,
    p.profileUserId,
    p.creatorUserId,
    p.creatorId,
    p.ownerId,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);
}

function postMatchesProfile(post, handle, ids = []) {
  const h = normalizeHandleValue(handle);
  const handles = collectPostHandles(post);
  const postIds = collectPostIds(post);
  if (h && handles.includes(h)) return true;
  if (
    Array.isArray(ids) &&
    ids.some((id) => postIds.includes(String(id || "").trim()))
  ) {
    return true;
  }
  return false;
}

async function apiJson(url, opts = {}) {
  try {
    const app =
      typeof window !== "undefined" ? window.__TREZZO_APP__ || null : null;
    if (app?.apiJson) return await app.apiJson(url, opts);
  } catch {}

  const res = await fetch(url, {
    method: opts.method || "GET",
    headers: {
      "content-type": "application/json",
      ...(opts.headers || {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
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
      apiJson("/auth/me"),
      apiJson("/v1/creators/me"),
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

async function loadProfile() {
  let hp = normalizeHandleValue(handleParam.value);

  if (hp === "__me") {
    try {
      const resolvedMeHandle = await ensureMeAliasRedirect();
      hp = normalizeHandleValue(resolvedMeHandle || meHandle.value);
    } catch {}

    if (!hp || hp === "__me") {
      const u = me.value?.user || null;
      const c = me.value?.creator || null;

      profile.value = {
        ...c,
        ...u,
        _raw: me.value?._raw || null,
      };
      return normalizeHandleValue(c?.slug || u?.username || "__me");
    }
  }

  const out = await tryGetFirst([
    `/v1/public/creators/${encodeURIComponent(hp)}`,
    `/v1/public/creators/${encodeURIComponent(hp)}/profile`,
    `/public/creators/${encodeURIComponent(hp)}`,
  ]);

  profile.value =
    out?.data?.profile ||
    out?.profile ||
    out?.creator ||
    out?.data?.creator ||
    out?.data?.user ||
    out?.user ||
    out?.data ||
    out ||
    {};

  try {
    // TM_SP_PUBLIC_HYDRATE_V3
    const publicSp =
      out?.data?.profile?.profile ||
      out?.profile?.profile ||
      out?.creator?.profile ||
      out?.data?.creator?.profile ||
      null;

    const settingsRes = isOwner.value
      ? (await tryGetFirst([
          "/v1/creators/me/settings",
          "/creators/me/settings",
        ]).catch(() => null)) || null
      : null;

    const settings =
      settingsRes?.data?.settings ||
      settingsRes?.settings ||
      settingsRes?.data ||
      settingsRes ||
      null;

    const ownerSp = settings?.profile || settings?.data?.profile || null;
    const sp = ownerSp || publicSp || null;

    if (sp && profile.value) {
      if (String(sp.bio || "").trim())
        profile.value.bio = String(sp.bio || "").trim();
      if (String(sp.website || "").trim())
        profile.value.website = String(sp.website || "").trim();
      if (String(sp.location || "").trim())
        profile.value.location = String(sp.location || "").trim();

      if (String(sp.firstName || "").trim())
        profile.value.firstName = String(sp.firstName || "").trim();
      if (String(sp.lastName || "").trim())
        profile.value.lastName = String(sp.lastName || "").trim();
      if (String(sp.birthDay || "").trim())
        profile.value.birthDay = String(sp.birthDay || "").trim();
      if (String(sp.birthMonth || "").trim())
        profile.value.birthMonth = String(sp.birthMonth || "").trim();
      if (String(sp.birthYear || "").trim())
        profile.value.birthYear = String(sp.birthYear || "").trim();
      if (String(sp.birthdayVisibility || "").trim())
        profile.value.birthdayVisibility = String(
          sp.birthdayVisibility || "",
        ).trim();

      if (String(sp.hometown || "").trim())
        profile.value.hometown = String(sp.hometown || "").trim();
      if (String(sp.hometownVisibility || "").trim())
        profile.value.hometownVisibility = String(
          sp.hometownVisibility || "",
        ).trim();
      if (String(sp.birthYearVisibility || "").trim())
        profile.value.birthYearVisibility = String(
          sp.birthYearVisibility || "",
        ).trim();
      if (String(sp.emailPublic || "").trim())
        profile.value.emailPublic = String(sp.emailPublic || "").trim();
      if (String(sp.phonePublic || "").trim())
        profile.value.phonePublic = String(sp.phonePublic || "").trim();
      if (String(sp.emailVisibility || "").trim())
        profile.value.emailVisibility = String(sp.emailVisibility || "").trim();
      if (String(sp.phoneVisibility || "").trim())
        profile.value.phoneVisibility = String(sp.phoneVisibility || "").trim();

      if (Array.isArray(sp.education)) profile.value.education = sp.education;
      if (Array.isArray(sp.jobs)) profile.value.jobs = sp.jobs;
      if (Array.isArray(sp.work)) profile.value.work = sp.work;
      if (Array.isArray(sp.socialLinks))
        profile.value.socialLinks = sp.socialLinks;
      if (Array.isArray(sp.links)) profile.value.links = sp.links;

      if (Array.isArray(sp.categories)) {
        try {
          profile.value.categories = sp.categories;
        } catch {}
        try {
          profile.value.tags = sp.categories;
        } catch {}
      }

      if (String(sp.avatarUrl || "").trim()) {
        profile.value.avatarUrl = normalizeAssetUrl(
          String(sp.avatarUrl || "").trim(),
        );
      }

      if (String(sp.coverUrl || "").trim()) {
        const cu = normalizeAssetUrl(String(sp.coverUrl || "").trim());
        profile.value.coverUrl = cu;
        if (!profile.value.bannerUrl) profile.value.bannerUrl = cu;
      }
    }
    // TM_SP_PUBLIC_HYDRATE_V3 END
  } catch {}
}

async function loadPosts() {
  const h = normalizeHandleValue(
    resolvedPublicHandle.value ||
      handleParam.value ||
      profile.value?.handle ||
      profile.value?.slug ||
      "",
  ).trim();

  if (!h) {
    posts.value = [];
    return;
  }

  const profileIds = getProfileIdentityIds();

  try {
    const results = await Promise.allSettled([
      tryGetFirst([`/v1/public/creators/${encodeURIComponent(h)}/posts`]),
      // TM_SOCIALPROFILE_DIGITAL_RENDER_V1
      apiJson("/social/feed?includeDigital=1&limit=50&digitalLimit=50").catch(() => null),
      apiJson("/affiliate/feed?limit=50").catch(() => null),
    ]);

    const merged = [];
    for (const r of results) {
      if (r?.status !== "fulfilled" || !r.value) continue;
      const chunk = extractPostList(r.value);
      if (Array.isArray(chunk)) merged.push(...chunk);
    }

    const filtered = merged.filter((post) =>
      postMatchesProfile(post, h, profileIds),
    );

    const seen = new Set();
    const deduped = [];
    for (const post of filtered) {
      const key = String(
        post?._id ||
          post?.id ||
          post?.postId ||
          [
            normalizeHandleValue(
              post?.handle ||
                post?.author?.handle ||
                post?.creator?.handle ||
                post?.user?.handle ||
                "",
            ),
            String(post?.createdAt || post?.date || ""),
            String(
              post?.text || post?.caption || post?.body || post?.title || "",
            ),
          ].join("::"),
      ).trim();

      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(post);
    }

    posts.value = deduped;
  } catch {
    posts.value = [];
  }
}

async function loadSuggestions() {
  suggestions.value = [];
}

async function refreshAll() {
  loading.value = true;
  error.value = "";
  try {
    await loadMe();
    await loadProfile();
    await loadPosts();
    await loadSuggestions();
    await loadWallet();
  } catch (e) {
    error.value = String(e?.message || "Profil se nepodařilo načíst");
  } finally {
    loading.value = false;
  }
}

function setTab(key) {
  activeTab.value = ["posts", "media", "about"].includes(String(key))
    ? String(key)
    : "posts";
}

function goHome() {
  router.push("/social/feed").catch(() => {});
}

function goToStudio() {
  router.push("/creator-studio").catch(() => {});
}

function goToMyDashboard() {
  router.push("/dashboard").catch(() => {
    router.push("/ucet").catch(() => {});
  });
}
function goToDigitalLibrary() {
  router.push("/ucet/digitalni-knihovna").catch(() => {
    router.push("/ucet/digitalni-knihovna").catch(() => {});
  });
}

function goToDigitalSales() {
  router.push("/ucet/digitalni-prodeje").catch(() => {
    router.push("/ucet/digitalni-prodeje").catch(() => {});
  });
}

function goToCreatorSettingsPage() {
  router.push("/creator/settings").catch(() => {
    try {
      window.location.href = "/creator/settings";
    } catch {}
  });
}

function goToCreatorSettings(type = "avatar") {
  const h = String(
    resolvedPublicHandle?.value ||
      handleParam?.value ||
      profile.value?.handle ||
      profile.value?.slug ||
      handleText?.value ||
      "",
  )
    .replace(/^@/, "")
    .trim();

  if (!h) return;

  const safeType = String(type || "avatar")
    .trim()
    .toLowerCase();
  const finalType =
    safeType === "cover" || safeType === "gallery" ? safeType : "avatar";

  const target = `/u/${encodeURIComponent(h)}/gallery?target=${finalType}`;

  router.push(target).catch(() => {
    try {
      window.location.href = target;
    } catch {}
  });
}

function copyProfileUrl() {
  navigator.clipboard?.writeText(window.location.href).catch(() => {});
}

function openSearch() {
  likesOnly.value = false;
  setTab("posts");
  setTimeout(() => {
    try {
      searchInputRef.value?.focus?.();
      searchInputRef.value?.select?.();
    } catch {}
  }, 0);
}

function openTopLikes() {
  likesOnly.value = !likesOnly.value;
  setTab("posts");
}

function clearProfileFilters() {
  searchQuery.value = "";
  likesOnly.value = false;
  setTimeout(() => {
    try {
      searchInputRef.value?.focus?.();
    } catch {}
  }, 0);
}

function openMessage() {
  if (!profile.value?.handle) return;
  router
    .push(`/messenger?to=${encodeURIComponent(profile.value.handle)}`)
    .catch(() => {});
}

function openGallery() {
  const h = String(
    resolvedPublicHandle?.value ||
      handleParam?.value ||
      profile.value?.handle ||
      profile.value?.slug ||
      handleText?.value ||
      "",
  )
    .replace(/^@/, "")
    .trim();

  if (!h) return;

  router
    .push({
      name: "CreatorGallery",
      params: { handle: h },
    })
    .catch(() => {
      const target = `/u/${encodeURIComponent(h)}/gallery`;
      try {
        window.location.href = target;
      } catch {}
    });
}
// TM_SP_GALLERY_LINK_V1

function openFollowers() {
  router.push(`${route.fullPath}#followers`).catch(() => {});
}

function openFollowing() {
  router.push(`${route.fullPath}#following`).catch(() => {});
}

async function toggleFollow() {
  if (friendBusy.value) return;

  const target = getProfileRelationshipTargetUserId();
  if (!target) return;

  const state = relationshipState.value;
  friendBusy.value = true;

  try {
    let r = null;
    let nextLocalState = state;

    if (!state || state === "none") {
      r = await fetch(
        "/api/users/" + encodeURIComponent(String(target)) + "/friends/request",
        { method: "POST", credentials: "include" },
      );
      nextLocalState = "outgoing";
    } else if (state === "outgoing") {
      r = await fetch(
        "/api/users/" + encodeURIComponent(String(target)) + "/friends/cancel",
        { method: "POST", credentials: "include" },
      );
      nextLocalState = "none";
    } else if (state === "incoming") {
      r = await fetch(
        "/api/users/" + encodeURIComponent(String(target)) + "/friends/accept",
        { method: "POST", credentials: "include" },
      );
      nextLocalState = "friends";
    } else if (state === "friends" || state === "following") {
      r = await fetch(
        "/api/users/" + encodeURIComponent(String(target)) + "/friends/remove",
        { method: "DELETE", credentials: "include" },
      );
      nextLocalState = "none";
    } else {
      return;
    }

    const d = await r?.json().catch(() => ({}));
    if (r && !r.ok) {
      throw new Error(d?.message || d?.error || "HTTP " + r.status);
    }

    applyProfileRelationshipState(nextLocalState);
    await refreshAll();
  } catch (e) {
    console.error("[SocialProfile] toggleFollow failed", e);
  } finally {
    friendBusy.value = false;
  }
}

// TM_SP_PROFILE_DECLINE_ACTION_V4
async function declineProfileRelationship() {
  if (friendBusy.value) return;

  const target = getProfileRelationshipTargetUserId();
  if (!target) return;
  if (relationshipState.value !== "incoming") return;

  friendBusy.value = true;

  try {
    const r = await fetch(
      "/api/users/" + encodeURIComponent(String(target)) + "/friends/decline",
      { method: "POST", credentials: "include" },
    );

    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(d?.message || d?.error || "HTTP " + r.status);
    }

    applyProfileRelationshipState("none");
    await refreshAll();
  } catch (e) {
    console.error("[SocialProfile] declineProfileRelationship failed", e);
  } finally {
    friendBusy.value = false;
  }
}

async function likePost(post) {
  try {
    const postId = String(post?._id || post?.id || post?.postId || "").trim();

    if (!postId) {
      const wasLiked = !!post?.liked;
      const current = Number(post?.likesCount ?? post?.likes ?? 0);
      const nextLiked = !wasLiked;
      const nextCount = Math.max(0, current + (nextLiked ? 1 : -1));
      post.liked = nextLiked;
      post.likesCount = nextCount;
      post.likes = nextCount;
      return;
    }

    const csrfRes = await fetch("/api/auth/csrf-token", {
      credentials: "include",
    });
    const csrfJson = await csrfRes.json().catch(() => ({}));
    const csrfToken = String(csrfJson?.csrfToken || "").trim();

    const r = await fetch(
      "/api/social/posts/" + encodeURIComponent(postId) + "/like",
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

    const nextLiked = !!(d?.liked ?? d?.data?.liked);
    const nextCount = Number(
      d?.likesCount ??
        d?.data?.likesCount ??
        post?.likesCount ??
        post?.likes ??
        0,
    );

    post.liked = nextLiked;
    post.likesCount = nextCount;
    post.likes = nextCount;
  } catch (e) {
    console.error("[SocialProfile] likePost failed", e);
  }
}

function commentPost() {
  openMessage();
}

function sharePost(post) {
  const id = String(post?._id || post?.id || post?.postId || "").trim();
  const url = id
    ? `${window.location.origin}${route.fullPath}#post-${encodeURIComponent(id)}`
    : window.location.href;
  navigator.clipboard?.writeText(url).catch(() => {});
}

function openLightbox(m) {
  const u = mediaUrl(m);
  if (!u) return;
  lightboxUrl.value = u;
  lightboxOpen.value = true;
  try {
    document.body.style.overflow = "hidden";
  } catch {}
}

function closeLightbox() {
  lightboxOpen.value = false;
  lightboxUrl.value = "";
  try {
    document.body.style.overflow = "";
  } catch {}
}

async function submitComposer() {
  const text = composerText.value.trim();
  if (!text) return;

  composerBusy.value = true;
  try {
    const out = await apiJson("/api/v1/social/posts", {
      method: "POST",
      body: { text },
    });

    const created = out?.post || out?.data?.post || out?.data || null;
    if (created) {
      posts.value = [
        created,
        ...(Array.isArray(posts.value) ? posts.value : []),
      ];
    } else {
      posts.value = [
        {
          id: `local-${Date.now()}`,
          text,
          createdAt: new Date().toISOString(),
          likes: 0,
          comments: 0,
          media: [],
        },
        ...posts.value,
      ];
    }

    composerText.value = "";
  } catch {
    posts.value = [
      {
        id: `local-${Date.now()}`,
        text,
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: 0,
        media: [],
      },
      ...posts.value,
    ];
    composerText.value = "";
  } finally {
    composerBusy.value = false;
  }
}

onMounted(async () => {
  await refreshAll();
});

watch(
  () => route.params.handle,
  async () => {
    await refreshAll();
  },
);
</script>

<style scoped>
.sp {
  min-height: 100vh;
  position: relative;
  color: rgba(255, 255, 255, 0.94);
  background: #070b16;
  overflow: hidden;
}

.sp-bg {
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
.sp-shell {
  position: relative;
  z-index: 1;
  width: min(1420px, calc(100% - 36px));
  margin: 36px auto 72px;
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}
.sp-rail {
  display: grid;
  gap: 14px;
  align-content: center;
  justify-items: center;
  justify-self: start;
  position: sticky;
  top: calc(50vh - 190px);
  width: 124px;
  padding-top: 0;
}
.sp-railBtn {
  width: 68px;
  height: 68px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.94);
  font-size: 24px;
  cursor: pointer;
  backdrop-filter: blur(18px);
}

.sp-railBtn--link {
  display: grid;
  place-items: center;
  text-decoration: none;
}

.sp-main {
  display: grid;
  gap: 14px;
}

.sp-profileCard,
.sp-sideCard,
.sp-composer,
.sp-post,
.sp-aboutCard,
.sp-state,
.sp-tabs {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.03)
  );
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(22px);
}

.sp-profileCard,
.sp-sideCard,
.sp-composer,
.sp-post,
.sp-aboutCard,
.sp-state {
  border-radius: 26px;
}

.sp-cover {
  position: relative;
  height: 220px;
  border-radius: 26px 26px 0 0;
  overflow: hidden;
  background: linear-gradient(90deg, #7b61ff, #ef47c8);
}

.sp-cover__img,
.sp-cover__fallback {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.sp-cover__edit {
  position: absolute;
  right: 18px;
  bottom: 18px;
  height: 40px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(20, 20, 30, 0.42);
  color: #fff;
  padding: 0 16px;
  cursor: pointer;
}

.sp-coverStats {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-width: min(620px, calc(100% - 110px));
}

.sp-stat--cover {
  min-width: 92px;
  padding: 10px 12px;
  border-radius: 16px;
  background: rgba(7, 11, 22, 0.44);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
  backdrop-filter: blur(18px);
}

.sp-stat--cover span {
  font-size: 12px;
}

.sp-stat--cover b {
  font-size: 18px;
}

.sp-profileBody {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) minmax(250px, 320px);
  grid-template-areas: "avatar meta actions";
  gap: 18px 24px;
  padding: 16px 24px 24px;
  align-items: start;
}

.sp-avatarWrap {
  grid-area: avatar;
  display: grid;
  gap: 0;
  justify-items: center;
  align-self: start;
  margin-top: -72px;
  position: relative;
  z-index: 4;
}

.sp-avatar {
  width: 94px;
  height: 94px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(20, 20, 20, 0.5);
  display: grid;
  place-items: center;
  margin-top: 0;
  border: 6px solid rgba(17, 20, 34, 0.92);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.32);
}

.sp-avatar img,
.sp-avatar__fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  object-fit: cover;
  font-size: 42px;
  font-weight: 800;
}

.sp-avatar--clickable {
  padding: 0;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}

.sp-avatar__edit {
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  padding: 0 12px;
  cursor: pointer;
}

.sp-profileMeta {
  grid-area: meta;
  min-width: 0;
  display: grid;
  gap: 10px;
  align-self: start;
  padding-top: 6px;
}

.sp-nameRow {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sp-name {
  margin: 0;
  font-size: 24px;
  line-height: 1.05;
  font-weight: 800;
}

.sp-badge {
  font-size: 18px;
}

.sp-handle {
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.76);
  font-size: 16px;
}

.sp-bio {
  margin: 0;
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.6;
  max-width: 820px;
}

.sp-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.sp-stat {
  min-width: 98px;
  padding: 10px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
  cursor: pointer;
  text-align: left;
}

.sp-stat span {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.66);
}

.sp-stat b {
  display: block;
  margin-top: 4px;
  font-size: 18px;
}

.sp-profileActions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-self: start;
  width: 100%;
  min-width: 0;
}

.sp-btn,
.sp-composer__submit,
.sp-miniBtn {
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}

.sp-btn {
  height: 46px;
  padding: 0 16px;
  border-radius: 16px;
  font-weight: 700;
}

.sp-btn--primary {
  background: linear-gradient(90deg, #8c58ff, #ec4ec8);
}

.sp-composer {
  padding: 14px;
}

.sp-composer__row {
  display: grid;
  grid-template-columns: 1fr 112px;
  gap: 12px;
}

.sp-composer__input {
  height: 56px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(0, 0, 0, 0.24);
  color: #fff;
  padding: 0 16px;
  outline: none;
  font-size: 15px;
}

.sp-composer__submit {
  height: 56px;
  border-radius: 16px;
  font-weight: 800;
}

.sp-tabs {
  border-radius: 18px;
  padding: 8px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.sp-tab {
  height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: transparent;
  color: rgba(255, 255, 255, 0.82);
  cursor: pointer;
  font-weight: 700;
}

.sp-tab.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.sp-feed {
  display: grid;
  gap: 18px;
  justify-items: stretch;
}

/* 🔥 FINAL FEED STYLE — CHAOS CLEAN */

.sp-feed {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

/* základ */
.sp-post {
  width: 100%;
  max-width: 520px;
  padding: 12px 14px;
  border-radius: 18px;
  transition: transform 0.2s ease;
}

/* 🔥 jemná “nepravidelnost” */
.sp-post:nth-child(2n) {
  transform: translateX(20px);
  max-width: 480px;
}

.sp-post:nth-child(3n) {
  transform: translateX(-16px);
  max-width: 500px;
}

.sp-post:nth-child(5n) {
  transform: translateX(10px);
}

/* hover feel */
.sp-post:hover {
  transform: scale(1.01);
}

/* menší media */
.sp-post img,
.sp-post video {
  max-height: 220px;
  border-radius: 12px;
}

.sp-post {
  width: min(760px, 100%);
  padding: 16px 18px 18px;
  margin: 0 auto;
}

.sp-post__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.sp-post__author {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.sp-post__avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  display: grid;
  place-items: center;
  font-weight: 800;
}

.sp-post__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sp-post__name {
  font-weight: 800;
}

.sp-post__sub {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.64);
}

.sp-post__menuWrap {
  position: relative;
}

.sp-post__menuDropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 180px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: #111827;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28);
  z-index: 30;
}

.sp-post__menuItem {
  display: block;
  width: 100%;
  text-align: left;
  border: 0;
  background: transparent;
  color: #fff;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  font: inherit;
}

.sp-post__menuItem:hover {
  background: rgba(255, 255, 255, 0.08);
}

.sp-post__menuItem:active {
  background: rgba(255, 255, 255, 0.12);
}

.sp-post__menu {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
  cursor: pointer;
}

.sp-post__body {
  margin-top: 14px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
}

.sp-post__mediaGrid {
  margin-top: 14px;
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.sp-post__mediaGrid.is-single {
  grid-template-columns: 1fr;
}

.sp-post__mediaTile {
  min-height: 220px;
  border: 0;
  padding: 0;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 18px;
  overflow: hidden;
  cursor: pointer;
}

.sp-post__mediaTile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sp-post__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}

.sp-action {
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
  cursor: pointer;
}

.sp-mediaWall {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.sp-mediaWall__tile {
  aspect-ratio: 1 / 1;
  border: 0;
  padding: 0;
  border-radius: 18px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
}

.sp-mediaWall__tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sp-aboutCard {
  padding: 18px;
  display: grid;
  gap: 12px;
}

.sp-aboutLine {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.sp-aboutLine:last-child {
  border-bottom: 0;
}

.sp-aboutLine--stack {
  align-items: flex-start;
}

.sp-aboutGroup {
  display: grid;
  gap: 6px;
  justify-items: end;
  text-align: right;
  max-width: min(100%, 760px);
}

.sp-aboutMeta,
.sp-aboutText {
  color: rgba(255, 255, 255, 0.74);
  font-weight: 500;
  line-height: 1.55;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.sp-aboutLine b,
.sp-aboutLine a {
  text-align: right;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

/* TM_SP_EXTERNAL_LINKS_UI_V1 */
.sp-aboutLine--links {
  align-items: flex-start;
}

.sp-linkChips {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  max-width: min(100%, 760px);
}

.sp-linkChip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 9px 13px;
  border-radius: 999px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.045);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.16);
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    background 0.16s ease;
}

.sp-linkChip:hover {
  transform: translateY(-1px);
  border-color: rgba(124, 58, 237, 0.42);
  background: rgba(124, 58, 237, 0.13);
}

.sp-linkChip__icon {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  font-weight: 900;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.08);
}

.sp-linkChip__text {
  font-weight: 700;
  font-size: 13px;
}

.sp-linkChip--instagram {
  background: linear-gradient(
    135deg,
    rgba(244, 63, 94, 0.2),
    rgba(124, 58, 237, 0.16)
  );
}

.sp-linkChip--facebook {
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.2),
    rgba(59, 130, 246, 0.12)
  );
}

.sp-linkChip--youtube {
  background: linear-gradient(
    135deg,
    rgba(239, 68, 68, 0.2),
    rgba(127, 29, 29, 0.12)
  );
}

.sp-linkChip--tiktok,
.sp-linkChip--x,
.sp-linkChip--threads {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.09),
    rgba(124, 58, 237, 0.1)
  );
}

.sp-linkChip--web {
  background: linear-gradient(
    135deg,
    rgba(34, 211, 238, 0.13),
    rgba(124, 58, 237, 0.12)
  );
}
/* /TM_SP_EXTERNAL_LINKS_UI_V1 */

/* TM_SP_SOCIAL_LINK_CARD_V1 */
.sp-socialLinkCard {
  border: 1px solid rgba(124, 58, 237, 0.22);
  border-radius: 24px;
  padding: 16px;
  background:
    radial-gradient(
      circle at 18% 0%,
      rgba(124, 58, 237, 0.16),
      transparent 34%
    ),
    rgba(15, 23, 42, 0.72);
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.24);
}

.sp-socialLinkCard__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.sp-socialLinkCard__head span {
  display: block;
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sp-socialLinkCard__head strong {
  display: block;
  margin-top: 3px;
  color: #fff;
  font-size: 18px;
}

.sp-socialLinkCard__head small {
  min-width: 34px;
  height: 34px;
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  color: #fff;
  font-weight: 900;
  background: linear-gradient(135deg, #4da3ff, #7b61ff 55%, #d05cff);
}

.sp-socialLinkCard__grid {
  display: grid;
  gap: 10px;
}

.sp-socialLinkCard__item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 10px 12px;
  border-radius: 18px;
  color: #fff;
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.045);
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    background 0.16s ease;
}

.sp-socialLinkCard__item:hover {
  transform: translateY(-1px);
  border-color: rgba(124, 58, 237, 0.44);
  background: rgba(124, 58, 237, 0.14);
}

.sp-socialLinkCard__icon {
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  display: inline-grid;
  place-items: center;
  border-radius: 13px;
  font-weight: 900;
  background: rgba(255, 255, 255, 0.09);
}

.sp-socialLinkCard__item b,
.sp-socialLinkCard__item em {
  display: block;
}

.sp-socialLinkCard__item b {
  font-size: 14px;
}

.sp-socialLinkCard__item em {
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.62);
  font-style: normal;
  font-size: 12px;
}

.sp-socialLinkCard__item--instagram {
  background: linear-gradient(
    135deg,
    rgba(244, 63, 94, 0.18),
    rgba(124, 58, 237, 0.13)
  );
}

.sp-socialLinkCard__item--facebook {
  background: linear-gradient(
    135deg,
    rgba(37, 99, 235, 0.2),
    rgba(59, 130, 246, 0.1)
  );
}

.sp-socialLinkCard__item--youtube {
  background: linear-gradient(
    135deg,
    rgba(239, 68, 68, 0.18),
    rgba(127, 29, 29, 0.1)
  );
}

.sp-socialLinkCard__item--tiktok,
.sp-socialLinkCard__item--threads,
.sp-socialLinkCard__item--x {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08),
    rgba(124, 58, 237, 0.1)
  );
}

.sp-socialLinkCard__item--web {
  background: linear-gradient(
    135deg,
    rgba(34, 211, 238, 0.12),
    rgba(124, 58, 237, 0.1)
  );
}
/* /TM_SP_SOCIAL_LINK_CARD_V1 */

.sp-right {
  display: grid;
  gap: 14px;
  position: sticky;
  top: 96px;
}

.sp-sideCard {
  padding: 18px;
}

.sp-sideCard h3 {
  margin: 0 0 16px;
  font-size: 18px;
}

.sp-users {
  display: grid;
  gap: 14px;
}

.sp-userRow {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.sp-userRow__name {
  font-weight: 700;
}

.sp-userRow__handle {
  margin-top: 4px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.sp-miniBtn {
  height: 34px;
  padding: 0 12px;
  border-radius: 12px;
  font-weight: 700;
}

.sp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sp-tag {
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.sp-sideEmpty,
.sp-empty {
  color: rgba(255, 255, 255, 0.64);
}

.sp-state {
  padding: 28px;
  text-align: center;
}

.sp-state--error {
  color: #ffd0d0;
}

.sp-lightbox {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(4, 6, 14, 0.88);
  display: grid;
  place-items: center;
  padding: 24px;
}

.sp-lightbox__img {
  max-width: min(1200px, 92vw);
  max-height: 88vh;
  border-radius: 20px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4);
}

.sp-lightbox__close {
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

@media (max-width: 1180px) {
  .sp-shell {
    width: min(1320px, calc(100% - 24px));
    grid-template-columns: 104px minmax(0, 1fr);
    gap: 22px;
  }

  .sp-rail {
    width: 104px;
    gap: 12px;
    justify-self: start;
    top: calc(50vh - 175px);
  }

  .sp-railBtn {
    width: 60px;
    height: 60px;
    border-radius: 18px;
    font-size: 22px;
  }

  .sp-right {
    display: none;
  }

  .sp-profileBody {
    grid-template-columns: 88px minmax(0, 1fr);
    grid-template-areas:
      "avatar meta"
      "actions actions";
    gap: 16px 18px;
  }

  .sp-profileActions {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sp-walletHero {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 14px;
  }

  .sp-walletHero__img {
    width: 88px;
  }
}

@media (max-width: 840px) {
  .sp-aboutLine {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .sp-aboutLine b,
  .sp-aboutLine a,
  .sp-aboutGroup {
    text-align: left;
    justify-items: start;
    max-width: 100%;
  }

  .sp-aboutCard {
    padding: 16px;
  }

  .sp-aboutMeta,
  .sp-aboutText {
    font-size: 14px;
  }

  .sp-shell {
    width: min(100%, calc(100% - 20px));
    margin: 18px auto 44px;
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .sp-rail {
    position: static;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    width: 100%;
    gap: 10px;
    padding-top: 0;
  }

  .sp-railBtn {
    width: 56px;
    height: 56px;
    border-radius: 18px;
    font-size: 20px;
  }

  .sp-profileBody {
    grid-template-columns: 88px minmax(0, 1fr);
    grid-template-areas:
      "avatar meta"
      "actions actions";
    gap: 14px 16px;
    padding: 18px 18px 22px;
  }

  .sp-avatarWrap {
    justify-items: start;
    margin-top: -62px;
  }

  .sp-avatar {
    width: 88px;
    height: 88px;
  }

  .sp-profileMeta {
    padding-top: 0;
    gap: 8px;
  }

  .sp-stats {
    gap: 10px;
  }

  .sp-profileActions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .sp-profileActions > .sp-btn,
  .sp-profileActions > .sp-miniBtn {
    width: 100%;
  }

  .sp-walletHero {
    grid-column: 1 / -1;
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 14px;
  }

  .sp-walletHero__img {
    width: 88px;
  }

  .sp-walletHero__amounts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sp-walletHero__actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sp-composer__row {
    grid-template-columns: 1fr 108px;
  }

  .sp-mediaWall {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sp-post__mediaGrid {
    grid-template-columns: 1fr;
  }
}

/* TM_SP_POSTS_CHAOS_V1 */
.sp-feed > .sp-post:nth-child(odd),
.sp-feed > .sp-post:nth-child(even),
.sp-feed > .sp-post:nth-child(3n),
.sp-feed > .sp-post:nth-child(4n) {
  transform: none;
  width: 100%;
}

.sp-post img,
.sp-post video {
  max-width: 100%;
  border-radius: 14px;
  object-fit: cover;
  max-height: 240px;
}

@media (max-width: 840px) {
  .sp-feed > .sp-post:nth-child(odd),
  .sp-feed > .sp-post:nth-child(even),
  .sp-feed > .sp-post:nth-child(3n),
  .sp-feed > .sp-post:nth-child(4n) {
    transform: none;
    width: 100%;
  }

  .sp-post img,
  .sp-post video {
    max-height: 220px;
  }
}

@media (max-width: 560px) {
  .sp-aboutCard {
    padding: 14px;
    gap: 10px;
  }

  .sp-aboutLine {
    padding: 10px 0;
  }

  .sp-cover {
    height: 150px;
  }

  .sp-name {
    font-size: 20px;
  }

  .sp-rail {
    gap: 8px;
  }

  .sp-railBtn {
    width: 52px;
    height: 52px;
    border-radius: 16px;
    font-size: 18px;
  }

  .sp-profileBody {
    grid-template-columns: 1fr;
    grid-template-areas:
      "avatar"
      "meta"
      "actions";
    gap: 12px;
    padding: 16px 14px 20px;
  }

  .sp-avatarWrap {
    justify-items: start;
    margin-top: -52px;
  }

  .sp-avatar {
    width: 80px;
    height: 80px;
  }

  .sp-profileMeta {
    gap: 8px;
  }

  .sp-stats {
    gap: 8px;
    margin-top: 14px;
  }

  .sp-stat {
    min-width: calc(50% - 4px);
  }

  .sp-profileActions {
    grid-template-columns: 1fr;
  }

  .sp-walletHero {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .sp-walletHero__visual {
    justify-self: start;
  }

  .sp-walletHero__img {
    width: 84px;
  }

  .sp-walletHero__amounts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sp-walletHero__actions {
    grid-template-columns: 1fr;
  }

  .sp-composer__row {
    grid-template-columns: 1fr;
  }

  .sp-composer__input,
  .sp-composer__submit {
    height: 52px;
  }

  .sp-post {
    width: 100%;
    padding: 14px 13px 16px;
    margin: 0;
  }

  .sp-mediaWall {
    grid-template-columns: 1fr;
  }
}

/* TM_SOCIALPROFILE_POSTS_FINAL_V1 */
/* SINGLE COLUMN / narrower / staggered / no multi-column chaos */

.sp-feed {
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  align-items: start;
}

.sp-post {
  width: min(700px, 88%);
  max-width: 700px;
  margin: 0 auto;
  padding: 16px 18px 18px;
  border-radius: 22px;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.sp-feed > .sp-post:nth-child(odd) {
  margin-left: 0;
  margin-right: auto;
  width: min(620px, 78%);
  max-width: 620px;
}

.sp-feed > .sp-post:nth-child(even) {
  margin-left: auto;
  margin-right: 0;
  width: min(690px, 86%);
  max-width: 690px;
}

.sp-feed > .sp-post:nth-child(3n) {
  width: min(640px, 80%);
  max-width: 640px;
}

.sp-feed > .sp-post:nth-child(5n) {
  width: min(720px, 90%);
  max-width: 720px;
}

.sp-post:hover {
  transform: translateY(-4px);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
}

.sp-post__head {
  gap: 10px;
}

.sp-post__body {
  margin-top: 12px;
  font-size: 15px;
  line-height: 1.58;
}

.sp-post__mediaGrid {
  margin-top: 12px;
  grid-template-columns: 1fr;
  gap: 12px;
}

.sp-post__mediaTile {
  min-height: 180px;
  max-height: 360px;
  border-radius: 18px;
}

.sp-post__mediaTile img {
  width: 100%;
  height: 100%;
  max-height: 360px;
  object-fit: cover;
  display: block;
}

.sp-post img,
.sp-post video {
  max-width: 100%;
  max-height: 360px;
  border-radius: 14px;
  object-fit: cover;
}

.sp-post__actions {
  gap: 8px;
  margin-top: 12px;
}

.sp-action {
  height: 36px;
  padding: 0 12px;
  font-size: 13px;
}

@media (max-width: 840px) {
  .sp-feed {
    max-width: 100%;
    gap: 14px;
  }

  .sp-post,
  .sp-feed > .sp-post:nth-child(odd),
  .sp-feed > .sp-post:nth-child(even),
  .sp-feed > .sp-post:nth-child(3n),
  .sp-feed > .sp-post:nth-child(5n) {
    width: 100%;
    max-width: 100%;
    margin: 0;
    padding: 14px;
    border-radius: 18px;
  }

  .sp-post__mediaTile,
  .sp-post__mediaTile img,
  .sp-post img,
  .sp-post video {
    max-height: 300px;
  }
}

@media (max-width: 560px) {
  .sp-feed {
    gap: 12px;
  }

  .sp-post,
  .sp-feed > .sp-post:nth-child(odd),
  .sp-feed > .sp-post:nth-child(even),
  .sp-feed > .sp-post:nth-child(3n),
  .sp-feed > .sp-post:nth-child(5n) {
    width: 100%;
    max-width: 100%;
    margin: 0;
    padding: 12px;
    border-radius: 16px;
  }

  .sp-post__body {
    font-size: 14px;
    line-height: 1.52;
  }

  .sp-action {
    height: 34px;
    padding: 0 10px;
    font-size: 12px;
  }

  .sp-post__mediaTile,
  .sp-post__mediaTile img,
  .sp-post img,
  .sp-post video {
    max-height: 240px;
  }
}

.sp-walletSummary {
  margin-top: 20px;
  padding: 20px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
}

.sp-walletSummary__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}

.sp-walletCard {
  flex: 1;
  padding: 15px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.05);

  appearance: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.sp-walletCard:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.22);
}

.sp-walletCard:focus-visible {
  outline: 2px solid rgba(140, 88, 255, 0.9);
  outline-offset: 2px;
}


.sp-profileExtra {
  margin-top: 14px;
}

.sp-profileActionsWrap {
  grid-area: actions;
  display: block;
  width: 100%;
  min-width: 0;
}

.sp-profileActions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-self: start;
}

.sp-walletHero {
  grid-column: 1 / -1;
  margin-top: 4px;
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  width: 100%;
  min-width: 0;
}

.sp-walletHero__visual {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  justify-self: start;
}

.sp-walletHero__img {
  display: block;
  width: 96px;
  max-width: 100%;
  height: auto;
  border-radius: 18px;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.32);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.sp-walletHero__img:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.42);
}

.sp-walletHero__meta {
  min-width: 0;
  display: grid;
  gap: 10px;
  align-content: start;
}

.sp-walletHero__amounts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.sp-walletHero__pill {
  min-width: 0;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sp-walletHero__pill span {
  font-size: 12px;
  opacity: 0.72;
}

.sp-walletHero__pill b {
  font-size: 16px;
  line-height: 1.2;
}

.sp-walletHero__actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 980px) {
  .sp-walletHero {
    grid-template-columns: 88px minmax(0, 1fr);
  }

  .sp-walletHero__img {
    width: 88px;
  }

  .sp-walletHero__amounts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sp-walletHero__actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.sp-walletHero {
  transition: transform 0.2s ease;
}
.sp-walletHero:hover {
  transform: translateY(-2px);
}

/* TM_SP_MOBILE_RELATION_CARDS_V4 */
.sp-btn--ghost {
  background: rgba(255, 255, 255, 0.06);
}

.sp-mobileRelationCards {
  display: none;
}

.sp-mobileRelationCard {
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
}

.sp-mobileRelationCard--primary {
  background: linear-gradient(
    135deg,
    rgba(123, 97, 255, 0.92),
    rgba(239, 71, 200, 0.88)
  );
  border-color: rgba(255, 255, 255, 0.06);
}

.sp-mobileRelationCard--danger {
  background: rgba(127, 29, 29, 0.22);
  border-color: rgba(248, 113, 113, 0.28);
}

.sp-mobileRelationCard__icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.12);
  font-size: 18px;
}

.sp-mobileRelationCard__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sp-mobileRelationCard__body strong {
  font-size: 14px;
  line-height: 1.2;
}

.sp-mobileRelationCard__body small {
  margin-top: 3px;
  font-size: 12px;
  opacity: 0.78;
}

.sp-profileActions > .sp-btn,
.sp-profileActions > .sp-miniBtn {
  width: 100%;
  min-width: 0;
}

.sp-headerMeta {
  margin-top: 10px;
  display: grid;
  gap: 10px;
  opacity: 1;
}

.sp-headerRow {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 12px;
  align-items: center;
}

.sp-metaItem {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  line-height: 1.35;
}

.sp-metaItem--wide {
  max-width: 100%;
}

.sp-metaIcon {
  flex: 0 0 auto;
}

.sp-tagline {
  font-size: 14px;
  opacity: 0.7;
  margin-top: 2px;
}

.sp-metaItem {
  transition: all 0.2s ease;
}

.sp-metaItem:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

/* TM_SP_SEARCH_LIKES_STYLE_V2 */
.sp-searchBar {
  display: flex;
  gap: 10px;
  align-items: center;
  margin: 0 0 16px 0;
}

.sp-searchInput {
  flex: 1 1 auto;
  min-width: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  border-radius: 14px;
  padding: 12px 14px;
  outline: none;
}

.sp-searchInput::placeholder {
  color: rgba(255, 255, 255, 0.58);
}

.sp-searchInput:focus {
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.06);
}

.sp-searchClear {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border-radius: 14px;
  padding: 12px 14px;
  cursor: pointer;
  white-space: nowrap;
}
/* TM_SP_TABS_TOOLS_CSS_V1 */
.sp-tabs {
  align-items: center;
  justify-content: space-between;
}

.sp-tabs__tools {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1 1 460px;
  justify-content: flex-end;
  min-width: 0;
}

.sp-tabs__tools .sp-searchBar {
  margin: 0;
  flex: 1 1 320px;
  max-width: 420px;
}

.sp-tabs__tools .sp-searchInput {
  width: 100%;
}

.sp-tabs__tools .sp-sortChips {
  margin-left: 0;
  flex: 0 0 auto;
}

@media (max-width: 960px) {
  .sp-tabs {
    flex-direction: column;
    align-items: stretch;
  }

  .sp-tabs__tools {
    width: 100%;
    margin-left: 0;
    justify-content: stretch;
    flex-wrap: wrap;
  }

  .sp-tabs__tools .sp-searchBar {
    flex: 1 1 100%;
    max-width: none;
  }

  .sp-tabs__tools .sp-sortChips {
    width: 100%;
  }
}

/* TM_SP_CARDS_POLISH_V1 */
.sp-tabs {
  padding: 10px 14px;
  gap: 12px;
}

.sp-tabs__tools {
  flex: 1 1 620px;
  gap: 12px;
}

.sp-tabs__tools .sp-searchBar {
  flex: 1 1 420px;
  max-width: 560px;
}

.sp-tabs__tools .sp-searchInput {
  min-height: 44px;
  padding: 0 16px;
}

.sp-tabs__tools .sp-searchClear {
  min-height: 44px;
  padding: 0 14px;
}

.sp-sortChips {
  gap: 10px;
}

.sp-sortChip {
  min-height: 44px;
  padding: 0 14px;
  font-weight: 700;
}

.sp-feed {
  display: flex !important;
  flex-direction: column;
  align-items: stretch;
  gap: 16px;
  width: 100%;
}

.sp-post {
  width: min(860px, 100%);
  max-width: 860px;
  padding: 18px 20px 20px;
  margin: 0 auto;
  transform: none !important;
}

.sp-post:nth-child(2n),
.sp-post:nth-child(3n),
.sp-post:nth-child(5n),
.sp-post:hover {
  transform: none !important;
  max-width: 860px;
}

.sp-post__body {
  line-height: 1.65;
}

.sp-post__actions {
  margin-top: 14px;
}

@media (max-width: 960px) {
  .sp-tabs {
    padding: 10px;
  }

  .sp-tabs__tools {
    flex: 1 1 100%;
    width: 100%;
  }

  .sp-tabs__tools .sp-searchBar {
    max-width: none;
  }

  .sp-post {
    width: 100%;
    max-width: 100%;
  }
}

/* TM_SP_RESP_FIX_V1 */
.sp-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: nowrap;
}

.sp-tabs__tools {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex: 1 1 auto;
  min-width: 0;
}

.sp-tabs__tools .sp-searchBar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  flex: 1 1 380px;
  max-width: 520px;
  min-width: 180px;
}

.sp-tabs__tools .sp-searchInput {
  width: 100%;
  min-width: 0;
  height: 44px;
  padding: 0 14px;
}

.sp-tabs__tools .sp-searchClear {
  height: 44px;
  padding: 0 14px;
  flex: 0 0 auto;
}

.sp-tabs__tools .sp-sortChips {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 0;
  flex: 0 0 auto;
}

.sp-sortChip {
  height: 44px;
  padding: 0 14px;
  white-space: nowrap;
}

.sp-feed {
  display: flex !important;
  flex-direction: column;
  align-items: stretch !important;
  justify-content: flex-start;
  gap: 16px;
  width: 100%;
}

.sp-post {
  width: min(720px, 100%) !important;
  max-width: 720px !important;
  margin: 0 auto !important;
  padding: 16px 18px 18px !important;
  transform: none !important;
}

.sp-post:nth-child(2n),
.sp-post:nth-child(3n),
.sp-post:nth-child(5n),
.sp-feed > .sp-post:nth-child(2n),
.sp-feed > .sp-post:nth-child(3n),
.sp-feed > .sp-post:nth-child(5n),
.sp-post:hover {
  transform: none !important;
  max-width: 720px !important;
}

.sp-post__head {
  align-items: flex-start;
}

.sp-post__author {
  min-width: 0;
  flex: 1 1 auto;
}

.sp-post__meta {
  min-width: 0;
}

.sp-post__body {
  line-height: 1.6;
  word-break: break-word;
}

.sp-post__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

@media (max-width: 1100px) {
  .sp-tabs {
    flex-wrap: wrap;
    align-items: stretch;
  }

  .sp-tabs__tools {
    width: 100%;
    margin-left: 0;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .sp-tabs__tools .sp-searchBar {
    flex: 1 1 100%;
    max-width: 100%;
  }
}

@media (max-width: 720px) {
  .sp-mobileRelationCards {
    display: grid;
    gap: 10px;
    margin: 12px 0 14px;
    position: relative;
    z-index: 12;
    pointer-events: auto;
  }

  .sp-mobileRelationCard {
    pointer-events: auto;
    touch-action: manipulation;
  }

  .sp-profileActionsWrap {
    display: none;
  }

  .sp-tabs {
    padding: 10px;
    gap: 10px;
  }

  .sp-tab {
    flex: 1 1 auto;
    min-width: 0;
  }

  .sp-tabs__tools {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 10px;
  }

  .sp-tabs__tools .sp-searchBar {
    width: 100%;
    max-width: 100%;
  }

  .sp-tabs__tools .sp-sortChips {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .sp-sortChip {
    width: 100%;
  }

  .sp-post {
    width: 100% !important;
    max-width: 100% !important;
    padding: 14px 14px 16px !important;
    border-radius: 16px;
  }

  .sp-post__head {
    gap: 10px;
  }

  .sp-post__avatar {
    width: 42px;
    height: 42px;
  }
}

@media (max-width: 480px) {
  .sp-tabs {
    padding: 8px;
  }

  .sp-searchInput,
  .sp-searchClear,
  .sp-sortChip {
    height: 42px;
  }

  .sp-post__actions {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .sp-action {
    width: 100%;
    justify-content: center;
  }
}

/* TM_SP_SORTCHIP_OVERRIDE_V2 */
.sp-sortChip {
  height: 42px !important;
  padding: 0 16px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  background: rgba(255, 255, 255, 0.06) !important;
  color: rgba(255, 255, 255, 0.92) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
  cursor: pointer !important;
  font-weight: 700 !important;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease !important;
}

.sp-sortChip:hover {
  background: rgba(255, 255, 255, 0.12) !important;
  border-color: rgba(255, 255, 255, 0.18) !important;
  transform: translateY(-1px) !important;
}

.sp-sortChip.is-active {
  color: #ffffff !important;
  background: linear-gradient(
    135deg,
    rgba(123, 97, 255, 0.92),
    rgba(239, 71, 200, 0.88)
  ) !important;
  border-color: rgba(255, 255, 255, 0.04) !important;
  box-shadow:
    0 10px 24px rgba(123, 97, 255, 0.24),
    0 6px 18px rgba(239, 71, 200, 0.16) !important;
}

@media (max-width: 720px) {
  .sp-sortChip {
    min-width: 0 !important;
    flex: 1 1 0 !important;
    justify-content: center !important;
  }
}

/* TM_SOCIALPROFILE_DIGITAL_POST_CARD_V1 */
.sp-post__digitalCard {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sp-post__digitalBadge {
  font-weight: 700;
  font-size: 13px;
}

.sp-post__digitalMeta {
  font-size: 12px;
  opacity: 0.78;
  word-break: break-word;
}

.sp-post__digitalBtn {
  align-self: flex-start;
  border: 0;
  border-radius: 999px;
  padding: 9px 14px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.sp-post__digitalCard {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sp-post__digitalHead {
  font-weight: 700;
}

.sp-post__digitalMeta {
  font-size: 13px;
  opacity: 0.82;
}

.sp-post__digitalBtn {
  align-self: flex-start;
  border: 0;
  border-radius: 999px;
  padding: 9px 14px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* TM_SOCIALPROFILE_DIGITAL_POST_CARD_V1 */
.sp-post__digitalCard {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sp-post__digitalBadge {
  font-weight: 700;
  font-size: 13px;
}

.sp-post__digitalMeta {
  font-size: 12px;
  opacity: 0.78;
  word-break: break-word;
}

.sp-post__digitalBtn {
  align-self: flex-start;
  border: 0;
  border-radius: 999px;
  padding: 9px 14px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.sp-post__digitalCover {
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 16px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
}

.sp-post__digitalCover img {
  width: 100%;
  max-height: 360px;
  object-fit: cover;
  display: block;
}

/* TM_SOCIALPROFILE_EXTERNAL_POST_CARD_V1 */
.sp-post__linkCard {
  width: 100%;
  margin-top: 12px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  color: #fff;
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
}

.sp-post__linkCard:hover {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
}

.sp-post__linkImage {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
  background: rgba(255, 255, 255, 0.04);
}

.sp-post__linkContent {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sp-post__linkTitle {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.35;
  color: #fff;
}

.sp-post__linkDesc {
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.72);
}

.sp-post__linkUrl {
  font-size: 12px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.54);
  word-break: break-word;
}

.sp-digitalQuick {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 8px;
  width: fit-content;
  max-width: 220px;
  margin-top: 16px;
}

.sp-digitalQuickCard {
  width: 220px;
  max-width: 220px;
  min-width: 0;
  min-height: 52px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease;
}

.sp-digitalQuickCard:hover {
  transform: translateY(-1px);
  border-color: rgba(140, 88, 255, 0.28);
  background: rgba(255, 255, 255, 0.08);
}

.sp-digitalQuickCard__icon {
  width: 24px;
  height: 24px;
  min-width: 24px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.07);
}

.sp-digitalQuickCard__meta {
  min-width: 0;
  display: grid;
  gap: 1px;
}

.sp-digitalQuickCard__meta strong {
  font-size: 11px;
  line-height: 1.1;
}

.sp-digitalQuickCard__meta span {
  font-size: 9px;
  line-height: 1.15;
  color: rgba(255, 255, 255, 0.68);
}

@media (max-width: 760px) {
  .sp-digitalQuick {
    width: 100%;
    max-width: 100%;
    gap: 8px;
    margin-top: 12px;
  }

  .sp-digitalQuickCard {
    width: 100%;
    max-width: 100%;
  }
}

.sp-cover__hitbox {
  position: absolute;
  inset: 0;
  z-index: 2;
  border: 0;
  padding: 0;
  margin: 0;
  background: transparent;
  cursor: pointer;
}

.sp-cover__hitbox:focus-visible {
  outline: 2px solid rgba(140, 88, 255, 0.92);
  outline-offset: -2px;
}

.sp-avatar--clickable {
  cursor: pointer;
}
</style>
