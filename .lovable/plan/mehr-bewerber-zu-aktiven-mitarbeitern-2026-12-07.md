# Mehr Bewerber zu aktiven Mitarbeitern

## Drei Wege, pro Firma wählbar
- **Mail-Modus (Standard):** Ablauf unten.
- **Fragebogenstrecke:** bleibt, zum Vergleichen.
- **Calendly mit KI-Interview:** bleibt unverändert, vorerst nicht genutzt.
Alle Wege nutzen dieselben Erinnerungen ab Portal-Login. Bewerber werden nie manuell angenommen; Mitarbeiter schaltet der Admin weiterhin manuell frei.
- Calendly und Fragebogen: Bewerber registrieren sich selbst über den Registrierungslink; das Formular wird mit Name und E-Mail aus der Bewerbung vorausgefüllt.

## Mail-Modus
```text
Bewerbung auf Landing Page
  -> Konto wird sofort angelegt
  -> Danke-Seite zeigt: Portal-Link (/login), E-Mail, generiertes Passwort,
     Hinweis "Bitte Passwort nach dem ersten Login ändern", Knopf "Jetzt einloggen"
  -> gleiche Zugangsdaten sofort per Mail + SMS (auch abends/nachts)
  -> im Portal: Onboarding (Arbeitsvertrag, Ausweis/WebID)
  -> Admin bekommt To-Do "Onboarding fertig, bitte freischalten" und schaltet manuell frei
  -> Mitarbeiter bucht selbst seinen ersten Auftrag im Portal
  -> Rückfragen und Telefonate werden im Portal-Chat geklärt
```
- Fragebogenstrecke bleibt als zweiter Weg erhalten, pro Firma einstellbar, damit wir beide Wege vergleichen können.
- Calendly bleibt technisch unverändert, wird aber standardmäßig nicht genutzt.

## Nachrichten (Mail + SMS, Absender immer die jeweilige Firma)
1. **Eingangsbestätigung mit Zugangsdaten**: sofort, rund um die Uhr.
2. **Nicht eingeloggt** nach 2 h, 24 h und 72 h.
3. **Eingeloggt, Onboarding offen** (Vertrag nicht unterschrieben oder Ausweis fehlt) nach 24 h und 72 h, mit Link direkt zum offenen Schritt.
4. **Freigeschaltet**, sobald der Admin den Mitarbeiter freischaltet (Mail + SMS): „Willkommen im Team, buchen Sie jetzt Ihren ersten Auftrag“ plus Link zur Terminbuchung.
5. **Freigeschaltet, aber noch kein Auftrag gebucht** nach 24 h und 72 h.
6. **Inaktiv seit 7 Tagen**: Reaktivierung.
- Sofortnachrichten (1 und 4) gehen immer raus. Erinnerungen (2, 3, 5, 6) gehen zwischen 8 und 21 Uhr raus, damit keine Beschwerden entstehen. Was nachts fällig wird, geht um 8 Uhr raus.
- Abmeldung per „STOP“ wird beachtet.

## Vertrag darf den Ablauf nicht mehr stoppen
Wenn heute bei der Firma Angaben fehlen (Unterschrift, Handelsregister, Adresse, Geschäftsführer), sieht der Bewerber „Vertrag wird vorbereitet“ und steckt fest.
Neu:
- Der Mitarbeiter sieht und unterschreibt den Vertrag trotzdem sofort. Fehlende Firmenangaben werden nachgetragen, die Unterschrift der Firma folgt später und wird dann automatisch eingefügt.
- Der Admin bekommt einen roten To-Do-Eintrag „Firma X: Vertragsdaten fehlen“ mit den fehlenden Feldern.
- Warnung bei fehlenden Vertragsdaten nur für neu angelegte Firmen; bestehende Firmen sind ausgenommen.
- Ändern Sie den Vertrag, sieht jeder Mitarbeiter, der noch nicht unterschrieben hat, sofort die neue Fassung. Bereits unterschriebene Verträge bleiben unverändert.

## SMS über seven.io
- Pro Firma einstellbar: SMS an/aus und Absendername (max. 11 Zeichen).
- Jede gesendete SMS erscheint im SMS-Bereich.

## Messung
Trichter pro Firma und Weg: Bewerbung -> Login -> Onboarding fertig -> freigeschaltet -> erster Auftrag -> aktiv.

## PDF-Anhang in Aufträgen
- Mitarbeiter: Download-Knopf gibt es schon auf der Auftragsseite; er kommt zusätzlich auf die WebID-Seite des Auftrags.
- Admin: im Bereich „Individuelle Auftragsdaten“ wird die angehängte Post-Ident-PDF (z. B. „WebID BV.pdf“) anklickbar mit Download-Knopf neben dem Löschen-Symbol.

## Technische Details
- applications.ts: Kontoanlage für den Hauptweg pro Firma als Standard; die Antwort liefert Login-URL und Einmal-Passwort an die Danke-Seite (data-lv-apply-Themes und Standard-Formular). Passwort-Hinweis wird bis zur Änderung im Portal-Kopf angezeigt.
- send-application-reminders: neue Stufen not_logged_in_2h/24h/72h, onboarding_open_24h/72h, offer_accepted, no_task_started_24h/72h, inactive_7d; bestehende Calendly-Stufen nur aktiv, wenn die Firma diesen Weg nutzt. Ruhezeit-Regel in einer gemeinsamen Hilfsfunktion.
- Freischaltung bleibt manuell (admin.mitarbeiter); neues To-Do, wenn contract_signed_at und Ausweis-Upload vorliegen; Statuswechsel auf "angenommen" löst Mail + SMS aus.
- Vertrag: unsignierte Verträge werden beim Anzeigen immer aus der aktuellen Vorlage bzw. Admin-Fassung gerendert; erst die Unterschrift friert den Text ein. Bestehende Ladelogik in contract.tsx prüfen und anpassen.
- Neue-Firma-Regel: Warnung nur für tenants mit created_at nach dem Stichtag des Deploys.
- PDF-Download per Blob und signierter URL, damit er auch auf iPhone/Safari funktioniert.
- evaluateContractReadiness: der Zustand "blocked" wird zu "pending_company_data", der Mitarbeiter darf trotzdem unterschreiben; die Firmenunterschrift wird beim Erzeugen des Vertrags-PDFs später eingesetzt.
- SMS-Versand serverseitig über die seven.io-API, Schlüssel als Server-Geheimnis; neue Tabellen sms_outbound und sms_optout, Firmenfelder sms_enabled, sms_sender_name, onboarding_flow.
- Additive SQL-Migration in supabase/manual-migrations.
- Tests: Erinnerungszeitpunkte, Ruhezeiten, Opt-out, Vertrags-Readiness.

## Offen
- Ein seven.io-Konto für alle Firmen anlegen, Verifizierung mit einer mindestens 90 Tage alten Firmendomain beantragen und den API-Schlüssel hinterlegen.
