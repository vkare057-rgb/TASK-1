import React, { useState } from "react";
import { AutomationRules, LogEntry } from "../types.js";
import { 
  Settings, 
  HelpCircle, 
  Wind, 
  Lightbulb, 
  ToggleLeft, 
  ToggleRight, 
  Save, 
  AlertCircle,
  HelpCircle as QuestionIcon,
  Zap,
  Info
} from "lucide-react";

interface AutomationViewProps {
  rules: AutomationRules;
  latest: LogEntry;
  onUpdateRules: (newRules: Partial<AutomationRules>) => void;
  isSaving: boolean;
}

export default function AutomationView({
  rules,
  latest,
  onUpdateRules,
  isSaving
}: AutomationViewProps) {
  // Local state for edits
  const [tempThreshold, setTempThreshold] = useState<number>(rules.tempThreshold || 35.0);
  const [manualMode, setManualMode] = useState<boolean>(rules.manualMode || false);
  const [fanOverride, setFanOverride] = useState<boolean>(rules.fanOverride || false);
  const [lightOverride, setLightOverride] = useState<boolean>(rules.lightOverride || false);

  const [message, setMessage] = useState<string | null>(null);

  // Sync state if prop changes
  React.useEffect(() => {
    setTempThreshold(rules.tempThreshold);
    setManualMode(rules.manualMode);
    setFanOverride(rules.fanOverride);
    setLightOverride(rules.lightOverride);
  }, [rules]);

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRules({
      tempThreshold: Number(tempThreshold),
      manualMode,
      fanOverride,
      lightOverride
    });
    setMessage("Rules successfully synced key parameters with backend database controller.");
    setTimeout(() => setMessage(null), 4000);
  };

  const toggleManualControl = (type: "fan" | "light") => {
    if (type === "fan") {
      const next = !fanOverride;
      setFanOverride(next);
      onUpdateRules({ fanOverride: next, manualMode: true });
    } else {
      const next = !lightOverride;
      setLightOverride(next);
      onUpdateRules({ lightOverride: next, manualMode: true });
    }
  };

  const handleModeChange = (mode: boolean) => {
    setManualMode(mode);
    onUpdateRules({ manualMode: mode });
  };

  return (
    <div className="space-y-6" id="iot-automation-view">
      
      {/* Overview Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs">
        <h1 className="text-2xl font-sans font-bold text-gray-900 mb-2">Actuator Automation & Rule Engine</h1>
        <p className="text-sm text-gray-500 leading-relaxed max-w-3xl">
          Physical IoT controllers continuously process sensor updates against built-in algorithms. Modify rules below to customize response parameters or override automation entirely to manually cycle the relays.
        </p>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-xs text-green-850 font-medium flex items-center gap-2">
          <Zap className="h-4 w-4 text-green-500" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* FORM: RULE SETTINGS */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-xs p-6 flex flex-col justify-between">
          <form onSubmit={handleSaveRules} className="space-y-6">
            
            {/* Choose Mode */}
            <div>
              <label className="text-xs font-mono font-bold text-gray-400 block uppercase mb-3">Gateway Controller Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  id="btn-mode-auto"
                  onClick={() => handleModeChange(false)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    !manualMode 
                      ? "bg-blue-50/60 border-blue-400 text-blue-900 ring-1 ring-blue-400"
                      : "bg-gray-50 border-gray-200 hover:bg-gray-100/50"
                  }`}
                >
                  <span className="font-sans font-bold text-sm block text-gray-950">Automatic Rules</span>
                  <span className="text-[11px] text-gray-500 block mt-1 leading-normal">
                    Let the rule engine evaluate thresholds live against telemetry.
                  </span>
                </button>

                <button
                  type="button"
                  id="btn-mode-manual"
                  onClick={() => handleModeChange(true)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    manualMode 
                      ? "bg-amber-50/60 border-amber-400 text-amber-900 ring-1 ring-amber-400"
                      : "bg-gray-50 border-gray-200 hover:bg-gray-100/50"
                  }`}
                >
                  <span className="font-sans font-bold text-sm block text-gray-950">Manual Override</span>
                  <span className="text-[11px] text-gray-500 block mt-1 leading-normal">
                    Manually force Fan & Light state ignoring environmental values.
                  </span>
                </button>
              </div>
            </div>

            {/* Threshold Slider */}
            <div className={`space-y-3 transition-opacity ${manualMode ? "opacity-50 pointer-events-none" : "opacity-100"}`}>
              <div className="flex justify-between items-center">
                <label className="text-xs font-mono font-bold text-gray-450 uppercase">
                  Ventilator Temperature Trigger Threshold
                </label>
                <span className="text-sm font-sans font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {tempThreshold}°C
                </span>
              </div>
              <p className="text-[11px] text-gray-400 leading-normal">
                If simulated Temperature climbs above this target value, the Relay switches the Fan to "ON"—otherwise the Fan remains offline ("OFF").
              </p>
              <input
                type="range"
                min="20"
                max="40"
                step="0.5"
                value={tempThreshold}
                onChange={(e) => setTempThreshold(Number(e.target.value))}
                id="threshold-temp-slider"
                className="w-full accent-blue-600 cursor-ew-resize h-1.5 bg-gray-200 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>20°C (Sensitive)</span>
                <span>30°C</span>
                <span>35°C (Default)</span>
                <span>40°C (Crucial)</span>
              </div>
            </div>

            {/* Manual controls (Only enabled if Manual Mode = true) */}
            <div className={`space-y-4 pt-4 border-t border-gray-100 ${!manualMode ? "opacity-50 pointer-events-none" : "opacity-100"}`}>
              <h3 className="text-xs font-mono font-bold text-gray-450 uppercase">Actuator Force Triggers</h3>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Fan control override button */}
                <button
                  type="button"
                  id="btn-override-fan"
                  onClick={() => toggleManualControl("fan")}
                  className={`p-3.5 border rounded-xl flex items-center justify-between text-left cursor-pointer transition-all ${
                    fanOverride 
                      ? "border-blue-300 bg-blue-50/50 text-blue-900" 
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Wind className={`h-4 w-4 ${fanOverride ? "text-blue-500 animate-spin" : "text-gray-400"}`} />
                    <span className="text-xs font-semibold text-gray-800">Forced Fan</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                    fanOverride ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                  }`}>
                    {fanOverride ? "ON" : "OFF"}
                  </span>
                </button>

                {/* Light control override button */}
                <button
                  type="button"
                  id="btn-override-light"
                  onClick={() => toggleManualControl("light")}
                  className={`p-3.5 border rounded-xl flex items-center justify-between text-left cursor-pointer transition-all ${
                    lightOverride 
                      ? "border-amber-300 bg-amber-50/50 text-amber-900" 
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Lightbulb className={`h-4 w-4 ${lightOverride ? "text-amber-500 fill-amber-100" : "text-gray-400"}`} />
                    <span className="text-xs font-semibold text-gray-800">Forced Light</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                    lightOverride ? "bg-amber-500 text-white" : "bg-gray-100 text-gray-600"
                  }`}>
                    {lightOverride ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </div>

            {/* Sync rules save CTA */}
            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                id="btn-save-automation-rules"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-semibold rounded-xl shadow transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{isSaving ? "Syncing..." : "Sync Rules to Gateway"}</span>
              </button>
            </div>

          </form>
        </div>

        {/* METRICS & VIRTUAL HARDWARE BREADBOARD CIRCUIT */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-sans font-bold text-gray-900">Virtual Breadboard Board</h2>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-mono px-2 py-0.5 rounded font-bold">
                MCU pins: LIVE
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-6">
              Simulated physical layout representing micro-relays. When rule triggers evaluate, GPIO channels output VCC and power actuators.
            </p>

            {/* Simulated Breadboard Schema */}
            <div className="bg-gray-900 rounded-2xl p-5 font-mono text-[11px] text-gray-400 space-y-4 border border-gray-800 shadow-inner relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 blur-2xl rounded-full"></div>
              
              {/* Header MCU label */}
              <div className="flex justify-between items-center text-[10px] text-gray-500 border-b border-gray-800 pb-2">
                <span>MCU NODE V1 (ESP32)</span>
                <span>3.3V / GND BUS</span>
              </div>

              {/* Pin out table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">PIN 22 (ADC_TempInput):</span>
                  <span className="text-red-400 font-bold font-sans">{latest.temperature}°C</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">PIN 23 (ADC_HumidInput):</span>
                  <span className="text-cyan-400 font-bold font-sans">{latest.humidity}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">PIN 04 (GPIO_MotionRelay):</span>
                  <span className={`font-bold uppercase ${latest.motion ? "text-green-400" : "text-gray-600"}`}>
                    {latest.motion ? "HIGH (VCC)" : "LOW (GND)"}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-800/80 pt-2">
                  <span className="text-gray-500">GPIO 12 (Actuator_Fan):</span>
                  <span className={`font-bold px-1.5 rounded uppercase ${latest.fan_status ? "bg-blue-900/40 text-blue-400" : "text-gray-600"}`}>
                    {latest.fan_status ? "ACTIVE" : "STANDBY"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">GPIO 14 (Actuator_Light):</span>
                  <span className={`font-bold px-1.5 rounded uppercase ${latest.light_status ? "bg-amber-900/40 text-amber-400" : "text-gray-600"}`}>
                    {latest.light_status ? "ACTIVE" : "STANDBY"}
                  </span>
                </div>
              </div>

              {/* Physical Circuit Actuator Animation representations */}
              <div className="pt-4 border-t border-gray-800 grid grid-cols-2 gap-4">
                
                {/* Physical Fan */}
                <div className="flex flex-col items-center bg-gray-950 p-2.5 rounded-lg border border-gray-800 text-center">
                  <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider mb-2">Relay B1: Fan</span>
                  <div className="relative">
                    <Wind className={`h-8 w-8 text-blue-400 ${latest.fan_status ? "animate-spin" : "opacity-30"}`} style={{ animationDuration: latest.fan_status ? "0.8s" : undefined }} />
                  </div>
                  <span className="text-[9px] text-gray-400 mt-2 font-sans font-semibold">
                    {latest.fan_status ? "DC Motor Spinning" : "Stationary"}
                  </span>
                </div>

                {/* Physical Light */}
                <div className="flex flex-col items-center bg-gray-950 p-2.5 rounded-lg border border-gray-800 text-center">
                  <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider mb-2">Relay B2: Bulb</span>
                  <div className="relative">
                    <Lightbulb className={`h-8 w-8 text-amber-400 ${latest.light_status ? "fill-amber-400/20" : "opacity-30"}`} />
                    {latest.light_status && <div className="absolute inset-0 bg-amber-400/20 blur-md rounded-full"></div>}
                  </div>
                  <span className="text-[9px] text-gray-400 mt-2 font-sans font-semibold">
                    {latest.light_status ? "Filament Glowing" : "Unpowered"}
                  </span>
                </div>

              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 bg-gray-50 p-3.5 rounded-xl text-xs text-gray-600 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-cyan-600 flex-shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Rules Logic Definition:</strong> Under Automatic mode, the fan spins when temperature metrics exceed <strong>{tempThreshold}°C</strong>. The light matches state directly to PIR motion alerts.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
