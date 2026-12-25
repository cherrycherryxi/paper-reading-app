#!/usr/bin/env bash
# Explicit owner release only. Never advances feature/agent or deploys a floating ref.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
PROD="$HOME/CursorProjects/paper-reading-app-prod"
REMOTE=origin
LOCK_PARENT="$HOME/Library/Application Support/Paper Reading App"
YES=0
MODE=release
EXPECTED=""
die() { echo "发布停止：$*" >&2; exit 1; }
for arg in "$@"; do
  case "$arg" in
    --yes|-y) YES=1;;
    --prepare-notes) MODE=prepare;;
    --from-main) MODE=recover;;
    --expected-sha=*) EXPECTED="${arg#*=}";;
    *) die "用法：$0 --expected-sha=<完整 SHA> [--prepare-notes|--from-main] [--yes]";;
  esac
done
[[ "$EXPECTED" =~ ^[a-f0-9]{40}$ ]] || die "必须明确提供已审查版本的完整 SHA"
[ -z "$(git status --porcelain)" ] || die "当前检出有改动"
git fetch "$REMOTE" +refs/heads/feature/agent:refs/remotes/origin/feature/agent +refs/heads/main:refs/remotes/origin/main
BASE="$(git rev-parse origin/main)"
TARGET="$(git rev-parse origin/feature/agent)"
if [ "$MODE" = recover ]; then TARGET="$BASE"; fi
[ "$EXPECTED" = "$TARGET" ] || die "目标已变化，重新核对版本"
[ "$(git rev-parse HEAD)" = "$TARGET" ] || die "请使用目标 SHA 的干净独立检出"
git merge-base --is-ancestor "$BASE" "$TARGET" || die "main 不是目标祖先"
if [ "$MODE" = prepare ]; then
  [ "$BASE" != "$TARGET" ] || die "无待发布提交"
  NOTES="docs/releases/$(date +%F)-${TARGET:0:8}.md"
  [ ! -e "$NOTES" ] || die "说明已存在"
  scripts/codex/release-hook.sh "$BASE" "$TARGET" "$NOTES"
  echo "说明已生成：${NOTES}；请单独提交 PR 到 feature/agent，合并并通过 CI 后核对新的 SHA。未推送、未部署。"
  exit 0
fi
mkdir -p "$LOCK_PARENT"
LOCK="$LOCK_PARENT/release.lock"
mkdir "$LOCK" 2>/dev/null || die "已有发布锁；核实之前发布状态后再处理"
trap 'rmdir "$LOCK"' EXIT
[ "$(git -C "$PROD" branch --show-current)" = main ] || die "Prod 非 main"
[ -z "$(git -C "$PROD" status --porcelain)" ] || die "Prod 存在未提交改动"
CURRENT="$(git -C "$PROD" rev-parse HEAD)"
git merge-base --is-ancestor "$CURRENT" "$TARGET" || die "Prod 无法安全快进"
if [ "$MODE" = release ]; then
  [ "$CURRENT" = "$BASE" ] || die "Prod 和远端 main 不一致；先排查或使用 --from-main 恢复"
  [ "$BASE" != "$TARGET" ] || { echo "已是当前版本，无发布动作。"; exit 0; }
  # A reviewed release-note PR must cover the exact code tree, excluding release notes.
  NOTES_OK=0
  while IFS= read -r note; do
    [ -n "$note" ] || continue
    # Portable BSD/GNU extraction (backticks are literal).
    NOTE_TARGET="$(python3 -c 'import re,sys; m=re.search(r"^> 版本提交：\x60([a-f0-9]{40})\x60",open(sys.argv[1]).read(),re.M); print(m.group(1) if m else "")' "$note")"
    [ -n "$NOTE_TARGET" ] || continue
    grep -Fq "上一版本：\`$BASE\`" "$note" || continue
    git merge-base --is-ancestor "$BASE" "$NOTE_TARGET" || continue
    git merge-base --is-ancestor "$NOTE_TARGET" "$TARGET" || continue
    git diff --quiet "$NOTE_TARGET" "$TARGET" -- . ':(exclude)docs/releases/**' || continue
    NOTES_OK=1; break
  done < <(git diff --name-only --diff-filter=A "$BASE" "$TARGET" -- docs/releases/)
  [ "$NOTES_OK" = 1 ] || die "缺少覆盖当前代码的已合并发布说明；先 --prepare-notes"
fi
echo "准备发布 $CURRENT -> $TARGET"
if [ "$YES" != 1 ]; then
  read -r -p "确认发布此 SHA？[y/N] " answer
  case "$answer" in y|Y|yes|YES) ;; *) echo "已取消"; exit 0;; esac
fi
.venv/bin/python -m pytest tests/ -v
node --test tests/frontend/*.test.js
[ -z "$(git status --porcelain)" ] || die "测试修改了当前检出"
[ "$(git rev-parse HEAD)" = "$TARGET" ] || die "测试期间检出版本变化"
# Recheck remote pointers after tests; use immutable SHA rather than a branch name.
git fetch "$REMOTE" +refs/heads/feature/agent:refs/remotes/origin/feature/agent +refs/heads/main:refs/remotes/origin/main
[ "$(git rev-parse origin/main)" = "$BASE" ] || die "main 已变化"
if [ "$MODE" = release ]; then
  [ "$(git rev-parse origin/feature/agent)" = "$TARGET" ] || die "feature/agent 已变化"
  ALLOW_MAIN_PUSH=1 git push "$REMOTE" "$TARGET:refs/heads/main"
fi
git -C "$PROD" fetch origin main
[ "$(git -C "$PROD" rev-parse FETCH_HEAD)" = "$TARGET" ] || die "实际 main 与已批准 SHA 不符"
[ "$(git -C "$PROD" rev-parse HEAD)" = "$CURRENT" ] || die "Prod 已变化"
[ -z "$(git -C "$PROD" status --porcelain)" ] || die "Prod 存在新改动"
git -C "$PROD" merge --ff-only "$TARGET"
[ "$(git -C "$PROD" rev-parse HEAD)" = "$TARGET" ] || die "Prod SHA 不符"
# MCP must be ready before backend starts.
launchctl kickstart -k "gui/$(id -u)/com.huangnanqi.paper-mcp-prod"
for i in {1..15}; do
  if python3 -c 'import socket; socket.create_connection(("127.0.0.1",8798),2).close()'; then break; fi
  [ "$i" != 15 ] || die "MCP 未就绪"
  sleep 1
done
launchctl kickstart -k "gui/$(id -u)/com.huangnanqi.paper-backend-prod"
check_served() {
  local base="$1" i tmp
  tmp="$(mktemp -d)"
  for i in {1..15}; do
    if curl -fsS --max-time 10 "$base/api/health" | python3 -c 'import json,sys; sys.exit(json.load(sys.stdin).get("ok") is not True)' &&
       curl -fsS --max-time 10 "$base/app" -o "$tmp/app" &&
       python3 scripts/codex/verify-release-assets.py "$base" "$PROD" "$tmp/app"; then
      rm -rf "$tmp"; return 0
    fi
    sleep 1
  done
  rm -rf "$tmp"; return 1
}
check_served http://127.0.0.1:8790 || die "本地健康/资源校验失败；保留现场，人工处理"
check_served https://read.readjot.com || die "公网健康/资源校验失败；保留现场，人工处理"
echo "生产发布验证完成：$TARGET"
