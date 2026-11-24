#!/usr/bin/env bash
# Installs forge into OpenCode by symlink. Claude Code uses the local marketplace instead.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
oc="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
mkdir -p "$oc/skills" "$oc/commands"
link() {
  # ln -sfn would nest the link inside a pre-existing real directory; refuse instead.
  if [ -e "$2" ] && [ ! -L "$2" ]; then
    echo "skip: $2 exists and is not a symlink — remove it and re-run" >&2
    return
  fi
  ln -sfn "$1" "$2"
}
for s in build review dream; do
  link "$root/skills/$s" "$oc/skills/forge-$s"
  link "$root/opencode/commands/forge-$s.md" "$oc/commands/forge-$s.md"
done
echo "OpenCode: /forge-build, /forge-review, /forge-dream linked to $root"
