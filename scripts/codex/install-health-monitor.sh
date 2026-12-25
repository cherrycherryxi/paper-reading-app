#!/usr/bin/env bash
# Deliberate owner installation; no production file, credential or DB access.
set -euo pipefail
[ "${1:-}" = "--install" ] || { echo "Use --install after reviewing health-monitor.py." >&2; exit 2; }
ROOT="$(cd "$(dirname "$0")" && pwd)"
LABEL=com.huangnanqi.paper-health-safe
DOMAIN="gui/$(id -u)"
DIR="$HOME/Library/Application Support/Paper Reading App/Monitoring"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
if [ -e "$PLIST" ] || launchctl print "$DOMAIN/$LABEL" >/dev/null 2>&1; then
  echo "Monitor already installed; check existing job before replacing." >&2; exit 1
fi
/usr/bin/python3 "$ROOT/health-monitor.py" --once
umask 077
mkdir -p "$DIR" "$HOME/Library/LaunchAgents"
install -m 700 "$ROOT/health-monitor.py" "$DIR/health-monitor.py"
/usr/bin/python3 - "$LABEL" "$DIR" "$PLIST" <<'PY'
import sys, plistlib
label, directory, path = sys.argv[1:]
with open(path,"xb") as f:
    plistlib.dump({"Label":label,
                   "ProgramArguments":["/usr/bin/python3",directory+"/health-monitor.py","--state-dir",directory],
                   "StartInterval":420,"RunAtLoad":True,
                   "StandardOutPath":"/dev/null","StandardErrorPath":directory+"/monitor-errors.log"},f)
PY
plutil -lint "$PLIST"
launchctl enable "$DOMAIN/$LABEL"
if ! launchctl bootstrap "$DOMAIN" "$PLIST"; then
  launchctl disable "$DOMAIN/$LABEL"
  mv "$PLIST" "$DIR/$LABEL.failed.plist"
  echo "Bootstrap failed; disabled and archived configuration." >&2; exit 1
fi
launchctl print "$DOMAIN/$LABEL" | grep -E 'state =|runs =|last exit code|program ='
