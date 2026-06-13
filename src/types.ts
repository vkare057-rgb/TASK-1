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
  motionDelaySeconds: number;
  manualMode: boolean;
  fanOverride: boolean;
  lightOverride: boolean;
}

export type ViewTab = "dashboard" | "about" | "automation" | "logs";
