#!/usr/bin/env bash
set -euo pipefail

# Consumers read both the declarations and the API metadata at the package root.
archive=${1:?expected an archive path}
mkdir -p .sergeant/release
stage=$(mktemp -d .sergeant/release/stage.XXXXXX)
sed 's|definitions/wow-forever.d.luau|wow-forever.d.luau|' woof.toml > "$stage/woof.toml"
cp LICENSE README.md CHANGELOG.md "$stage/"
files=(wow-forever.d.luau api-shapes.json luau-lsp.settings.json report.json coverage.json COVERAGE.md)
for file in "${files[@]}"; do
  cp "definitions/$file" "$stage/"
done
mkdir -p "$(dirname "$archive")"
woof pack --manifest-dir "$stage" --out "$archive" \
  --include api-shapes.json --include luau-lsp.settings.json \
  --include report.json --include coverage.json --include COVERAGE.md \
  --include LICENSE --include README.md --include CHANGELOG.md
reader=(unzip -p)
if [[ -n ${WINDIR:-} ]] && ! command -v unzip >/dev/null; then
  reader=("$WINDIR/System32/tar.exe" -xOf) # Use Windows bsdtar, not Git Bash's GNU tar.
fi
"${reader[@]}" "$archive" woof.toml | grep -Fx 'definitions = ["wow-forever.d.luau"]'
for file in "${files[@]}"; do
  "${reader[@]}" "$archive" "$file" | cmp - "$stage/$file"
done
