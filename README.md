# OrderFlow — Automated Algorithmic Trading Platform

> **Note:** This is a public architecture showcase. The production codebase is proprietary. This repo documents the system design, folder structure, API contracts, and tech stack for portfolio purposes. All credentials, IPs, and secrets shown are placeholders.

[![Python](https://img.shields.io/badge/Python-3.11-blue)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)](https://docker.com)

---

## What is OrderFlow?

OrderFlow is a **production multi-tenant algorithmic trading platform** for Indian equity and derivatives markets (NSE/BSE). It allows traders to:

- Connect their broker accounts (Zerodha, Kotak Neo)
- Stream real-time option chain data via WebSockets
- Place, modify, and cancel orders programmatically
- Build and automate trading strategies visually
- Track real-time P&L, positions, and order history

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                     React Frontend  (Vite + Tailwind)                │
│          Auth Context · WebSocket Client · React Query · Recharts    │
└───────────────────────────┬─────────────────────────────────────────┘
                            │  Nginx Reverse Proxy (:80)
           ┌────────────────┼────────────────────┐
           │                │                    │
    ┌──────▼──────┐  ┌──────▼──────┐   ┌────────▼────────┐
    │ Auth Gateway │  │ Central OMS │   │ Strategy        │
    │   :9000      │  │   :8000     │   │ Automation      │
    │              │  │             │   │                 │
    │ Registration │  │ WS Stream   │   │ Visual Builder  │
    │ Login / JWT  │  │ Broker Rout │   │ Order Manager   │
    │ Credentials  │  │ Symbol Mgmt │   │ Order Tracker   │
    └──────────────┘  └──────┬──────┘   └─────────────────┘
                             │ Routes by broker
          ┌──────────────────┼───────────────────┐
   ┌──────▼──────┐  ┌────────▼────┐  ┌───────────▼──────┐
   │ Papertrade  │  │  Zerodha    │  │  Kotak Neo V2    │
   │ OMS  :8001  │  │  OMS  :8003 │  │  OMS  :8004      │
   │             │  │             │  │                  │
   │ Mock Broker │  │ Kite API    │  │ neo_api_client   │
   │ Simulation  │  │ OAuth 2.0   │  │ WebSocket        │
   └─────────────┘  └─────────────┘  └──────────────────┘
                             │
              ┌──────────────┴──────────────┐
              │   NSE / BSE Option Chain     │
              │   Servers  (HTTP · External) │
              └─────────────────────────────┘
```

---

## Folder Structure

```
OrderFlow/
├── Auth_Gateway/               # User auth & credential management service
├── Central_OMS/                # Core order management hub + WebSocket server
├── Brokers_OMS/                # Multi-broker adapter layer
│   ├── papertrade/             # Simulated paper trading
│   ├── zerodha/                # Zerodha Kite API integration
│   └── kotakneov2/             # Kotak Neo V2 API integration
├── StrategyAutomation/         # Strategy builder + automated execution engine
├── Execution_Gateway/          # Order execution orchestrator (in development)
├── RMS/                        # Risk Management System (in development)
├── Frontend/                   # React SPA trading dashboard
├── Common_utils/               # Shared Python utilities (pip package)
├── All_logs/                   # Centralized logs (mounted across containers)
├── docker-compose.prod.yml     # Production orchestration
├── docker-compose-local.yml    # Local dev with hot reload
├── docker-compose.dev.yml      # Frontend dev only
├── start_user_services.py      # Per-user Docker service launcher
└── Makefile                    # Deployment shortcuts
```

---

## Services

### 1. Auth Gateway (Port 9000)

Handles all user lifecycle — decoupled from trading core.

```
Auth_Gateway/
├── run.py                      # Bootstrap + venv startup
└── app/
    ├── myapi.py                # All routes
    └── utils/
        ├── auth.py             # JWT generation
        ├── schemas.py          # Pydantic request models
        ├── services.py         # Registration, login, password reset
        ├── db.py               # DB init
        ├── emails.py           # SMTP password reset
        └── oms_client.py       # HTTP calls to Central OMS
```

**API Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Create user + initialize in Central OMS |
| POST | `/login` | Authenticate, return JWT + service IPs |
| POST | `/forgot_password` | Send reset token via email |
| POST | `/reset_password` | Set new password with token |
| POST | `/change_password` | Update password (authenticated) |
| GET | `/all_brokers` | List all available brokers |
| GET | `/my_brokers` | User's subscribed brokers |
| POST | `/broker_links` | Assign broker server to user (admin) |
| POST | `/strategy_links` | Assign strategy server to user (admin) |

**Database: `auth_db.db`**
```sql
users               -- user_id, user_name, full_name, password (hashed), email_id, status
all_brokers         -- broker_id, broker_name, status
server_assignment   -- uid, broker_id, ip, port, key1..key6 (encrypted credentials)
strategy_links      -- user_id, strategy_name, ip, port, api_key, status
```

---

### 2. Central OMS (Port 8000)

The orchestration hub — validates JWT, routes orders to correct broker, streams live data.

```
Central_OMS/
├── app/
│   ├── myapi.py                # Main FastAPI app + all routes
│   └── utils/
│       ├── auth.py             # JWT validation middleware
│       ├── schemas.py          # Pydantic models
│       ├── services.py         # Business logic
│       ├── db.py               # SQLite connections
│       ├── connection_manager.py  # WebSocket session manager
│       ├── scheduler.py        # Daily token generation + symbol reset
│       └── emails.py           # Notifications
└── Databases/
    ├── central_db.db           # Users, brokers, reset tokens
    ├── login_details_db.db     # Per-user broker session tokens
    └── expiries_db.db          # NSE/BSE option expiry dates
```

**API Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/user_broker` | Get user's active broker |
| GET | `/user_settings` | Multiplier, slippage, OC tokens |
| GET | `/get_history` | Order history |
| GET | `/get_broker_details` | Broker credentials (masked) |
| POST | `/broker_login` | Initiate broker OAuth/login |
| POST | `/verify_otp` | Confirm OTP |
| POST | `/disconnect_broker` | End broker session |
| POST | `/place_order` | Place manual order |
| POST | `/cancel_order` | Cancel order |
| POST | `/modify_order` | Modify order |
| POST | `/update_multiplier` | Set position multiplier |
| POST | `/update_slippage` | Set slippage % |
| POST | `/auto/place_order` | Strategy automation order |
| WS | `/ws/{uid}` | Live option chain + positions stream |

**Database: `central_db.db`**
```sql
users_info      -- uid, username, password, email, multiplier, slippage
brokers_info    -- broker, daily_trdsym_download_status
```

**Database: `login_details_db.db`**
```sql
login_info_{uid}  -- broker session tokens per user (dynamic table per user)
```

**WebSocket Flow:**
```
Client connects → /ws/{uid}?broker=zerodha&index=NIFTY&auth_token=JWT
     ↓
Central OMS authenticates → subscribes to Broker OMS LTP loop
     ↓
Streams JSON: { ltp, positions, orders } every tick
```

---

### 3. Broker OMS Adapters

Each broker is an **independent FastAPI microservice** implementing the same interface.

#### Common Structure (all 3 brokers):
```
Brokers_OMS/{broker}/
├── app/
│   ├── myapi.py                # Routes + LTP background loops
│   └── utils/
│       ├── main.py             # Broker API wrapper class
│       ├── services.py         # Order processing logic
│       ├── schemas.py          # Request/response models
│       ├── db.py               # Per-user database connections
│       ├── connection_manager.py  # Upstream broker connection
│       └── shared_ltps_cache.py   # In-memory LTP cache
└── Databases/
    ├── Trading_symbols/        # Daily symbol snapshots (SQLite)
    └── orderdetails_{uid}.db   # Per-user order/position data
```

**Common Endpoints (all 3 services):**

| Method | Path | Description |
|--------|------|-------------|
| POST | `/subscribe_user_to_broker` | Register user |
| POST | `/broker_login` | Start login flow |
| POST | `/verify_otp` | Confirm OTP/TOTP |
| POST | `/disconnect_broker` | End session |
| GET | `/get_history` | Order history |
| POST | `/place_order` | Place order |
| POST | `/cancel_order` | Cancel order |
| POST | `/modify_order` | Modify order |
| POST | `/auto/place_order` | Strategy order |
| WS | `/ws/{uid}` | Positions + LTP stream |

**Per-User Database: `orderdetails_{uid}.db`**
```sql
orderreport   -- order_id, trading_symbol, strike, cepe, transaction_type,
              -- quantity, price, average_price, order_status, group_id,
              -- exchange_segment, expiry, product, tag, entry_time

positions     -- date, trading_symbol, buy_quantity, sell_quantity,
              -- buy_amount, sell_amount, strike, cepe, stoploss, target
```

**Broker Comparison:**

| Feature | Papertrade | Zerodha | Kotak Neo V2 |
|---------|-----------|---------|--------------|
| Auth | Internal | OAuth 2.0 (Kite) | TOTP + MPIN |
| Real-time | Simulated | HTTP poll | WebSocket (wsproto) |
| Port | 8001 | 8003 | 8004 |
| Use case | Testing | Live trading | Live trading |

---

### 4. Strategy Automation Engine

Visual strategy builder with automated order execution.

```
StrategyAutomation/
├── strategy_builder/
│   ├── main.py                 # FastAPI app serving UI + API
│   ├── database.py             # Strategies CRUD
│   ├── schemas.py              # Strategy models
│   ├── templates/
│   │   └── index.html          # Jinja2 UI
│   └── static/                 # CSS, JS assets
├── broker_hub/
│   ├── router.py               # /api/broker-hub/* routes
│   ├── database.py             # broker_hub.db (credentials + sessions)
│   ├── registry.py             # Supported broker metadata
│   ├── brokers/
│   │   ├── base.py             # Abstract BrokerConnector class
│   │   └── zerodha.py          # Zerodha-specific OAuth
│   ├── oms_client.py           # HTTP client to Central OMS
│   ├── crypto.py               # Fernet encryption for credentials
│   └── schemas.py
├── order_manager/
│   ├── manager.py              # Order execution logic
│   └── client.py               # OMS HTTP client
├── order_tracker/
│   ├── tracker.py              # Order state machine
│   └── database.py             # orders_{uid}.db
└── common/
    ├── config.py               # Broker registry, OMS endpoints
    └── logger.py               # Structured logging
```

**Broker Hub Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/broker-hub/brokers` | All brokers + connection status |
| POST | `/api/broker-hub/brokers/{key}/credentials` | Save encrypted credentials |
| POST | `/api/broker-hub/brokers/{key}/connect` | Connect via OMS |
| POST | `/api/broker-hub/brokers/{key}/disconnect` | Disconnect |
| GET | `/api/broker-hub/active` | Currently connected broker |
| GET | `/api/broker-hub/zerodha/callback` | OAuth callback handler |

**Strategy CRUD Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/strategies` | List strategies |
| POST | `/api/strategies` | Create strategy |
| PUT | `/api/strategies/{id}` | Update strategy |
| DELETE | `/api/strategies/{id}` | Delete strategy |
| POST | `/api/strategies/{id}/copy` | Clone strategy |

**Database: `broker_hub.db`**
```sql
broker_credentials    -- broker_key, credentials (Fernet-encrypted JSON)
broker_sessions       -- broker_key, access_token (encrypted), status, expires_at
broker_activity_log   -- broker_key, action, message, created_at
```

---

### 5. Frontend (React + Vite)

Single-page trading dashboard.

```
Frontend/src/
├── main.jsx
├── App.jsx                     # Routing + axios interceptors
├── config/
│   ├── ApiConfig.js            # Centralized API endpoint config
│   └── WSOptionChainConfig.js  # WebSocket URL config
├── auth/
│   ├── AuthProvider.jsx        # JWT + user state context
│   ├── ProtectedRoute.jsx      # Guards authenticated routes
│   └── storage.jsx             # localStorage helpers
├── components/
│   ├── Layout.jsx
│   └── pages/
│       ├── Login.jsx
│       ├── Register.jsx
│       ├── Dashboard.jsx       # Main trading UI
│       ├── OrdersAndPositions.jsx
│       ├── HistoryPage.jsx
│       ├── BrokerSetup.jsx
│       ├── KiteCallback.jsx    # Zerodha OAuth redirect handler
│       └── broker_login/       # Per-broker login forms
├── orders/
│   ├── OpenOrders.jsx
│   ├── CurrentPositions.jsx
│   ├── BasketOrders.jsx
│   └── OptionChainPanel.jsx
├── strategy-automation/
│   ├── BrokerHub.jsx           # Broker connection UI
│   ├── StrategyBuilder.jsx     # Visual strategy builder
│   ├── StrategyDashboard.jsx
│   └── hooks/
│       ├── useOMS.js           # Central OMS API calls
│       └── useOptionChain.js   # Option chain WebSocket
└── utils/helpers/
    ├── apiHelpers.jsx          # API call wrappers
    ├── wsControl.jsx           # WebSocket lifecycle control
    └── socketHelpers.jsx       # Socket management
```

---

### 6. Common Utils (Shared Python Package)

```
Common_utils/
├── config.py       # LOTSIZE_DICT, FREEZEQTY_DICT, NSE/BSE server links
├── db.py           # SQLite helpers
├── logger.py       # Mylogs class (structured logging)
├── error_handler.py  # @handle_service_errors_async decorator
└── setup.py        # pip installable package
```

**Key Constants:**
```python
LOTSIZE_DICT = {
    'NIFTY': 65, 'BANKNIFTY': 30, 'FINNIFTY': 60,
    'MIDCPNIFTY': 120, 'SENSEX': 20, 'BANKEX': 30
}

FREEZEQTY_DICT = {   # Max qty per order (SEBI circuit breaker)
    'NIFTY': 1801, 'BANKNIFTY': 601, ...
}
```

---

## Multi-Tenancy Design

Every user gets completely isolated infrastructure at runtime:

```
start_user_services.py
    │
    ├── reads auth_db → gets user IP assignments
    ├── generates docker-compose YAML per user dynamically
    └── creates isolated Docker network: orderflow_{uid}

User A (uid=101)                    User B (uid=102)
  network: orderflow_101              network: orderflow_102
  central_oms  → 10.0.1.2:8000       central_oms  → 10.0.2.2:8000
  zerodha_oms  → 10.0.1.2:8003       zerodha_oms  → 10.0.2.2:8003
  DB: orderdetails_101.db             DB: orderdetails_102.db
```

- Broker credentials encrypted with Fernet — never in plaintext
- Per-user SQLite tables for orders and positions
- JWT tokens expire after 8 hours

---

## Authentication Flow

```
1. POST /register  →  Auth Gateway creates user
                   →  Calls Central OMS /internal/init_user
                   →  Central OMS creates: users_info row,
                      login_info_{uid} table, strategies_{uid}.db,
                      subscribes to PaperTrade

2. POST /login     →  Auth Gateway validates password (bcrypt)
                   →  Returns JWT + assigned service IPs
                   →  Frontend stores in localStorage

3. Every API call  →  Authorization: Bearer {jwt}
                   →  Central OMS verifies via get_current_user()

4. WebSocket auth  →  /ws/{uid}?auth_token={jwt}&broker=X&index=Y
                   →  authenticate_user() validates on connect
```

---

## CI/CD Pipeline

```
git push origin master
        │
        ▼
  GitHub Actions
        ├── ESLint  (Frontend)
        ├── Vite Build
        ├── Backend dependency check
        └── SSH → Production VPS
              ├── git pull origin master
              └── make prod-up
                    └── docker-compose -f docker-compose.prod.yml up --build -d
```

---

## Docker Setup

**Production (`docker-compose.prod.yml`):**

```yaml
services:
  central_oms:
    build: ./Central_OMS
    ports: ["8000:8000"]
    volumes:
      - ./All_logs:/app/All_logs
      - ./Central_OMS/Databases:/app/Databases
    networks: [orderflow_net]

  papertrade_oms:
    build: ./Brokers_OMS/papertrade
    ports: ["8001:8001"]
    depends_on: [central_oms]

  zerodha_oms:
    build: ./Brokers_OMS/zerodha
    ports: ["8003:8003"]
    depends_on: [central_oms]

  kotakneov2_oms:
    build: ./Brokers_OMS/kotakneov2
    ports: ["8004:8004"]
    command: ["uvicorn", "app.myapi:app", "--ws", "wsproto"]
    depends_on: [central_oms]

  frontend:
    build: ./Frontend
    ports: ["80:80"]
    depends_on: [central_oms]

networks:
  orderflow_net:
    driver: bridge
```

---

## Environment Variables

```env
# Secrets (replace in production)
JWT_SECRET_KEY=your_jwt_secret_here
INTERNAL_API_KEY=internal_service_key_here
ADMIN_API_KEY=admin_key_here
BROKER_SECRET_KEY=fernet_key_here

# Service URLs
CENTRAL_OMS_URL=http://central_oms:8000
FRONTEND_URL=http://your-server-ip

# Strategy Automation
SA_OMS_HOST=central_oms:8000
BROKER_SESSION_HOURS=6
```

---

## Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Backend Language | Python 3.11 |
| API Framework | FastAPI (async) |
| ASGI Server | Uvicorn |
| Auth | JWT · bcrypt · passlib |
| Encryption | Fernet (symmetric) |
| Database | SQLite (per-user) |
| HTTP Client | httpx (async) |
| WebSockets | websockets 10.4 · wsproto |
| Templates | Jinja2 |
| Frontend | React 18 · Vite 6 |
| Styling | Tailwind CSS 3 |
| State | React Context · React Query v5 |
| Charts | Recharts |
| HTTP (FE) | Axios |
| WebSocket (FE) | reconnecting-websocket |
| Containers | Docker · Docker Compose |
| Web Server | Nginx Alpine |
| CI/CD | GitHub Actions |
| Broker APIs | Zerodha Kite · Kotak Neo V2 |

---

## Contact

This is a proprietary production system. For architecture walkthroughs, live demos, or collaboration:

- **Email**: ramabharti.career@gmail.com
- **LinkedIn**: [linkedin.com/in/ramabharti](https://linkedin.com/in/ramabharti)
- **GitHub**: [github.com/ramabharti8](https://github.com/ramabharti8)

---

*Built by [Rama Bharti](https://github.com/ramabharti8) · Production system · Proprietary · Not open source*
