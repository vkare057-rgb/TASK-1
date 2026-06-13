import fs from "fs";
import path from "path";

export interface LogEntry {
  id: number;
  timestamp: string;
  temperature: number;
  humidity: number;
  motion: boolean;
  fan_status: boolean;
  light_status: boolean;
}

export interface AutomationRules {
  tempThreshold: number;
  motionDelaySeconds: number; // Duration to keep light ON after motion
  manualMode: boolean;
  fanOverride: boolean;
  lightOverride: boolean;
}

const DB_FILE = path.join(process.cwd(), "database_json.db");

class Database {
  private logs: LogEntry[] = [];
  private rules: AutomationRules = {
    tempThreshold: 35.0,
    motionDelaySeconds: 15,
    manualMode: false,
    fanOverride: false,
    lightOverride: false,
  };
  private nextId = 1;

  constructor() {
    this.load();
    if (this.logs.length === 0) {
      this.seedMockData();
    }
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const data = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(data);
        this.logs = parsed.logs || [];
        this.rules = parsed.rules || this.rules;
        this.nextId = parsed.nextId || (this.logs.length > 0 ? Math.max(...this.logs.map(l => l.id)) + 1 : 1);
        console.log(`[Database] Loaded ${this.logs.length} logs and system rules.`);
      } else {
        this.save();
      }
    } catch (e) {
      console.error("[Database] Failed to load database file, initializing empty:", e);
      this.logs = [];
      this.nextId = 1;
    }
  }

  private save() {
    try {
      const data = JSON.stringify({
        logs: this.logs,
        rules: this.rules,
        nextId: this.nextId
      }, null, 2);
      fs.writeFileSync(DB_FILE, data, "utf-8");
    } catch (e) {
      console.error("[Database] Failed to write database file:", e);
    }
  }

  private seedMockData() {
    console.log("[Database] Database is empty. Seeding historical IoT logs memory...");
    const now = new Date();
    // Generate 30 logs at 5-minute intervals in the past
    for (let i = 30; i >= 1; i--) {
      const logTime = new Date(now.getTime() - i * 5 * 60 * 1000);
      const temp = Number((22 + Math.random() * 15).toFixed(1)); // 22°C to 37°C
      const hum = Number((40 + Math.random() * 45).toFixed(1));  // 40% to 85%
      const motion = Math.random() > 0.7;
      
      // Apply rules
      const fan = temp > this.rules.tempThreshold;
      const light = motion;

      const entry: LogEntry = {
        id: this.nextId++,
        timestamp: logTime.toISOString(),
        temperature: temp,
        humidity: hum,
        motion: motion,
        fan_status: fan,
        light_status: light
      };
      this.logs.push(entry);
    }
    this.save();
  }

  public getLogs(): LogEntry[] {
    return this.logs;
  }

  public addLog(entry: Omit<LogEntry, "id">): LogEntry {
    const fullEntry: LogEntry = {
      ...entry,
      id: this.nextId++
    };
    
    // Maintain maximum 200 logs to prevent unbounded file growth in long deployments
    if (this.logs.length >= 200) {
      this.logs.shift();
    }
    
    this.logs.push(fullEntry);
    this.save();
    return fullEntry;
  }

  public getLatest(): LogEntry | null {
    if (this.logs.length === 0) return null;
    return this.logs[this.logs.length - 1];
  }

  public getRules(): AutomationRules {
    return this.rules;
  }

  public updateRules(newRules: Partial<AutomationRules>) {
    this.rules = { ...this.rules, ...newRules };
    this.save();
    return this.rules;
  }

  public clearLogs() {
    this.logs = [];
    this.nextId = 1;
    this.seedMockData();
    return this.logs;
  }
}

export const db = new Database();
