#!/bin/bash
# The recorded terminal: its own screen (:77), its own Claude settings, nothing of the owner's on it.
cd ~/w/shoot
pgrep -f "Xvfb :77" >/dev/null || (setsid nohup Xvfb :77 -screen 0 1920x1080x24 >/dev/null 2>&1 &)
sleep 1
export DISPLAY=:77 CLAUDE_CONFIG_DIR=$HOME/w/shoot/cfg
unset CLAUDECODE CLAUDE_CODE_ENTRYPOINT CLAUDE_CODE_SSE_PORT CLAUDE_CODE_SESSION_ID CLAUDE_CODE_CHILD_SESSION
export CLAUDE_CODE_OAUTH_TOKEN="$(uv run ~/creds/creds.py get passwords/claude/lifestaff-oauth-token 2>/dev/null)"
tmux -L shoot -f /dev/null new-session -d -s s -x 118 -y 32 "cd ice-floe && claude --dangerously-skip-permissions; bash"
tmux -L shoot set -g status off
(setsid nohup xterm -fa "DejaVu Sans Mono" -fs 19 -bg '#15130f' -fg '#f3ead8' -bw 24 -geometry 118x32+0+0 -e "tmux -L shoot attach -t s" >/dev/null 2>&1 &)
