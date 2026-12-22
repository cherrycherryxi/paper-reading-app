#!/usr/bin/env bash
# Legacy shared local nightly runner is retired. Do not source it.
echo "Retired nightly runner; see scripts/codex/README.md." >&2
return 78 2>/dev/null || exit 78
