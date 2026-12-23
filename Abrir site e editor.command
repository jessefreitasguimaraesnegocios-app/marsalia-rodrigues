#!/bin/zsh
cd "${0:a:h}"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
[[ -x node_modules/.bin/vite ]] || npm ci --cache .cache || exit 1
npm run dev -- --open /editor
