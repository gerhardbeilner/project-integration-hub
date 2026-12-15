/** Schickt eine Portal-Mail über die bestehende Mailfunktion (Absender = Firma, gemeinsames Layout). */
export async function sendPortalMail(input: {
  to: string;
  fullName: string;
  tenantId: string;
  applicationId?: string | null;
  link: string;
  subject: string;
  headline: string;
  intro: string;
  buttonLabel: string;
  requestId: string;
}): Promise<{ ok: boolean; reason?: string }> {
  const supabaseUrl = (process.env["SUPABASE_URL"] ?? process.env["API_EXTERNAL_URL"] ?? "").replace(/\/+$/, "");
  const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? process.env["SERVICE_ROLE_KEY"] ?? "";
  if (!supabaseUrl || !serviceKey) return { ok: false, reason: "mail_function_env_missing" };
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: serviceKey };
  if (!serviceKey.startsWith("sb_publishable_") && !serviceKey.startsWith("sb_secret_")) headers["Authorization"] = `Bearer ${serviceKey}`;
  const parts = input.fullName.trim().split(/\s+/);
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/send-invitation-email`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        to: input.to,
        fullName: input.fullName,
        firstName: parts[0] ?? "",
        lastName: parts.slice(1).join(" "),
        registrationLink: input.link,
        tenantId: input.tenantId,
        applicationId: input.applicationId ?? null,
        subject: input.subject,
        headline: input.headline,
        intro: input.intro,
        buttonLabel: input.buttonLabel,
        requestId: input.requestId,
      }),
    });
    if (!res.ok) return { ok: false, reason: `mail_${res.status}: ${(await res.text()).slice(0, 200)}` };
    const j = await res.json().catch(() => null);
    if (j?.error) return { ok: false, reason: String(j.error).slice(0, 200) };
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
}
