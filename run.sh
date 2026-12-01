#!/bin/sh
set -eu

repo_root=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
cd "$repo_root"

mvn -f backend/pom.xml -Pfrontend clean package
exec java -jar backend/target/app-0.0.1-SNAPSHOT.jar "$@"
