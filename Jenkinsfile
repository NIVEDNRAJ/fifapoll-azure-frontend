pipeline {
    agent any

    environment {
        ACR_NAME = 'nivedacr' // Replace with your actual ACR name if different
        ACR_REGISTRY = "${ACR_NAME}.azurecr.io"
        IMAGE_NAME = 'fifa-poll-frontend'
        AKS_CREDENTIALS_ID = 'aks-kubeconfig'
        ACR_CREDENTIALS_ID = 'acr-credentials'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Angular App') {
            steps {
                bat 'npm install'
                bat 'npm run build -- --configuration production'
            }
        }

        stage('Build Docker Image') {
            steps {
                bat "docker build --no-cache -t ${IMAGE_NAME}:latest -t ${IMAGE_NAME}:${BUILD_NUMBER} ."
            }
        }

        stage('Push to ACR') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: "${ACR_CREDENTIALS_ID}", usernameVariable: 'ACR_USER', passwordVariable: 'ACR_PASS')]) {
                        bat "docker login ${ACR_REGISTRY} -u %ACR_USER% -p %ACR_PASS%"
                        bat "docker tag ${IMAGE_NAME}:latest ${ACR_REGISTRY}/${IMAGE_NAME}:latest"
                        bat "docker tag ${IMAGE_NAME}:latest ${ACR_REGISTRY}/${IMAGE_NAME}:${BUILD_NUMBER}"
                        bat "docker push ${ACR_REGISTRY}/${IMAGE_NAME}:latest"
                        bat "docker push ${ACR_REGISTRY}/${IMAGE_NAME}:${BUILD_NUMBER}"
                    }
                }
            }
        }

        stage('Validate Kubernetes Manifests') {
            steps {
                script {
                    withCredentials([file(credentialsId: "${AKS_CREDENTIALS_ID}", variable: 'KUBECONFIG')]) {
                        bat "kubectl --kubeconfig=%KUBECONFIG% apply --dry-run=client -f frontend-deployment.yaml"
                    }
                }
            }
        }

        stage('Deploy to AKS') {
            steps {
                script {
                    withCredentials([file(credentialsId: "${AKS_CREDENTIALS_ID}", variable: 'KUBECONFIG')]) {
                        // Dynamically update the manifest image tag with the ACR build version
                        bat """
                        powershell -Command "(Get-Content frontend-deployment.yaml) -replace '${IMAGE_NAME}:latest', '${ACR_REGISTRY}/${IMAGE_NAME}:${BUILD_NUMBER}' | Set-Content frontend-deployment.yaml"
                        """
                        bat "kubectl --kubeconfig=%KUBECONFIG% apply -f frontend-deployment.yaml"
                    }
                }
            }
        }
    }

    post {
        success {
            echo "Frontend pipeline completed successfully!"
        }
        failure {
            echo "Frontend pipeline failed. Please check the logs."
        }
    }
}
