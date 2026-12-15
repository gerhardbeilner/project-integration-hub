// Vier-Felder-Schnittstelle für externe Landing Pages: tenant_id, name, email, phone.
// Rein und ohne Datenbank – getestet in src/test/landing-application.test.ts.

/** Externe Seiten senden „name“; bestehende Themes senden „full_name“. Beides wird akzeptiert. */
export function normalizeApplicationPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const o = { ...(raw as Record<string, unknown>) };
  const full = typeof o["full_name"] === "string" ? o["full_name"].trim() : "";
  if (!full) {
    const name = typeof o["name"] === "string" ? o["name"].trim() : "";
    const joined = [o["first_name"], o["last_name"]].filter((x): x is string => typeof x === "string" && !!x.trim()).map((x) => x.trim()).join(" ");
    const picked = name || joined;
    if (picked) o["full_name"] = picked;
  }
  delete o["name"];
  if (typeof o["email"] === "string") o["email"] = o["email"].trim().toLowerCase();
  return o;
}

/**
 * Direkt-Login nach der Bewerbung: Einmal-Code im URL-Fragment (#direct=…). Das Fragment wird
 * nie an Server gesendet und taucht in keinem Zugriffslog auf; das Passwort steht nie in einer URL.
 */
export function buildDirectLoginUrl(loginUrl: string, tokenHash: string | null | undefined): string {
  const base = loginUrl.split("#")[0] ?? loginUrl;
  const t = (tokenHash ?? "").trim();
  return t ? `${base}#direct=${encodeURIComponent(t)}` : base;
}

export function readDirectLoginToken(hash: string): string | null {
  const m = /(?:^#|&)direct=([^&]+)/.exec(hash);
  if (!m?.[1]) return null;
  try { return decodeURIComponent(m[1]); } catch { return null; }
}

/** Was eine externe Landing Page zurückbekommt. Passwort und login_url bleiben für bestehende Seiten erhalten. */
export function publicPortalAccess(
  access: { email: string; password: string; login_url: string } | null,
  tokenHash: string | null,
): { email: string; password: string; login_url: string; direct_login_url: string } | null {
  if (!access) return null;
  return { ...access, direct_login_url: buildDirectLoginUrl(access.login_url, tokenHash) };
}
