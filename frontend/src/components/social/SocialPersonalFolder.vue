<template>
  <section class="spf" data-tm="TM_SOCIAL_PERSONAL_FOLDER_ENTRY_V1">
    <div class="spf__head">
      <div>
        <span class="spf__eyebrow">Práce & freelance centrum</span>
        <h2>📁 Osobní složka</h2>
        <p>
          Rychlý vstup do soukromého pracovního prostoru. Uvidíš zde životopisy,
          motivační a průvodní dopisy, odpovědi zaměstnavatelů, reakce uchazečů
          a uložené pracovní nabídky.
        </p>
      </div>

      <button class="spf__btn spf__btn--primary" type="button" @click="openFolder">
        Otevřít složku
      </button>
    </div>

    <div class="spf__grid">
      <article class="spfMini">
        <strong>📨 Odpovědi</strong>
        <span>Zprávy k nabídkám, na které jsi psal.</span>
      </article>

      <article class="spfMini">
        <strong>👥 Uchazeči</strong>
        <span>Pro zaměstnavatele: kdo reagoval na tvoje nabídky.</span>
      </article>

      <article class="spfMini">
        <strong>📄 Dokumenty</strong>
        <span>CV, motivační dopisy, průvodní dopisy a přílohy.</span>
      </article>
    </div>

    <div class="spf__note">
      Kliknutím otevřeš celý samostatný list osobní složky.
    </div>
  </section>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

function openFolder() {
  router.push("/prace/osobni-slozka").catch(() => {
    try {
      window.location.href = "/prace/osobni-slozka";
    } catch {}
  });
}
</script>

<style scoped>
.spf {
  margin: 18px 0;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  background:
    linear-gradient(145deg, rgba(15, 23, 42, 0.94), rgba(17, 24, 39, 0.74)),
    radial-gradient(circle at 10% 0%, rgba(96, 165, 250, 0.16), transparent 36%);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.22);
}

.spf__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.spf__eyebrow {
  display: inline-flex;
  margin-bottom: 5px;
  color: #93c5fd;
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.spf h2 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.28rem;
}

.spf p {
  max-width: 720px;
  margin: 6px 0 0;
  color: rgba(226, 232, 240, 0.72);
  line-height: 1.45;
}

.spf__btn {
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(248, 250, 252, 0.95);
  font-weight: 900;
  cursor: pointer;
}

.spf__btn--primary {
  border-color: rgba(96, 165, 250, 0.42);
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.92), rgba(99, 102, 241, 0.88));
  color: #fff;
}

.spf__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.spfMini {
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  background: rgba(2, 6, 23, 0.36);
}

.spfMini strong {
  display: block;
  color: #f8fafc;
  font-size: 0.92rem;
}

.spfMini span {
  display: block;
  margin-top: 5px;
  color: rgba(226, 232, 240, 0.64);
  font-size: 0.84rem;
  line-height: 1.35;
}

.spf__note {
  margin-top: 12px;
  color: rgba(226, 232, 240, 0.58);
  font-size: 0.86rem;
}

@media (max-width: 760px) {
  .spf__head {
    display: grid;
  }

  .spf__btn {
    width: 100%;
  }

  .spf__grid {
    grid-template-columns: 1fr;
  }
}
</style>
