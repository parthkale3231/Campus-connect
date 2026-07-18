# Jenkins pipeline

This repository includes a basic Jenkins pipeline at .jenkins/Jenkinsfile.

It will:
1. Checkout the repository
2. Build the backend and frontend Docker images
3. Load them into a kind cluster when available
4. Apply the Kubernetes manifests under k8s/
5. Show the resulting pods and services

Create a Jenkins job of type "Pipeline" and point it at this repository.
