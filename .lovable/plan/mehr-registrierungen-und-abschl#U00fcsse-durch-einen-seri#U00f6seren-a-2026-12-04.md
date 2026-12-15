# Mehr Registrierungen und Abschlüsse durch einen seriöseren Ablauf

## Was die Prüfung der Kontoerstellung ergeben hat
- Die Registrierung hat 4 Bildschirme mit rund 15 Pflichtangaben: Name, E-Mail, Geburtsdatum, Geburtsort, Telefon, Staatsangehörigkeit, Straße, PLZ, Ort, Wohndauer (bei unter 3 Jahren noch die alte Adresse), Anstellungsart, Startdatum und Passwort.
- Das Konto wird erst ganz am Ende angelegt. Wer vorher abbricht, ist für uns **unsichtbar**: Wir haben keine Daten, kein Nachfassen ist möglich, und er taucht in keiner Liste auf.
- Die Daten aus der Bewerbung werden nur übernommen, wenn die Person über einen Einladungslink kommt. Sonst tippt sie Name und Telefon ein zweites Mal ein.
- Geburtsort, Wohndauer und alte Adresse werden schon vor dem ersten „Hallo“ abgefragt. Das wirkt auf Bewerber oft wie ein Formular für einen Kredit.
- Fortschritt heute: Bei der Registrierung gibt es eine Schrittleiste („Schritt X von 4“), aber ohne Zeitangabe. Im Onboarding (Vertrag, Ausweis, Freigabe) gibt es keine gemeinsame Leiste, nur einzelne Hinweise wie „Letzter Schritt: Personalausweis hochladen“.

## 1 · Kurze Registrierung, Rest später
- Bildschirm 1: Vorname, Nachname, E-Mail, Passwort. Das Konto wird **sofort** angelegt.
- Alles andere (Geburtsdaten, Adresse, Wohndauer, Anstellungsart, Startdatum) wird erst im Portal vor dem Vertrag abgefragt, mit dem Hinweis „Diese Angaben brauchen wir für deinen Arbeitsvertrag“.
- Daten aus der Bewerbung werden immer vorausgefüllt, wenn die E-Mail passt.
- Ergebnis: Abbrecher sind sichtbar und erscheinen bei dir in der To-Do-Liste bzw. Nachfass-Übersicht („Konto angelegt, Daten fehlen“).

## 2 · Ein Fortschrittsbalken mit Zeitangabe
Oben im Portal ist er immer sichtbar, bis alles erledigt ist:
`Angaben ergänzen (ca. 2 Min.) → Vertrag unterschreiben (ca. 2 Min.) → Ausweis prüfen (ca. 3 Min.) → Freigabe`
- Erledigte Schritte bekommen einen Haken, und der Button „Weiter“ führt direkt zum offenen Schritt.

## 3 · Hürde Vertrag & Ausweis entschärfen
- Über dem Vertrag stehen die 4 Kernpunkte: Vergütung, Arbeitszeit, Startdatum, Kündigungsfrist.
- Neben dem Ausweis steht kurz, wofür er gebraucht wird (gesetzliche Identitätsprüfung, Lohnabrechnung), wer ihn sieht und wie er geschützt ist. Hinweise zum Abdecken von Stellen gibt es nicht.
- Die Box „Fragen vor der Unterschrift?“ zeigt Foto und Name der Teamleitung und den Button „Kurz im Chat fragen“.

## 4 · Einheitlicher Auftritt pro Firma
- Pro Firma gibt es **eine** Quelle für Firmenname, Logo, Farbe, Adresse, Telefon, Handelsregister und Teamleitung: die Firmendaten im Admin.
- Landingpage-Generator, E-Mails, Vertrag und Portal lesen nur noch daraus.
- Die Vollständigkeitsprüfung zeigt dir pro Firma, was fehlt oder abweicht (z. B. Impressum ≠ Firmendaten, kein Logo, kein Absender). Das landet in deiner To-Do-Liste.

## 5 · Professionelle Signaturen & eigene Absender-Domain
- Jede Mail bekommt eine einheitliche Signatur aus den Firmendaten: Teamleitung, Firma, Anschrift, Handelsregister, Telefon und optional das Logo.
- Signaturen kannst du pro Firma in der Vorschau sehen und anpassen.
- Die To-Do-Liste zeigt Firmen ohne eigenen, bei Resend bestätigten Absender. Diese 15 Firmen schreiben bis dahin über den Sammel-Absender, aber mit ihrer eigenen Signatur.

## Technische Details
- `src/routes/register.tsx`: Wizard auf Schritt „Konto“ reduzieren, `signUp` nach Schritt 1; Steps Personal/Address/Employment als Portal-Schritt „Angaben ergänzen“ vor `_employee/contract.tsx` wiederverwenden (`src/components/register/Step*.tsx`).
- Vertragserzeugung erst, wenn Pflichtangaben vorhanden sind; `src/lib/onboarding-checks.ts` um „Profil unvollständig“ erweitern; die Admin-To-Do zeigt diese Konten.
- Prefill über die Bewerbung per E-Mail-Abgleich serverseitig (nur eigene Bewerbung, nach Login).
- Neue Komponente `OnboardingProgress` im Employee-Layout.
- Signatur: `src/lib/mail-template.ts` nutzt Tenant-Felder als Fallback-Quelle; Vorschau im Admin.
- Tenant-Konsistenzcheck in `TenantReadinessPanel` / Admin-To-Do.

## Offene Punkte
- Soll Telefon schon bei der Registrierung Pflicht bleiben (für Caller), oder auch erst später?
