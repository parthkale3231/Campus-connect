# Kubernetes deployment

Apply the manifests from this folder with:

```bash
kubectl apply -f k8s/
```

This creates:
- MongoDB deployment and service
- Backend deployment and service
- Frontend deployment and service
- ConfigMap and Secret for non-sensitive and sensitive environment values
- A one-time seed job that initializes sample admin, company, and student data

If you want to use images from the Dockerfiles, build them first and make them available to your cluster:

```bash
docker build -t tpo-backend:latest ./backend
docker build -t tpo-frontend:latest ./frontend
```

For a local cluster such as kind or Minikube, load them into the cluster runtime as well:

```bash
kind load docker-image tpo-backend:latest tpo-frontend:latest
# or
minikube image load tpo-backend:latest
minikube image load tpo-frontend:latest
```

Then apply the manifests:

```bash
kubectl apply -f k8s/
```
