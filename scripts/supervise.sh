#!/bin/bash
# Keeps the app and the public tunnel alive; restarts either if it dies. Tunnel URL is written to /tmp/tunnel.url
cd ~/misebook
( while true; do bash scripts/start.sh >> /tmp/next.log 2>&1; sleep 2; done ) &
( while true; do
    ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=15 -o ServerAliveCountMax=2 -o ExitOnForwardFailure=yes -R 80:localhost:3000 nokey@localhost.run 2>&1 | sed -u 's/\x1b\[[0-9;]*[mK]//g' | while read -r l; do u=$(echo "$l" | grep -o 'https://[a-z0-9.]*lhr\.life' | head -1); [ -n "$u" ] && echo "$u" > /tmp/tunnel.url; done
    sleep 3; done ) &
wait
