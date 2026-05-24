#!/usr/bin/env bash
# Local deploy to S3 (requires AWS CLI configured)
set -euo pipefail

BUCKET="${S3_BUCKET:-saas-dashboard-bucket}"
REGION="${AWS_REGION:-us-east-1}"
BUILD_OUTPUT="${BUILD_OUTPUT:-dist/teampulse-saas/browser}"

echo "Building production bundle..."
npm run build -- --configuration production

if [[ ! -d "$BUILD_OUTPUT" ]]; then
  echo "Build output not found at $BUILD_OUTPUT" >&2
  exit 1
fi

echo "Syncing assets to s3://${BUCKET}..."
aws s3 sync "$BUILD_OUTPUT" "s3://${BUCKET}" \
  --delete \
  --exclude "index.html" \
  --cache-control "public, max-age=31536000, immutable" \
  --region "$REGION"

echo "Uploading index.html..."
aws s3 cp "${BUILD_OUTPUT}/index.html" "s3://${BUCKET}/index.html" \
  --cache-control "no-cache, no-store, must-revalidate" \
  --content-type "text/html" \
  --region "$REGION"

echo "Deploy complete: s3://${BUCKET}"
