#!/usr/bin/env bash
# =============================================================================
#  deploy.sh — Update-Deploy auf Portal-Server (Server 2)
# =============================================================================
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/opt/apps/portal}"
ENV_FILE="$PROJECT_DIR/.env.server"
[ -f "$ENV_FILE" ] || ENV_FILE="$PROJECT_DIR/.env"

REPO_BRANCH="${REPO_BRANCH:-main}"
# NEUES Repository — immer dieses Repo verwenden (alt: upload-helper, project-onetoone, seamless-import-tool, zip-it-up)
REPO_URL="${REPO_URL:-https://github.com/gerhardbeilner/project-integration.git}"
SERVICE_NAME="${SERVICE_NAME:-portal.service}"
PORT="${PORT:-3000}"
HOST="${HOST:-127.0.0.1}"
RELEASES_DIR="${RELEASES_DIR:-$PROJECT_DIR/.releases}"
ACTIVE_RELEASE_LINK="${ACTIVE_RELEASE_LINK:-$PROJECT_DIR/current}"

log() { printf "\n\033[1;36m▸ %s\033[0m\n" "$*"; }
ok()  { printf "\033[1;32m  ✓ %s\033[0m\n" "$*"; }
warn() { printf "\033[1;33m  ! %s\033[0m\n" "$*"; }

# Vergleicht URLs unabhängig von .git-Suffix und trailing-slash
normalize_url() {
  local url="$1"
  # Entferne .git am Ende und trailing slashes
  url="${url%.git}"
  url="${url%/}"
  echo "$url"
}

env_file_value() {
  local key="$1"
  [ -f "$ENV_FILE" ] || return 0
  grep -E "^${key}=" "$ENV_FILE" | tail -n1 | cut -d= -f2- | sed -E 's/^"(.*)"$/\1/'
}

validate_config() {
  if [ ! -f "$ENV_FILE" ]; then
    echo "  ✗ $ENV_FILE fehlt." >&2
    exit 1
  fi
  # Export for build
  export VITE_SUPABASE_URL="$(env_file_value VITE_SUPABASE_URL)"
  export VITE_SUPABASE_PUBLISHABLE_KEY="$(env_file_value VITE_SUPABASE_PUBLISHABLE_KEY)"
  export SUPABASE_URL="$(env_file_value SUPABASE_URL)"
  export SUPABASE_PUBLISHABLE_KEY="$(env_file_value SUPABASE_PUBLISHABLE_KEY)"
}

cd "$PROJECT_DIR"
{
  log "1/5  git pull"
  current_origin="$(git remote get-url origin 2>/dev/null || true)"
  normalized_current="$(normalize_url "$current_origin")"
  normalized_target="$(normalize_url "$REPO_URL")"

  if [ "$normalized_current" != "$normalized_target" ]; then
    warn "Aktuelle Git-Quelle weicht ab: $current_origin"
    git remote set-url origin "$REPO_URL"
    ok "Git-Quelle auf $REPO_URL aktualisiert"
  else
    ok "Git-Quelle ist korrekt: $REPO_URL"
  fi

  # Hard-Fallback: alte Repos (project-onetoone, zip-it-up, seamless-import-tool, direct-zip-import) erneut umstellen
  if [ -n "$current_origin" ] && echo "$current_origin" | grep -qE "project-onetoone|zip-it-up|seamless-import-tool|direct-zip-import"; then
    warn "Altes Remote erkannt — wird auf $REPO_URL umgestellt"
    git remote set-url origin "$REPO_URL"
  fi

  git fetch --all
  git reset --hard "origin/$REPO_BRANCH"

  log "2/5  build"
  validate_config
  if [ -z "$VITE_SUPABASE_URL" ]; then
    echo "  ✗ VITE_SUPABASE_URL fehlt in $ENV_FILE." >&2
    exit 1
  fi
  ok "Anmelde-Adresse für den Bau: $VITE_SUPABASE_URL"
  bun install --frozen-lockfile
  # Fix for Bun SIGABRT/Memory issues: use Node for build if available, or try to limit Bun memory
  if command -v node >/dev/null 2>&1; then
    log "  (Using Node.js for build to avoid SIGABRT)"
    # Ensure dependencies are available for Node
    NODE_OPTIONS="--max-old-space-size=4096" npm run build || bun run build
  else
    # Fallback to Bun with limited parallel tasks if possible, but Bun doesn't have a direct equivalent to --max-old-space-size
    bun run build
  fi

  if ! grep -rqF "$VITE_SUPABASE_URL" "$PROJECT_DIR/.output/public" 2>/dev/null; then
    echo "  ✗ Neuer Bau enthält $VITE_SUPABASE_URL nicht — Release wird NICHT aktiviert." >&2
    exit 1
  fi
  ok "Neuer Bau nutzt $VITE_SUPABASE_URL"

  log "3/5  release activation"
  release_dir="$RELEASES_DIR/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$release_dir"
  cp -a "$PROJECT_DIR/.output" "$release_dir/.output"
  ln -sfn "$release_dir" "$ACTIVE_RELEASE_LINK"
  
  log "4/5  migrations"
  TARGET_DB_URL="$(env_file_value TARGET_DB_URL)"
  # Wir versuchen zuerst die direkte Verbindung (psql), falls das scheitert, 
  # nutzen wir das SSH-Sync Skript, um via Docker-Exec auf .123 zu arbeiten.
  
  MIG_DIR="$PROJECT_DIR/supabase/manual-migrations"
  STATE_FILE="$PROJECT_DIR/.deploy-migrations-applied"
  touch "$STATE_FILE"

  DB_HOST=$(echo "$TARGET_DB_URL" | grep -oP '(?<=@)[^:/]+' || echo "190.97.167.123")
  echo "  (Preflight: Teste Verbindung zu $DB_HOST ...)"

  # Wir prüfen, ob Port 5432 (Postgres) auf dem Zielhost offen ist
  if command -v nc >/dev/null 2>&1 && nc -z -w 2 "$DB_HOST" 5432 >/dev/null 2>&1; then
    log "  (Host $DB_HOST ist erreichbar, versuche psql...)"
    if psql "$TARGET_DB_URL" -c "SELECT 1" >/dev/null 2>&1; then
    log "  (Direkte DB-Verbindung erfolgreich)"
    for sql in $(ls "$MIG_DIR"/*.sql 2>/dev/null | sort); do
      name="$(basename "$sql")"
      if ! grep -qxF "$name" "$STATE_FILE"; then
        echo "  · Applying $name..."
        if psql "$TARGET_DB_URL" -f "$sql"; then
          echo "$name" >> "$STATE_FILE"
          ok "$name applied"
        else
          warn "Fehler beim Anwenden von $name"
        fi
      fi
    done
  else
    warn "Direkte DB-Verbindung (psql) nicht möglich. Nutze SSH-Sync auf .123..."
    if [ -f "$PROJECT_DIR/scripts/sync-to-backend.sh" ]; then
       # Wir führen das Sync-Skript aus. Da sync-to-backend.sh selbst prüft/kopiert/ausführt,
       # lassen wir es die Arbeit machen. 
       if bash "$PROJECT_DIR/scripts/sync-to-backend.sh"; then
         ok "Backend-Update via SSH erfolgreich abgeschlossen."
         # Alle Dateien als migriert markieren, da sync-to-backend.sh alle .sql Files anfasst
         ls "$MIG_DIR"/*.sql 2>/dev/null | xargs -n1 basename >> "$STATE_FILE"
         sort -u "$STATE_FILE" -o "$STATE_FILE"
       else
         warn "SSH-Sync fehlgeschlagen. Migrations-Schritt wird übersprungen."
       fi
    else
      warn "sync-to-backend.sh nicht gefunden. Überspringe Migration."
    fi
  fi
  else
    warn "DB-Host $DB_HOST:5432 nicht erreichbar. Nutze SSH-Sync auf .123..."
    if [ -f "$PROJECT_DIR/scripts/sync-to-backend.sh" ]; then
      bash "$PROJECT_DIR/scripts/sync-to-backend.sh" || warn "SSH-Sync fehlgeschlagen."
    else
      warn "sync-to-backend.sh nicht gefunden. Überspringe Migration."
    fi
  fi

  log "5/5  restart"
  systemctl restart "$SERVICE_NAME"
  # Der Browser-Runner läuft auf einem EIGENEN Bot-Server (siehe docs/SERVER-SETUP.md).
  # Auf dem Portal-Server wird er nur angefasst, wenn er dort bewusst betrieben wird
  # (WITH_BOT_RUNNER=1) oder die systemd-Unit bereits existiert.
  if [ "${WITH_BOT_RUNNER:-0}" = "1" ] || systemctl list-unit-files 2>/dev/null | grep -q '^bot-runner\.service'; then
    if [ -f "$PROJECT_DIR/scripts/setup-bot-runner.sh" ]; then
      log "  Bot-Runner installieren/aktualisieren"
      PROJECT_DIR="$PROJECT_DIR" bash "$PROJECT_DIR/scripts/setup-bot-runner.sh" || warn "Bot-Runner-Setup fehlgeschlagen."
      systemctl is-active --quiet bot-runner.service || warn "Bot-Runner läuft nicht (läuft er auf dem separaten Bot-Server?)."
    else
      warn "setup-bot-runner.sh fehlt – übersprungen."
    fi
  else
    log "  Bot-Runner: übersprungen (läuft auf separatem Bot-Server)"
  fi

  # Lead-Versand-Zeitplan anlegen, falls er fehlt (ohne ihn geht keine Lead-Mail raus)
  if [ -f "$PROJECT_DIR/scripts/setup-lead-cron.sh" ] && ! crontab -l 2>/dev/null | grep -q 'portal-reminders-cron'; then
    log "Zusatz: Lead-Versand-Zeitplan einrichten..."
    REPO_DIR="$PROJECT_DIR" bash "$PROJECT_DIR/scripts/setup-lead-cron.sh" || warn "Lead-Zeitplan nicht eingerichtet."
  fi

  # Zuweisungs-Zeitplan: anlegen, wenn er fehlt oder noch auf eine alte Domain zeigt
  if [ -f "$PROJECT_DIR/scripts/setup-auto-assign-cron.sh" ] && ! crontab -l 2>/dev/null | grep 'auto-assign-cron' | grep -q "${PORTAL_DOMAIN:-mb-portal.de}"; then
    log "Zusatz: Auftrags-Zuweisungs-Zeitplan einrichten..."
    REPO_DIR="$PROJECT_DIR" bash "$PROJECT_DIR/scripts/setup-auto-assign-cron.sh" || warn "Zuweisungs-Zeitplan nicht eingerichtet."
  fi
  # Alle übrigen Zeitpläne von der toten .com-Domain auf .de umstellen
  if crontab -l 2>/dev/null | grep -q 'mb-portal\.com'; then
    log "Zusatz: Zeitpläne von mb-portal.com auf mb-portal.de umstellen..."
    crontab -l | sed 's/mb-portal\.com/mb-portal.de/g' | crontab -
  fi

  # Automatischer Sync nach .123 am Ende jedes Deploys
  if [ -f "$PROJECT_DIR/scripts/sync-to-backend.sh" ]; then
    log "Zusatz: Synchronisiere Backend-Status nach .123..."
    bash "$PROJECT_DIR/scripts/sync-to-backend.sh" || warn "Backend-Sync verzögert."
  fi

  # Automatischer Sync des Landing-Servers (z. B. uwkconsulting)
  if [ -f "$PROJECT_DIR/scripts/sync-landing-server.sh" ]; then
    log "Zusatz: Synchronisiere Landing-Server..."
    bash "$PROJECT_DIR/scripts/sync-landing-server.sh" || warn "Landing-Server-Sync verzögert."
  fi

  ok "Deploy finished ✅"
}
