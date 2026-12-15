// KI-Antwortvorschlag für den Admin-Chat.
// Der Schreibstil wird automatisch aus den eigenen bisherigen Nachrichten
// erkannt – es muss nichts eingestellt oder gespeichert werden.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeMailAddress } from "@/lib/lead-mailing";

const refineSchema = z.enum(["shorter", "longer", "formal", "casual", "followup"]).optional();

export const getAiSuggestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    userId: z.string(),
    lastMessage: z.string().max(4000).default(""),
    context: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
    teamLeaderName: z.string().optional(),
    instruction: z.string().max(2000).optional(),
    snippetBody: z.string().max(2000).optional(),
    currentDraft: z.string().max(4000).optional(),
    refine: refineSchema,
  }).parse(data))
  .handler(async ({ data, context }) => {
    const db = context.supabase as any;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const adminDb = supabaseAdmin as any;
    const { generateHumanReply } = await import("./ai-reply-engine.server");
    const { analyzeStyle } = await import("./chat-style.server");

    const recruiterName = data.teamLeaderName || "Teamleiter";

    // Eigene bisherige Nachrichten an genau diesen Mitarbeiter (Stilquelle).
    const { data: own } = await db
      .from("chat_messages")
      .select("message, created_at")
      .eq("sender_id", context.userId)
      .eq("receiver_id", data.userId)
      .order("created_at", { ascending: false })
      .limit(30);

    let samples: string[] = ((own ?? []) as any[]).map((m) => String(m.message ?? "")).filter(Boolean);

    // Neuer Mitarbeiter → allgemeiner Stil aus anderen Chats.
    if (samples.length < 3) {
      const { data: general } = await db
        .from("chat_messages")
        .select("message")
        .eq("sender_id", context.userId)
        .order("created_at", { ascending: false })
        .limit(30);
      samples = [...samples, ...((general ?? []) as any[]).map((m) => String(m.message ?? ""))].filter(Boolean);
    }

    const style = analyzeStyle(samples);

    // Vollständiger Chat-Verlauf (bis 60 Nachrichten) serverseitig laden.
    const { data: chatRows } = await adminDb
      .from("chat_messages")
      .select("sender_id, message, created_at")
      .or(`sender_id.eq.${data.userId},receiver_id.eq.${data.userId}`)
      .order("created_at", { ascending: false })
      .limit(60);
    const history: Array<{ role: "user" | "assistant"; text: string; ts?: string }> = ((chatRows ?? []) as any[])
      .reverse()
      .filter((r) => r.message)
      .map((r) => ({
        role: r.sender_id === data.userId ? "user" : "assistant",
        text: String(r.message),
        ts: r.created_at,
      }));

    // Konkreter Kontext des Mitarbeiters + E-Mail-Verknüpfung + Erinnerung.
    const contextLines: string[] = [];
    let peerEmail = "";
    let companyName = "";
    try {
      const { data: prof } = await adminDb
        .from("profiles")
        .select("full_name, email, onboarding_status, status, contract_signed_at, employment_type, employment_start_date, tenant_id")
        .eq("user_id", data.userId)
        .maybeSingle();
      if (prof) {
        peerEmail = String(prof.email ?? "");
        contextLines.push(`Name: ${prof.full_name ?? "unbekannt"}`);
        contextLines.push(`Onboarding: ${prof.onboarding_status ?? "offen"} · Status: ${prof.status ?? "offen"}`);
        contextLines.push(`Vertrag unterschrieben: ${prof.contract_signed_at ? "ja" : "nein"}`);
        if (prof.employment_type) contextLines.push(`Modell: ${prof.employment_type}`);
        if (prof.employment_start_date) contextLines.push(`Startdatum: ${prof.employment_start_date}`);
        if (prof.tenant_id) {
          const { data: t } = await adminDb.from("tenants").select("name").eq("id", prof.tenant_id).maybeSingle();
          if (t?.name) { companyName = t.name; contextLines.push(`Firma: ${t.name}`); }
        }
      }

      const { data: assignments } = await db
        .from("task_assignments")
        .select("status, created_at, release_at, task_templates(title)")
        .eq("user_id", data.userId)
        .order("created_at", { ascending: false })
        .limit(5);
      for (const a of (assignments ?? []) as any[]) {
        const title = a?.task_templates?.title ?? "Auftrag";
        contextLines.push(`Auftrag "${title}": Status ${a.status}${a.release_at ? `, freigeschaltet ab ${a.release_at}` : ""}`);
      }

      const { data: booking } = await db
        .from("bookings")
        .select("booking_date, booking_time, status")
        .eq("user_id", data.userId)
        .order("created_at", { ascending: false })
        .limit(1);
      const b = ((booking ?? []) as any[])[0];
      if (b) contextLines.push(`Nächster Termin: ${b.booking_date ?? "?"} ${b.booking_time ?? ""} (${b.status})`);
    } catch (e) {
      console.warn("[AI Suggestion] Kontext unvollständig", e);
    }

    // Gepflegte Wissensbasis (FAQ) – nur aktive Einträge.
    let faqBlock = "";
    try {
      const { data: faq } = await db
        .from("chat_faq")
        .select("question, answer")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(15);
      faqBlock = ((faq ?? []) as any[])
        .map((f) => `F: ${String(f.question).slice(0, 200)}\nA: ${String(f.answer).slice(0, 500)}`)
        .join("\n---\n");

    } catch {
      faqBlock = "";
    }

    // Frühere Korrekturen als Lernbeispiele.
    const { data: corrections } = await db
      .from("ai_style_corrections")
      .select("suggestion, final_text")
      .eq("author_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(5);

    const correctionBlock = ((corrections ?? []) as any[])
      .map((c) => `Vorschlag: ${String(c.suggestion).slice(0, 400)}\nDeine Fassung: ${String(c.final_text).slice(0, 400)}`)
      .join("\n---\n");

    const memoryKey = peerEmail ? normalizeMailAddress(peerEmail) : `user:${data.userId}`;
    const { data: memRow } = await adminDb.from("contact_memories").select("summary").eq("peer_key", memoryKey).maybeSingle();

    const styleBlock = `ERKANNTER SCHREIBSTIL:\n- Anrede: ${style.anrede}\n- Typische Länge: ~${style.avgLength} Zeichen (${style.sentenceStyle})\n- Begrüßung: ${style.greeting}\n- Grußformel: ${style.closing}\nSTILBEISPIELE:\n${style.examples.map((e) => `- ${e}`).join("\n") || "- (noch keine)"}`;

    try {
      const suggestion = await generateHumanReply({
        channel: "chat",
        recruiterName,
        companyName,
        anrede: style.anrede === "Sie" ? "Sie" : "Du",
        styleBlock,
        personContext: contextLines.join("\n"),
        memorySummary: String(memRow?.summary ?? ""),
        faqBlock,
        correctionBlock,
        history,
        instruction: data.instruction,
        snippetBody: data.snippetBody,
        currentDraft: data.currentDraft,
        refine: data.refine,
      });
      return { suggestion: suggestion.trim(), style: style.anrede };
    } catch (e: any) {
      console.error("[AI Suggestion] Error:", e);
      return { suggestion: "", style: style.anrede, error: "Vorschlag konnte nicht erstellt werden." };
    }
  });

/** Professioneller KI-Antwortentwurf für das Postfach (voller Mail- + Chat-Kontext + Erinnerung). */
export const getMailAiSuggestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    peer: z.string().min(3),
    tenantId: z.string().uuid().nullable().optional(),
    applicationId: z.string().uuid().nullable().optional(),
    profileId: z.string().uuid().nullable().optional(),
    instruction: z.string().max(2000).optional(),
    snippetBody: z.string().max(2000).optional(),
    currentDraft: z.string().max(6000).optional(),
    refine: refineSchema,
  }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const adminDb = supabaseAdmin as any;
    const { generateHumanReply } = await import("./ai-reply-engine.server");
    const peer = normalizeMailAddress(data.peer);

    const [{ data: mailRows }, { data: memRow }, { data: faqRows }, { data: corrRows }] = await Promise.all([
      adminDb.from("lead_messages").select("direction, subject, body_text, created_at").ilike("peer_email", peer).order("created_at", { ascending: false }).limit(40),
      adminDb.from("contact_memories").select("summary").eq("peer_key", peer).maybeSingle(),
      adminDb.from("chat_faq").select("question, answer").order("created_at", { ascending: false }).limit(15),
      adminDb.from("ai_style_corrections").select("suggestion, final_text").eq("author_id", context.userId).order("created_at", { ascending: false }).limit(5),
    ]);

    const history = ((mailRows ?? []) as any[]).reverse().map((m) => ({
      role: (m.direction === "in" ? "user" : "assistant") as "user" | "assistant",
      text: `${m.subject ? `[Betreff: ${m.subject}] ` : ""}${String(m.body_text ?? "")}`,
      ts: m.created_at,
    }));

    const contextLines: string[] = [`E-Mail: ${peer}`];
    let companyName = "";
    if (data.tenantId) {
      const { data: t } = await adminDb.from("tenants").select("name").eq("id", data.tenantId).maybeSingle();
      if (t?.name) { companyName = t.name; contextLines.push(`Firma: ${t.name}`); }
    }
    if (data.applicationId) {
      const { data: app } = await adminDb.from("applications").select("first_name, last_name, status, employment_type").eq("id", data.applicationId).maybeSingle();
      if (app) contextLines.push(`Bewerbung: ${app.first_name ?? ""} ${app.last_name ?? ""} · Status: ${app.status ?? ""} · Modell: ${app.employment_type ?? ""}`);
    }
    if (data.profileId) {
      const { data: prof } = await adminDb.from("profiles").select("full_name, onboarding_status, status, contract_signed_at").eq("id", data.profileId).maybeSingle();
      if (prof) contextLines.push(`Mitarbeiter: ${prof.full_name ?? ""} · Onboarding: ${prof.onboarding_status ?? ""} · Vertrag: ${prof.contract_signed_at ? "unterschrieben" : "offen"}`);
    }

    const joinedHistory = history.map((h) => h.text).join(" ");
    const usesDu = /\b(du|dich|dir|dein|deine)\b/i.test(joinedHistory) && !/\b(Sie|Ihnen|Ihr|Ihre)\b/.test(joinedHistory);
    const anrede: "Sie" | "Du" = usesDu ? "Du" : "Sie";

    const faqBlock = ((faqRows ?? []) as any[]).map((f) => `F: ${String(f.question).slice(0, 200)}\nA: ${String(f.answer).slice(0, 500)}`).join("\n\n");
    const correctionBlock = ((corrRows ?? []) as any[]).map((c) => `Vorschlag: ${String(c.suggestion).slice(0, 400)}\nKorrektur: ${String(c.final_text).slice(0, 400)}`).join("\n\n");

    try {
      const suggestion = await generateHumanReply({
        channel: "mail",
        recruiterName: "Teamleitung",
        companyName,
        anrede,
        styleBlock: `STIL: Seriöse, menschliche deutsche E-Mail-Kommunikation (${anrede}-Form), klar gegliedert mit Absätzen.`,
        personContext: contextLines.join("\n"),
        memorySummary: String(memRow?.summary ?? ""),
        faqBlock,
        correctionBlock,
        history,
        instruction: data.instruction,
        snippetBody: data.snippetBody,
        currentDraft: data.currentDraft,
        refine: data.refine,
      });
      return { suggestion: suggestion.trim() };
    } catch (e: any) {
      console.error("[Mail AI Suggestion] Error:", e);
      return { suggestion: "", error: "Entwurf konnte nicht erstellt werden." };
    }
  });

/** Merkt sich still, wie du den Vorschlag angepasst hast. */
export const logAiCorrection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    targetUserId: z.string(),
    suggestion: z.string().max(4000),
    finalText: z.string().max(4000),
  }).parse(data))
  .handler(async ({ data, context }) => {
    const a = data.suggestion.trim();
    const b = data.finalText.trim();
    if (!a || !b || a === b) return { ok: true, stored: false };
    const db = context.supabase as any;
    await db.from("ai_style_corrections").insert({
      author_id: context.userId,
      target_user_id: data.targetUserId,
      suggestion: a,
      final_text: b,
    });
    return { ok: true, stored: true };
  });
