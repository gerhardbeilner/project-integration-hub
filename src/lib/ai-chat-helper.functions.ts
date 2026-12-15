// KI-Antwortvorschlag für den Admin-Chat.
// Der Schreibstil wird automatisch aus den eigenen bisherigen Nachrichten
// erkannt – es muss nichts eingestellt oder gespeichert werden.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeMailAddress } from "@/lib/lead-mailing";
import { anredeFromHistory, resolveAnrede } from "@/lib/reply-context";

/** Vorschläge enthalten den Stand fremder Personen – nur für Administratoren. */
async function assertAdmin(supabase: any, userId: string) {
  const { data: ok } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!ok) throw new Error("Nur für Administratoren.");
}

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
    await assertAdmin(db, context.userId);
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

    // Stand der Person im Bewerbungsweg + Firmen-Wissen – frisch vor jeder Generierung.
    const { loadReplyContext } = await import("./reply-context.server");
    const ctx = await loadReplyContext(adminDb, { userId: data.userId });
    const peerEmail = ctx.email;
    const companyName = ctx.companyName;
    const faqBlock = ctx.faqBlock;
    const anrede = resolveAnrede(ctx.tenantStyle, samples.length ? style.anrede : null);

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

    const styleBlock = `ERKANNTER SCHREIBSTIL:\n- Typische Länge: ~${style.avgLength} Zeichen (${style.sentenceStyle})\n- Begrüßung: ${style.greeting}\n- Grußformel: ${style.closing}\nSTILBEISPIELE:\n${style.examples.map((e) => `- ${e}`).join("\n") || "- (noch keine)"}`;

    try {
      const suggestion = await generateHumanReply({
        channel: "chat",
        recruiterName,
        companyName,
        anrede,
        styleBlock,
        personContext: ctx.statusBlock,
        teamNotes: ctx.teamNotes,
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
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const adminDb = supabaseAdmin as any;
    const { generateHumanReply } = await import("./ai-reply-engine.server");
    const peer = normalizeMailAddress(data.peer);

    const [{ data: mailRows }, { data: memRow }, { data: corrRows }] = await Promise.all([
      adminDb.from("lead_messages").select("direction, subject, body_text, created_at").ilike("peer_email", peer).order("created_at", { ascending: false }).limit(40),
      adminDb.from("contact_memories").select("summary").eq("peer_key", peer).maybeSingle(),
      adminDb.from("ai_style_corrections").select("suggestion, final_text").eq("author_id", context.userId).order("created_at", { ascending: false }).limit(5),
    ]);

    const history = ((mailRows ?? []) as any[]).reverse().map((m) => ({
      role: (m.direction === "in" ? "user" : "assistant") as "user" | "assistant",
      text: `${m.subject ? `[Betreff: ${m.subject}] ` : ""}${String(m.body_text ?? "")}`,
      ts: m.created_at,
    }));

    // Stand der Person im Bewerbungsweg + Firmen-Wissen – frisch vor jeder Generierung.
    const { loadReplyContext } = await import("./reply-context.server");
    const ctx = await loadReplyContext(adminDb, {
      email: peer, tenantId: data.tenantId ?? null, applicationId: data.applicationId ?? null, profileId: data.profileId ?? null,
    });
    const companyName = ctx.companyName;
    const anrede = resolveAnrede(ctx.tenantStyle, anredeFromHistory(history.map((h) => h.text).join(" ")));
    const faqBlock = ctx.faqBlock;
    const correctionBlock = ((corrRows ?? []) as any[]).map((c) => `Vorschlag: ${String(c.suggestion).slice(0, 400)}\nKorrektur: ${String(c.final_text).slice(0, 400)}`).join("\n\n");

    try {
      const suggestion = await generateHumanReply({
        channel: "mail",
        recruiterName: "Teamleitung",
        companyName,
        anrede,
        styleBlock: `STIL: Seriöse, menschliche deutsche E-Mail-Kommunikation (${anrede}-Form), klar gegliedert mit Absätzen.`,
        personContext: `E-Mail: ${peer}\n${ctx.statusBlock}`,
        teamNotes: ctx.teamNotes,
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
