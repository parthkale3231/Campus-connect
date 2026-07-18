#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="tpo-portal"

if ! command -v kubectl >/dev/null 2>&1; then
  echo "kubectl is not installed or not in PATH" >&2
  exit 1
fi

echo "Stopping port-forward processes..."
pkill -f "kubectl port-forward -n $NAMESPACE svc/backend 5000:5000" 2>/dev/null || true
pkill -f "kubectl port-forward -n $NAMESPACE svc/frontend 3000:3000" 2>/dev/null || true

sleep 1

echo "Deleting namespace '$NAMESPACE'..."
kubectl delete namespace "$NAMESPACE" --ignore-not-found=true

echo "Cleanup completed."
