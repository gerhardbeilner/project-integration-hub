# SMS empfangen (Inbound) über Twilio

Bewerber und Mitarbeiter können auf eine SMS antworten. Die Antwort erscheint im Admin-Bereich bei der Person (gleiche Zuordnung wie Chat und Postfach). „STOP“ trägt die Nummer automatisch in die Abmeldeliste ein.

## Wichtig vorab
- Auf eine SMS mit Firmennamen als Absender kann man nicht antworten. Zum Empfangen braucht es eine eigene Twilio-Telefonnummer.
- Deutsche Twilio-Nummern verlangen eine Adress- und Firmenprüfung (Regulatory Bundle, oft mit Ausweis/Gewerbenachweis). Ohne Prüfung gehen z. B. Nummern aus anderen Ländern, die deutsche Empfänger aber eher misstrauisch machen.
- Vorschlag: Ausgehende SMS weiter mit Firmennamen, plus am Ende „Antworten an: <Nummer>“ oder „Antworten im Portal-Chat“. Nur Firmen mit hinterlegter Empfangsnummer bekommen den Antwort-Hinweis.

## Ablauf
1. Pro Firma optional eine Empfangsnummer in den SMS-Einstellungen.
2. Twilio ruft bei eingehender SMS eine Portal-Adresse auf (/api/public/twilio-sms-inbound), deren Twilio-Signatur geprüft wird.
3. Die SMS wird über die Telefonnummer der Bewerbung oder dem Mitarbeiter zugeordnet und im Admin-SMS-Bereich und im Postfach angezeigt.
4. Admin kann direkt per SMS antworten (über die Empfangsnummer).

## Technische Details
- Manual-Migration (additiv): `sms_inbound` (tenant_id, from_number, to_number, body, user_id, application_id, provider_sid unique, created_at) mit Admin-/Caller-RLS über caller_can_see_*; `tenants.sms_reply_number`.
- Webhook: X-Twilio-Signature HMAC-SHA1 mit TWILIO_AUTH_TOKEN über die öffentliche URL plus sortierte Parameter; Deduplizierung über MessageSid; Antwort mit leerem TwiML.
- STOP/STOPP/ABMELDEN → sms_optout.
- sendCompanySms: optionaler Absender = Empfangsnummer für Antworten.
- Tests: Signaturprüfung, Zuordnung über normalizePhone, STOP-Erkennung.
