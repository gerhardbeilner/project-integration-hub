# Nächste Runde: Startauftrag, Calendly-Reste, Mitarbeiter-Portal

## Stand heute (geprüft)
- Nach der Freischaltung kann jeder Mitarbeiter unter „Termine" selbst Termine buchen (Datum + Uhrzeit, bis zu 3 im Voraus). Aufträge selbst sieht er aber nur, wenn du sie ihm zuweist. Es gibt keine Liste „freie Aufträge".
- Calendly-Reste stehen noch in: Partnerfirmen, Lead-Mailing (Texte/Platzhalter), Vermittlung, Statistiken, Landing-Funnel-Karte, Personen-Detail, Bewerbungen, Automatische Mails, Calendly-Admin-Seite, alte Seiten für Interview/Terminbuchung/Fragen.

## 1. Startauftrag (automatisch)
- Pro Firma legst du einmal einen Startauftrag fest (Auswahl aus den vorhandenen Aufträgen).
- Wenn du jemanden freischaltest, bekommt er diesen Auftrag sofort zugewiesen, nur einmal, auch wenn du mehrmals freischaltest.
- Die Freischaltungs-SMS und -Mail verlinken direkt auf diesen Auftrag.
- Ist kein Startauftrag festgelegt, läuft alles wie bisher und du bekommst einen Hinweis.

## 2. Calendly komplett entfernen
- Admin-Menüpunkt und Seite Calendly weg, Felder in Partnerfirmen und Lead-Mailing raus bzw. durch „Portal-Link" ersetzen.
- Statistiken/Funnel: Termin-/Interview-Kennzahlen durch die neuen Stufen ersetzen (Bewerbung → Portal betreten → Onboarding → Freigeschaltet → erster Auftrag).
- Alte Interview-/Termin-/Fragen-Seiten bleiben nur als Weiterleitung zum Login.
- Alte Daten in der Datenbank bleiben, nur keine Anzeige/Nutzung mehr.

## 3. Mitarbeiter-Portal
- Startseite: klare Liste „Noch X Schritte bis zu deinem ersten Auftrag“ (Vertrag → Ausweis → Freischaltung) mit Fortschrittsbalken und je einem Knopf.
- Ausweis: zusätzlich „Mit Handykamera fotografieren“ neben dem normalen Hochladen (Vorder- und Rückseite).
- Erinnerungen: vorerst nicht erweitern. Erst prüfen, ob die vorhandenen Erinnerungen zuverlässig rausgehen, dann entscheiden.
- Begrüßung im Chat gibt es schon (automatische Willkommensnachricht), bleibt so.
- Verdienst-Vorschau entfällt.
- Aufräumen im Mitarbeiter-Menü: alte Interview-/Termin-Hinweise aus Bewerberzeiten entfernen, falls noch sichtbar.

## 3b. Vertrauen und Hilfe
- Einheitlicher Firmenname: SMS-Absender, Mail-Absender, Mail-Signatur, Portal-Kopf und Vertrag zeigen immer denselben Firmennamen. Fehlt er irgendwo, wird er überall vom Firmennamen übernommen.
- Auf jeder Onboarding-Seite (Vertrag, Ausweis, Profil) ein kleiner Knopf „Hilfe? Schreib uns“, der den Chat öffnet. Vorher prüfen, dass es dort keinen doppelten Hilfe-/Kontakt-Knopf gibt; überflüssige Hinweise und Knöpfe entfernen.

## 3c. Weitere Ideen (optional)
- Funnel pro Firma: Bewerbung → Portal betreten → Vertrag → Ausweis → Freigeschaltet → Startauftrag, mit Prozentzahlen.
- Nach dem Ausweis-Upload eine SMS an dich, damit du schnell freischaltest.

## 3d. Gesamtprüfung vor Deploy
- Alle Seiten im Mitarbeiter-Portal und im Admin auf den neuen Weg prüfen: keine Calendly-/Interview-/Fragebogen-Reste, keine toten Links, keine Sperren vor dem Portal.
- Testdurchlauf: Bewerbung → Zugangsdaten → Login → Vertrag → Ausweis → Freischaltung → Startauftrag.
- Build und Tests grün.

## 4. Zum Schluss
- Neue Website pro Firma mit Animation „Bewerbung wird geprüft" (eigene Runde).
- Server-Neuaufbau.

## Technische Details
- Startauftrag: Feld `start_task_id` pro Tenant, beim Freischalten `task_assignments` anlegen (idempotent), Link in Freischaltungs-SMS.
- Calendly: Spalten bleiben in der DB (additiv, nichts droppen), nur UI/Server-Code entfernen; `admin.calendly.tsx` und `calendly.functions.ts` entfernen, Typen unberührt.
- Kamera-Option: zweites Datei-Feld mit `capture="environment"` in der Ausweis-Seite und im Registrierungsschritt.
- Schritt-Liste nutzt die vorhandene Stufenlogik aus `src/lib/applicant-funnel.ts`.
