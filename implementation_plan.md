# MedCore — Complete Hospital Management System

## Overview
Full-stack, production-grade Hospital Management System with microservices, DevOps automation, Kubernetes, Terraform, Ansible, GitHub Actions CI/CD, and monitoring stack.

## Execution Order

### Phase 1 — Backend Microservices
- `services/auth-service/` — Auth (port 3001)
- `services/patient-service/` — Patients (port 3002)
- `services/doctor-service/` — Doctors (port 3003)
- `services/appointment-service/` — Appointments (port 3004)

### Phase 2 — Frontend
- `frontend/` — React 18 + Vite + TailwindCSS

### Phase 3 — Seed Data
- `scripts/seed/index.js`

### Phase 4 — Docker & Docker Compose
- `docker-compose.yml`, `.env.example`, all Dockerfiles

### Phase 5 — Monitoring
- `monitoring/prometheus/`, `monitoring/grafana/`

### Phase 6 — Kubernetes
- `kubernetes/*.yaml`

### Phase 7 — Terraform
- `terraform/*.tf`

### Phase 8 — Ansible
- `ansible/`

### Phase 9 — GitHub Actions
- `.github/workflows/ci-cd.yml`

### Phase 10 — README
- `README.md`
