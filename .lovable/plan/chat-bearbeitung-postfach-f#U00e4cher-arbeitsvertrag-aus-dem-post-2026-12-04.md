# Chat-Bearbeitung, Postfach-Fächer, Arbeitsvertrag aus dem Postfach, bessere KI-Antworten

## 0. Fehler „keine Mail“ in der Mitarbeiterliste (zuerst)
Ein Beispiel ist Ziqi Ang. Er hat eine Mail aus dem Postfach bekommen, die Liste zeigt bei ihm aber trotzdem „keine Mail“. Der Grund: Die Liste sucht Mails nur über die E-Mail-Adresse aus der Bewerbung und über eine Verknüpfung, die bei Mitarbeiter-Profilen nicht passt. Die Adresse, die in der Liste selbst steht, wird dabei gar nicht berücksichtigt.
- Künftig werden die Mails über alle bekannten Adressen einer Person gefunden, also über Profil, Bewerbung und Konto. Groß- und Kleinschreibung spielt dabei keine Rolle.
- Gleiche Korrektur für die Bewerbungsliste und das Personenprofil.
- Test: Eine Person ohne Bewerbungsadresse, aber mit einer gesendeten Mail an ihre Profiladresse, zeigt „Gesendet“ an.
- Technisch: `getMailStatuses` (src/lib/lead-mailing.functions.ts) lädt Profiladresse und Konto-Kennung (profiles.user_id) und vergleicht mit applications.user_id statt mit profiles.id. Zusätzlich gibt die Liste die angezeigte Adresse mit.

## 1. Nachricht bearbeiten im Chat (übersichtlicher)
- Beim Klick auf den Stift öffnet sich statt der winzigen Box in der Sprechblase ein großes, deckendes Fenster (kein Durchscheinen), ca. 700 px breit.
- Großes Textfeld (mind. 12 Zeilen, wächst mit), Absätze bleiben exakt sichtbar.
- Klare Knöpfe „Abbrechen" und „Speichern"; Strg+Enter speichert, Esc bricht ab.
- Die Stift-/Löschen-Knöpfe an der Nachricht werden größer und gut sichtbar statt halb transparent.

## 2. Schreibbox im Chat größer
- Eingabefeld startet mit ca. 5 Zeilen und wächst automatisch bis etwa zur halben Bildschirmhöhe mit, danach scrollt es.
- Absätze (Enter mit Umschalt) bleiben sichtbar; die Vorschlagsleiste wird deckend statt transparent.
- Gleiches für das Antwortfeld im Postfach (größer, wächst mit).

## 3. Fächer im Postfach
- Links über der Liste neue Fächer, Startvorschlag: „Keine Antwort", „Call", „Arbeitsvertrag erhalten", „Tot".
- Jede Unterhaltung kann einem Fach zugeordnet werden (Auswahl im geöffneten Verlauf, als Farbmarke in der Liste sichtbar).
- Doppelklick auf ein Fach → Name umbenennen; außerdem Fach hinzufügen und löschen (Löschen entfernt nur die Zuordnung, keine Mails).
- Klick auf ein Fach filtert die Liste; Anzahl pro Fach wird angezeigt.

## 4. Arbeitsvertrag direkt aus dem Postfach
- Im geöffneten Verlauf neuer Knopf „Arbeitsvertrag erstellen".
- Kleines Fenster: Firma (vorausgewählt), Beschäftigungsart, Name, Anschrift, Startdatum, Stundenlohn/Gehalt – soweit bekannt automatisch aus Bewerbung/Mail vorausgefüllt.
- Nutzt die vorhandenen Standardverträge der Firma. Nach der Vorschau wird der Vertrag als PDF erstellt und automatisch an die Antwort angehängt. Er geht mit, sobald du die Mail absendest, und lässt sich vorher noch entfernen.
- Nach dem Versand wird die Unterhaltung automatisch ins Fach „Arbeitsvertrag erhalten" gelegt (abschaltbar).

## 5. KI-Antworten: so stark, menschlich und seriös wie möglich
Heute bekommt der Chat-Vorschlag nur die letzten 8 Nachrichten und allgemeine Stilwerte. Daher kommen die dünnen Antworten. Im Postfach gibt es noch gar keinen Vorschlag.
Grundsatz: Es ist immer nur ein Vorschlag, nichts geht ohne deinen Klick raus. Qualität geht vor Tempo, die KI darf sich also Zeit lassen. Während sie schreibt, siehst du den Text schon entstehen.
- **Stärkstes verfügbares Modell** mit gründlichem Nachdenken, für Chat und Postfach.
- **Voller Kontext:** Die KI liest den gesamten Verlauf mit der Person (Chat und Mails), ihr Profil, die Bewerbung, Aufträge und Termine, den Vertragsstatus, die Firma, die Wissensbasis, die Teamnotizen und deine früheren Korrekturen.
- **Zwei Schritte statt einem:** Zuerst sammelt die KI unsichtbar alle offenen Fragen und Zusagen aus dem Verlauf. Danach schreibt sie eine Antwort, die jeden Punkt beantwortet. Wenn ihr eine Information fehlt, erfindet sie nichts. Stattdessen setzt sie eine Markierung wie [Datum eintragen], die du ausfüllst.
- **Menschlicher Ton:** Sie übernimmt deinen echten Schreibstil aus deinen bisherigen Nachrichten. Typische KI-Floskeln sind verboten, zum Beispiel „Gerne helfe ich…“, „Ich hoffe, diese Nachricht…“ oder übertriebene Aufzählungen. Wiederholungen werden geprüft, und die Länge passt sich der Nachricht an.
- **Selbstprüfung:** Vor der Anzeige prüft ein zweiter Durchgang die Antwort. Ist jede Frage beantwortet? Stimmen Namen und Daten? Klingt nichts nach KI? Wenn nötig, wird nachgebessert.
- **Stichwortfeld „Was soll rein?“:** Du schreibst nur Stichpunkte, zum Beispiel „Termin Do 14 Uhr, Vertrag morgen“, und bekommst eine fertig formulierte Antwort.
- **Feinschliff mit einem Klick:** „Kürzer“, „Ausführlicher“, „Förmlicher“, „Lockerer“ oder „Freundlicher nachhaken“.
- **Postfach:** Knopf „Antwort entwerfen“ mit Betreffzeile und deiner Signatur. Die Anrede (Sie oder Du) richtet sich nach dem bisherigen Verlauf.
- **Lernen:** Wenn du einen Vorschlag änderst, merkt sich die KI das weiterhin als Korrektur. Bei späteren Vorschlägen nutzt sie gezielt deine Korrekturen aus ähnlichen Fällen.

- **Erinnerungen über alle Kanäle:** Die KI kennt pro Person alles aus Postfach und Chat: vorgeschlagene und vereinbarte Termine, was erklärt wurde, offene Fragen und Interesse oder Absage. Neben jeder Person führt sie eine kurze Notiz („Was wir wissen"), die sich nach jeder Nachricht selbst aktualisiert. Du kannst diese Notiz lesen und korrigieren. Dadurch reicht im Feld „Was soll rein?" zum Beispiel „Termin vorschlagen Do 14 Uhr, Tätigkeit kurz erklären".
- **Eigene Bausteine:** Eine Liste fertiger Textbausteine, die du anlegen, umbenennen (per Doppelklick) und löschen kannst. Startvorschläge sind Terminabsprache, Nachfrage zum Interesse, Tätigkeit erklären, Vertrag zusenden und Absage. Wählst du einen Baustein aus, schreibt die KI daraus eine passende Antwort für die Person, mit Name, Terminen und Bezug auf den Verlauf. Die Bausteine funktionieren im Postfach und im Chat.

### Weitere Ideen (optional, später)
- Kurze Zusammenfassung über langen Verläufen („Worum geht es, was ist offen?“).
- Warnhinweis, wenn eine Mail seit X Tagen unbeantwortet ist, verbunden mit dem Fach „Keine Antwort“.
- Vorschlag für das passende Fach anhand des Mailinhalts.
- Bereich für Instagram-/TikTok-Inhalte: Video-Ideen, Texte, Kurzvideos, Veröffentlichungsplan mit Links zu den Webseiten.
- SuperChat nur, falls WhatsApp/Instagram schnell ohne Portal-Anbindung starten soll; sonst WhatsApp direkt im Portal.

## Technische Details
- Edit-Dialog: shadcn Dialog mit deckendem bg-card, Textarea auto-grow; Icon-Buttons ohne opacity-0.
- Composer: auto-resize Textarea (min 5 rows, max 50vh), opake Suggestion-Leiste.
- Neue Tabellen (additive Manual-Migration): `mail_folders (id, tenant_id, name, color, sort, created_at)` und `mail_thread_folders (peer_email, kind, folder_id, updated_at)`, RLS nur Admin, Caller per caller_can_see_mail.
- Vertrag: Wiederverwendung der Vorlagen aus contract-templates + bestehende PDF-Erzeugung; Upload in `mail-attachments`, Referenz in lead_messages.attachments (signed URLs).
- KI: `getAiSuggestion` serverseitig Verlauf selbst laden statt Client-slice(-8); neue Server-Funktion für Postfach-Entwurf; Interview-Fakten/Teamnotiz-Blöcke anhängen; stärkstes Gateway-Modell mit hohem Reasoning, Streaming, zweistufig (Analyse → Entwurf → Prüfung), Floskel-Blockliste im Prompt. Neue Tabellen `contact_memories (peer_key, summary, updated_at)` und `reply_snippets (id, tenant_id, name, body, sort)` mit GRANTs und Admin-RLS. Die Erinnerung wird nach eingehenden und ausgehenden Nachrichten serverseitig aktualisiert.
