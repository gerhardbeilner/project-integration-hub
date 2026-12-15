<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Saved section templates and section-based pages are selected, previewed, recolored, and saved directly in the classic generator; the Baukasten is never part of that selection flow. Keeps one renderer for section pages.
- Website-Themes (site-N) declare their palette in meta.json `colors`; the generator pre-fills branding colors on theme selection, and theme CSS keeps element base rules inside :where() so component classes (buttons, headings) always win. Why: otherwise every theme looked like the tenant default color and base rules hid button text.
- Application-duration hints are injected by the shared theme registry after the CTA group and inherit the surrounding theme typography and color. Why: helper text must not become a third button or split the action row in previews or live pages.
- Kontakt-Markierung (green/blue) lives only on applications.contact_marker; employees and chat resolve it via profiles.application_id / applications.user_id through src/hooks/use-contact-markers.ts. Why: one source of truth so a marker follows the person from applicant to employee to chat.
- Chat-Status „Antwort offen“ wird nur aus dem Nachrichtenverlauf berechnet (letzte echte Admin-Antwort vs. Mitarbeiter-Nachrichten), nie aus dem Lesestatus; SQL list_chat_conversations und src/lib/chat-open-status.ts müssen identisch bleiben. Why: ein gemeinsamer Admin-Account liest Chats, ohne zu antworten.
- Backups: the backup server pulls everything (scripts/backup-orchestrator.sh); production servers never get access to it. The archive layout (db/, backend/, frontend/, landing|bot|webid/) is the contract with scripts/restore.sh — change both together. Why: a blocked or compromised server must not be able to delete backups, and restores must find their files.
- The interview chat maps transport failures to applicant-safe messages and retries the failed action explicitly without adding a second optimistic bubble; provider errors must not be rendered to applicants.
- Standard contracts are shared raw text templates per employment type, used by admin presets and registration fallbacks; employer identity and signing data are placeholders so tenant data never leaks between companies.
- The German portal opts out of automatic DOM translation; submission controls isolate dynamic icons from text in stable elements to prevent third-party text replacement from breaking React reconciliation.
- Lead mailing uses Resend with single-recipient sends and the existing cron limits; leads are claimed atomically via claim_lead_batch before sending, leads without a company live under tenant_id null with lead_pool_settings, and imports dedupe by email across all leads; inbound mail uses the Svix-verified webhook plus admin-only receiving sync, checked inserts and provider-index deduplication. Why: no lead is ever mailed twice and one audit trail stays intact.
- All portal emails render through src/lib/mail-template.ts (escaped HTML + text fallback, per-tenant signature from lead_mail_settings sig_* with tenant fallbacks); the single admin Postfach threads lead_messages by peer_email and kind (lead/employee/other), and only sends one recipient at a time. Why: one layout and one audit trail for leads, applicants and employees.
- Interview prompts always append buildTeamNotesBlock + buildInterviewFactsBlock (src/lib/interview-facts.ts) in both the chat route and interview-engine; statutory figures live only there. Why: the model must never answer with stale training data (dates, Minijob limit).
- Portal layouts share src/components/GlassSidebar.tsx: milky-glass text sidebar on desktop, Radix modal drawer on mobile, light/dark toggle in the header. Why: one navigation model for admin and employee portals with focus trapping and scroll locking.
- External premium themes live in src/landing-themes/site-N (N ≥ 16), are auto-registered via import.meta.glob in src/lib/landing-themes.ts, declare explicit slot types in meta.json, and must pass src/test/premium-theme-standard.test.ts; the contract is docs/PREMIUM-THEMES.md. Why: Claude-built themes integrate without registry edits while site-1…15 stay untouched.
- Date-based account cleanup preserves accounts linked to retained chat messages or newer applications and excludes messages from generic user-linked deletion; this keeps retained records attributable and visible.
- Company websites imported from other Lovable projects are static site-N themes (site-17+) generated from the rendered source pages: their own application form (data-lv-apply, no <form>) posts to the portal applications endpoint, contact blocks (data-lv-contact) post to /api/public/contact stored as lead_messages kind "contact" (shown separately in the Postfach), and original Impressum/Datenschutz are own pages (longtext slots) that the landing server prefers over generated legal pages. Why: each company keeps its own look while all data lands in one portal.
- Theme assets are embedded as base64 in one generated file per theme under src/lib/theme-assets/, merged by src/lib/theme-assets.generated.ts (scripts/build-theme-assets.mjs). Why: a single combined file exceeds the repository per-file size limit.
- Landing-server bootstrap (src/lib/landing-bootstrap-script.ts) and scripts/harden-landing-server.sh must support both the Debian family (apt) and the RHEL family (dnf: AlmaLinux/Rocky), detected at runtime, and install Node themselves. Why: rented VPS often come with AlmaLinux and cannot always be reinstalled.
- Postfach attachments are stored in the private `mail-attachments` bucket, referenced from `lead_messages.attachments` (jsonb) and only served to admins via short-lived signed URLs; inbound attachment fetch failures never block storing the mail. Why: contracts are private and a provider hiccup must not lose the message.
- Admin chat list order lives only in src/lib/chat-sort.ts (escalated → open reply → last seen → never seen/blocked). Why: one rule for initial load and activity refresh.
- Landing-Failover: saving a landing whose server is dead (offline or no heartbeat for 10 min) moves it to the least-full live server via src/lib/landing-server-health.ts; DNS follows the new server. Why: one rule for alive-checks.
- Caller role: green contact_marker on applications = assigned to callers; DB functions caller_can_see_user/application/mail (manual-migrations 20261122*) gate RLS for applications, profiles, chat, lead_messages and call_* tables, while AdminLayout now admits administrators only; caller accounts and RLS history are retained. Why: one assignment source and access enforced in the database, not only in the UI.
- Call list rules (statuses, next appointment, today filter) live only in src/lib/call-list.ts; phone appointments use call_appointments, separate from task bookings. Why: historical phone appointments remain separate from task bookings; the call-list UI is retired.
- Fresh empty instances use scripts/setup-all-in-one.sh (backend + portal + WebID on one host, nginx terminates TLS for all three, Caddy disabled) plus a pull-only backup server; secrets are generated per instance and only schema migrations are applied. Why: a new instance must never inherit keys or data from an existing one.
- Public interview routes (/api/public/interview-chat, interview-voice) require the application's magic_token as `k` next to applicationId, and application-lookup only mails the link, never returns it. Why: an application id or email alone must never grant access to an applicant's interview.
- Lead mailing only sends when the portal-server crontab calls /api/public/lead-mailing-cron; deploy.sh installs it via scripts/setup-lead-cron.sh when missing. Why: without the schedule nothing is ever sent.
- Server-function bearer middleware refreshes the session only shortly before token expiry and never signs the user out itself; the Supabase client handles invalid refresh tokens. Why: forced refreshes on every call rotated refresh tokens and logged admins out every few minutes.
- On the production backend host, database ports 5432/6543 and gateway 8000/8443 stay closed to the internet: /usr/local/sbin/portal-port-guard (systemd unit portal-port-guard.service, runs on boot and after docker.service) drops them and allows only the portal server's IP on the database ports. Why: Docker publishes those ports on every interface and bypasses UFW, and an openly reachable database got the host abuse-blocked.
- Stored storage references are opened through src/lib/storage-path.ts toStoragePath(), which reduces full URLs of any domain to a bucket path and re-signs. Why: old rows held api.mb-portal.com URLs that died with that domain.

- Portal cleanup uses administrator-only `set_portal_archive` to retain every record and tenant/source relationship; archive hides companies/pages from current pickers, restoration leaves publication off. Why: destructive detaching breaks contracts and loses historical attribution.
- Portal legal routes read only the explicit company/legal projection via `get_portal_legal`, with tenant IDs in legal links and plaintext overrides. Why: legal pages must work without login or exposing tenant credentials.
- Changes to the existing self-hosted database ship as additive, transactional SQL in `supabase/manual-migrations`; do not provision a replacement database for this instance. Why: existing accounts and data must stay on the production backend.

- Portal reminder rules (stages, quiet hours 8–21 Berlin, phone/sender normalization) live only in src/lib/portal-reminders.ts; /api/public/portal-reminders-cron locks each stage in portal_reminder_log before sending. Why: no reminder twice, one rule for tests and cron.
- All SMS go through src/lib/sms.server.ts (Twilio REST direct; inbound: signed /api/public/twilio-sms-inbound → sms_inbound, STOP → sms_optout; env TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN because the portal is self-hosted; sender = tenant sms_sender_name or name, logs to sms_outbound, honors sms_optout). Why: company is always the sender and every SMS is auditable.
- Landing booking_mode "email" creates the portal account in /api/public/applications and returns portal_access to the page; credentials are never put in URLs. Why: applicants reach the portal without a self-registration step.
- Applicant tabs on /admin/bewerbungen come only from src/lib/applicant-funnel.ts (recorded login via profiles.last_seen_at, contract, ID, manual approval); an account alone never counts as "Portal betreten". Why: tabs must reflect real events, old Calendly/interview phases stay as history only.

- Only one application path exists: every landing submission creates the portal account immediately (applications.ts forces mail mode); Calendly, interview and Fragen-Strecke routes only redirect to /login or /admin. Why: maximum conversion, no extra step before the portal.
- Startauftrag: tenants.start_task_template_id is assigned once on manual activation (src/lib/start-task.ts decides, portal-notify.server.ts assigns) and the activation SMS/mail link to that assignment. Why: new employees start without searching and are never double-assigned.
- Direct applicant imports use applicant-import.functions/server with admin authorization, confirmed contact permission and one contact per invocation; portal_import rows never enter legacy lead mailing, and existing applications/accounts stay unchanged. Why: bounded sends without duplicate welcomes or password resets.

- Mailbox folders and read state use administrator-only portal_mail_threads/portal_mail_action RPCs with DB aggregation and 50-thread pages; trash actions target only deleted messages. Why: reversible deletion and new incoming messages must never be confused.
- OnboardingFaqSettings is shared UI outside route modules; retired admin routes redirect and never delete stored records. Why: code splitting must not break FAQ settings or historical data.
- Tenant WhatsApp support uses an explicit public projection, with global support as fallback only when no company support exists. Why: no private tenant fields leak and disabled company support stays disabled.
- The legacy WebID apex redirects before domain lookup or proxying, via webid-sim-server/redirect.ts. Why: the old main domain must not host an identification form.
- Supabase migration history from the imported repo lives in supabase/legacy-migrations as reference only; the self-hosted DB changes only via supabase/manual-migrations. Why: supabase/migrations is platform-managed in Lovable.
- V2 rules for AI replies, mass reminders and the landing application contract live in src/lib/AGENTS.md. Why: root budget.
