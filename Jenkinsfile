pipeline {
  agent any

  environment {
    DOCKER_BUILDKIT = '1'
    NAMESPACE = 'tpo-portal'
    BACKEND_IMAGE = 'front_backend_tpo_portal-backend:latest'
    FRONTEND_IMAGE = 'front_backend_tpo_portal-frontend:latest'
    GITHUB_REPO = 'https://github.com/parthkale3231/Campus-connect.git'
    BRANCH_NAME = 'main'
    KUBE_CONFIG = '/home/ubuntu/.kube/config'
  }

  stages {
    stage('Checkout from GitHub') {
      steps {
        git branch: env.BRANCH_NAME, url: env.GITHUB_REPO
      }
    }

    stage('Verify Tooling on EC2') {
      steps {
        sh '''
          echo "Checking Docker..."
          docker --version || true
          echo "Checking kubectl..."
          kubectl version --client || true
          echo "Checking kind..."
          kind version || true
          echo "Checking kubeconfig..."
          ls -la ${KUBE_CONFIG} 2>/dev/null || true
        '''
      }
    }

    stage('Install Tooling on EC2') {
      steps {
        sh '''
          set -e
          if ! command -v docker >/dev/null 2>&1; then
            echo "Installing Docker..."
            sudo apt-get update -y
            sudo apt-get install -y ca-certificates curl gnupg lsb-release
            sudo install -m 0755 -d /etc/apt/keyrings
            curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
            echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
            sudo apt-get update -y
            sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
            sudo systemctl enable docker
            sudo systemctl start docker
            sudo usermod -aG docker $USER || true
          fi

          if ! command -v kubectl >/dev/null 2>&1; then
            echo "Installing kubectl..."
            curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
            chmod +x kubectl
            sudo mv kubectl /usr/local/bin/kubectl
          fi

          if ! command -v kind >/dev/null 2>&1; then
            echo "Installing kind..."
            curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.23.0/kind-linux-amd64
            chmod +x ./kind
            sudo mv ./kind /usr/local/bin/kind
          fi
        '''
      }
    }

    stage('Build Backend Image') {
      when {
        expression {
          return fileExists('/usr/bin/docker') || fileExists('/usr/local/bin/docker')
        }
      }
      steps {
        sh 'docker build -t ${BACKEND_IMAGE} ./backend'
      }
    }

    stage('Build Frontend Image') {
      when {
        expression {
          return fileExists('/usr/bin/docker') || fileExists('/usr/local/bin/docker')
        }
      }
      steps {
        sh 'docker build -t ${FRONTEND_IMAGE} ./frontend'
      }
    }

    stage('Load Images if Kind Exists') {
      when {
        expression {
          return fileExists('/usr/local/bin/kind') || fileExists('/usr/bin/kind')
        }
      }
      steps {
        sh 'kind load docker-image ${BACKEND_IMAGE} ${FRONTEND_IMAGE} --name kind-kubemind || true'
      }
    }

    stage('Deploy to Kubernetes') {
      when {
        expression {
          return fileExists('/usr/bin/kubectl') || fileExists('/usr/local/bin/kubectl')
        }
      }
      steps {
        sh 'export KUBECONFIG=${KUBE_CONFIG}; bash ./deploy-k8s.sh deploy-and-forward'
      }
    }

    stage('Verify Deployment') {
      when {
        expression {
          return fileExists('/usr/bin/kubectl') || fileExists('/usr/local/bin/kubectl')
        }
      }
      steps {
        sh 'export KUBECONFIG=${KUBE_CONFIG}; kubectl get pods -n ${NAMESPACE}'
        sh 'export KUBECONFIG=${KUBE_CONFIG}; kubectl get svc -n ${NAMESPACE}'
        sh 'export KUBECONFIG=${KUBE_CONFIG}; kubectl get ingress -n ${NAMESPACE}'
      }
    }
  }
}
