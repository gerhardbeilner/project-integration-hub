// @vitest-environment node
import { describe, it, expect } from "vitest";
import { buildCodeChatMessage, extractSmsCode, normalizeSimNumber, phoneMatchKey, shouldForwardSms, simNumberState } from "@/lib/sim-codes";

describe("SMS-Nummern: Code erkennen", () => {
  it("liest den Code hinter einem Stichwort", () => {
    expect(extractSmsCode("Ihr Bestätigungscode lautet: 482913. Gültig für 10 Minuten.")).toBe("482913");
    expect(extractSmsCode("PayPal: Dein Code ist 123 456")).toBe("123456");
    expect(extractSmsCode("G-551203 is your verification code")).toBe("551203");
  });
  it("nimmt keine Telefonnummer als Code", () => {
    expect(extractSmsCode("Rückruf unter +4915112345678")).toBeNull();
    expect(extractSmsCode("Willkommen bei uns!")).toBeNull();
  });
});

describe("SMS-Nummern: Nachricht im Mitarbeiter-Chat", () => {
  it("stellt den Code an den Anfang und nennt Absender und Text", () => {
    expect(buildCodeChatMessage({ body: "Ihr Code: 4821", sender: "Bank" })).toBe("🔐 Dein SMS-Code: 4821\nAbsender: Bank\nText: „Ihr Code: 4821“");
  });
  it("leitet auch SMS ohne erkennbaren Code weiter", () => {
    expect(buildCodeChatMessage({ body: "Bitte bestätigen Sie den Link", sender: "" })).toBe("🔐 Neue SMS für deinen Auftrag\nText: „Bitte bestätigen Sie den Link“");
  });
});

describe("SMS-Nummern: Weiterleitung nur während der Zuweisung", () => {
  const assignedAt = "2026-12-15T12:00:00Z";
  it("leitet eine neue SMS nach der Zuweisung weiter", () => {
    expect(shouldForwardSms({ isNew: true, smsAt: "2026-12-15T12:05:00Z", assignedAt })).toBe(true);
  });
  it("leitet nichts weiter, wenn die Nummer niemandem zugewiesen ist", () => {
    expect(shouldForwardSms({ isNew: true, smsAt: "2026-12-15T12:05:00Z", assignedAt: null })).toBe(false);
  });
  it("leitet eine bereits gespeicherte SMS nicht noch einmal weiter", () => {
    expect(shouldForwardSms({ isNew: false, smsAt: "2026-12-15T12:05:00Z", assignedAt })).toBe(false);
  });
  it("leitet alte SMS aus der Zeit vor der Zuweisung nicht weiter", () => {
    expect(shouldForwardSms({ isNew: true, smsAt: "2026-12-14T08:00:00Z", assignedAt })).toBe(false);
  });
});

describe("SMS-Nummern: Nummern und Zustand", () => {
  it("vereinheitlicht die Schreibweise", () => {
    expect(normalizeSimNumber("0151 1234567")).toBe("+491511234567");
    expect(normalizeSimNumber("0049 151 1234567")).toBe("+491511234567");
    expect(normalizeSimNumber("+44 7700 900123")).toBe("+447700900123");
    expect(normalizeSimNumber("abc")).toBe("");
  });
  it("erkennt dieselbe Nummer in verschiedenen Formaten", () => {
    expect(phoneMatchKey("+49 151 1234567")).toBe(phoneMatchKey("01511234567"));
  });
  it("zeigt frei, vergeben, abgelaufen und inaktiv", () => {
    const now = Date.parse("2026-12-15T12:00:00Z");
    expect(simNumberState({ isActive: true, expiresAt: null, assigned: false, now })).toBe("frei");
    expect(simNumberState({ isActive: true, expiresAt: "2027-01-01T00:00:00Z", assigned: true, now })).toBe("vergeben");
    expect(simNumberState({ isActive: true, expiresAt: "2026-12-01T00:00:00Z", assigned: true, now })).toBe("abgelaufen");
    expect(simNumberState({ isActive: false, expiresAt: null, assigned: false, now })).toBe("inaktiv");
  });
});
