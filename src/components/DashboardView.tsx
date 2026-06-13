import React from "react";
import { LogEntry, AutomationRules } from "../types.js";
import { 
  Thermometer, 
  Droplets, 
  Eye, 
  EyeOff, 
  Wind, 
  Lightbulb, 
  Clock, 
  Play, 
  RefreshCw,
  AlertTriangle,
  Info
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";

interface DashboardViewProps {
  latest: LogEntry;
  rules: AutomationRules;
  history: LogEntry[];
  onForceSimulate: () => void;
  isSimulating: boolean;
  onNavigateToAutomation: () => void;
  onNavigateToAbout: () => void;
}

export default function DashboardView({
  latest,
  rules,
  history,
  onForceSimulate,
  isSimulating,
  onNavigateToAutomation,
  onNavigateToAbout
}: DashboardViewProps) {
  
  // Format dates for line charts to make them highly readable
  const chartData = history.map((item) => {
    const d = new Date(item.timestamp);
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return {
      ...item,
      timeLabel: timeStr,
      // Rounded values for elegance
      temp: Number(item.temperature.toFixed(1)),
      humidity: Number(item.humidity.toFixed(1))
    };
  });

  // Calculate some analytics
  const averageTemp = history.length > 0 
    ? (history.reduce((acc, curr) => acc + curr.temperature, 0) / history.length).toFixed(1)
    : "0";
  const maxTemp = history.length > 0
    ? Math.max(...history.map(h => h.temperature)).toFixed(1)
    : "0";
  const minTemp = history.length > 0
    ? Math.min(...history.map(h => h.temperature)).toFixed(1)
    : "0";

  // Last update human text
  const lastUpdateTime = React.useMemo(() => {
    if (!latest.timestamp) return "Never";
    const d = new Date(latest.timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }, [latest.timestamp]);

  return (
    <div className="space-y-6" id="iot-dashboard-container">
      {/* Header and simulation prompt */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-2xl p-6 md:p-8 text-white shadow-md">
        <div className="md:flex md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-sans font-bold tracking-tight">Smart Environmental Dashboard</h1>
            <p className="mt-2 text-blue-100 max-w-2xl text-sm leading-relaxed">
              Live view of Simulated IoT Environmental node sending metrics to local controller database. The simulation updates every 5 seconds.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <button
              onClick={onForceSimulate}
              disabled={isSimulating}
              id="dashboard-simulate-btn"
              className="px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 font-medium rounded-xl text-sm shadow transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${isSimulating ? "animate-spin" : ""}`} />
              Trigger Sensor Read
            </button>
            <button
              onClick={onNavigateToAbout}
              className="px-4 py-2.5 bg-blue-600/30 hover:bg-blue-600/50 text-white font-medium rounded-xl text-sm border border-blue-500/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Info className="h-4 w-4" />
              How it Works
            </button>
          </div>
        </div>
      </div>

      {/* Grid of latest telemetry & device controllers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CARDS: ENVIRONMENT SENSORS */}
        {/* 1. Temp card */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between" id="sensor-card-temp">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-gray-500 text-xs font-mono font-medium uppercase tracking-wider">Ambient Temperature</span>
              <div className="mt-2 text-4xl font-sans font-bold text-gray-900 tracking-tight flex items-baseline">
                {latest.temperature.toFixed(1)}
                <span className="text-xl font-medium text-gray-500 ml-1">°C</span>
              </div>
            </div>
            <div className={`p-3 rounded-xl ${latest.temperature > rules.tempThreshold ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"}`}>
              <Thermometer className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
              Avg: {averageTemp}°C
            </span>
            <span>Range: {minTemp}°C - {maxTemp}°C</span>
          </div>
        </div>

        {/* 2. Humidity card */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between" id="sensor-card-humidity">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-gray-500 text-xs font-mono font-medium uppercase tracking-wider">Relative Humidity</span>
              <div className="mt-2 text-4xl font-sans font-bold text-gray-900 tracking-tight flex items-baseline">
                {latest.humidity.toFixed(1)}
                <span className="text-xl font-medium text-gray-500 ml-1">%</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 text-cyan-600">
              <Droplets className="h-6 w-6" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 flex justify-between items-center">
            <span>Critical range: &gt; 80% RH</span>
            <span className="font-mono text-[10px] bg-cyan-50 text-cyan-700 px-2 py-0.5 rounded-full font-semibold">Dry to Moist</span>
          </div>
        </div>

        {/* 3. Motion card */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between" id="sensor-card-motion">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-gray-500 text-xs font-mono font-medium uppercase tracking-wider">Motion Detector</span>
              <div className="mt-2 flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${latest.motion ? "bg-green-500 animate-pulse" : "bg-gray-300"}`}></span>
                <span className="text-2xl font-sans font-semibold text-gray-900">
                  {latest.motion ? "Detected" : "No Motion"}
                </span>
              </div>
            </div>
            <div className={`p-3 rounded-xl ${latest.motion ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"}`}>
              {latest.motion ? <Eye className="h-6 w-6" /> : <EyeOff className="h-6 w-6" />}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>PIR Sensor Simulator</span>
            <span>Update: {lastUpdateTime}</span>
          </div>
        </div>

      </div>

      {/* Grid: Appliance statuses + quick rule status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Device states */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs" id="automation-actuator-panel">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-sans font-bold text-gray-900">Active Actuators (Outputs)</h2>
            <button 
              onClick={onNavigateToAutomation}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              Configure Logic
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Actuator 1: Fan */}
            <div className={`p-5 rounded-2xl border transition-all ${
              latest.fan_status 
                ? "bg-blue-50/60 border-blue-200 text-blue-900 shadow-xs" 
                : "bg-gray-50/80 border-gray-200 text-gray-500"
            }`}>
              <div className="flex justify-between items-center">
                <div className="p-2.5 rounded-xl bg-white shadow-xs border border-gray-100">
                  <Wind className={`h-5 w-5 ${latest.fan_status ? "text-blue-600 animate-spin" : "text-gray-400"}`} style={{ animationDuration: "3s" }} />
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  latest.fan_status ? "bg-blue-100/85 text-blue-700" : "bg-gray-200 text-gray-600"
                }`}>
                  {latest.fan_status ? "ON" : "OFF"}
                </span>
              </div>
              <h3 className="mt-4 font-sans font-bold text-gray-900 text-sm">Smart Ventilator / Fan</h3>
              <p className="mt-1 text-xs text-gray-500 leading-normal">
                {rules.manualMode 
                  ? "Manual override active" 
                  : `Triggers automatically on temperature > ${rules.tempThreshold}°C`}
              </p>
            </div>

            {/* Actuator 2: Light */}
            <div className={`p-5 rounded-2xl border transition-all ${
              latest.light_status 
                ? "bg-amber-50/60 border-amber-200 text-amber-900 shadow-sm" 
                : "bg-gray-50/80 border-gray-200 text-gray-500"
            }`}>
              <div className="flex justify-between items-center">
                <div className="p-2.5 rounded-xl bg-white shadow-xs border border-gray-100">
                  <Lightbulb className={`h-5 w-5 ${latest.light_status ? "text-amber-500 fill-amber-100 animate-pulse" : "text-gray-400"}`} />
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  latest.light_status ? "bg-amber-100 text-amber-700" : "bg-gray-200 text-gray-600"
                }`}>
                  {latest.light_status ? "ON" : "OFF"}
                </span>
              </div>
              <h3 className="mt-4 font-sans font-bold text-gray-900 text-sm">Smart Gateway Light</h3>
              <p className="mt-1 text-xs text-gray-500 leading-normal">
                {rules.manualMode 
                  ? "Manual override active" 
                  : "Turns ON when local Motion is Detected"}
              </p>
            </div>
          </div>
        </div>

        {/* Current status info bar */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between" id="active-rules-status-bar">
          <div>
            <h2 className="text-lg font-sans font-bold text-gray-900 mb-2">Automation Status</h2>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Our IoT Gateway evaluates conditions locally. The current system operation parameters are running flawlessly.
            </p>
            
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-medium border-b border-gray-50 pb-2">
                <span className="text-gray-500">Operation Mode:</span>
                <span className={`font-semibold ${rules.manualMode ? "text-amber-600" : "text-blue-600"}`}>
                  {rules.manualMode ? "MANUAL OVERRIDE" : "FULLY AUTOMATIC (AI/RULES)"}
                </span>
              </div>
              <div className="flex justify-between text-xs font-medium border-b border-gray-50 pb-2">
                <span className="text-gray-500">Active Temp Threshold:</span>
                <span className="font-semibold text-gray-800">{rules.tempThreshold}°C</span>
              </div>
              <div className="flex justify-between text-xs font-medium pb-1">
                <span className="text-gray-500">Communication Node:</span>
                <span className="font-mono text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">LOCAL_SQL_GATEWAY_V1</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex gap-2.5 mt-4">
            <span className="p-1 rounded bg-amber-100 text-amber-800 h-6">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
            <div className="text-[11px] text-amber-800 leading-normal">
              <strong>Interactive Learning Mode:</strong> Try manually setting custom threshold temp triggers on the <span className="font-semibold underline cursor-pointer" onClick={onNavigateToAutomation}>Automation Tab</span>!
            </div>
          </div>
        </div>

      </div>

      {/* Recharts graph panel */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs" id="dashboard-graphics-panel">
        <div className="sm:flex sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-lg font-sans font-bold text-gray-900">Historical Telemetry Line Graphs</h2>
            <p className="text-xs text-gray-500 mt-1">Real-time charts of the last 40 telemetry logs refreshed live.</p>
          </div>
          <div className="flex items-center gap-1.5 mt-3 sm:mt-0 bg-gray-100 py-1.5 px-3 rounded-lg text-xs text-gray-600 font-mono">
            <Clock className="h-3.5 w-3.5 text-gray-400" />
            <span>Poll Active (5s refresh)</span>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="h-80 flex flex-col items-center justify-center border border-dashed border-gray-200 rounded-xl text-gray-400 space-y-2">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-300" />
            <span>Awaiting incoming hardware state data packets...</span>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="timeLabel" 
                    tick={{ fontSize: 10, fill: '#6B7280' }} 
                    stroke="#D1D5DB"
                  />
                  <YAxis 
                    yAxisId="left"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#EF4444' }} 
                    label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10, fill: '#EF4444' } }}
                    stroke="#FCA5A5"
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right"
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: '#06B6D4' }} 
                    label={{ value: 'Humidity (%)', angle: 90, position: 'insideRight', style: { textAnchor: 'middle', fontSize: 10, fill: '#06B6D4' } }}
                    stroke="#96EBF5"
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "11px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="temp" 
                    name="Temperature (°C)" 
                    stroke="#EF4444" 
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="humidity" 
                    name="Relative Humidity (%)" 
                    stroke="#06B6D4" 
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Quick telemetry indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
              <div className="p-3 bg-gray-50/50 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 font-mono block uppercase">Logs Cached</span>
                <span className="text-sm font-sans font-semibold text-gray-700">{history.length} / 200 records</span>
              </div>
              <div className="p-3 bg-gray-50/50 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 font-mono block uppercase">Latest Temp</span>
                <span className="text-sm font-sans font-semibold text-red-600">{latest.temperature.toFixed(1)}°C</span>
              </div>
              <div className="p-3 bg-gray-50/50 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 font-mono block uppercase">Latest Humid</span>
                <span className="text-sm font-sans font-semibold text-cyan-600">{latest.humidity.toFixed(1)}%</span>
              </div>
              <div className="p-3 bg-gray-50/50 rounded-xl text-center">
                <span className="text-[10px] text-gray-400 font-mono block uppercase">Last Activity</span>
                <span className="text-sm font-sans font-semibold text-gray-600">{lastUpdateTime}</span>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
