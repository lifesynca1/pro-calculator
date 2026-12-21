#!/usr/bin/env bash
# The Android and Windows apps only need the five main tool pages. Remove the SEO landing pages from their packages (they stay on the website).
set -e
while read -r f; do [ -n "$f" ] && rm -f "web/$f"; done < scripts/landing-files.txt
echo "Removed landing pages from the app package"
