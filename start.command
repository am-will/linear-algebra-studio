#!/bin/bash
# Double-click (macOS) or run ./start.command to open Linear Algebra Studio with video playback.
cd "$(dirname "$0")"
( sleep 1; open "http://localhost:8000/index.html" 2>/dev/null || xdg-open "http://localhost:8000/index.html" ) &
python3 -m http.server 8000
