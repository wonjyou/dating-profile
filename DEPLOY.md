# Deploy

The site is a static file tree with no build step. Deploying is a file copy to
S3 plus a CloudFront invalidation.

| | |
|---|---|
| Bucket | `s3://wonjyou.com/dating-profile/` |
| Live URL | https://wonjyou.com/dating-profile/ |
| CloudFront | `EQ1K46AQHXCKL` (serves `wonjyou.com` + `www.wonjyou.com`) |
| AWS profile | default (`s3-access` user, account `746540890420`) |

## Push the changed files

```sh
aws s3 sync . s3://wonjyou.com/dating-profile/ \
  --exclude "*" --include "index.html" --include "styles.css" --include "script.js" \
  --cache-control "public, max-age=300"

aws cloudfront create-invalidation \
  --distribution-id EQ1K46AQHXCKL --paths "/dating-profile/*"
```

Run `aws s3 sync` with `--dryrun` first if you want to see what will move.

## If assets changed too

```sh
aws s3 sync assets/ s3://wonjyou.com/dating-profile/assets/
```

Images, fonts, audio and the vendored JS libraries live under `assets/` and
change rarely, so they are a separate sync rather than part of the line above.

## Notes

- `--cache-control "public, max-age=300"` matches what the existing objects
  carry. Without it, `aws s3 sync` uploads with no cache header at all.
- The 5-minute max-age means the site self-heals even if you skip the
  invalidation, but the invalidation makes the change immediate.
- `node_modules/` is only used to fetch the vendor libraries into `assets/`.
  It is gitignored and must never be synced.
