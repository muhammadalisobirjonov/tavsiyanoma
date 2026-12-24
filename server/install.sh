#!/usr/bin/env bash
# Horeca Black'ni toza Ubuntu 24.04 serverga o'rnatadi yoki yangilaydi.
# Ishlatish (root): bash install.sh domen.uz
set -euo pipefail
DOMAIN="${1:-}"; NODE=v22.24.0; BRANCH="${BRANCH:-claude/login-baza}"
REPO=https://github.com/muhammadalisobirjonov/tavsiyanoma
[ "$(id -u)" = 0 ] || { echo "root sifatida ishga tushiring"; exit 1; }
[[ "$DOMAIN" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)+$ ]] || { echo "Domenni yozing: bash install.sh domen.uz"; exit 1; }

# 80/443 portni boshqa dastur egallagan bo'lsa, unga tegmasdan to'xtaymiz
BUSY=$(ss -Hltnp '( sport = :80 or sport = :443 )' | grep -v '"caddy"' || true)
[ -z "$BUSY" ] || { echo "80 yoki 443 port band, hech narsa o'zgartirilmadi:"; echo "$BUSY"; exit 1; }

export DEBIAN_FRONTEND=noninteractive
apt-get -o DPkg::Lock::Timeout=300 update -q; apt-get -o DPkg::Lock::Timeout=300 install -yq caddy git curl xz-utils ufw

case "$(uname -m)" in x86_64) A=x64;; aarch64) A=arm64;; *) echo "Protsessor mos emas"; exit 1;; esac
if [ "$(/opt/node/bin/node -v 2>/dev/null || true)" != "$NODE" ]; then
  T=$(mktemp -d); F="node-$NODE-linux-$A.tar.xz"
  curl -fsSL -o "$T/$F" "https://nodejs.org/dist/$NODE/$F"
  curl -fsSL "https://nodejs.org/dist/$NODE/SHASUMS256.txt" | grep " $F\$" > "$T/sum"
  (cd "$T" && sha256sum -c sum)
  rm -rf /opt/node; mkdir -p /opt/node; tar -xJf "$T/$F" -C /opt/node --strip-components=1; rm -rf "$T"
fi

T=$(mktemp -d); git clone -q --depth 1 -b "$BRANCH" "$REPO" "$T/r"
rm -rf /opt/horeca.new; cp -r "$T/r/server" /opt/horeca.new; rm -rf "$T" /opt/horeca; mv /opt/horeca.new /opt/horeca
chown -R root:root /opt/horeca; chmod -R u=rwX,go=rX /opt/horeca

id horeca >/dev/null 2>&1 || useradd --system --home /var/lib/horeca --shell /usr/sbin/nologin horeca
install -d -o horeca -g horeca -m 700 /var/lib/horeca /var/lib/horeca/zaxira

cat > /etc/systemd/system/horeca.service <<U
[Unit]
Description=Horeca Black
After=network.target
[Service]
User=horeca
Environment=DB=/var/lib/horeca/horeca.db SECURE=1 PROXY=1 PORT=8080 HOST=127.0.0.1
ExecStart=/opt/node/bin/node --no-warnings /opt/horeca/server.js
Restart=always
UMask=0077
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/horeca
[Install]
WantedBy=multi-user.target
U
cat > /etc/systemd/system/horeca-zaxira.service <<U
[Unit]
Description=Horeca Black kunlik zaxira
[Service]
Type=oneshot
User=horeca
UMask=0077
Environment=DB=/var/lib/horeca/horeca.db OUT=/var/lib/horeca/zaxira
ExecStart=/opt/node/bin/node --no-warnings /opt/horeca/backup.js
U
cat > /etc/systemd/system/horeca-zaxira.timer <<U
[Unit]
Description=Horeca Black kunlik zaxira
[Timer]
OnCalendar=*-*-* 22:00:00 UTC
Persistent=true
[Install]
WantedBy=timers.target
U
printf '%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:8080\n}\nwww.%s {\n\tredir https://%s{uri} permanent\n}\n' "$DOMAIN" "$DOMAIN" "$DOMAIN" > /etc/caddy/Caddyfile

# SSH boshqa portda bo'lishi mumkin: ishlab turgan portlarning hammasini ochiq qoldiramiz
for p in 22 $(sshd -T 2>/dev/null | awk '$1=="port"{print $2}') $(ss -Hltnp | awk '/"sshd"/{sub(/.*:/,"",$4);print $4}') $(set -- ${SSH_CONNECTION:-}; echo "${4:-}"); do ufw allow "$p/tcp" >/dev/null; done
ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw --force enable >/dev/null
systemctl daemon-reload; systemctl enable -q horeca horeca-zaxira.timer caddy
systemctl restart horeca horeca-zaxira.timer caddy; sleep 2; systemctl is-active horeca caddy

cat <<M

Tayyor: https://$DOMAIN
Birinchi marta o'rnatgan bo'lsangiz, o'zingizga kirish oching (telefon va ismni almashtiring, parol so'raladi):

  sudo -u horeca env DB=/var/lib/horeca/horeca.db /opt/node/bin/node --no-warnings /opt/horeca/server.js owner +998901234567 "Ism"
M
