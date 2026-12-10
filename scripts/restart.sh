#!/bin/sh
# Rebuild and restart the production server on port 3100 (logs to .shots/server.log).
cd "$(dirname "$0")/.."
lsof -ti:3100 | xargs kill 2>/dev/null
npm run build >/dev/null 2>&1 || { npm run build; exit 1; }
nohup npm run start -- -p 3100 > .shots/server.log 2>&1 &
sleep 4
lsof -ti:3100
