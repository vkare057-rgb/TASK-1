# Smart IoT Environmental Monitoring and Automation System

An interactive, user-friendly, and educational full-stack Internet of Things (IoT) simulator designed to teach students the fundamentals of telemetry pipelines, sensor data structures, local SQL databases, and closed-loop control automation rules.

---

## 📖 Project Overview

This project is a beginner-friendly sandbox showing how hardware nodes report environmental sensor data through local gateways, store metrics in structured query tables, and execute real-time automation feedback loops.

#### Core Simulation Parameters:
*   **Sensor Polling Period:** 5 Seconds (Continuous local loop)
*   **Ambient Temperature Boundaries:** 20°C - 40°C
*   **Relative Humidity Boundaries:** 30% - 90%
*   **PIR Motion Probability:** 30% per check

#### Active Actuator Hardware Rules:
1.  **Industrial Exhaust Fan / Ventilator:** Cycles **ON** if the current ambient temperature climbs above **35°C** (customizable boundary); otherwise power remains **OFF**.
2.  **Gateway Hallway LED Light:** Cycles **ON** immediately if motion is captured by the Passive Infrared (PIR) simulated grid; otherwise turns **OFF**.

---

## 🛠️ IoT Architecture & Pipeline

This system mirrors industrial SCADA and smart home automation frameworks by operating across a classic 5-Layer IoT pipeline:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 1. PHYS SENSORS │ ────> │  2. CLIENT GW   │ ────> │  3. DATABASE    │
│  Temp / Humid   │       │  Data Packaging │       │ SQLite-like DB  │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                                             │
┌─────────────────┐       ┌─────────────────┐                │
│    5. USER      │ <──── │  4. PRESENTATION│ <──────────────┘
│ Actuator Overr  │       │ Recharts / UI   │
└─────────────────┘       └─────────────────┘
```

1.  **Physical Sensors (Data Collection):** Simulated DHT11 probes and motion sensors gather environmental temperature, humidity percent, and movement state.
2.  **Gateway Controller (Packaging):** The local microcontroller packages GPIO values into standard JSON structures and streams them using endpoint pathways.
3.  **Local Storage (Persistence):** An SQLite-like storage system registers incoming ticks with accurate server timestamps, archiving details into historical telemetry registers.
4.  **Presentation Web App (Dashboard):** Responsive web server rendering telemetry plots (Recharts) and actuator logs.
5.  **Target Actuators (Automation):** Relay switches toggle unshielded loads (forcing virtual fans to spin and LED light filaments to glow) based on user-configured rules.

---

## 💻 Tech Stack & Deployment

We built this system using a fast full-stack design compatible with production hosting:

*   **Frontend:** React 19, TypeScript, Recharts (Responsive Line Graphs), Lucide Icons, and custom Tailwind CSS.
*   **Backend Server:** Node.js Express API.
*   **Database:** Structured JSON-file DB reflecting standard SQLite query records and limits.
*   **Build Compiler:** vite bundled with esbuild for container cold-starts.

---

## ⚙️ Local Installation Steps

Follow these steps to pull, install, and run this project safely in your local terminal:

### Prerequisites
Make sure you have Node.js (v18 or higher) and npm installed:
```bash
node --version
npm --version
```

### 1. Clone & Setup Directory
```bash
git clone https://github.com/YOUR_USERNAME/smart-iot-environmental-monitoring.git
cd smart-iot-environmental-monitoring
```

### 2. Install Project Dependencies
Install standard compilation modules and visual styling libraries inside the node folder:
```bash
npm install
```

### 3. Run Development Server
Boot the Express API backend and run the Vite UI module concurrently:
```bash
npm run dev
```
Open your web browser and navigate to **`http://localhost:3000`** to interact with the simulated hardware grid.

### 4. Build for Production Container
Generate bundled static resources and compile the server entry-point to optimize load speeds:
```bash
npm run build
npm start
```

---

## 📸 Dashboard Preview & Screenshots

*Below is a visual layout of what the interactive tabs deliver:*

#### 📊 Live Monitoring Console
![Dashboard Page Placeholder](https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80)
*Displays three-way environmental dials (Temp, Humidity, Motion) synced with continuous line-plot trend charts and live status meters.*

#### ⚙️ Automation Rule Builder
![Automation Configuration Page](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80)
*Allows users to slide warm temperature thresholds or toggle manual hardware overrides to see fans spin and bulbs turn on in the simulation panel.*

#### 📋 System Database Logs
![Telemetry logs table](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80)
*Enables searching over historical lines, clearing db tables, and immediate CSV downloads.*

---

## 🌐 GitHub Repository Link

Access the official repository to clone, fork, or fork-merge branches:
👉 **[GitHub Repo Placeholder](https://github.com/vkare057/smart-iot-environmental-monitoring-automation)**

---

## 🚀 Future Enhancements

Here are great ideas to expand this into a physical school project:
1.  **ESP32 integration:** Replace the `server.ts` interval with actual Wi-Fi POST calls from a physical ESP32 module fitted with DHT22 and HC-SR501 PIR sensors.
2.  **WebSocket Syncing:** Integrate WebSockets (`socket.io`) to stream metrics instantly to the browser without polling checks.
3.  **Physical Actuator Relays:** Link a 5V relay shield on a Raspberry Pi pins, executing physical fan power cycles when threshold triggers evaluate.
4.  **AI predictive triggers:** Deploy simple linear regressions to anticipate overheating states 10 minutes in advance.
