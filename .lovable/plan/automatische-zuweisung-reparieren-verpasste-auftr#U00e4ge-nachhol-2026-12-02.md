# Automatische Zuweisung reparieren, verpasste Aufträge nachholen, Vertrag/Perso öffnen

## 1. Ursache bestätigen (zuerst, nur lesen)
- Portal-Server `.124`: `crontab -l | grep auto-assign` – vermutlich ruft der Zeitplan noch `mb-portal.com` auf (die Domain hat keine Nameserver mehr), dadurch läuft die Zuweisung seit der Umstellung nicht.
- Backend `.123`: zählen, wie viele Ausweis-/Selfie-/Unterschrift-/Vertragseinträge als komplette Adresse mit `api.mb-portal.com` gespeichert sind. Der Code öffnet gespeicherte komplette Adressen unverändert – daher führt „Öffnen“ auf die tote `.com`-Adresse.
- Liste der Termine der letzten Tage ohne zugewiesenen Auftrag (Vorschau, noch nichts ändern).

## 2. Automatische Zuweisung wieder anwerfen
- Zeitplan auf `mb-portal.de` umstellen; ein Einrichtungsskript (wie beim Lead-Versand) installiert ihn beim Deploy, falls er fehlt oder auf eine alte Domain zeigt.
- Gleiche Prüfung für die übrigen Zeitpläne (Mail-, Domain-Health-Cron), die noch `.com` nutzen.

## 3. Verpasste Aufträge nachholen
- Admin-Button „Verpasste Zuweisungen nachholen“ in der Terminübersicht: zeigt zuerst die betroffenen Termine der letzten X Tage (Standard 7), weist dann nach denselben Regeln wie automatisch zu. Bereits zugewiesene Termine werden nie doppelt bedient; abgesagte/No-Show bleiben aus.
- Die automatische 15-Minuten-Regel bleibt unverändert.

## 4. Vertrag / Perso öffnen
- Beim Öffnen: gespeicherte komplette Storage-Adressen (egal welche Domain) in Bucket + Pfad zurückverwandeln und frisch signieren – gilt für Mitarbeiterprofil, KYC-Übersicht, Mitarbeiter-Dokumente und Vertrag.
- Zusätzlich einmalige, rein ändernde Datenbereinigung: `.com`-Adressen in reine Pfade umschreiben (keine Löschung).

## Technische Details
- Neue Hilfsfunktion `toStoragePath(raw, bucket)` in `src/lib`, genutzt in `admin.personen.$id.tsx`, `admin.kyc.tsx`, `_employee/documents.tsx`, `_employee/contract.tsx`, `admin.uploads.tsx`.
- `auto-assign.server.ts`: Option `sinceDays` für den Nachhol-Lauf (vergangene Termine), Admin-Serverfunktion mit Vorschau + Ausführung; Test für „keine Doppelzuweisung“ und „nur Termine im Zeitraum“.
- `scripts/setup-auto-assign-cron.sh` (idempotent), von `deploy.sh` aufgerufen; Reste von `mb-portal.com` in `scripts/fix-domain-health-cron.sh`, `restore.sh`, `setup-server2.sh` auf `.de`.
- Manuelle Migration für die URL-Bereinigung (`UPDATE … SET … = regexp_replace(...)`), additiv.
