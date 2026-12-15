// Holt neue SMS aller aktiven Anosim-Nummern, speichert sie einmalig und stellt
// den Code dem Mitarbeiter, dem die Nummer gerade zugewiesen ist, sofort in den Chat.
import { buildCodeChatMessage, phoneMatchKey, shouldForwardSms } from "./sim-codes";

export type PollResult = {
  pulled: number;
  inserted: number;
  /** Tatsächlich neu gespeicherte SMS (ohne Doppelte). */
  new: number;
  /** Neue SMS, die als Chat-Nachricht an den Mitarbeiter gingen. */
  forwarded: number;
  channels_polled: number;
  errors: string[];
};

type AnosimSms = {
  simCardNumber: string;
  messageDate: string;
  messageSender: string | number;
  messageText: string;
};

type Channel = { id: string; phone_number: string; api_key: string; tenant_id: string | null };
type ActiveAssignment = { user_id: string; assigned_at: string | null; assigned_by: string | null };

// Anosim liefert keine Nachrichten-ID – der Schlüssel muss deshalb stabil aus den Feldern entstehen.
function buildProviderMessageId(sms: AnosimSms): string {
  return `anosim:${sms.simCardNumber}:${sms.messageDate}:${sms.messageSender}`;
}

export async function fetchAnosimSms(apiKey: string): Promise<{ ok: true; list: AnosimSms[] } | { ok: false; error: string }> {
  try {
    const res = await fetch(`https://anosim.net/api/v1/Sms?apikey=${encodeURIComponent(apiKey)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return { ok: false, error: `anosim ${res.status}: ${(await res.text().catch(() => "")).slice(0, 200)}` };
    const json = (await res.json()) as unknown;
    return { ok: true, list: Array.isArray(json) ? (json as AnosimSms[]) : [] };
  } catch (e: any) {
    return { ok: false, error: `anosim fetch: ${String(e?.message ?? e)}` };
  }
}

export async function runSmsPoll(): Promise<PollResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const sb = supabaseAdmin as any;
  const result: PollResult = { pulled: 0, inserted: 0, new: 0, forwarded: 0, channels_polled: 0, errors: [] };

  const { data: channels, error: chErr } = await sb
    .from("sms_channels")
    .select("id, phone_number, api_key, tenant_id, is_active")
    .eq("provider", "anosim")
    .eq("is_active", true)
    .not("api_key", "is", null);
  if (chErr) {
    result.errors.push(`channels: ${chErr.message}`);
    return result;
  }

  // Ein Anosim-Konto kann mehrere Nummern haben → pro Schlüssel nur eine Abfrage.
  const byKey = new Map<string, Channel[]>();
  for (const c of (channels ?? []) as Channel[]) {
    if (!c.api_key) continue;
    byKey.set(c.api_key, [...(byKey.get(c.api_key) ?? []), c]);
  }

  const assignmentCache = new Map<string, ActiveAssignment | null>();
  const activeAssignment = async (channelId: string): Promise<ActiveAssignment | null> => {
    if (assignmentCache.has(channelId)) return assignmentCache.get(channelId) ?? null;
    let found: ActiveAssignment | null = null;
    try {
      const { data } = await sb
        .from("sms_assignments")
        .select("user_id, assigned_at, assigned_by")
        .eq("sms_channel_id", channelId)
        .eq("is_active", true)
        .order("assigned_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data?.user_id) found = data as ActiveAssignment;
    } catch {
      // Ohne Zuweisung wird die SMS trotzdem gespeichert.
    }
    assignmentCache.set(channelId, found);
    return found;
  };

  for (const [apiKey, group] of byKey.entries()) {
    result.channels_polled += group.length;
    const channelByPhone = new Map<string, Channel>();
    for (const c of group) channelByPhone.set(phoneMatchKey(c.phone_number), c);

    const fetched = await fetchAnosimSms(apiKey);
    if (!fetched.ok) {
      result.errors.push(fetched.error);
      continue;
    }
    result.pulled += fetched.list.length;

    for (const sms of fetched.list) {
      const ch = channelByPhone.get(phoneMatchKey(sms.simCardNumber));
      if (!ch) continue;
      const assignment = await activeAssignment(ch.id);
      const body = String(sms.messageText ?? "");
      const sender = String(sms.messageSender ?? "");

      const { data: insRows, error: insErr } = await sb
        .from("sms_messages")
        .upsert(
          {
            channel_id: ch.id,
            tenant_id: ch.tenant_id,
            user_id: assignment?.user_id ?? null,
            direction: "inbound",
            from_number: sender,
            to_number: ch.phone_number,
            body,
            status: "received",
            provider_message_id: buildProviderMessageId(sms),
            created_at: sms.messageDate,
          },
          { onConflict: "channel_id,provider_message_id", ignoreDuplicates: true },
        )
        .select("id");
      if (insErr) {
        result.errors.push(`insert: ${insErr.message}`);
        continue;
      }
      // .select() liefert nur wirklich eingefügte Zeilen – Doppelte zählen nicht.
      const isNew = Array.isArray(insRows) && insRows.length > 0;
      result.inserted += 1;
      if (!isNew) continue;
      result.new += 1;

      if (!assignment || !shouldForwardSms({ isNew, smsAt: sms.messageDate ?? null, assignedAt: assignment.assigned_at })) continue;
      try {
        const { data: profile } = await sb.from("profiles").select("team_leader_id").eq("user_id", assignment.user_id).maybeSingle();
        const senderId = (profile?.team_leader_id as string | null) ?? assignment.assigned_by;
        if (!senderId) continue;
        const { error: chatErr } = await sb.from("chat_messages").insert({
          sender_id: senderId,
          receiver_id: assignment.user_id,
          message: buildCodeChatMessage({ body, sender }),
          is_system: true,
        });
        if (chatErr) result.errors.push(`chat: ${chatErr.message}`);
        else result.forwarded += 1;
      } catch (e: any) {
        result.errors.push(`chat: ${String(e?.message ?? e)}`);
      }
    }
  }
  return result;
}
