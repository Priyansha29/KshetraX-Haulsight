<div align="center">

# 🏔️ KshetraX - HaulSight

### Smart Mine Vehicle Safety & Collision Risk Monitoring System

**Smart India Hackathon 2026**

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div> 

---

## 🎯 Problem

In open-cast iron ore mines, dense fog severely limits visibility on haul roads. Drivers cannot see approaching vehicles, blind corners, or stopped hazards early enough. This leads to collisions, injuries, and operational downtime.

**KshetraX** provides an additional safety layer by tracking equipped vehicles, modelling the mine's haul-road network, calculating collision risk in real time, and generating targeted warnings — even when GPS or network connectivity fails.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     HaulSight Architecture                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐    ┌──────────────┐    ┌───────────────────── ┐ │
│  │   Vehicle   │───▶│   Roadside  │───▶│   Control Room       │ │
│  │   Unit      │LoRa│   Gateway    │API │   Backend            │ │
│  │  (GPS+IMU)  │    │  (ESP32)     │    │  (FastAPI+SQLite)    │ │
│  └─────────────┘    └──────────────┘    └───────── ┬───────────┘ │
│                                                    │             │
│                                      ┌─────────────┼───────────┐ │
│                                      │  WebSocket  │ REST API  │ │
│                                      ▼             ▼           │ │
│                              ┌─────────────────────────────┐   │ │
│                              │      Control Room           │   │ │
│                              │      Dashboard              │   │ │
│                              │  (React + Leaflet + Tailwind│   │ │
│                              └─────────────────────────────┘   │ │
│                                                                | │
│  ┌──────────────────────────────────────────────────────────┐  | │
│  │          Independent Radar Fallback (LoRa-free)          │<─| │
│  │    Blind Corner Beacons → Local Visual + Audible Alert   │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features


| Feature                       | Description                                                                                                                           |
|:------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| **Live Mine Map**             | Interactive Leaflet map displaying haul roads, blind corners, and real-time vehicle positions.                                        |
| **Vehicle Tracking**          | Real-time tracking of vehicle position, speed, heading, and operational status.                                                       |
| Driver Safety Dashboard       | Driver-focused live view showing nearby vehicle distance, relative direction, and distance-based SAFE, WARNING, and CRITICAL alerts.  |
| **Collision Risk Engine**     | Pairwise risk evaluation using closing speed and effective distance.                                     |
| **Targeted Alerts**           | Identifies the specific vehicle pair involved and explains the reason behind each generated risk alert.                               |
| **Radar Fallback**            | Independent radar beacons at blind corners detect nearby non-equipped vehicles.                                                       |
| **State Machine**             | Manages vehicle connectivity through `LIVE → STALE → OFFLINE` states using configurable thresholds.                                   |
| **Anti-Oscillation**          | Hysteresis and debouncing prevent rapid `SAFE ↔ WARNING` state transitions.                                                           |
| **Demo Scenarios**            | Scripted scenarios cover collision risk, radar detection, network loss, fog and sensor faults.                  |
| **Configurable**              | YAML-based configuration allows detection thresholds, timing parameters, and system settings to be adjusted easily.                   |

---

## 🚛 Driver Safety Dashboard

The Driver Safety Dashboard provides a simplified, driver-focused view of the mine environment, complementing the centralized Control Room dashboard.

It uses the live vehicle data already available in HaulSight and presents the most relevant nearby vehicle directly on the map.

### Key Capabilities

- **My Vehicle Identification** — Clearly highlights the driver's own vehicle on the mine map.
- **Conflict Vehicle Highlighting** — Emphasizes the relevant nearby vehicle involved in an active safety condition.
- **Real-Time Distance Calculation** — Calculates physical vehicle separation using the Haversine formula.
- **Relative Direction** — Displays whether the relevant vehicle is AHEAD, BEHIND, LEFT, or RIGHT of the driver's vehicle.
- **Distance-Based Safety Status**:
  - `> 20 m` → **SAFE**
  - `> 10 m and ≤ 20 m` → **WARNING**
  - `≤ 10 m` → **CRITICAL**
- **Driver-Focused Map** — Highlights the relevant road segments while keeping the map as the primary visual element.
- **Live Vehicle Filtering** — Stale and offline vehicles are excluded from the current driver safety assessment.

The Driver View is designed to provide the driver with a concise answer to three questions:

> **Who is near me?**  
> **Where are they relative to me?**  
> **How urgent is the situation?**

--- 

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20.19+ or 22.12+
- pip
- npm

### 1. Clone the repository

```bash
git clone https://github.com/Priyansha29/KshetraX-Haulsight.git
cd KshetraX-Haulsight
```

### 2. Start the Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

Backend runs at **http://localhost:8000**

### 3. Start the Frontend

```bash
cd frontend
npm ci
npm run dev
```

Dashboard runs at **http://localhost:5173**

Vite proxies `/api` and `/ws` to the local backend during development. Production builds default to `https://kshetrax.onrender.com`. To use another server, set `VITE_API_BASE_URL` to its HTTP(S) origin in `frontend/.env.local` before starting Vite or building. An empty value uses the same origin. The WebSocket URL follows the same setting.

## Using HaulSight

- **Control room** shows the vehicle feed, radar coverage, visibility and alerts. Search by vehicle ID or type. Select a row to highlight the vehicle and inspect its GPS quality, road segment and risk. Use **View history** for the last 50 recorded alerts.
- **Mine map** uses a generated terrain illustration as a backdrop. It is not georeferenced. The road network and markers use simulator coordinates. Choose **OpenStreetMap** in the map menu for geographic context. The map supports dragging, pinch zoom, zoom buttons and recentering.
- **Driver view** follows the selected vehicle. A disconnected feed or unavailable vehicle position changes the driver status to **UNAVAILABLE**.
- **Diagnostics** shows connectivity, sensor readings, radar classifications, visibility confidence and estimated production impact.
- GSAP animates view changes and map focus. Lenis smooths wheel scrolling. Both respect the system reduced-motion preference. Incoming telemetry and alerts update immediately.

## Demo scenarios

In **Control room**, select **Run scenario** to start a simulation on the connected backend. All viewers of that backend see the same scenario. Use **Reset** between demonstrations.

| Scenario | What to check |
|---|---|
| Blind corner | Watch VH1027 and VH1052 approach each other. Acknowledge the alert and inspect its history. |
| Network loss | The gateway degrades. VH1027 and VH1045 stop transmitting while radar stays online. |
| Unlisted vehicle | Radar detects a vehicle without an onboard unit. |
| Dense fog or clear conditions | Check the visibility estimate and fog severity. |
| Radar classification | Compare a stationary rock and a moving vehicle in Diagnostics. |
| Risk hotspots | Inspect the highlighted segments on the map. |
| Production forecast | Compare normal and predicted cycle times in Diagnostics. |
| Sensor fault | Watch the temperature and status at Blind Corner Alpha. |

Run `npm test`, `npm run lint` and `npm run build` in `frontend` to check the client.

---

## 📁 Project Structure

```
KshetraX-Haulsight/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Configuration loader
│   │   ├── database.py          # SQLite connection + schema
│   │   ├── models.py            # Pydantic data models
│   │   ├── state.py             # In-memory vehicle state store
│   │   ├── api/
│   │   │   ├── vehicles.py      # Vehicle endpoints
│   │   │   ├── roads.py         # Road graph endpoints
│   │   │   ├── alerts.py        # Alert endpoints
│   │   │   ├── radar.py         # Radar endpoints
│   │   │   └── websocket.py     # WebSocket broadcaster
│   │   ├── services/
│   │   │   ├── telemetry.py     # Telemetry ingestion + validation
│   │   │   ├── vehicle_state.py # State machine transitions
│   │   │   ├── risk_engine.py   # Pairwise collision risk
│   │   │   ├── alert_manager.py # Alert lifecycle + debounce
│   │   │   ├── radar_service.py # Radar beacon management
│   │   │   ├── stale_detector.py# Background stale/offline check
│   │   │   └── road_graph.py    # Road graph in-memory model
│   │   └── simulator/
│   │       ├── vehicle_sim.py   # Vehicle telemetry simulator
│   │       ├── radar_sim.py     # Radar detection simulator
│   │       └── scenarios.py     # Demo scenario scripts
│   ├── data/
│   │   ├── mine_graph.json      # Road network definition
│   │   └── default_config.yaml  # Configurable thresholds
│   ├── requirements.txt
│   └── run.py                   # Entry point
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Root component + WS setup
│   │   ├── api/
│   │   │   ├── client.js        # REST API helpers
│   │   │   └── websocket.js     # WebSocket manager
│   │   ├── stores/              # Zustand state stores
│   │   ├── components/
│   │   │   ├── layout/          # Header, MainLayout, Scenarios, Diagnostics
│   │   │   ├── map/             # MineMap, VehicleMarker, HotspotLayer
│   │   │   ├── driver/          # DriverSafetyDashboard
│   │   │   ├── panels/          # VehicleList, AlertPanel, SystemHealth
│   │   │   └── ui/              # Vehicle illustrations
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## ⚙️ Configuration

All thresholds are in `backend/data/default_config.yaml`:

```yaml
# Vehicle state detection
stale_threshold_seconds: 10      # No telemetry for this → STALE
offline_threshold_seconds: 30    # No telemetry for this → OFFLINE

# Risk engine thresholds
dist_critical_meters: 3.0
dist_high_meters: 5.0
dist_warning_meters: 10.0
approach_min_closing_speed_mps: 1.0

# Alert debouncing
risk_debounce_ticks: 3           # Ticks before alert fires
risk_downgrade_ticks: 6          # Ticks before alert resolves
blind_corner_threshold_multiplier: 0.7  # Tighter thresholds at blind corners
```

---

## 🧠 Risk Engine Logic

The backend estimates closing speed from headings and vehicle speeds. It multiplies physical distance by a factor that can decrease on a shared blind corner or in low visibility. The smaller factor applies if both conditions are present.

For pairs that pass the approach checks, the default effective distance bands are:

| Effective distance | Control room |
|---|---|
| Below 3 m | Critical |
| 3 m to less than 5 m | High risk, shown as critical |
| 5 m to less than 10 m | Warning |
| 10 m or more | Safe |

Driver view uses physical distance and the separate 10 m and 20 m thresholds described above. The two views can show different levels for the same pair.

Every alert includes a human-readable reason explaining the risk.

---

## 🔌 API Endpoints

| Method | Endpoint                   | Description                       |
|--------|----------------------------|-----------------------------------|
| `POST` | `/api/v1/telemetry`        | Ingest vehicle telemetry          |
| `GET`  | `/api/v1/vehicles`         | List all vehicles with live state |
| `GET`  | `/api/v1/roads`            | Full road graph                   |
| `GET`  | `/api/v1/alerts`           | Active alerts                     |
| `GET`  | `/api/v1/alerts/history`   | Alert history                     |
| `GET`  | `/api/v1/radar/beacons`    | Radar beacon status               |
| `POST` | `/api/v1/radar/detections` | Report radar detection            |
| `POST` | `/api/v1/scenario/{name}`  | Trigger demo scenario             |
| `GET`  | `/api/v1/health`           | System health                     |
| `WS`   | `/ws`                      | Real-time updates                 |

---

## 🎨 Design System

| Color        | Hex       | Usage                             |
|--------------|-----------|-----------------------------------|
| Primary Blue | `#2FA4D7` | Actions, normal states, SAFE risk |
| Warm Cream   | `#F5E9D8` | Backgrounds, surfaces             |
| Dark Brown   | `#3E2C23` | Text, structural elements         |
| Orange       | `#E76F2E` | Warnings, CAUTION risk            |
| Red          | `#DC2626` | CRITICAL risk                     |

Risk badges maintain semantic meaning regardless of theme.

---

## 🔧 Tech Stack

| Layer              | Technology                                      |
|--------------------|-------------------------------------------------|
| Frontend           | React 19, Vite 8, Tailwind CSS 4, Zustand, GSAP, Lenis|
| Map                | React-Leaflet + OpenStreetMap                   |
| Backend            | Python 3.11+, FastAPI, aiosqlite                |
| Database           | SQLite                                          |
| Real-time          | WebSocket (FastAPI native)                      |
| Communication      | REST + WebSocket                                |
| Hardware Interface | Modular telemetry API (LoRa/ESP32 ready)        |

---

## 📝 Edge Cases Handled

- **GPS Jumps** — Rejects impossible position changes
- **Duplicate Packets** — Deduplication via message ID
- **Out-of-Order Packets** — Sequence number validation
- **Missing Telemetry** — LIVE → STALE → OFFLINE state machine
- **Stopped Vehicles** — Treated as static hazards, not ignored
- **Non-Equipped Vehicles** — Radar-only detection at blind corners
- **Alert Oscillation** — Hysteresis prevents rapid flickering
- **GPS Degradation** — Marked as DEGRADED, conservative thresholds
- **Malformed Packets** — Rejected safely, logged
- **Road Changes** — Graph is JSON-configurable

---

## 🧪 Testing the Backend

```bash
# Test health endpoint
curl http://localhost:8000/api/v1/health

# List tracked vehicles
curl http://localhost:8000/api/v1/vehicles

# Get road graph
curl http://localhost:8000/api/v1/roads

# Trigger scenario
curl -X POST http://localhost:8000/api/v1/scenario/1
```

---

## 👥 Team

Built for **Smart India Hackathon 2026**

| Name                    | Department                                                   |
|-------------------------|--------------------------------------------------------------|
| Priyansha Gour          | Electronics and Telecommunication Engineering (E&TC)         |
| Dhakshayini Usha R      | Electronics and Telecommunication Engineering (E&TC)         |
| Mishree Kalaria         | Electronics and Telecommunication Engineering (E&TC)         |       |
| Harman                  | Computer Science and Engineering (CSE)                       |



---

## 📄 License

MIT License

---

<div align="center">

**HaulSight** — Because every miner deserves to go home safe.

</div>
