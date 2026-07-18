#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
K8S_DIR="$ROOT_DIR/k8s"
NAMESPACE="tpo-portal"
MODE="deploy"
AUTO_FORWARD=0

if [[ $# -gt 0 ]]; then
  case "$1" in
    port-forward)
      MODE="port-forward"
      AUTO_FORWARD=1
      ;;
    deploy-and-forward)
      MODE="deploy"
      AUTO_FORWARD=1
      ;;
    deploy)
      MODE="deploy"
      ;;
    *)
      echo "Usage: bash deploy-k8s.sh [deploy|deploy-and-forward|port-forward]" >&2
      exit 1
      ;;
  esac
fi

if ! command -v kubectl >/dev/null 2>&1; then
  echo "kubectl is not installed or not in PATH" >&2
  exit 1
fi

cd "$ROOT_DIR"

wait_for_service() {
  local service_name="$1"
  echo "Waiting for service '$service_name' to exist..."
  until kubectl get svc "$service_name" -n "$NAMESPACE" >/dev/null 2>&1; do
    sleep 2
  done
}

start_port_forward() {
  echo "Starting port-forward for backend and frontend..."

  if pgrep -f "kubectl port-forward -n $NAMESPACE svc/backend 5000:5000" >/dev/null 2>&1; then
    echo "Backend port-forward already running"
  else
    (
      while true; do
        kubectl port-forward -n "$NAMESPACE" svc/backend 5000:5000 >/tmp/tpo-backend-port-forward.log 2>&1 || true
        echo "Backend port-forward exited; retrying in 3s..." >> /tmp/tpo-backend-port-forward.log
        sleep 3
      done
    ) &
  fi

  if pgrep -f "kubectl port-forward -n $NAMESPACE svc/frontend 3000:3000" >/dev/null 2>&1; then
    echo "Frontend port-forward already running"
  else
    (
      while true; do
        kubectl port-forward -n "$NAMESPACE" svc/frontend 3000:3000 >/tmp/tpo-frontend-port-forward.log 2>&1 || true
        echo "Frontend port-forward exited; retrying in 3s..." >> /tmp/tpo-frontend-port-forward.log
        sleep 3
      done
    ) &
  fi

  echo "Backend forwarded to http://localhost:5000"
  echo "Frontend forwarded to http://localhost:3000"
  echo "Logs saved in /tmp/tpo-backend-port-forward.log and /tmp/tpo-frontend-port-forward.log"
  echo "To stop them, run:"
  echo "  pkill -f 'kubectl port-forward -n $NAMESPACE svc/backend 5000:5000'"
  echo "  pkill -f 'kubectl port-forward -n $NAMESPACE svc/frontend 3000:3000'"
}

if [[ "$MODE" == "port-forward" ]]; then
  wait_for_service backend
  wait_for_service frontend
  start_port_forward
  exit 0
fi

echo "[1/5] Creating namespace..."
kubectl apply -f "$K8S_DIR/namespace.yaml"

echo "[2/5] Applying ConfigMap and Secret..."
kubectl apply -f "$K8S_DIR/configmap.yaml"

echo "[3/5] Applying core services..."
kubectl apply -f "$K8S_DIR/mongo-deployment.yaml"
kubectl apply -f "$K8S_DIR/backend-deployment.yaml"
kubectl apply -f "$K8S_DIR/frontend-deployment.yaml"

echo "[4/5] Applying ingress..."
kubectl apply -f "$K8S_DIR/ingress.yaml"

echo "[5/5] Applying seed job..."
kubectl apply -f "$K8S_DIR/seed-job.yaml"

echo "Waiting for MongoDB pod to be ready..."
kubectl wait --namespace "$NAMESPACE" --for=condition=available deployment/mongo --timeout=300s || true

echo "Waiting for backend pod to be ready..."
kubectl wait --namespace "$NAMESPACE" --for=condition=available deployment/backend --timeout=300s || true

echo "Waiting for frontend pod to be ready..."
kubectl wait --namespace "$NAMESPACE" --for=condition=available deployment/frontend --timeout=300s || true

if [[ "$AUTO_FORWARD" == "1" ]]; then
  wait_for_service backend
  wait_for_service frontend
  start_port_forward
fi

echo "Deployment completed."
echo "Use the following commands to inspect resources:"
echo "  kubectl get pods -n $NAMESPACE"
echo "  kubectl get svc -n $NAMESPACE"
echo "  kubectl get ingress -n $NAMESPACE"
echo "  kubectl logs job/seed-data -n $NAMESPACE"
if [[ "$AUTO_FORWARD" == "0" ]]; then
  echo "To start port-forwarding, run:"
  echo "  bash deploy-k8s.sh port-forward"
fi
