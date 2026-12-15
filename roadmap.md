# Roadmap
- [x] Direktimport in Bewerbungen: Kontoanlage, Duplikate und Zugangsnachrichten mit Tests geprüft
- [ ] Direktimport auf eigenem Server testen (wartet auf Deploy und Twilio-Zugang)
- [ ] Landing Pages „nicht erreichbar“: Diagnose-Ausgabe vom Landing-Server abwarten, dann Ursache beheben
- [ ] Landing-Liste: Status „live“ prüft echten Seiteninhalt (nach Diagnose)
- [ ] Twilio live testen (SMS senden/empfangen)
- [ ] Neue Server komplett frisch aufsetzen (nach Reparatur des Altsystems)

## Portal-Umbau
- [x] Menü, Einstellungen und alte Seiten vereinfachen
- [x] Postfach: Ordner, Papierkorb, gelesen, Suche und Mehrfachaktionen
- [x] Firmen, Termine, Aufträge, Bewerber und Mitarbeiter bereinigen
- [x] WhatsApp-Verwaltung und WebID-Weiterleitung vorbereiten
- [x] Tests, Zugriffsschutz in Vorschau und Deploy-Anleitung
- [ ] Echte Admin-Sicht, Mail-/SMS-Zustellung und öffentliche WebID-Weiterleitung (wartet auf Server-Deploy und Abnahme laut docs/PORTAL-UMBAU-DEPLOY.md)
- [ ] Individuelle Firmen-Websites (gesonderte spätere Abstimmung)

## V2
- [x] KI-Antworten: Spitzenmodell, Stand der Person, Firmen-FAQ, Floskel-Verbot
- [x] Reminder-Zentrale auf /admin/bewerbungen (vier Filter, Platzhalter, Vorab-Zahlen, Versand in Paketen)
- [x] Landing-Schnittstelle: vier Felder, Direkt-Login, docs/CLAUDE-LANDING-INTEGRATION.md
- [ ] V2 auf eigenem Server abnehmen: echte KI-Antwort, Reminder-Versand (Resend/Twilio) und Direkt-Login nach Bewerbung (wartet auf Deploy und hinterlegte Schlüssel)
- [x] KI-Feinschliff: nur OpenAI (ein Modell, kein Rückfall), Ton aus den eigenen Nachrichten, Gedächtnis pro Person, Schlüssel unter Einstellungen → KI
- [x] SMS-Nummern (Anosim): /admin/sms, Zuweisung, Code sofort im Mitarbeiter-Chat
- [ ] Design-Relaunch: Richtung wählen auf /design-vorschau (wartet auf Entscheidung), dann Portal umstellen
- [ ] Auf dem Server prüfen: OpenAI-Schlüssel + Modell, Anosim-Abruf alle 30 s (Cron /api/public/sms-poll-cron), Code im Chat
