#!/bin/sh
# Share the app on a public https test link (Cloudflare Quick Tunnel, no account).
# Usage: scripts/share.sh          start tunnel, restart server with PUBLIC_ORIGIN, keep Mac awake
#        scripts/share.sh --stop   stop tunnel and caffeinate (server keeps running on localhost)
cd "$(dirname "$0")/.." || exit 1
mkdir -p .shots
if [ "$1" = "--stop" ]; then
  [ -f .shots/tunnel.pid ] && kill "$(cat .shots/tunnel.pid)" 2>/dev/null
  [ -f .shots/caffeinate.pid ] && kill "$(cat .shots/caffeinate.pid)" 2>/dev/null
  pkill -f "cloudflared tunnel --no-autoupdate --url http://localhost:3100" 2>/dev/null
  rm -f .shots/tunnel.pid .shots/caffeinate.pid
  echo "Tunnel and caffeinate stopped. Server still runs on http://localhost:3100 (link is now dead)."
  exit 0
fi
command -v cloudflared >/dev/null || { echo "cloudflared missing: brew install cloudflared"; exit 1; }
"$0" --stop >/dev/null 2>&1
: > .shots/tunnel.log
nohup cloudflared tunnel --no-autoupdate --url http://localhost:3100 > .shots/tunnel.log 2>&1 &
echo $! > .shots/tunnel.pid
URL=""
for i in $(seq 1 40); do
  URL=$(grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' .shots/tunnel.log | head -1)
  [ -n "$URL" ] && break
  sleep 1
done
[ -n "$URL" ] || { echo "No tunnel URL after 40 s, see .shots/tunnel.log"; exit 1; }
lsof -ti:3100 | xargs kill 2>/dev/null
sleep 1
PUBLIC_ORIGIN="$URL" nohup npm run start -- -p 3100 > .shots/server.log 2>&1 &
sleep 4
SPID=$(lsof -ti:3100 | head -1)
nohup caffeinate -i -w "$SPID" >/dev/null 2>&1 &
echo $! > .shots/caffeinate.pid
echo "Public URL: $URL"
echo "tunnel pid $(cat .shots/tunnel.pid), server pid $SPID, caffeinate pid $(cat .shots/caffeinate.pid)"
