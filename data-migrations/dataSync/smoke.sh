#!/usr/bin/env bash
# Smoke-test a data sync image without network access: non-root, unzip present, a read-only root
# filesystem with a writable /tmp, usage output, and exit code 1 for bad arguments and failed runs.
set -euo pipefail
image=${1:?Pass an image name}
run=(timeout 45 docker run --rm --network none --read-only --tmpfs /tmp)
# Fargate only gives the non-root user a writable /tmp if the image declares it a volume
docker image inspect --format '{{json .Config.Volumes}}' "$image" | grep -F '"/tmp"'
"${run[@]}" --entrypoint /bin/sh "$image" -ec 'test "$(id -u)" != 0 && unzip -v >/dev/null && touch /tmp/sync-test && ! touch /app/x 2>/dev/null'
"${run[@]}" "$image" --help | grep -F -- '--dry-run'
# Require an application error (exit 1), never accept a timeout or a Docker failure.
for args in 'unknown' 'ror --invalid' 're3data --limit=x' 're3data --dry-run'; do
  read -r -a command <<< "$args"
  status=0
  "${run[@]}" "$image" "${command[@]}" || status=$?
  test "$status" = 1 || { echo "Expected exit 1 for '$args', got $status" >&2; exit 1; }
done
echo "Smoke test passed for $image"
