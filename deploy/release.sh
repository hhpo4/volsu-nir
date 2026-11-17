#!/usr/bin/env bash
set -euo pipefail

revision=${1:?Pass source SHA}
[[ "$revision" =~ ^[a-f0-9]{40}$ ]] || exit 2
: "${VITRINA_URL:?Set public HTTPS URL}"
root=/opt/volsu-vitrina
release="$root/releases/$revision"
cd "$release"
exec 9>"$root/deploy.lock"
flock -n 9 || { echo 'Another deployment is running.' >&2; exit 1; }

sha256sum -c image.tar.gz.sha256
docker load -i image.tar.gz
image="volsu-vitrina:$revision"
actual=$(docker image inspect "$image" --format '{{index .Config.Labels "org.opencontainers.image.revision"}}')
test "$actual" = "$revision"

previous=
if [[ -f "$root/.deployed-revision" ]]; then
  previous=$(cat "$root/.deployed-revision")
  [[ "$previous" =~ ^[a-f0-9]{40}$ ]] || exit 2
fi

rollback() {
  result=$?
  trap - EXIT
  if [[ $result -ne 0 ]]; then
    if [[ -n "$previous" ]]; then
      echo "Restoring $previous" >&2
      VITRINA_REVISION="$previous" docker compose -f "$root/releases/$previous/compose.yml" up -d --wait --wait-timeout 90 >&2 || echo 'Rollback failed; inspect containers.' >&2
    else
      VITRINA_REVISION="$revision" docker compose -f compose.yml down >&2 || true
    fi
  fi
  exit "$result"
}
trap rollback EXIT

export VITRINA_REVISION="$revision"
docker compose -f compose.yml up -d --wait --wait-timeout 90
container=$(docker compose -f compose.yml ps -q web)
test "$(docker inspect "$container" --format '{{.Image}}')" = "$(docker image inspect "$image" --format '{{.Id}}')"
docker exec -i -e SOURCE_REVISION="$revision" -e VITRINA_URL="${VITRINA_URL:?Set public HTTPS URL}" \
  "$container" node --input-type=module < smoke.mjs
printf '%s\n' "$revision" > "$root/.deployed-revision.next"
mv "$root/.deployed-revision.next" "$root/.deployed-revision"
trap - EXIT
echo "Deployed $revision"
