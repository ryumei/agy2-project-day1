import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Snowflake, CheckCircle2, Square, BarChart2, Compass, History, Sun, Moon, Sunrise, Sunset, Wind } from "lucide-react";

// Particle structure representing formal simulated atmospheric entities
interface AmbientParticle {
  id: string;
  xPosition: number; // Percentage from left (5% to 95%)
  duration: number; // Progression duration in seconds
  delay: number; // Staggered entrance delay in seconds
  sway: number; // Horizontal drift deviation in pixels (+/-)
  scale: number; // Fluid scale multiplier (keeps in medium size range)
  color?: string; // Palette colors for balloons
  rotation: number; // Rotational velocity coefficient
}

// Sophisticated Dark Jewel Tone Balloon Palette
const SOPHISTICATED_BALLOON_PALETTE = [
  { name: "Royal Sapphire", hex: "#3b82f6", shadow: "#1d4ed8" },
  { name: "Crimson Lux", hex: "#f43f5e", shadow: "#be123c" },
  { name: "Emerald Mint", hex: "#10b981", shadow: "#047857" },
  { name: "Golden Amber", hex: "#f59e0b", shadow: "#b45309" },
  { name: "Vintage Orchid", hex: "#8b5cf6", shadow: "#6d28d9" },
  { name: "Premium Onyx", hex: "#64748b", shadow: "#334155" },
];

// Diurnal Style Interface matching the Light to Dark timeline transition
interface DiurnalStyle {
  name: string;
  phase: "dawn" | "day" | "dusk" | "night";
  theme: "light" | "dark";
  bg: string;             // Root wrapper background
  panelBg: string;        // Card panels background
  border: string;         // Panel borders
  textPrimary: string;    // Main labels
  textSecondary: string;  // Telemetry subtext
  interactiveBtnBg: string; // Dynamic neutral button state
  badgeBg: string;        // Small labels backgrounds
  gaugeTrack: string;     // Base tracking bar color
  outerBorder: string;    // Page layout edge border
  glowEffect: string;     // Accent drop shadow glow
}

export default function App() {
  const [activeEffect, setActiveEffect] = useState<"snowflakes" | "balloons" | null>(null);
  const [particles, setParticles] = useState<AmbientParticle[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0); // Time remaining in milliseconds
  const [logHistory, setLogHistory] = useState<Array<{ timestamp: string; action: string; duration: string }>>([
    { timestamp: "22:12:00.000", action: "Aesthetic Control System initialized", duration: "System" }
  ]);
  const [simulationCount, setSimulationCount] = useState<number>(0);
  
  // Day / Night Timezone States
  const [isAutoTime, setIsAutoTime] = useState<boolean>(true);
  const [simulatedHour, setSimulatedHour] = useState<number>(() => {
    return new Date().getHours();
  });
  const [clientTimeZone, setClientTimeZone] = useState<string>("UTC");

  // Dynamic Wind States
  const [windForce, setWindForce] = useState<number>(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Auto timezone detection on component mount
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setClientTimeZone(tz || "UTC");
    } catch {
      setClientTimeZone("UTC/Local");
    }
  }, []);

  // Update clock when automatic sync is prioritized
  useEffect(() => {
    if (!isAutoTime) return;
    
    // Set initial hour
    setSimulatedHour(new Date().getHours());

    const clockInterval = setInterval(() => {
      setSimulatedHour(new Date().getHours());
    }, 30000); // refresh every 30 seconds

    return () => clearInterval(clockInterval);
  }, [isAutoTime]);

  // physics loop to smoothly decay wind speed back to stationary when mouse action halts
  useEffect(() => {
    let animationFrameId: number;
    
    const updateKinetics = () => {
      setWindForce((prev) => {
        const decay = 0.96; // Smooth deceleration
        const next = prev * decay;
        return Math.abs(next) < 0.1 ? 0 : next;
      });
      animationFrameId = requestAnimationFrame(updateKinetics);
    };
    
    animationFrameId = requestAnimationFrame(updateKinetics);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Calculate diurnal parameters based on hour
  const getDiurnalStyle = (hour: number): DiurnalStyle => {
    if (hour >= 5 && hour < 7) {
      // Dawn (Transitioning Light Sunrise)
      return {
        name: "Dawn Phase",
        phase: "dawn",
        theme: "light",
        bg: "bg-[#FBF6F0]",
        panelBg: "bg-[#FFFDFB] backdrop-blur-md",
        border: "border-orange-200/60",
        textPrimary: "text-[#3D2F20]",
        textSecondary: "text-amber-700/80",
        interactiveBtnBg: "bg-[#FCF9F5] hover:bg-[#FFF] border-amber-200/50",
        badgeBg: "bg-orange-100/60 text-amber-900",
        gaugeTrack: "bg-orange-100",
        outerBorder: "border-[#EDE3D3]",
        glowEffect: "shadow-[0_0_15px_rgba(251,191,36,0.1)]"
      };
    } else if (hour >= 7 && hour < 17) {
      // High Day (Pristine light workspace)
      return {
        name: "Daylight Phase",
        phase: "day",
        theme: "light",
        bg: "bg-[#F8FAFC]",
        panelBg: "bg-white backdrop-blur-md",
        border: "border-slate-200/80",
        textPrimary: "text-slate-900",
        textSecondary: "text-slate-500",
        interactiveBtnBg: "bg-slate-50 hover:bg-white border-slate-200 hover:border-slate-300",
        badgeBg: "bg-slate-200/60 text-slate-800",
        gaugeTrack: "bg-slate-200",
        outerBorder: "border-[#E2E8F0]",
        glowEffect: "shadow-[0_0_15px_rgba(15,23,42,0.02)]"
      };
    } else if (hour >= 17 && hour < 20) {
      // Sunset/Dusk (Soft ambient transition)
      return {
        name: "Sunset Phase",
        phase: "dusk",
        theme: "light",
        bg: "bg-[#FAF5FB]",
        panelBg: "bg-[#FDFBFE] backdrop-blur-md",
        border: "border-purple-200/60",
        textPrimary: "text-[#352540]",
        textSecondary: "text-purple-700/80",
        interactiveBtnBg: "bg-[#FCF9FD] hover:bg-[#FFF] border-purple-200/50",
        badgeBg: "bg-purple-100/60 text-purple-950",
        gaugeTrack: "bg-purple-100",
        outerBorder: "border-[#EDE4F3]",
        glowEffect: "shadow-[0_0_15px_rgba(168,85,247,0.1)]"
      };
    } else {
      // Celestial Night (High-end sophisticated dark obsidian)
      return {
        name: "Midnight Phase",
        phase: "night",
        theme: "dark",
        bg: "bg-[#0A0A0B]",
        panelBg: "bg-[#111113] backdrop-blur-md",
        border: "border-slate-800/80",
        textPrimary: "text-[#E2E8F0]",
        textSecondary: "text-slate-500",
        interactiveBtnBg: "bg-[#0B0B0C] hover:bg-[#121215] border-slate-800/80 hover:border-slate-700",
        badgeBg: "bg-slate-800/40 text-slate-400",
        gaugeTrack: "bg-slate-900",
        outerBorder: "border-[#161618]",
        glowEffect: "shadow-[0_0_15px_rgba(0,0,0,0.5)]"
      };
    }
  };

  const style = getDiurnalStyle(simulatedHour);

  // Track cursor velocity inside container to trigger breeze/wind vector
  const handleMouseMove = (e: MouseEvent) => {
    const rawDelta = e.movementX;
    if (Math.abs(rawDelta) > 0.4) {
      setWindForce((prev) => {
        // Build incremental kinetic momentum capped safely at +/- 95px displacement
        const next = prev + rawDelta * 0.45;
        return Math.max(-95, Math.min(95, next));
      });
    }
  };

  // Stop active simulation and reset state
  const stopSimulation = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    setActiveEffect(null);
    setTimeLeft(0);
    setParticles([]);
  };

  // Start specified environmental simulation
  const startSimulation = (type: "snowflakes" | "balloons") => {
    // Stop any current running simulations
    stopSimulation();

    // Trigger state change
    setActiveEffect(type);
    setTimeLeft(5000); // 5 seconds
    setSimulationCount((prev) => prev + 1);

    // Append to elegant action trace logger
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0] + `.${String(now.getMilliseconds()).padStart(3, "0")}`;
    setLogHistory((prev) => [
      {
        timestamp: timeStr,
        action: type === "snowflakes" ? "Snowfall render protocol initiated" : "Balloon ascendance model triggered",
        duration: "5.0s",
      },
      ...prev.slice(0, 9), // Keep latest 10 actions for formal logging
    ]);

    // Populate particles with medium dimensions (typically 18-36 pixels)
    const particleCount = type === "snowflakes" ? 54 : 42;
    const generatedParticles: AmbientParticle[] = [];

    for (let i = 0; i < particleCount; i++) {
      // Setup elegant, staggered characteristics
      const xPosition = 5 + Math.random() * 90; // Ensure margin safety
      const duration = type === "snowflakes" 
        ? 2.5 + Math.random() * 1.5  // 2.5s to 4.0s for medium snow
        : 2.8 + Math.random() * 1.4; // 2.8s to 4.2s for balloons
      
      // Delays distributed up to 1.8 seconds so that activity is high throughout the 5 seconds
      const delay = Math.random() * 1.8;
      
      const sway = type === "snowflakes"
        ? -42 + Math.random() * 84  // Sway left/right
        : -24 + Math.random() * 48; // Balloon drift

      const scale = type === "snowflakes"
        ? 0.8 + Math.random() * 0.4  // Medium snowflakes (approx 19px - 28px)
        : 0.9 + Math.random() * 0.3; // Medium balloons (approx 32px - 42px)

      const colorIdx = Math.floor(Math.random() * SOPHISTICATED_BALLOON_PALETTE.length);
      const color = type === "balloons" ? SOPHISTICATED_BALLOON_PALETTE[colorIdx].hex : undefined;
      const rotation = -120 + Math.random() * 240;

      generatedParticles.push({
        id: `${type}-${i}-${Math.random().toString(36).substr(2, 5)}`,
        xPosition,
        duration,
        delay,
        sway,
        scale,
        color,
        rotation,
      });
    }

    setParticles(generatedParticles);

    // Initialize high-precision clock countdown logic (runs every 50ms)
    const startTimestamp = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimestamp;
      const remaining = Math.max(0, 5000 - elapsed);
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        clearInterval(intervalRef.current!);
      }
    }, 50);

    // Clear simulation completely after exactly 5 seconds
    timerRef.current = setTimeout(() => {
      setActiveEffect(null);
      setTimeLeft(0);
      setParticles([]);
    }, 5000);
  };

  // Format countdown text securely
  const formattedCountdown = (timeLeft / 1000).toFixed(2);

  // Dynamic status text label depending on state parameters
  let atmosphereStateLabel = "SYSTEM STABLE";
  if (activeEffect === "snowflakes") {
    atmosphereStateLabel = "SNOWFALL PATTERN ACTIVE";
  } else if (activeEffect === "balloons") {
    atmosphereStateLabel = "BALLOONS ASCENDANCE ACTIVE";
  }

  // Choose appropriate weather status icon
  const renderPhaseIcon = () => {
    switch (style.phase) {
      case "dawn": return <Sunrise className="w-4 h-4 text-amber-500" />;
      case "day": return <Sun className="w-4 h-4 text-orange-500 animate-spin-slow" />;
      case "dusk": return <Sunset className="w-4 h-4 text-purple-500" />;
      case "night": default: return <Moon className="w-4 h-4 text-indigo-400" />;
    }
  };

  // Convert wind force to readouts in "meters per second"
  const windIntensityKmh = (Math.abs(windForce) * 0.45).toFixed(1);
  const windDirectionLabel = windForce > 1 ? `East Breeze (Right)` : windForce < -1 ? `West Breeze (Left)` : "Still Air";

  return (
    <div 
      id="application-root" 
      onMouseMove={handleMouseMove}
      className={`relative min-h-screen ${style.bg} ${style.textPrimary} flex flex-col justify-between p-4 sm:p-6 md:p-10 transition-colors duration-[1200ms] selection:bg-slate-800 selection:text-white`}
    >
      
      {/* Outer presentation border accent highlighting daylight settings */}
      <div className={`absolute inset-0 border-[8px] sm:border-[16px] ${style.outerBorder} pointer-events-none z-45 box-border transition-colors duration-[1200ms]`}></div>

      {/* Atmospheric Kinetic Render Canvas */}
      <div id="simulation-canvas" className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        <AnimatePresence>
          {activeEffect === "snowflakes" && particles.map((p) => (
            <motion.div
              key={p.id}
              id={`particle-wrapper-${p.id}`}
              className="absolute"
              style={{
                left: `${p.xPosition}%`,
                top: "-40px",
                x: windForce * p.scale * 1.1, // Interactive physics displacement based on mouse wind speed
              }}
              transition={{ type: "spring", stiffness: 45, damping: 20 }}
            >
              <motion.div
                className={style.theme === "dark" ? "text-slate-100" : "text-[#5B7B9A]"}
                style={{
                  width: "24px",
                  height: "24px",
                }}
                initial={{ y: -40, x: 0, opacity: 0, scale: p.scale, rotate: 0 }}
                animate={{
                  y: "105vh",
                  x: [0, p.sway * 0.4, -p.sway, p.sway * 0.7, p.sway],
                  rotate: p.rotation,
                  opacity: [0, 1, 1, 0.8, 0]
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: "linear",
                }}
              >
                <Snowflake className="w-full h-full stroke-[1.6] drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]" />
              </motion.div>
            </motion.div>
          ))}

          {activeEffect === "balloons" && particles.map((p) => {
            const shadowHex = SOPHISTICATED_BALLOON_PALETTE.find(b => b.hex === p.color)?.shadow || "#475569";
            return (
              <motion.div
                key={p.id}
                id={`particle-wrapper-${p.id}`}
                className="absolute"
                style={{
                  left: `${p.xPosition}%`,
                  bottom: "-60px",
                  x: windForce * p.scale * 0.85, // Interactive drift translation
                }}
                transition={{ type: "spring", stiffness: 45, damping: 22 }}
              >
                <motion.div
                  className="flex flex-col items-center"
                  style={{
                    width: "36px",
                    height: "50px",
                  }}
                  initial={{ y: 60, x: 0, opacity: 0, scale: p.scale, rotate: p.rotation * 0.05 }}
                  animate={{
                    y: "-110vh",
                    x: [0, p.sway * 0.3, -p.sway * 0.8, p.sway * 0.4, p.sway],
                    rotate: [p.rotation * 0.05, p.rotation * 0.08, p.rotation * 0.04, p.rotation * 0.06],
                    opacity: [0, 1, 1, 0.9, 0]
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: "easeOut",
                  }}
                >
                  {/* Luxe 3D shaded balloon vector */}
                  <div 
                    className="relative rounded-full aspect-[4/5] flex items-center justify-center"
                    style={{
                      width: "34px",
                      height: "42px",
                      backgroundColor: p.color,
                      boxShadow: `inset -4px -6px 12px ${shadowHex}dd, 0 6px 14px -2px rgba(15,23,42,0.35)`,
                    }}
                  >
                    {/* Glossy reflection bubble */}
                    <div className="absolute top-1.5 left-2 w-2 h-2.5 bg-white/25 rounded-full rotate-[15deg]"></div>
                    
                    {/* Small triangular tied knot */}
                    <div 
                      className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-0 h-0"
                      style={{
                        borderLeft: "4px solid transparent",
                        borderRight: "4px solid transparent",
                        borderTop: `5px solid ${p.color}`,
                      }}
                    ></div>
                  </div>

                  {/* Simulated hanging sway wave string */}
                  <svg className="w-3 h-5 text-slate-400 mt-[1px] opacity-75" viewBox="0 0 10 20" fill="none">
                    <path d="M5,0 Q8,5 5,10 T5,20" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Main Structural Frame */}
      <div className="w-full max-w-5xl mx-auto flex-grow flex flex-col justify-between py-4 md:py-6 z-10">
        
        {/* Superior Header Branding with client timezone telemetry */}
        <header id="main-header" className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-500/10 transition-colors">
          <div className="flex flex-col">
            <span className="text-[9px] tracking-[0.4em] uppercase text-slate-500 font-semibold mb-1">
              Aesthetic Control System
            </span>
            <h1 className="font-serif text-3xl font-regular tracking-tight">
              Atmosphere Orchestrator
            </h1>
          </div>
          
          <div className="flex flex-col sm:items-end text-left sm:text-right font-mono text-[10px] text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>TIMEZONE: {clientTimeZone}</span>
            </div>
            <span className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-400">
              Daylight zone: {style.name}
            </span>
          </div>
        </header>

        {/* Elegant Abstract Spacer Line */}
        <div className="flex justify-center my-4 sm:my-6">
          <div className="w-px h-12 bg-gradient-to-b from-transparent via-slate-500/20 to-transparent"></div>
        </div>

        {/* Core Presentation Stage */}
        <main className="text-center max-w-3xl mx-auto my-auto py-2 sm:py-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-500/10 text-[10px] tracking-wider uppercase bg-slate-500/5 mb-5 select-none font-mono">
            {renderPhaseIcon()}
            <span>Simulating Hour {String(simulatedHour).padStart(2, "0")}:00</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4.5xl md:text-5xl italic text-slate-800/90 dark:text-slate-100 mb-4 font-light">
            Select Environmental Preset
          </h2>
          
          <p className="text-slate-500 text-xs tracking-wider mb-8 uppercase max-w-xl mx-auto leading-relaxed">
            Synchronize physical elements with client timezone astronomical attributes. Move the cursor left or right across the display area to trigger immediate wind vector force.
          </p>

          {/* Luxury Theme Interactive Control Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-5 mb-8">
            
            {/* Snowflakes Button */}
            <button
              id="trigger-snowflakes-btn"
              onClick={() => startSimulation("snowflakes")}
              disabled={activeEffect !== null}
              className={`group relative overflow-hidden px-8 py-4.5 bg-transparent border rounded-none transition-all duration-300 w-full sm:w-60 tracking-[0.25em] text-[10px] uppercase ${
                activeEffect === "snowflakes"
                  ? "border-sky-500 text-sky-600 dark:text-sky-400 dark:border-sky-400 font-semibold"
                  : activeEffect === "balloons"
                  ? "border-slate-300/20 text-slate-400 cursor-not-allowed opacity-20"
                  : "border-slate-400/40 hover:border-slate-700 dark:hover:border-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Snowflake className="w-3.5 h-3.5 stroke-[1.5]" />
                Snowflakes
              </span>
              <div className="absolute inset-0 bg-slate-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </button>

            {/* Balloons Button */}
            <button
              id="trigger-balloons-btn"
              onClick={() => startSimulation("balloons")}
              disabled={activeEffect !== null}
              className={`group relative overflow-hidden px-8 py-4.5 border rounded-none transition-all duration-300 w-full sm:w-60 tracking-[0.25em] text-[10px] uppercase ${
                activeEffect === "balloons"
                  ? "bg-rose-600 border-rose-600 text-white font-semibold"
                  : activeEffect === "snowflakes"
                  ? "border-slate-300/20 text-slate-400 cursor-not-allowed opacity-20"
                  : style.theme === "dark"
                  ? "bg-slate-100 border-slate-100 text-black font-semibold hover:bg-white hover:border-white cursor-pointer"
                  : "bg-slate-900 border-slate-900 text-white font-semibold hover:bg-slate-800 hover:border-slate-800 cursor-pointer"
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" stroke="currentColor" strokeWidth="1">
                  <path d="M12 2a6 6 0 0 1 6 6c0 4-3 7-6 7s-6-3-6-7a6 6 0 0 1 6-6Z" />
                  <path d="m10 15 2 2 2-2" />
                  <path d="M12 17c0 1.5-1 2.5-1 3.5s1 2 1 3.5" />
                </svg>
                Balloons
              </span>
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </button>

          </div>
        </main>

        {/* Dashboard Panels & Analytics Block */}
        <div id="diagnostics-block" className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4 mb-4">
          
          {/* Dashboard Panel 1: Telemetry & Interactive Diurnal Chronometer */}
          <div className={`lg:col-span-4 ${style.panelBg} ${style.border} border p-5 flex flex-col justify-between ${style.glowEffect} transition-all duration-500`}>
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-500/10 mb-4">
                <Compass className="w-4 h-4 text-slate-400" />
                <h3 className="text-[10px] tracking-widest uppercase text-slate-400 font-mono font-bold">
                  Daylight Chronometer
                </h3>
              </div>
              
              <div className="space-y-4">
                {/* Auto/Manual Mode Selector */}
                <div>
                  <span className="block text-[9px] text-slate-400 font-mono uppercase tracking-wider">Timezone Priority Protocol</span>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    <button 
                      onClick={() => setIsAutoTime(true)}
                      className={`py-1 text-[9px] font-mono tracking-wider uppercase border text-center transition-all ${
                        isAutoTime 
                          ? "bg-slate-500/10 border-slate-500/40 text-slate-800 dark:text-slate-100 font-bold" 
                          : "border-slate-500/10 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      Autocall
                    </button>
                    <button 
                      onClick={() => setIsAutoTime(false)}
                      className={`py-1 text-[9px] font-mono tracking-wider uppercase border text-center transition-all ${
                        !isAutoTime 
                          ? "bg-slate-500/10 border-slate-500/40 text-slate-800 dark:text-slate-100 font-bold" 
                          : "border-slate-500/10 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      Override
                    </button>
                  </div>
                </div>

                {/* Simulated Hour slider overrides */}
                <div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                    <span>TIMELINE ADJUSTER</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{String(simulatedHour).padStart(2, "0")}:00</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="23"
                    value={simulatedHour}
                    onChange={(e) => {
                      setSimulatedHour(parseInt(e.target.value));
                      setIsAutoTime(false); // Disable auto sync on adjustment
                    }}
                    className="w-full h-1 bg-slate-500/10 rounded-lg appearance-none cursor-pointer mt-2 accent-slate-500"
                  />
                  <div className="flex justify-between text-[8px] text-slate-400 mt-1 font-mono">
                    <span>00:00 midnight</span>
                    <span>12:00 noon</span>
                    <span>23:00 sunset</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-500/10 mt-4 flex items-center justify-between text-[10px] font-mono text-slate-400/80">
              <span>SYSTEM THEME:</span>
              <span className="font-bold uppercase tracking-wider">{style.theme}</span>
            </div>
          </div>

          {/* Dashboard Panel 2: Wind Mechanics Telemetry */}
          <div className={`lg:col-span-4 ${style.panelBg} ${style.border} border p-5 flex flex-col justify-between ${style.glowEffect} transition-all duration-500`}>
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-500/10 mb-4">
                <Wind className="w-4 h-4 text-slate-400" />
                <h3 className="text-[10px] tracking-widest uppercase text-slate-400 font-mono font-bold">
                  Wind Mechanics Velocity
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="block text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                    Current Atmosphere Kinematics
                  </span>
                  
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span id="wind-speed-metric" className="text-3xl font-mono tracking-tight font-bold">
                      {windIntensityKmh}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">m/s</span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                    Direction: <span className="text-slate-700 dark:text-slate-300 font-medium">{windDirectionLabel}</span>
                  </span>
                </div>

                {/* Drag-wind interactive gauge preview */}
                <div>
                  <span className="block text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                    KINETIC DISPLACEMENT GRAPH
                  </span>
                  <div className="relative w-full h-4 bg-slate-500/5 mt-2 rounded border border-slate-500/10 overflow-hidden flex items-center">
                    {/* Live indicator centering back to 0 */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-500/30"></div>
                    <div 
                      className={`absolute h-full ${windForce >= 0 ? "bg-emerald-500/30 right-1/2" : "bg-sky-500/30 left-1/2"}`}
                      style={{
                        left: windForce < 0 ? `calc(50% - ${Math.abs(windForce / 2)}%)` : "auto",
                        right: windForce >= 0 ? `calc(50% - ${Math.abs(windForce / 2)}%)` : "auto",
                        width: `${Math.abs(windForce / 2)}%`
                      }}
                    ></div>
                    <span className="absolute right-2 text-[8px] font-mono text-slate-400">E</span>
                    <span className="absolute left-2 text-[8px] font-mono text-slate-400">W</span>
                  </div>
                  <span className="text-[8px] text-slate-400 block mt-1 text-center italic font-mono">
                    Swipe mouse across viewport to trigger wind force direction
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-500/10 mt-4 flex items-center justify-between text-[10px] font-mono text-slate-400/80">
              <span>ATMOSPHERE VECTOR:</span>
              <span className="font-semibold uppercase truncate max-w-[130px]">{activeEffect ? `${activeEffect}` : "STABILIZED"}</span>
            </div>
          </div>

          {/* Dashboard Panel 3: Countdown Decay Clock & Event Logger */}
          <div className={`lg:col-span-4 ${style.panelBg} ${style.border} border p-5 flex flex-col justify-between ${style.glowEffect} transition-all duration-500`}>
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-500/10 mb-3">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-slate-400" />
                  <h3 className="text-[10px] tracking-widest uppercase text-slate-400 font-mono font-bold">
                    Countdown Decay
                  </h3>
                </div>
                {activeEffect && (
                  <button 
                    id="reset-simulation-nav-btn"
                    onClick={stopSimulation}
                    className="text-[9px] uppercase tracking-wider text-rose-500 hover:text-rose-400 hover:underline font-mono flex items-center gap-1"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    Halt
                  </button>
                )}
              </div>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span id="timer-display" className={`text-4xl font-mono tracking-tight font-bold ${activeEffect ? "text-slate-800 dark:text-slate-100 animate-pulse" : "text-slate-300 dark:text-slate-700"}`}>
                    {formattedCountdown}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">sec remaining</span>
                </div>

                {/* Progress Bar of countdown */}
                <div className={`w-full ${style.gaugeTrack} h-1 mt-3 overflow-hidden`}>
                  <div 
                    id="gauge-progress-bar"
                    className={`h-full transition-all duration-75 ${
                      activeEffect === "snowflakes" ? "bg-sky-400" : "bg-rose-500"
                    }`}
                    style={{ width: `${(timeLeft / 5000) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Minimal Event logger */}
              <div id="logs-container" className="font-mono text-[9px] space-y-1 max-h-[38px] overflow-y-auto pr-1 border-t border-slate-500/5 pt-2">
                {logHistory.slice(0, 3).map((log, index) => (
                  <div 
                    key={index} 
                    id={`log-entry-${index}`}
                    className="flex justify-between text-slate-400"
                  >
                    <span>[{log.timestamp}]</span>
                    <span className="truncate max-w-[140px] text-right text-slate-500">{log.action}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-500/10 mt-3 text-[9px] font-mono text-slate-400/80 flex justify-between items-center">
              <span>TOTAL RUNS:</span>
              <span className="text-slate-800 dark:text-slate-300 font-bold">{simulationCount}</span>
            </div>
          </div>

        </div>

        {/* Elegant Footer Details */}
        <footer id="app-footer" className="w-full flex flex-col sm:flex-row justify-between items-center text-[9px] tracking-[0.15em] text-slate-500 uppercase font-medium pt-6 border-t border-slate-500/10">
          <div>Project Code: IV-802-B</div>
          <div className="flex items-center gap-3 my-2 sm:my-0">
            <div className="flex gap-1.5">
              <div className="w-1 h-1 bg-slate-500/50 rounded-full"></div>
              <div className="w-1 h-1 bg-slate-500/50 rounded-full"></div>
              <div className={`w-1.5 h-1.5 rounded-full ${activeEffect ? "bg-emerald-400 animate-pulse" : "bg-slate-300 dark:bg-white"}`}></div>
            </div>
            <span>{activeEffect ? "Sequence Executing" : "Atmospheric Engine Ready"}</span>
          </div>
          <div>© 2026 Atmosphere Aesthetics Sandbox</div>
        </footer>

      </div>

    </div>
  );
}
