// Bausteine für KI-Antworten in Chat und Postfach: Status der Person, Firmen-FAQ
// und Stil-Regeln. Rein und ohne Datenbank – getestet in src/test/reply-context.test.ts.
import type { OnboardingPosition } from "./onboarding-position";

export type Anrede = "Sie" | "Du";

/** Verbotene Floskeln: wird im Prompt genannt und nach der Generierung hart geprüft. */
const BANNED: { label: string; re: RegExp }[] = [
  { label: "Sehr gerne helfe ich Ihnen dabei", re: /(sehr )?gerne? helfe ich|ich helfe (ihnen|dir) (sehr )?gerne?|gerne? (unterstütze|bin) ich (ihnen|dir|sie|dich)/i },
  { label: "Ich bin eine KI", re: /ich bin (eine?|nur eine?|der|die) (ki\b|k\.i\.|künstliche intelligenz|sprachmodell|chatbot|bot\b|virtueller? assistent|digitaler? assistent|ki-assistent)|als (ki\b|künstliche intelligenz|sprachmodell|ki-assistent)/i },
  { label: "Ich hoffe, es geht Ihnen gut", re: /ich hoffe,? (diese nachricht|dass diese nachricht|es geht (ihnen|dir) gut|dass es (ihnen|dir) gut geht)/i },
  { label: "Vielen Dank für Ihre Nachricht", re: /(vielen|herzlichen|besten) dank für (ihre|deine) (nachricht|anfrage|geduld|rückmeldung|e-?mail)/i },
  { label: "Zögern Sie nicht", re: /zöger(n|e|t) (sie |du )?(bitte )?nicht/i },
  { label: "Ich stehe Ihnen jederzeit zur Verfügung", re: /steh(e|en) (ich |wir )?(ihnen|dir) (jederzeit |gerne? |weiterhin )*zur verfügung/i },
  { label: "Bei weiteren Fragen", re: /bei (weiteren|weiteren offenen|rück)fragen|soll(ten|test) (sie|du) (noch )?(weitere |noch )?fragen haben/i },
  { label: "Abschließend möchte ich", re: /abschließend möchte ich/i },
  { label: "Es freut mich sehr zu hören", re: /es freut mich (sehr )?,? ?zu hören/i },
  { label: "Ich verstehe Ihre Frustration", re: /ich (kann )?(verstehe|nachvollziehen)[^.!?]{0,20}(frustration|unannehmlichkeit)|entschuldig(e|en) (ich mich |wir uns )?für (die|etwaige) unannehmlichkeiten/i },
];

export const BANNED_PHRASE_LABELS = BANNED.map((b) => b.label);

/** Liefert die Namen aller verbotenen Floskeln, die im Text vorkommen. */
export function findBannedPhrases(text: string): string[] {
  return BANNED.filter((b) => b.re.test(text)).map((b) => b.label);
}

/**
 * Letzte Sicherung: Sätze mit verbotenen Floskeln fallen weg. Bleibt danach nichts
 * Sinnvolles übrig, kommt der Text unverändert zurück (lieber eine Floskel als eine leere Antwort).
 */
export function removeBannedSentences(text: string): string {
  const lines = text.split("\n").map((line) => {
    const sentences = line.split(/(?<=[.!?])\s+/);
    return sentences.filter((s) => !BANNED.some((b) => b.re.test(s))).join(" ");
  });
  const cleaned = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return cleaned.replace(/[^\p{L}]/gu, "").length >= 20 ? cleaned : text.trim();
}

/** Firmen-Tonfall aus den Firmeneinstellungen (z. B. „du“, „Sie-Form“, „locker, per Du“). */
export function anredeFromTenantStyle(style: string | null | undefined): Anrede | null {
  const s = (style ?? "").trim();
  if (!s) return null;
  const du = /\bdu\b|duzen|du-form/i.test(s);
  const sie = /\bsie\b|siezen|sie-form|förmlich|formell/i.test(s);
  if (du === sie) return null;
  return du ? "Du" : "Sie";
}

/** Firmen-Tonfall gewinnt; sonst die Anrede aus dem Verlauf; ohne Hinweis immer „Sie“. */
export function resolveAnrede(tenantStyle: string | null | undefined, historyAnrede: Anrede | null): Anrede {
  return anredeFromTenantStyle(tenantStyle) ?? historyAnrede ?? "Sie";
}

export function anredeFromHistory(text: string): Anrede | null {
  const du = /\b(du|dich|dir|dein|deine|deinen)\b/.test(text);
  const sie = /\b(Sie|Ihnen|Ihr|Ihre|Ihren)\b/.test(text);
  if (du && !sie) return "Du";
  if (sie && !du) return "Sie";
  return null;
}

export function buildStyleRules(anrede: Anrede, channel: "chat" | "mail"): string {
  return `STIL-REGELN (verbindlich):
- Anrede durchgehend „${anrede}“ – das ist der Tonfall der Firma. Niemals mischen.
- Erster Satz = die Antwort oder der nächste Schritt. Kein Einleitungssatz, kein Dank für die Nachricht.
- Kurze, direkte Sätze. Sag konkret, was die Person jetzt tun soll und wo im Portal.
- Geh auf den Stand der Person ein (siehe STAND DER PERSON): nichts erklären, was schon erledigt ist; genau den fehlenden Schritt nennen.
- ${channel === "chat" ? "Chat-Länge: meist 1–3 Sätze." : "E-Mail: höchstens zwei kurze Absätze plus Grußformel."}
- Schreib nie, dass du eine KI, ein Assistent oder ein Bot bist, und nichts über interne Technik.
- VERBOTENE FLOSKELN (auch nicht abgewandelt):
${BANNED_PHRASE_LABELS.map((l) => `  · „${l}“`).join("\n")}`;
}

export interface StatusBlockInput {
  name: string;
  companyName: string;
  role: "bewerber" | "mitarbeiter" | "unbekannt";
  position: OnboardingPosition | null;
  extraLines?: string[];
}

/** „Wer schreibt, wo hängt die Person“ – kommt vor jeder Generierung in den Prompt. */
export function buildStatusBlock(i: StatusBlockInput): string {
  const who = i.role === "mitarbeiter" ? "Mitarbeiter (freigeschaltet)" : i.role === "bewerber" ? "Bewerber im Onboarding" : "Kontakt ohne Portal-Konto";
  const lines = [`Name: ${i.name || "unbekannt"}`, `Rolle: ${who}`];
  if (i.companyName) lines.push(`Firma: ${i.companyName}`);
  if (i.position) {
    lines.push("Schritte:");
    for (const s of i.position.steps) lines.push(`- [${s.done ? "x" : " "}] ${s.label}`);
    lines.push(`Nächster Schritt: ${i.position.nextStep}`);
  } else {
    lines.push("Stand im Portal: unbekannt – keine Aussagen zu Vertrag, Ausweis oder Freischaltung machen.");
  }
  for (const l of i.extraLines ?? []) if (l.trim()) lines.push(l.trim());
  return lines.join("\n");
}

export interface FaqEntry { question: string; answer: string }

/** Liest die Firmen-FAQ (tenants.ai_faq_entries) tolerant: Liste von Objekten, {frage,antwort} oder freier Text. */
export function normalizeFaqEntries(raw: unknown): FaqEntry[] {
  if (!raw) return [];
  if (typeof raw === "string") {
    const t = raw.trim();
    if (!t) return [];
    try { return normalizeFaqEntries(JSON.parse(t)); } catch { return [{ question: "Hinweise der Firma", answer: t }]; }
  }
  if (!Array.isArray(raw)) return [];
  const out: FaqEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (o["is_active"] === false || o["active"] === false) continue;
    const question = String(o["question"] ?? o["frage"] ?? o["q"] ?? o["title"] ?? "").trim();
    const answer = String(o["answer"] ?? o["antwort"] ?? o["a"] ?? o["text"] ?? "").trim();
    if (question && answer) out.push({ question, answer });
  }
  return out;
}

/** Firmen-eigene Einträge zuerst, Doppelte (gleiche Frage) fallen weg. */
export function buildFaqBlock(groups: FaqEntry[][], max = 30): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const group of groups) {
    for (const f of group) {
      const key = f.question.toLowerCase().replace(/\s+/g, " ");
      if (seen.has(key) || out.length >= max) continue;
      seen.add(key);
      out.push(`F: ${f.question.slice(0, 200)}\nA: ${f.answer.slice(0, 600)}`);
    }
  }
  return out.join("\n---\n");
}
