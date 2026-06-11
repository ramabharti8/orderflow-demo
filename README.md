# OrderFlow — Algorithmic Trading Platform

> Proprietary production system · This repo is a public portfolio showcase only.

---

## Overview

OrderFlow is a **multi-tenant algorithmic trading platform** for Indian equity and derivatives markets (NSE/BSE).

Traders can connect their broker accounts, stream live option chain data, place orders programmatically, and automate trading strategies — all from a single dashboard.

---

## Key Features

- Multi-broker support — Zerodha, Kotak Neo V2, Paper Trading (simulation)
- Real-time option chain streaming via WebSocket
- Automated strategy builder with order execution
- Per-user isolated infrastructure (Docker networks)
- JWT authentication with encrypted broker credential storage
- CI/CD pipeline — GitHub Actions → Docker Compose

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Python 3.11 · FastAPI · Uvicorn |
| Frontend | React 18 · Vite · Tailwind CSS |
| Real-time | WebSocket · reconnecting-websocket |
| Auth | JWT · bcrypt · Fernet encryption |
| Database | SQLite (per-user) |
| Infra | Docker · Docker Compose · Nginx |
| CI/CD | GitHub Actions |
| Broker APIs | Zerodha Kite · Kotak Neo V2 |

---

## Architecture

```
React Frontend (Vite + Tailwind)
        │
        │ Nginx
        ▼
  Auth Gateway ──── Central OMS ──── Strategy Automation
                         │
              ┌──────────┼──────────┐
         Papertrade   Zerodha   Kotak Neo V2
              │           │          │
              └───── NSE / BSE Option Chain Servers
```

---

## This Repository

This repo contains:
- Frontend source code (React components, auth, WebSocket client)
- Docker + deployment config
- Environment variable reference (`.env.example`)

Backend source code is proprietary and not included.

---

## Contact

Interested in a deeper walkthrough or live demo?

- **Email**: ramabharti.career@gmail.com
- **LinkedIn**: [linkedin.com/in/ramabharti](https://linkedin.com/in/ramabharti)

---

*Built by [Rama Bharti](https://github.com/ramabharti8)*
