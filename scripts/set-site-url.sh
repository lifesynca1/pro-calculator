#!/usr/bin/env bash
# Puts your website address into the pages, sitemap, robots.txt and app code.
# Override with a repository variable SITE_URL (Settings > Secrets and variables > Actions > Variables) if you use a custom domain.
set -e
URL="$SITE_URL_VAR"
if [ -z "$URL" ]; then
  OWNER=$(echo "$GITHUB_REPOSITORY_OWNER" | tr 'A-Z' 'a-z')
  REPO="${GITHUB_REPOSITORY#*/}"
  if [ "$(echo "$REPO" | tr 'A-Z' 'a-z')" = "$OWNER.github.io" ]; then URL="https://$OWNER.github.io/"; else URL="https://$OWNER.github.io/$REPO/"; fi
fi
case "$URL" in */) ;; *) URL="$URL/";; esac
find web -type f \( -name '*.html' -o -name '*.xml' -o -name '*.txt' -o -name '*.js' -o -name '*.json' -o -name '*.webmanifest' \) -exec sed -i "s|__SITE_URL__|$URL|g" {} +
RATES="${RATES_URL_VAR:-https://raw.githubusercontent.com/${GITHUB_REPOSITORY}/data/official-rates.json}"
find web -type f \( -name '*.js' -o -name '*.html' \) -exec sed -i "s|__RATES_URL__|$RATES|g" {} +
echo "Website address set to $URL"
echo "Official rates file: $RATES"
