import React from "react";
import { ViewTab } from "../types.js";
import { Cpu, Activity, Settings, FileText, Info, RefreshCw } from "lucide-react";

interface NavbarProps {
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  onSimulateTick: () => void;
  isSimulating: boolean;
}

export default function Navbar({ activeTab, onTabChange, onSimulateTick, isSimulating }: NavbarProps) {
  const tabs = [
    { id: "dashboard", name: "Dashboard", icon: Activity },
    { id: "automation", name: "Automation Rules", icon: Settings },
    { id: "logs", name: "Sensor Logs", icon: FileText },
    { id: "about", name: "About IoT", icon: Info },
  ] as const;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40" id="iot-main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => onTabChange("dashboard")}>
              <div className="bg-blue-600 text-white p-2 rounded-xl">
                <Cpu className="h-5 w-5" />
              </div>
              <span className="font-sans font-bold text-lg tracking-tight text-gray-900 hidden sm:block">
                SmartIoT System
              </span>
            </div>
            
            <div className="hidden md:ml-8 md:flex md:space-x-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-link-${tab.id}`}
                    onClick={() => onTabChange(tab.id)}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors gap-2 ${
                      isSelected
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Manual Simulator Button */}
            <button
              onClick={onSimulateTick}
              disabled={isSimulating}
              id="btn-navbar-force-simulate"
              className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-xs md:text-sm font-medium rounded-lg shadow-sm transition-colors cursor-pointer"
              title="Force simulated IoT gateway telemetry report immediately"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSimulating ? "animate-spin" : ""}`} />
              <span>Simulate Reading</span>
            </button>
            
            {/* Mobile Navigation Dropdown helper / menu triggers */}
            <div className="flex md:hidden space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`p-2 rounded-lg ${
                      isSelected ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:bg-gray-50"
                    }`}
                    title={tab.name}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
