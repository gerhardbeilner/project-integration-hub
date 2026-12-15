import { describe, it, expect } from "vitest";
import { buildDirectLoginUrl, normalizeApplicationPayload, publicPortalAccess, readDirectLoginToken } from "@/lib/landing-application";

describe("Landing-Schnittstelle: vier Felder", () => {
  it("nimmt tenant_id, name, email, phone an", () => {
    expect(normalizeApplicationPayload({ tenant_id: "t", name: " Anna Beispiel ", email: " Anna@Example.DE ", phone: "0170 1234567" }))
      .toEqual({ tenant_id: "t", full_name: "Anna Beispiel", email: "anna@example.de", phone: "0170 1234567" });
  });
  it("bestehende Seiten mit full_name bleiben unverändert", () => {
    expect(normalizeApplicationPayload({ full_name: "Anna Beispiel", name: "Egal", email: "a@b.de" })).toEqual({ full_name: "Anna Beispiel", email: "a@b.de" });
  });
  it("setzt Vor- und Nachname zusammen, wenn kein Name mitkommt", () => {
    expect(normalizeApplicationPayload({ first_name: "Anna", last_name: "Beispiel", email: "a@b.de" })).toMatchObject({ full_name: "Anna Beispiel" });
  });
  it("lässt Unbrauchbares für die Prüfung durch", () => {
    expect(normalizeApplicationPayload(null)).toBeNull();
    expect(normalizeApplicationPayload("x")).toBe("x");
  });
});

describe("Landing-Schnittstelle: Direkt-Login", () => {
  it("legt den Einmal-Code ins URL-Fragment, nie in die Abfrage", () => {
    const url = buildDirectLoginUrl("https://portal.muster.de/login", "abc123");
    expect(url).toBe("https://portal.muster.de/login#direct=abc123");
    expect(new URL(url).search).toBe("");
    expect(readDirectLoginToken(new URL(url).hash)).toBe("abc123");
  });
  it("ohne Code bleibt der normale Login-Link", () => {
    expect(buildDirectLoginUrl("https://portal.muster.de/login", null)).toBe("https://portal.muster.de/login");
    expect(readDirectLoginToken("")).toBeNull();
    expect(readDirectLoginToken("#anderes=1")).toBeNull();
  });
  it("die Antwort enthält email und direct_login_url, das Passwort steht in keiner URL", () => {
    const access = publicPortalAccess({ email: "anna@example.de", password: "Geheim12345", login_url: "https://portal.muster.de/login" }, "tok");
    expect(access).toMatchObject({ email: "anna@example.de", direct_login_url: "https://portal.muster.de/login#direct=tok" });
    expect(access?.direct_login_url).not.toContain("Geheim12345");
    expect(access?.login_url).not.toContain("Geheim12345");
  });
  it("bei bestehendem Konto gibt es keinen Zugang", () => {
    expect(publicPortalAccess(null, "tok")).toBeNull();
  });
});
