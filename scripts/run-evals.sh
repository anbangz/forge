#!/usr/bin/env bash
# Runs forge's eval suite on Claude via the user's claude.ai login, bypassing the
# Fireworks model routing in ~/.claude/settings.json for this command only.
# Machine-specific: the env -u set (Fireworks), the asdf PATH strip, and KUBECONFIG
# are workarounds for this laptop's setup. Extra args pass through (--tag, --runs,
# --model ...). From the repo root: scripts/run-evals.sh --runs 1 --tag review
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
# asdf shims source ~/.asdf/lib/*.bash, which the eval sandbox cannot read
# (reads under the real $HOME are denied), so `python3` inside a run would
# exit 127 and `make test` would run zero tests. Drop .asdf from PATH for
# this command so the child resolves /usr/bin/python3 (or homebrew) instead.
PATH="$(printf '%s\n' "$PATH" | tr ':' '\n' | grep -v '/\.asdf' | paste -sd: -)"
export PATH
exec env -u ANTHROPIC_BASE_URL -u ANTHROPIC_CUSTOM_HEADERS \
  -u ANTHROPIC_DEFAULT_OPUS_MODEL -u ANTHROPIC_DEFAULT_SONNET_MODEL \
  -u ANTHROPIC_DEFAULT_HAIKU_MODEL -u ANTHROPIC_DEFAULT_FABLE_MODEL \
  -u CLAUDE_CODE_SUBAGENT_MODEL KUBECONFIG="$(mktemp)" \
  claude plugin eval . --scaffold --ablation none --trust-plugin --no-publish \
  --model claude-sonnet-5-5 --judge-model claude-sonnet-5-5 \
  --allow-tools Write Edit "Bash(python3 *)" "Bash(make *)" "Bash(git diff*)" \
                "Bash(git status*)" "Bash(git log*)" "Bash(ls *)" "Bash(mkdir *)" "Bash(mktemp *)" \
                "Bash(cat *)" "Bash(wc *)" "Bash(md5 *)" "Bash(diff *)" "Bash(grep *)" "Bash(find *)" \
                "Bash(echo *)" "Bash(head *)" "Bash(tail *)" "Bash(sort *)" "Bash(uniq *)" \
  "$@"
