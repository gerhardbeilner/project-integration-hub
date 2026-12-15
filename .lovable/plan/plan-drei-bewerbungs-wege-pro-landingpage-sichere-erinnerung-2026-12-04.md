# Plan: Drei Bewerbungs-Wege pro Landingpage, sichere Erinnerungen, Quoten-Übersicht

## Was bisher umgesetzt ist (Schritte 1–4 und 8)
- To-Do-Liste mit Zähler (fehlende Firmendaten, blockierte Verträge mit Grund, „Vertrag neu erzeugen“).
- Persönliche Begrüßung im Chat vom hinterlegten Teamleiter.
- Aufgeräumte Onboarding-Seite mit Datenschutz-Box.
- Auffällige Chat-Bubble, Zähler im Browser-Tab, Benachrichtigungs-Abfrage.
- Bearbeitbare Onboarding-FAQ.

Noch nicht umgesetzt: automatisches Nachfassen (5), Mitarbeiterstimmen (6), Video (7), 7 Tage bis zum Start überbrücken (9). Die alten Erinnerungs-Mails wurden damals entfernt – sie kommen neu und kontrolliert zurück (siehe unten).

## 1. Drei Wege – pro Landingpage einstellbar
Ein Auswahlfeld im Landing-Generator, jederzeit umschaltbar. Das ist nicht schwierig: alle Wege nutzen dasselbe Bewerbungsformular, nur der Teil danach unterscheidet sich.

```text
E-Mail                  Calendly                    Fragen-Strecke
Bewerbung               Bewerbung                   Bewerbung
  ↓                       ↓                           ↓
„Vielen Dank“           Calendly-Buchung           1 Frage pro Bildschirm
(kein Termin)             ↓                           ↓
  ↓                     Weiterleitung /bewerbung    „Passt zu uns“ + Mail „Herzlichen Glückwunsch“
Du schreibst im           ↓                           ↓
Postfach, Call          KI-Interview (Chat/Sprache) Registrierung direkt ins Portal
manuell                   ↓
                        Registrierung
```

## 2. Fragen-Strecke (dritter Weg)
- 4–6 kurze Fragen mit großen Antwort-Knöpfen und Fortschrittsbalken. Mit „Welche Fragen“ war diese Strecke gemeint, nicht die FAQ. Ich lege Startfragen an (Stunden pro Woche, ab wann verfügbar, Smartphone/PC, Deutschkenntnisse, wie von uns erfahren), du kannst sie pro Firma bearbeiten.
- Antworten stehen im Bewerberprofil und fließen in KI-Antworten ein.
- Am Ende „Passt zu uns“-Seite mit Foto des Teamleiters und Mail „Herzlichen Glückwunsch“ mit Registrierungslink.
- Pro Landingpage einstellbar, was danach angeboten wird:
  - nur „Jetzt registrieren“ (kein Call),
  - „Jetzt registrieren“ + Hinweis „Für Fragen schreiben Sie uns im Portal-Chat“,
  - optional zusätzlich „Kennenlerncall buchen“ (Calendly), wenn der Caller Zeit hat.
- Abbrecher („Hier weitermachen“-Mail) besprechen wir zusammen mit Schritt 5.

## 3. Erinnerungen neu – mit Übersicht und Spam-Schutz
- Neue Seite „Automatische Mails“: Liste geplanter, gesendeter, übersprungener Mails mit Grund; jede Art einzeln an/aus; Testversand und „Jetzt pausieren“ für alles.
- Spam-Schutz: höchstens 1 Erinnerung pro Person pro Tag, höchstens 2 insgesamt pro Art, nie an Abgemeldete/unzustellbare Adressen, nie wenn die Person schon geantwortet oder den Schritt erledigt hat, Versand nur 8–20 Uhr, Tageslimit pro Absender (zählt mit den Lead-Mails zusammen), automatischer Stopp bei erhöhter Bounce-/Beschwerderate.
- Welche Erinnerungen konkret, legen wir in Schritt 5 fest.

## 4. Zu deinen Fragen
- Geprüft im Projekt: Beim Calendly-Weg ist Calendly die Buchung, danach geht es auf /bewerbung zum KI-Interview (Chat oder Sprache). Daran ändern wir nichts.
- Sofort-Bestätigung mit Kalendereintrag: nur beim Calendly-Weg sinnvoll; beim E-Mail-Weg gestrichen.
- Erinnerung vor dem Termin: nur für den gebuchten Calendly-Termin bzw. das noch offene KI-Interview. E-Mail-Weg und Caller bleiben manuell im Postfach.
- Registrierungslink nach dem Call: wird ein Baustein im Postfach. Ein Klick fügt den persönlichen Link (Name/Mail vorausgefüllt) ein, du prüfst und sendest.

## 5. Quoten-Übersicht pro Landingpage
Bewerbung → (Fragen fertig / Termin gebucht / angeschrieben) → registriert → Onboarding fertig → freigegeben. Je Weg werden nur die passenden Stufen gezeigt, so sind die Landingpages trotzdem vergleichbar.

## Danach einzeln besprechen
Schritt 5, 6, 7, 9.

## Technische Details
- `landing_pages.booking_mode` um „email“ und „quiz“ erweitern (bestehende Werte bleiben), plus Einstellung für die Optionen am Ende der Fragen-Strecke.
- Additive Migrationen: Fragen pro Tenant/Landing, Antworten pro Bewerbung; Tabelle für geplante/gesendete automatische Mails mit Status und Grund. RLS admin-only, öffentliches Schreiben nur mit Magic-Token.
- Fragen-Strecke in `bewerbung.index.tsx`; Danke-/Glückwunsch-Mails über `mail-template.ts` und Resend, einzeln pro Empfänger.
- Erinnerungs-Lauf über vorhandenen Portal-Cron, Dedupe per eindeutigem Schlüssel (Bewerbung + Art + Nummer).
- Quoten aus vorhandenen Bewerbungs-, Termin- und Profildaten in `admin.statistiken`.
