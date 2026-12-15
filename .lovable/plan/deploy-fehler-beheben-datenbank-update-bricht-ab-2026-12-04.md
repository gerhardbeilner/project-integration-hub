# Deploy-Fehler beheben: Datenbank-Update bricht ab

## Was passiert ist
- Das Portal selbst wurde aktualisiert und die Zeitpläne zeigen auf .de.
- Das Datenbank-Update `20261204020000_three_modes_quiz_and_auto_mails.sql` bricht ab mit
  `invalid input value for enum landing_booking_mode: "off"`. Grund: die Spalte `booking_mode` ist ein fester Auswahltyp, in dem bisher nur 'calendly' und 'internal' vorkommen. Die Migration behandelt sie wie Freitext.
- Folge: diese Migration und die danach (`20261204120000_onboarding_trust_todo_faq.sql`) sind nicht eingespielt. Fragen-Strecke, automatische Mails, To-Do, FAQ und Teamleiter-Begrüßung funktionieren live erst nach der Korrektur.
- Landing-Server .54 ist weiterhin nicht erreichbar (bekannt, kein neuer Fehler).

## Korrektur
1. In der Migration die Freitext-Prüfung ersetzen durch:
   `ALTER TYPE public.landing_booking_mode ADD VALUE IF NOT EXISTS 'off' / 'email' / 'quiz'` (je eine Zeile, vor allem anderen).
   Die bisherigen Schritte zur Prüfregel entfernen. Der Rest bleibt gleich und ist wiederholbar.
2. Prüfen, dass nirgends im selben Schritt ein neuer Wert benutzt wird. Die Datenbank erlaubt das erst nach dem Speichern.
3. Die Onboarding-Migration auf dieselbe Art prüfen.
4. Tests und Build laufen lassen, committen.

## Danach bei dir
```text
cd /opt/apps/portal && bash scripts/deploy.sh
```
Es dürfen keine `ERROR:`-Zeilen bei „Migrationen anwenden“ stehen. Dann die Testliste:
1. Admin-Login, 10 Min eingeloggt bleiben.
2. Registrierung (kurz) + „Angaben ergänzen“ + Fortschrittsleiste.
3. Vertrag: Kernpunkte, AG-Unterschrift; blockierter Vertrag in To-Do.
4. To-Do und FAQ bearbeiten.
5. Chat-Bubble, Teamleiter-Begrüßung, großes Bearbeitungsfenster.
6. Postfach: Fächer, Bausteine, KI-Entwurf, Vertrag anhängen, Signatur.
7. Landingpage-Weg umschalten (E-Mail / Calendly / Fragen), Fragen-Strecke durchlaufen.
8. Automatische Mails: Übersicht, alles aus.
9. Vertrag/Perso öffnen, Nachholen, Lead-Versand manuell.

## Offen (separat)
- VMOS-Geräteansicht: wartet auf einen Testlink von dir.
