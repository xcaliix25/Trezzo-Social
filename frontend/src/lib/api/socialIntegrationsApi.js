// frontend/src/lib/api/socialIntegrationsApi.js
// -----------------------------------------------------------------------------
// Trezzo Social Integrations API client
// -----------------------------------------------------------------------------
// Backend:
// - GET    /api/social-integrations
// - POST   /api/social-integrations/dev-connect
// - DELETE /api/social-integrations/:id
// - GET    /api/social-integrations/publish-jobs
// - POST   /api/social-integrations/publish-jobs
// -----------------------------------------------------------------------------

const BASE = "/api/social-integrations";

/* TM_SOCIAL_INTEGRATIONS_CSRF_V1 */
async function fetchCsrfMeta() {
  try {
    const res = await fetch("/api/auth/csrf-token", {
      method: "GET",
      credentials: "include",
      headers: {
        accept: "application/json",
        "cache-control": "no-store",
        pragma: "no-cache",
      },
    });

    const json = await res.json().catch(() => ({}));
    const token = String(json?.csrfToken || "").trim();
    const headerName = String(json?.headerName || "x-csrf-token").trim() || "x-csrf-token";

    return token ? { headerName, token } : null;
  } catch {
    return null;
  }
}

function shouldAttachCsrf(method) {
  return !["GET", "HEAD", "OPTIONS"].includes(String(method || "GET").toUpperCase());
}
/* /TM_SOCIAL_INTEGRATIONS_CSRF_V1 */

async function requestJson(url, { method = "GET", body = undefined } = {}) {
  const csrf = shouldAttachCsrf(method) ? await fetchCsrfMeta() : null;
  const headers = {
    accept: "application/json",
    ...(body === undefined ? {} : { "content-type": "application/json" }),
    ...(csrf ? { [csrf.headerName]: csrf.token } : {}),
  };

  const res = await fetch(url, {
    method,
    credentials: "include",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || !json) {
    const msg = json?.error?.message || json?.message || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.httpStatus = res.status;
    err.code = json?.error?.code || null;
    err.apiCode = err.code;
    err.payload = json;
    throw err;
  }

  if (json.ok === false || json.success === false) {
    const msg = json?.error?.message || json?.message || "API error";
    const err = new Error(msg);
    err.status = res.status;
    err.httpStatus = res.status;
    err.code = json?.error?.code || null;
    err.apiCode = err.code;
    err.payload = json;
    throw err;
  }

  return json.ok === true || json.success === true ? json : { ok: true, data: json };
}

export const SOCIAL_PROVIDER_LABELS = Object.freeze({
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
});

export const SOCIAL_PROVIDER_ICONS = Object.freeze({
  facebook: "f",
  instagram: "◎",
  linkedin: "in",
  x: "𝕏",
  tiktok: "♪",
  youtube: "▶",
});

export const socialIntegrationsApi = {
  async list() {
    return requestJson(BASE);
  },

  async devConnect(payload = {}) {
    return requestJson(`${BASE}/dev-connect`, {
      method: "POST",
      body: payload,
    });
  },

  /* TM_SOCIAL_OAUTH_START_CLIENT_V1 */
  async startOAuth(provider) {
    if (!provider) throw new Error("provider required");
    return requestJson(
      BASE + "/oauth/" + encodeURIComponent(String(provider)) + "/start"
    );
  },
  /* /TM_SOCIAL_OAUTH_START_CLIENT_V1 */

  async disconnect(id) {
    if (!id) throw new Error("id required");
    return requestJson(`${BASE}/${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    });
  },

  async listPublishJobs() {
    return requestJson(`${BASE}/publish-jobs`);
  },

  async createPublishJob(payload = {}) {
    return requestJson(`${BASE}/publish-jobs`, {
      method: "POST",
      body: payload,
    });
  },
};

export default socialIntegrationsApi;
