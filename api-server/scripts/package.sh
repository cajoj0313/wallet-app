#!/usr/bin/env zsh
set -e

source ~/.zshrc >/dev/null 2>&1 || true

export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"

cd "$(dirname "$0")/.."

echo "[package] JAVA_HOME=$JAVA_HOME"
java -version
mvn -q test
mvn -q -DskipTests package
echo "[package] build success"
