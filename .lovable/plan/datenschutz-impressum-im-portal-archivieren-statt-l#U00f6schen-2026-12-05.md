# Datenschutz/Impressum im Portal + Archivieren statt Löschen

## 1. Datenschutz & Impressum (Mitarbeiterportal)
Ursache: Die Links in „Warum wir das brauchen & Datenschutz" zeigen auf /datenschutz und /impressum – diese Seiten gibt es im Portal nicht.

- Zwei neue öffentliche Seiten im Portal: „Datenschutzerklärung" und „Impressum".
- Inhalt wird automatisch pro Firma (Mandant) erzeugt – aus den Firmendaten, die auch für den Vertrag genutzt werden (Name, Anschrift, Vertretung, Register, Kontakt-E-Mail).
- Datenschutztext deckt das Portal ab: Bewerbung/Registrierung, Vertrag, Ausweisprüfung, Chat, E-Mails, Aufbewahrung, Rechte der Betroffenen, Hosting-Cookie, Anmelde-Cookies.
- Fehlen Firmendaten, erscheint ein neutraler Hinweis statt leerer Seite, und die Firma taucht in der Admin-To-Do-Liste auf („Impressum unvollständig").
- Optional pro Firma: eigener Datenschutz-/Impressumstext überschreibt den Standard (Feld in der Mandanten-Bearbeitung).
- Links auch auf Login/Registrierung im Footer.

## 2. Vertrag blockiert
Bestätigt wie geplant: fehlen Pflichtangaben der Firma, bleibt der Vertrag gesperrt und erscheint in der To-Do-Liste. Keine Änderung.

## 3. Mandanten & Landingpages archivieren
Ursache Fehler: „Trotzdem löschen" setzt die Firma bei Vertragsvorlagen auf leer, das ist dort nicht erlaubt → Löschen bricht ab.

- Neue Aktion „Archivieren" (ersetzt das Löschen als Hauptweg): Firma verschwindet aus Listen, Auswahlfeldern, Statistiken-Filtern und To-Dos; Mitarbeiter, Bewerbungen, Verträge, Dokumente bleiben unverändert erhalten.
- Archivierte Firma wird automatisch deaktiviert (offline).
- Schalter „Archiv anzeigen" oben in der Liste, dort „Wiederherstellen".
- Gleiches für Landingpages: „Archivieren" im Landing-Generator, archivierte sind ausgeblendet und offline, wiederherstellbar.
- „Trotzdem löschen" wird repariert: Vertragsvorlagen der Firma werden mitgelöscht (sie gehören nur zu dieser Firma); unterschriebene Verträge bleiben.

## Technische Details
- Routen: src/routes/datenschutz.tsx, src/routes/impressum.tsx; Mandant über Domain/TenantContext, Fallback `?t=<tenant_id>`.
- Migration: `tenants.archived_at timestamptz`, `tenants.privacy_html text`, `tenants.imprint_text text`, `landing_pages.archived_at timestamptz` (+ Grants unverändert, nur Spalten).
- Admin-Abfragen von tenants/landing_pages filtern `archived_at is null`, außer im Archivmodus; To-Do-Berechnung ignoriert archivierte.
- runForceDelete: contract_templates per delete statt update tenant_id=null.
- Text-only Rendering für eigene Rechtstexte (kein HTML-Injection).
