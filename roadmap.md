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
- [x] Design-Relaunch: Nr. 3 „Fintech Dashboard“ zum Testen portalweit eingestellt (Nr. 2 „Clean Minimal“ war kurz aktiv, Werte liegen in src/lib/design-directions.ts)
- [ ] Design Nr. 3 in den angemeldeten Admin- und Mitarbeiter-Seiten ansehen, endgültig entscheiden (2 oder 3) und Seite für Seite nachschärfen (wartet auf Server mit Anmeldung und Jennis Urteil)
- [x] Anleitung/Skripte für vier Server (portalmitarbeiter.com): docs/NEUINSTANZ.md, ROLE=backend/frontend, WebID auf dem Landing-Server, Backup-Vorlage
- [ ] Neues Portal auf den vier Servern tatsächlich einrichten und durchtesten (wartet auf Jenni: DNS-Einträge setzen, Skripte auf den Servern starten)
- [ ] Unbekannten Ist-Zustand aller vier Server zuerst nur auslesen und danach die fehlenden Einrichtungsschritte bestimmen (wartet auf Jennis Diagnose-Ausgaben; Projektordner auf „zweiteinstanz“ vorhanden, Server-IP und Git-Stand noch offen)
- [ ] Auf dem Server prüfen: OpenAI-Schlüssel + Modell, Anosim-Abruf alle 30 s (Cron /api/public/sms-poll-cron), Code im Chat

## Automation – lokaler Implementierungsauftrag
- [x] Vorhandenen Runner, Recording und Tabellen gegen den Gesamtauftrag abgleichen (docs/AUTOMATION-STATUS.md)
- [x] Sandbox-Datenmodell, unveränderliche Versionen, Admin-Berechtigungen und gefencete Queue vorbereiten
- [x] Integrierte Bank-/Umgebungs-/Ablaufverwaltung und dynamische Testaufträge
- [x] Sicherer Worker, gleiche Sitzung bei manueller Übernahme, Livebild, Diagnose und Abbruch
- [x] Lokale Funktions-/Sicherheitstests (src/test/automation-*)
- [ ] Testmail gegen echten Mailpit-Server prüfen (wartet auf Mailpit-Adresse)
- [ ] Aufzeichnung in den Ablaufeditor übernehmen, KI-Vorschläge, automatisches Löschen abgelaufener Bilder (wartet auf Jennis Priorisierung nach erster Abnahme)
- [ ] Produktivschema prüfen und Migration/Deployment gesondert freigeben (wartet auf Serverzugang/Freigabe)
- [ ] Offizielle Bank-Sandbox anbinden und abnehmen (wartet auf freigegebene Zieladressen und Sandbox-Dokumentation)

## it 4 tax Firmenwebsite
- [x] Website als site-26 mit zehn Seiten, kurzer Bewerbung und Kontaktanbindung übernehmen und prüfen
- [ ] Auf eigenem Server aktivieren und echte Bewerbung/Kontaktmail prüfen (wartet auf Deploy, Firma, endgültige Domain und bestätigte Absender-E-Mail/Resend-Konfiguration)
