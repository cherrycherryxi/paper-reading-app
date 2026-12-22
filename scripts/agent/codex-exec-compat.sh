#!/bin/bash
# Legacy task adapter; implementation lives in the shared user runtime.
set -euo pipefail
TARGET="${PAPER_CODEX_COMPAT_BIN:-/Users/huangnanqi/.local/bin/codex-exec-compat}"
[ -x "$TARGET" ] || { echo "paper Codex compatibility shim is unavailable: $TARGET" >&2; exit 127; }
for arg in "$@"; do
  case "$arg" in
    --dangerously-bypass-approvals-and-sandbox|--dangerously-skip-permissions|--sandbox=danger-full-access|danger-full-access)
      echo "Unsafe execution is not supported by the project adapter." >&2; exit 78 ;;
  esac
done
unset AGENT_RUNNER_ALLOW_UNSAFE
exec "$TARGET" "$@"
