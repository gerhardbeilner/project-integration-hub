// Starke, menschliche KI-Antwort-Engine für Chat und Postfach.
// Zweistufig: 1) Offene Fragen, Zusagen & Fakten extrahieren → 2) Entwurf im echten Stil
// ohne KI-Floskeln → 3) Selbstprüfung auf Vollständigkeit, Daten & Natürlichkeit.

import { callGateway } from "./interview-engine.server";
import { buildInterviewFactsBlock, buildTeamNotesBlock } from "./interview-facts";
import { buildStyleRules, findBannedPhrases, removeBannedSentences } from "./reply-context";

/** Antwortentwürfe laufen immer über das Spitzenmodell (mit automatischem Rückfall). */
const top = (messages: Array<{ role: string; content: string }>) => callGateway(messages, { quality: "top" });

export type RefineMode = "shorter" | "longer" | "formal" | "casual" | "followup";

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
  /** Stand der Person im Bewerbungsweg (buildStatusBlock) – Pflicht vor jeder Generierung. */
  personContext: string;
  memorySummary: string;
  faqBlock: string;
  correctionBlock: string;
  /** Feste Anweisungen des Teams aus Admin → KI-Einstellungen. */
  teamNotes?: string | null;
  history: Array<{ role: "user" | "assistant"; text: string; ts?: string }>;
  instruction?: string;
  snippetBody?: string;
  currentDraft?: string;
  refine?: RefineMode;
}

export async function generateHumanReply(input: ReplyEngineInput): Promise<string> {
  const factsBlock = buildInterviewFactsBlock();
  const teamNotes = buildTeamNotesBlock(input.teamNotes ?? null);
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

${buildStyleRules(input.anrede, input.channel)}

REGELN:
- Beantworte JEDE offene Frage aus dem Verlauf konkret.
- Erfinde NIEMALS Daten, Uhrzeiten, Gehälter oder Zusagen. Wenn etwas fehlt, setze genau eine kurze Markierung in eckigen Klammern wie [Datum eintragen] oder [Uhrzeit eintragen].
- Keine übertriebenen Aufzählungen, keine Markdown-Sternchen (**), keine Emojis im Postfach.
- ${input.channel === "mail" ? "Keine Signatur anhängen (die Signatur wird automatisch angehängt). Kurze Grußformel am Ende genügt." : "Kein Betreff, keine Signatur, natürliche Chat-Länge."}
- Erwähne NIEMALS KI, Assistent, Bot, Automatisierung, IP-Adressen oder interne Technik.
- Antworte NUR mit dem fertigen Nachrichtentext.

${input.personContext ? `STAND DER PERSON (aktuell aus dem Portal, verbindlich):\n${input.personContext}\n` : ""}
${input.memorySummary ? `WAS WIR BEREITS WISSEN (kanalübergreifende Erinnerung):\n${input.memorySummary}\n` : ""}
${analysis ? `ANALYSE DER OFFENEN PUNKTE:\n${analysis}\n` : ""}
${input.faqBlock ? `FIRMEN-WISSEN (FAQ der Firma – Antworten daraus übernehmen, nichts dazuerfinden):\n${input.faqBlock}\n` : ""}
${input.correctionBlock ? `FRÜHERE KORREKTUREN (daraus lernen):\n${input.correctionBlock}\n` : ""}
${teamNotes}
${factsBlock}`;

  const draft = await top([
    { role: "system", content: draftSystem },
    {
      role: "user",
      content: `${historyText ? `VERLAUF:\n${historyText}\n\n` : ""}${taskParts.length ? taskParts.join("\n\n") : "Formuliere jetzt die beste, menschlichste Antwort auf die letzte Nachricht."}`,
    },
  ]);

  // Schritt 3: Selbstprüfung (nur wenn Entwurf vorhanden)
  if (!draft.trim()) return "";
  let result = draft.trim();
  try {
    const checked = await top([
      {
        role: "system",
        content: `Du bist ein strenger Lektor für direkte, menschliche deutsche Geschäftskommunikation.
Prüfe den folgenden Entwurf gegen Analyse und Stand der Person:
1. Wurde jede offene Frage beantwortet?
2. Passt die Antwort zum Stand der Person (kein Schritt genannt, der schon erledigt ist; der fehlende Schritt ist konkret benannt)?
3. Stimmen Namen, Daten und Anrede (durchgehend ${input.anrede})?
4. Beginnt der Text direkt mit der Antwort, ohne Einleitungs- oder Dankesfloskel?
5. Wurden keine Fakten erfunden?
Wenn der Entwurf schon sehr gut ist, gib ihn unverändert zurück. Sonst gib direkt die verbesserte Fassung zurück — NUR den Nachrichtentext, ohne Kommentar.`,
      },
      {
        role: "user",
        content: `ANALYSE:\n${analysis}\n\nSTAND DER PERSON:\n${input.personContext || "(unbekannt)"}\n\nENTWURF:\n${result}`,
      },
    ]);
    result = checked.trim() || result;
  } catch {
    // Entwurf bleibt wie er ist.
  }

  // Schritt 4: Harte Floskel-Prüfung – erst gezielt umschreiben lassen, dann notfalls streichen.
  const banned = findBannedPhrases(result);
  if (banned.length) {
    try {
      const rewritten = await top([
        {
          role: "system",
          content: `Schreibe die Nachricht um, ohne Inhalt zu ändern. Diese Floskeln sind verboten und müssen ersatzlos raus: ${banned.map((b) => `„${b}“`).join(", ")}. Beginne direkt mit der Sache. Anrede bleibt ${input.anrede}. Antworte NUR mit dem Nachrichtentext.`,
        },
        { role: "user", content: result },
      ]);
      if (rewritten.trim()) result = rewritten.trim();
    } catch {
      // Die Streichung unten greift trotzdem.
    }
    result = removeBannedSentences(result);
  }
  return result;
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