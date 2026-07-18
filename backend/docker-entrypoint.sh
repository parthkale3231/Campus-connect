#!/bin/sh
set -eu

echo "[docker-entrypoint] Waiting for MongoDB..."
until node -e "const mongoose=require('mongoose'); mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongo:27017/tpo_portal').then(()=>process.exit(0)).catch(()=>process.exit(1));" >/dev/null 2>&1; do
  echo "[docker-entrypoint] MongoDB not ready yet; retrying in 2s..."
  sleep 2
done

echo "[docker-entrypoint] Running seed scripts..."
node seed_admin.js
node seed_company.js
node seed_students.js

echo "[docker-entrypoint] Starting backend server..."
exec npm start
