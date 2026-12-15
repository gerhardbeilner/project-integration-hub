# Sammel-Mail an Bewerber, Admin-Einstellungen und To-Do-Aufräumen

## 1. Nach dem Deploy prüfen (Admin)
1. Login: 10+ Minuten eingeloggt bleiben.
2. Firmen/Landingpages archivieren und wiederherstellen; Archivierte verschwinden aus Auswahllisten und To-Dos.
3. Impressum/Datenschutz-Links auf Landingpages und im Portal öffnen.
4. To-Do: Vertragsblockaden zeigen den konkreten Grund.
5. Mitarbeiterprofil: Vertrag und Ausweis öffnen, Passwort zurücksetzen.
6. Termine: „Verpasste Zuweisungen nachholen".
7. Postfach: Antworten, Fächer, Vertragsanhang, Vorlagen.
8. Lead-Versand: manueller Lauf, Statusanzeige, Tageslimit 75 je Absender.
9. Automatische Mails: alle Schalter stehen auf „Aus".
10. Kurzregistrierung mit Testkonto, „Angaben ergänzen", Fortschrittsleiste.

## 2. Teilautomatisierung statt Vollautomatik
Die automatischen Erinnerungen bleiben aus. Neu kommt eine **Sammel-Mail**: Du wählst Empfänger, prüfst die Vorschau und startest den Versand selbst.

Ablauf:
1. Empfänger wählen: Bewerber/Mitarbeiter, gefiltert nach Firma, Status, Fach und Zeitraum.
2. Vorlage wählen. Platzhalter: Anrede, Vorname, Nachname, Firma.
3. Vorschau mit Zählung:
   - bereit
   - schon kontaktiert (in den letzten X Tagen), standardmäßig ausgeschlossen, einzeln wieder aktivierbar
   - abgemeldet oder unzustellbar: immer ausgeschlossen
   - keine Absenderadresse für die Firma oder Absender gesperrt: ausgeschlossen, mit To-Do „Absender fehlt"
   - ungültige E-Mail oder doppelte Adresse: ausgeschlossen
4. Start: Die Mails werden in eine Warteschlange gelegt und einzeln an je einen Empfänger verschickt.
5. Fortschritt live: gesendet, fehlgeschlagen (mit Grund), wartend. Alles lässt sich pausieren oder abbrechen, und jede Mail landet im Postfach-Verlauf.

**Kein Tageslimit:** Die Sammel-Mail ist manuell. Alle ausgewählten Empfänger gehen direkt nacheinander raus, ohne Cap. Die Vorschau zeigt nur einen Hinweis, wie viele Mails pro Absender anfallen. Die automatischen Mails behalten ihr Limit.

Wenn eine Mail scheitert, etwa wegen eines SMTP-Fehlers oder einer nicht verifizierten Domain, wird die Person als „nicht erreichbar" markiert. Sie erscheint in einer Liste „manuell nachfassen" für einen Anruf oder Chat, und es gibt keine stillen Wiederholungen.

## 3. Admin-Einstellungen
Unter Einstellungen kommen neue Reiter für „Onboarding-FAQ", „Fragenstrecke" (je Firma) und „Automatische Mails". Die bestehenden Seiten werden dort eingebunden und nicht doppelt gebaut.

## 4. Archiv vs. To-Dos
Die To-Dos blenden archivierte Firmen bereits aus, ebenso deren Mitarbeiter und archivierte Landingpages. Folgende Lücken werden noch geschlossen:
- Landingpage-, Absender- und Vertrags-To-Dos, die an einer archivierten Firma hängen
- Profile ohne aktive Firma
Dazu kommt ein Test.

## Technical details
- New tables `bulk_campaigns` and `bulk_campaign_recipients` (status: queued/sent/failed/skipped plus reason), as a manual migration in `supabase/manual-migrations`.
- Recipients are claimed atomically, analogous to `claim_lead_batch`. Sending runs through the existing lead-mailing cron and the Resend sender per tenant. The daily limit and the send window come from the shared limit logic.
- "Already contacted" is derived from `lead_messages` by peer_email, using the same normalization as in `lead-mailing.ts`.
- Rendering goes through `src/lib/mail-template.ts`, with an unsubscribe link.
- Tests cover the exclusion rules, the day calculation and the archive filter in `admin-todo`.

## 5. Post-Ident-PDF im Admin herunterladen
Im Fenster „Individuelle Auftragsdaten" steht das Post-Ident-PDF (zum Beispiel „WebID BV.pdf") bisher nur als Name. Neu wird der Name klickbar und lädt das PDF über einen kurzlebigen, signierten Link herunter. Das ist dieselbe Methode wie in der Mitarbeiteransicht und läuft über `toStoragePath()`.

## 6. Archivieren (Hinweis)
Der Archivieren-Knopf ist bereits gebaut, aber noch nicht deployt (Commit „Portal-Rechtstexte … archivieren“). Nach dem Deploy findest du ihn so:
- **Firmen:** das Archiv-Symbol rechts neben dem Stift
- **Landing-Generator:** „Archivieren“
