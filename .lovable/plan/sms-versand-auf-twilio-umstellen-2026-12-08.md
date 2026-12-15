# SMS-Versand auf Twilio umstellen

Alle SMS (Eingangsbestätigung, Erinnerungen, Freischaltung) gehen künftig über Twilio statt seven.io. Absender bleibt der Firmenname der jeweiligen Firma (bzw. der eingetragene SMS-Absendername). Logbuch, Abmeldungen (Opt-out) und Ruhezeiten bleiben unverändert.

## Was du tun musst
1. Bei twilio.com registrieren (E-Mail + Handynummer bestätigen), Guthaben aufladen.
2. In der Twilio-Konsole unter Messaging → Settings → Geo Permissions nur Deutschland (und ggf. Österreich/Schweiz) erlauben und „SMS Pumping Protection“ einschalten, gegen Missbrauch und unerwartete Kosten.
3. Account SID und Auth Token aus der Konsole in `/opt/apps/portal/.env.server` eintragen, dann deployen.

## Ergebnis
- Ohne eingetragene Twilio-Daten werden SMS wie bisher übersprungen und nur protokolliert; E-Mails laufen normal.
- Ein Fehler bei Twilio blockiert nie die Bewerbung oder die Mail.

## Technische Details
- `src/lib/sms-seven.server.ts` wird zu `src/lib/sms.server.ts` (Twilio REST `POST /2010-04-01/Accounts/{SID}/Messages.json`, Basic Auth, form-encoded). Die Exportsignatur bleibt gleich; die Importe in `portal-notify.server.ts`, `portal-reminders-cron.ts` und `applications.ts` werden angepasst.
- Der direkte API-Aufruf ist nötig, weil das Portal auf dem eigenen Server läuft (ohne Lovable-Connector).
- Env: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`; optional `TWILIO_FROM` als Rückfall-Absender. `SEVEN_API_KEY` entfällt.
- Absender: alphanumerisch, auf 11 Zeichen gekürzt (bestehende Normalisierung in portal-reminders.ts). Der Provider-Name im `sms_outbound`-Log wird „twilio“, eine Schemaänderung ist nicht nötig.
- Ein Test für das Request-Format und das Überspringen ohne Zugangsdaten. AGENTS.md und die Memory-Regel „SMS via seven.io“ werden auf Twilio aktualisiert.
