import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar.js";
import DashboardView from "./components/DashboardView.js";
import AboutView from "./components/AboutView.js";
import AutomationView from "./components/AutomationView.js";
import LogsView from "./components/LogsView.js";
import { LogEntry, AutomationRules, ViewTab } from "./types.js";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>("dashboard");
  
  // App state
  const [latestLog, setLatestLog] = useState<LogEntry>({
    id: 0,
    timestamp: new Date().toISOString(),
    temperature: 24.5,
    humidity: 50.0,
    motion: false,
    fan_status: false,
    light_status: false,
  });

  const [rules, setRules] = useState<AutomationRules>({
    tempThreshold: 35.0,
    motionDelaySeconds: 15,
    manualMode: false,
    fanOverride: false,
    lightOverride: false,
  });

  const [history, setHistory] = useState<LogEntry[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Core retrieval function
  const fetchStatusAndRules = async () => {
    try {
      const res = await fetch("/api/sensors/latest");
      if (!res.ok) throw new Error("Server status endpoint returned an error");
      const data = await res.json();
      setLatestLog(data.latest);
      setRules(data.rules);
      setErrorText(null);
    } catch (e: any) {
      console.error("Error fetching latest state:", e);
      setErrorText("Telemetry broker offline. Checking local gateway status...");
    }
  };

  const fetchTelemetryHistory = async () => {
    try {
      const res = await fetch("/api/sensors/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error("Error fetching history:", e);
    }
  };

  const fetchFullLogs = async () => {
    try {
      const res = await fetch("/api/sensors/logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error("Error fetching database logs:", e);
    }
  };

  // Run comprehensive data fetch
  const fetchAllData = async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) setLoading(true);
    await Promise.all([
      fetchStatusAndRules(),
      fetchTelemetryHistory(),
      fetchFullLogs()
    ]);
    if (showLoadingSpinner) setLoading(false);
  };

  // Mount logic: fetch initially and set up 5-second polling interval
  useEffect(() => {
    fetchAllData(true);

    const pollingInterval = setInterval(() => {
      // Direct silent polling to match the 5-second simulation ticks
      fetchStatusAndRules();
      fetchTelemetryHistory();
      // Keep logs tab updated if the user is currently viewing it
      fetchFullLogs();
    }, 5000);

    return () => clearInterval(pollingInterval);
  }, []);

  // Force simulation tick on physical gateway
  const handleForceSimulateTick = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch("/api/sensors/simulate", { method: "POST" });
      if (res.ok) {
        // Instant reload to provide swift visual feedback (touch targets immediate change)
        await fetchAllData(false);
      }
    } catch (e) {
      console.error("Failed to post simulation instruction:", e);
    } finally {
      setIsSimulating(false);
    }
  };

  // Save customized threshold configurations
  const handleUpdateRules = async (newRules: Partial<AutomationRules>) => {
    try {
      const res = await fetch("/api/automation/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRules)
      });
      if (res.ok) {
        const data = await res.json();
        setRules(data.rules);
        // Instantly force a simulator recalculation check
        handleForceSimulateTick();
      }
    } catch (e) {
      console.error("Failed to commit rules updates:", e);
    }
  };

  // Clear full logs database
  const handleClearLogs = async () => {
    try {
      const res = await fetch("/api/sensors/clear", { method: "POST" });
      if (res.ok) {
        await fetchAllData(false);
      }
    } catch (e) {
      console.error("Failed to request logs flush:", e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans selection:bg-blue-500/20 antialiased" id="iot-app-shell">
      
      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        onTabChange={(tab) => setActiveTab(tab)} 
        onSimulateTick={handleForceSimulateTick}
        isSimulating={isSimulating}
      />

      {/* Main Core workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Notification Alert */}
        {errorText && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-xs font-mono font-semibold flex items-center gap-2.5 shadow-xs">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span>{errorText}</span>
          </div>
        )}

        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center text-gray-400 space-y-4">
            <RefreshCw className="h-10 w-10 animate-spin text-blue-500" />
            <span className="font-sans font-medium text-sm">Booting Smart IoT monitoring pipeline and loading database logs...</span>
          </div>
        ) : (
          <div className="animate-fade-in">
            {activeTab === "dashboard" && (
              <DashboardView 
                latest={latestLog} 
                rules={rules} 
                history={history}
                onForceSimulate={handleForceSimulateTick}
                isSimulating={isSimulating}
                onNavigateToAutomation={() => setActiveTab("automation")}
                onNavigateToAbout={() => setActiveTab("about")}
              />
            )}

            {activeTab === "about" && <AboutView />}

            {activeTab === "automation" && (
              <AutomationView 
                rules={rules}
                latest={latestLog}
                onUpdateRules={handleUpdateRules}
                isSaving={isSimulating}
              />
            )}

            {activeTab === "logs" && (
              <LogsView 
                logs={logs}
                onClearLogs={handleClearLogs}
                onForceSimulateTick={handleForceSimulateTick}
                isSimulating={isSimulating}
              />
            )}
          </div>
        )}
      </main>

      {/* Modern Compact Footer */}
      <footer className="bg-white border-t border-gray-150 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-400 font-mono">
          <div>
            Smart IoT Environmental Monitoring and Automation System (Full-Stack Simulator)
          </div>
          <div className="flex gap-4">
            <span>Powered by React 19 & Express.js</span>
            <span>•</span>
            <span>Target Platform: Cloud Run Node.js container</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
