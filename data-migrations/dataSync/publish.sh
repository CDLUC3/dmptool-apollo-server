#!/usr/bin/env bash
# Build, smoke-test and push the data sync image for one Apollo revision. Used by the CodeBuild
# project and by the manual script in dmptool-infrastructure.
#
# Usage: publish.sh <repository_uri> <revision> <latest_tag>
#   repository_uri  ECR repository, e.g. 123456789012.dkr.ecr.us-west-2.amazonaws.com/dmp-tool-apollo
#   revision        the Apollo commit SHA being built
#   latest_tag      the moving tag the scheduled tasks run, e.g. dataSync-latest
# Run from the Apollo repository root after `docker login` to ECR.
set -euo pipefail
uri=${1:?Pass the ECR repository URI}
revision=${2:?Pass the Apollo commit SHA}
latest=${3:?Pass the moving tag, e.g. dataSync-latest}
[[ $revision =~ ^[0-9a-f]{7,40}$ ]] || { echo "Invalid revision: $revision" >&2; exit 1; }
[[ $latest =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$ ]] || { echo "Invalid tag: $latest" >&2; exit 1; }

versioned="$uri:dataSync-${revision:0:7}"
docker buildx build --platform linux/amd64 --load -f Dockerfile.aws --target sync \
  --build-arg SOURCE_SHA="$revision" -t "$versioned" -t "$uri:$latest" .
"$(dirname "$0")/smoke.sh" "$versioned"
docker push "$versioned"
docker push "$uri:$latest"
echo "Pushed $versioned and $uri:$latest"
