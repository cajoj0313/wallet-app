#!/usr/bin/env zsh
set -e

source ~/.zshrc >/dev/null 2>&1 || true

export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"

cd "$(dirname "$0")/.."

if [ ! -f target/api-server-0.0.1-SNAPSHOT.jar ]; then
  echo "[run-jar] jar not found, run scripts/package.sh first"
  exit 1
fi

java -jar target/api-server-0.0.1-SNAPSHOT.jar
