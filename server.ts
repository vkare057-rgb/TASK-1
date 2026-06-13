import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { db, LogEntry } from "./src/server/database.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Helper utility to generate a simulated sensor reading
  function generateTelemetryTick(): LogEntry {
    const rules = db.getRules();
    
    // Generate values matching guidelines:
    // Temperature: 20°C - 40°C
    // Humidity: 30% - 90%
    // Motion: Detected / Not Detected (boolean)
    const temp = Number((20 + Math.random() * 20).toFixed(1));
    const hum = Number((30 + Math.random() * 60).toFixed(1));
    const motion = Math.random() > 0.7; // 30% chance of motion

    let fanStatus = false;
    let lightStatus = false;

    if (rules.manualMode) {
      fanStatus = rules.fanOverride;
      lightStatus = rules.lightOverride;
    } else {
      // Automatic rules
      // If temperature > 35°C (or tempThreshold): Fan = ON, else Fan = OFF
      fanStatus = temp > rules.tempThreshold;
      // If motion detected: Light = ON, else Light = OFF
      lightStatus = motion;
    }

    const timestamp = new Date().toISOString();
    
    return db.addLog({
      timestamp,
      temperature: temp,
      humidity: hum,
      motion,
      fan_status: fanStatus,
      light_status: lightStatus
    });
  }

  // Set up 5-second dynamic interval background simulator
  let simulationInterval: NodeJS.Timeout;
  function startSimulation() {
    clearInterval(simulationInterval);
    simulationInterval = setInterval(() => {
      try {
        const newEntry = generateTelemetryTick();
        console.log(`[IoT Simulator Task] Telemetry updated. Temp: ${newEntry.temperature}°C, Motion: ${newEntry.motion}, Fan: ${newEntry.fan_status ? 'ON' : 'OFF'}`);
      } catch (e) {
        console.error("Error generating background sensor readings:", e);
      }
    }, 5000);
  }

  // Start background monitoring tasks
  startSimulation();

  // API ROUTE: Get Latest Telemetry
  app.get("/api/sensors/latest", (req, res) => {
    const latest = db.getLatest();
    const rules = db.getRules();
    res.json({
      latest: latest || {
        id: 0,
        timestamp: new Date().toISOString(),
        temperature: 24.5,
        humidity: 55,
        motion: false,
        fan_status: false,
        light_status: false
      },
      rules
    });
  });

  // API ROUTE: Get Last N records for line graphs (e.g. Chart.js / Recharts)
  app.get("/api/sensors/history", (req, res) => {
    const logs = db.getLogs();
    // Return last 40 entries for elegant dynamic chart rendering
    const sliceCount = 40;
    const history = logs.slice(-sliceCount);
    res.json(history);
  });

  // API ROUTE: Get All logs for Logs tab query
  app.get("/api/sensors/logs", (req, res) => {
    const logs = db.getLogs();
    // Newest entries first for tabular display
    res.json([...logs].reverse());
  });

  // API ROUTE: Trigger Manual Telemetry reading instantly
  app.post("/api/sensors/simulate", (req, res) => {
    try {
      const manualEntry = generateTelemetryTick();
      res.json({ success: true, log: manualEntry });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API ROUTE: Reset database logs
  app.post("/api/sensors/clear", (req, res) => {
    db.clearLogs();
    res.json({ success: true, message: "Logs database has been reset." });
  });

  // API ROUTE: Fetch automation setup
  app.get("/api/automation/rules", (req, res) => {
    res.json(db.getRules());
  });

  // API ROUTE: Save modified automation rule limits
  app.post("/api/automation/rules", (req, res) => {
    try {
      const { tempThreshold, motionDelaySeconds, manualMode, fanOverride, lightOverride } = req.body;
      const updated = db.updateRules({
        tempThreshold: tempThreshold !== undefined ? Number(tempThreshold) : undefined,
        motionDelaySeconds: motionDelaySeconds !== undefined ? Number(motionDelaySeconds) : undefined,
        manualMode: manualMode !== undefined ? Boolean(manualMode) : undefined,
        fanOverride: fanOverride !== undefined ? Boolean(fanOverride) : undefined,
        lightOverride: lightOverride !== undefined ? Boolean(lightOverride) : undefined,
      });
      res.json({ success: true, rules: updated });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // API ROUTE: Download historical logs as CSV
  app.get("/api/sensors/csv", (req, res) => {
    try {
      const logs = db.getLogs();
      const headers = ["ID", "Timestamp (UTC)", "Temperature (°C)", "Humidity (%)", "Motion Detected", "Fan Status", "Light Status"];
      
      const csvRows = logs.map(log => [
        log.id,
        log.timestamp,
        log.temperature,
        log.humidity,
        log.motion ? "Detected" : "Not Detected",
        log.fan_status ? "ON" : "OFF",
        log.light_status ? "ON" : "OFF"
      ]);

      const csvContent = [
        headers.join(","),
        ...csvRows.map(row => row.map(val => `"${val}"`).join(","))
      ].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=iot_environmental_logs.csv");
      res.status(200).send(csvContent);
    } catch (e: any) {
      res.status(500).send("Failed to export telemetry CSV data.");
    }
  });

  // Hook up Vite development server middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Host production build files from the client dist bundle
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Smart IoT Web System] Running at http://localhost:${PORT}`);
  });
}

startServer();
