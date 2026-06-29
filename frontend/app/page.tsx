"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  TrendingDown, 
  TrendingUp, 
  AlertTriangle, 
  Zap, 
  CheckCircle2, 
  ChevronRight, 
  Layers, 
  Calendar, 
  Droplet, 
  Settings, 
  Database, 
  Users, 
  Menu, 
  X, 
  Flame, 
  RefreshCw,
  Sparkles,
  Search,
  Check,
  Eye,
  Info,
  Activity,
  LayoutGrid,
  Truck,
  FileText,
  Plus,
  ArrowRight,
  ChevronDown,
  Download,
  AlertCircle,
  FileClock,
  ExternalLink,
  ShieldAlert,
  Play,
  MessageSquare
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE } from "./config";

// --- Types & Interfaces ---
interface Recommendation {
  id: string;
  category: "HEALTH" | "FEED" | "PRODUCTION" | "ENVIRONMENT";
  severity: "CRITICAL" | "WARNING" | "OPTIMIZATION";
  title: string;
  reasoning: string;
  confidence_score: number;
  action_steps: string[];
  status: "PENDING" | "EXECUTING" | "EXECUTED";
}

interface SiloItem {
  id: string;
  site: string;
  age: number;
  capacity: number;
  level: number;
  autonomy: number;
  status: "CRITICAL" | "WARNING" | "NORMAL";
}

interface ProductionAuditItem {
  id: string;
  cohort: string;
  standard: number;
  recorded: number;
  variance: number;
  status: "RECONCILE" | "VERIFIED" | "NORMAL";
}

interface PathologyLogItem {
  date: string;
  site: string;
  count: number;
  observation: string;
  status: "AUDIT" | "NORMAL" | "CRITICAL";
}

interface HatcheryBatchItem {
  id: string;
  eggs: number;
  setter: string;
  settingDate: string;
  hatchDate: string;
  forecast: number;
  pct: number;
  status: "HATCHING" | "INCUBATING" | "COMPLETED";
}

interface DispatchItem {
  id: string;
  type: string;
  destination: string;
  scheduled: string;
  status: "PENDING" | "DISPATCHED" | "COMPLETED";
}

interface RouteItem {
  id: string;
  truck: string;
  status: "In-Transit" | "Dispatching" | "Delivered";
  cargo: string;
  destination: string;
  eta: string;
}

interface ExportLogItem {
  id: string;
  title: string;
  period: string;
  created: string;
  format: string;
}

// --- High-fidelity Historical Data for Charts ---
const performanceData = [
  { day: "Day 1", actualEggRate: 89.5, targetEggRate: 91.0, actualMortality: 0.04, standardMortality: 0.05, feedSiloKg: 5800, survivalPct: 99.9 },
  { day: "Day 2", actualEggRate: 89.8, targetEggRate: 91.0, actualMortality: 0.03, standardMortality: 0.05, feedSiloKg: 5220, survivalPct: 99.85 },
  { day: "Day 3", actualEggRate: 90.2, targetEggRate: 91.1, actualMortality: 0.05, standardMortality: 0.05, feedSiloKg: 4640, survivalPct: 99.8 },
  { day: "Day 4", actualEggRate: 90.5, targetEggRate: 91.1, actualMortality: 0.04, standardMortality: 0.05, feedSiloKg: 4060, survivalPct: 99.76 },
  { day: "Day 5", actualEggRate: 90.1, targetEggRate: 91.2, actualMortality: 0.06, standardMortality: 0.05, feedSiloKg: 3480, survivalPct: 99.7 },
  { day: "Day 6", actualEggRate: 91.2, targetEggRate: 91.2, actualMortality: 0.05, standardMortality: 0.05, feedSiloKg: 2900, survivalPct: 99.65 },
  { day: "Day 7", actualEggRate: 91.5, targetEggRate: 91.2, actualMortality: 0.07, standardMortality: 0.05, feedSiloKg: 2320, survivalPct: 99.58 },
  { day: "Day 8", actualEggRate: 91.1, targetEggRate: 91.3, actualMortality: 0.06, standardMortality: 0.05, feedSiloKg: 1740, survivalPct: 99.52 },
  { day: "Day 9", actualEggRate: 91.4, targetEggRate: 91.3, actualMortality: 0.08, standardMortality: 0.05, feedSiloKg: 1160, survivalPct: 99.44 },
  { day: "Day 10", actualEggRate: 91.2, targetEggRate: 91.3, actualMortality: 0.08, standardMortality: 0.05, feedSiloKg: 850, survivalPct: 99.36 },
];

const breedSurvivalGuide = [
  { day: "Day 1", standardSurvival: 100 },
  { day: "Day 7", standardSurvival: 99.8 },
  { day: "Day 14", standardSurvival: 99.6 },
  { day: "Day 21", standardSurvival: 99.4 },
  { day: "Day 28", standardSurvival: 99.1 },
  { day: "Day 35", standardSurvival: 98.8 },
  { day: "Day 42", standardSurvival: 98.5 },
];

const survivalData = [
  { age: "Day 1", actual: 100, standard: 100 },
  { age: "Day 7", actual: 99.7, standard: 99.8 },
  { age: "Day 14", actual: 99.3, standard: 99.6 },
  { age: "Day 21", actual: 99.1, standard: 99.4 },
  { age: "Day 28", actual: 98.4, standard: 99.1 },
  { age: "Day 35", actual: 98.0, standard: 98.8 },
  { age: "Day 42", actual: 97.4, standard: 98.5 },
];

// --- Modular Reusable Helper Components ---
const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`animate-pulse bg-neutral-200 dark:bg-neutral-900 rounded-xl ${className}`} />
);

const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  icon: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => (
  <div className="flex flex-col items-center justify-center text-center p-8 py-16 border border-dashed border-neutral-200 dark:border-neutral-900 rounded-2xl bg-neutral-50/50 dark:bg-neutral-950/20">
    <div className="p-4 rounded-full bg-neutral-100 dark:bg-neutral-900 text-neutral-400 dark:text-neutral-500 mb-4">
      {icon}
    </div>
    <h3 className="text-sm font-bold tracking-tight text-neutral-900 dark:text-white">{title}</h3>
    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 max-w-sm leading-relaxed">{description}</p>
    <button
      onClick={onAction}
      className="mt-5 px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black font-semibold text-xs transition-colors cursor-pointer"
    >
      {actionLabel}
    </button>
  </div>
);

const ErrorState: React.FC<{
  title: string;
  description: string;
  onRetry: () => void;
}> = ({ title, description, onRetry }) => (
  <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div className="flex items-start gap-3">
      <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
      <div>
        <h4 className="text-sm font-bold text-red-500 uppercase tracking-tight">{title}</h4>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">{description}</p>
      </div>
    </div>
    <button
      onClick={onRetry}
      className="px-4 py-2 rounded-lg border border-red-500/20 hover:border-red-500/40 text-red-500 font-semibold text-xs transition-colors flex items-center gap-1.5 self-start md:self-center shrink-0 cursor-pointer"
    >
      <RefreshCw size={12} />
      Retry Sync
    </button>
  </div>
);

interface StateSelectorProps {
  current: "active" | "empty" | "loading" | "error";
  onChange: (s: "active" | "empty" | "loading" | "error") => void;
}

const StateSelector: React.FC<StateSelectorProps> = ({ current, onChange }) => {
  return (
    <div className="flex bg-neutral-100 dark:bg-neutral-900 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800 self-start sm:self-center">
      {(["active", "empty", "loading", "error"] as const).map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={`text-[9px] px-2.5 py-1 rounded-md font-bold uppercase tracking-wider transition-all cursor-pointer ${
            current === s
              ? "bg-white text-neutral-900 shadow-sm dark:bg-black dark:text-white"
              : "text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  );
};

export default function Home() {
  // --- Global Layout & Settings States ---
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [chartMetric, setChartMetric] = useState<"eggs" | "mortality" | "feed">("eggs");

  // --- Landing & Personalized Onboarding States ---
  const [view, setView] = useState<"landing" | "app">("landing");
  const [userEmail, setUserEmail] = useState<string>("ceo@poultra.com");
  const [userName, setUserName] = useState<string>("Marcus Vance");
  const [userRole, setUserRole] = useState<string>("CEO");
  const [orgName, setOrgName] = useState<string>("POULTRA SOUTH SITE");

  // --- Interactive Landing Advisor Chat States ---
  const [landingChatMessages, setLandingChatMessages] = useState<Array<{role: "user" | "assistant"; content: string}>>([
    {
      role: "assistant",
      content: "Welcome to the Poultra Decision System Gateway. I am **Poultra Advisor v1.2**. Click any suggested operations queries below to test our direct multi-agent context synthesis on simulated live farm ledgers."
    }
  ]);
  const [isLandingChatSending, setIsLandingChatSending] = useState<boolean>(false);
  const [landingChatInput, setLandingChatInput] = useState<string>("");

  // --- Onboarding Simulation Stages ---
  const [onboardingStage, setOnboardingStage] = useState<"form" | "synthesizing" | "completed">("form");
  const [onboardingText, setOnboardingText] = useState<string>("");

  const [tabStates, setTabStates] = useState<Record<string, "active" | "empty" | "loading" | "error">>({
    dashboard: "active",
    feed: "active",
    production: "active",
    mortality: "active",
    hatchery: "active",
    distribution: "active",
    reports: "active",
    assistant: "active",
  });

  // --- AI Executive Assistant States ---
  const [assistantMessages, setAssistantMessages] = useState<Array<{role: "user" | "assistant"; content: string}>>([
    {
      role: "assistant",
      content: "Good afternoon, Marcus. I am Poultra Advisor, your C-suite Decision Intelligence Assistant. I have audited today's manual records, silo levels, and pathology observations. What parameter or operational risk should we evaluate today?"
    }
  ]);
  const [assistantInput, setAssistantInput] = useState<string>("");
  const [isAssistantSending, setIsAssistantSending] = useState<boolean>(false);
  const [assistantQuestions, setAssistantQuestions] = useState<string[]>([
    "Are there any feed runout risks across our silos?",
    "Analyze laying rate deviation to standard breed curves.",
    "Show recent pathological logbook anomalies."
  ]);

  // --- Dynamic Simulation / Live Databases States ---
  const [healthScore, setHealthScore] = useState<number>(94.2);
  const [totalEggsVal, setTotalEggsVal] = useState<number>(342150);
  const [daysRemaining, setDaysRemaining] = useState<number>(4.2);
  const [criticalAlarms, setCriticalAlarms] = useState<number>(1);
  const [warningAlarms, setWarningAlarms] = useState<number>(2);

  // Recommendations
  const [recommendations, setRecommendations] = useState<Recommendation[]>([
    {
      id: "rec-991",
      category: "FEED",
      severity: "CRITICAL",
      title: "Expedite Feed Order for Silo #4 (House 12)",
      reasoning: "Silo level log records indicate depletion in 36 hours. Supply chain delay risk: 12h. Current recorded level: 850kg (daily burn rate: 580kg). Delay will cause bird stress and drop egg output by estimated 8%.",
      confidence_score: 0.98,
      action_steps: [
        "Contact Mill Operations to expedite bulk feed shipment.",
        "Authorize emergency dispatch fee ($150) to guarantee delivery before 8:00 AM tomorrow."
      ],
      status: "PENDING"
    },
    {
      id: "rec-992",
      category: "ENVIRONMENT",
      severity: "WARNING",
      title: "Adjust Ventilation Fan Cycle in House 12",
      reasoning: "Subtle +1.8°C temperature rise noted in overnight logbook entries, correlating with the onset of the mortality uptick. Fans should operate continuously when ambient exceeds 23.5°C based on manual thermostatic settings.",
      confidence_score: 0.92,
      action_steps: [
        "Adjust manual thermostat cycle threshold to 23.0°C.",
        "Inspect air inlets for dust congestion restricting static pressure."
      ],
      status: "PENDING"
    },
    {
      id: "rec-993",
      category: "PRODUCTION",
      severity: "OPTIMIZATION",
      title: "Reconcile Daily Egg Records in House 6",
      reasoning: "Logbook records indicate a sudden -3.2% deviation that does not correlate with water/feed intake patterns. Visual sampling suggests manual entry discrepancies in collection logs rather than a production drop.",
      confidence_score: 0.88,
      action_steps: [
        "Perform manual recount audit on the last three days of collections.",
        "Verify logbook inputs with house flock managers to correct logging errors."
      ],
      status: "PENDING"
    }
  ]);
  const [expandedRec, setExpandedRec] = useState<string | null>("rec-991");

  // --- Sub-Databases representing actual dynamic states ---
  // Silos (Module A)
  const [siloInventory, setSiloInventory] = useState<SiloItem[]>([
    { id: "SILO-04", site: "South / House 12", age: 28, capacity: 15000, level: 850, autonomy: 1.5, status: "CRITICAL" },
    { id: "SILO-08", site: "East / House 6", age: 42, capacity: 15000, level: 2400, autonomy: 3.2, status: "WARNING" },
    { id: "SILO-12", site: "West / House 3", age: 14, capacity: 15000, level: 8900, autonomy: 12.0, status: "NORMAL" },
    { id: "SILO-01", site: "North / House 9", age: 21, capacity: 15000, level: 12200, autonomy: 16.5, status: "NORMAL" }
  ]);

  // Production (Module B)
  const [collectionLogs, setCollectionLogs] = useState<ProductionAuditItem[]>([
    { id: "House 6", cohort: "FLK-2026-A", standard: 94.5, recorded: 88.2, variance: -6.3, status: "RECONCILE" },
    { id: "House 12", cohort: "FLK-2026-B", standard: 92.0, recorded: 92.3, variance: 0.3, status: "VERIFIED" },
    { id: "House 3", cohort: "FLK-2026-C", standard: 93.1, recorded: 92.9, variance: -0.2, status: "NORMAL" },
    { id: "House 9", cohort: "FLK-2026-D", standard: 91.5, recorded: 91.8, variance: 0.3, status: "NORMAL" }
  ]);

  // Mortality (Module C)
  const [pathologyLogs, setPathologyLogs] = useState<PathologyLogItem[]>([
    { date: "June 28", site: "East / House 6", count: 8, observation: 'Logbook: "High temp noted (25.8C)." Ventilation inspected.', status: "AUDIT" },
    { date: "June 27", site: "South / House 12", count: 4, observation: 'Logbook: "Normal operations. Ventilation OK."', status: "NORMAL" },
    { date: "June 26", site: "West / House 3", count: 2, observation: 'Logbook: "Standard mortality, no pathology flagged."', status: "NORMAL" }
  ]);

  // Hatchery (Module D)
  const [hatcheryBatches, setHatcheryBatches] = useState<HatcheryBatchItem[]>([
    { id: "BTCH-899", eggs: 30000, setter: "SETTER-03", settingDate: "June 9", hatchDate: "June 30", forecast: 26100, pct: 87, status: "HATCHING" },
    { id: "BTCH-901", eggs: 30000, setter: "SETTER-01", settingDate: "June 16", hatchDate: "July 7", forecast: 26700, pct: 89, status: "INCUBATING" },
    { id: "BTCH-902", eggs: 35000, setter: "SETTER-02", settingDate: "June 20", hatchDate: "July 11", forecast: 31850, pct: 91, status: "INCUBATING" }
  ]);

  // Distribution (Module E)
  const [dispatchQueue, setDispatchQueue] = useState<DispatchItem[]>([
    { id: "TRK-EG-02", type: "Eggs", destination: "Regional Distribution", scheduled: "16:30", status: "PENDING" },
    { id: "TRK-FD-04", type: "Bulk Feed", destination: "South Site Silo 4", scheduled: "17:00", status: "DISPATCHED" },
    { id: "TRK-EG-01", type: "Eggs", destination: "North Processing Hub", scheduled: "11:30", status: "COMPLETED" }
  ]);

  const [routeLedger, setRouteLedger] = useState<RouteItem[]>([
    { id: "RTE-401", truck: "TRK-EG-02", status: "In-Transit", cargo: "Eggs", destination: "Central Hub", eta: "18:45 (On-Time)" },
    { id: "RTE-402", truck: "TRK-FD-04", status: "Dispatching", cargo: "Feed", destination: "Silo 4", eta: "19:30 (Delayed)" },
    { id: "RTE-403", truck: "TRK-EG-01", status: "Delivered", cargo: "Eggs", destination: "North Hub", eta: "13:15 (Completed)" }
  ]);

  // Reports (Module F)
  const [exportLogs, setExportLogs] = useState<ExportLogItem[]>([
    { id: "REP-4122", title: "Executive Morning Brief", period: "Daily (06/28)", created: "08:00 AM", format: "PDF" },
    { id: "REP-4109", title: "Operational FCR Analysis", period: "Weekly (W26)", created: "Yesterday", format: "CSV" },
    { id: "REP-4098", title: "Quarterly Investor Slide Deck", period: "Quarterly (Q2)", created: "June 15", format: "PDF" }
  ]);

  // --- Interactive Feature Handlers (Framer-Motion spring loaded modals) ---
  const [activeModal, setActiveModal] = useState<string | null>(null); // e.g. "feed-order", "reconcile", "mortality-log", "hatchery-batch", "schedule-dispatch"
  const [modalMeta, setModalMeta] = useState<any>(null); // Meta parameters for active modals
  const [isCompilingReport, setIsCompilingReport] = useState<string | null>(null); // Id of compiling template

  // Form State parameters
  const [formSiloId, setFormSiloId] = useState<string>("SILO-04");
  const [formSiloWeight, setFormSiloWeight] = useState<number>(14000);
  const [formRecordedEggsPct, setFormRecordedEggsPct] = useState<number>(94.1);
  const [formMortalityCount, setFormMortalityCount] = useState<number>(2);
  const [formMortalityHouse, setFormMortalityHouse] = useState<string>("East / House 6");
  const [formMortalityNote, setFormMortalityHouseNote] = useState<string>("Stable. Direct ventilation audit completed.");
  const [formHatcheryEggs, setFormHatcheryEggs] = useState<number>(30000);
  const [formHatcherySetter, setFormHatcherySetter] = useState<string>("SETTER-01");
  const [formDispatchCarrier, setFormDispatchCarrier] = useState<string>("TRK-EG-03");
  const [formDispatchCargo, setFormDispatchCargo] = useState<string>("Eggs");
  const [formDispatchDest, setFormDispatchDest] = useState<string>("Midwest Logistics Terminal");
  const [formDispatchTime, setFormDispatchTime] = useState<string>("15:45");

  // Sim Input States for bottom simulation board
  const [simMortality, setSimMortality] = useState<string>("5");
  const [simFeed, setSimFeed] = useState<string>("2400");
  const [simEggs, setSimEggs] = useState<string>("28500");
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [showSimSuccess, setShowSimSuccess] = useState<boolean>(false);

  // Reset function to clear back to pristine system state
  const resetSystemState = () => {
    setHealthScore(94.2);
    setTotalEggsVal(342150);
    setDaysRemaining(4.2);
    setCriticalAlarms(1);
    setWarningAlarms(2);
    setRecommendations(prev => prev.map(r => ({ ...r, status: "PENDING" })));
    setSiloInventory([
      { id: "SILO-04", site: "South / House 12", age: 28, capacity: 15000, level: 850, autonomy: 1.5, status: "CRITICAL" },
      { id: "SILO-08", site: "East / House 6", age: 42, capacity: 15000, level: 2400, autonomy: 3.2, status: "WARNING" },
      { id: "SILO-12", site: "West / House 3", age: 14, capacity: 15000, level: 8900, autonomy: 12.0, status: "NORMAL" },
      { id: "SILO-01", site: "North / House 9", age: 21, capacity: 15000, level: 12200, autonomy: 16.5, status: "NORMAL" }
    ]);
    setCollectionLogs([
      { id: "House 6", cohort: "FLK-2026-A", standard: 94.5, recorded: 88.2, variance: -6.3, status: "RECONCILE" },
      { id: "House 12", cohort: "FLK-2026-B", standard: 92.0, recorded: 92.3, variance: 0.3, status: "VERIFIED" },
      { id: "House 3", cohort: "FLK-2026-C", standard: 93.1, recorded: 92.9, variance: -0.2, status: "NORMAL" },
      { id: "House 9", cohort: "FLK-2026-D", standard: 91.5, recorded: 91.8, variance: 0.3, status: "NORMAL" }
    ]);
    setPathologyLogs([
      { date: "June 28", site: "East / House 6", count: 8, observation: 'Logbook: "High temp noted (25.8C)." Ventilation inspected.', status: "AUDIT" },
      { date: "June 27", site: "South / House 12", count: 4, observation: 'Logbook: "Normal operations. Ventilation OK."', status: "NORMAL" },
      { date: "June 26", site: "West / House 3", count: 2, observation: 'Logbook: "Standard mortality, no pathology flagged."', status: "NORMAL" }
    ]);
  };

  // --- Interactive Landing Page Event Handlers ---
  const handleLandingChatQuery = (query: string) => {
    if (isLandingChatSending) return;
    setIsLandingChatSending(true);
    setLandingChatMessages(prev => [...prev, { role: "user", content: query }]);

    setTimeout(() => {
      let responseText = "";
      if (query.toLowerCase().includes("feed") || query.toLowerCase().includes("silo")) {
        responseText = `### ⚠️ CRITICAL SILO EXHAUSTION DISCOVERED

- **Silo #4 (House 12)** has exactly **1.5 days** of feed remaining at the current daily burn rate of **580kg**.
- **Projected Depletion**: Tomorrow at **08:00 AM**.
- **Causal Analysis**: Feed intake has surged due to colder midnight temperatures (+1.8°C deviations) noted in manual logbooks.
- **Confidence Rating**: **98% (High)**.
- **Action Step**: Click **"Order Feed"** inside the Forecaster to schedule an emergency bulk feed dispatch today.`;
      } else if (query.toLowerCase().includes("laying") || query.toLowerCase().includes("egg") || query.toLowerCase().includes("production") || query.toLowerCase().includes("deviation")) {
        responseText = `### 🥚 AVIAN PRODUCTION & DEVIATION AUDIT

- **System-Wide Output**: **342,150 eggs collected** across active cohorts.
- **Breed Deviation**: **House 6 (Hy-Line)** exhibits a sudden **-6.3%** drop below standard breed guidelines.
- **Causal Diagnostics**: Pathological logs indicate stable bird hydration and feeding. Recharts Dual-Line trend mapping shows no metabolic distress. This is flagged as a **manual record discrepancy**.
- **Confidence Rating**: **92% (Medium)**.
- **Action Step**: Assign a manual logbook audit to reconcile inventory entry counts.`;
      } else if (query.toLowerCase().includes("actions") || query.toLowerCase().includes("attention") || query.toLowerCase().includes("today")) {
        responseText = `### 📋 EXECUTIVE PRIORITY BRIEFING

- **Silo #4 Empty Alert**: Supply exhaustion in 36 hours. Action: **Expedite delivery**.
- **Ventilation Audit Needed**: House 12 recorded temperature deviations. Action: **Notify site ventilation lead**.
- **Recon Audit Needed**: House 6 recorded egg output discrepancy. Action: **Schedule records recount**.`;
      } else {
        responseText = `### 🔍 POULTRA SYSTEM LOG

- **Current User Profile**: **${userName}**
- **Assigned Role**: **${userRole}**
- **Organization Partition**: **${orgName}**
- System is operating nominal calculations over simulated local SQLite tables. Launch the console to view detailed operational views.`;
      }

      setLandingChatMessages(prev => [...prev, { role: "assistant", content: responseText }]);
      setIsLandingChatSending(false);
    }, 1200);
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingStage("synthesizing");
    
    const logs = [
      "Establishing secure connection to multi-tenant serverless Gateway...",
      "Mapping local SQLite / PostgreSQL storage partition schemas...",
      `Creating isolated organizational directory: "${orgName.toUpperCase()}"...`,
      `Syncing active user profile with context attributes: [${userName.toUpperCase()} - ${userRole.toUpperCase()}]...`,
      "Pulling Standard Avian Physiology Curves (Lohmann Brown & Hy-Line Guidelines)...",
      "Compiling high-density manual daily logbook & feed silo historical metrics...",
      "Configuring stateful C-suite multi-agent prompt matrices on Llama-3.3 70b...",
      "Initialization Successful. Access granted to Poultra C-Suite Dashboard Console."
    ];

    let logIndex = 0;
    setOnboardingText(logs[0]);

    const interval = setInterval(() => {
      logIndex++;
      if (logIndex < logs.length) {
        setOnboardingText(logs[logIndex]);
      } else {
        clearInterval(interval);
        setOnboardingStage("completed");
        setTimeout(() => {
          setView("app");
        }, 800);
      }
    }, 500);
  };

  const renderLandingPage = () => {
    return (
      <div className={`min-h-screen font-sans transition-colors duration-200 ${
        isDarkMode 
          ? "bg-black bg-[radial-gradient(#141414_1px,transparent_1px)] [background-size:24px_24px] text-neutral-100" 
          : "bg-[#F9F9FB] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] text-neutral-900"
      } relative overflow-x-hidden pb-20`}>
        
        {/* --- Top Navbar --- */}
        <header className={`sticky top-0 z-50 h-16 border-b backdrop-blur-md ${
          isDarkMode ? "bg-black/70 border-neutral-900/60" : "bg-white/70 border-neutral-200/50"
        } transition-colors`}>
          <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white flex items-center justify-center border border-neutral-800 dark:border-neutral-200 shadow-lg">
                <span className="font-extrabold text-sm text-white dark:text-black">P</span>
              </div>
              <div>
                <span className="font-bold tracking-tight text-neutral-900 dark:text-white">POULTRA</span>
                <span className="block text-[8px] font-bold text-neutral-400 dark:text-neutral-500 tracking-widest uppercase">DECISION SYSTEM</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[9px] font-bold font-mono tracking-wider text-emerald-500 uppercase">SYSTEM STABILITY: EXCELLENT</span>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)} 
                className={`text-[9px] font-extrabold px-3 py-1.5 rounded-lg border transition-all hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer ${
                  isDarkMode ? "border-neutral-800 text-neutral-400" : "border-neutral-200 text-neutral-600"
                }`}
              >
                {isDarkMode ? "LIGHT MODE" : "DARK MODE"}
              </button>
              
              <button 
                onClick={() => {
                  setOnboardingStage("completed");
                  setView("app");
                }}
                className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                Launch Platform ↗
              </button>
            </div>
          </div>
        </header>

        {/* --- Hero Section --- */}
        <div className="max-w-7xl mx-auto px-6 pt-16 lg:pt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-500">
              <Sparkles size={11} className="animate-pulse" />
              <span className="text-[9px] font-extrabold font-mono uppercase tracking-wider">C-SUITE DECISION PLATFORM</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black leading-none tracking-tight">
              Palantir Meets <br />
              <span className="bg-gradient-to-r from-emerald-400 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
                Agribusiness.
              </span>
            </h1>

            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-lg leading-relaxed font-sans">
              Stop logging standard ERP records. Start executing cash-flow protective decisions. Poultra synthesizes manual logbook logs, feed silo inventories, and avian physiological standards into proactive executive directives. No expensive hardware installations required.
            </p>

            {/* Simulated Bootloader Provisioning Widget */}
            <div className={`p-6 rounded-2xl border ${
              isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200"
            } shadow-xl relative`}>
              
              {onboardingStage === "form" && (
                <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                  <div className="border-b border-neutral-200/50 dark:border-neutral-900/40 pb-2 mb-2">
                    <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono">PROVISION EXECUTIVE PROFILE</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">First Name</label>
                      <input 
                        type="text" 
                        value={userName.split(" ")[0]} 
                        onChange={(e) => setUserName(e.target.value + " " + (userName.split(" ")[1] || ""))}
                        required 
                        className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                          isDarkMode ? "bg-black border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Last Name</label>
                      <input 
                        type="text" 
                        value={userName.split(" ")[1] || ""} 
                        onChange={(e) => setUserName((userName.split(" ")[0] || "") + " " + e.target.value)}
                        required 
                        className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                          isDarkMode ? "bg-black border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Agribusiness Organization Name</label>
                    <input 
                      type="text" 
                      value={orgName} 
                      onChange={(e) => setOrgName(e.target.value.toUpperCase())}
                      required 
                      className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                        isDarkMode ? "bg-black border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Role Designation</label>
                      <select 
                        value={userRole} 
                        onChange={(e) => setUserRole(e.target.value)}
                        className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                          isDarkMode ? "bg-black border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"
                        }`}
                      >
                        <option value="CEO">CEO / President</option>
                        <option value="COO">COO / Operations Director</option>
                        <option value="Farm Manager">Farm Manager</option>
                        <option value="Investor">Board Member / Investor</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button 
                        type="submit" 
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/10"
                      >
                        <Play size={12} fill="black" />
                        Initialize Sandbox
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {onboardingStage === "synthesizing" && (
                <div className="py-8 flex flex-col items-center justify-center space-y-4">
                  <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-500/10"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-t-emerald-500 animate-spin"></div>
                  </div>
                  <div className="text-center space-y-2">
                    <span className="text-[9px] font-extrabold font-mono uppercase tracking-wider text-emerald-500 animate-pulse block">DEPLOYING DATA PARTITIONS</span>
                    <p className={`text-[10px] font-mono max-w-sm ${isDarkMode ? "text-neutral-400" : "text-neutral-600"}`}>{onboardingText}</p>
                  </div>
                </div>
              )}

              {onboardingStage === "completed" && (
                <div className="py-8 flex flex-col items-center justify-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="text-center">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white block">Console Initialized</span>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">Redirecting you to active operations room...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Hero Right Column (Interactive Fintech Summary Card) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className={`w-full max-w-md rounded-2xl border ${
              isDarkMode 
                ? "bg-neutral-950 border-neutral-900 shadow-2xl shadow-emerald-500/[0.02]" 
                : "bg-white border-neutral-200/80 shadow-2xl"
            } overflow-hidden p-6 relative`}>
              
              {/* Card top banner details */}
              <div className="flex items-center justify-between border-b border-neutral-200/50 dark:border-neutral-900/50 pb-4 mb-4">
                <div>
                  <span className="text-[9px] font-extrabold font-mono tracking-widest text-neutral-400 dark:text-neutral-500 uppercase block">SIMULATED MORNING REPORT</span>
                  <span className="text-[10px] font-bold text-neutral-900 dark:text-white block mt-0.5">MARCUS VANCE · TODAY 06:00 AM</span>
                </div>
                <div className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono font-bold text-emerald-500">
                  HEALTH SCORE: {healthScore}%
                </div>
              </div>

              {/* Metric grid */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-neutral-900/20 border-neutral-900" : "bg-neutral-50/50 border-neutral-200"} space-y-1`}>
                  <span className="text-[9px] font-bold text-neutral-400 dark:text-neutral-500 uppercase block">DAILY PRODUCTION</span>
                  <span className="text-sm font-black text-neutral-900 dark:text-white block">{totalEggsVal.toLocaleString()} Eggs</span>
                  <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                    <TrendingUp size={10} />
                    NORMAL LAY RATE (91.2%)
                  </span>
                </div>

                <div className={`p-3.5 rounded-xl border ${isDarkMode ? "bg-neutral-900/20 border-neutral-900" : "bg-neutral-50/50 border-neutral-200"} relative overflow-hidden group space-y-1`}>
                  {daysRemaining < 2 && (
                    <div className="absolute inset-0 bg-red-500/[0.01] animate-pulse"></div>
                  )}
                  <span className="text-[9px] font-bold text-neutral-400 dark:text-neutral-500 uppercase block">FEED SILO AUTONOMY</span>
                  <span className="text-sm font-black text-neutral-900 dark:text-white block">{daysRemaining} Days Left</span>
                  {daysRemaining > 2 ? (
                    <span className="text-[9px] font-bold text-neutral-400 flex items-center gap-1">
                      <TrendingUp size={10} />
                      NOMINAL LEVELS
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-red-500 flex items-center gap-1 animate-pulse">
                      <AlertTriangle size={10} />
                      SILO #4 CRITICAL (1.5d)
                    </span>
                  )}
                </div>
              </div>

              {/* Dynamic Action Trigger Panel */}
              <div className={`p-4 rounded-xl border ${
                isDarkMode 
                  ? "bg-neutral-900/30 border-neutral-900" 
                  : "bg-neutral-50/60 border-neutral-200/80"
              } space-y-3`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-[10px] font-bold text-neutral-900 dark:text-white block">ACTIVE OPERATIONS ALARM #04</span>
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400">HOUSE 12 SILO DEPLEATING</span>
                </div>
                
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-normal">
                  Silo inventory will exhaust in 36 hours. Delay will stress birds and drop egg output by estimated 8%.
                </p>

                {daysRemaining < 2 ? (
                  <button 
                    onClick={() => {
                      setDaysRemaining(14.0);
                      setHealthScore(98.4);
                    }}
                    className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black font-extrabold rounded-lg text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Truck size={12} />
                    Expedite Emergency feed shipment
                  </button>
                ) : (
                  <div className="py-1.5 border border-emerald-500/20 bg-emerald-500/5 rounded-lg flex items-center justify-center gap-1.5 text-emerald-500">
                    <CheckCircle2 size={12} />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">SILO #4 COMPLETED DISPATCH REFILLED</span>
                  </div>
                )}
              </div>
              
              <div className="mt-4 flex items-center justify-center gap-2">
                <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
                  <Info size={10} />
                  Click button to test live causal mathematical simulation adjustments on summary
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* --- Section 2: Core Engineering Pillars --- */}
        <div className="max-w-7xl mx-auto px-6 pt-24 space-y-12">
          <div className="text-center space-y-2">
            <span className="text-[9px] font-extrabold font-mono text-emerald-500 tracking-widest uppercase block">THE ENGINEERING PARADIGM</span>
            <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white uppercase tracking-wide">No Sensor Overheads. Pure Decisiveness.</h2>
            <p className={`text-xs max-w-xl mx-auto ${isDarkMode ? "text-neutral-400" : "text-neutral-500"}`}>
              Poultra bypasses high-cost IoT sensor models entirely, processing daily manual field reports against advanced biological modeling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Avian physiological Curves",
                description: "Evaluates active cohort laying rates directly against breed guidelines (e.g. Lohmann standard weekly decay curves).",
                icon: <TrendingUp className="text-emerald-500" size={18} />
              },
              {
                title: "Volumetric Silo projections",
                description: "Calculates depletion vectors over daily log entries to warn managers 48 hours before animal feed stress triggers.",
                icon: <Droplet className="text-amber-500" size={18} />
              },
              {
                title: "Z-Score Pathology Screenings",
                description: "Computes local variance standard deviations on mortality inputs to isolate disease outbreaks from record errors.",
                icon: <Activity className="text-red-500" size={18} />
              },
              {
                title: "Stateful C-Suite AI assistant",
                description: "Feeds active operational tables into Groq SDK to construct rich operations briefings and action workflows.",
                icon: <MessageSquare className="text-sky-500" size={18} />
              }
            ].map((p, i) => (
              <div key={i} className={`p-6 rounded-2xl border ${
                isDarkMode ? "bg-neutral-950/20 border-neutral-900/80 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"
              } transition-all space-y-3 shadow-sm`}>
                <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-900/50 w-fit">
                  {p.icon}
                </div>
                <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-tight">{p.title}</h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* --- Section 3: Stateful Assistant Sandbox Chat Panel --- */}
        <div className="max-w-7xl mx-auto px-6 pt-24">
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/80"
          } grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch shadow-xl`}>
            
            {/* Live Chat Left Info */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-[9px] font-extrabold font-mono text-emerald-500 tracking-widest uppercase block">PROVEN INTELLECTUAL LAYER</span>
                <h3 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white uppercase tracking-wide">Interactive AI Advisor Sandbox</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                  Poultra Advisor integrates multi-agent database pipelines with the primary Groq Llama 3.3 Versatile engine to answer complex agricultural logistics and risk parameters.
                </p>
              </div>

              {/* Query Pill Buttons */}
              <div className="space-y-2">
                <span className="text-[8px] font-extrabold text-neutral-400 dark:text-neutral-600 uppercase tracking-widest font-mono block">SUGGESTED SANDBOX COMMANDS</span>
                <div className="flex flex-col gap-2">
                  {[
                    "Check today's feed runout risks across silos.",
                    "Analyze laying rate deviation parameters.",
                    "Show active operations recommendations."
                  ].map((q, i) => (
                    <button 
                      key={i} 
                      onClick={() => handleLandingChatQuery(q)}
                      className={`text-[10px] text-left px-3.5 py-2 rounded-lg border transition-all cursor-pointer font-bold ${
                        isDarkMode 
                          ? "border-neutral-900 hover:border-neutral-800 hover:bg-neutral-900/30 text-neutral-400 hover:text-white" 
                          : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100/50 text-neutral-600 hover:text-black"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Chat Panel (Right) */}
            <div className="lg:col-span-8 flex flex-col h-[380px] rounded-xl border overflow-hidden shrink-0 bg-neutral-950 border-neutral-900">
              
              {/* Chat pane header */}
              <div className="px-5 py-3 border-b border-neutral-900 flex items-center justify-between shrink-0 bg-neutral-950">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[9px] font-bold text-neutral-500 font-mono tracking-widest uppercase">POULTRA ADVISOR v1.2 LIVE PREVIEW</span>
                </div>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
                  TEMP: 0.1
                </span>
              </div>

              {/* Chat history list */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 font-sans flex flex-col bg-black">
                {landingChatMessages.map((msg, idx) => {
                  const isAssistant = msg.role === "assistant";
                  return (
                    <div key={idx} className={`flex ${isAssistant ? "justify-start" : "justify-end"} animate-fade-in`}>
                      <div className={`max-w-[90%] rounded-xl px-4 py-3 border ${
                        isAssistant 
                          ? "bg-neutral-900/40 border-neutral-900 text-neutral-100" 
                          : "bg-neutral-900 border-neutral-800 text-white"
                      }`}>
                        {isAssistant && (
                          <span className="text-[8px] font-extrabold text-neutral-500 uppercase tracking-widest block mb-1">
                            Poultra Advisor · Decisiveness Engine
                          </span>
                        )}
                        <div className="space-y-1">
                          {isAssistant ? parseMarkdown(msg.content) : <p className="text-xs">{msg.content}</p>}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isLandingChatSending && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-xl px-4 py-3 border bg-neutral-900/40 border-neutral-900 text-neutral-100 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    );
  };

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    
    setTimeout(() => {
      setIsSimulating(false);
      setShowSimSuccess(true);
      
      const eggVal = parseInt(simEggs) || 28500;
      const mortVal = parseInt(simMortality) || 5;
      
      setTotalEggsVal(prev => prev + eggVal);
      
      if (mortVal > 10) {
        setHealthScore(prev => Math.max(82, +(prev - 1.5).toFixed(1)));
        setCriticalAlarms(prev => prev + 1);
      } else {
        setHealthScore(prev => Math.min(100, +(prev + 0.4).toFixed(1)));
      }
      
      setDaysRemaining(prev => Math.max(0.5, +(prev - 0.8).toFixed(1)));
      
      setTimeout(() => setShowSimSuccess(false), 4000);
    }, 1200);
  };

  const executeRecommendation = (id: string) => {
    setRecommendations(prev => 
      prev.map(r => r.id === id ? { ...r, status: "EXECUTING" } : r)
    );

    setTimeout(() => {
      setRecommendations(prev => 
        prev.map(r => {
          if (r.id === id) {
            if (r.category === "FEED") {
              setDaysRemaining(8.5);
              setSiloInventory(silos => 
                silos.map(s => s.id === "SILO-04" ? { ...s, level: 13500, autonomy: 14.5, status: "NORMAL" } : s)
              );
            } else if (r.category === "ENVIRONMENT") {
              setHealthScore(prev => Math.min(98.5, +(prev + 2.1).toFixed(1)));
              setCriticalAlarms(prev => Math.max(0, prev - 1));
            } else if (r.category === "PRODUCTION") {
              setCollectionLogs(cl => 
                cl.map(c => c.id === "House 6" ? { ...c, recorded: 94.2, variance: -0.3, status: "VERIFIED" } : c)
              );
            }
            return { ...r, status: "EXECUTED" };
          }
          return r;
        })
      );
    }, 1500);
  };

  // Actions inside deep views
  const handleFeedOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSiloInventory(prev => 
      prev.map(s => s.id === formSiloId ? {
        ...s,
        level: formSiloWeight,
        autonomy: parseFloat((formSiloWeight / 580).toFixed(1)),
        status: "NORMAL"
      } : s)
    );
    // If order was for Silo 4, satisfy corresponding recommendation too!
    if (formSiloId === "SILO-04") {
      setRecommendations(recs => recs.map(r => r.id === "rec-991" ? { ...r, status: "EXECUTED" } : r));
      setDaysRemaining(8.5);
    }
    setActiveModal(null);
  };

  const handleEggReconcileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const houseId = modalMeta?.houseId || "House 6";
    setCollectionLogs(prev => 
      prev.map(c => {
        if (c.id === houseId) {
          const newVar = +(formRecordedEggsPct - c.standard).toFixed(1);
          return {
            ...c,
            recorded: formRecordedEggsPct,
            variance: newVar,
            status: "VERIFIED"
          };
        }
        return c;
      })
    );
    // Resolve standard recommendation if House 6 is reconciled
    if (houseId === "House 6") {
      setRecommendations(recs => recs.map(r => r.id === "rec-993" ? { ...r, status: "EXECUTED" } : r));
    }
    setActiveModal(null);
  };

  const handleMortalityLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: PathologyLogItem = {
      date: "June 28",
      site: formMortalityHouse,
      count: formMortalityCount,
      observation: `Logbook: "${formMortalityNote}"`,
      status: formMortalityCount > 10 ? "CRITICAL" : "NORMAL"
    };
    setPathologyLogs(prev => [newLog, ...prev]);
    // Adjust alarm levels
    if (formMortalityHouse.includes("House 6")) {
      setRecommendations(recs => recs.map(r => r.id === "rec-992" ? { ...r, status: "EXECUTED" } : r));
      setCriticalAlarms(0);
    }
    setActiveModal(null);
  };

  const handleHatcherySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const batchId = `BTCH-${Math.floor(100 + Math.random() * 900)}`;
    const newBatch: HatcheryBatchItem = {
      id: batchId,
      eggs: formHatcheryEggs,
      setter: formHatcherySetter,
      settingDate: "June 28",
      hatchDate: "July 19",
      forecast: Math.floor(formHatcheryEggs * 0.89),
      pct: 89,
      status: "INCUBATING"
    };
    setHatcheryBatches(prev => [newBatch, ...prev]);
    setActiveModal(null);
  };

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newDispatch: DispatchItem = {
      id: formDispatchCarrier,
      type: formDispatchCargo,
      destination: formDispatchDest,
      scheduled: formDispatchTime,
      status: "PENDING"
    };
    const newRoute: RouteItem = {
      id: `RTE-${Math.floor(400 + Math.random() * 99)}`,
      truck: formDispatchCarrier,
      status: "Dispatching",
      cargo: formDispatchCargo,
      destination: formDispatchDest,
      eta: `${formDispatchTime} (Scheduled)`
    };
    setDispatchQueue(prev => [newDispatch, ...prev]);
    setRouteLedger(prev => [newRoute, ...prev]);
    setActiveModal(null);
  };

  const triggerCompileReport = (templateName: string, format: string) => {
    setIsCompilingReport(templateName);
    setTimeout(() => {
      const newRun: ExportLogItem = {
        id: `REP-${Math.floor(4123 + Math.random() * 100)}`,
        title: templateName,
        period: "Custom Compilation",
        created: "Today 03:31 PM",
        format: format
      };
      setExportLogs(prev => [newRun, ...prev]);
      setIsCompilingReport(null);
    }, 1200);
  };


  // --- Render Views Mapping based on activeTab state ---

  // Standard Executive Briefing Panel (Dashboard)
  const renderDashboard = () => {
    return (
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">Good Morning, Marcus</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Here is your automated morning brief and actionable decision analytics queue.</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={resetSystemState}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            >
              <RefreshCw size={13} />
              Reset System State
            </button>
          </div>
        </div>

        {/* concerning mortality alerter bar */}
        {criticalAlarms > 0 && (
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 flex items-start gap-3 animate-fade-in">
            <AlertTriangle className="text-red-500 mt-0.5 shrink-0" size={16} />
            <div className="flex-1">
              <h4 className="text-xs font-bold text-red-500 uppercase tracking-wide">Concerning mortality spike detected</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                House 12 shows a 3-day sustained upward spike in mortality (+0.04% above breed guides). High ambient temperature (+1.8°C) detected at midnight suggests ventilation cycle mismatch.
              </p>
            </div>
            <button 
              onClick={() => {
                setActiveTab("mortality");
              }}
              className="px-2.5 py-1 text-[10px] font-bold text-red-500 border border-red-500/20 hover:border-red-500/40 rounded bg-red-500/10 cursor-pointer"
            >
              INVESTIGATE
            </button>
          </div>
        )}

        {/* PRIMARY 4-CARD EXECUTIVE METRIC GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Health Score Card */}
          <div className={`p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.01] ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200/60 hover:border-neutral-300"}`}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">Overall Farm Health</span>
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                <ShieldCheck size={14} />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">{healthScore}%</h3>
              <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 mt-1">
                <TrendingUp size={10} /> +0.8% over last week
              </span>
            </div>
          </div>

          {/* Egg Production Card */}
          <div className={`p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.01] ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200/60 hover:border-neutral-300"}`}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">Daily Egg Laying Output</span>
              <span className={`p-1.5 rounded-lg ${collectionLogs.some(c => c.status === "RECONCILE") ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"}`}>
                <TrendingDown size={14} />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">{totalEggsVal.toLocaleString()}</h3>
              <span className={`text-[10px] font-semibold flex items-center gap-1 mt-1 ${collectionLogs.some(c => c.status === "RECONCILE") ? "text-amber-500" : "text-emerald-500"}`}>
                <TrendingDown size={10} /> -3.2% deviation from breed norm
              </span>
            </div>
          </div>

          {/* Feed Autonomy Card */}
          <div className={`p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.01] ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200/60 hover:border-neutral-300"}`}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">System Feed Autonomy</span>
              <span className={`p-1.5 rounded-lg ${daysRemaining < 3 ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"}`}>
                <Droplet size={14} />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">{daysRemaining} Days</h3>
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-semibold flex items-center gap-1 mt-1">
                Average burn rate: 5.8t / Day
              </span>
            </div>
          </div>

          {/* Alarm Counter Card */}
          <div className={`p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.01] ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200/60 hover:border-neutral-300"}`}>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">Active System Alarms</span>
              <span className={`p-1.5 rounded-lg ${criticalAlarms > 0 ? "bg-red-500/10 text-red-500" : "bg-neutral-500/10 text-neutral-400"}`}>
                <AlertTriangle size={14} />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                {criticalAlarms + warningAlarms}
              </h3>
              <span className={`text-[10px] font-semibold flex items-center gap-1 mt-1 ${criticalAlarms > 0 ? "text-red-500" : "text-neutral-500"}`}>
                {criticalAlarms} Critical · {warningAlarms} Warnings
              </span>
            </div>
          </div>
        </div>

        {/* MAIN FOCUS SPLIT VIEW (DECISION QUEUE & ANALYTICS MAP) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: DECISION QUEUE (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">AI Decision Intelligence Queue</h2>
                <span className="text-[10px] bg-neutral-200 dark:bg-neutral-900 px-2 py-0.5 rounded-full font-extrabold font-mono text-neutral-700 dark:text-neutral-300">
                  {recommendations.filter(r => r.status !== "EXECUTED").length} Active
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 font-semibold flex items-center gap-1.5">
                <Sparkles size={11} className="text-yellow-500 animate-pulse" /> Synthesized by Llama 3.3
              </span>
            </div>

            {/* Recommendation Cards */}
            <div className="space-y-3">
              <AnimatePresence>
                {recommendations.map((rec) => {
                  const isExpanded = expandedRec === rec.id;
                  return (
                    <motion.div 
                      layout
                      key={rec.id}
                      className={`rounded-xl border transition-all overflow-hidden ${isDarkMode ? "bg-neutral-950/30 border-neutral-900" : "bg-white border-neutral-200/60"} 
                        ${rec.status === "EXECUTED" ? "opacity-60 border-neutral-200 dark:border-neutral-950 bg-neutral-100/10 dark:bg-neutral-900/10" : ""}
                        ${isExpanded ? "ring-1 ring-neutral-500/30" : ""}`}
                    >
                      {/* Summary Header */}
                      <div 
                        onClick={() => setExpandedRec(isExpanded ? null : rec.id)}
                        className="p-4 flex items-start gap-3 cursor-pointer select-none"
                      >
                        <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 
                          ${rec.severity === "CRITICAL" ? "bg-red-500/10 text-red-500" : ""}
                          ${rec.severity === "WARNING" ? "bg-yellow-500/10 text-yellow-500" : ""}
                          ${rec.severity === "OPTIMIZATION" ? "bg-blue-500/10 text-blue-500" : ""}`}
                        >
                          {rec.category === "FEED" ? <Droplet size={14} /> : rec.category === "ENVIRONMENT" ? <Activity size={14} /> : <ShieldCheck size={14} />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider
                              ${rec.severity === "CRITICAL" ? "bg-red-500/10 text-red-500" : ""}
                              ${rec.severity === "WARNING" ? "bg-yellow-500/10 text-yellow-500" : ""}
                              ${rec.severity === "OPTIMIZATION" ? "bg-blue-500/10 text-blue-500" : ""}`}
                            >
                              {rec.severity}
                            </span>
                            <span className="text-[10px] font-semibold text-neutral-400">Confidence: {(rec.confidence_score * 100).toFixed(0)}%</span>
                          </div>
                          <h3 className="text-xs font-bold text-neutral-900 dark:text-white mt-1.5">{rec.title}</h3>
                        </div>

                        <div className="shrink-0 text-neutral-400 mt-1">
                          <ChevronRight size={15} className={`transform transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`} />
                        </div>
                      </div>

                      {/* Expandable Details Container */}
                      {isExpanded && (
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="border-t border-neutral-100 dark:border-neutral-900/60 bg-neutral-50/50 dark:bg-neutral-950/10"
                        >
                          <div className="p-4 space-y-4 text-xs">
                            {/* Reasoning block */}
                            <div>
                              <h4 className="text-[9px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">Causal Analysis</h4>
                              <p className="text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                                {rec.reasoning}
                              </p>
                            </div>

                            {/* Action Steps Checklist */}
                            <div>
                              <h4 className="text-[9px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider mb-2">Operational Action Steps</h4>
                              <div className="space-y-1.5">
                                {rec.action_steps.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-2 text-neutral-600 dark:text-neutral-400">
                                    <span className="w-4 h-4 rounded-full bg-neutral-200 dark:bg-neutral-900 flex items-center justify-center font-extrabold font-mono text-[9px] shrink-0 mt-0.5 text-neutral-500">
                                      {idx + 1}
                                    </span>
                                    <span className="leading-normal">{step}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Actions CTA panel */}
                            <div className="pt-2 flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50">
                              {rec.status === "PENDING" && (
                                <>
                                  <button 
                                    onClick={() => setRecommendations(prev => prev.filter(r => r.id !== rec.id))}
                                    className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-red-500 transition-colors cursor-pointer text-[11px]"
                                  >
                                    Dismiss
                                  </button>
                                  <button 
                                    onClick={() => executeRecommendation(rec.id)}
                                    className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black font-semibold flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
                                  >
                                    <Zap size={11} />
                                    {rec.category === "FEED" ? "Assign Feed Order" : rec.category === "ENVIRONMENT" ? "Notify Site Manager" : "Assign Records Audit"}
                                  </button>
                                </>
                              )}
                              
                              {rec.status === "EXECUTING" && (
                                <button disabled className="px-3 py-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-900 text-neutral-400 dark:text-neutral-500 font-semibold flex items-center gap-2 text-[11px]">
                                  <RefreshCw className="animate-spin" size={12} />
                                  Executing...
                                </button>
                              )}

                              {rec.status === "EXECUTED" && (
                                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 font-bold flex items-center gap-1.5 text-[11px] border border-emerald-500/10">
                                  <CheckCircle2 size={12} />
                                  Action Completed
                                </span>
                              )}
                            </div>

                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT COLUMN: ATTENTION REGISTRY & CHARTS (5 COLS) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Attention Sites */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Attention Sites Registry</h3>
              <div className="mt-4 space-y-3">
                {criticalAlarms > 0 && (
                  <div className="p-3.5 rounded-xl border border-red-500/10 bg-red-500/5 flex items-start justify-between gap-3 animate-fade-in">
                    <div>
                      <h4 className="text-xs font-bold text-red-500">South Site (House 12)</h4>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        Silo Level critical forecast (&lt; 36 hours). Mortality trend anomaly spike detected.
                      </p>
                    </div>
                    <span className="text-[9px] font-bold bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded uppercase shrink-0">CRITICAL</span>
                  </div>
                )}

                {collectionLogs.some(c => c.status === "RECONCILE") && (
                  <div className="p-3.5 rounded-xl border border-yellow-500/10 bg-yellow-500/5 flex items-start justify-between gap-3 animate-fade-in">
                    <div>
                      <h4 className="text-xs font-bold text-yellow-500">East Site (House 6)</h4>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                        Egg record logbook entry mismatch (-6.3%). FCR calculations suspended until records reconciliation.
                      </p>
                    </div>
                    <span className="text-[9px] font-bold bg-yellow-500/10 text-yellow-500 px-1.5 py-0.5 rounded uppercase shrink-0">WARNING</span>
                  </div>
                )}

                {criticalAlarms === 0 && !collectionLogs.some(c => c.status === "RECONCILE") && (
                  <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-center text-emerald-500">
                    <CheckCircle2 size={20} className="mx-auto mb-2 text-emerald-500" />
                    <span className="text-xs font-bold uppercase">All systems within parameters</span>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                      No sites currently require executive intervention.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Charts Widget */}
            <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 dark:border-neutral-900/40 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Analytical Operations</h3>
                <div className="flex bg-neutral-100 dark:bg-neutral-900 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800">
                  {(["eggs", "mortality", "feed"] as const).map((m) => (
                    <button 
                      key={m}
                      onClick={() => setChartMetric(m)}
                      className={`text-[9px] px-2.5 py-1 rounded-md font-bold uppercase tracking-wider transition-colors cursor-pointer ${chartMetric === m ? (isDarkMode ? "bg-black text-white" : "bg-white text-neutral-900 shadow-sm") : "text-neutral-400 hover:text-neutral-900"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-64 mt-4 text-neutral-400">
                <ResponsiveContainer width="100%" height="100%">
                  {chartMetric === "eggs" ? (
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorEggs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                      <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                      <YAxis stroke="#737373" fontSize={10} tickLine={false} domain={[85, 95]} />
                      <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Area type="monotone" dataKey="actualEggRate" name="Actual Egg Output (%)" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorEggs)" />
                      <Line type="monotone" dataKey="targetEggRate" name="Breed Guide Standard" stroke="#737373" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
                    </AreaChart>
                  ) : chartMetric === "mortality" ? (
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                      <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                      <YAxis stroke="#737373" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Line type="monotone" dataKey="actualMortality" name="Actual Mortality (%)" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="standardMortality" name="Standard Rate" stroke="#737373" strokeDasharray="4 4" dot={false} strokeWidth={1} />
                    </LineChart>
                  ) : (
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorFeed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                      <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                      <YAxis stroke="#737373" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Area type="monotone" dataKey="feedSiloKg" name="Silo Weight (kg)" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorFeed)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SIMULATION CONTROL PANEL (STAFF-ENGINEERING EXTRA CREDIT) */}
        <div className={`p-6 rounded-2xl border border-dashed transition-all ${isDarkMode ? "bg-neutral-950/20 border-neutral-800" : "bg-neutral-100/30 border-neutral-300"}`}>
          <div className="flex items-start gap-3">
            <Sparkles className="text-yellow-500 shrink-0 mt-1" size={16} />
            <div className="flex-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">Live Executive Simulation Deck</h3>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                Simulate submitting manual daily operational records from the field (Daily logbooks, Silo level recounts, egg tallies). Submitting records will dynamically recalculate farm health and feed metrics on the executive interface in real-time.
              </p>
              
              <form onSubmit={handleSimulate} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">Daily Egg Collection count</label>
                  <input 
                    type="number" 
                    value={simEggs} 
                    onChange={(e) => setSimEggs(e.target.value)}
                    className="w-full mt-1.5 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-900 focus:border-neutral-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">Today's Mortality logs (birds)</label>
                  <input 
                    type="number" 
                    value={simMortality} 
                    onChange={(e) => setSimMortality(e.target.value)}
                    className="w-full mt-1.5 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-900 focus:border-neutral-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500">Feed Consumed today (kg)</label>
                  <input 
                    type="number" 
                    value={simFeed} 
                    onChange={(e) => setSimFeed(e.target.value)}
                    className="w-full mt-1.5 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-900/50 focus:border-neutral-400"
                  />
                </div>

                <div className="sm:col-span-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2">
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 italic font-medium">
                    Note: High mortality simulation triggers automated anomaly algorithms and alerts the CEO briefing instantly.
                  </span>
                  <button 
                    type="submit"
                    disabled={isSimulating}
                    className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer self-end"
                  >
                    {isSimulating ? (
                      <>
                        <RefreshCw className="animate-spin" size={12} />
                        Analyzing metrics...
                      </>
                    ) : (
                      <>
                        <Check size={12} />
                        Submit Daily Records
                      </>
                    )}
                  </button>
                </div>
              </form>

              {showSimSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 mt-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-semibold flex items-center gap-2 border-emerald-500/10"
                >
                  <CheckCircle2 size={14} />
                  Records Submission Completed. AI engine metrics recalculations successfully synthesized.
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // MODULE A: FEED FORECASTER
  const renderFeedForecaster = () => {
    const state = tabStates.feed;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-8"><Skeleton className="h-96" /></div>
            <div className="lg:col-span-4"><Skeleton className="h-96" /></div>
          </div>
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Silo Sync Failure"
          description="Unable to synchronize silo load balances. Verify your database endpoint connectivity or reload operational tables."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, feed: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="No Feed Storage Active"
          description="To begin forecasting silo autonomy and tracking feed cost conversions, configure your first Site and House silo parameters."
          actionLabel="Setup Silo Parameters"
          icon={<Droplet size={32} />}
          onAction={() => {
            setSiloInventory([]);
            setTabStates(prev => ({ ...prev, feed: "active" }));
          }}
        />
      );
    }

    // Active state
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">TOTAL INVENTORY</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">142,500 kg</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">System autonomy: 8.4 days average</p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">RUNOUT DANGER</span>
            <div className="mt-2 space-y-1">
              {siloInventory.filter(s => s.status !== "NORMAL").map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-neutral-500 dark:text-neutral-400">{s.id} ({s.site.split(" / ")[1]}):</span>
                  <span className={s.status === "CRITICAL" ? "text-red-500 font-bold" : "text-amber-500"}>{s.autonomy}d remaining</span>
                </div>
              ))}
              {siloInventory.filter(s => s.status !== "NORMAL").length === 0 && (
                <p className="text-xs text-emerald-500 font-bold flex items-center gap-1.5"><Check size={12} /> All silos autonomous (&gt;5d)</p>
              )}
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">FCR COST PROJECTION</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">$42,850 This Week</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Avg Cost/kg: <span className="font-mono text-[11px]">$0.32</span></p>
          </div>
        </div>

        {/* Operational Canvas (Left: Chart, Right: Table) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Silo Depletion Autonomy Curves</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Forecast projection of silo load exhaustion based on daily feed conversion ratios</p>
              </div>
            </div>
            <div className="h-80 text-neutral-400">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="depletionGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                  <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                  <YAxis stroke="#737373" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Area type="monotone" dataKey="feedSiloKg" name="Aggregate Silo Level (kg)" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#depletionGrad)" />
                  <Line type="monotone" data={[6000, 5000, 4000, 3000, 2000, 1000, 0]} name="Critical Limit (1,000 kg)" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Silo Inventory Ledger */}
          <div className={`lg:col-span-5 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Active Feed Silos</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Silo weights and automated autonomy projections</p>
              </div>
            </div>

            <div className="space-y-3">
              {siloInventory.map((s) => (
                <div 
                  key={s.id} 
                  className={`p-3 rounded-xl border flex flex-col gap-2 transition-all ${
                    s.status === "CRITICAL" ? "border-red-500/20 bg-red-500/5" :
                    s.status === "WARNING" ? "border-amber-500/20 bg-amber-500/5" :
                    (isDarkMode ? "border-neutral-900 bg-neutral-900/10 hover:border-neutral-800" : "border-neutral-100 bg-neutral-50/50 hover:border-neutral-200/50")
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-neutral-900 dark:text-neutral-100">{s.id}</span>
                      <span className="text-[10px] font-semibold text-neutral-500">{s.site}</span>
                    </div>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase font-mono ${
                      s.status === "CRITICAL" ? "bg-red-500/10 text-red-500" :
                      s.status === "WARNING" ? "bg-amber-500/10 text-amber-500" :
                      "bg-emerald-500/10 text-emerald-500"
                    }`}>
                      {s.status}
                    </span>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{s.level.toLocaleString()} kg</span>
                        <span className="text-[9px] text-neutral-400">/ {s.capacity.toLocaleString()} kg</span>
                      </div>
                      {/* Simple Progress Bar */}
                      <div className="w-32 bg-neutral-200 dark:bg-neutral-800 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          style={{ width: `${(s.level / s.capacity) * 100}%` }}
                          className={`h-full rounded-full ${
                            s.status === "CRITICAL" ? "bg-red-500" :
                            s.status === "WARNING" ? "bg-amber-500" :
                            "bg-blue-500"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-neutral-400 block font-semibold">EST. AUTONOMY</span>
                      <span className={`text-xs font-extrabold font-mono ${s.status === "CRITICAL" ? "text-red-500" : s.status === "WARNING" ? "text-amber-500" : "text-neutral-400 dark:text-neutral-200"}`}>{s.autonomy} days</span>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-neutral-100 dark:border-neutral-900/50 pt-2 mt-1">
                    <button 
                      onClick={() => {
                        setFormSiloId(s.id);
                        setActiveModal("feed-order");
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold border rounded flex items-center gap-1 cursor-pointer transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900 border-neutral-300 dark:border-neutral-800"
                    >
                      <Plus size={10} /> ORDER FEED
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // MODULE B: EGG PRODUCTION FORECASTER
  const renderEggProduction = () => {
    const state = tabStates.production;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-8"><Skeleton className="h-96" /></div>
            <div className="lg:col-span-4"><Skeleton className="h-96" /></div>
          </div>
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Breed Standards Load Failure"
          description="Breed standard guidelines database timed out. Performance variance algorithms will fall back to historical averages."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, production: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="No Egg Production Records Logged"
          description="No automated tallies or collection records have been reconciled for this active flock cohort today."
          actionLabel="Record Collection Tally"
          icon={<CheckCircle2 size={32} />}
          onAction={() => {
            setCollectionLogs([]);
            setTabStates(prev => ({ ...prev, production: "active" }));
          }}
        />
      );
    }

    const hasReconcile = collectionLogs.some(c => c.status === "RECONCILE");

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">TOTAL EGGS TODAY</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">28,500 Units</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Average Laying Rate: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">91.2%</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">DEVIATION TO TARGET</span>
            <h3 className={`text-2xl font-extrabold tracking-tight mt-2 ${hasReconcile ? "text-amber-500" : "text-emerald-500"}`}>
              {hasReconcile ? "-3.2%" : "-0.4%"}
            </h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Breed Guide Standard: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">29,442 Units</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">ANOMALOUS DROPS</span>
            <h3 className={`text-2xl font-extrabold tracking-tight mt-2 ${hasReconcile ? "text-amber-500" : "text-emerald-500"}`}>
              {hasReconcile ? "1 House Flagged" : "0 Houses Flagged"}
            </h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">{hasReconcile ? "House 6 requires reconciliation" : "FCR conversions verified"}</p>
          </div>
        </div>

        {/* Operational Split Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Dual-line chart */}
          <div className={`lg:col-span-7 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Dual-Line Production Forecast vs Breed Target</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Tracking biological laying curves against international benchmark guides</p>
              </div>
            </div>
            <div className="h-80 text-neutral-400">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                  <XAxis dataKey="day" stroke="#737373" fontSize={10} tickLine={false} />
                  <YAxis stroke="#737373" fontSize={10} tickLine={false} domain={[85, 95]} />
                  <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="actualEggRate" name="Actual Daily Egg Output (%)" stroke="#f97316" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="targetEggRate" name="Breed Guide standard Target" stroke="#737373" strokeDasharray="4 4" strokeWidth={1} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Audit Ledger */}
          <div className={`lg:col-span-5 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">House-level collection audits</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Variance limits of field manual logbook submittals</p>
              </div>
            </div>

            <div className="space-y-3">
              {collectionLogs.map((c) => (
                <div 
                  key={c.id} 
                  className={`p-3.5 rounded-xl border flex flex-col gap-2 transition-all ${
                    c.status === "RECONCILE" ? "border-amber-500/20 bg-amber-500/5 animate-pulse" :
                    c.status === "VERIFIED" ? "border-emerald-500/20 bg-emerald-500/5" :
                    (isDarkMode ? "border-neutral-900 bg-neutral-900/10 hover:border-neutral-800" : "border-neutral-100 bg-neutral-50/50 hover:border-neutral-200/50")
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900 dark:text-neutral-100">{c.id}</span>
                      <span className="text-[10px] text-neutral-400 font-semibold">{c.cohort}</span>
                    </div>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded font-mono uppercase ${
                      c.status === "RECONCILE" ? "bg-amber-500/10 text-amber-500" :
                      "bg-emerald-500/10 text-emerald-500"
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs border-t border-neutral-100 dark:border-neutral-900/40 pt-2">
                    <div>
                      <span className="text-[9px] text-neutral-400 block uppercase font-bold">Standard Lay</span>
                      <span className="font-bold text-neutral-900 dark:text-neutral-200">{c.standard}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-400 block uppercase font-bold">Recorded Lay</span>
                      <span className="font-bold text-neutral-900 dark:text-neutral-200">{c.recorded}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-400 block uppercase font-bold">Variance</span>
                      <span className={`font-bold font-mono ${c.variance < -2 ? "text-red-500" : c.variance < 0 ? "text-amber-500" : "text-emerald-500"}`}>{c.variance > 0 ? `+${c.variance}` : c.variance}%</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-neutral-100 dark:border-neutral-900/40 mt-1">
                    <button 
                      onClick={() => {
                        setFormRecordedEggsPct(c.recorded);
                        setModalMeta({ houseId: c.id });
                        setActiveModal("reconcile");
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold border rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900 border-neutral-300 dark:border-neutral-800"
                    >
                      <Plus size={10} /> RECONCILE DISCREPANCY
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // MODULE C: MORTALITY WATCH
  const renderMortalityWatch = () => {
    const state = tabStates.mortality;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-8"><Skeleton className="h-96" /></div>
            <div className="lg:col-span-4"><Skeleton className="h-96" /></div>
          </div>
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Threshold Calculations Suspended"
          description="Flock dynamic thresholds failed to calibrate against survival standards. Offline standard alerts remain active."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, mortality: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="Zero Mortality Records Registered"
          description="Flock survival parameters are currently completely clear. No mortality counts or pathology trends have been flagged."
          actionLabel="Log Manual Mortality Record"
          icon={<ShieldCheck size={32} />}
          onAction={() => {
            setPathologyLogs([]);
            setTabStates(prev => ({ ...prev, mortality: "active" }));
          }}
        />
      );
    }

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Urgent Warning Banner */}
        {criticalAlarms > 0 && (
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="text-red-500 shrink-0 mt-0.5" size={18} />
              <div>
                <h4 className="text-xs font-bold text-red-500 uppercase tracking-wide">High pathology hazard alert</h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                  Sustained mortality uptick inside East Site House 6 correlates with recorded +1.8°C midnight temperature logs.
                </p>
              </div>
            </div>
            <div className="flex gap-2 self-start sm:self-center">
              <button 
                onClick={() => {
                  setRecommendations(recs => recs.map(r => r.id === "rec-992" ? { ...r, status: "EXECUTING" } : r));
                  setTimeout(() => {
                    setRecommendations(recs => recs.map(r => r.id === "rec-992" ? { ...r, status: "EXECUTED" } : r));
                    setCriticalAlarms(0);
                  }, 1000);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-500 text-white font-bold text-[10px] uppercase cursor-pointer"
              >
                DISPATCH INSPECTION TEAM
              </button>
              <button 
                onClick={() => setCriticalAlarms(0)}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 text-neutral-500 font-bold text-[10px] uppercase cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900"
              >
                DISMISS
              </button>
            </div>
          </div>
        )}

        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">CUMULATIVE MORTALITY</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">0.04%</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Standard Threshold Limit: <span className="text-neutral-900 dark:text-neutral-100 font-mono text-[11px]">&lt;0.05%</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">DAILY SURVIVORS LIMIT</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">12 Birds Today</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Standard safety bound limit: <span className="text-neutral-900 dark:text-neutral-100 font-mono text-[11px]">15</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">RISK ADVISORY</span>
            <h3 className={`text-2xl font-extrabold tracking-tight mt-2 ${criticalAlarms > 0 ? "text-red-500" : "text-emerald-500"}`}>
              {criticalAlarms > 0 ? "CONCERNING (East Site)" : "NORMAL / CLEAN"}
            </h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">{criticalAlarms > 0 ? "Environmental stress suspect" : "Unflagged flock profiles"}</p>
          </div>
        </div>

        {/* Operational Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Cumulative Flock Survival Curve</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Biological cumulative survival compared against genetic breed target standards</p>
              </div>
            </div>
            <div className="h-80 text-neutral-400">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={survivalData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#1f1f1f" : "#e5e5e5"} />
                  <XAxis dataKey="age" stroke="#737373" fontSize={10} tickLine={false} />
                  <YAxis stroke="#737373" fontSize={10} tickLine={false} domain={[96, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: isDarkMode ? "#0a0a0a" : "#fff", borderColor: isDarkMode ? "#262626" : "#e5e5e5" }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="actual" name="Actual Survival (%)" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="standard" name="Standard Breed curve" stroke="#10b981" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pathology Ledger */}
          <div className={`lg:col-span-5 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Pathology & Logbook Observations</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Manual logging audits representing flock physiological state</p>
              </div>
              <button 
                onClick={() => {
                  setActiveModal("mortality-log");
                }}
                className="px-2.5 py-1 text-[10px] font-bold border rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900 border-neutral-300 dark:border-neutral-800"
              >
                <Plus size={10} /> LOG REPORT
              </button>
            </div>

            <div className="space-y-3">
              {pathologyLogs.map((p, idx) => (
                <div 
                  key={idx} 
                  className={`p-3.5 rounded-xl border flex flex-col gap-1 transition-all ${
                    p.status === "AUDIT" ? "border-amber-500/20 bg-amber-500/5" :
                    p.status === "CRITICAL" ? "border-red-500/20 bg-red-500/5 animate-pulse" :
                    (isDarkMode ? "border-neutral-900 bg-neutral-900/10 hover:border-neutral-800" : "border-neutral-100 bg-neutral-50/50 hover:border-neutral-200/50")
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-900 dark:text-neutral-200">{p.site}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">{p.date}</span>
                  </div>

                  <div className="flex items-start justify-between gap-4 mt-1 border-t border-neutral-100 dark:border-neutral-900/40 pt-1.5">
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 italic leading-relaxed">
                      {p.observation}
                    </p>
                    <div className="text-right shrink-0">
                      <span className="text-[9px] text-neutral-400 block uppercase font-bold">Deaths</span>
                      <span className={`text-xs font-extrabold font-mono ${p.count > 5 ? "text-red-500" : "text-neutral-400 dark:text-neutral-200"}`}>{p.count} birds</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // MODULE D: HATCHERY OPERATIONS
  const renderHatcheryOperations = () => {
    const state = tabStates.hatchery;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
          <Skeleton className="h-48" />
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Telemetry Connection Failed"
          description="Setter controller sensor integrations timed out. Hatchery performance index suspended."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, hatchery: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="No Setters Initialized"
          description="There are currently zero active egg placement batches configured in setters. Initialize setters to calculate hatchability forecasts."
          actionLabel="Place Initial Batch"
          icon={<LayoutGrid size={32} />}
          onAction={() => {
            setHatcheryBatches([]);
            setTabStates(prev => ({ ...prev, hatchery: "active" }));
          }}
        />
      );
    }

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">EGGS IN SETTERS</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">120,000 Units</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Active Incubator Batches: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">{hatcheryBatches.length} batches</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">HATCHABILITY INDEX</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">88.4% Average</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Genetic Breed Standard: <span className="text-emerald-500 font-mono font-bold text-[11px]">90.0%</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">EST. CHICK OUTPUT</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">106,080 Chicks Projected</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Next Expected Hatch: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">June 30</span></p>
          </div>
        </div>

        {/* Machine Setter Grid Card Layout (Section 6 Grid layout - 4 columns) */}
        <div>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-900/40">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Setter & Incubator status grids</h3>
              <p className="text-[10px] text-neutral-500 mt-0.5">Physical machine parameter tracking and batch progress status</p>
            </div>
            <button 
              onClick={() => {
                setActiveModal("hatchery-batch");
              }}
              className="px-2.5 py-1 text-[10px] font-bold border rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900 border-neutral-300 dark:border-neutral-800 animate-pulse"
            >
              <Plus size={10} /> PLACE EGG BATCH
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Setter 1 */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between h-44 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-900 dark:text-neutral-200 uppercase tracking-wide">SETTER-01</span>
                <span className="text-[10px] text-blue-500 font-extrabold px-1.5 py-0.5 bg-blue-500/10 rounded font-mono">INCUBATING</span>
              </div>
              <div className="my-2 text-xs">
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span>Active Batch:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">BTCH-901</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Incubation Day:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">12 / 18 days</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Temperature:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">37.5 °C</span>
                </div>
              </div>
              <div className="border-t border-neutral-100 dark:border-neutral-900/40 pt-2 flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">Est. Hatch Day:</span>
                <span className="font-bold text-neutral-900 dark:text-neutral-200">July 6 (89%)</span>
              </div>
            </div>

            {/* Setter 2 */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between h-44 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-900 dark:text-neutral-200 uppercase tracking-wide">SETTER-02</span>
                <span className="text-[10px] text-blue-500 font-extrabold px-1.5 py-0.5 bg-blue-500/10 rounded font-mono">INCUBATING</span>
              </div>
              <div className="my-2 text-xs">
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span>Active Batch:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">BTCH-902</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Incubation Day:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">8 / 18 days</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Temperature:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">37.6 °C</span>
                </div>
              </div>
              <div className="border-t border-neutral-100 dark:border-neutral-900/40 pt-2 flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">Est. Hatch Day:</span>
                <span className="font-bold text-neutral-900 dark:text-neutral-200">July 10 (91%)</span>
              </div>
            </div>

            {/* Setter 3 */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between h-44 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800 animate-pulse border-amber-500/20 bg-amber-500/5" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-900 dark:text-neutral-200 uppercase tracking-wide">SETTER-03</span>
                <span className="text-[10px] text-amber-500 font-extrabold px-1.5 py-0.5 bg-amber-500/10 rounded font-mono">TRANSFERRING</span>
              </div>
              <div className="my-2 text-xs">
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span>Active Batch:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">BTCH-899</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Incubation Day:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">19 / 21 days</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Temperature:</span>
                  <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">37.0 °C</span>
                </div>
              </div>
              <div className="border-t border-neutral-100 dark:border-neutral-900/40 pt-2 flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">Est. Hatch Day:</span>
                <span className="font-bold text-amber-500">June 30 (87%)</span>
              </div>
            </div>

            {/* Setter 4 */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between h-44 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800 opacity-60" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-900 dark:text-neutral-200 uppercase tracking-wide">SETTER-04</span>
                <span className="text-[10px] text-neutral-400 font-extrabold px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-900 rounded font-mono">IDLE</span>
              </div>
              <div className="my-2 text-xs text-neutral-400">
                <span>Setter chamber empty. Bio-security wash cycle verified and certified. Ready for egg placement cargo.</span>
              </div>
              <div className="border-t border-neutral-100 dark:border-neutral-900/40 pt-2 flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">Bio-Safety status:</span>
                <span className="font-bold text-emerald-500 uppercase">CERTIFIED CLEAN</span>
              </div>
            </div>
          </div>
        </div>

        {/* Batch Ledger */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
          <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Active Incubator Batch Ledger</h3>
              <p className="text-[10px] text-neutral-500 mt-0.5">Automated yield forecasts for placed hatchery batches</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-900 text-neutral-400 font-semibold text-[10px] uppercase">
                  <th className="py-2.5">Batch ID</th>
                  <th className="py-2.5">Eggs Placed</th>
                  <th className="py-2.5">Incubator Setter</th>
                  <th className="py-2.5">Setting Date</th>
                  <th className="py-2.5">Est. Hatch Date</th>
                  <th className="py-2.5 text-right">Yield Forecast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900/50">
                {hatcheryBatches.map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/10 transition-colors">
                    <td className="py-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">{b.id}</td>
                    <td className="py-3 font-bold text-neutral-900 dark:text-neutral-200">{b.eggs.toLocaleString()}</td>
                    <td className="py-3 font-semibold text-neutral-500">{b.setter}</td>
                    <td className="py-3 text-neutral-500">{b.settingDate}</td>
                    <td className="py-3 text-neutral-500">{b.hatchDate}</td>
                    <td className="py-3 text-right">
                      <span className="font-bold text-neutral-900 dark:text-neutral-100">{b.forecast.toLocaleString()} chicks</span>
                      <span className="block text-[9px] text-neutral-400 font-mono font-semibold">({b.pct}% success)</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };


  // MODULE E: DISTRIBUTION & DELIVERIES
  const renderDistribution = () => {
    const state = tabStates.distribution;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-6"><Skeleton className="h-96" /></div>
            <div className="lg:col-span-6"><Skeleton className="h-96" /></div>
          </div>
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Logistics Link Disrupted"
          description="Feed mill delivery schedules and carrier coordinates failed to synchronized. Dynamic runout times adjusted for delays."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, distribution: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="No Dispatches Scheduled Today"
          description="There are currently zero outbound egg cases or inbound feed shipments registered in the logistics dispatch queue."
          actionLabel="Schedule Cargo Dispatch"
          icon={<Truck size={32} />}
          onAction={() => {
            setDispatchQueue([]);
            setRouteLedger([]);
            setTabStates(prev => ({ ...prev, distribution: "active" }));
          }}
        />
      );
    }

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">OUTBOUND EGGS TODAY</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">1,200 Cases</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Distribution Target: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">1,500 Cases</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">INBOUND FEED CARRIERS</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">2 Trucks In-Transit</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Est. Arrival window: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">14:00 - 17:00</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">RECONCILIATION ACCURACY</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">99.8% Logbook Match</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Flagged Dispatch Variances: <span className="text-emerald-500 font-mono font-bold text-[11px]">0</span></p>
          </div>
        </div>

        {/* Operational Split Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Dispatch Queue */}
          <div className={`lg:col-span-6 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Logistics dispatch queues</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Carrier gate assignments and load profiles</p>
              </div>
              <button 
                onClick={() => {
                  setActiveModal("schedule-dispatch");
                }}
                className="px-2.5 py-1 text-[10px] font-bold border rounded flex items-center gap-1 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-900 border-neutral-300 dark:border-neutral-800"
              >
                <Plus size={10} /> SCHEDULE SHIPMENT
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-900 text-neutral-400 font-semibold text-[10px] uppercase">
                    <th className="py-2.5">Carrier ID</th>
                    <th className="py-2.5">Cargo</th>
                    <th className="py-2.5">Destination</th>
                    <th className="py-2.5">Scheduled</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900/50">
                  {dispatchQueue.map((d) => (
                    <tr key={d.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/10 transition-colors">
                      <td className="py-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">{d.id}</td>
                      <td className="py-3 font-bold text-neutral-900 dark:text-neutral-200">{d.type}</td>
                      <td className="py-3 text-neutral-500 font-semibold">{d.destination}</td>
                      <td className="py-3 font-mono text-neutral-400">{d.scheduled}</td>
                      <td className="py-3 text-right">
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded font-mono uppercase ${
                          d.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-500" :
                          d.status === "DISPATCHED" ? "bg-blue-500/10 text-blue-500" :
                          "bg-amber-500/10 text-amber-500"
                        }`}>
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Route operations map */}
          <div className={`lg:col-span-6 p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Route operations map overview</h3>
                <p className="text-[10px] text-neutral-500 mt-0.5">Spatially mapped routing logbook indices</p>
              </div>
            </div>

            <div className="space-y-3">
              {routeLedger.map((r) => (
                <div 
                  key={r.id} 
                  className={`p-3.5 rounded-xl border flex flex-col gap-2 transition-all ${
                    r.status === "Dispatching" ? "border-amber-500/15 bg-amber-500/5" :
                    r.status === "In-Transit" ? "border-blue-500/15 bg-blue-500/5 animate-pulse" :
                    (isDarkMode ? "border-neutral-900 bg-neutral-900/10 hover:border-neutral-800" : "border-neutral-100 bg-neutral-50/50 hover:border-neutral-200/50")
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-neutral-900 dark:text-neutral-100 font-bold">{r.id}</span>
                      <span className="text-[10px] text-neutral-400">({r.truck})</span>
                    </div>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded font-mono uppercase ${
                      r.status === "Delivered" ? "bg-emerald-500/10 text-emerald-500" :
                      r.status === "In-Transit" ? "bg-blue-500/10 text-blue-500" :
                      "bg-amber-500/10 text-amber-500"
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-end border-t border-neutral-100 dark:border-neutral-900/40 pt-2 text-xs">
                    <div>
                      <span className="text-[9px] text-neutral-400 uppercase font-bold block">CARGO DESTINATION</span>
                      <span className="font-bold text-neutral-900 dark:text-neutral-200">{r.cargo} to {r.destination}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-neutral-400 uppercase font-bold block">ETA</span>
                      <span className="font-mono font-bold text-neutral-900 dark:text-neutral-200">{r.eta}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };


  // MODULE F: REPORTS & INVESTOR RELATIONS
  const renderReports = () => {
    const state = tabStates.reports;

    if (state === "loading") {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </div>
          <Skeleton className="h-44" />
        </div>
      );
    }

    if (state === "error") {
      return (
        <ErrorState 
          title="Archived Reports Compilation Failure"
          description="A vital manual records audit discrepancy (East Site flock cohort FLK-2026-A) is currently blocking general automated compiling."
          onRetry={() => {
            setTabStates(prev => ({ ...prev, reports: "active" }));
          }}
        />
      );
    }

    if (state === "empty") {
      return (
        <EmptyState 
          title="No Reports Generated"
          description="There are currently zero compiled morning executive briefs or quarterly investor slide decks compiled in the archives."
          actionLabel="Compile Morning Brief"
          icon={<FileText size={32} />}
          onAction={() => {
            setExportLogs([]);
            setTabStates(prev => ({ ...prev, reports: "active" }));
          }}
        />
      );
    }

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Metric Cards (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">AUTOMATED COMPILATIONS</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">{exportLogs.length} Reports</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Next Scheduled Compilation: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">July 1</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">PENDING RECORDS AUDITS</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-emerald-500 mt-2">Ready for Export</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Flagged audit variances: <span className="font-mono text-[11px] font-bold">0</span></p>
          </div>

          <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
            <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">DATABASE HEALTH</span>
            <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-2">100% Synced</h3>
            <p className="text-[10px] text-neutral-500 mt-1 font-semibold">Last Compiled: <span className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100">Today 08:00</span></p>
          </div>
        </div>

        {/* Report Templates Grid (Section 6 Grid layout - 3 columns) */}
        <div>
          <div className="pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-900/40">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Available Report Templates</h3>
            <p className="text-[10px] text-neutral-500 mt-0.5">Automated compiler engines for immediate C-Suite export submittals</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Template Card 1 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between h-40 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-200">Executive Morning Brief</h4>
                <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
                  Aggregates what is happening, biological causes, and tailored action queues for farm executives.
                </p>
              </div>
              <div className="flex gap-2 border-t border-neutral-100 dark:border-neutral-900/40 pt-2 mt-2">
                <button 
                  disabled={isCompilingReport !== null}
                  onClick={() => triggerCompileReport("Executive Morning Brief", "PDF")}
                  className="flex-1 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black rounded text-[10px] font-bold uppercase flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  {isCompilingReport === "Executive Morning Brief" ? <RefreshCw size={10} className="animate-spin" /> : <Plus size={10} />} PDF
                </button>
              </div>
            </div>

            {/* Template Card 2 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between h-40 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-200">Investor Quarterly Brief</h4>
                <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
                  Financial feed converted ratio metrics, margins, egg yield variance overlays, and profit forecasts.
                </p>
              </div>
              <div className="flex gap-2 border-t border-neutral-100 dark:border-neutral-900/40 pt-2 mt-2">
                <button 
                  disabled={isCompilingReport !== null}
                  onClick={() => triggerCompileReport("Investor Quarterly Brief", "PDF")}
                  className="flex-1 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black rounded text-[10px] font-bold uppercase flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  {isCompilingReport === "Investor Quarterly Brief" ? <RefreshCw size={10} className="animate-spin" /> : <Plus size={10} />} PDF
                </button>
              </div>
            </div>

            {/* Template Card 3 */}
            <div className={`p-5 rounded-xl border flex flex-col justify-between h-40 ${isDarkMode ? "bg-neutral-950/40 border-neutral-900 hover:border-neutral-800" : "bg-white border-neutral-200 hover:border-neutral-300"}`}>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-200">Feed & FCR Ledger</h4>
                <p className="text-[11px] text-neutral-400 mt-1 leading-normal">
                  Granular cost ledger mapping daily silo depletion, delivery logs, mill prices, and conversion ratios.
                </p>
              </div>
              <div className="flex gap-2 border-t border-neutral-100 dark:border-neutral-900/40 pt-2 mt-2">
                <button 
                  disabled={isCompilingReport !== null}
                  onClick={() => triggerCompileReport("Feed & FCR Ledger", "CSV")}
                  className="flex-1 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black rounded text-[10px] font-bold uppercase flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  {isCompilingReport === "Feed & FCR Ledger" ? <RefreshCw size={10} className="animate-spin" /> : <Plus size={10} />} CSV
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Export Log ledger */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? "bg-neutral-950/40 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
          <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-900/40 pb-3 mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Archived export logs</h3>
              <p className="text-[10px] text-neutral-500 mt-0.5">Historical ledger of compiled organization reporting briefs</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-900 text-neutral-400 font-semibold text-[10px] uppercase">
                  <th className="py-2.5">Run ID</th>
                  <th className="py-2.5">Report Title</th>
                  <th className="py-2.5">Period</th>
                  <th className="py-2.5">Created At</th>
                  <th className="py-2.5">Format</th>
                  <th className="py-2.5 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900/50">
                {exportLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-900/10 transition-colors animate-fade-in">
                    <td className="py-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">{log.id}</td>
                    <td className="py-3 font-bold text-neutral-900 dark:text-neutral-200">{log.title}</td>
                    <td className="py-3 text-neutral-500 font-semibold">{log.period}</td>
                    <td className="py-3 text-neutral-500">{log.created}</td>
                    <td className="py-3 font-mono font-bold text-[10px] text-neutral-400">{log.format}</td>
                    <td className="py-3 text-right">
                      <button 
                        onClick={() => {
                          alert(`Downloading ${log.title} in ${log.format} format...`);
                        }}
                        className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
                        title="Download Brief"
                      >
                        <Download size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };


  // --- AI EXECUTIVE ASSISTANT OPERATIONAL COMPONENT AND RENDERERS ---

  const parseMarkdown = (text: string) => {
    return text.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("### ")) {
        return (
          <h3 key={index} className="text-xs font-bold text-neutral-900 dark:text-neutral-50 mt-3 mb-1.5 uppercase tracking-wider border-b border-neutral-200/50 dark:border-neutral-800/40 pb-0.5">
            {trimmed.slice(4)}
          </h3>
        );
      }
      if (trimmed.startsWith("## ")) {
        return (
          <h2 key={index} className="text-sm font-bold text-neutral-900 dark:text-neutral-50 mt-4 mb-1.5 uppercase tracking-tight">
            {trimmed.slice(3)}
          </h2>
        );
      }
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        return (
          <li key={index} className="ml-3 list-disc text-xs text-neutral-600 dark:text-neutral-400 my-0.5">
            {parseInlineStyles(trimmed.slice(2))}
          </li>
        );
      }
      if (trimmed === "") {
        return <div key={index} className="h-1"></div>;
      }
      return (
        <p key={index} className="text-xs text-neutral-600 dark:text-neutral-400 my-1 leading-relaxed">
          {parseInlineStyles(line)}
        </p>
      );
    });
  };

  const parseInlineStyles = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-bold text-neutral-950 dark:text-neutral-50">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const getMockAssistantReply = (userMsg: string) => {
    const msg = userMsg.toLowerCase();
    if (msg.includes("feed") || msg.includes("silo") || msg.includes("runout")) {
      return {
        response: "### Feed Inventory & Autonomy Analysis\n\nI have conducted an audit on our active silos. **Silo #4 (House 12)** is flagged under high risk:\n\n- **Current level**: 850 kg of Layer Peak feedstock.\n- **Daily burn rate**: 580 kg.\n- **Projected autonomy**: **1.5 days** (Exhaustion Tuesday morning 08:00 AM).\n- **Action required**: Expedite the pending dispatch to avoid bird stress and egg drops.\n\nAll other silos (including Silo #8 with 3.2 days remaining) are currently within safe limits.",
        suggested_questions: ["Refill Silo 4 immediately", "Show FCR cost projections", "Adjust feed schedules"],
        confidence_score: 0.98
      };
    }
    if (msg.includes("egg") || msg.includes("production") || msg.includes("laying")) {
      return {
        response: "### Egg Production & Breed Deviation\n\nTotal collections today are **28,500 units**, which is **3.2% under** our Lohmann Brown breed target (29,442 units):\n\n- **House 12 Laying Rate**: Stable at 91.2%.\n- **House 6 Laying Rate**: Dropped to 88.2% (Variance: -6.3%).\n- **Causal explanation**: The drop in House 6 correlates with a temperature variance (+1.8C) and feed transition logbook notes.\n- **Recommendation**: Conduct a records audit on House 6 and adjust ventilation cycles.",
        suggested_questions: ["Schedule House 6 Records Audit", "Show target breed curve", "Compare feed conversion ratios"],
        confidence_score: 0.94
      };
    }
    if (msg.includes("mortality") || msg.includes("pathology") || msg.includes("death") || msg.includes("anomaly")) {
      return {
        response: "### Flock Mortality & Pathology Trends\n\nCumulative mortality is within standard limits (**0.04%**), but a localized anomaly is detected:\n\n- **East Site House 6**: Daily deaths rose to **8 birds** (threshold is 15).\n- **Causal Factors**: Heat stress logs (maximum recorded temperature of 25.8C) indicate environmental stress.\n- **Action taken**: Recommended dispatching an inspection team to check the fan trigger settings in House 6.",
        suggested_questions: ["Verify ventilation fan triggers", "Log new pathology record", "Inspect East Site micro-climate"],
        confidence_score: 0.96
      };
    }
    return {
      response: "### Operational Briefing\n\nI am analyzing our live farm parameters. Currently:\n\n- **Overall Health Score**: **94.2/100**.\n- **Pending Critical Recommendation**: 1 active alert regarding Silo 4.\n- **Egg Collections**: 28,500 units today.\n- **Feed remaining**: Average of 4.2 days system-wide.\n\nHow should we proceed? I can details specific metrics for any Silo, House, or Site.",
      suggested_questions: ["What is the status of Silo 4?", "Check House 6 lay drop", "Export morning report"],
      confidence_score: 0.95
    };
  };

  const handleAssistantSubmit = async (customMessage?: string) => {
    const textToSend = customMessage || assistantInput;
    if (!textToSend.trim() || isAssistantSending) return;

    const userMsg = { role: "user" as const, content: textToSend };
    setAssistantMessages(prev => [...prev, userMsg]);
    setAssistantInput("");
    setIsAssistantSending(true);

    const historyPayload = assistantMessages.map(m => ({
      role: m.role,
      content: m.content
    }));

    try {
      const response = await fetch(`${API_BASE}/assistant/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      if (!response.ok) {
        throw new Error("Backend server offline.");
      }

      const data = await response.json();
      setAssistantMessages(prev => [...prev, { role: "assistant", content: data.response }]);
      if (data.suggested_questions) {
        setAssistantQuestions(data.suggested_questions);
      }
    } catch (err) {
      console.warn("AI Assistant fallback activated:", err);
      await new Promise(resolve => setTimeout(resolve, 800));
      const fallback = getMockAssistantReply(textToSend);
      setAssistantMessages(prev => [...prev, { role: "assistant", content: fallback.response }]);
      setAssistantQuestions(fallback.suggested_questions);
    } finally {
      setIsAssistantSending(false);
    }
  };

  const renderExecutiveAssistant = () => {
    const state = tabStates["assistant"] || "active";

    if (state === "loading") {
      return (
        <div className="space-y-6 animate-pulse p-4">
          <div className="h-10 bg-neutral-200 dark:bg-neutral-900 rounded-lg w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-[450px] bg-neutral-200 dark:bg-neutral-900 rounded-2xl"></div>
            <div className="h-[450px] bg-neutral-200 dark:bg-neutral-900 rounded-2xl"></div>
          </div>
        </div>
      );
    }

    if (state === "empty") {
      return (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-4 border border-neutral-200 dark:border-neutral-800">
            <MessageSquare className="text-neutral-400 dark:text-neutral-500" size={24} />
          </div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">No Chat Session Initialized</h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs">
            Start a new session to engage in real-time, clinical decision analysis.
          </p>
          <button 
            onClick={() => setTabStates(prev => ({ ...prev, assistant: "active" }))}
            className="mt-4 px-4 py-2 bg-neutral-900 dark:bg-white text-white dark:text-black rounded-lg text-xs font-bold hover:opacity-90 cursor-pointer select-none"
          >
            Start Assistant
          </button>
        </div>
      );
    }

    if (state === "error") {
      return (
        <div className="p-6 border border-red-500/20 bg-red-500/5 rounded-2xl flex flex-col items-start gap-4">
          <div className="flex items-center gap-3 text-red-500">
            <AlertCircle size={20} />
            <h3 className="text-sm font-bold uppercase tracking-tight">Inference Gateway Failure</h3>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-xl">
            Unable to connect to the primary Groq Llama 3.3 versatile inference client. Please verify your token parameters or check deployment logs.
          </p>
          <button 
            onClick={() => setTabStates(prev => ({ ...prev, assistant: "active" }))}
            className="px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 cursor-pointer select-none"
          >
            Retry AI Connection
          </button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[550px] overflow-hidden">
        {/* Chat Pane */}
        <div className={`lg:col-span-2 flex flex-col rounded-2xl border ${isDarkMode ? "bg-neutral-950 border-neutral-900" : "bg-white border-neutral-200/60"} overflow-hidden h-full`}>
          {/* Active AI Agent Indicator */}
          <div className="px-5 py-3.5 border-b border-neutral-200/60 dark:border-neutral-900 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <div>
                <span className="text-[10px] font-bold text-neutral-900 dark:text-neutral-50 uppercase tracking-wider block">Poultra Advisor v1.2</span>
                <span className="block text-[8px] font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">PRIMARY: GROQ LLAMA 70B (JSON MODE)</span>
              </div>
            </div>
            <div className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-500">
              TEMP: 0.1
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 font-sans flex flex-col">
            {assistantMessages.map((msg, idx) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div key={idx} className={`flex ${isAssistant ? "justify-start" : "justify-end"} animate-fade-in`}>
                  <div className={`max-w-[85%] rounded-xl px-4 py-3 border ${
                    isAssistant 
                      ? isDarkMode 
                        ? "bg-neutral-900/40 border-neutral-900 text-neutral-100" 
                        : "bg-neutral-50 border-neutral-200/80 text-neutral-900"
                      : isDarkMode
                        ? "bg-neutral-900 border-neutral-800 text-white"
                        : "bg-neutral-950 border-neutral-800 text-white"
                  }`}>
                    {isAssistant && (
                      <span className="text-[8px] font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest block mb-1">
                        Poultra Advisor · Expert Avian Analytics
                      </span>
                    )}
                    <div className="space-y-1">
                      {isAssistant ? parseMarkdown(msg.content) : <p className="text-xs">{msg.content}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {isAssistantSending && (
              <div className="flex justify-start">
                <div className={`max-w-[85%] rounded-xl px-4 py-3 border ${isDarkMode ? "bg-neutral-900/40 border-neutral-900" : "bg-neutral-50 border-neutral-200/80"}`}>
                  <span className="text-[8px] font-extrabold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest block mb-2">
                    Poultra Advisor is compiling...
                  </span>
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="w-1 h-1 rounded-full bg-neutral-400 dark:bg-neutral-600 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1 h-1 rounded-full bg-neutral-400 dark:bg-neutral-600 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1 h-1 rounded-full bg-neutral-400 dark:bg-neutral-600 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Suggested Questions & Input Bar */}
          <div className="p-4 border-t border-neutral-200/60 dark:border-neutral-900 space-y-3 shrink-0">
            {assistantQuestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {assistantQuestions.map((q, qIdx) => (
                  <button
                    key={qIdx}
                    onClick={() => handleAssistantSubmit(q)}
                    disabled={isAssistantSending}
                    className={`text-[9px] font-bold px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer select-none ${
                      isDarkMode 
                        ? "bg-neutral-950 border-neutral-900 hover:bg-neutral-900 text-neutral-400 hover:text-white" 
                        : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAssistantSubmit();
                  }
                }}
                disabled={isAssistantSending}
                placeholder="Ask Advisor regarding feed depletion, egg drops, temperature spikes..."
                className={`flex-1 px-3.5 py-2 rounded-lg border text-xs font-medium focus:outline-none ${
                  isDarkMode 
                    ? "bg-neutral-950 border-neutral-900 text-white focus:border-neutral-800 placeholder-neutral-700" 
                    : "bg-neutral-50 border-neutral-200 text-neutral-900 focus:border-neutral-350 placeholder-neutral-450"
                }`}
              />
              <button
                onClick={() => handleAssistantSubmit()}
                disabled={isAssistantSending || !assistantInput.trim()}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-opacity cursor-pointer ${
                  isDarkMode ? "bg-white text-black" : "bg-neutral-900 text-white"
                } disabled:opacity-30`}
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Advisor Context Ledger (Right Panel) */}
        <div className={`rounded-2xl border ${isDarkMode ? "bg-neutral-950 border-neutral-900" : "bg-white border-neutral-200/60"} p-5 flex flex-col justify-start h-full overflow-y-auto space-y-5`}>
          <div>
            <h3 className="text-xs font-bold text-neutral-900 dark:text-neutral-50 uppercase tracking-widest mb-1.5">Contextual Assets Audited</h3>
            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-normal">
              Below are the live database registries fed directly into the Advisor prompt context for factual, non-hallucinatory evaluation.
            </p>
          </div>

          <div className="space-y-4">
            {/* Active Flocks */}
            <div className="p-3.5 rounded-lg border border-neutral-200/50 dark:border-neutral-900/60 bg-neutral-50 dark:bg-neutral-950/40">
              <span className="text-[8px] font-extrabold text-neutral-400 uppercase tracking-widest block mb-1.5">Active Cohort Ledger</span>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
                  <span>FLK-2026-A (House 12)</span>
                  <span className="font-mono text-neutral-900 dark:text-neutral-100 font-bold">20,000 birds</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
                  <span>FLK-2026-B (House 6)</span>
                  <span className="font-mono text-neutral-900 dark:text-neutral-100 font-bold">15,000 birds</span>
                </div>
              </div>
            </div>

            {/* Active Silos */}
            <div className="p-3.5 rounded-lg border border-neutral-200/50 dark:border-neutral-900/60 bg-neutral-50 dark:bg-neutral-950/40">
              <span className="text-[8px] font-extrabold text-neutral-400 uppercase tracking-widest block mb-1.5">Silo Capacity Autonomy</span>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
                  <span>Silo 4 (House 12)</span>
                  <span className="font-mono text-red-500 font-bold">1.5 days [!!!]</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
                  <span>Silo 8 (House 6)</span>
                  <span className="font-mono text-amber-500 font-bold">3.2 days [!]</span>
                </div>
              </div>
            </div>

            {/* AI Prompts Isolation */}
            <div className="p-3.5 rounded-lg border border-neutral-200/50 dark:border-neutral-900/60 bg-neutral-50 dark:bg-neutral-950/40">
              <span className="text-[8px] font-extrabold text-neutral-400 uppercase tracking-widest block mb-1.5">Inference Layer Guidelines</span>
              <div className="space-y-2">
                <div>
                  <span className="text-[9px] font-bold text-neutral-900 dark:text-neutral-100 block leading-tight">Strict Non-Marketing Mandate</span>
                  <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">Rely strictly on physical feed weights, avian biological thresholds, and observed maximum Celsius temperature indexes.</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-neutral-900 dark:text-neutral-100 block leading-tight">Abstraction Enabled</span>
                  <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">Primary inference routes via Groq SDK. Extensible to Anthropic Claude 3.5 or OpenAI GPT-4o schemas.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };


  if (view === "landing") {
    return renderLandingPage();
  }

  return (
    <div className={`min-h-screen font-sans flex transition-colors duration-200 ${isDarkMode ? "bg-black text-neutral-100" : "bg-[#F9F9FB] text-neutral-900"}`}>
      
      {/* --- SIDEBAR PANEL --- */}
      <aside className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 border-r transition-transform duration-200 transform 
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} 
        ${isDarkMode ? "bg-neutral-950 border-neutral-900" : "bg-white border-neutral-200/60"}`}>
        
        {/* Sidebar Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-900">
          <div 
            onClick={() => setView("landing")}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white flex items-center justify-center border border-neutral-800 dark:border-neutral-200 group-hover:scale-105 transition-transform duration-200">
              <span className="font-extrabold text-sm text-white dark:text-black">P</span>
            </div>
            <div>
              <span className="font-bold tracking-tight text-neutral-900 dark:text-white group-hover:text-emerald-500 transition-colors">POULTRA</span>
              <span className="block text-[8px] font-bold text-neutral-400 dark:text-neutral-500 tracking-widest uppercase">DECISION SYSTEM</span>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1.5 rounded text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* User context card (Palantir meets Linear executive feel) */}
        <div className="p-4 mx-3 my-4 rounded-xl border border-neutral-200/60 dark:border-neutral-900/60 bg-neutral-100/40 dark:bg-neutral-900/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-neutral-300 dark:bg-neutral-800 flex items-center justify-center font-bold text-sm text-neutral-700 dark:text-neutral-300">
              {userName.split(" ").map(n => n[0]).join("").toUpperCase() || "MV"}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold truncate text-neutral-900 dark:text-neutral-50">{userName}</h4>
              <span className="text-[9px] text-emerald-500 font-extrabold flex items-center gap-1 uppercase tracking-wide truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse shrink-0"></span>
                {userRole} · {orgName}
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar Section category */}
        <div className="px-5 text-[8px] font-extrabold text-neutral-400 dark:text-neutral-600 uppercase tracking-widest mb-2">OPERATIONS CHANNELS</div>

        {/* Sidebar Links */}
        <nav className="px-3 py-1 space-y-1">
          {[
            { id: "dashboard", label: "Executive Briefing", icon: <Layers size={14} /> },
            { id: "feed", label: "Feed Forecaster", icon: <Droplet size={14} /> },
            { id: "production", label: "Egg Production", icon: <TrendingUp size={14} /> },
            { id: "mortality", label: "Mortality Watch", icon: <Activity size={14} /> },
            { id: "hatchery", label: "Hatchery Operations", icon: <LayoutGrid size={14} /> },
            { id: "distribution", label: "Deliveries & Dispatch", icon: <Truck size={14} /> },
            { id: "reports", label: "Investor Reports", icon: <FileText size={14} /> },
          ].map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button 
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-lg transition-colors cursor-pointer select-none ${
                  isSelected 
                    ? (isDarkMode ? "text-white" : "text-neutral-900") 
                    : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200"
                }`}
              >
                {tab.icon}
                {tab.label}
                {isSelected && (
                  <motion.div 
                    layoutId="activeTabGlow" 
                    className="absolute inset-0 bg-neutral-100 dark:bg-neutral-900 rounded-lg -z-10 border border-neutral-200/50 dark:border-neutral-800" 
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
          
          <div className="px-1 pt-3 mt-3 border-t border-neutral-200/40 dark:border-neutral-900/40">
            <button 
              onClick={() => setView("landing")}
              className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-bold rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 cursor-pointer select-none hover:bg-neutral-100/30 dark:hover:bg-neutral-900/30 transition-colors"
            >
              <ExternalLink size={14} />
              Exit Console to Home
            </button>
          </div>
        </nav>

        {/* System Settings Footnote */}
        <div className="absolute bottom-4 left-3 right-3">
          <div className="p-3 rounded-lg border border-neutral-200/60 dark:border-neutral-900/60 flex items-center justify-between">
            <span className="text-[9px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">CONSOLE THEME</span>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="text-[9px] uppercase tracking-wider px-2.5 py-1 rounded border border-neutral-300 dark:border-neutral-800 font-extrabold hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            >
              {isDarkMode ? "LIGHT" : "DARK"}
            </button>
          </div>
        </div>
      </aside>

      {/* --- MAIN PANEL AREA --- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto lg:pl-0">
        
        {/* --- Header Bar --- */}
        <header className={`h-16 px-6 flex items-center justify-between border-b sticky top-0 z-30 ${isDarkMode ? "bg-black/80 border-neutral-900 backdrop-blur" : "bg-white/80 border-neutral-200 backdrop-blur"}`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 -ml-2 rounded text-neutral-500">
              <Menu size={20} />
            </button>
            <div className="hidden sm:block text-[9px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono">
              {activeTab === "dashboard" ? "EXECUTIVE DECISION CENTER" : `${activeTab.toUpperCase()} FORECAST SUITE`}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="relative hidden md:block">
              <span className="absolute inset-y-0 left-3 flex items-center text-neutral-500">
                <Search size={13} />
              </span>
              <input 
                type="text" 
                placeholder="Search records, recommendations (⌘K)..." 
                className="w-64 pl-9 pr-4 py-1.5 rounded-lg text-xs font-medium border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-900 focus:border-neutral-400"
              />
            </div>
            
            <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-800"></div>
            
            <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500 flex items-center gap-1.5 font-mono">
              <Calendar size={13} />
              2026-06-28
            </span>
          </div>
        </header>

        {/* --- Main Content Layout Grid --- */}
        <main className="p-6 max-w-7xl w-full mx-auto flex-1 flex flex-col justify-start">
          
          {/* Header Module Switch (Dynamic Title and testing state selector) */}
          {activeTab !== "dashboard" && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-neutral-200/50 dark:border-neutral-900/40 animate-fade-in">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 uppercase tracking-wide">
                  {activeTab === "feed" && "Feed Forecaster & Mill Demand"}
                  {activeTab === "production" && "Egg Production & Anomalies"}
                  {activeTab === "mortality" && "Mortality Watch & pathology"}
                  {activeTab === "hatchery" && "Hatchery Operations Center"}
                  {activeTab === "distribution" && "Deliveries & logistics"}
                  {activeTab === "reports" && "Reports & investor brief"}
                </h1>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {activeTab === "feed" && "High-autonomy feed levels, depletion curves, delivery dispatches, and weekly cost projections."}
                  {activeTab === "production" && "Egg collection tallies mapped against breed targets with variance and manual error reconciliation."}
                  {activeTab === "mortality" && "Early warning pathology alarms, age-adjusted survival curve matrices, and inspection dispatches."}
                  {activeTab === "hatchery" && "Eggs in setters, real-time chamber temperatures, incubator parameters, and output projections."}
                  {activeTab === "distribution" && "egg pallet outbound deliveries, inbound grain carrier logistics, and routing indices."}
                  {activeTab === "reports" && "C-suite automatic briefings, CSV ledgers, and exportable financial slide-deck archives."}
                </p>
              </div>

              {/* State segmented controller */}
              <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                <span className="text-[8px] font-extrabold text-neutral-400 uppercase tracking-widest font-mono">Simulate Page State</span>
                <StateSelector 
                  current={tabStates[activeTab] || "active"}
                  onChange={(s) => {
                    setTabStates(prev => ({ ...prev, [activeTab]: s }));
                  }}
                />
              </div>
            </div>
          )}

          {/* MAIN PAGE RENDER */}
          <div className="flex-1">
            {activeTab === "dashboard" && renderDashboard()}
            {activeTab === "feed" && renderFeedForecaster()}
            {activeTab === "production" && renderEggProduction()}
            {activeTab === "mortality" && renderMortalityWatch()}
            {activeTab === "hatchery" && renderHatcheryOperations()}
            {activeTab === "distribution" && renderDistribution()}
            {activeTab === "reports" && renderReports()}
            {activeTab === "assistant" && renderExecutiveAssistant()}
          </div>

        </main>
        
        {/* --- Footer bar --- */}
        <footer className={`mt-auto py-6 px-6 border-t text-center text-[9px] font-bold tracking-wider text-neutral-400 dark:text-neutral-600 ${isDarkMode ? "bg-neutral-950 border-neutral-900" : "bg-white border-neutral-200"}`}>
          © 2026 POULTRA INC. SYSTEMS RECONCILED ENTERPRISE GATEWAY. CERTIFIED SECURE MULTI-TENANT CONSOLE.
        </footer>

      </div>


      {/* ======================================================== */}
      {/* INTERACTIVE COMPONENT DIALOGS & DRAWERS (Framer Motion) */}
      {/* ======================================================== */}
      <AnimatePresence>
        {activeModal !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className={`w-full max-w-md p-6 rounded-2xl border ${isDarkMode ? "bg-neutral-950 border-neutral-900 text-neutral-100" : "bg-white border-neutral-200 text-neutral-900"}`}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-900/60 mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 flex items-center gap-1.5">
                  <Settings size={14} className="animate-spin" />
                  {activeModal === "feed-order" && "EXPEDITE BULK FEED DELIVERY"}
                  {activeModal === "reconcile" && `RECONCILE DISCREPANCY: ${modalMeta?.houseId}`}
                  {activeModal === "mortality-log" && "LOG MANUAL FIELD MORTALITY COUNT"}
                  {activeModal === "hatchery-batch" && "PLACE NEW HATCHERY EGG BATCH"}
                  {activeModal === "schedule-dispatch" && "SCHEDULE NEW SHIPMENT DISPATCH"}
                </h3>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Feed Order Form */}
              {activeModal === "feed-order" && (
                <form onSubmit={handleFeedOrderSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Target Silo ID</label>
                    <select 
                      value={formSiloId}
                      onChange={(e) => setFormSiloId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    >
                      {siloInventory.map(s => (
                        <option key={s.id} value={s.id}>{s.id} - {s.site}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Feed Quantity to Order (kg)</label>
                    <input 
                      type="number"
                      value={formSiloWeight}
                      onChange={(e) => setFormSiloWeight(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    />
                    <span className="text-[9px] text-neutral-400 mt-1 block">Capped at silo maximum physical holding capacity.</span>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50 pt-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Check size={12} /> Confirm Dispatch Order
                    </button>
                  </div>
                </form>
              )}

              {/* Egg Reconcile Form */}
              {activeModal === "reconcile" && (
                <form onSubmit={handleEggReconcileSubmit} className="space-y-4 text-xs">
                  <div className="p-3.5 rounded-lg border border-amber-500/10 bg-amber-500/5 mb-2">
                    <h4 className="text-[10px] uppercase font-bold text-amber-500 flex items-center gap-1.5">
                      <AlertTriangle size={12} /> Manual entry recount audit
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-normal">
                      Adjusting recorded egg collection statistics recalculates cohort variances instantly and marks records verified.
                    </p>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Corrected Recorded Laying Rate (%)</label>
                    <input 
                      type="number"
                      step="0.1"
                      value={formRecordedEggsPct}
                      onChange={(e) => setFormRecordedEggsPct(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50 pt-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Check size={12} /> Reconcile Logs
                    </button>
                  </div>
                </form>
              )}

              {/* Log Mortality Form */}
              {activeModal === "mortality-log" && (
                <form onSubmit={handleMortalityLogSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Target Site / House</label>
                    <select 
                      value={formMortalityHouse}
                      onChange={(e) => setFormMortalityHouse(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    >
                      <option value="East / House 6">East / House 6</option>
                      <option value="South / House 12">South / House 12</option>
                      <option value="West / House 3">West / House 3</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Daily Mortality Count (birds)</label>
                    <input 
                      type="number"
                      value={formMortalityCount}
                      onChange={(e) => setFormMortalityCount(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Field Observation notes</label>
                    <textarea 
                      value={formMortalityNote}
                      onChange={(e) => setFormMortalityHouseNote(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50 pt-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Check size={12} /> Submit Mortality Entry
                    </button>
                  </div>
                </form>
              )}

              {/* Hatchery Batch Form */}
              {activeModal === "hatchery-batch" && (
                <form onSubmit={handleHatcherySubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Eggs Count to Set</label>
                    <input 
                      type="number"
                      value={formHatcheryEggs}
                      onChange={(e) => setFormHatcheryEggs(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Target Incubator Setter chamber</label>
                    <select 
                      value={formHatcherySetter}
                      onChange={(e) => setFormHatcherySetter(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    >
                      <option value="SETTER-01">SETTER-01 (Idle)</option>
                      <option value="SETTER-02">SETTER-02 (Idle)</option>
                      <option value="SETTER-04">SETTER-04 (Bio-Cleaned)</option>
                    </select>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50 pt-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Check size={12} /> Set Hatchery Batch
                    </button>
                  </div>
                </form>
              )}

              {/* Schedule Dispatch Form */}
              {activeModal === "schedule-dispatch" && (
                <form onSubmit={handleDispatchSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Carrier ID</label>
                      <input 
                        type="text"
                        value={formDispatchCarrier}
                        onChange={(e) => setFormDispatchCarrier(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Scheduled Time</label>
                      <input 
                        type="text"
                        value={formDispatchTime}
                        onChange={(e) => setFormDispatchTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Cargo Type</label>
                    <select 
                      value={formDispatchCargo}
                      onChange={(e) => setFormDispatchCargo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    >
                      <option value="Eggs">Eggs (Outbound Cases)</option>
                      <option value="Bulk Feed">Bulk Feed (Inbound Shipment)</option>
                      <option value="Chicks">Day-old Chicks (Hatchery Outbound)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Destination / Origin terminal</label>
                    <input 
                      type="text"
                      value={formDispatchDest}
                      onChange={(e) => setFormDispatchDest(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-neutral-500 bg-neutral-100/50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-neutral-100 dark:border-neutral-900/50 pt-4 mt-4">
                    <button 
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Check size={12} /> Dispatch Shipment
                    </button>
                  </div>
                </form>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
