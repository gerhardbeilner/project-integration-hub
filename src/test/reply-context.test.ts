// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  anredeFromHistory, buildFaqBlock, buildStatusBlock, buildStyleRules, findBannedPhrases, normalizeFaqEntries,
  removeBannedSentences, resolveAnrede,
} from "@/lib/reply-context";
import { onboardingPosition } from "@/lib/onboarding-position";
import { withTopReplyModel, TOP_REPLY_MODEL } from "@/lib/interview-engine.server";

describe("KI-Antworten: verbotene Floskeln", () => {
  it("erkennt die Floskeln aus der Negativ-Liste", () => {
    expect(findBannedPhrases("Sehr gerne helfe ich Ihnen dabei weiter.")).toContain("Sehr gerne helfe ich Ihnen dabei");
    expect(findBannedPhrases("Ich bin eine KI und kann das nicht.")).toContain("Ich bin eine KI");
    expect(findBannedPhrases("Vielen Dank für Ihre Nachricht.")).toContain("Vielen Dank für Ihre Nachricht");
    expect(findBannedPhrases("Zögern Sie nicht, sich zu melden.")).toContain("Zögern Sie nicht");
  });
  it("lässt direkte Sätze in Ruhe", () => {
    expect(findBannedPhrases("Ihr Vertrag liegt im Portal unter „Vertrag“. Ein Klick auf „Unterschreiben“ genügt.")).toEqual([]);
  });
  it("streicht Floskel-Sätze und behält den Inhalt", () => {
    const out = removeBannedSentences("Vielen Dank für Ihre Nachricht. Ihr Vertrag liegt im Portal unter „Vertrag“ bereit. Zögern Sie nicht, sich zu melden.");
    expect(out).toBe("Ihr Vertrag liegt im Portal unter „Vertrag“ bereit.");
    expect(findBannedPhrases(out)).toEqual([]);
  });
  it("gibt nie eine leere Antwort zurück", () => {
    expect(removeBannedSentences("Sehr gerne helfe ich Ihnen dabei.")).toBe("Sehr gerne helfe ich Ihnen dabei.");
  });
  it("nennt die Negativ-Liste und die Anrede im Prompt", () => {
    const rules = buildStyleRules("Du", "chat");
    expect(rules).toContain("„Du“");
    expect(rules).toContain("Ich bin eine KI");
    expect(rules).toContain("Sehr gerne helfe ich Ihnen dabei");
  });
});

describe("KI-Antworten: Anrede im Firmen-Tonfall", () => {
  it("Firmen-Einstellung gewinnt gegen den Verlauf", () => {
    expect(resolveAnrede("locker, per Du", "Sie")).toBe("Du");
    expect(resolveAnrede("Sie-Form", "Du")).toBe("Sie");
  });
  it("ohne Firmen-Einstellung zählt der Verlauf, sonst Sie", () => {
    expect(resolveAnrede(null, "Du")).toBe("Du");
    expect(resolveAnrede("", null)).toBe("Sie");
  });
  it("liest die Anrede aus dem Verlauf", () => {
    expect(anredeFromHistory("Kannst du mir helfen?")).toBe("Du");
    expect(anredeFromHistory("Können Sie mir helfen?")).toBe("Sie");
    expect(anredeFromHistory("Hallo")).toBeNull();
  });
});

describe("KI-Antworten: Stand und Firmen-Wissen im Prompt", () => {
  it("zeigt erledigte Schritte und den einen nächsten Schritt", () => {
    const position = onboardingPosition({ hasAccount: true, profileStatus: "registriert", lastSeenAt: "2026-12-01", contractSigned: true, kycStatus: null, hasAssignment: false });
    const block = buildStatusBlock({ name: "Anna Beispiel", companyName: "Muster GmbH", role: "bewerber", position });
    expect(block).toContain("- [x] Arbeitsvertrag unterschrieben");
    expect(block).toContain("- [ ] Ausweis hochgeladen");
    expect(block).toContain("Nächster Schritt: Vertrag ist unterschrieben. Jetzt im Portal den Ausweis");
  });
  it("macht ohne bekannten Stand keine Aussagen zum Onboarding", () => {
    expect(buildStatusBlock({ name: "", companyName: "", role: "unbekannt", position: null })).toContain("keine Aussagen zu Vertrag, Ausweis oder Freischaltung");
  });
  it("liest Firmen-FAQ in verschiedenen Formen und überspringt inaktive", () => {
    expect(normalizeFaqEntries([{ question: "Wann ist Start?", answer: "Sofort." }, { frage: "Lohn?", antwort: "Zum 15." }, { question: "Alt", answer: "x", is_active: false }])).toEqual([
      { question: "Wann ist Start?", answer: "Sofort." }, { question: "Lohn?", answer: "Zum 15." },
    ]);
    expect(normalizeFaqEntries(null)).toEqual([]);
    expect(normalizeFaqEntries("Lohn kommt zum 15.")).toEqual([{ question: "Hinweise der Firma", answer: "Lohn kommt zum 15." }]);
  });
  it("Firmen-Antwort gewinnt gegen die allgemeine zur selben Frage", () => {
    const block = buildFaqBlock([[{ question: "Wann kommt der Lohn?", answer: "Zum 15." }], [{ question: "wann kommt der  Lohn?", answer: "Zum Monatsende." }]]);
    expect(block).toContain("Zum 15.");
    expect(block).not.toContain("Zum Monatsende.");
  });
});

describe("KI-Antworten: Spitzenmodell", () => {
  const openai = { apiKey: "k", model: "gpt-4.1", url: "u", provider: "openai" };
  const gemini = { apiKey: "g", model: "gemini-2.5-flash", url: "u", provider: "gemini" };
  it("setzt das Spitzenmodell vor den bisherigen OpenAI-Zugang und behält den Rückfall", () => {
    expect(withTopReplyModel([openai, gemini], TOP_REPLY_MODEL).map((p) => p.model)).toEqual([TOP_REPLY_MODEL, "gpt-4.1", "gemini-2.5-flash"]);
  });
  it("ändert nichts ohne OpenAI-Zugang", () => {
    expect(withTopReplyModel([gemini], TOP_REPLY_MODEL)).toEqual([gemini]);
  });
});
