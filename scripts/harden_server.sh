#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# RestoCloud Enterprise Server Hardening Script (Ubuntu + Nginx + PM2 + Postgres)
# Run as root on the RestoCloud LXC/VPS server.
# ==============================================================================

APP_USER="restocloud"
OLD_APP_DIR="/root/RestoCloud"
NEW_APP_DIR="/home/${APP_USER}/RestoCloud"
BACKUP_DIR="/var/backups/restocloud"

echo "============================================================"
echo "🛡️  Starting RestoCloud Enterprise Server Hardening..."
echo "============================================================"

if [[ $EUID -ne 0 ]]; then
  echo "❌ Please run this script as root."
  exit 1
fi

# ------------------------------------------------------------------------------
# 1. Install Security Packages (UFW, Fail2Ban, Unattended-Upgrades)
# ------------------------------------------------------------------------------
echo "[1/7] Installing security packages..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ufw fail2ban unattended-upgrades apt-listchanges

# Enable automatic security updates
cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
systemctl enable --now unattended-upgrades || true

# ------------------------------------------------------------------------------
# 2. Configure Firewall (UFW) - Allow ONLY 22, 80, 443
# ------------------------------------------------------------------------------
echo "[2/7] Configuring UFW firewall..."
if ufw default deny incoming && \
   ufw default allow outgoing && \
   ufw allow 22/tcp comment 'SSH' && \
   ufw allow 80/tcp comment 'HTTP' && \
   ufw allow 443/tcp comment 'HTTPS' && \
   ufw deny 3000/tcp comment 'Block direct Node.js access' && \
   ufw deny 5432/tcp comment 'Block direct PostgreSQL access' && \
   ufw --force enable; then
  ufw status numbered
else
  echo "⚠️ UFW could not apply iptables rules inside this LXC container."
  echo "   Please enable the Proxmox VE Firewall for this container instead (allow TCP 22, 80, 443 only)."
fi

# ------------------------------------------------------------------------------
# 3. Configure Fail2Ban (SSH + Nginx Exploit Scanners)
# ------------------------------------------------------------------------------
echo "[3/7] Configuring Fail2Ban..."
cat >/etc/fail2ban/filter.d/nginx-bad-probes.conf <<'EOF'
[Definition]
failregex = ^<HOST> - .* "(GET|POST|HEAD) (/(@id|@fs|@vite|__vite)|.*\.php|.*/\.env|.*/\.git|/wp-login|/wp-admin).*" (403|404)
ignoreregex =
EOF

cat >/etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
backend  = auto

[sshd]
enabled = true
port    = ssh
maxretry = 5

[nginx-bad-probes]
enabled  = true
port     = http,https
filter   = nginx-bad-probes
logpath  = /var/log/nginx/access.log
maxretry = 3
bantime  = 24h
EOF

systemctl enable fail2ban || true
systemctl restart fail2ban || echo "⚠️ Fail2Ban failed to start (check LXC firewall capabilities / journalctl -u fail2ban)."

# ------------------------------------------------------------------------------
# 4. Harden Nginx (Rate Limits, Security Headers, Block Exploit Paths)
# ------------------------------------------------------------------------------
echo "[4/7] Hardening Nginx..."
SERVER_TOKENS_LINE="server_tokens off;"
if grep -qE '^\s*server_tokens\s' /etc/nginx/nginx.conf 2>/dev/null; then
  SERVER_TOKENS_LINE="# server_tokens already configured in nginx.conf"
fi

cat >/etc/nginx/conf.d/restocloud-security.conf <<EOF
# Hide Nginx version
${SERVER_TOKENS_LINE}

# Rate limiting zones
limit_req_zone \$binary_remote_addr zone=rc_api:10m rate=15r/s;
limit_req_zone \$binary_remote_addr zone=rc_auth:10m rate=5r/m;
limit_conn_zone \$binary_remote_addr zone=rc_conn:10m;
EOF

# Create reusable server-level security snippet
mkdir -p /etc/nginx/snippets
cat >/etc/nginx/snippets/restocloud-hardening.conf <<'EOF'
# Browser security headers
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

client_max_body_size 25M;
limit_conn rc_conn 40;

# Immediately block Vite dev internals, PHP probes, and sensitive hidden files
location ~* (^/(@id|@fs|@vite|__vite)|__vite-browser-external|\.php$|\.(env|git|sql|bak|swp)$|/wp-login|/wp-admin) {
    return 403;
}

# Strict rate limit on login & OTP endpoints
location ~ ^/api/auth/ {
    limit_req zone=rc_auth burst=5 nodelay;
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
EOF

# Include hardening snippet in resto-cloud Nginx vhost if not already included
mkdir -p /root/nginx-backups
for SITE_FILE in /etc/nginx/sites-enabled/*; do
  if [[ -f "$SITE_FILE" ]] && grep -q "resto-cloud.com" "$SITE_FILE"; then
    if ! grep -q "restocloud-hardening.conf" "$SITE_FILE"; then
      cp "$SITE_FILE" "/root/nginx-backups/$(basename "$SITE_FILE").bak.$(date +%F_%H%M%S)"
      sed -i '0,/location \/ {/s|location / {|include snippets/restocloud-hardening.conf;\n\n    location / {|' "$SITE_FILE"
      echo "✅ Added hardening snippet to $SITE_FILE"
    fi
  fi
done

nginx -t && systemctl reload nginx

# ------------------------------------------------------------------------------
# 5. Lock Down PostgreSQL to Localhost Only
# ------------------------------------------------------------------------------
echo "[5/7] Locking down PostgreSQL to localhost..."
PG_CONF=$(find /etc/postgresql -name "postgresql.conf" 2>/dev/null | head -n 1 || true)
if [[ -n "$PG_CONF" ]]; then
  if grep -qE "^#?listen_addresses" "$PG_CONF"; then
    sed -i "s/^#*listen_addresses.*/listen_addresses = 'localhost'/" "$PG_CONF"
  else
    echo "listen_addresses = 'localhost'" >> "$PG_CONF"
  fi
  systemctl reload postgresql || systemctl restart postgresql
  echo "✅ PostgreSQL restricted to localhost ($PG_CONF)"
fi

# ------------------------------------------------------------------------------
# 6. Move RestoCloud from root to Dedicated Non-Root User (Least Privilege)
# ------------------------------------------------------------------------------
echo "[6/7] Migrating RestoCloud to non-root user '${APP_USER}'..."
if ! id -u "$APP_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "RestoCloud App User" "$APP_USER"
fi

# Stop root PM2 instance if running
if command -v pm2 >/dev/null 2>&1; then
  pm2 stop all 2>/dev/null || true
  pm2 delete all 2>/dev/null || true
  pm2 unstartup systemd 2>/dev/null || true
fi

if [[ -d "$OLD_APP_DIR" && ! -d "$NEW_APP_DIR" ]]; then
  mv "$OLD_APP_DIR" "$NEW_APP_DIR"
fi

if [[ -d "$NEW_APP_DIR" ]]; then
  chown -R "${APP_USER}:${APP_USER}" "$NEW_APP_DIR"
  if [[ -f "${NEW_APP_DIR}/.env" ]]; then
    chmod 600 "${NEW_APP_DIR}/.env"
  fi

  # Rebuild and launch as non-root user
  su - "$APP_USER" -c "cd '${NEW_APP_DIR}' && npm install --save-dev vite@^6 && npm run build && NODE_ENV=production HOST=127.0.0.1 pm2 start dist/server.cjs --name restocloud && pm2 save"
  su - "$APP_USER" -c "pm2 install pm2-logrotate" || true

  # Configure PM2 systemd startup for non-root user
  env PATH="$PATH:/usr/bin:/usr/local/bin" pm2 startup systemd -u "$APP_USER" --hp "/home/${APP_USER}" || true
  su - "$APP_USER" -c "pm2 save"
else
  echo "⚠️ App directory not found at $OLD_APP_DIR or $NEW_APP_DIR. Skipping app migration."
fi

# ------------------------------------------------------------------------------
# 7. Setup Daily Automated PostgreSQL Backups (Retention: 14 days)
# ------------------------------------------------------------------------------
echo "[7/7] Configuring daily automated PostgreSQL backups..."
mkdir -p "$BACKUP_DIR"
chown "root:${APP_USER}" "$BACKUP_DIR" 2>/dev/null || true
chmod 750 "$BACKUP_DIR"

cat >/usr/local/sbin/restocloud-backup.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/var/backups/restocloud"
DATE=$(date +%F_%H-%M)
mkdir -p "$BACKUP_DIR"
# Dump all databases cleanly as postgres user
su - postgres -c "pg_dumpall" | gzip > "${BACKUP_DIR}/restocloud_all_${DATE}.sql.gz"
chmod 600 "${BACKUP_DIR}/restocloud_all_${DATE}.sql.gz"
# Keep last 14 days
find "$BACKUP_DIR" -name "restocloud_all_*.sql.gz" -mtime +14 -delete
EOF

chmod 700 /usr/local/sbin/restocloud-backup.sh

cat >/etc/cron.d/restocloud-backup <<'EOF'
# Daily PostgreSQL backup at 03:00 AM
0 3 * * * root /usr/local/sbin/restocloud-backup.sh >/var/log/restocloud-backup.log 2>&1
EOF
chmod 644 /etc/cron.d/restocloud-backup

# Run an immediate initial backup right now
/usr/local/sbin/restocloud-backup.sh

sleep 3
echo ""
echo "============================================================"
echo "✅ RestoCloud Enterprise Hardening Complete!"
echo "============================================================"
echo "Verification:"
echo "  - App user: $(su - ${APP_USER} -c 'pm2 list --no-color' | grep restocloud || echo 'check pm2')"
echo "  - Backup created: $(ls -lh ${BACKUP_DIR} | tail -n 1)"
echo "  - Exploit block check (should be 403):"
curl -s -o /dev/null -w "    HTTP Status: %{http_code}\n" "http://127.0.0.1:3000/@id/__vite-browser-external:test"
echo "  - Fail2Ban status:"
fail2ban-client status || true
echo "============================================================"
