#!/bin/sh
# Run from any directory with Flutter on PATH. Only the temporary package needs a pubspec.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/skelecho-check.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir "$work/lib" "$work/test"
cp "$root/.agents/skills/skelecho/assets/skelecho.dart" "$work/lib/"
cp "$root/tools/test-flutter.dart" "$work/test/skelecho_test.dart"
cd "$work"
cat > pubspec.yaml <<'YAML'
name: skelecho_check
publish_to: none
environment:
  sdk: '>=3.3.0 <4.0.0'
dependencies:
  flutter:
    sdk: flutter
dev_dependencies:
  flutter_test:
    sdk: flutter
YAML
flutter pub get
flutter analyze --no-pub
flutter test --no-pub --reporter expanded
