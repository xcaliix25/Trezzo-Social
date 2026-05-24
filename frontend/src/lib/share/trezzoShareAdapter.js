// frontend/src/lib/share/trezzoShareAdapter.js
// -----------------------------------------------------------------------------
// Trezzo Share Adapter — central SSoT for shareable entities
// -----------------------------------------------------------------------------
// Cíl:
// - jeden formát sdílení napříč Trezzo moduly
// - žádné duplikování share logiky v každé stránce zvlášť
// - kompatibilní s TrezzoShareModal + socialIntegrationsApi.createPublishJob()
// -----------------------------------------------------------------------------

export const TREZZO_SHARE_ENTITY_TYPES = Object.freeze({
  POST: "post",
  AUCTION: "auction",
  MARKET_LISTING: "market_listing",
  DIGITAL_PRODUCT: "digital_product",
  AFFILIATE_OFFER: "affiliate_offer",
  FUNNEL: "funnel",
  COURSE: "course",
  WORK: "work",
  CV: "cv",
  MOTIVATION_LETTER: "motivation_letter",
  EDITOR: "editor",
});

export const TREZZO_SHARE_DEFAULT_TARGETS = Object.freeze([
  { provider: "facebook" },
  { provider: "linkedin" },
]);

function clean(value, max = 2000) {
  return String(value ?? "").trim().slice(0, max);
}

function first(...values) {
  for (const value of values) {
    const out = clean(value);
    if (out) return out;
  }
  return "";
}

function numeric(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function trezzoPublicOrigin() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "https://trezzo.cz";
}

export function trezzoAbsoluteUrl(pathOrUrl = "") {
  const raw = clean(pathOrUrl, 1200);
  if (!raw) return trezzoPublicOrigin();
  if (/^https?:\/\//i.test(raw)) return raw;
  const origin = trezzoPublicOrigin().replace(/\/+$/, "");
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return `${origin}${path}`;
}

export function pickImage(entity = {}) {
  const gallery = Array.isArray(entity.gallery) ? entity.gallery : [];
  const images = Array.isArray(entity.images) ? entity.images : [];
  const photos = Array.isArray(entity.photos) ? entity.photos : [];

  return first(
    entity.imageUrl,
    entity.coverUrl,
    entity.coverImageUrl,
    entity.thumbnailUrl,
    entity.previewImageUrl,
    entity.photoUrl,
    gallery[0],
    images[0]?.url || images[0],
    photos[0]?.url || photos[0],
  );
}

export function moneyCzk(value) {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(numeric(value));
}

export function buildTrezzoSharePayload(type, entity = {}, options = {}) {
  const entityType = clean(type || options.entityType || TREZZO_SHARE_ENTITY_TYPES.POST, 80);
  const id = first(
    options.entityId,
    entity.id,
    entity._id,
    entity.slug,
    entity.handle,
    `share_${Date.now()}`,
  );

  const route = first(
    options.path,
    options.url,
    entity.publicUrl,
    entity.url,
    entity.sourceUrl,
    "/social/feed",
  );

  const title = first(
    options.title,
    entity.title,
    entity.name,
    entity.headline,
    "Trezzo obsah",
  );

  const description = first(
    options.description,
    options.text,
    entity.description,
    entity.subtitle,
    entity.text,
    "Podívej se na tento obsah na Trezzo.",
  );

  const imageUrl = first(options.imageUrl, pickImage(entity));

  return {
    entityType,
    entityId: id,
    sourceUrl: trezzoAbsoluteUrl(route),
    title,
    text: description,
    description,
    imageUrl,
    media: imageUrl ? [{ type: "image", url: imageUrl }] : [],
    hashtags: Array.isArray(options.hashtags) ? options.hashtags : ["trezzo"],
    targets: Array.isArray(options.targets) && options.targets.length
      ? options.targets
      : TREZZO_SHARE_DEFAULT_TARGETS,
    meta: {
      source: "trezzoShareAdapter",
      ...(options.meta && typeof options.meta === "object" ? options.meta : {}),
    },
  };
}

export function buildAuctionSharePayload(auction = {}, options = {}) {
  const id = first(options.entityId, auction.id, auction._id);
  const price = moneyCzk(auction.currentBid || auction.startingPrice || auction.buyNowPrice || 0);

  return buildTrezzoSharePayload(TREZZO_SHARE_ENTITY_TYPES.AUCTION, auction, {
    path: `/auction/${encodeURIComponent(id)}`,
    title: first(auction.title, "Aukce na Trezzo"),
    description: first(
      options.description,
      auction.subtitle,
      auction.description,
      `Aukce na Trezzo · aktuální cena ${price}`,
    ),
    hashtags: ["trezzo", "aukce", "bazar"],
    ...options,
    entityId: id,
    meta: { module: "auction", ...(options.meta || {}) },
  });
}

export function buildMarketListingSharePayload(listing = {}, options = {}) {
  const id = first(options.entityId, listing.id, listing._id);

  return buildTrezzoSharePayload(TREZZO_SHARE_ENTITY_TYPES.MARKET_LISTING, listing, {
    path: `/inzerat/${encodeURIComponent(id)}`,
    title: first(listing.title, "Inzerát na Trezzo"),
    description: first(listing.description, listing.text, "Marketplace inzerát na Trezzo."),
    hashtags: ["trezzo", "marketplace", "inzerat"],
    ...options,
    entityId: id,
    meta: { module: "marketplace", ...(options.meta || {}) },
  });
}

export function buildDigitalProductSharePayload(product = {}, options = {}) {
  const id = first(options.entityId, product.id, product._id, product.slug);

  return buildTrezzoSharePayload(TREZZO_SHARE_ENTITY_TYPES.DIGITAL_PRODUCT, product, {
    path: product.slug
      ? `/digital/products/slug/${encodeURIComponent(product.slug)}`
      : `/digital/products/${encodeURIComponent(id)}`,
    title: first(product.title, product.name, "Digitální produkt na Trezzo"),
    description: first(product.description, product.subtitle, "Digitální produkt vytvořený na Trezzo."),
    hashtags: ["trezzo", "digital", "creator"],
    ...options,
    entityId: id,
    meta: { module: "digital", ...(options.meta || {}) },
  });
}

export function buildFunnelSharePayload(funnel = {}, options = {}) {
  const id = first(options.entityId, funnel.id, funnel._id, funnel.slug);

  return buildTrezzoSharePayload(TREZZO_SHARE_ENTITY_TYPES.FUNNEL, funnel, {
    path: `/funnels/${encodeURIComponent(id)}`,
    title: first(funnel.title, funnel.name, "Funnel na Trezzo"),
    description: first(funnel.description, funnel.subtitle, "Marketingový funnel vytvořený v Trezzo."),
    hashtags: ["trezzo", "funnel", "marketing"],
    ...options,
    entityId: id,
    meta: { module: "funnels", ...(options.meta || {}) },
  });
}

export function buildCourseSharePayload(course = {}, options = {}) {
  const id = first(options.entityId, course.id, course._id, course.slug);

  return buildTrezzoSharePayload(TREZZO_SHARE_ENTITY_TYPES.COURSE, course, {
    path: `/kurzy/${encodeURIComponent(id)}`,
    title: first(course.title, course.name, "Kurz na Trezzo"),
    description: first(course.description, course.subtitle, "Kurz nebo vzdělávací obsah na Trezzo."),
    hashtags: ["trezzo", "kurzy", "vzdelavani"],
    ...options,
    entityId: id,
    meta: { module: "courses", ...(options.meta || {}) },
  });
}

export function buildWorkSharePayload(work = {}, options = {}) {
  const id = first(options.entityId, work.id, work._id);

  return buildTrezzoSharePayload(options.entityType || TREZZO_SHARE_ENTITY_TYPES.WORK, work, {
    path: options.path || "/prace",
    title: first(work.title, work.name, "Pracovní obsah na Trezzo"),
    description: first(work.description, work.subtitle, work.text, "Práce, CV nebo motivační obsah na Trezzo."),
    hashtags: ["trezzo", "prace", "freelance"],
    ...options,
    entityId: id,
    meta: { module: "work", ...(options.meta || {}) },
  });
}

export default {
  TREZZO_SHARE_ENTITY_TYPES,
  TREZZO_SHARE_DEFAULT_TARGETS,
  buildTrezzoSharePayload,
  buildAuctionSharePayload,
  buildMarketListingSharePayload,
  buildDigitalProductSharePayload,
  buildFunnelSharePayload,
  buildCourseSharePayload,
  buildWorkSharePayload,
  trezzoAbsoluteUrl,
  trezzoPublicOrigin,
  pickImage,
  moneyCzk,
};
