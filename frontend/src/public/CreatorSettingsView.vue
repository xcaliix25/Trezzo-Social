<template>
  <div class="cs">
    <div class="cs-bg" aria-hidden="true"></div>

    <header class="cs-top">
      <div class="cs-top__left">
        <h1 class="cs-title">⚙️ Nastavení profilu</h1>
        <p class="cs-sub">
          Nastavení veřejného profilu (Creator). Technické věci jako heslo/2FA
          necháváme v dashboardu.
        </p>
      </div>

      <div class="cs-top__actions">
        <button class="btn btn--ghost" type="button" @click="goBack">
          ← Zpět
        </button>
        <button
          class="btn"
          type="button"
          @click="goToMyDashboard"
          title="Dashboard podle účtu"
        >
          🧭 Dashboard
        </button>
      </div>
    </header>

    <!-- TM_CS_UI_MAIN_V3 -->
    <main class="cs-main">
      <div class="cs-layout">
        <aside class="cs-nav">
          <div class="cs-nav__title">Nastavení</div>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'profil' }"
            type="button"
            @click="tab = 'profil'"
          >
            👤 Profil
          </button>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'soukromi' }"
            type="button"
            @click="tab = 'soukromi'"
          >
            🔒 Soukromí
          </button>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'galerie' }"
            type="button"
            @click="tab = 'galerie'"
          >
            🖼️ Galerie
          </button>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'vzdelani' }"
            type="button"
            @click="tab = 'vzdelani'"
          >
            🎓 Vzdělání
          </button>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'prace' }"
            type="button"
            @click="tab = 'prace'"
          >
            💼 Zaměstnání
          </button>
          <button
            class="cs-nav__btn"
            :class="{ on: tab === 'blokace' }"
            type="button"
            @click="tab = 'blokace'"
          >
            ⛔ Blokace
          </button>

          <div class="cs-nav__sep"></div>

          <button
            class="cs-nav__btn save"
            type="button"
            @click="save"
            :disabled="busy"
          >
            💾 Uložit
          </button>
          <button
            class="cs-nav__btn ghost"
            type="button"
            @click="reload"
            :disabled="busy"
          >
            ↻ Načíst
          </button>

          <div v-if="busy" class="cs-pill">Probíhá…</div>
          <div v-if="okMsg" class="cs-pill ok">{{ okMsg }}</div>
          <div v-if="error" class="cs-pill err">{{ error }}</div>
        </aside>

        <section class="cs-panel">
          <section class="card" v-show="tab === 'profil'">
            <div class="h">Profilové údaje</div>
            <div class="muted small">
              Creator profil — veřejná stránka (uživatelský režim).
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Zobrazované jméno</span>
                <input
                  v-model="form.displayName"
                  class="inp"
                  placeholder="Např. Lukáš Caletka"
                />
              </label>

              <label class="f">
                <span class="lab"></span>
                <input
                  v-model="form.handle"
                  class="inp"
                  placeholder="např. lukascaletka"
                />
              </label>

              <label class="f">
                <span class="lab">Město</span>
                <input
                  v-model="form.city"
                  class="inp"
                  placeholder="např. Ostrava"
                />
              </label>
              <label class="f">
                <span class="lab">Web / odkaz</span>
                <input
                  v-model="form.website"
                  class="inp"
                  placeholder="https://…"
                />
              </label>
            </div>

            <div class="sp"></div>
            <label class="f">
              <span class="lab">Bio</span>
              <textarea
                v-model="form.bio"
                class="inp ta"
                placeholder="Krátké bio…"
              ></textarea>
            </label>

            <!-- TM_CS_PUBLIC_PROFILE_SAFE_V2_UI -->
            <div class="sp"></div>
            <div class="h">Veřejný profil</div>
            <div class="muted small">
              Tyto údaje se zobrazují na tvém veřejném profilu.
            </div>
            <div class="sp"></div>

            <label class="f">
              <span class="lab">Bio (veřejné)</span>
              <textarea
                v-model="form.profileBio"
                class="inp ta"
                placeholder="Bio…"
              ></textarea>
            </label>

            <div class="sp"></div>
            <div class="grid2">
              <label class="f">
                <span class="lab">Web (veřejný)</span>
                <input
                  v-model="form.profileWebsite2"
                  class="inp"
                  placeholder="https://…"
                />
              </label>
                <!-- TM_CS_PLATFORM_LINKS_V3 -->
                <label class="f">
                  <span class="lab">Instagram</span>
                  <input v-model="form.profileInstagram" class="inp" placeholder="https://instagram.com/…" />
                </label>
                <label class="f">
                  <span class="lab">Facebook</span>
                  <input v-model="form.profileFacebook" class="inp" placeholder="https://facebook.com/…" />
                </label>
                <label class="f">
                  <span class="lab">YouTube</span>
                  <input v-model="form.profileYoutube" class="inp" placeholder="https://youtube.com/…" />
                </label>
                <label class="f">
                  <span class="lab">TikTok</span>
                  <input v-model="form.profileTiktok" class="inp" placeholder="https://tiktok.com/@…" />
                </label>
                <label class="f">
                  <span class="lab">Threads</span>
                  <input v-model="form.profileThreads" class="inp" placeholder="https://threads.net/@…" />
                </label>
                <label class="f">
                  <span class="lab">X</span>
                  <input v-model="form.profileX" class="inp" placeholder="https://x.com/…" />
                </label>
                <!-- /TM_CS_PLATFORM_LINKS_V3 -->

              <label class="f">
                <span class="lab">Lokalita</span>
                <input
                  v-model="form.profileLocation"
                  class="inp"
                  placeholder="Praha…"
                />
              </label>

              <label class="f">
                <span class="lab">Veřejný email</span>
                <input
                  v-model="form.profileEmailPublic"
                  class="inp"
                  placeholder="email pro kontakt"
                />
                <div class="row" style="margin-top: 8px">
                  <span class="muted small" style="min-width: 110px"
                    >Viditelnost</span
                  >
                  <select
                    v-model="form.emailVisibility"
                    class="inp"
                    style="max-width: 220px"
                  >
                    <option value="PUBLIC">🌍 Veřejně</option>
                    <option value="FRIENDS">👥 Jen přátelé</option>
                    <option value="PRIVATE">🔒 Jen já</option>
                  </select>
                </div>
              </label>

              <label class="f">
                <span class="lab">Veřejný telefon</span>
                <input
                  v-model="form.profilePhonePublic"
                  class="inp"
                  placeholder="+420…"
                />
                <div class="row" style="margin-top: 8px">
                  <span class="muted small" style="min-width: 110px"
                    >Viditelnost</span
                  >
                  <select
                    v-model="form.phoneVisibility"
                    class="inp"
                    style="max-width: 220px"
                  >
                    <option value="PUBLIC">🌍 Veřejně</option>
                    <option value="FRIENDS">👥 Jen přátelé</option>
                    <option value="PRIVATE">🔒 Jen já</option>
                  </select>
                </div>
              </label>
            </div>

            <div class="sp"></div>
            <label class="f">
              <span class="lab">Odkazy (odděl čárkou)</span>
              <input
                v-model="form.profileLinksCsv"
                class="inp"
                placeholder="https://a.cz, https://b.cz"
              />
            </label>

            <div class="sp"></div>
            <label class="f">
              <span class="lab">Kategorie (odděl čárkou)</span>
              <input
                v-model="form.profileCategoriesCsv"
                class="inp"
                placeholder="Video, Marketplace…"
              />
            </label>
            <div class="sp"></div>
            <div class="h">Obrázky</div>
            <div class="muted small">
              Zatím URL (upload napojíme hned potom).
            </div>
            <div class="sp"></div>
            <div class="grid2">
              <label class="f">
                <span class="lab">Avatar URL</span>
                <input
                  v-model="form.profileAvatarUrl"
                  class="inp"
                  placeholder="/uploads/creator/avatar.png"
                />
              </label>
              <label class="f">
                <span class="lab">Cover URL</span>
                <input
                  v-model="form.profileCoverUrl"
                  class="inp"
                  placeholder="/uploads/creator/cover.png"
                />
              </label>
            </div>

            <!-- TM_CS_UPLOAD_AVATAR_COVER_V2 -->
            <div class="sp"></div>
            <div class="grid2">
              <div class="f">
                <span class="lab">Nahrát avatar</span>
                <div class="row">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csPickAvatar"
                    :disabled="busy"
                  >
                    📤 Vybrat soubor
                  </button>
                  <input
                    ref="__csAvatarFileEl"
                    class="hidfile"
                    type="file"
                    accept="image/*"
                    @change="__csOnAvatarFile"
                  />
                </div>
                <div class="muted small">
                  Upload →
                  <code>/api/v1/creators/me/settings/profile/avatar</code>
                </div>
              </div>

              <div class="f">
                <span class="lab">Nahrát cover</span>
                <div class="row">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csPickCover"
                    :disabled="busy"
                  >
                    🖼️ Vybrat soubor
                  </button>
                  <input
                    ref="__csCoverFileEl"
                    class="hidfile"
                    type="file"
                    accept="image/*"
                    @change="__csOnCoverFile"
                  />
                </div>
                <div class="muted small">
                  Upload →
                  <code>/api/v1/creators/me/settings/profile/cover</code>
                </div>
              </div>
            </div>
            <!-- TM_CS_UPLOAD_AVATAR_COVER_V2 END -->
            <div class="sp"></div>
            <div
              class="grid2"
              v-if="
                String(form.profileAvatarUrl || '').trim() ||
                String(form.profileCoverUrl || '').trim()
              "
            >
              <div
                class="pprev"
                v-if="String(form.profileAvatarUrl || '').trim()"
              >
                <div class="muted small">Náhled avataru</div>
                <img
                  class="pprev__img pprev__img--avatar"
                  :src="form.profileAvatarUrl"
                  alt="avatar"
                />
              </div>
              <div
                class="pprev"
                v-if="String(form.profileCoverUrl || '').trim()"
              >
                <div class="muted small">Náhled titulní fotky</div>
                <img
                  class="pprev__img pprev__img--cover"
                  :src="form.profileCoverUrl"
                  alt="cover"
                />
              </div>
            </div>
            <div class="sp"></div>
            <label class="f">
              <span class="lab">Galerie URL (odděl čárkou)</span>
              <input
                v-model="form.profileGalleryCsv"
                class="inp"
                placeholder="/uploads/a.jpg, /uploads/b.jpg"
              />
            </label>
            <div class="sp"></div>
            <div
              class="muted small"
              v-if="String(form.profileGalleryCsv || '').trim()"
            >
              Tip: doporučeno max 24 položek. Duplicitní položky se automaticky
              vynechají.
            </div>

            <!-- TM_CS_SOCIAL_IDENTITY_UI_V5 -->
            <div class="sp"></div>
            <div class="h" style="font-size: 16px">Identita</div>
            <div class="muted small">
              Základní údaje pro sociální profil. Jméno a příjmení se zobrazí
              vždy; ostatní podle viditelnosti.
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Jméno</span>
                <input v-model="form.firstName" class="inp" placeholder="Jan" />
              </label>

              <label class="f">
                <span class="lab">Příjmení</span>
                <input
                  v-model="form.lastName"
                  class="inp"
                  placeholder="Novák"
                />
              </label>

              <label class="f">
                <span class="lab">Město původu</span>
                <input
                  v-model="form.hometown"
                  class="inp"
                  placeholder="např. Brno"
                />
              </label>

              <label class="f">
                <span class="lab">Viditelnost města původu</span>
                <select v-model="form.hometownVisibility" class="inp">
                  <option value="PUBLIC">🌍 Veřejně</option>
                  <option value="FRIENDS">👥 Jen přátelé</option>
                  <option value="PRIVATE">🔒 Jen já</option>
                </select>
              </label>

              <label class="f">
                <span class="lab">Rok narození</span>
                <input
                  v-model="form.birthYear"
                  class="inp"
                  inputmode="numeric"
                  placeholder="1998"
                />
              </label>

              <label class="f">
                <span class="lab">Viditelnost roku narození</span>
                <select v-model="form.birthYearVisibility" class="inp">
                  <option value="PUBLIC">🌍 Veřejně</option>
                  <option value="FRIENDS">👥 Jen přátelé</option>
                  <option value="PRIVATE">🔒 Jen já</option>
                </select>
                <div class="muted small">Doporučení: „Jen přátelé“.</div>
              </label>

              <div class="sp"></div>
              <div class="grid2">
                <label class="f">
                  <span class="lab">Narozeniny (den)</span>
                  <input
                    v-model="form.birthDay"
                    class="inp"
                    inputmode="numeric"
                    placeholder="např. 24"
                  />
                </label>
                <label class="f">
                  <span class="lab">Narozeniny (měsíc)</span>
                  <input
                    v-model="form.birthMonth"
                    class="inp"
                    inputmode="numeric"
                    placeholder="např. 12"
                  />
                </label>
                <label class="f">
                  <span class="lab">Kdo uvidí narozeniny (den + měsíc)</span>
                  <select v-model="form.birthdayVisibility" class="inp">
                    <option value="PUBLIC">🌍 Veřejně</option>
                    <option value="FRIENDS">👥 Jen přátelé</option>
                    <option value="PRIVATE">🔒 Jen já</option>
                  </select>
                </label>
              </div>
            </div>
            <!-- TM_CS_SOCIAL_IDENTITY_UI_V5 END -->

            <!-- TM_CS_PUBLIC_PROFILE_SAFE_V2_UI END -->
          </section>

          <section class="card" v-show="tab === 'soukromi'">
            <!-- TM_CS_PRIVACY_UI_V2 -->
            <div class="h">Soukromí</div>
            <div class="muted small">
              Kdo uvidí obsah a kdo s tebou může interagovat.
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Veřejnost profilu</span>
                <select v-model="form.profileVisibility" class="inp">
                  <option value="PUBLIC">🌍 Veřejný</option>
                  <option value="FRIENDS">👥 Jen přátelé</option>
                  <option value="PRIVATE">🔒 Jen já</option>
                </select>
                <div
                  class="muted small"
                  v-if="form.profileVisibility === 'PRIVATE'"
                >
                  Tip: soukromý profil skryje tvou veřejnou stránku pro ostatní.
                </div>
              </label>

              <label class="f">
                <span class="lab">Viditelnost příspěvků (default)</span>
                <select v-model="form.postsVisibility" class="inp">
                  <option value="PUBLIC">🌍 Veřejně</option>
                  <option value="FRIENDS">👥 Jen přátelé</option>
                  <option value="PRIVATE">🔒 Jen já</option>
                </select>
                <div class="muted small">
                  Ovlivní výchozí nastavení u nových příspěvků (pokud ho
                  uživatel nezmění).
                </div>
              </label>

              <label class="f">
                <span class="lab">Kdo ti může psát</span>
                <select v-model="form.messagesFrom" class="inp">
                  <option value="ALL">Kdokoli</option>
                  <option value="FRIENDS">Jen přátelé</option>
                  <option value="NOBODY">Nikdo</option>
                </select>
                <div class="muted small" v-if="form.messagesFrom === 'NOBODY'">
                  Pozor: nikdo ti nenapíše (ani nový zájemce).
                </div>
              </label>

              <label class="f">
                <span class="lab">Žádosti o přátelství</span>
                <select v-model="form.friendRequestsFrom" class="inp">
                  <option value="ALL">Kdokoli</option>
                  <option value="MUTUALS">Jen vzájemní</option>
                  <option value="NOBODY">Nikdo</option>
                </select>
                <div
                  class="muted small"
                  v-if="form.friendRequestsFrom === 'NOBODY'"
                >
                  Nebudeš dostávat žádosti o přátelství.
                </div>
              </label>
            </div>
            <!-- TM_CS_PRIVACY_UI_V2 END -->
          </section>

          <section class="card" v-show="tab === 'galerie'">
            <div class="h">Veřejná galerie</div>
            <div class="muted small">UI základ (backend napojíme potom).</div>
            <div class="sp"></div>
            <div class="cs-empty">
              <!-- TM_CS_GALLERY_IG_UI_V1 -->
              <div class="cs-gal">
                <div class="cs-gal__top">
                  <div class="cs-gal__title">Galerie</div>
                  <div class="cs-gal__muted">
                    Zatím frontend-only preview (telefon/tablet/PC). Backend
                    napojíme potom.
                  </div>
                </div>

                <div class="cs-gal__bar">
                  <div class="cs-gal__filters">
                    <button
                      class="btn btn--ghost"
                      type="button"
                      :class="{ active: __csGalFilter === 'all' }"
                      @click="__csGalFilter = 'all'"
                    >
                      Vše
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      :class="{ active: __csGalFilter === 'image' }"
                      @click="__csGalFilter = 'image'"
                    >
                      Fotky
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      :class="{ active: __csGalFilter === 'video' }"
                      @click="__csGalFilter = 'video'"
                    >
                      Videa
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      :class="{ active: __csGalFilter === 'audio' }"
                      @click="__csGalFilter = 'audio'"
                    >
                      Audio
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      :class="{ active: __csGalFilter === 'pdf' }"
                      @click="__csGalFilter = 'pdf'"
                    >
                      PDF
                    </button>
                  </div>

                  <div class="cs-gal__actions">
                    <button
                      class="btn"
                      type="button"
                      @click="__csGalPick"
                      :disabled="busy"
                    >
                      📤 Přidat média
                    </button>
                    <button
                      class="btn btn--ghost"
                      type="button"
                      @click="__csGalClearLocal"
                      :disabled="busy"
                    >
                      🧹 Vyčistit preview
                    </button>
                    <input
                      ref="__csGalPickEl"
                      class="hidfile"
                      type="file"
                      multiple
                      accept="image/*,video/*,audio/*,application/pdf"
                      @change="__csGalOnPick"
                    />
                  </div>
                </div>

                <div
                  class="cs-gal__drop"
                  :class="{ on: __csGalDragging }"
                  @dragover="__csGalDragOver"
                  @dragleave="__csGalDragLeave"
                  @drop="__csGalDrop"
                >
                  <div class="cs-gal__dropin">
                    <div class="cs-gal__dropicon">⬇️</div>
                    <div>
                      <div class="cs-gal__droptxt">
                        Drag &amp; drop sem (desktop) nebo klikni na
                        <b>Přidat média</b>.
                      </div>
                      <div class="cs-gal__dropsub">
                        Podpora: fotky, videa, audio, PDF • limit preview: 24
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  class="cs-gal__grid"
                  v-if="__csGalFiltered && __csGalFiltered.length"
                >
                  <button
                    class="cs-gal__tile"
                    v-for="(it, idx) in __csGalFiltered"
                    :key="it.id"
                    type="button"
                    @click="__csGalOpenLightbox(idx)"
                  >
                    <div class="cs-gal__badge" v-if="it.kind !== 'image'">
                      {{ String(it.kind || "").toUpperCase() }}
                    </div>
                    <img
                      v-if="it.kind === 'image'"
                      class="cs-gal__img"
                      :src="it.url"
                      alt=""
                    />
                    <video
                      v-else-if="it.kind === 'video'"
                      class="cs-gal__vid"
                      :src="it.url"
                      muted
                      playsinline
                      preload="metadata"
                    ></video>
                    <div v-else-if="it.kind === 'audio'" class="cs-gal__file">
                      <div class="cs-gal__fileicon">🎵</div>
                      <div class="cs-gal__filename">
                        {{ it.name || "Audio" }}
                      </div>
                    </div>
                    <div v-else class="cs-gal__file">
                      <div class="cs-gal__fileicon">📄</div>
                      <div class="cs-gal__filename">{{ it.name || "PDF" }}</div>
                    </div>
                    <div class="cs-gal__hover">
                      <div class="cs-gal__hoverin">
                        <span>👁️ Zobrazit</span
                        ><span v-if="it.server">🌐 URL</span
                        ><span v-else>📱 preview</span>
                      </div>
                    </div>
                  </button>
                </div>

                <div class="cs-empty" v-else>
                  Zatím tu nic není. Přidej fotky/videa/audio/pdf — bude to
                  moderní galerie 🎬📸
                </div>

                <div
                  class="cs-gal-lb"
                  v-if="__csGalLbOpen"
                  @click.self="__csGalCloseLightbox"
                  @touchstart="__csGalTouchStart"
                  @touchend="__csGalTouchEnd"
                >
                  <button
                    class="cs-gal-lb__close"
                    type="button"
                    @click="__csGalCloseLightbox"
                  >
                    ✕
                  </button>
                  <button
                    class="cs-gal-lb__nav cs-gal-lb__nav--l"
                    type="button"
                    @click="__csGalPrev"
                  >
                    ‹
                  </button>
                  <button
                    class="cs-gal-lb__nav cs-gal-lb__nav--r"
                    type="button"
                    @click="__csGalNext"
                  >
                    ›
                  </button>

                  <div class="cs-gal-lb__box">
                    <template
                      v-if="__csGalActive && __csGalActive.kind === 'image'"
                      ><img
                        class="cs-gal-lb__img"
                        :src="__csGalActive.url"
                        alt=""
                    /></template>
                    <template
                      v-else-if="
                        __csGalActive && __csGalActive.kind === 'video'
                      "
                      ><video
                        class="cs-gal-lb__video"
                        ref="__csGalLbVideoEl"
                        :src="__csGalActive.url"
                        controls
                        playsinline
                      ></video
                    ></template>
                    <template
                      v-else-if="
                        __csGalActive && __csGalActive.kind === 'audio'
                      "
                    >
                      <div class="cs-gal-lb__file">
                        <div class="cs-gal-lb__fileicon">🎵</div>
                        <div class="cs-gal-lb__filemeta">
                          <div class="cs-gal-lb__filename">
                            {{ __csGalActive.name || "Audio" }}
                          </div>
                          <audio
                            ref="__csGalLbAudioEl"
                            :src="__csGalActive.url"
                            controls
                          ></audio>
                        </div>
                      </div>
                    </template>
                    <template
                      v-else-if="__csGalActive && __csGalActive.kind === 'pdf'"
                    >
                      <div class="cs-gal-lb__file">
                        <div class="cs-gal-lb__fileicon">📄</div>
                        <div class="cs-gal-lb__filemeta">
                          <div class="cs-gal-lb__filename">
                            {{ __csGalActive.name || "PDF" }}
                          </div>
                          <a
                            class="btn btn--ghost"
                            :href="__csGalActive.url"
                            target="_blank"
                            rel="noopener"
                            >Otevřít PDF</a
                          >
                        </div>
                      </div>
                    </template>
                    <div class="cs-gal-lb__cap" v-if="__csGalActive">
                      <span class="cs-gal-lb__pill">{{
                        String(__csGalActive.kind || "").toUpperCase()
                      }}</span>
                      <span class="cs-gal-lb__pill" v-if="__csGalActive.server"
                        >🌐 URL</span
                      >
                      <span class="cs-gal-lb__pill" v-else>📱 preview</span>
                    </div>
                  </div>
                </div>
              </div>
              <!-- TM_CS_GALLERY_IG_UI_V1 END -->
            </div>
          </section>

          <section class="card" v-show="tab === 'vzdelani'">
            <!-- TM_CS_EDU_UI_V2 -->
            <div class="h">Vzdělání</div>
            <div class="muted small">
              Tyto údaje se zobrazují na profilu podle zvolené viditelnosti.
            </div>

            <div class="muted small">
              Přidej školy a položky se ti zobrazí na profilu (zatím ukládáme do
              settings).
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Škola</span>
                <input
                  v-model="__csEduDraft.school"
                  class="inp"
                  placeholder="např. SPŠE, VŠB, …"
                />
              </label>
              <label class="f">
                <span class="lab">Obor / zaměření</span>
                <input
                  v-model="__csEduDraft.field"
                  class="inp"
                  placeholder="např. IT, elektrotechnika…"
                />
              </label>

              <label class="f">
                <span class="lab">Od (rok)</span>
                <input
                  v-model="__csEduDraft.from"
                  class="inp"
                  inputmode="numeric"
                  placeholder="2012"
                />
              </label>
              <label class="f">
                <span class="lab">Do (rok)</span>
                <input
                  v-model="__csEduDraft.to"
                  class="inp"
                  inputmode="numeric"
                  placeholder="2016"
                  :disabled="__csEduDraft.current"
                />
                <div class="row" style="margin-top: 8px">
                  <label
                    class="muted small"
                    style="display: flex; gap: 8px; align-items: center"
                  >
                    <input type="checkbox" v-model="__csEduDraft.current" />
                    stále studuji
                  </label>
                </div>
              </label>
            </div>

            <div class="sp"></div>
            <label class="f">
              <span class="lab">Poznámka</span>
              <textarea
                v-model="__csEduDraft.note"
                class="inp ta"
                placeholder="stručně…"
              ></textarea>
            </label>

            <div class="sp"></div>
            <div class="row" style="gap: 10px; flex-wrap: wrap">
              <button class="btn" type="button" @click="__csEduUpsert">
                {{ __csEduDraft.id ? "💾 Uložit změny" : "➕ Přidat" }}
              </button>
              <button
                class="btn btn--ghost"
                type="button"
                @click="__csEduReset"
              >
                ↺ Vyčistit
              </button>
            </div>

            <div class="sp"></div>
            <div v-if="__csEduItems.length" class="cs-list">
              <div class="cs-list__row" v-for="it in __csEduItems" :key="it.id">
                <div class="cs-list__main">
                  <div style="font-weight: 700">{{ it.school || "Škola" }}</div>
                  <div class="muted small">
                    {{ it.field || "" }}
                    <span v-if="it.from || it.to || it.current"> • </span>
                    <span v-if="it.from">{{ it.from }}</span>
                    <span v-if="it.from && (it.to || it.current)">–</span>
                    <span v-if="it.current">současnost</span>
                    <span v-else-if="it.to">{{ it.to }}</span>
                  </div>
                  <div class="muted small" v-if="String(it.note || '').trim()">
                    {{ it.note }}
                  </div>
                </div>
                <div class="cs-list__act">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csEduEdit(it)"
                  >
                    ✏️
                  </button>
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csEduRemove(it)"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="cs-empty">
              Zatím tu nic není. Přidej první položku. 🎓
            </div>
            <!-- TM_CS_EDU_UI_V2 END -->
          </section>

          <section class="card" v-show="tab === 'prace'">
            <!-- TM_CS_WORK_UI_V2 -->
            <!-- TM_CS_WORK_VISIBILITY_V12B_MARK -->
            <div class="h">Zaměstnání</div>
            <div class="muted small">
              Historie práce / projektů (zatím ukládáme do settings).
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Firma / projekt</span>
                <input
                  v-model="__csWorkDraft.company"
                  class="inp"
                  placeholder="např. Trezzo, servis, …"
                />
              </label>
              <label class="f">
                <span class="lab">Pozice / role</span>
                <input
                  v-model="__csWorkDraft.role"
                  class="inp"
                  placeholder="např. vývojář, mechanik…"
                />
              </label>
              <label class="f">
                <span class="lab">Viditelnost zaměstnání</span>
                <select v-model="__csWorkDraft.visibility" class="inp">
                  <option value="PUBLIC">🌍 Veřejně</option>
                  <option value="FRIENDS">👥 Jen přátelé</option>
                  <option value="PRIVATE">🔒 Jen já</option>
                </select>
              </label>

              <label class="f">
                <span class="lab">Od (rok)</span>
                <input
                  v-model="__csWorkDraft.from"
                  class="inp"
                  inputmode="numeric"
                  placeholder="2020"
                />
              </label>
              <label class="f">
                <span class="lab">Do (rok)</span>
                <input
                  v-model="__csWorkDraft.to"
                  class="inp"
                  inputmode="numeric"
                  placeholder="2024"
                  :disabled="__csWorkDraft.current"
                />
                <div class="row" style="margin-top: 8px">
                  <label
                    class="muted small"
                    style="display: flex; gap: 8px; align-items: center"
                  >
                    <input type="checkbox" v-model="__csWorkDraft.current" />
                    stále zde pracuji
                  </label>
                </div>
              </label>
            </div>

            <div class="sp"></div>
            <label class="f">
              <span class="lab">Popis</span>
              <textarea
                v-model="__csWorkDraft.note"
                class="inp ta"
                placeholder="co jsi dělal, čím ses zabýval…"
              ></textarea>
            </label>

            <div class="sp"></div>
            <div class="row" style="gap: 10px; flex-wrap: wrap">
              <button class="btn" type="button" @click="__csWorkUpsert">
                {{ __csWorkDraft.id ? "💾 Uložit změny" : "➕ Přidat" }}
              </button>
              <button
                class="btn btn--ghost"
                type="button"
                @click="__csWorkReset"
              >
                ↺ Vyčistit
              </button>
            </div>

            <div class="sp"></div>
            <div v-if="__csWorkItems.length" class="cs-list">
              <div
                class="cs-list__row"
                v-for="it in __csWorkItems"
                :key="it.id"
              >
                <div class="cs-list__main">
                  <div style="font-weight: 700">
                    {{ it.company || "Firma" }}
                  </div>
                  <div class="muted small">
                    {{ it.role || "" }}
                    <span v-if="it.from || it.to || it.current"> • </span>
                    <span v-if="it.from">{{ it.from }}</span>
                    <span v-if="it.from && (it.to || it.current)">–</span>
                    <span v-if="it.current">současnost</span>
                    <span v-else-if="it.to">{{ it.to }}</span>
                  </div>
                  <div class="muted small" v-if="String(it.note || '').trim()">
                    {{ it.note }}
                  </div>
                </div>
                <div class="cs-list__act">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csWorkEdit(it)"
                  >
                    ✏️
                  </button>
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csWorkRemove(it)"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="cs-empty">
              Zatím tu nic není. Přidej první práci. 💼
            </div>
            <!-- TM_CS_WORK_UI_V2 END -->
          </section>

          <section class="card" v-show="tab === 'blokace'">
            <!-- TM_CS_BLOCKS_UI_V2 -->
            <div class="h">Blokace</div>
            <div class="muted small">
              Zablokovaní uživatelé (zatím ukládáme do settings). Blokace skryje
              interakce a zamezí kontaktu.
            </div>
            <div class="sp"></div>

            <div class="grid2">
              <label class="f">
                <span class="lab">Uživatel (handle / email / id)</span>
                <input
                  v-model="__csBlockDraft.q"
                  class="inp"
                  placeholder="např. nekdo123 / email@…"
                />
              </label>
              <label class="f">
                <span class="lab">Důvod blokace (volitelně)</span>
                <input
                  v-model="__csBlockDraft.reason"
                  class="inp"
                  placeholder="např. spam"
                />
              </label>
            </div>

            <div class="sp"></div>
            <div class="grid2">
              <label class="f">
                <span class="lab">Typ nahlášení</span>
                <select v-model="__csBlockDraft.reportType" class="inp">
                  <option value="SPAM">🚫 Spam</option>
                  <option value="HARASSMENT">😡 Obtěžování</option>
                  <option value="SCAM">🎣 Podvod</option>
                  <option value="OTHER">❓ Jiné</option>
                </select>
              </label>
              <label class="f">
                <span class="lab">Poznámka k nahlášení (volitelně)</span>
                <input
                  v-model="__csBlockDraft.reportNote"
                  class="inp"
                  placeholder="stručně popiš problém…"
                />
              </label>
            </div>

            <div class="row" style="margin-top: 8px">
              <label
                class="muted small"
                style="display: flex; gap: 8px; align-items: center"
              >
                <input type="checkbox" v-model="__csBlockDraft.alsoReport" />
                při blokaci zároveň poslat nahlášení (doporučeno)
              </label>
            </div>
            <div class="sp"></div>
            <div class="row" style="gap: 10px; flex-wrap: wrap">
              <button
                class="btn"
                type="button"
                @click="__csBlockAddAndMaybeReport"
              >
                ⛔ Zablokovat
              </button>
              <button
                class="btn btn--ghost"
                type="button"
                @click="__csBlockReport()"
              >
                🚩 Nahlásit
              </button>
              <button
                class="btn btn--ghost"
                type="button"
                @click="__csBlockReset"
              >
                ↺ Vyčistit
              </button>
            </div>

            <div class="sp"></div>
            <div v-if="__csBlocks.length" class="cs-list">
              <div class="cs-list__row" v-for="it in __csBlocks" :key="it.id">
                <div class="cs-list__main">
                  <div style="font-weight: 700">{{ it.q }}</div>
                  <div class="muted small" v-if="it.reportedTs">
                    ✅ Nahlášeno
                    <span v-if="it.reportedType">({{ it.reportedType }})</span>
                  </div>
                  <div
                    class="muted small"
                    v-if="String(it.reason || '').trim()"
                  >
                    {{ it.reason }}
                  </div>
                  <div class="muted small">
                    {{ new Date(it.ts).toLocaleString() }}
                  </div>
                </div>
                <div class="cs-list__act">
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csBlockReport(it)"
                  >
                    🚩 Nahlásit
                  </button>
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="__csBlockRemove(it)"
                  >
                    ✅ Odblokovat
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="cs-empty">Zatím nemáš nikoho blokovaného.</div>
            <!-- TM_CS_BLOCKS_UI_V2 END -->
          </section>
        </section>
      </div>
    </main>
    <!-- /TM_CS_UI_MAIN_V3 -->

    <div v-if="toastMsg" class="toast" role="status" aria-live="polite">
      {{ toastMsg }}
    </div>
  </div>
</template>

<script setup>
// TM_CS_UI_CZ_V7
// TM_CS_UI_CZ_V8
// TM_CS_UI_CZ_V9
// TM_CS_BLOCKS_REPORT_V13B
// TM_CS_SOCIAL_IDENTITY_V6_FIXED
// TM_CS_UPLOAD_AVATAR_COVER_V2 (upload helpers)
import { ref as __csRef } from "vue";

const __csAvatarFileEl = __csRef(null);
const __csCoverFileEl = __csRef(null);

function __csPickAvatar() {
  try {
    __csAvatarFileEl.value && __csAvatarFileEl.value.click();
  } catch (_e) {}
}
function __csPickCover() {
  try {
    __csCoverFileEl.value && __csCoverFileEl.value.click();
  } catch (_e) {}
}

function __csPickUrlFromUpload(out, kind) {
  const d = out && typeof out === "object" ? out.data || out : out;
  const prof =
    d && typeof d === "object"
      ? d.profile || (d.settings && d.settings.profile) || null
      : null;

  if (kind === "avatar") {
    return (
      (d && d.avatarUrl) ||
      (d && d.url) ||
      (prof && prof.avatarUrl) ||
      (d && d.creator && d.creator.profile && d.creator.profile.avatarUrl) ||
      ""
    );
  }
  return (
    (d && d.coverUrl) ||
    (d && d.url) ||
    (prof && (prof.coverUrl || prof.bannerUrl)) ||
    (d &&
      d.creator &&
      d.creator.profile &&
      (d.creator.profile.coverUrl || d.creator.profile.bannerUrl)) ||
    ""
  );
}

async function __csUploadOne(endpoint, file) {
  const fd = new FormData();
  fd.append("file", file);

  const res = await fetch(endpoint, {
    method: "POST",
    body: fd,
    credentials: "include",
  });

  let out = null;
  try {
    out = await res.json();
  } catch (_e) {
    out = null;
  }

  if (!res.ok || !out || out.ok === false) {
    const msg =
      out?.error?.message || out?.message || `UPLOAD_FAILED_${res.status}`;
    throw new Error(String(msg));
  }

  return out;
}

async function __csOnAvatarFile(ev) {
  const f = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
  if (!f) return;
  busy.value = true;
  error.value = "";
  okMsg.value = "";
  try {
    const out = await __csUploadOne(
      "/api/v1/creators/me/settings/profile/avatar",
      f,
    );
    const url = String(__csPickUrlFromUpload(out, "avatar") || "").trim();
    if (url) form.profileAvatarUrl = url;
    okMsg.value = "Avatar uložen ✅";
    try {
      await load();
    } catch (_e) {}
  } catch (e) {
    error.value =
      e && e.message ? String(e.message) : String(e || "Upload failed");
  } finally {
    try {
      if (ev && ev.target) ev.target.value = "";
    } catch (_e) {}
    busy.value = false;
  }
}

async function __csOnCoverFile(ev) {
  const f = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
  if (!f) return;
  busy.value = true;
  error.value = "";
  okMsg.value = "";
  try {
    const out = await __csUploadOne(
      "/api/v1/creators/me/settings/profile/cover",
      f,
    );
    const url = String(__csPickUrlFromUpload(out, "cover") || "").trim();
    if (url) form.profileCoverUrl = url;
    okMsg.value = "Cover uložen ✅";
    try {
      await load();
    } catch (_e) {}
  } catch (e) {
    error.value =
      e && e.message ? String(e.message) : String(e || "Upload failed");
  } finally {
    try {
      if (ev && ev.target) ev.target.value = "";
    } catch (_e) {}
    busy.value = false;
  }
}
// TM_CS_UPLOAD_AVATAR_COVER_V2 END
import {
  ref,
  reactive,
  onMounted,
  computed,
  watch,
  onBeforeUnmount,
} from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const busy = ref(false);
const error = ref("");
const okMsg = ref("");
const toastMsg = ref("");

// TM_CS_SCRIPT_UI_V3
const tab = ref("profil");
// /TM_CS_SCRIPT_UI_V3

// TM_CS_GALLERY_IG_SCRIPT_V1 (moderní galerie FE only; backend later)
const __csGalPickEl = ref(null);
const __csGalDragging = ref(false);
const __csGalFilter = ref("all"); // all|image|video|audio|pdf
const __csGalLocal = ref([]); // { id, kind, url, name, size, ts }
const __csGalLbOpen = ref(false);
const __csGalLbIndex = ref(0);

const __csGalTouchX = ref(0);
const __csGalTouchY = ref(0);
const __csGalLbVideoEl = ref(null);
const __csGalLbAudioEl = ref(null);

function __csGalPick() {
  try {
    __csGalPickEl.value && __csGalPickEl.value.click();
  } catch (_e) {}
}

function __csGalGuessKindFromUrl(u) {
  try {
    const s = String(u || "").toLowerCase();
    if (s.endsWith(".pdf")) return "pdf";
    if (
      s.endsWith(".mp4") ||
      s.endsWith(".webm") ||
      s.endsWith(".mov") ||
      s.endsWith(".m4v")
    )
      return "video";
    if (
      s.endsWith(".mp3") ||
      s.endsWith(".wav") ||
      s.endsWith(".m4a") ||
      s.endsWith(".aac") ||
      s.endsWith(".ogg")
    )
      return "audio";
    return "image";
  } catch (_e) {
    return "image";
  }
}

function __csGalGuessKindFromFile(f) {
  try {
    const t = String(f && f.type ? f.type : "").toLowerCase();
    if (t.indexOf("pdf") >= 0) return "pdf";
    if (t.indexOf("video/") === 0) return "video";
    if (t.indexOf("audio/") === 0) return "audio";
    if (t.indexOf("image/") === 0) return "image";
    return __csGalGuessKindFromUrl(f && f.name ? f.name : "");
  } catch (_e) {
    return "image";
  }
}

function __csGalRevokeUrl(u) {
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

function __csGalClearLocal() {
  try {
    const arr = Array.isArray(__csGalLocal.value) ? __csGalLocal.value : [];
    for (const it of arr) {
      try {
        __csGalRevokeUrl(it && it.url);
      } catch (_e) {}
    }
  } catch (_e) {}
  __csGalLocal.value = [];
  try {
    toast("Lokální preview vyčištěno.");
  } catch (_e) {}
}

function __csGalOnFiles(filesLike) {
  try {
    const files = Array.from(filesLike || []).filter(Boolean);
    if (!files.length) return;
    const max = 100000; // no hard limit (FE)
    const cur = Array.isArray(__csGalLocal.value) ? __csGalLocal.value : [];
    const room = Math.max(0, max - cur.length);
    const take = files.slice(0, room);

    const next = cur.slice();
    for (const f of take) {
      const kind = __csGalGuessKindFromFile(f);
      let url = "";
      try {
        url =
          typeof URL !== "undefined" && URL.createObjectURL
            ? URL.createObjectURL(f)
            : "";
      } catch (_e) {
        url = "";
      }
      if (!url) continue;
      next.push({
        id: "loc_" + Date.now() + "_" + Math.random().toString(16).slice(2),
        kind,
        url,
        name: String(f.name || ""),
        size: Number(f.size || 0),
        ts: Date.now(),
      });
    }
    __csGalLocal.value = next;
    try {
      toast("Přidáno: " + String(take.length) + " soubor(ů) (lokální preview)");
    } catch (_e) {}
  } catch (_e) {}
}

function __csGalOnPick(ev) {
  try {
    const el = ev && ev.target ? ev.target : null;
    const files = el && el.files ? el.files : [];
    __csGalOnFiles(files);
  } catch (_e) {}
  try {
    if (ev && ev.target) ev.target.value = "";
  } catch (_e) {}
}

function __csGalDragOver(e) {
  try {
    if (e && e.preventDefault) e.preventDefault();
    __csGalDragging.value = true;
  } catch (_e) {}
}
function __csGalDragLeave(e) {
  try {
    if (e && e.preventDefault) e.preventDefault();
    __csGalDragging.value = false;
  } catch (_e) {}
}
function __csGalDrop(e) {
  try {
    if (e && e.preventDefault) e.preventDefault();
    __csGalDragging.value = false;
    const dt = e && e.dataTransfer ? e.dataTransfer : null;
    const files = dt && dt.files ? dt.files : [];
    __csGalOnFiles(files);
  } catch (_e) {}
}

const __csGalServerItems = computed(() => {
  try {
    const raw = String(form.profileGalleryCsv || "");
    const parts = raw
      .split(",")
      .map((x) => String(x || "").trim())
      .filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const u of parts) {
      if (seen.has(u)) continue;
      seen.add(u);
      out.push({
        id: "srv_" + u,
        kind: __csGalGuessKindFromUrl(u),
        url: u,
        name: "",
        size: 0,
        ts: 0,
        server: true,
      });
    }
    return out;
  } catch (_e) {
    return [];
  }
});

const __csGalAllItems = computed(() => {
  const srv = Array.isArray(__csGalServerItems.value)
    ? __csGalServerItems.value
    : [];
  const loc = Array.isArray(__csGalLocal.value) ? __csGalLocal.value : [];
  return srv.concat(loc);
});

const __csGalFiltered = computed(() => {
  const f = String(__csGalFilter.value || "all").toLowerCase();
  const all = Array.isArray(__csGalAllItems.value) ? __csGalAllItems.value : [];
  if (f === "all") return all;
  return all.filter(
    (it) => String(it && it.kind ? it.kind : "").toLowerCase() === f,
  );
});

function __csGalOpenLightbox(idx) {
  try {
    const list = Array.isArray(__csGalFiltered.value)
      ? __csGalFiltered.value
      : [];
    const i = Math.max(
      0,
      Math.min(Number(idx || 0), Math.max(0, list.length - 1)),
    );
    __csGalLbIndex.value = i;
    __csGalLbOpen.value = true;
  } catch (_e) {}
}
function __csGalCloseLightbox() {
  try {
    __csGalPauseMedia();
    __csGalLbOpen.value = false;
  } catch (_e) {}
}
function __csGalNext() {
  try {
    __csGalPauseMedia();
    const list = Array.isArray(__csGalFiltered.value)
      ? __csGalFiltered.value
      : [];
    if (!list.length) return;
    __csGalLbIndex.value = (__csGalLbIndex.value + 1) % list.length;
  } catch (_e) {}
}
function __csGalPrev() {
  try {
    __csGalPauseMedia();
    const list = Array.isArray(__csGalFiltered.value)
      ? __csGalFiltered.value
      : [];
    if (!list.length) return;
    __csGalLbIndex.value =
      (__csGalLbIndex.value - 1 + list.length) % list.length;
  } catch (_e) {}
}

const __csGalActive = computed(() => {
  try {
    const list = Array.isArray(__csGalFiltered.value)
      ? __csGalFiltered.value
      : [];
    return list[Number(__csGalLbIndex.value || 0)] || null;
  } catch (_e) {
    return null;
  }
});

function __csGalPauseMedia() {
  try {
    if (__csGalLbVideoEl.value && __csGalLbVideoEl.value.pause)
      __csGalLbVideoEl.value.pause();
  } catch (_e) {}
  try {
    if (__csGalLbAudioEl.value && __csGalLbAudioEl.value.pause)
      __csGalLbAudioEl.value.pause();
  } catch (_e) {}
}
// TM_CS_GALLERY_SWIPE_GUARDS_V1
function __csGalIgnoreSwipeTarget(e) {
  try {
    const t = e && e.target ? e.target : null;
    if (!t) return false;
    if (!t.closest) return false;
    const hit = t.closest(
      "button, a, video, audio, input, textarea, select, .cs-gal-lb__nav, .cs-gal-lb__close",
    );
    return !!hit;
  } catch (_e) {
    return false;
  }
}

function __csGalTouchStart(e) {
  try {
    if (!__csGalLbOpen.value) return;
    if (__csGalIgnoreSwipeTarget(e)) {
      __csGalTouchX.value = 0;
      __csGalTouchY.value = 0;
      return;
    }
    if (!e || !e.touches || e.touches.length !== 1) return;
    const t = e.touches[0];
    __csGalTouchX.value = Number(t.clientX || 0);
    __csGalTouchY.value = Number(t.clientY || 0);
  } catch (_e) {}
}

function __csGalTouchEnd(e) {
  try {
    if (!__csGalLbOpen.value) return;
    if (__csGalIgnoreSwipeTarget(e)) {
      __csGalTouchX.value = 0;
      __csGalTouchY.value = 0;
      return;
    }
    if (!e || !e.changedTouches || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = Number(t.clientX || 0) - Number(__csGalTouchX.value || 0);
    const dy = Number(t.clientY || 0) - Number(__csGalTouchY.value || 0);

    // reset always (prevents stale swipe)
    __csGalTouchX.value = 0;
    __csGalTouchY.value = 0;

    if (Math.abs(dx) < 40) return;
    if (Math.abs(dx) <= Math.abs(dy)) return;
    if (dx < 0) __csGalNext();
    else __csGalPrev();
  } catch (_e) {}
}

function __csGalKeydown(e) {
  try {
    if (!__csGalLbOpen.value) return;
    const k = e && (e.key || e.code || "");
    if (k === "Escape" || k === "Esc") {
      if (e && e.preventDefault) e.preventDefault();
      __csGalCloseLightbox();
    } else if (k === "ArrowRight") {
      if (e && e.preventDefault) e.preventDefault();
      __csGalNext();
    } else if (k === "ArrowLeft") {
      if (e && e.preventDefault) e.preventDefault();
      __csGalPrev();
    }
  } catch (_e) {}
}

onMounted(() => {
  try {
    window.addEventListener("keydown", __csGalKeydown);
  } catch (_e) {}
});
onBeforeUnmount(() => {
  try {
    window.removeEventListener("keydown", __csGalKeydown);
  } catch (_e) {}
  try {
    __csGalClearLocal();
  } catch (_e) {}
});

watch(
  () => __csGalLbOpen.value,
  (on) => {
    try {
      const h =
        document && document.documentElement ? document.documentElement : null;
      const b = document && document.body ? document.body : null;
      if (on) {
        if (h) h.style.overflow = "hidden";
        if (b) b.style.overflow = "hidden";
      } else {
        if (h) h.style.overflow = "";
        if (b) b.style.overflow = "";
      }
    } catch (_e) {}
  },
);
// TM_CS_GALLERY_IG_SCRIPT_V1 END
function toast(msg) {
  toastMsg.value = String(msg || "");
  setTimeout(() => (toastMsg.value = ""), 2200);
}

async function apiJson(path, opt = {}) {
  const res = await fetch(path, {
    credentials: "include",
    headers: { "content-type": "application/json", ...(opt.headers || {}) },
    ...opt,
  });
  const txt = await res.text();
  let j = null;
  try {
    j = txt ? JSON.parse(txt) : null;
  } catch (e) {}
  if (!res.ok) {
    const m =
      (j && (j.message || j.error)) || res.statusText || "Request failed";
    throw new Error(m);
  }
  return j;
}
async function apiTryJson(path, opt = {}) {
  try {
    return await apiJson(path, opt);
  } catch (e) {
    return null;
  }
}

function goBack() {
  router.back();
}

function goToMyDashboard() {
  const u = window.__TREZZO_APP__?.currentUser || null;
  const raw =
    u?.accountType ||
    u?.tier ||
    u?.membership ||
    u?.plan ||
    localStorage.getItem("accountType") ||
    "FREE";
  const t = String(raw || "FREE").toUpperCase();
  if (t === "ADMIN") return router.push("/admin/dashboard").catch(() => {});
  if (t === "BIZ") return router.push("/biz/dashboard").catch(() => {});
  if (t === "PLUS") return router.push("/plus/dashboard").catch(() => {});
  return router
    .push("/free/dashboard")
    .catch(() => router.push("/ucet").catch(() => {}));
}

const form = reactive({
  isPublic: true,
  galleryVisibility: "PUBLIC",
  messagesFrom: "ALL",
  friendRequestsFrom: "ALL",

  // TM_CS_FORM_EXT_V3
  profileVisibility: "PUBLIC",
  postsVisibility: "PUBLIC",
  // /TM_CS_FORM_EXT_V3
  displayName: "",
  handle: "",

  // TM_CS_SOCIAL_IDENTITY_FORM_V4
  firstName: "",
  lastName: "",
  hometown: "",
  birthYear: "",
  hometownVisibility: "PUBLIC",
  birthYearVisibility: "FRIENDS",
  // TM_CS_SOCIAL_IDENTITY_V6_FIXED
  birthMonth: "", // 1-12
  birthDay: "", // 1-31
  birthdayVisibility: "FRIENDS", // day+month visibility
  emailVisibility: "FRIENDS",
  phoneVisibility: "FRIENDS",
  // TM_CS_SOCIAL_IDENTITY_V6_FIXED END
  // TM_CS_SOCIAL_IDENTITY_FORM_V4 END
  city: "",
  website: "",
  bio: "",

  // TM_CS_PUBLIC_PROFILE_SAFE_V2_FORM
  profileBio: "",
  profileWebsite2: "",
  profileLocation: "",
  profileEmailPublic: "",
  profilePhonePublic: "",
  profileLinksCsv: "",
  // TM_CS_PLATFORM_LINKS_V3
  profileInstagram: "",
  profileFacebook: "",
  profileYoutube: "",
  profileTiktok: "",
  profileThreads: "",
  profileX: "",
  // /TM_CS_PLATFORM_LINKS_V3
  profileCategoriesCsv: "",
  // TM_CS_PUBLIC_PROFILE_SAFE_V3
  profileAvatarUrl: "",
  profileCoverUrl: "",
  profileGalleryCsv: "",
  // TM_CS_PUBLIC_PROFILE_SAFE_V3 END
  // TM_CS_PUBLIC_PROFILE_SAFE_V2_FORM END
});

// TM_CS_EDU_WORK_BLOCK_SCRIPT_V8
// TM_CS_EDU_UI_V10
// Persist in form.education / form.jobs / form.blocks (saved in payload below)
if (!Array.isArray(form.education)) form.education = [];
if (!Array.isArray(form.jobs)) form.jobs = [];
if (!Array.isArray(form.blocks)) form.blocks = [];

const __csEduItems = computed(() =>
  Array.isArray(form.education) ? form.education : [],
);
const __csWorkItems = computed(() =>
  Array.isArray(form.jobs) ? form.jobs : [],
);
const __csBlocks = computed(() =>
  Array.isArray(form.blocks) ? form.blocks : [],
);

const __csEduDraft = reactive({
  visibility: "PUBLIC",
  id: "",
  school: "",
  field: "",
  from: "",
  to: "",
  current: false,
  note: "",
});
const __csWorkDraft = reactive({
  // TM_CS_WORK_VISIBILITY_V12C_FIX
  visibility: "PUBLIC",
  // TM_CS_WORK_VISIBILITY_V12C_FIX END
  id: "",
  company: "",
  role: "",
  from: "",
  to: "",
  current: false,
  note: "",
});
const __csBlockDraft = reactive({
  q: "",
  reason: "",
  reportType: "SPAM",
  reportNote: "",
  alsoReport: true,
});

function __csId(prefix) {
  try {
    return (
      String(prefix || "id") +
      "_" +
      Date.now() +
      "_" +
      Math.random().toString(16).slice(2)
    );
  } catch (_e) {
    return String(prefix || "id") + "_" + Date.now();
  }
}

function __csEduReset() {
  __csEduDraft.visibility = "PUBLIC";
  __csEduDraft.id = "";
  __csEduDraft.school = "";
  __csEduDraft.field = "";
  __csEduDraft.from = "";
  __csEduDraft.to = "";
  __csEduDraft.current = false;
  __csEduDraft.note = "";
}
function __csEduEdit(it) {
  if (!it) return;
  __csEduDraft.visibility = String(it.visibility || "PUBLIC").toUpperCase();
  __csEduDraft.id = String(it.id || "");
  __csEduDraft.school = String(it.school || "");
  __csEduDraft.field = String(it.field || "");
  __csEduDraft.from = String(it.from || "");
  __csEduDraft.to = String(it.to || "");
  __csEduDraft.current = !!it.current;
  __csEduDraft.note = String(it.note || "");
}
function __csEduRemove(it) {
  const id = String(it && it.id ? it.id : "");
  const arr = Array.isArray(form.education) ? form.education.slice() : [];
  form.education = arr.filter((x) => String(x && x.id ? x.id : "") !== id);
}
function __csEduUpsert() {
  const school = String(__csEduDraft.school || "").trim();
  if (!school) return;
  const item = {
    id: __csEduDraft.id ? String(__csEduDraft.id) : __csId("edu"),
    visibility: String(__csEduDraft.visibility || "PUBLIC").toUpperCase(),
    school,
    field: String(__csEduDraft.field || "").trim(),
    from: String(__csEduDraft.from || "").trim(),
    to: __csEduDraft.current ? "" : String(__csEduDraft.to || "").trim(),
    current: !!__csEduDraft.current,
    note: String(__csEduDraft.note || "").trim(),
  };
  const arr = Array.isArray(form.education) ? form.education.slice() : [];
  const idx = arr.findIndex(
    (x) => String(x && x.id ? x.id : "") === String(item.id),
  );
  if (idx >= 0) arr[idx] = item;
  else arr.unshift(item);
  form.education = arr;
  __csEduReset();
}

function __csWorkReset() {
  __csWorkDraft.visibility = "PUBLIC";
  __csWorkDraft.id = "";
  __csWorkDraft.company = "";
  __csWorkDraft.role = "";
  __csWorkDraft.from = "";
  __csWorkDraft.to = "";
  __csWorkDraft.current = false;
  __csWorkDraft.note = "";
}
function __csWorkEdit(it) {
  if (!it) return;
  __csWorkDraft.visibility = String(it.visibility || "PUBLIC").toUpperCase();
  __csWorkDraft.id = String(it.id || "");
  __csWorkDraft.company = String(it.company || "");
  __csWorkDraft.role = String(it.role || "");
  __csWorkDraft.from = String(it.from || "");
  __csWorkDraft.to = String(it.to || "");
  __csWorkDraft.current = !!it.current;
  __csWorkDraft.note = String(it.note || "");
}
function __csWorkRemove(it) {
  const id = String(it && it.id ? it.id : "");
  const arr = Array.isArray(form.jobs) ? form.jobs.slice() : [];
  form.jobs = arr.filter((x) => String(x && x.id ? x.id : "") !== id);
}
function __csWorkUpsert() {
  const company = String(__csWorkDraft.company || "").trim();
  if (!company) return;
  const item = {
    id: __csWorkDraft.id ? String(__csWorkDraft.id) : __csId("work"),
    visibility: String(__csWorkDraft.visibility || "PUBLIC").toUpperCase(),
    company,
    role: String(__csWorkDraft.role || "").trim(),
    from: String(__csWorkDraft.from || "").trim(),
    to: __csWorkDraft.current ? "" : String(__csWorkDraft.to || "").trim(),
    current: !!__csWorkDraft.current,
    note: String(__csWorkDraft.note || "").trim(),
  };
  const arr = Array.isArray(form.jobs) ? form.jobs.slice() : [];
  const idx = arr.findIndex(
    (x) => String(x && x.id ? x.id : "") === String(item.id),
  );
  if (idx >= 0) arr[idx] = item;
  else arr.unshift(item);
  form.jobs = arr;
  __csWorkReset();
}

function __csBlockReset() {
  __csBlockDraft.q = "";
  __csBlockDraft.reason = "";
  __csBlockDraft.reportType = "SPAM";
  __csBlockDraft.reportNote = "";
  __csBlockDraft.alsoReport = true;
}
function __csBlockAdd() {
  const q = String(__csBlockDraft.q || "").trim();
  const reason = String(__csBlockDraft.reason || "").trim();
  if (!q) return;
  const arr = Array.isArray(form.blocks) ? form.blocks.slice() : [];
  const exists = arr.some(
    (x) => String(x && x.q ? x.q : "").toLowerCase() === q.toLowerCase(),
  );
  if (exists) return;
  arr.unshift({ id: __csId("blk"), q, reason, ts: Date.now() });
  form.blocks = arr;
  __csBlockReset();
}

// TM_CS_BLOCKS_REPORT_UI_V13
async function __csBlockReport(arg) {
  try {
    const q =
      typeof arg === "string"
        ? String(arg || "").trim()
        : String((arg && arg.q) || __csBlockDraft.q || "").trim();
    if (!q) return toast("Vyber uživatele k nahlášení.");

    const type = String(
      (arg && arg.reportType) || __csBlockDraft.reportType || "SPAM",
    ).toUpperCase();
    const note = String(
      (arg && arg.reportNote) || __csBlockDraft.reportNote || "",
    ).trim();

    const payload = {
      target: q,
      type,
      note,
      context: "creator_settings_blocks",
      createdAt: new Date().toISOString(),
    };

    const endpoints = [
      "/api/v1/reports",
      "/api/reports",
      "/api/moderation/reports",
    ];
    let sent = false;
    for (const url of endpoints) {
      const res = await apiTryJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res) {
        sent = true;
        break;
      }
    }

    try {
      const arr = Array.isArray(form.blocks) ? form.blocks.slice() : [];
      const low = q.toLowerCase();
      const i = arr.findIndex(
        (x) => String((x && x.q) || "").toLowerCase() === low,
      );
      if (i >= 0) {
        arr[i] = {
          ...(arr[i] || {}),
          reportedTs: Date.now(),
          reportedType: type,
        };
        form.blocks = arr;
      }
    } catch (_e) {}

    toast(
      sent
        ? "Nahlášení odesláno."
        : "Nahlášení uloženo (backend zatím není napojen).",
    );
  } catch (_e) {
    toast("Nahlášení se nepovedlo. Zkus to prosím znovu.");
  }
}

async function __csBlockAddAndMaybeReport() {
  const q = String(__csBlockDraft.q || "").trim();
  const type = String(__csBlockDraft.reportType || "SPAM").toUpperCase();
  const note = String(__csBlockDraft.reportNote || "").trim();
  const also = !!__csBlockDraft.alsoReport;
  __csBlockAdd();
  if (also && q)
    await __csBlockReport({ q, reportType: type, reportNote: note });
}
// TM_CS_BLOCKS_REPORT_UI_V13 END

function __csBlockRemove(it) {
  const id = String(it && it.id ? it.id : "");
  const arr = Array.isArray(form.blocks) ? form.blocks.slice() : [];
  form.blocks = arr.filter((x) => String(x && x.id ? x.id : "") !== id);
}
// TM_CS_EDU_WORK_BLOCK_SCRIPT_V8 END

async function load() {
  busy.value = true;
  error.value = "";
  okMsg.value = "";

  const auth = await apiTryJson("/api/auth/me");
  const creator =
    (await apiTryJson("/api/v1/creators/me")) ||
    (await apiTryJson("/api/creators/me"));

  // TM_CS_PUBLIC_PROFILE_SAFE_V2 (load settings.profile)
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

  // TM_CS_SOCIAL_IDENTITY_LOAD_V4
  if (sp) {
    form.firstName = String(sp?.firstName || "").trim();
    form.lastName = String(sp?.lastName || "").trim();
    form.hometown = String(sp?.hometown || "").trim();
    form.birthYear = String(sp?.birthYear || "").trim();
    form.hometownVisibility = String(
      sp?.hometownVisibility || "PUBLIC",
    ).toUpperCase();
    form.birthYearVisibility = String(
      sp?.birthYearVisibility || "FRIENDS",
    ).toUpperCase();
    // TM_CS_SOCIAL_IDENTITY_V6_FIXED
    form.birthMonth = String(sp?.birthMonth || "").trim();
    form.birthDay = String(sp?.birthDay || "").trim();
    form.birthdayVisibility = String(
      sp?.birthdayVisibility || "FRIENDS",
    ).toUpperCase();
    form.emailVisibility = String(
      sp?.emailVisibility || "FRIENDS",
    ).toUpperCase();
    form.phoneVisibility = String(
      sp?.phoneVisibility || "FRIENDS",
    ).toUpperCase();
    // TM_CS_SOCIAL_IDENTITY_V6_FIXED END
  }
  // TM_CS_SOCIAL_IDENTITY_LOAD_V4 END
  try {
    form.profileBio = String(sp?.bio || "").trim();
    form.profileWebsite2 = String(sp?.website || "").trim();
    if (/tm-save-test\.local/i.test(form.profileWebsite2)) form.profileWebsite2 = "";
    form.profileLocation = String(sp?.location || "").trim();
    form.profileEmailPublic = String(sp?.emailPublic || "").trim();
    form.profilePhonePublic = String(sp?.phonePublic || "").trim();
    form.profileLinksCsv = Array.isArray(sp?.links) ? sp.links.join(", ") : "";
      // TM_CS_PLATFORM_LINKS_V3
      const __links = Array.isArray(sp?.links) ? sp.links.map((x) => String(x || "").trim()).filter(Boolean) : [];
      const __pickLink = (needle) => __links.find((x) => x.toLowerCase().includes(needle)) || "";
      form.profileInstagram = __pickLink("instagram.com");
      form.profileFacebook = __pickLink("facebook.com") || __pickLink("fb.com");
      form.profileYoutube = __pickLink("youtube.com") || __pickLink("youtu.be");
      form.profileTiktok = __pickLink("tiktok.com");
      form.profileThreads = __pickLink("threads.net");
      form.profileX = __pickLink("x.com") || __pickLink("twitter.com");
      // /TM_CS_PLATFORM_LINKS_V3
    form.profileCategoriesCsv = Array.isArray(sp?.categories)
      ? sp.categories.join(", ")
      : "";
    // TM_CS_PUBLIC_PROFILE_SAFE_V3 (avatar/cover/gallery)
    form.profileAvatarUrl = String(sp?.avatarUrl || "").trim();
    form.profileCoverUrl = String(sp?.coverUrl || sp?.bannerUrl || "").trim();
    form.profileGalleryCsv = Array.isArray(sp?.gallery)
      ? sp.gallery.join(", ")
      : "";

      // TM_FIX_EDU_JOBS_LOAD_V2
      form.education = Array.isArray(sp?.education)
        ? sp.education
        : [];

      const __jobsSrc = Array.isArray(sp?.jobs)
        ? sp.jobs
        : Array.isArray(sp?.work)
          ? sp.work
          : [];

      form.jobs = __jobsSrc;
      // TM_FIX_EDU_JOBS_LOAD_V2 END

    // TM_CS_PUBLIC_PROFILE_SAFE_V3 END
  } catch (_e) {}
  // TM_CS_PUBLIC_PROFILE_SAFE_V2 END

  const c =
    creator?.creator ||
    creator?.data?.creator ||
    creator?.data ||
    creator ||
    null;
  const u = auth?.user || auth?.data?.user || auth?.me || auth || null;

  form.displayName = String(
    c?.displayName || u?.displayName || u?.name || "",
  ).trim();
  form.handle = String(c?.handle || u?.handle || u?.username || "").trim();
  form.city = String(c?.city || u?.city || "").trim();
  // TM_CS_PUBLIC_PROFILE_SAFE_V2_PREF
  // TM_CS_PUBLIC_PROFILE_SAFE_V2_PREF_FIX
  // prefer settings.profile values if present
  if (String(form.profileWebsite2 || "").trim()) {
    form.website = String(form.profileWebsite2 || "").trim();
  }
  if (String(form.profileBio || "").trim()) {
    form.bio = String(form.profileBio || "").trim();
  }
  // TM_CS_PUBLIC_PROFILE_SAFE_V2_PREF_FIX END
  // TM_CS_PUBLIC_PROFILE_SAFE_V2_PREF END
  const pub = c?.isPublic ?? c?.public ?? c?.visibility;
  if (typeof pub === "boolean") form.isPublic = pub;
  else if (typeof pub === "string")
    form.isPublic = String(pub).toUpperCase() === "PUBLIC";

  form.galleryVisibility = String(
    c?.galleryVisibility || c?.gallery?.visibility || "PUBLIC",
  ).toUpperCase();
  form.messagesFrom = String(
    c?.messagesFrom || c?.privacy?.messagesFrom || "ALL",
  ).toUpperCase();
  form.friendRequestsFrom = String(
    c?.friendRequestsFrom || c?.privacy?.friendRequestsFrom || "ALL",
  ).toUpperCase();

  busy.value = false;
}

// TM_CS_SAVE_SSoT_SAFE_V1
async function save() {
    // TM_CS_AUTOFLUSH_EDUWORK_V3
    try { __csEduUpsert(); } catch(e){}
    try { __csWorkUpsert(); } catch(e){}
  busy.value = true;
  error.value = "";
  okMsg.value = "";

  const splitCsv = (s, lim) => {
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

  const payload = {
    displayName: String(form.displayName || "").trim(),
    handle: String(form.handle || "").trim(),
    city: String(form.city || "").trim(),
    isPublic: !!form.isPublic,
    galleryVisibility: String(form.galleryVisibility || "PUBLIC").toUpperCase(),
    messagesFrom: String(form.messagesFrom || "ALL").toUpperCase(),
    friendRequestsFrom: String(form.friendRequestsFrom || "ALL").toUpperCase(),

    profile: {
      firstName: String(form.firstName || "").trim(),
      lastName: String(form.lastName || "").trim(),
      hometown: String(form.hometown || "").trim(),
      birthYear: String(form.birthYear || "").trim(),
      birthMonth: String(form.birthMonth || "").trim(),
      birthDay: String(form.birthDay || "").trim(),
      hometownVisibility: String(form.hometownVisibility || "PUBLIC").toUpperCase(),
      birthYearVisibility: String(form.birthYearVisibility || "FRIENDS").toUpperCase(),
      birthdayVisibility: String(form.birthdayVisibility || "FRIENDS").toUpperCase(),
      emailVisibility: String(form.emailVisibility || "FRIENDS").toUpperCase(),
      phoneVisibility: String(form.phoneVisibility || "FRIENDS").toUpperCase(),

      bio: String(form.profileBio || form.bio || "").trim().slice(0, 800),
      website: String(form.profileWebsite2 || "").trim().replace(/https?:\/\/tm-save-test\.local\/?/i, "").slice(0, 240),
      location: String(form.profileLocation || "").trim().slice(0, 120),
      emailPublic: String(form.profileEmailPublic || "").trim().slice(0, 120),
      phonePublic: String(form.profilePhonePublic || "").trim().slice(0, 60),

      // TM_CS_PLATFORM_LINKS_V3
        links: Array.from(new Set([
          ...splitCsv(form.profileLinksCsv || "", 12),
          form.profileInstagram,
          form.profileFacebook,
          form.profileYoutube,
          form.profileTiktok,
          form.profileThreads,
          form.profileX,
        ].map((x) => String(x || "").trim()).filter(Boolean))).slice(0, 12).map((x) =>
          String(x || "").slice(0, 240),
        ),
        // /TM_CS_PLATFORM_LINKS_V3
      categories: splitCsv(form.profileCategoriesCsv || "", 24).map((x) =>
        String(x || "").slice(0, 60),
      ),

      avatarUrl: String(form.profileAvatarUrl || "").trim().slice(0, 240),
      coverUrl: String(form.profileCoverUrl || "").trim().slice(0, 240),
      gallery: splitCsv(form.profileGalleryCsv || "", 80).map((x) =>
        String(x || "").slice(0, 240),
      ),

      education: Array.isArray(form.education) ? form.education : [],
      jobs: Array.isArray(form.jobs) ? form.jobs : [],
      work: Array.isArray(form.jobs) ? form.jobs : [],
    },
  };

  let body = "";
  try {
    okMsg.value = "1/4 Sestavuju payload…";
    console.log("[CreatorSettings] SAVE payload object", payload);

    body = JSON.stringify(payload);
    okMsg.value = "2/4 Payload OK…";
    console.log("[CreatorSettings] SAVE payload json", body);

    okMsg.value = "3/4 Posílám PATCH…";
    console.log("[CreatorSettings] SAVE before PATCH /api/v1/creators/me/settings");

    const out = await apiJson("/api/v1/creators/me/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body,
    });

    console.log("[CreatorSettings] SAVE response", out);
    okMsg.value = "4/4 PATCH OK, načítám zpět…";

    if (!out || out.ok === false) {
      throw new Error(
        out?.error?.message ||
        out?.message ||
        "SAVE_FAILED"
      );
    }

    await load();
    okMsg.value = "Uloženo ✅";
  } catch (e) {
    console.error("[CreatorSettings] save failed", e);
    console.error("[CreatorSettings] save failed body", body);
    error.value = "SAVE_ERR :: " + String(e?.message || e || "Uložení se nepovedlo");
  } finally {
    busy.value = false;
  }
}

function reload() {
  load().catch((e) => {
    error.value = String(e?.message || e || "Chyba při načtení");
    busy.value = false;
  });
}

onMounted(() => reload());
</script>

<style scoped>
.cs {
  min-height: 100vh;
  position: relative;
  color: rgba(255, 255, 255, 0.92);
  background: #070812;
}

.cs-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      1200px 700px at 10% 10%,
      rgba(124, 58, 237, 0.18),
      transparent 60%
    ),
    radial-gradient(
      1000px 700px at 90% 30%,
      rgba(59, 130, 246, 0.12),
      transparent 55%
    ),
    radial-gradient(
      900px 700px at 30% 95%,
      rgba(236, 72, 153, 0.1),
      transparent 55%
    );
  pointer-events: none;
}

.cs-top {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: flex-start;
  backdrop-filter: blur(14px);
  background: rgba(7, 8, 18, 0.72);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.cs-title {
  margin: 0;
  font-size: 20px;
  font-weight: 900;
}
.cs-sub {
  margin: 6px 0 0;
  opacity: 0.8;
  font-size: 13px;
  max-width: 64ch;
}
.cs-top__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.cs-main {
  position: relative;
  padding: 18px 16px 44px;
  max-width: 1120px;
  margin: 0 auto;
  display: grid;
  gap: 14px;
}

.card {
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(16px);
  padding: 16px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.35);
}

.h {
  font-weight: 900;
}
.small {
  font-size: 12px;
}
.muted {
  opacity: 0.78;
}
.sp {
  height: 12px;
}

.row {
  display: flex;
  align-items: center;
}
.between {
  justify-content: space-between;
}
.gap {
  gap: 10px;
}

.grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
@media (max-width: 860px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}

.f {
  display: grid;
  gap: 6px;
}
.lab {
  font-size: 12px;
  opacity: 0.8;
}

.inp {
  width: 100%;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.22);
  color: rgba(255, 255, 255, 0.92);
  padding: 10px 12px;
  outline: none;
}

.ta {
  min-height: 96px;
  resize: vertical;
}

.btn {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.92);
  padding: 10px 12px;
  cursor: pointer;
}
.btn:hover {
  background: rgba(255, 255, 255, 0.08);
}
.btn--ghost {
  background: rgba(255, 255, 255, 0.03);
}
.btn--primary {
  border-color: rgba(124, 58, 237, 0.35);
  background: rgba(124, 58, 237, 0.18);
}
.btn--primary:hover {
  background: rgba(124, 58, 237, 0.22);
}

.chip {
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.9);
  padding: 8px 12px;
  cursor: pointer;
}
.chip.on {
  border-color: rgba(124, 58, 237, 0.45);
  background: rgba(124, 58, 237, 0.18);
}

.err {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.1);
}
.ok {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(34, 197, 94, 0.35);
  background: rgba(34, 197, 94, 0.1);
}

.toast {
  position: fixed;
  right: 14px;
  bottom: 14px;
  z-index: 50;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(12px);
}

/* TM_CS_STYLE_UI_V3 */
.cs-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 14px;
  align-items: start;
}

.cs-nav {
  position: sticky;
  top: 88px;
  align-self: start;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
  padding: 12px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.28);
}

.cs-nav__title {
  font-weight: 900;
  margin: 2px 2px 10px;
}

.cs-nav__btn {
  width: 100%;
  text-align: left;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.18);
  color: rgba(255, 255, 255, 0.92);
  padding: 10px 12px;
  cursor: pointer;
  margin: 0 0 8px;
}
.cs-nav__btn:hover {
  background: rgba(255, 255, 255, 0.06);
}
.cs-nav__btn.on {
  border-color: rgba(124, 58, 237, 0.45);
  background: rgba(124, 58, 237, 0.16);
}
.cs-nav__btn.save {
  border-color: rgba(124, 58, 237, 0.4);
  background: rgba(124, 58, 237, 0.18);
}
.cs-nav__btn.ghost {
  background: rgba(255, 255, 255, 0.03);
}

.cs-nav__sep {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 10px 0;
}

.cs-pill {
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 6px 10px;
  font-size: 12px;
  margin-top: 8px;
  display: inline-flex;
  gap: 8px;
  align-items: center;
  background: rgba(0, 0, 0, 0.22);
}
.cs-pill.ok {
  border-color: rgba(34, 197, 94, 0.35);
  background: rgba(34, 197, 94, 0.1);
}
.cs-pill.err {
  border-color: rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.1);
}

.cs-panel {
  min-width: 0;
}

.cs-empty {
  padding: 14px;
  border-radius: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 980px) {
  .cs-layout {
    grid-template-columns: 1fr;
  }
  .cs-nav {
    position: relative;
    top: auto;
  }
}
/* /TM_CS_STYLE_UI_V3 */

/* sjednoť šířku obsahu headeru s main */
.cs-top {
  /* nech sticky atd… jen doplň paddingy tak, aby obsah headeru seděl na container */
  padding-left: clamp(16px, calc((100vw - 1120px) / 2 + 16px), 96px);
  padding-right: clamp(16px, calc((100vw - 1120px) / 2 + 16px), 96px);
}

/* Fluid container systém (funguje na mobile/tablet/4K) */
.cs {
  --cs-max: clamp(
    920px,
    92vw,
    1480px
  ); /* může být 1120/1200/1320 – princip je stejný */
  --cs-pad: clamp(14px, 2.2vw, 28px); /* měkký padding podle viewportu */
  --cs-gutter: max(var(--cs-pad), calc((100vw - var(--cs-max)) / 2));
}

/* Header bude vizuálně zarovnaný s main */
.cs-top {
  padding-left: var(--cs-gutter);
  padding-right: var(--cs-gutter);
}

/* Main taky */
.cs-main {
  max-width: var(--cs-max);
  margin: 0 auto;
  padding: 18px var(--cs-pad) 44px;
}

/* Layout: sidebar + content → automaticky přepne na 1 sloupec */
.cs-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: clamp(12px, 1.6vw, 18px);
  align-items: start;
}

/* breakpointy podle “reálného místa”, ne zařízení */
@media (max-width: 980px) {
  .cs-layout {
    grid-template-columns: 1fr;
  }
  .cs-nav {
    position: relative;
    top: auto;
  }
}

/* drobné: aby to na mobilu nebylo “přilepený” */
@media (max-width: 560px) {
  .cs-main {
    padding-left: 12px;
    padding-right: 12px;
  }
}

/* TM_CS_PUBLIC_PROFILE_SAFE_V3_CSS */
.pprev {
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
}
.pprev__img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.pprev__img--avatar {
  max-width: 180px;
  aspect-ratio: 1/1;
  object-fit: cover;
  border-radius: 999px;
}
.pprev__img--cover {
  aspect-ratio: 16/6;
  object-fit: cover;
}
/* TM_CS_PUBLIC_PROFILE_SAFE_V3_CSS END */

/* TM_CS_UPLOAD_AVATAR_COVER_V2 */
.hidfile {
  display: none;
}
.row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
/* TM_CS_UPLOAD_AVATAR_COVER_V2 END */

/* TM_CS_GALLERY_IG_CSS_V1 */
.cs-gal {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.cs-gal__top {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cs-gal__title {
  font-weight: 800;
  letter-spacing: -0.2px;
}
.cs-gal__muted {
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
  line-height: 1.35;
}
.cs-gal__bar {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}
.cs-gal__filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.cs-gal__filters .btn.active {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.08);
}
.cs-gal__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}
.cs-gal__drop {
  border: 1px dashed rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  padding: 14px;
  transition:
    transform 0.12s ease,
    border-color 0.12s ease,
    background 0.12s ease;
}
.cs-gal__drop.on {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.06);
  transform: scale(1.01);
}
.cs-gal__dropin {
  display: flex;
  gap: 12px;
  align-items: center;
}
.cs-gal__dropicon {
  font-size: 20px;
}
.cs-gal__droptxt {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.88);
}
.cs-gal__dropsub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
  margin-top: 2px;
}
.cs-gal__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (min-width: 680px) {
  .cs-gal__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (min-width: 1120px) {
  .cs-gal__grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
.cs-gal__tile {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.22);
  aspect-ratio: 1/1;
  cursor: pointer;
  padding: 0;
}
.cs-gal__img,
.cs-gal__vid {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cs-gal__file {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.9);
  padding: 10px;
}
.cs-gal__fileicon {
  font-size: 22px;
}
.cs-gal__filename {
  font-size: 12px;
  max-width: 100%;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  opacity: 0.85;
}
.cs-gal__badge {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(10px);
}
.cs-gal__hover {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0);
  opacity: 0;
  transition:
    opacity 0.12s ease,
    background 0.12s ease;
}
.cs-gal__tile:hover .cs-gal__hover {
  opacity: 1;
  background: rgba(0, 0, 0, 0.35);
}
.cs-gal__hoverin {
  display: flex;
  gap: 10px;
  align-items: center;
  font-weight: 800;
  color: #fff;
}
.cs-gal-lb {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.74);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}
.cs-gal-lb__box {
  position: relative;
  width: min(980px, 92vw);
  height: min(78vh, 720px);
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.35);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cs-gal-lb__img,
.cs-gal-lb__video {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  display: block;
}
.cs-gal-lb__video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: rgba(0, 0, 0, 0.2);
}
.cs-gal-lb__close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  padding: 8px 12px;
  cursor: pointer;
}
.cs-gal-lb__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  padding: 10px 14px;
  cursor: pointer;
  font-size: 22px;
  line-height: 1;
}
.cs-gal-lb__nav--l {
  left: 12px;
}
.cs-gal-lb__nav--r {
  right: 12px;
}
.cs-gal-lb__cap {
  position: absolute;
  left: 12px;
  bottom: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  z-index: 2;
}
.cs-gal-lb__pill {
  font-size: 12px;
  font-weight: 800;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
}
.cs-gal-lb__file {
  display: flex;
  gap: 12px;
  align-items: center;
  color: #fff;
  padding: 16px;
}
.cs-gal-lb__fileicon {
  font-size: 26px;
}
.cs-gal-lb__filemeta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cs-gal-lb__filename {
  font-weight: 800;
}
/* TM_CS_GALLERY_IG_CSS_V1 END */
</style>
