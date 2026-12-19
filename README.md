<div align="center">

<!-- Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1e293b,50:0f766e,100:0ea5e9&height=200&section=header&text=Inventtra&fontSize=58&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Full-Stack%20Inventory%20Management%20System&descAlignY=58&descSize=20" width="100%" />

<!-- Badges -->
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<br />

**A modern, containerized inventory management application built with React + Vite, Node.js/Express, and MongoDB Atlas.**

[Features](#-key-features) • [Repo Structure](#-repository-structure) • [Prerequisites](#-prerequisites) • [Environment Setup](#-environment-configuration) • [Run with Docker](#-option-1-run-with-docker-recommended) • [Local Dev](#-option-2-local-development-without-docker) • [Team Workflow](#-team-workflow)

</div>

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [Prerequisites](#-prerequisites)
- [Environment Configuration](#-environment-configuration)
- [Getting Started](#-getting-started)
  - [Option 1: Run with Docker (Recommended)](#-option-1-run-with-docker-recommended)
  - [Option 2: Local Development (Without Docker)](#-option-2-local-development-without-docker)
- [Secrets & Security Checklist](#-secrets--security-checklist)
- [Team Workflow & Course Requirements](#-team-workflow--course-requirements)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)

---

## 💡 About the Project

**Inventtra** is a full-stack inventory management system designed to streamline product tracking, stock monitoring, and administrative workflows. It pairs a fast **React + Vite** frontend (served via **Nginx** in production) with a robust **Node.js / Express** REST API backed by **MongoDB Atlas**.

---

## ✨ Key Features

- 🔐 **JWT Authentication & Admin Seeding** — Secure token-based auth with configurable expiration and initial admin account setup via environment variables.
- 📉 **Low-Stock Monitoring** — Configurable threshold (`LOW_STOCK_THRESHOLD`) to flag items running low.
- 🐳 **Containerized Architecture** — One-command startup with Docker Compose orchestration for both frontend and backend services.
- 🌐 **Health Check Endpoint** — Built-in `/health` route for quick API status verification.
- ⚡ **Fast Local Development** — Hot-reloading with Vite on the frontend and Nodemon/dev script on the backend.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React + Vite | Fast, component-based user interface |
| **Web Server** | Nginx | Serves built frontend static assets in Docker |
| **Backend** | Node.js 20+ & Express | RESTful API (`Backend/src/server.js`, port `8000`) |
| **Database** | MongoDB Atlas | Cloud-hosted NoSQL database (`inventtra`) |
| **Auth** | JSON Web Tokens (JWT) | Stateless authentication & authorization |
| **DevOps** | Docker & Docker Compose | Containerization and local/cloud orchestration |

---

## 🗂️ Repository Structure

```text
Inventtra/
├── Backend/                    # Express API service
│   ├── src/
│   │   └── server.js           # Main server entry point (port 8000)
│   ├── .env                    # Local secrets (IGNORED by Git — never commit!)
│   ├── .env.example            # Safe template with placeholder values (committed)
│   ├── Dockerfile              # Backend container definition
│   └── package.json
├── frontend/                   # React + Vite web application
│   ├── src/
│   ├── Dockerfile              # Multi-stage build served by Nginx
│   ├── nginx.conf              # Nginx routing configuration
│   └── package.json
├── docker-compose.yaml         # Multi-container orchestration config
├── .gitignore                  # Excludes node_modules, .env, build artifacts
└── README.md                   # Project documentation