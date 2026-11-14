#!/usr/bin/env bash
# Installs forge into OpenCode by symlink. Claude Code uses the local marketplace instead.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
oc="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
mkdir -p "$oc/skills" "$oc/commands"
ln -sfn "$root/skills/build"  "$oc/skills/forge-build"
ln -sfn "$root/skills/review" "$oc/skills/forge-review"
ln -sfn "$root/opencode/commands/forge-build.md"  "$oc/commands/forge-build.md"
ln -sfn "$root/opencode/commands/forge-review.md" "$oc/commands/forge-review.md"
echo "OpenCode: /forge-build and /forge-review linked to $root"
