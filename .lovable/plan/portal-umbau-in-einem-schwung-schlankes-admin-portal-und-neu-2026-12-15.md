# Portal-Umbau in einem Schwung: schlankes Admin-Portal und neues Postfach

Ja, deine komplette Aufräumliste und das neue Postfach lassen sich in einem Durchgang umsetzen. Es wird nichts gelöscht, was Daten enthält: Konten, Chats, Mails, Verträge und Ausweise bleiben vollständig erhalten. Entfernte Bereiche verschwinden aus dem Portal, ihre gespeicherten Daten bleiben auf dem Server liegen.

## 1. Menü im Admin-Portal

Neues Menü:

```text
Dashboard
Personen        Bewerbungen · Mitarbeiter · Mitarbeiter-Termine
Aufträge        Auftrags-Übersicht · Prüfungen · Uploads
Kommunikation   Chat · Postfach · WhatsApp-Support · WebID
Finanzen        Transaktionen
Einstellungen
```

Aus dem Menü und als Seite entfernt (alte Adressen leiten aufs Dashboard):
SMS, Lead-Mailing, Automatische Nachrichten, Anruf-Liste, Statistiken, To-Dos, Fragen-Strecke, Onboarding-FAQ als eigener Menüpunkt.

Die Statistik-Kacheln auf dem Dashboard entfallen ebenfalls.

## 2. Einstellungen

Bleibt: Firmen und Domains, Onboarding-FAQ (nur noch hier), Auftrags-Vorlagen, Automatisierung / Bots, Infrastruktur, Protokoll, Passwort ändern.

Entfällt: KI-Assistent, Chat-Wissensbasis, Erscheinungsbild, Vertragsvorlagen, Caller-Konten, Buchungs-Limits, Reiter „Fragenstrecke“, Kachel „Landing Pages“.

Firmen und Domains wird vereinfacht: „Archiv anzeigen“, das Globus-Symbol, „DNS anlegen“ und „Domain wechseln“ verschwinden. Übrig bleiben Firmendaten, Logo, Absendername und Startauftrag.

## 3. Aufträge und Termine

- Auftrags-Übersicht: „Builder“ entfällt an beiden Stellen.
- Mitarbeiter-Termine: „Automatisch zuweisen“ und „Verpasste Zuweisungen nachholen“ entfallen.
- Buchungs-Limits werden auch Mitarbeitern nicht mehr angezeigt.
- Der Startauftrag bei der Freischaltung bleibt unverändert.

## 4. Postfach wie Gmail / Outlook

```text
+-----------+----------------------+------------------------------+
| Ordner    | Nachrichtenliste     | Geöffnete Unterhaltung       |
| Posteingang| Absender · Betreff  | Verlauf                      |
| Gesendet  | Vorschau · Uhrzeit   |                              |
| Papierkorb| ungelesen = fett     | Antwortfeld mit Vorlage      |
| eigene …  | Suche oben           | und Firmensignatur           |
+-----------+----------------------+------------------------------+
```

- Feste Ordner Posteingang, Gesendet, Papierkorb, darunter deine eigenen Ordner.
- Löschen verschiebt in den Papierkorb, von dort wiederherstellen oder endgültig löschen.
- Ungelesen-Markierung, Suche, Mehrfachauswahl zum Verschieben und Löschen.
- Auf dem Handy: erst Liste, dann Unterhaltung.
- Anhänge und der bisherige Versand bleiben, wie sie sind.

## 5. Bewerbungen und Mitarbeiter auf den neuen Weg einstellen

- Bewerbungen: alte Spalten und Knöpfe für Termin, Interview und Fragenstrecke entfallen; sie erscheinen nur noch als Verlauf bei alten Einträgen.
- Mitarbeiter: Die Liste zeigt pro Person den Stand im neuen Weg (Vertrag, Ausweis, freigeschaltet, Startauftrag) und die manuelle Freischaltung als Hauptaktion.

## 6. WebID

Die Seite wird auf das Nötige reduziert: Domain eintragen, Ziel festlegen (Standard `https://webid-gateway.com`), Formulare erlauben ja/nein, Hinweistext. Dazu bekommst du den Server-Befehl, damit `webid-portal.com` dauerhaft auf `https://webid-gateway.com/` weiterleitet.

## 7. WhatsApp-Support

Eigene, übersichtliche Seite im Menü statt versteckt im Landing-Generator: pro Firma Nummer und Begrüßungstext, an/aus.

## 8. Prüfung vor dem Deploy

Alle Tests laufen lassen, jede verbliebene Admin-Seite einmal öffnen, tote Verweise auf entfernte Seiten suchen. Danach bekommst du die Deploy-Befehle und eine Testliste.

## Was bewusst bleibt

- Willkommens-, Zugangs- und Erinnerungsnachrichten laufen weiter wie bisher. Nur die Verwaltungsseite „Automatische Nachrichten“ verschwindet.
- SMS werden weiter verschickt (Zugangsdaten, Freischaltung). Nur der SMS-Bereich im Menü entfällt.
- Bestehende Landing Pages bleiben online. Der Generator ist nur nicht mehr im Menü.
- Bestehende Caller-Konten können sich danach nicht mehr im Admin-Bereich anmelden.

## Nicht in diesem Schwung

Diese drei Punkte sind eigene, große Bausteine und kommen direkt danach, jeweils nach kurzer Absprache:

1. Neuer KI-Assistent für Chat und Mail (braucht dein Wissen und deine Regeln als Grundlage).
2. Massen-Erinnerung an 300–500 Bewerber.
3. Neue Firmen-Websites mit Claude und die kurze Bewerbungsbestätigung.

## Technische Details

- Navigation: `src/components/AdminLayout.tsx` (`navGroups`, `CALLER_PATHS` und Caller-Weiterleitung entfernen).
- Entfernte Seiten werden zu Redirect-Routen wie bereits `admin.calendly.tsx`: `admin.sms`, `admin.lead-mailing`, `admin.lead-postfach`, `admin.automatische-mails`, `admin.anrufe`, `admin.statistiken`, `admin.todo`, `admin.ai-settings`, `admin.chat-faq`, `admin.contracts`, `admin.tasks.builder.$templateId`. Danach unbenutzte Komponenten und Server-Funktionen löschen (`CallerAccountsCard`, `BookingLimitsCard`, `TenantTodoBoard`, `auto-assign` soweit ungenutzt).
- Server-Seite bleibt: `sms.server.ts`, `portal-reminders.ts`, Cron-Routen, `mail-template.ts`, Lead-Mailing-Cron (keine neuen Leads mehr, da Import nur noch über Bewerbungen).
- Datenbank: keine Tabellen oder Spalten löschen, RLS-Funktionen für Caller bleiben bestehen. Einzige neue Migration unter `supabase/manual-migrations`: Papierkorb und Gelesen-Status fürs Postfach (`lead_messages.deleted_at`, Gelesen-Zeitpunkt pro Unterhaltung), additiv und transaktional.
- Postfach: `admin.postfach.tsx` in Ordnerleiste, Liste und Lesebereich aufteilen; Ordnerlogik in einer kleinen, getesteten Datei unter `src/lib`.
- `AGENTS.md`: Regeln zu Caller, Call-Liste und To-Dos entfernen bzw. anpassen, neue Regel für Postfach-Ordner.
- Tests: bestehende Tests entfernter Bereiche löschen, neue für Postfach-Ordner und Papierkorb.
