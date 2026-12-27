#!/bin/bash
# type a line into the recorded terminal the way a person does, then Return
while IFS= read -r -n1 c; do [ -n "$c" ] && tmux -L shoot send-keys -t s -l -- "$c"; sleep 0.0$((RANDOM%4+2)); done <<<"$1"
sleep 1; tmux -L shoot send-keys -t s Enter
