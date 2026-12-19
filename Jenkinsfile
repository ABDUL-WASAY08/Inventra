pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    BACKEND_IMAGE  = 'stackhunter/stackhunter-inventra-backend'
    FRONTEND_IMAGE = 'stackhunter/stackhunter-inventra-frontend'
    DEPLOY_HOST    = '20.2.80.108'
    DEPLOY_USER    = 'inventra'
    DEPLOY_DIR     = '/opt/inventra'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
        script {
          env.IMAGE_TAG = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
        }
      }
    }

    stage('Test') {
      steps {
        sh 'docker run --rm -v "$PWD/Backend:/app" -w /app node:20-alpine npm test'
      }
    }

    stage('Build images') {
      steps {
        sh '''
          docker build -t "$BACKEND_IMAGE:$IMAGE_TAG" -t "$BACKEND_IMAGE:latest" ./Backend
          docker build --build-arg VITE_API_URL=/api -t "$FRONTEND_IMAGE:$IMAGE_TAG" -t "$FRONTEND_IMAGE:latest" ./frontend
        '''
      }
    }

    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
          sh '''
            echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
            docker push "$BACKEND_IMAGE:$IMAGE_TAG"
            docker push "$BACKEND_IMAGE:latest"
            docker push "$FRONTEND_IMAGE:$IMAGE_TAG"
            docker push "$FRONTEND_IMAGE:latest"
          '''
        }
      }
    }

    stage('Deploy') {
      steps {
        sshagent(credentials: ['azure-vm-ssh']) {
          sh '''
            mkdir -p ~/.ssh
            ssh-keyscan -H "$DEPLOY_HOST" >> ~/.ssh/known_hosts
            ssh "$DEPLOY_USER@$DEPLOY_HOST" "
              cd $DEPLOY_DIR &&
              docker compose pull &&
              docker compose up -d --remove-orphans
            "
          '''
        }
      }
    }
  }

  post {
    always {
      sh 'docker logout || true'
    }
  }
}