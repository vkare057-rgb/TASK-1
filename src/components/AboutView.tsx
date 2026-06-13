import React, { useState } from "react";
import { 
  Database, 
  Cpu, 
  Cloud, 
  Tv, 
  User, 
  Activity, 
  Network, 
  HardDrive, 
  ShieldAlert, 
  Server,
  Zap,
  ArrowRight
} from "lucide-react";

interface StepDetail {
  id: string;
  title: string;
  sub: string;
  icon: React.ComponentType<any>;
  desc: string;
  hardware: string;
  roleInProject: string;
}

export default function AboutView() {
  const [activeStep, setActiveStep] = useState<number>(0);

  const stepsList: StepDetail[] = [
    {
      id: "sensor",
      title: "1. Physical Sensors",
      sub: "Telemetry Collectors",
      icon: Activity,
      desc: "Sensors monitor physical parameters in the immediate environment. They measure continuous physical properties and convert them into electrical signals.",
      hardware: "PIR Motion Sensor (e.g., HC-SR501), DHT11/22 Temperature & Humidity Sensor probe.",
      roleInProject: "Simulated virtually in our server.ts every 5 seconds, picking safe realistic limits: 20°C - 40°C & 30% - 90% humidity."
    },
    {
      id: "network",
      title: "2. Gateway / Network",
      sub: "Bridges & Converters",
      icon: Network,
      desc: "Collects raw SPI/I2C/GPIO signals from local sensor modules. It packages this raw data, wraps it in transport protocols, and forwards it to the database.",
      hardware: "Raspberry Pi, ESP32 microcontroller, NodeMCU connected via Wi-Fi/LoRaWAN, or MQTT brokers.",
      roleInProject: "We package parameters into an unified payload structure and transmit them via local loops to our centralized controller REST endpoints."
    },
    {
      id: "cloud",
      title: "3. Databases & Logs",
      sub: "Cloud Storage Engine",
      icon: Database,
      desc: "This stage absorbs real-time streams of sensor metrics. It logs every event with a standardized timestamp for analysis and historical rule checks.",
      hardware: "Cloud database systems, Local SQLite databases, Drizzle ORM, influxDB databases.",
      roleInProject: "Stores records sequentially in SQLite-like `database_json.db`. We cache logs securely to feed interactive graphs and logs tab."
    },
    {
      id: "server",
      title: "4. Web Server / Dashboard",
      sub: "Presentation & Rules",
      icon: Server,
      desc: "Responsible for visual output representation and decision logic engines. The controller judges if thresholds are violated (e.g. overheating) and flips relays.",
      hardware: "Flask web server (Python) or Express.js full-stack system, serving interactive templates or Single Page Applications.",
      roleInProject: "Our Express server acts as the central intelligence cluster, running automation checks and serving the Vite React UI dashboard."
    },
    {
      id: "user",
      title: "5. User & Automation",
      sub: "Closing the Feedback Loop",
      icon: User,
      desc: "The ultimate edge of the IoT ecosystem. Displays current states to human operators, provides historical files for export, and flips real actuators (LEDs, Relays, Fans).",
      hardware: "Actuators: Solenoid switches, Relay boards, 5V DC micro-fans, smart home power plugs.",
      roleInProject: "Dynamic visualizers show Fan & Light states toggled by thresholds. Allows you to download physical CSV reports."
    }
  ];

  const currentDetail = stepsList[activeStep];

  return (
    <div className="space-y-6" id="about-iot-container">
      {/* Title block */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-xs">
        <h1 className="text-2xl font-sans font-bold text-gray-900">Understanding IoT Architecture</h1>
        <p className="mt-2 text-sm text-gray-500 leading-relaxed max-w-4xl">
          Internet of Things (IoT) describes the network of physical objects—"things"—that are embedded with sensors, software, and other technologies for the purpose of connecting and exchanging data with other devices and systems over the internet.
        </p>
      </div>

      {/* Interactive Architecture Flow Graph */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs">
        <h2 className="text-lg font-sans font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Zap className="h-5 w-5 text-amber-500" />
          Interactive IoT Pipeline Diagram
        </h2>

        {/* Map blocks */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 relative mb-8">
          {stepsList.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeStep === idx;
            return (
              <div 
                key={step.id} 
                onClick={() => setActiveStep(idx)}
                id={`architecture-node-${step.id}`}
                className={`p-4 rounded-xl border text-center cursor-pointer transition-all flex flex-col items-center justify-center relative ${
                  isActive 
                    ? "bg-blue-600 text-white border-blue-600 scale-102 shadow-md" 
                    : "bg-gray-50 hover:bg-gray-100/80 text-gray-500 border-gray-200"
                }`}
              >
                <div className={`p-2 rounded-lg mb-2 ${isActive ? "bg-blue-500 text-white" : "bg-white text-gray-600 border border-gray-100"}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="font-sans font-semibold text-xs md:text-sm">{step.title.split(". ")[1]}</div>
                <div className={`text-[10px] mt-0.5 ${isActive ? "text-blue-100" : "text-gray-400"}`}>{step.sub}</div>

                {/* Arrow indicator pointing right */}
                {idx < 4 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-gray-300">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected block details */}
        <div id="architecture-detail-box" className="p-6 bg-blue-50/50 border border-blue-100/50 rounded-2xl md:grid md:grid-cols-12 md:gap-6">
          <div className="md:col-span-8 space-y-4">
            <div>
              <span className="text-[10px] uppercase font-mono font-bold text-blue-600 bg-blue-100/60 px-2.5 py-0.5 rounded-full">
                Layer {activeStep + 1} of 5
              </span>
              <h3 className="text-lg font-sans font-bold text-gray-950 mt-1.5 flex items-center gap-2">
                {currentDetail.title}
                <span className="text-sm font-normal text-gray-500">| {currentDetail.sub}</span>
              </h3>
            </div>
            
            <p className="text-sm text-gray-600 leading-relaxed">
              {currentDetail.desc}
            </p>

            <div className="pt-2">
              <span className="text-xs font-mono font-bold text-gray-800 block uppercase">Hardware / Industry Example</span>
              <span className="text-xs text-gray-600 mt-1 block">{currentDetail.hardware}</span>
            </div>
          </div>

          <div className="md:col-span-4 mt-6 md:mt-0 p-5 bg-white border border-blue-100/80 rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-600 uppercase tracking-widest">Our Simulation Implementation</span>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                {currentDetail.roleInProject}
              </p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-150 text-[10px] text-gray-400 font-mono">
              Role: System Data Bridge
            </div>
          </div>
        </div>
      </div>

      {/* IoT FAQs & Hardware components */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs">
          <h2 className="text-lg font-sans font-bold text-gray-900 mb-4">Common IoT Protocols Explained</h2>
          <div className="space-y-4">
            <div className="pb-3 border-b border-gray-50">
              <span className="text-xs font-mono font-bold text-blue-600">MQTT (Message Queuing Telemetry Transport)</span>
              <p className="text-xs text-gray-500 mt-1 leading-normal">
                Extremely lightweight publish/subscribe messaging protocol. Perfect for remote connections with low network bandwidth or constrained hardware like microcontrollers.
              </p>
            </div>
            <div className="pb-3 border-b border-gray-50">
              <span className="text-xs font-mono font-bold text-blue-600">CoAP (Constrained Application Protocol)</span>
              <p className="text-xs text-gray-500 mt-1 leading-normal">
                A specialized transfer protocol for machine-to-machine (M2M) devices, running over UDP. It acts as an internet protocol translated for tiny compute power.
              </p>
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-blue-600">HTTP REST APIs</span>
              <p className="text-xs text-gray-500 mt-1 leading-normal">
                Standard web protocol. In simple projects, gateways issue POST requests to submit telemetry JSON payloads to servers directly over secure channels.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-sans font-bold text-gray-900 mb-3">IoT Automation Control Logic</h2>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Automation systems leverage simple condition loops (Rule Engines) or complex ML models to act on telemetry state.
            </p>
            
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs text-gray-700 space-y-2">
              <div className="text-cyan-700 font-bold">// Dynamic Rule Execution Loop</div>
              <div><span className="text-blue-600">if</span> (temperature &gt; threshold_temp) &#123;</div>
              <div className="pl-4 text-green-700">set_relay_state(FAN, RELAY_ON);</div>
              <div>&#125; <span className="text-blue-600">else</span> &#123;</div>
              <div className="pl-4 text-gray-500">set_relay_state(FAN, RELAY_OFF);</div>
              <div>&#125;</div>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 mt-4 leading-normal italic">
            Note: Standard physical relays isolate the high voltage load of smart home equipment safely from 5V Arduino / Pi controller pins.
          </p>
        </div>

      </div>
    </div>
  );
}
