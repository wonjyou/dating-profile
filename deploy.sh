#!/usr/bin/env bash
#
# Ships the site to S3 and clears the CloudFront cache in front of it.
# See DEPLOY.md for what lives where.
#
# Usage:
#   ./deploy.sh              upload what changed, then invalidate
#   ./deploy.sh --dry-run    list what would upload, change nothing
#   ./deploy.sh --wait       block until the invalidation finishes

set -euo pipefail

BUCKET="s3://wonjyou.com/dating-profile"
DISTRIBUTION="EQ1K46AQHXCKL"
URL="https://wonjyou.com/dating-profile/"

# The page files are re-fetched every 5 minutes so a deploy goes live on its
# own; the assets are cached for a year because they change rarely. Both
# values match what the objects already in the bucket carry -- `aws s3 sync`
# uploads with no cache header at all unless it is told one, so leaving these
# off would silently strip the caching from whatever the deploy touched.
PAGE_CACHE="public, max-age=300"
ASSET_CACHE="public, max-age=31536000, immutable"

DRY_RUN=""
WAIT=0

while [ $# -gt 0 ]; do
  case "$1" in
    -n|--dry-run) DRY_RUN="--dryrun" ;;
    -w|--wait)    WAIT=1 ;;
    -h|--help)    sed -n '3,9p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *)            echo "unknown option: $1 (try --help)" >&2; exit 2 ;;
  esac
  shift
done

cd "$(dirname "$0")"

command -v aws >/dev/null || { echo "aws CLI not found" >&2; exit 1; }
aws sts get-caller-identity >/dev/null || { echo "AWS credentials are not working" >&2; exit 1; }

# Not fatal: deploying uncommitted work is sometimes deliberate. But it should
# never happen by accident, so say so.
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  echo "note: working tree has uncommitted changes -- deploying them anyway"
fi

echo "==> pages -> $BUCKET"
aws s3 sync . "$BUCKET/" \
  --exclude "*" \
  --include "index.html" --include "styles.css" --include "script.js" \
  --cache-control "$PAGE_CACHE" $DRY_RUN

echo "==> assets -> $BUCKET/assets"
aws s3 sync assets/ "$BUCKET/assets/" \
  --cache-control "$ASSET_CACHE" $DRY_RUN

if [ -n "$DRY_RUN" ]; then
  echo "==> dry run, skipping the CloudFront invalidation"
  exit 0
fi

# Assets are cached for a year and are not content-hashed, so a replaced file
# only reaches anyone once this has run.
echo "==> invalidating /dating-profile/* on $DISTRIBUTION"
INVALIDATION=$(aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION" \
  --paths "/dating-profile/*" \
  --query "Invalidation.Id" --output text)
echo "    $INVALIDATION"

if [ "$WAIT" -eq 1 ]; then
  echo "==> waiting for it to complete"
  aws cloudfront wait invalidation-completed \
    --distribution-id "$DISTRIBUTION" --id "$INVALIDATION"
fi

echo "==> live at $URL"
