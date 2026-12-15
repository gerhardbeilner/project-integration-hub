# Plan: Mehr Mitarbeiter durchs Onboarding bringen

## Ausgangslage
- Der Kennenlerncall findet vor der Registrierung statt; danach bleiben viele bei „Vertrag“ oder „Perso“ hängen.
- Im Chat steht nur „Hallo X! Willkommen im Team!“.
- Nur ca. 5 von 20 Firmen haben einen eigenen Mail-Absender. Für die anderen kann das Portal nicht zuverlässig mailen.
- Den Fortschritt siehst du schon in den Bewerbungen bzw. bei den Mitarbeitern. Dafür kommt nichts Neues dazu.

## Jetzt bauen: Schritte 1, 2, 3, 4 und 8
Die Schritte 5, 6, 7 und 9 besprechen wir danach und bauen sie noch nicht.

## Schritt 1 – Seriöser Auftritt und Vollständigkeits-To-Do (wichtigster Schritt)
Alles, was der Mitarbeiter nach der Registrierung sieht, wirkt einheitlich und seriös: Logo, Farben, Sie-Form, echter Ansprechpartner, Impressum und Datenschutz sichtbar.

Damit nie ein unvollständiger oder falscher Vertrag beim Mitarbeiter ankommt, bekommst du eine To-Do-Liste im Admin-Bereich mit Zähler im Menü. Ein Klick auf einen Eintrag führt direkt zur richtigen Stelle.

Pro Firma:
- Firmen-Unterschrift fehlt, d. h. die Unterschrift des Arbeitgebers fehlt im Vertrag
- Handelsregister-Nummer bzw. Registergericht fehlt
- Handelsregister, Adresse, Geschäftsführer oder Telefon stimmen nicht mit dem Impressum der Webseite aus dem Landing-Generator überein
- Ansprechpartner steht noch auf dem Platzhalter „Teamleiter“ oder hat kein Foto
- Vertragsvorlage für eine Vertragsart fehlt

Pro Mitarbeiter:
- dem Mitarbeiter wurde eine alte Vertragsversion angezeigt bzw. erzeugt und er hat noch nicht unterschrieben. Dazu gibt es den Knopf „Vertrag neu erzeugen“, damit er sofort die aktuelle Version sieht.
- im Vertrag fehlt die Arbeitgeber-Unterschrift oder ein Platzhalter blieb leer, z. B. „{firma_hrb}“

Zusätzlich wird ein Vertrag mit fehlenden Pflichtangaben dem Mitarbeiter nicht angezeigt. Er sieht stattdessen „Ihr Vertrag wird gerade vorbereitet, Sie erhalten eine Nachricht“. Du siehst den Grund aber überall:
- In der Mitarbeiterliste und den Bewerbungen bekommt der Vertragspunkt eine eigene Farbe mit Hinweis, damit „Fehler bei uns“ und „Mitarbeiter hat nicht unterschrieben“ klar getrennt sind:
  - rot „Vertrag blockiert: Handelsregister fehlt“ → der Fehler liegt bei uns
  - gelb „Vertrag bereit, nicht geöffnet“ bzw. „geöffnet am 03.12., nicht unterschrieben“ → das liegt beim Mitarbeiter
  - grün „unterschrieben“
- Im Mitarbeiterprofil siehst du den genauen Grund und eine Vorschau, wie der Vertrag gerade aussähe.
- Die To-Do-Liste zeigt den Eintrag, bis der Fehler behoben ist.
- Sobald du die fehlende Angabe ergänzt, wird der Vertrag automatisch freigegeben, und der Mitarbeiter bekommt im Chat „Ihr Vertrag ist bereit“.
So erkennst du sofort, ob jemand wegen eines Fehlers nicht unterschreibt oder weil er nicht will.

Zu „überall einheitlich“: Die Firmendaten pflegst du einmal pro Firma. Vertrag, Onboarding, Mails und Impressum nutzen genau diese Daten. Weichen die Angaben der Landing-Seite ab, zeigt die To-Do-Liste das an. Es wird nichts automatisch überschrieben.

## Schritt 2 – Persönliche Begrüßung im Chat
Beispiel:
```text
Hallo Madeleine,

herzlich willkommen bei der IT-Agentur UG – schön, dass Sie dabei sind!
Ich bin Luisa Welken, Ihre Ansprechpartnerin, und begleite Sie bei den
ersten Schritten.

Damit wir Sie freischalten und Ihnen die ersten Aufträge geben können,
fehlen nur noch zwei Schritte (ca. 5 Minuten):

  1. Arbeitsvertrag prüfen und digital unterschreiben
  2. Identität mit Ihrem Ausweis bestätigen

Danach prüfen wir Ihre Angaben, meist am selben Werktag, und schalten
Sie frei.

        [ Onboarding jetzt fortsetzen ]

Bei Fragen schreiben Sie mir einfach hier im Chat.

Viele Grüße
Luisa Welken · IT-Agentur UG
```
- Die Nachricht kommt vom Teamleiter, der bei der Firma hinterlegt ist (Name, Titel und Foto, z. B. Luisa Welken). Der Vorname des Mitarbeiters und der Firmenname werden automatisch eingesetzt.
- Den Text kannst du pro Firma im Firmenbereich bearbeiten.
- Der Button führt direkt zum offenen Schritt.
- Ist die Person bei einem Schritt schon weiter, nennt die Nachricht nur noch die Schritte, die fehlen.

## Schritt 3 – Aufbau der Onboarding-Seite
Wer noch nicht fertig ist, kommt nach dem Login direkt hierher. Auf jedem Bildschirm steht nur eine Aufgabe, und das Ganze ist fürs Handy gebaut.
```text
┌──────────────────────────────────────┐
│  IT-Agentur UG                       │
│  ● Vertrag ── ○ Ausweis ── ○ Freigabe│
│  Schritt 1 von 2 · ca. 3 Minuten     │
├──────────────────────────────────────┤
│  Ihr Arbeitsvertrag                  │
│  Minijob · Beginn nach Freigabe      │
│  [ Vertrag ansehen ]                 │
│  ☐ Ich habe den Vertrag gelesen      │
│  [ Unterschreiben und weiter → ]     │
├──────────────────────────────────────┤
│  🔒 Warum wir das brauchen  ▾        │
│  Ihre Ansprechpartnerin: Luisa Welken  │
│  [ Frage im Chat stellen ]           │
└──────────────────────────────────────┘
```
Der Ausweis-Schritt ist genauso aufgebaut: Vorder- und Rückseite direkt mit der Handykamera aufnehmen, mit Beispielbild und Hinweis „gut lesbar, keine Spiegelung“.

Box „Warum wir das brauchen“: kurz, sachlich, ohne Angst zu machen.
- Vertrag: Ein Arbeitsverhältnis braucht schriftlich festgehaltene Bedingungen (Nachweisgesetz).
- Ausweis: Arbeitgeber müssen die Identität prüfen, etwa für Sozialversicherung, Lohnsteuer und Mindestlohn-Dokumentation.
- Datenschutz (DSGVO): Wir nutzen die Daten nur für das Arbeitsverhältnis. Sie werden verschlüsselt übertragen und auf Servern in der EU gespeichert. Nur die Personalabteilung kann sie sehen, und wir geben sie nicht an Dritte weiter. Nach Ende der gesetzlichen Aufbewahrungsfrist werden sie gelöscht.
- Ein Link führt zur vollständigen Datenschutzerklärung der jeweiligen Firma, mit verantwortlicher Firma und Kontakt.
Diese Texte werden nur als Vorschlag eingebaut. Die Rechtstexte jeder Firma sollte deren Datenschutzverantwortlicher bzw. Anwalt bestätigen. Ich prüfe vorher, dass „EU-Server“ und „verschlüsselt“ für euren Server tatsächlich stimmen.

## Schritt 4 – Chat-Bubble, die auffällt
Du hast recht: Eine Erinnerung im Chat sieht nur, wer sich einloggt. Deshalb steht im Portal die Sichtbarkeit an erster Stelle:
```text
                              ┌────────────────────────────┐
                              │ (Foto) Luisa Welken        │
                              │ "Hallo Madeleine, Ihr      │
                              │  Vertrag liegt bereit …"   │
                              │ [ Antworten ] [ Später ]   │
                              └────────────┬───────────────┘
                                        ( 1 )  ← Chat-Knopf mit Zähler
```
- Sobald eine ungelesene Nachricht da ist, öffnet sich auf jeder Seite unten rechts eine Bubble mit Foto, Name und dem Anfang der Nachricht.
- Der Chat-Knopf zeigt einen roten Zähler, und im Browser-Tab steht „(1) Neue Nachricht“.
- Beim ersten Login kommt die Frage „Benachrichtigungen erlauben?“. Wer zustimmt, bekommt neue Nachrichten danach auch aufs Handy bzw. in den Browser, selbst wenn das Portal geschlossen ist.

## Schritt 5 (später besprechen) – Nachfassen außerhalb des Portals, nur wo es sinnvoll ist
Wer sich nicht mehr einloggt, ist nur außerhalb des Portals erreichbar:
- Handy- bzw. Browser-Benachrichtigung für alle, die sie erlaubt haben. Das geht auch ohne Mail-Absender.
- Eine kurze Mail nach 24 Stunden und nach 3 Tagen, aber nur bei Firmen mit eigenem Absender. Es wird nie über eine fremde Firma gemailt.
- Danach Hinweis „Onboarding offen seit 7 Tagen“ bei dir in der Liste, damit du manuell anrufst oder schreibst.
- Die Erinnerungen stoppen sofort, sobald der Schritt erledigt ist. Höchstens eine pro Tag, und jede Firma lässt sich an- oder abschalten.
- Kein Direktlink: Die Mail verlinkt die normale Login-Seite, und nach dem Login geht es direkt zum offenen Schritt.

## Schritt 6 (später besprechen) – Echte Mitarbeiterstimmen
- Nach dem ersten erledigten Auftrag fragt das Portal einmalig: „Wie war Ihr Start? Dürfen wir Ihr Feedback zeigen?“, mit Sternen, zwei Sätzen und einem Häkchen für das Einverständnis.
- Du siehst die Antworten im Firmenbereich und entscheidest, welche gezeigt werden. Die KI darf Rechtschreibung glätten und kürzen, aber nichts erfinden.
- Gezeigt werden zwei oder drei Stimmen auf der Onboarding-Seite, mit Vorname, Initiale, Tätigkeit und Monat.
- Komplett von der KI erzeugte Stimmen bauen wir nicht ein. Das wären erfundene Bewertungen, nach UWG abmahnfähig. Fliegt es auf, zerstört es genau das Vertrauen, das wir aufbauen wollen.

## Schritt 7 (später besprechen) – Video „So läuft die Zusammenarbeit ab“
- Möglichkeit A, am glaubwürdigsten: Luisa nimmt 30 Sekunden mit dem Handy auf, und du lädst das Video im Firmenbereich hoch.
- Möglichkeit B, mit KI: Ein KI-Avatar-Video mit Luisas Gesicht und Stimme geht nur, wenn Luisa eine echte Person ist und schriftlich zustimmt. Ein klarer Hinweis „KI-unterstützt erstellt“ ist dann Pflicht (EU-KI-Verordnung).
- Möglichkeit C, ohne Person: ein erklärendes Animationsvideo mit Sprecherstimme. Das ist unproblematisch.
- Ist „Luisa Welken“ keine echte Person, sollte ein Video nicht so tun, als sei sie es. Dann ist C der richtige Weg.
- Im Portal zeigen wir das Video oben auf der Onboarding-Seite und in der Begrüßung („Video ansehen, 30 Sek.“), pro Firma.

## Schritt 8 – FAQ, durch dich bearbeitbar
- Ich lege eine vollständige Start-FAQ vor: Ablauf in drei Schritten, Start, erstes Geld, keine Kosten, Ausweis, Kündigung, Datenschutz.
- Im Admin-Bereich kannst du Fragen hinzufügen, bearbeiten, löschen und sortieren, für alle Firmen oder für eine einzelne. Platzhalter wie {firma} sind möglich.
- Die Mitarbeiter sehen sie im Onboarding und auf dem Dashboard.

## Schritt 9 – Die 7 Tage bis zum Start überbrücken (später besprechen)
Offene Frage: Sollen Mitarbeiter schon vor dem Start Termine buchen können? Meine Einschätzung: ja, ab der Freigabe, aber nur für Termine ab dem Startdatum. So haben sie sofort etwas Festes im Kalender, und die Startregel bleibt bestehen.
Das Startdatum bleibt 7 Tage nach der Freigabe. Damit die Leute in dieser Zeit nicht abspringen, gibt es:
- direkt bei der Freigabe eine Nachricht von Luisa: „Sie sind freigeschaltet! Ihr Start ist am Mo, 14.12. Bis dahin: …“
- auf dem Dashboard einen Countdown „Noch 5 Tage bis zu Ihrem Start“ mit einer kleinen Vorbereitungs-Checkliste (FAQ lesen, Video ansehen, Benachrichtigungen erlauben)
- am Tag vor dem Start eine Erinnerung: „Morgen geht es los, Ihr erster Auftrag wartet“
- am Starttag die automatische Zuweisung wie heute

## Weitere Ideen
- Den Registrierungslink schon im Call schicken und den ersten Schritt gemeinsam machen.
- Den Vertrag vorher als Zusammenfassung in fünf Punkten zeigen und klar sagen „keine Kosten für Sie“.
- Handelsregister, Adresse und Telefon überall einheitlich zeigen.

## Verworfen bzw. nicht nötig
- Eine eigene Übersicht, denn das zeigen die Tabs Bewerbungen und Mitarbeiter schon.
- Ein Kennenlerncall nach der Registrierung, denn er findet schon vorher statt.
- Ein Direktlink ohne Login.

## Technische Details
- Begrüßung: Den Trigger `send_welcome_chat_message` über eine additive Manual-Migration ersetzen. Der Text kommt aus `tenants.welcome_chat_message` mit Platzhaltern ({vorname}, {firma}, {teamleiter}, {link}); Absender ist profiles.team_leader_id, angezeigter Name tenants.team_leader_name, mit Fallback-Text und `is_system = true`. Die Systemnachricht-Erkennung in `list_chat_conversations` und `src/lib/chat-open-status.ts` gemeinsam anpassen (heute per LIKE '%Willkommen im Team!%').
- Weiterleitung: Das `_employee`-Layout leitet auf `onboarding.tsx` weiter, solange der Status nicht „angenommen“ ist. `onboarding.tsx` wird auf Schritt-Bildschirme mit der Datenschutz-Box umgebaut.
- Erinnerungen: Tabelle `onboarding_reminders` (unique(user_id, stage)) und `/api/public/onboarding-reminder-cron` mit CRON_SECRET, eingetragen über `scripts/deploy.sh`. Chat als Systemnachricht, Mail über `src/lib/mail-template.ts` nur bei vorhandenem Firmen-Absender. Neues Feld `tenants.onboarding_reminders_enabled`.
- Bubble: globale Komponente im `_employee`-Layout mit Realtime auf chat_messages (receiver_id) und Unread-Zähler. Web-Push über Service Worker und VAPID, Subscriptions in neuer Tabelle `push_subscriptions`.
- Stimmen: Tabelle `employee_feedback` (Sterne, Text, consent, approved, tenant_id), Abfrage nach dem ersten erledigten Auftrag, Freigabe im Firmenbereich.
- Video: privates Storage-Feld `tenants.intro_video_path` (signierte URL), optional mit dem Hinweis „KI-unterstützt“.
- Startphase: Freigabe-Systemnachricht mit employment_start_date, Countdown auf dem Dashboard, Erinnerung am Vortag über den Reminder-Cron. `OnboardingFAQ.tsx` erweitern.
- To-Do: auf `src/lib/tenant-readiness.functions.ts` aufbauen (HRB/Registergericht, Telefon, Abgleich mit den Landing-Impressumsdaten, Leader-Foto) und um Prüfungen pro Vertrag ergänzen (Template-Version ≠ aktuell und unsigniert, fehlende Firmen-Unterschrift, unersetzte {platzhalter}). Zustand „contract_opened_at“ beim Öffnen speichern (additive Spalte). Vertragsstatus (blockiert/bereit/geöffnet/unterschrieben) mit Grund in den Listen und im Profil. Neue Admin-Route `/admin/todo` mit Zähler in der GlassSidebar. „Vertrag neu erzeugen“ ersetzt nur unsignierte Verträge. Eine Sperre im Mitarbeiter-Onboarding verhindert, dass unvollständige Verträge angezeigt werden.
- FAQ: Tabelle `onboarding_faqs` (tenant_id nullable, question, answer, sort_order) mit Seed der Standardfragen. `OnboardingFAQ.tsx` lädt aus der Tabelle, Admin-Editor mit Reihenfolge.
- Tests (neu): Vertrag mit Platzhalter, fehlender Unterschrift oder alter Version wird als To-Do erkannt und nicht angezeigt.
- Tests: Zeitpunkte (24 h, 3 Tage, 7 Tage), Stopp bei erledigt oder gesperrt, nie doppelt, Mail nur mit Absender, Platzhalter.
- Alles ist additiv, es werden keine Daten gelöscht.
