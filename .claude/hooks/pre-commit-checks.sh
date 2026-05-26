#!/usr/bin/env bash
# Claude Code PreToolUse 훅.
# 모든 Bash 도구 호출 전에 실행된다. 명령이 `git commit`이면 lint -> build -> test를
# 순서대로 돌리고, 한 단계라도 실패하면 커밋을 차단(exit 2)한 뒤 실패 내용을 Claude에게
# 되돌려줘서 커밋 전에 문제를 고치게 한다.
#
# .claude/settings.json 의 hooks.PreToolUse (matcher: "Bash") 에 등록되어 있다.

set -uo pipefail

# 훅 입력은 stdin에 JSON으로 들어온다: { tool_name, tool_input: { command, ... }, ... }
INPUT="$(cat)"

# Bash 명령을 추출한다. python3는 macOS에 기본 탑재되어 있고 grep보다 견고하다.
COMMAND="$(printf '%s' "$INPUT" | python3 -c 'import sys, json
try:
    data = json.load(sys.stdin)
    print(data.get("tool_input", {}).get("command", ""))
except Exception:
    print("")
')"

# 실제 커밋만 검사한다. 그 외 명령은 모두 무시한다.
if ! printf '%s' "$COMMAND" | grep -Eq '\bgit\b.*\bcommit\b'; then
  exit 0
fi

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$PROJECT_DIR" || exit 0

run_step() {
  local label="$1"; shift
  echo "▶ pre-commit: $label 실행 중..." >&2
  if ! output="$("$@" 2>&1)"; then
    echo "✗ pre-commit: $label 실패. 커밋을 중단합니다." >&2
    echo "$output" >&2
    exit 2   # exit 코드 2는 Claude Code에서 도구 호출을 차단하고 stderr를 Claude에게 보여준다
  fi
  echo "$output" >&2
}

run_step "lint"  npm run --silent lint
run_step "build" npm run --silent build
run_step "test"  npm run --silent test

echo "✓ pre-commit: lint/build/test 모두 통과. 커밋을 진행합니다." >&2
exit 0
