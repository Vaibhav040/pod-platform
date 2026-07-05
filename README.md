## 🚀 DropForge Platform

DropForge is an enterprise-grade, microservices-based e-commerce platform built with React, Spring Boot, and PostgreSQL. It is deployed on Amazon Elastic Kubernetes Service (EKS) using a modern GitOps CI/CD pipeline powered by GitHub Actions and ArgoCD.

## 🏗️ Architecture overview

The platform is designed for high availability, scalability, and secure operations, showcasing real-world DevOps and Platform Engineering practices.

Storefront UI: A modern, responsive React frontend built with Vite, Tailwind CSS, and Zustand for state management.

Catalog Service: A Spring Boot Java microservice handling product inventory and catalog management.

Order Service: A Spring Boot Java microservice handling secure checkouts, Stripe payment integration, and order processing.

Database Layer: Managed AWS RDS PostgreSQL, logically separated into catalogdb and orderdb.

## 🤖 Development Methodology: AI-Augmented Engineering

This project was built utilizing an AI-augmented engineering workflow. By leveraging AI as a pair-programming partner, I focused on high-level system architecture, security integration, and SRE best practices rather than repetitive boilerplate coding.

## 🛠️ Tech Stack & Infrastructure

Frontend: React (Vite), TypeScript, Tailwind CSS, Stripe.js

Backend: Java 17, Spring Boot, Spring Security (JWT), Hibernate/JPA

Database: Amazon RDS (PostgreSQL)

Cloud Provider: AWS (EKS, RDS, ALB, Route53, ACM, Secrets Manager)

Infrastructure as Code & CI/CD: Terraform, GitHub Actions, ArgoCD (GitOps), Helm

Monitoring & Observability: Prometheus, Grafana, Alertmanager (ChatOps)

Kubernetes Add-ons: AWS Load Balancer Controller, Secrets Store CSI Driver, Metrics Server, Horizontal Pod Autoscaler (HPA)

## ✨ Key Features & DevOps Highlights

Fully Automated GitOps Pipeline: Code pushed to main triggers GitHub Actions to build and push Docker images. ArgoCD detects manifest changes and automatically synchronizes the live EKS cluster without manual kubectl intervention.

Enterprise Security: * End-to-end HTTPS/SSL secured by AWS Certificate Manager (ACM).

Database credentials are never stored in code; they are securely injected at runtime from AWS Secrets Manager using the CSI Secret Store Driver.

Stateless JWT authentication and strictly configured CORS/CSRF protections.

Cluster managemaent: Configured the EKS cluster through terraform to keep manual work as less as possible with remote state locking with S3 and DynamoDB for secure working.

Dynamic Autoscaling: Configured with Kubernetes Horizontal Pod Autoscaler (HPA) and Metrics Server to automatically scale the Order Service pods under heavy load, proven via chaos testing.

Real-time Observability: Comprehensive Prometheus metrics visualized in Grafana dashboards, with Alertmanager wired to instantly notify Slack/Discord upon pod failure or CrashLoopBackOff events.

Cloud-Native Networking: Traffic is intelligently routed via an AWS Application Load Balancer (ALB) acting as a Kubernetes Ingress, directing /api/orders and /api/catalog to their respective microservices.

## 📸 Live Demo & Screenshots

### End-to-End Checkout Flow
![Checkout Demo](assets/Screen%20Recording%202026-07-05%20at%205.45.39%20PM.mov)

## 📸 Screenshots

Storefront UI: ![Storefront](assets/frontend-ui.png)

Storefront UI-Checkout: ![Storefront](assets/ui-checkout.png)

ArgoCD GitOps Sync: ![ArgoCD](assets/argocd.png)

Load Test-HPA: ![LoadTest](assets/loadtestfor-hpa.png)

Grafana Autoscaling: ![Grafana](assets/grafana.png)

GitHub Actions: ![GitHubActions](assets/github-actions.png)

## 🚀 Local Development

To run this project locally using Docker Compose:

Clone the repository: git clone https://github.com/Vaibhav040/dropship-platform.git

Navigate to the root directory.

Add your Stripe Secret Key to docker-compose.yml or an .env file.

Run the infrastructure:

docker compose up --build


Access the Storefront UI at http://localhost:5173.

## 📂 Repository Structure

.
├── .github/workflows/   # CI/CD Pipelines (GitHub Actions)
├── kubernetes/          # Kubernetes Manifests (Ingress, Deployments, HPA)
├── catalog-service/     # Spring Boot Catalog API Source Code
├── order-service/       # Spring Boot Order API Source Code
└── storefront-ui/       # React Frontend Source Code
