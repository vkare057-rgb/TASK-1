import React, { useState, useMemo } from "react";
import { LogEntry } from "../types.js";
import { 
  Download, 
  Trash2, 
  Search, 
  Filter, 
  Activity, 
  Eye, 
  HelpCircle,
  RefreshCw,
  FileSpreadsheet
} from "lucide-react";

interface LogsViewProps {
  logs: LogEntry[];
  onClearLogs: () => void;
  onForceSimulateTick: () => void;
  isSimulating: boolean;
}

export default function LogsView({
  logs,
  onClearLogs,
  onForceSimulateTick,
  isSimulating
}: LogsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "motion" | "overheat" | "high-humid">("all");

  const handleClear = () => {
    if (confirm("Are you sure you want to completely flush the sensor telemetry logs table database? This resets history records.")) {
      onClearLogs();
    }
  };

  const handleDownloadCSV = () => {
    if (logs.length === 0) {
      alert("No telemetry logs found in repository to download.");
      return;
    }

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

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `smart_iot_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Search term filtering (matches ID, timestamp, temp)
      const matchesSearch = 
        log.id.toString().includes(searchTerm) ||
        new Date(log.timestamp).toLocaleString().toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Filter category selections
      if (filterType === "motion") return log.motion;
      if (filterType === "overheat") return log.temperature > 35.0; // Standard extreme temp limit
      if (filterType === "high-humid") return log.humidity > 80.0;  // High moisture threshold

      return true;
    });
  }, [logs, searchTerm, filterType]);

  return (
    <div className="space-y-6" id="iot-logs-view">
      
      {/* Title & Stats */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-sans font-bold text-gray-900">Sensor Telemetry Logs Database</h1>
          <p className="text-sm text-gray-500 mt-1">
            Access the physical storage logs cached on the IoT gateway container. Download files as clean CSV reports.
          </p>
        </div>
        
        <div className="mt-4 sm:mt-0 flex gap-2.5">
          {/* CSV Download Trigger */}
          <button
            onClick={handleDownloadCSV}
            id="download-csv-link-element"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 duration-200 cursor-pointer border border-emerald-500/20"
            title="Export and download all logged events as a CSV file"
          >
            <Download className="h-4 w-4 animate-bounce" style={{ animationDuration: '2s' }} />
            <span>Export CSV</span>
          </button>

          {/* Database Flush button */}
          <button
            onClick={handleClear}
            id="btn-flush-db-logs"
            className="px-4 py-2 bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-600 border border-gray-200 hover:border-red-200 font-medium rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Wipe database memory table clean"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs flex flex-col md:flex-row gap-4" id="table-filter-panel">
        
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search logs by ID, timestamp, description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            id="logs-search-input"
            className="w-full pl-9 pr-4 py-2 border border-gray-250 rounded-xl text-sm focus:outline-hidden focus:border-blue-500"
          />
        </div>

        {/* Filter categories */}
        <div className="flex gap-2 shrink-0 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-colors ${
              filterType === "all"
                ? "bg-blue-50 border-blue-200 text-blue-700 font-bold"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            All Logs
          </button>
          <button
            onClick={() => setFilterType("motion")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-colors ${
              filterType === "motion"
                ? "bg-green-50 border-green-200 text-green-700 font-bold"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            Motion Detected
          </button>
          <button
            onClick={() => setFilterType("overheat")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-colors ${
              filterType === "overheat"
                ? "bg-red-50 border-red-200 text-red-700 font-bold"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            Extreme Heat (&gt;35°C)
          </button>
          <button
            onClick={() => setFilterType("high-humid")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-colors ${
              filterType === "high-humid"
                ? "bg-cyan-50 border-cyan-200 text-cyan-700 font-bold"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            High Humidity (&gt;80%)
          </button>
        </div>

      </div>

      {/* CORE LOGS TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs" id="logs-results-panel">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
                  Log ID
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
                  Timestamp (Local)
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider text-right">
                  Temperature
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider text-right">
                  Humidity
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider text-center">
                  Motion Flag
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider text-center">
                  Fan State
                </th>
                <th scope="col" className="px-6 py-3 text-xs font-mono font-bold text-gray-500 uppercase tracking-wider text-center">
                  Light State
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-sm text-gray-700 font-medium">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <FileSpreadsheet className="h-8 w-8 text-gray-350" />
                      <span className="font-sans text-sm">No telemetry logs found matching filter criteria.</span>
                      <button
                        onClick={onForceSimulateTick}
                        disabled={isSimulating}
                        className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1 mt-1 cursor-pointer"
                      >
                        <RefreshCw className={`h-3 w-3 ${isSimulating ? "animate-spin" : ""}`} />
                        Simulate sensor data entry now
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const localDate = new Date(log.timestamp).toLocaleString();
                  const isHot = log.temperature > 35.0;
                  const isHighHumid = log.humidity > 80.0;

                  return (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Log ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono font-semibold">
                        #{String(log.id).padStart(4, "0")}
                      </td>

                      {/* Timestamp */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600 font-mono">
                        {localDate}
                      </td>

                      {/* Temperature */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                        <span className={`font-mono font-bold ${isHot ? "text-red-600 bg-red-50 px-1.5 py-0.5 rounded" : "text-gray-900"}`}>
                          {log.temperature.toFixed(1)} °C
                        </span>
                      </td>

                      {/* Humidity */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                        <span className={`font-mono font-bold ${isHighHumid ? "text-cyan-600 bg-cyan-50 px-1.5 py-0.5 rounded" : "text-gray-900"}`}>
                          {log.humidity.toFixed(1)} %
                        </span>
                      </td>

                      {/* Motion status */}
                      <td className="px-6 py-4 whitespace-nowrap text-center text-xs">
                        <span className={`inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          log.motion 
                            ? "bg-green-150 text-green-750 font-extrabold" 
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {log.motion ? "Detected" : "None"}
                        </span>
                      </td>

                      {/* Fan Status */}
                      <td className="px-6 py-4 whitespace-nowrap text-center text-xs">
                        <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                          log.fan_status 
                            ? "bg-blue-100 text-blue-700" 
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {log.fan_status ? "ON" : "OFF"}
                        </span>
                      </td>

                      {/* Light Status */}
                      <td className="px-6 py-4 whitespace-nowrap text-center text-xs font-semibold">
                        <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                          log.light_status 
                            ? "bg-amber-100 text-amber-700" 
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {log.light_status ? "ON" : "OFF"}
                        </span>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table summary info */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-[11px] text-gray-500 flex justify-between font-mono">
          <span>Displaying {filteredLogs.length} matching logs</span>
          <span>Database state: Healthy</span>
        </div>
      </div>

    </div>
  );
}
