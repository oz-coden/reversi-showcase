#!/usr/bin/env bash
# Compile into a fresh directory so stale classes cannot enter the distribution.
set -euo pipefail
cd "$(dirname "$0")"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

package=com.github.oz_coden.reversi_game_sample
artifact=JavaSimpleReversi.jar
javac -encoding UTF-8 -Xlint:all -Werror -d "$work/classes" src/com/github/oz_coden/reversi_game_sample/*.java
jar --create --file "$work/$artifact" --manifest src/META-INF/MANIFEST.MF -C "$work/classes" .

# Exercise the packaged application, keeping test classes outside the JAR.
javac -encoding UTF-8 -Xlint:all -Werror -cp "$work/$artifact" -d "$work/tests" test/*.java
classpath="$work/$artifact:$work/tests"
java -cp "$classpath" "$package.GameTest"
java -cp "$classpath" "$package.SwingTest"
mv "$work/$artifact" "$artifact"
