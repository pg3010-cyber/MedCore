# 🏥 MedCore — Production-Grade Hospital Management System

<div align="center">

![MedCore Banner](https://img.shields.io/badge/MedCore-Hospital%20Management%20System-blue?style=for-the-badge&logo=heart&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-green?style=flat-square&logo=node.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=flat-square&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)
![Kubernetes](https://img.shields.io/badge/Kubernetes-EKS-326CE5?style=flat-square&logo=kubernetes)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

**A complete, microservices-based Hospital Management System with full DevOps automation.**

[Quick Start](#-quick-start) · [Architecture](#-architecture) · [Services](#-services--ports) · [Deploy to AWS](#-deploy-to-aws) · [Monitoring](#-monitoring)

</div>

---

## ⚡ Quick Start

```bash
# 1. Clone and configure
git clone https://github.com/pg3010-cyber/medcore.git && cd medcore
cp .env.example .env

# 2. Start all services (MongoDB + 4 microservices + frontend + monitoring)
docker compose up -d --build

# 3. Seed the database
docker compose run --rm seed
```

> **That's it!** Open [http://localhost](http://localhost) and log in with `admin@medcore.local` / `admin123`

---

## 🔐 Default Login Credentials

| Field    | Value                  |
|----------|------------------------|
| Email    | `admin@medcore.local`  |
| Password | `admin123`             |
| Role     | `admin`                |

---

## 🌐 Services & Ports

| Service              | URL                              | Description              |
|----------------------|----------------------------------|--------------------------|
| **Frontend**         | http://localhost                 | React SaaS Dashboard     |
| **Auth Service**     | http://localhost:3001            | JWT Authentication       |
| **Patient Service**  | http://localhost:3002            | Patient Management       |
| **Doctor Service**   | http://localhost:3003            | Doctor Management        |
| **Appointment Svc**  | http://localhost:3004            | Scheduling               |
| **MongoDB**          | mongodb://localhost:27017        | Database                 |
| **Prometheus**       | http://localhost:9090            | Metrics Collection       |
| **Grafana**          | http://localhost:3000            | Monitoring Dashboard     |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        MedCore Platform                          │
├────────────────────┬────────────────────────────────────────────┤
│   React Frontend   │   Dark SaaS UI · Calendar · Responsive     │
│   nginx:80         │                                            │
├────────────────────┼──────────┬──────────┬──────────────────────┤
│  auth-service:3001 │ patient  │  doctor  │  appointment         │
│  JWT + bcrypt      │ :3002    │  :3003   │  :3004               │
├────────────────────┴──────────┴──────────┴──────────────────────┤
│                     MongoDB 7 (:27017)                          │
├──────────────────────────┬──────────────────────────────────────┤
│   Prometheus (:9090)     │   Grafana (:3000)                   │
│   prom-client metrics    │   Pre-built dashboards              │
└──────────────────────────┴──────────────────────────────────────┘
```

### Microservices

| Service | Port | Responsibilities |
|---------|------|-----------------|
| `auth-service` | 3001 | User registration, login, JWT issuance |
| `patient-service` | 3002 | Patient CRUD with search + pagination |
| `doctor-service` | 3003 | Doctor management with specialization filter |
| `appointment-service` | 3004 | Scheduling with double-booking prevention |

---

## 📁 Project Structure

```
medcore/
├── frontend/                   # React 18 + Vite + TailwindCSS
│   ├── src/
│   │   ├── api/api.js           # Central Axios API module
│   │   ├── components/         # Sidebar, TopBar, AuthContext
│   │   ├── pages/              # Login, Dashboard, Patients, Doctors, Appointments
│   │   └── main.jsx
│   ├── Dockerfile              # Multi-stage: Vite build → nginx
│   └── nginx.conf              # SPA routing config
├── services/
│   ├── auth-service/           # Express + bcrypt + JWT (port 3001)
│   ├── patient-service/        # Express + Mongoose (port 3002)
│   ├── doctor-service/         # Express + Mongoose (port 3003)
│   └── appointment-service/    # Express + Mongoose (port 3004)
├── kubernetes/                 # K8s manifests (namespace, deployments, services)
├── terraform/                  # AWS EKS infrastructure (IaC)
├── ansible/                    # Server provisioning and deployment
├── monitoring/
│   ├── prometheus/             # prometheus.yml scrape config
│   └── grafana/                # Pre-provisioned dashboards + datasource
├── scripts/seed/               # Idempotent database seeder
├── .github/workflows/          # GitHub Actions CI/CD pipeline
├── docker-compose.yml          # Full local stack
├── .env.example                # Environment variable template
└── README.md
```

---

## 🔌 API Reference

### Auth Service (port 3001)

```
POST /auth/register  → { name, email, password, role }
POST /auth/login     → { email, password } → { token, user }
GET  /health         → Service health status
GET  /metrics        → Prometheus metrics
```

### Patient Service (port 3002) — JWT Required

```
POST   /patients            → Create patient
GET    /patients?page=&limit=&search=  → List with pagination
GET    /patients/:id        → Get by ID
PUT    /patients/:id        → Update
DELETE /patients/:id        → Delete
GET    /health              → Health check
GET    /metrics             → Prometheus metrics
```

### Doctor Service (port 3003) — JWT Required

```
POST   /doctors                       → Create doctor
GET    /doctors?specialization=       → List with filter
GET    /doctors/:id                   → Get by ID
PUT    /doctors/:id                   → Update
DELETE /doctors/:id                   → Delete
```

### Appointment Service (port 3004) — JWT Required

```
POST   /appointments        → Create (double-booking prevented)
GET    /appointments?date=&doctorId=&patientId=&status=
PUT    /appointments/:id    → Update status or details
DELETE /appointments/:id    → Cancel/delete
```

---

## 🐳 Docker Compose Reference

```bash
# Start all services
docker compose up -d

# Start specific service
docker compose up -d auth-service

# View logs
docker compose logs -f auth-service

# Stop everything
docker compose down

# Stop and remove volumes
docker compose down -v

# Rebuild and restart
docker compose up -d --build

# Run seed only
docker compose run --rm seed
```

---

## ☁️ Deploy to AWS (Terraform + kubectl)

### Prerequisites
- AWS CLI configured with appropriate permissions
- Terraform >= 1.6.0
- kubectl >= 1.29

### Step 1 — Provision EKS Infrastructure

```bash
cd terraform/

# Initialize providers
terraform init

# Preview changes
terraform plan

# Apply (creates VPC, subnets, NAT, EKS cluster, node group)
terraform apply

# Get kubeconfig command from output
terraform output kubeconfig_command
```

### Step 2 — Configure kubectl

```bash
# Use the command from terraform output
aws eks update-kubeconfig --name medcore-cluster --region ap-south-1
```

### Step 3 — Deploy to Kubernetes

```bash
cd ..

# Apply all manifests in order
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/configmap.yaml
kubectl apply -f kubernetes/secrets.yaml
kubectl apply -f kubernetes/mongodb-deployment.yaml
kubectl apply -f kubernetes/

# Verify deployment
kubectl get all -n medcore

# Watch rollout
kubectl rollout status deployment -n medcore
```

### Step 4 — Access the Application

```bash
# Get the frontend LoadBalancer URL
kubectl get svc frontend -n medcore

# EXTERNAL-IP is your application URL
```

---

## 🔄 GitHub Actions CI/CD

### Required Secrets

Go to: **GitHub repo → Settings → Secrets → Actions → New repository secret**

| Secret Name          | Description                                           |
|----------------------|-------------------------------------------------------|
| `DOCKERHUB_USERNAME` | Your Docker Hub username (`parig3010`)               |
| `DOCKERHUB_TOKEN`    | Docker Hub access token (Settings → Security)        |
| `KUBE_CONFIG`        | Base64 encoded kubeconfig: `cat ~/.kube/config \| base64` |

### Pipeline Flow

```
Push/PR → [TEST] → (on main only) → [BUILD & PUSH images] → [DEPLOY to EKS]
```

- **test** job: runs `npm ci && npm test` in each service directory (all branches + PRs)
- **build-and-push** job: builds multi-arch images, tags with `:latest` and `:<git-sha>`
- **deploy** job: applies all K8s manifests and waits for rollout

---

## 📊 Monitoring

### Prometheus
- URL: http://localhost:9090
- Scrapes all 4 services every **15 seconds** at `/metrics`
- Metrics collected: HTTP request rate, latency histograms, Node.js heap, event loop, active handles

### Grafana
- URL: http://localhost:3000
- Username: `admin` | Password: `admin` (set via `GRAFANA_PASSWORD` in `.env`)
- Pre-built **MedCore Dashboard** includes:
  - 🟢 Service uptime status panels
  - 📈 HTTP request rate per service
  - ⏱️ p95 Response latency per service
  - 💾 Memory (heap) usage per service
  - 🔗 Active Node.js connections

---

## 🔧 Ansible Deployment

```bash
cd ansible/

# Copy and configure inventory
cp inventory.example inventory.ini
# Edit inventory.ini with your server IPs

# Install Docker + kubectl on target servers
ansible-playbook -i inventory.ini playbook.yml

# Deploy MedCore via Docker Compose
ansible-playbook -i inventory.ini deploy-containers.yml
```

---

## 🌱 Seed Data Details

The seed script (`scripts/seed/index.js`) creates:
- **1 admin user**: `admin@medcore.local` / `admin123`
- **10 doctors** across 5 specializations (Cardiology, Neurology, Orthopedics, Pediatrics, Dermatology)
- **30 patients** with realistic Indian names, contact info, blood groups, and medical history
- **20 appointments** with mixed statuses (scheduled, completed, cancelled)

The script is **idempotent** — safe to run multiple times without creating duplicates.

---

## 🔒 Environment Variables Reference

Create a `.env` file in the root directory:

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGO_URI` | `mongodb://admin:password123@mongodb:27017/medcore_db?authSource=admin` | MongoDB connection string |
| `JWT_SECRET` | — | Secret key for JWT signing (**change in production!**) |
| `MONGO_INITDB_ROOT_USERNAME` | `admin` | MongoDB root username |
| `MONGO_INITDB_ROOT_PASSWORD` | `password123` | MongoDB root password (**change in production!**) |
| `GRAFANA_PASSWORD` | `admin` | Grafana admin password |

Frontend environment variables (`frontend/.env`):

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_AUTH_API` | `http://localhost:3001` | Auth service base URL |
| `VITE_PATIENT_API` | `http://localhost:3002` | Patient service base URL |
| `VITE_DOCTOR_API` | `http://localhost:3003` | Doctor service base URL |
| `VITE_APPT_API` | `http://localhost:3004` | Appointment service base URL |

---

## 🛡️ Security Notes

> ⚠️ **Important for Production Deployments:**
> - Change `JWT_SECRET` to a strong random string (min 32 chars)
> - Change MongoDB root password from `password123`
> - Change Grafana admin password from `admin`
> - Enable MongoDB authentication and restrict network access
> - Use AWS Secrets Manager or HashiCorp Vault for secret management in production
> - Enable HTTPS with TLS certificates (cert-manager + Let's Encrypt for K8s)

---

## 📋 Validation Checklist

- [x] All 4 microservices with `/health` and `/metrics` endpoints
- [x] JWT authentication on all protected routes
- [x] bcrypt password hashing in auth-service
- [x] MongoDB 7 with authentication
- [x] Double-booking prevention in appointment-service
- [x] Paginated patient listing with search
- [x] Doctor filtering by specialization
- [x] React calendar with click-to-create appointments
- [x] React Router v6 protected routes
- [x] Seed script (idempotent) with 30 patients, 10 doctors, 20 appointments
- [x] Multi-stage frontend Dockerfile (Vite → nginx)
- [x] nginx SPA routing (`try_files`)
- [x] Docker Compose with health checks and service dependencies
- [x] Prometheus scraping all 4 services at 15s interval
- [x] Grafana pre-provisioned with datasource + dashboard
- [x] K8s manifests in `medcore` namespace with 2 replicas each
- [x] K8s readinessProbe + livenessProbe on `/health`
- [x] K8s resource limits: 256Mi memory, 250m CPU
- [x] Terraform EKS cluster (ap-south-1, t3.medium, 2-4 nodes)
- [x] Ansible playbooks for Docker + kubectl install and deploy
- [x] GitHub Actions: test → build-and-push → deploy pipeline
- [x] Image consistency: `parig3010/medcore-{service}:latest` across all files
- [x] Port consistency: 3001/3002/3003/3004/80/9090/3000 across all files

---

## 🤝 Contributing

```bash
# Fork the repo, then:
git clone https://github.com/<your-username>/medcore.git
git checkout -b feature/your-feature
# ... make changes ...
git push origin feature/your-feature
# Open a Pull Request
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
Built with ❤️ by the MedCore team · <a href="https://github.com/pg3010-cyber/medcore">GitHub</a>
</div>
