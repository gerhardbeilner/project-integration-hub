# Nur noch ein Bewerbungsweg: „Sofort ins Portal" (Mail)

## Stand der Prüfung
Schon umgesetzt (letzter Commit, noch nicht deployt): neue Bewerbungs-Reiter, „Bereit zur Freischaltung", FAQ vor dem Onboarding, To-Do/Fragen-Strecke/Anruf-Liste aus dem Menü, Generator-Standard „Sofort ins Portal".

Noch offen, im Code gefunden:
- Calendly steckt noch in Landing-Server, allen Themes (site-17…25, gemeinsames Formular), Generator, Bewerbungen, Personen-Detail, Partnerfirmen, Lead-Mailing, Mail-Kette, Statistiken, Einstellungen, Termin-Funktionen, Eingangsbestätigung, eigene Admin-Seite „Calendly" und Webhook.
- Fragen-Strecke: Seite `/fragen/…`, Admin-Seite, Quiz-Schnittstelle, Weiterleitung in allen Themes.
- Alter Interview-Weg: `/interview/…`, Sprach-Interview, `/termin/buchen/…`, `/bewerbung/verbinden`.
- Startauftrag: Mitarbeiter können noch keinen Auftrag selbst buchen.

## Entscheidung
Calendly und Fragen-Strecke werden für **alle** Landing Pages abgeschaltet, auch alte. Jede Bewerbung läuft über: Bewerbung → sofort Konto + Zugangsdaten auf der Seite, per Mail und SMS → Portal → Vertrag → Ausweis → deine Freischaltung → Startauftrag.
Alte Bewerber, Mitarbeiter, Chats, Postfach, Verträge, Ausweise bleiben unverändert. Alte Termine/Interviews bleiben nur als Hinweis in der Detailansicht.

## Schritte
1. **Alle Landing Pages auf Mail umstellen:** Datenbank-Update setzt jede Landing auf „Sofort ins Portal"; die Bewerbungsschnittstelle behandelt Calendly/Quiz künftig immer wie Mail (auch wenn ein alter Wert gespeichert ist).
2. **Calendly entfernen:** Admin-Seite „Calendly", Webhook, Calendly-Felder im Generator, Partnerfirmen, Einstellungen, Lead-Mailing und Mail-Texten raus. Eingangsbestätigung ohne Terminlink.
3. **Fragen-Strecke entfernen:** Seite, Admin-Seite, Schnittstelle und Weiterleitung in den Themes raus. Gespeicherte Antworten bleiben in der Datenbank.
4. **Alten Interview-/Termin-Weg entfernen:** Interview-, Sprach-Interview-, Terminbuchungs- und Verbinden-Seiten raus; alte Links landen auf dem Portal-Login. Auftragstermine bleiben unberührt.
5. **Erinnerungen und Zeitpläne prüfen:** alle Erinnerungen, die an Termin/Interview hängen, abschalten; dir die SQL-Befehle für alte Zeitpläne auf dem Backend-Server geben.
6. **Alte Themes:** nicht mehr im Generator wählbar. Die Dateien bleiben vorerst, damit alte, noch erreichbare Firmenseiten weiter Bewerbungen annehmen (die dann über den Mail-Weg laufen). Endgültig gelöscht werden sie erst, wenn die neuen Firmen-Websites stehen und die alten Seiten offline sind.
7. **Komplette Prüfung:** Build, Tests, Testbewerbung in der Vorschau; Liste, was du nach dem Deploy live testest.

## Danach (eigene Runde, nicht jetzt)
- Startauftrag zum Selbstbuchen nach der Freischaltung.
- Neue, eigenständige Website pro aktiver Firma nach Konkurrenz-Vorbild, inkl. 3-Sekunden-„Bewerbung wird geprüft"-Animation.

## Technische Details
- Migration in `supabase/manual-migrations`: `update landing_pages set booking_mode='email'` (additiv, idempotent).
- `applications.ts`: Quiz-/Calendly-Zweige löschen, `redirect_url` nur noch Portal.
- Routen löschen: `admin.calendly`, `admin.fragen-strecke`, `fragen.$token`, `api/public/quiz`, `api/public/calendly-webhook`, `interview.*`, `interview-test`, `termin.buchen.$token`, `bewerbung.verbinden`; Redirect-Route für alte Pfade.
- Themes `script.js` + `_shared/form-section.js` + `landing-server/sections-renderer.js`: nur noch Portal-Zugang anzeigen; Theme-Assets neu bauen; Landing-Server danach synchronisieren.
- Generator: Theme-Auswahl ausblenden für alte Themes, `booking_mode`-Auswahl entfernen.
- AGENTS.md-Regeln zu Calendly/Quiz/Interview ersetzen.
