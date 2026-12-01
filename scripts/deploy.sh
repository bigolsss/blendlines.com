#!/usr/bin/env bash
set -e

cd /var/www/blended-lines

echo "==> Pulling latest code..."
git pull

echo "==> Installing dependencies..."
pnpm install --frozen-lockfile

echo "==> Building..."
pnpm build

echo "==> Copying static assets into standalone build..."
rm -rf .next/standalone/.next/static
rm -rf .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public

echo "==> Verifying BUILD_ID..."
echo "New BUILD_ID: $(cat .next/BUILD_ID)"

echo "==> Reloading PM2..."
set -a && source .env && set +a
pm2 restart ecosystem.config.js --update-env

echo "==> Clearing nginx cache..."
sudo rm -rf /var/cache/nginx/*
sudo systemctl reload nginx

echo "==> Done! Site is live."
pm2 show blendlines | grep -E "status|memory|uptime"
