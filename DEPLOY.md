# Deploy

The site is a static file tree with no build step. Deploying is a file copy to
S3 plus a CloudFront invalidation.

| | |
|---|---|
| Bucket | `s3://wonjyou.com/dating-profile/` |
| Live URL | https://wonjyou.com/dating-profile/ |
| CloudFront | `EQ1K46AQHXCKL` (serves `wonjyou.com` + `www.wonjyou.com`) |
| AWS profile | default (`s3-access` user, account `746540890420`) |

```sh
./deploy.sh --dry-run   # list what would upload, change nothing
./deploy.sh             # upload what changed, then invalidate
```

That is the whole thing. The rest of this file is what the script does, for
when you need to do it by hand or change how it works.

## By hand

```sh
aws s3 sync . s3://wonjyou.com/dating-profile/ \
  --exclude "*" --include "index.html" --include "styles.css" --include "script.js" \
  --cache-control "public, max-age=300"

aws s3 sync assets/ s3://wonjyou.com/dating-profile/assets/ \
  --cache-control "public, max-age=31536000, immutable"

aws cloudfront create-invalidation \
  --distribution-id EQ1K46AQHXCKL --paths "/dating-profile/*"
```

## Notes

- The two `--cache-control` values are not decoration. They match what the
  objects already in the bucket carry, and `aws s3 sync` uploads with **no**
  cache header at all unless it is told one — so omitting them silently
  strips the caching from whatever the deploy touched.
- Pages get 5 minutes so a deploy goes live on its own even if the
  invalidation is skipped. Assets get a year because they change rarely.
- Assets are cached for a year and are *not* content-hashed (`hero.jpg`, not
  `hero.a1b2c3.jpg`), so a replaced asset only reaches anyone once the
  invalidation runs.
- `node_modules/` is only used to fetch the vendored libraries into
  `assets/vendor/`. It is gitignored and must never be synced.
