#!/bin/sh
# Reset the demo DB and restart the already-built production server on 3100 (log in .shots/server.log).
cd "$(dirname "$0")/.."
lsof -ti:3100 | xargs kill 2>/dev/null
sleep 1
npm run db:reset >/dev/null 2>&1 || exit 1
mkdir -p .shots
nohup npm run start -- -p 3100 > .shots/server.log 2>&1 &
sleep 4
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3100/
