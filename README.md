# GridTwin AI — Intelligent Building Digital Twin

> **"Don't just monitor buildings. Make them intelligent."**

GridTwin AI is an enterprise SaaS building operations and energy intelligence platform that constructs a live interactive digital twin of a multi-floor facility (**Smart Campus**: 5 floors, 20 rooms), pairs it with simulated IoT sensor telemetry, and applies deterministic AI anomaly detection, predictive analytics, maintenance diagnostics, and what-if optimization modeling.

---

## 1. Project Overview

Modern campuses, office towers, and commercial facilities consume massive amounts of electricity through HVAC chillers, lighting circuits, and laboratory equipment—often with 20–35% wasted due to unoccupied rooms running full cooling, uncalibrated air-handling units, and reactive maintenance.

**GridTwin AI** transforms raw building telemetry into an actionable virtual twin where facility managers can inspect every floor and room in 3D/2D, detect energy waste in real time, simulate optimization strategies, and execute automated control workflows.

> **Disclaimer:** This hackathon MVP uses **simulated IoT sensor data** (`DEMO MODE – SIMULATED IOT DATA`). Predictions, cost savings, and equipment advisories are simulated analytical estimates and do not connect to physical electrical hardware or real-world BMS controllers.

---

## 2. Problem Statement

1. **Blind Energy Wastage:** Classrooms, seminar halls, and labs frequently remain empty with AC and lighting left running for hours.
2. **Fragmented Monitoring:** Facility teams rely on disconnected spreadsheets or static meters with no spatial (room-by-room) visibility.
3. **Reactive Maintenance:** HVAC units drift silently above their power baselines due to clogged filters or refrigerant loss before failing.
4. **No Pre-Deployment ROI Modeling:** Administrators lack tools to quantify monthly and annual financial impact (in ₹) before investing in automation policies.

---

## 3. Proposed Solution

GridTwin AI unifies five pillars into one cohesive dark-mode enterprise interface:

1. **Interactive 3D & 2D Digital Twin:** Real-time Three.js 5-floor, 20-room spatial twin (plus synchronized 2D blueprint view) color-coded by operational health (`Green: Normal`, `Yellow: Warning`, `Red: Abnormal`, `Grey: Offline`).
2. **Simulated IoT Telemetry Engine:** Generates continuous readings across 120 virtual sensor channels (Temperature, Occupancy, Electricity, AC, Lighting, Equipment) with Pause/Resume and manual fault scenario injection.
3. **Deterministic AI Intelligence Engine:** Rule-based anomaly detection, AI Operations Agent reasoning, 7-day/30-day energy forecasting, predictive maintenance baseline drift checks, and alert lifecycle management.
4. **Category-Isolated What-If Optimization Simulator:** Models non-overlapping energy reductions across AC/HVAC (50%), Lighting (22%), and Equipment & Auxiliary (28%) to calculate monthly & annual ₹ savings.
5. **Simulated Automated Control & Audit Reporting:** Allows operators to approve, reject, or execute simulated control actions that update room state across the entire platform, plus CSV report exports.

---

## 4. Real-World Applications

- **Universities & Smart Campuses:** Schedule-aligned HVAC/lighting shutoff across classrooms and research labs.
- **Corporate Office Parks:** Floor-by-floor occupancy balancing and peak demand shaving.
- **Hospitals & Laboratories:** Thermal excursion alerts and equipment baseline drift monitoring.
- **Commercial Malls & Industrial Facilities:** Tariff-aware energy cost optimization and maintenance prioritization.

---

## 5. Key Features

- **Operations Overview Dashboard:** Live kW & daily kWh metrics, estimated monthly ₹ cost, floor/room occupancy stats, 4 interactive Recharts visualizations, AI recommendations, and activity stream.
- **3D Interactive Digital Twin:** Three.js OrbitControls building model with floor cutaway filter, exploded floor spacing, hover tooltips, clickable room selection, and live simulated room controls (AC, Lights, Fans, Occupancy, Offline toggle). Includes seamless 2D floor plan view and automatic WebGL fallback.
- **Simulated IoT Monitoring:** Live streaming charts, configurable tick interval, pause/resume, 120-endpoint filterable sensor table, and 1-click fault scenario triggers (`Room 204 Empty Waste`, `Lab 302 Thermal Spike`, `AC Unit 03 Drift`, `Lab 402 Gateway Offline`, `Restore Optimal Baseline`).
- **AI Intelligence Center:**
  - *AI Operations Agent:* Problem explanation + recommended action + estimated kWh/₹ savings + 1-click simulated execution.
  - *Anomaly Detection:* Configurable thresholds for high temperature, power spikes, and equipment drift.
  - *Energy Prediction:* Next 24h, 7-day, and 30-day consumption & cost estimates.
  - *Predictive Maintenance:* Advisory inspection alerts for HVAC units drifting above baseline.
  - *Alert Management:* Critical/Warning/Info filtering, Acknowledge, and Resolve workflow.
  - *Automated Control Simulation:* Approve, Reject, Execute Simulation, and Execution History.
- **Energy Analytics:** Date-range filters (`Today`, `7 Days`, `30 Days`, `6 Months`), highest-consuming floor & room leaderboards, and wastage indicators.
- **What-If Optimization Simulator:** Interactive sliders for AC (0–50%) and Lighting (0–50%), Occupancy Control and Equipment Optimization toggles, customizable tariff (default `₹8/kWh`) and monthly baseline (default `100,000 kWh`), before/after charts, and savings breakdown.
- **Reports & Settings:** 5 structured operational reports with CSV export, plus LocalStorage-persisted building metadata, tariff, simulation speed, themes, and threshold preferences.

---

## 6. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend Framework** | React 19, Vite 8, JavaScript (ES Modules), React Router v7 |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **3D Visualization** | Three.js (`WebGLRenderer`, `OrbitControls`, `Raycaster`) + 2D Blueprint Fallback |
| **Analytics & Charts** | Recharts 3 (`LineChart`, `AreaChart`, `BarChart`, `PieChart`) |
| **State & Persistence** | React Context (`BuildingContext`) + Browser `LocalStorage` |
| **AI & Simulation** | Pure JavaScript modular services (`aiEngine.js`, `iotSimulator.js`) |

---

## 7. System Architecture

```text
client/
├── index.html                        # Entry HTML & Google Fonts (Inter, JetBrains Mono)
├── vite.config.js                    # Vite + React + Tailwind v4 configuration
├── package.json
└── src/
    ├── App.jsx                       # BrowserRouter & 8-module routing
    ├── main.jsx                      # React root mount
    ├── index.css                     # Enterprise dark palette tokens & utilities
    ├── data/
    │   └── initialBuildingData.js    # Smart Campus (5 floors, 20 rooms), HVAC units, baselines
    ├── services/
    │   ├── aiEngine.js               # Anomaly detection, AI Agent, forecasting, PM, What-If math
    │   └── iotSimulator.js           # Periodic telemetry ticks, load recalculation, scenarios
    ├── context/
    │   └── BuildingContext.jsx       # Centralized state, LocalStorage sync, shared actions
    ├── components/
    │   ├── layout/
    │   │   ├── AppLayout.jsx         # Responsive shell
    │   │   ├── Sidebar.jsx           # Left navigation + live campus load footer
    │   │   └── Topbar.jsx            # Wing selector, room search, alerts bell, status
    │   ├── twin/
    │   │   ├── Building3DCanvas.jsx  # Three.js interactive 5-floor 3D model
    │   │   └── Building2DFloorPlan.jsx # Interactive 2D floor plan view / fallback
    │   └── ui/
    │       └── Primitives.jsx        # Card, StatCard, StatusBadge, DemoBanner, formatInr
    └── pages/
        ├── DashboardPage.jsx
        ├── DigitalTwinPage.jsx
        ├── IoTMonitoringPage.jsx
        ├── AIIntelligencePage.jsx
        ├── EnergyAnalyticsPage.jsx
        ├── WhatIfSimulationPage.jsx
        ├── ReportsPage.jsx
        └── SettingsPage.jsx
```

---

## 8. AI Methodology

1. **Rule-Based & Baseline-Driven Anomaly Detection:** Evaluates each room against occupancy status (`occupancy === 0` with `acStatus === 'ON'` or `lightingStatus === 'ON'`), configurable temperature bounds (`>= 27.5°C` or `<= 17.5°C`), and percentage deviation from historical room kW baseline (`>= +25%`).
2. **AI Operations Agent:** Maps detected anomalies to structured root-cause explanations, severity rankings, estimated daily kWh / monthly ₹ savings, and executable automation payloads.
3. **Energy Forecasting (Estimates):** Combines the 6-month Smart Campus baseline average with a clamped live load drift ratio (`0.70x` to `1.35x`) and weekday duty-cycle weights to project 7-day and 30-day demand.
4. **Predictive Maintenance (Advisory):** Compares each HVAC unit's live power draw against its rated baseline and filter health (`AC Unit 03` etc.) to flag efficiency degradation early without claiming deterministic failure prediction.
5. **Non-Overlapping What-If Optimization Model:** Splits baseline consumption into `50% AC/HVAC`, `22% Lighting`, and `28% Equipment & Auxiliary`. Slider and toggle reductions apply strictly within their respective categories (`1 - (1 - slider) * (1 - occupancyFactor)`), preventing double-counting across the whole building.

---

## 9. Installation Instructions

Prerequisites: **Node.js 20+** and **npm 10+**.

```bash
cd client
npm install
```

*(On Windows PowerShell where `npm.ps1` script execution is restricted, use `npm.cmd install`.)*

---

## 10. How to Run the Application

Start the Vite development server:

```bash
cd client
npm run dev
```

*(Or `npm.cmd run dev` in restricted Windows PowerShell.)*

Build for production:

```bash
cd client
npm run build
```

---

## 11. Demo Instructions (Hackathon Walkthrough)

1. **Start on Dashboard (`/`):** Highlight Smart Campus KPIs, live 24h load curve, floor-wise bar chart, and AI Operations recommendations.
2. **Open Digital Twin (`/digital-twin`):** Orbit the 5-floor 3D building, toggle **Explode Floors**, filter **Floor 2**, and click red **Room 204** to show `0 occupants` with AC & Lights ON.
3. **Trigger Scenarios in IoT Monitoring (`/iot-monitoring`):** Click **Thermal Spike (Lab 302)** or **AC Unit 03 Efficiency Drift**, then pause/resume the live telemetry stream.
4. **Resolve via AI Intelligence (`/ai-intelligence`):** Review the AI Operations Agent explanation for Room 204, switch to **Automated Control Sim**, click **Execute Simulation**, and watch Room 204 turn Green (`Normal`) in the Digital Twin and Dashboard.
5. **Run What-If Optimization (`/what-if`):** Keep `100,000 kWh` and `₹8/kWh`, adjust AC/Lighting sliders, click **RUN OPTIMIZATION SIMULATION**, and present the Before vs After kWh and ₹ annual savings charts.
6. **Export Audit CSV (`/reports`):** Switch across the 5 report tabs and click **Export Current Report (CSV)**.

---

## 12. Limitations

- Telemetry values are generated client-side in JavaScript (`DEMO MODE – SIMULATED IOT DATA`); no physical MQTT/Modbus/BACnet hardware is connected.
- State persistence uses browser `LocalStorage` rather than a multi-tenant cloud database.
- Predictive maintenance and What-If savings figures are heuristic estimates intended for demonstration and planning.

---

## 13. Future Enhancements

- **Backend Integration:** Connect the modular `services/` layer to a Node.js + Express REST/WebSocket API with PostgreSQL/TimescaleDB time-series storage.
- **Live BMS Protocols:** Ingest real telemetry via MQTT, Modbus TCP, or BACnet gateways.
- **ML Load Forecasting:** Train historical LSTM/Prophet models on multi-year campus weather and academic calendar schedules.
- **Multi-Building Portfolio View:** Manage multiple campuses and regional tariff slabs from one centralized control plane.
