// Starke, menschliche KI-Antwort-Engine für Chat und Postfach.
// Zweistufig: 1) Offene Fragen, Zusagen & Fakten extrahieren → 2) Entwurf im echten Stil
// ohne KI-Floskeln → 3) Selbstprüfung auf Vollständigkeit, Daten & Natürlichkeit.

import { callGateway } from "./interview-engine.server";
import { buildInterviewFactsBlock, buildTeamNotesBlock } from "./interview-facts";

export type RefineMode = "shorter" | "longer" | "formal" | "casual" | "followup";

const CLICHE_BLOCKLIST = [
  "Gerne helfe ich Ihnen weiter",
  "Ich hoffe, diese Nachricht erreicht Sie wohlbehalten",
  "Ich hoffe, es geht Ihnen gut",
  "Vielen Dank für Ihre Geduld",
  "Zögern Sie nicht, sich zu melden",
  "Sollten Sie weitere Fragen haben, stehe ich Ihnen jederzeit gerne zur Verfügung",
  "Abschließend möchte ich betonen",
  "Es freut mich sehr zu hören",
];

const REFINE_INSTRUCTIONS: Record<RefineMode, string> = {
  shorter: "Kürze den Entwurf deutlich auf das Wesentliche, ohne offene Fragen auszulassen.",
  longer: "Formuliere den Entwurf etwas ausführlicher und erkläre die Punkte klarer.",
  formal: "Formuliere seriöser und förmlicher (klare Sie-Form, geschäftlich-höflich).",
  casual: "Formuliere etwas lockerer und persönlicher, bleibe aber professionell.",
  followup: "Formuliere als freundliches, kurzes Nachhaken ohne aufdringlich zu wirken.",
};

export interface ReplyEngineInput {
  channel: "chat" | "mail";
  recruiterName: string;
  companyName?: string;
  anrede: "Sie" | "Du";
  styleBlock: string;
  personContext: string;
  memorySummary: string;
  faqBlock: string;
  correctionBlock: string;
  history: Array<{ role: "user" | "assistant"; text: string; ts?: string }>;
  instruction?: string;
  snippetBody?: string;
  currentDraft?: string;
  refine?: RefineMode;
}

export async function generateHumanReply(input: ReplyEngineInput): Promise<string> {
  const factsBlock = buildInterviewFactsBlock();
  const teamNotes = buildTeamNotesBlock(null);
  const historyText = input.history
    .slice(-60)
    .map((m) => `${m.role === "user" ? "KONTAKT" : "WIR"}${m.ts ? ` (${m.ts.slice(0, 16).replace("T", " ")})` : ""}: ${m.text}`)
    .join("\n");

  // Schritt 1: Unsichtbare Analyse — offene Fragen, Zusagen, fehlende Fakten.
  const analysisPrompt = `Analysiere diesen ${input.channel === "mail" ? "E-Mail-" : "Chat-"}Verlauf sachlich und knapp (Stichpunkte, max. 10 Zeilen):
1. Welche konkreten Fragen oder Bitten hat der Kontakt zuletzt gestellt?
2. Welche Termine, Beträge, Verträge oder Schritte wurden schon besprochen oder zugesagt?
3. Welche Informationen fehlen uns, die NICHT erfunden werden dürfen (markiere als [Platzhalter])?
4. Welche Anrede (Sie/Du) wird im Verlauf verwendet?`;

  let analysis = "";
  try {
    analysis = await callGateway([
      { role: "system", content: analysisPrompt },
      {
        role: "user",
        content: `KONTEXT:\n${input.personContext}\n\nERINNERUNG:\n${input.memorySummary || "(leer)"}\n\nVERLAUF:\n${historyText || "(noch kein Verlauf)"}`,
      },
    ]);
  } catch {
    analysis = "";
  }

  // Schritt 2: Entwurf schreiben
  const taskParts: string[] = [];
  if (input.snippetBody) taskParts.push(`NUTZE DIESEN BAUSTEIN ALS GRUNDLAGE (personalisiert auf den Verlauf):\n${input.snippetBody}`);
  if (input.instruction) taskParts.push(`VORGABE VOM TEAMLEITER („Was soll rein?“):\n${input.instruction}`);
  if (input.refine && input.currentDraft) {
    taskParts.push(`ÜBERARBEITE DIESEN ENTWURF (${REFINE_INSTRUCTIONS[input.refine]}):\n${input.currentDraft}`);
  }

  const draftSystem = `Du schreibst als ${input.recruiterName}${input.companyName ? ` (${input.companyName})` : ""} eine ${input.channel === "mail" ? "E-Mail-Antwort" : "Chat-Nachricht"} an eine reale Person.
Dein Text wird direkt von ${input.recruiterName} gesendet — er muss 100 % menschlich, seriös und professionell klingen, niemals nach KI.

${input.styleBlock}

VERBOTENE KI-FLOSKELN (niemals verwenden, auch nicht abgewandelt):
${CLICHE_BLOCKLIST.map((c) => `- „${c}“`).join("\n")}

REGELN:
- Anrede: ${input.anrede} (aus dem Verlauf übernehmen).
- Beantworte JEDE offene Frage aus dem Verlauf konkret.
- Erfinde NIEMALS Daten, Uhrzeiten, Gehälter oder Zusagen. Wenn etwas fehlt, setze genau eine kurze Markierung in eckigen Klammern wie [Datum eintragen] oder [Uhrzeit eintragen].
- Keine übertriebenen Aufzählungen, keine Markdown-Sternchen (**), keine Emojis im Postfach.
- ${input.channel === "mail" ? "Keine Signatur anhängen (die Signatur wird automatisch angehängt). Kurze Grußformel am Ende genügt." : "Kein Betreff, keine Signatur, natürliche Chat-Länge."}
- Erwähne NIEMALS KI, Assistent, Bot, Automatisierung, IP-Adressen oder interne Technik.
- Antworte NUR mit dem fertigen Nachrichtentext.

${input.personContext ? `PERSON & STATUS:\n${input.personContext}\n` : ""}
${input.memorySummary ? `WAS WIR BEREITS WISSEN (kanalübergreifende Erinnerung):\n${input.memorySummary}\n` : ""}
${analysis ? `ANALYSE DER OFFENEN PUNKTE:\n${analysis}\n` : ""}
${input.faqBlock ? `WISSENSBASIS:\n${input.faqBlock}\n` : ""}
${input.correctionBlock ? `FRÜHERE KORREKTUREN (daraus lernen):\n${input.correctionBlock}\n` : ""}
${teamNotes}
${factsBlock}`;

  const draft = await callGateway([
    { role: "system", content: draftSystem },
    {
      role: "user",
      content: `${historyText ? `VERLAUF:\n${historyText}\n\n` : ""}${taskParts.length ? taskParts.join("\n\n") : "Formuliere jetzt die beste, menschlichste Antwort auf die letzte Nachricht."}`,
    },
  ]);

  // Schritt 3: Selbstprüfung (nur wenn Entwurf vorhanden)
  if (!draft.trim()) return "";
  try {
    const checked = await callGateway([
      {
        role: "system",
        content: `Du bist ein strenger Lektor für seriöse deutsche Geschäftskommunikation.
Prüfe den folgenden Entwurf gegen die Analyse:
1. Wurde jede offene Frage beantwortet?
2. Stimmen Namen, Daten und Anrede (${input.anrede})?
3. Klingt irgendein Satz nach KI-Floskel, steif oder übertrieben?
4. Wurden keine Fakten erfunden?
Wenn der Entwurf schon sehr gut ist, gib ihn unverändert zurück. Sonst gib direkt die verbesserte Fassung zurück — NUR den Nachrichtentext, ohne Kommentar.`,
      },
      {
        role: "user",
        content: `ANALYSE:\n${analysis}\n\nENTWURF:\n${draft.trim()}`,
      },
    ]);
    return checked.trim() || draft.trim();
  } catch {
    return draft.trim();
  }
}

/** Aktualisiert die kurze kanalübergreifende Erinnerung („Was wir wissen“) für eine Person. */
export async function updateContactMemoryServer(
  db: any,
  peerKey: string,
  newEvent: string,
): Promise<void> {
  const key = peerKey.trim().toLowerCase();
  if (!key || !newEvent.trim()) return;
  try {
    const { data: existing } = await db.from("contact_memories").select("summary").eq("peer_key", key).maybeSingle();
    const prev = String(existing?.summary ?? "");
    const updated = await callGateway([
      {
        role: "system",
        content: `Pflege eine sehr knappe, sachliche Notiz („Was wir wissen“) über einen Bewerber/Mitarbeiter (max. 6 kurze Stichpunkte auf Deutsch).
Halte nur Fakten fest: vorgeschlagene/vereinbarte Termine, Beschäftigungsmodell, Interesse/Absage, versendeter Vertrag, offene Fragen.
Aktualisiere veraltete Punkte statt zu doppeln. Keine Floskeln, nur Stichpunkte.`,
      },
      {
        role: "user",
        content: `BISHERIGE NOTIZ:\n${prev || "(leer)"}\n\nNEUE NACHRICHT:\n${newEvent.slice(0, 2000)}`,
      },
    ]);
    if (updated.trim()) {
      await db.from("contact_memories").upsert(
        { peer_key: key, summary: updated.trim().slice(0, 3500), updated_at: new Date().toISOString() },
        { onConflict: "peer_key" },
      );
    }
  } catch {
    // Erinnerung ist Best-Effort und blockiert niemals den Versand.
  }
}