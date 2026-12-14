import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Car,
  Compass,
  Download,
  Eye,
  Flame,
  Grid,
  Image as ImageIcon,
  Info,
  Layers,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  API_BASE,
  countTrafficVehicles,
  fetchAnalyticsOverview,
  fetchHealth,
  fetchModelInfo,
} from "../services/api";
import type {
  AnalyticsOverview,
  CountResponse,
  HealthStatus,
  ModelInfo,
  SessionLogEntry,
} from "../types/traffic";

type ActiveTab = "counter" | "game" | "evidence";
type VisualMode = "overlay" | "pure_heatmap" | "roi_only" | "compare_slider";
type RoiSourceMode = "polygon" | "mask_file" | "full_frame";

function toNum(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

const DEFAULT_TRAPEZOID_ROI: Array<[number, number]> = [
  [0.18, 0.28],
  [0.82, 0.28],
  [0.96, 0.94],
  [0.04, 0.94],
];

export const TrafficCounterConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("counter");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [apiOffline, setApiOffline] = useState(false);

  // Image & ROI state
  const [trafficFile, setTrafficFile] = useState<File | null>(null);
  const [trafficPreviewUrl, setTrafficPreviewUrl] = useState<string | null>(null);
  const [roiSource, setRoiSource] = useState<RoiSourceMode>("polygon");
  const [polygonPts, setPolygonPts] = useState<Array<[number, number]>>(DEFAULT_TRAPEZOID_ROI);
  const [roiMaskFile, setRoiMaskFile] = useState<File | null>(null);

  // Calibration & visualization controls
  const [scaleFactor, setScaleFactor] = useState<number>(1.015);
  const [heatmapAlpha, setHeatmapAlpha] = useState<number>(0.58);
  const [visualMode, setVisualMode] = useState<VisualMode>("overlay");
  const [wipePercent, setWipePercent] = useState<number>(52);

  // Inference output & session log
  const [isCounting, setIsCounting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CountResponse | null>(null);
  const [sessionLogs, setSessionLogs] = useState<SessionLogEntry[]>([]);

  // Benchmark & Gallery state
  const [selectedCsv, setSelectedCsv] = useState<string>("");
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);

  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const maskInputRef = useRef<HTMLInputElement | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchHealth(), fetchModelInfo(), fetchAnalyticsOverview()])
      .then(([h, m, a]) => {
        if (!active) return;
        setHealth(h);
        setModelInfo(m);
        setAnalytics(a);
        setScaleFactor(Number(h.default_scale.toFixed(3)));
        setApiOffline(false);
        const csvKeys = Object.keys(a.csv_reports);
        if (csvKeys.length > 0) {
          setSelectedCsv(
            csvKeys.includes("validation_comparison.csv") ? "validation_comparison.csv" : csvKeys[0]
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setApiOffline(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (trafficPreviewUrl) URL.revokeObjectURL(trafficPreviewUrl);
    };
  }, [trafficPreviewUrl]);

  const handleTrafficFileSelect = (file: File | null) => {
    if (!file) return;
    if (trafficPreviewUrl) URL.revokeObjectURL(trafficPreviewUrl);
    setTrafficFile(file);
    setTrafficPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setErrorMsg(null);
  };

  const handleCanvasClickAddVertex = (e: React.MouseEvent<HTMLDivElement>) => {
    if (roiSource !== "polygon" || !canvasBoxRef.current) return;
    const rect = canvasBoxRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Number(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)).toFixed(4));
    const ny = Number(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)).toFixed(4));
    setPolygonPts((prev) => [...prev, [nx, ny]]);
  };

  const handleRunCount = async () => {
    if (!trafficFile) {
      setErrorMsg("Upload a traffic camera frame (JPG/PNG/WEBP) first.");
      return;
    }
    if (roiSource === "polygon" && polygonPts.length < 3) {
      setErrorMsg("Draw at least 3 ROI vertices on the image, or switch ROI mode to Full Frame.");
      return;
    }
    if (roiSource === "mask_file" && !roiMaskFile) {
      setErrorMsg("Select a binary ROI mask image or switch ROI mode.");
      return;
    }

    setIsCounting(true);
    setErrorMsg(null);
    try {
      const res = await countTrafficVehicles({
        file: trafficFile,
        roiMaskFile: roiSource === "mask_file" ? roiMaskFile : null,
        roiPolygon: roiSource === "polygon" ? polygonPts : null,
        scaleFactor,
        heatmapAlpha,
      });
      setResult(res);
      const entry: SessionLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        filename: res.filename,
        roi_mode: res.roi_mode,
        roi_coverage_pct: res.roi_coverage_pct,
        calibrated_roi_count: res.calibrated_roi_count,
        rounded_vehicles: res.rounded_vehicles,
        raw_full_count: res.raw_full_count,
        congestion_level: res.congestion_level,
        inference_ms: res.inference_ms,
      };
      setSessionLogs((prev) => [entry, ...prev].slice(0, 60));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Density counting failed.");
    } finally {
      setIsCounting(false);
    }
  };

  const exportCsvLogs = () => {
    if (sessionLogs.length === 0) return;
    const headers = [
      "timestamp",
      "filename",
      "roi_mode",
      "roi_coverage_pct",
      "calibrated_roi_count",
      "rounded_vehicles",
      "raw_full_count",
      "congestion_level",
      "inference_ms",
    ];
    const rows = sessionLogs.map((r) =>
      [
        r.timestamp,
        `"${r.filename.replace(/"/g, '""')}"`,
        r.roi_mode,
        r.roi_coverage_pct,
        r.calibrated_roi_count,
        r.rounded_vehicles,
        r.raw_full_count,
        r.congestion_level,
        r.inference_ms,
      ].join(",")
    );
    const csvStr = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvStr], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "day59_trancos_vehicle_counts.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Parsed JSON & CSV artifacts from reports/
  const testMetrics = (analytics?.json_reports["test_metrics.json"] ?? null) as Record<string, unknown> | null;
  const testModelStats = (testMetrics?.model ?? null) as Record<string, unknown> | null;
  const testBaseStats = (testMetrics?.baseline_uniform ?? null) as Record<string, unknown> | null;
  const onnxVal = (analytics?.json_reports["onnx_validation.json"] ?? null) as Record<string, unknown> | null;

  // GAME(0..3) Held-Out Test Bar Chart (Model vs Uniform Baseline)
  const gameTestChartData = useMemo(() => {
    if (!testModelStats || !testBaseStats) return [];
    return ["GAME0", "GAME1", "GAME2", "GAME3"].map((lvl) => ({
      metric: lvl,
      csrnet: Number((toNum(testModelStats[lvl]) ?? 0).toFixed(3)),
      baseline_uniform: Number((toNum(testBaseStats[lvl]) ?? 0).toFixed(3)),
    }));
  }, [testModelStats, testBaseStats]);

  // Validation comparison chart (CSRNet vs MobileDensity vs Baseline)
  const valCompChartData = useMemo(() => {
    const rows = analytics?.csv_reports["validation_comparison.csv"] || [];
    return rows.map((r, idx) => ({
      model: String(r.model ?? `model_${idx}`),
      GAME0: Number((toNum(r.GAME0) ?? 0).toFixed(3)),
      GAME1: Number((toNum(r.GAME1) ?? 0).toFixed(3)),
      GAME2: Number((toNum(r.GAME2) ?? 0).toFixed(3)),
      RMSE: Number((toNum(r.RMSE) ?? 0).toFixed(3)),
    }));
  }, [analytics]);

  // Training curves (CSRNet vs MobileDensity val GAME0)
  const learningCurveData = useMemo(() => {
    const csr = analytics?.csv_reports["history_csrnet.csv"] || [];
    const mob = analytics?.csv_reports["history_mobile_density.csv"] || [];
    const maxLen = Math.max(csr.length, mob.length);
    const out: Array<{ epoch: number; csrnet: number | null; mobile_density: number | null }> = [];
    for (let i = 0; i < maxLen; i++) {
      out.push({
        epoch: toNum(csr[i]?.epoch ?? mob[i]?.epoch) ?? i + 1,
        csrnet: csr[i] ? toNum(csr[i].val_GAME0) : null,
        mobile_density: mob[i] ? toNum(mob[i].val_GAME0) : null,
      });
    }
    return out;
  }, [analytics]);

  // Error by congestion density bin (test_by_density.csv)
  const densityBinData = useMemo(() => {
    const rows = analytics?.csv_reports["test_by_density.csv"] || [];
    return rows.map((r) => ({
      bin: String(r.density_bin ?? ""),
      MAE: Number((toNum(r.MAE) ?? 0).toFixed(3)),
      bias: Number((toNum(r.bias) ?? 0).toFixed(3)),
      mean_gt: Number((toNum(r.mean_gt) ?? 0).toFixed(1)),
    }));
  }, [analytics]);

  const polygonPointsSvg = useMemo(
    () => polygonPts.map(([x, y]) => `${(x * 100).toFixed(2)},${(y * 100).toFixed(2)}`).join(" "),
    [polygonPts]
  );

  const totalAssetsCount = (analytics?.plots.length ?? 0) + (analytics?.examples.length ?? 0);
  const activeCsvRows = analytics && selectedCsv ? analytics.csv_reports[selectedCsv] || [] : [];
  const activeCsvCols = activeCsvRows.length > 0 ? Object.keys(activeCsvRows[0]) : [];

  const badgeTone = (lvl: string) => {
    switch (lvl) {
      case "LIGHT":
        return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
      case "MODERATE":
        return "border-sky-500/40 bg-sky-500/15 text-sky-300";
      case "HEAVY":
        return "border-amber-500/40 bg-amber-500/15 text-amber-300";
      default:
        return "border-rose-500/40 bg-rose-500/15 text-rose-300";
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b101b]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10 font-mono text-sm font-bold text-amber-400">
              59
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-semibold tracking-tight text-white">TrafficFlow Counter</h1>
                <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-amber-300">
                  {health?.architecture || "CSRNET"} ONNX
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Congested Vehicle Density-Map Regression & ROI Counting Console (TRANCOS v3)
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0f1624] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("counter")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "counter"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              ROI Density Counter
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("game")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "game"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              GAME Benchmark & Error Analysis
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("evidence")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === "evidence"
                  ? "bg-slate-800 text-amber-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Plots & Evidence ({totalAssetsCount})
            </button>
          </nav>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOffline ? "bg-rose-500" : health?.onnx_loaded ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className={apiOffline ? "text-rose-400" : "text-emerald-300"}>
              {apiOffline
                ? "API OFFLINE"
                : health?.onnx_loaded
                ? `ONNX READY (${health.input_width}x${health.input_height})`
                : "MODEL DEGRADED"}
            </span>
          </div>
        </div>
      </header>

      {/* Claim Boundary Bar */}
      <div className="border-b border-slate-800/70 bg-[#0c1322]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-5 py-2 text-xs text-slate-300">
          <Info className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="text-slate-100">TRANCOS Protocol Scope:</strong> Integrates predicted spatial
            density inside the active ROI to estimate vehicle count per image. Does not measure temporal flow
            (vehicles/hour), speed, per-vehicle bounding boxes, or cross-camera generalization.
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-[1440px] px-5 py-6">
        {/* TAB 1: INTERACTIVE ROI DENSITY COUNTER */}
        {activeTab === "counter" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Controls */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1320] p-5 lg:col-span-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Camera Scene & Region of Interest
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-white">
                  Upload Traffic Frame & Configure ROI
                </h2>
              </div>

              {/* Traffic Frame Upload */}
              <div
                onClick={() => imgInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleTrafficFileSelect(e.dataTransfer.files?.[0] ?? null);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/40 bg-[#090e18] px-4 py-6 text-center transition hover:border-amber-400 hover:bg-[#11192a]"
              >
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleTrafficFileSelect(e.target.files?.[0] ?? null)}
                />
                <Upload className="h-6 w-6 text-amber-400" />
                <p className="mt-2 text-sm font-medium text-slate-200">
                  {trafficFile ? trafficFile.name : "Click or drag congested traffic photo"}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  640x480 RGB -&gt; {health?.model_file || "traffic_counter.onnx"} (65.1 MB)
                </p>
              </div>

              {/* ROI Mode Selector */}
              <div className="space-y-3 rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <Compass className="h-3.5 w-3.5 text-cyan-400" />
                  Region of Interest (ROI) Mode
                </span>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRoiSource("polygon")}
                    className={`rounded-lg border px-2 py-2 font-mono text-[11px] font-medium transition ${
                      roiSource === "polygon"
                        ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-800 bg-[#0d1320] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Draw Polygon
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoiSource("mask_file")}
                    className={`rounded-lg border px-2 py-2 font-mono text-[11px] font-medium transition ${
                      roiSource === "mask_file"
                        ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-800 bg-[#0d1320] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Upload Mask
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoiSource("full_frame")}
                    className={`rounded-lg border px-2 py-2 font-mono text-[11px] font-medium transition ${
                      roiSource === "full_frame"
                        ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-800 bg-[#0d1320] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Full Frame
                  </button>
                </div>

                {roiSource === "polygon" && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-slate-400">
                      Click directly on the preview image to add ROI polygon vertices ({polygonPts.length}{" "}
                      points).
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPolygonPts((prev) => prev.slice(0, -1))}
                        disabled={polygonPts.length === 0}
                        className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:bg-slate-700 disabled:opacity-40"
                      >
                        <Undo2 className="h-3 w-3" />
                        Undo Point
                      </button>
                      <button
                        type="button"
                        onClick={() => setPolygonPts(DEFAULT_TRAPEZOID_ROI)}
                        className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:bg-slate-700"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Road Preset
                      </button>
                      <button
                        type="button"
                        onClick={() => setPolygonPts([])}
                        className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-rose-300 hover:bg-slate-700"
                      >
                        <Trash2 className="h-3 w-3" />
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                {roiSource === "mask_file" && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => maskInputRef.current?.click()}
                      className="w-full rounded-lg border border-dashed border-cyan-500/40 bg-[#0d1320] px-3 py-2.5 font-mono text-xs text-cyan-300 hover:border-cyan-400"
                    >
                      {roiMaskFile ? `Mask: ${roiMaskFile.name}` : "Choose Binary ROI Mask PNG"}
                    </button>
                    <input
                      ref={maskInputRef}
                      type="file"
                      accept="image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => setRoiMaskFile(e.target.files?.[0] ?? null)}
                    />
                  </div>
                )}
              </div>

              {/* Calibration & Heatmap Sliders */}
              <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                    Calibration & Overlay Controls
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setScaleFactor(Number((health?.default_scale ?? 1.015).toFixed(3)));
                      setHeatmapAlpha(0.58);
                    }}
                    className="font-mono text-[11px] text-amber-400 hover:text-amber-300"
                  >
                    Reset
                  </button>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Validation Scale Multiplier</span>
                    <span className="font-mono text-amber-400">{scaleFactor.toFixed(3)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.4}
                    step={0.005}
                    value={scaleFactor}
                    onChange={(e) => setScaleFactor(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Density Heatmap Opacity</span>
                    <span className="font-mono text-amber-400">{Math.round(heatmapAlpha * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={0.95}
                    step={0.05}
                    value={heatmapAlpha}
                    onChange={(e) => setHeatmapAlpha(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isCounting || !trafficFile || apiOffline}
                onClick={handleRunCount}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Car className="h-4 w-4" />
                {isCounting ? "Integrating Density Map..." : "Estimate Vehicles in ROI"}
              </button>

              {/* Session Log */}
              <div className="border-t border-slate-800 pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Session Log ({sessionLogs.length})
                  </span>
                  <button
                    type="button"
                    disabled={sessionLogs.length === 0}
                    onClick={exportCsvLogs}
                    className="flex items-center gap-1 font-mono text-[11px] text-amber-400 hover:text-amber-300 disabled:opacity-40"
                  >
                    <Download className="h-3 w-3" />
                    Export CSV
                  </button>
                </div>

                {sessionLogs.length === 0 ? (
                  <p className="rounded-lg border border-slate-800/80 bg-[#090e18] p-3 text-center font-mono text-xs text-slate-500">
                    No density counts recorded in this session yet.
                  </p>
                ) : (
                  <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                    {sessionLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#090e18] px-3 py-2 font-mono text-xs"
                      >
                        <div className="truncate pr-2 text-slate-300">{log.filename}</div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-semibold text-amber-400">
                            {log.calibrated_roi_count.toFixed(1)} veh
                          </span>
                          <span className="text-[10px] text-slate-500">{log.inference_ms.toFixed(0)} ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Right Interactive Visualization & Telemetry */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1320] p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Spatial Density Integration & ROI Telemetry
                </p>
                {result && (
                  <span className="flex items-center gap-1.5 font-mono text-xs text-amber-400">
                    <Activity className="h-3.5 w-3.5" />
                    {result.inference_ms.toFixed(1)} ms CPU | ROI {result.roi_coverage_pct}% ({result.roi_mode})
                  </span>
                )}
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    ROI Vehicles (Calibrated)
                  </p>
                  <p className="mt-1.5 font-mono text-3xl font-bold text-amber-400">
                    {result ? result.calibrated_roi_count.toFixed(1) : "--"}
                  </p>
                  {result && (
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      Rounded: ~{result.rounded_vehicles} vehicles
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Congestion Level
                  </p>
                  <div className="mt-2.5">
                    {result ? (
                      <span
                        className={`inline-block rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${badgeTone(
                          result.congestion_level
                        )}`}
                      >
                        {result.congestion_level}
                      </span>
                    ) : (
                      <span className="font-mono text-2xl font-bold text-slate-600">--</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Full-Frame Integral
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-sky-400">
                    {result ? result.raw_full_count.toFixed(1) : "--"}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">Unmasked scene sum</p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Active ROI Area
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-cyan-300">
                    {result ? `${result.roi_coverage_pct.toFixed(1)}%` : "--"}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">TRANCOS mean: 38.4%</p>
                </div>
              </div>

              {/* Interactive Visual Inspection Stage */}
              <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <MousePointerClick className="h-3.5 w-3.5 text-cyan-400" />
                    {result
                      ? "Density Map & ROI Inspection Stage"
                      : "Interactive ROI Polygon Editor (Click Image to Place Vertices)"}
                  </div>

                  {result && (
                    <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-[#0d1320] p-1">
                      <button
                        type="button"
                        onClick={() => setVisualMode("overlay")}
                        className={`flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[11px] ${
                          visualMode === "overlay"
                            ? "bg-amber-500/20 text-amber-300"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Layers className="h-3 w-3" />
                        Heatmap + ROI
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualMode("compare_slider")}
                        className={`flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[11px] ${
                          visualMode === "compare_slider"
                            ? "bg-amber-500/20 text-amber-300"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Eye className="h-3 w-3" />
                        Split Wipe
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualMode("pure_heatmap")}
                        className={`flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[11px] ${
                          visualMode === "pure_heatmap"
                            ? "bg-amber-500/20 text-amber-300"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Flame className="h-3 w-3" />
                        Pure Density
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualMode("roi_only")}
                        className={`flex items-center gap-1 rounded px-2.5 py-1 font-mono text-[11px] ${
                          visualMode === "roi_only"
                            ? "bg-amber-500/20 text-amber-300"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Compass className="h-3 w-3" />
                        ROI Mask
                      </button>
                    </div>
                  )}
                </div>

                {/* Canvas Container */}
                <div className="flex justify-center overflow-hidden rounded-lg bg-[#05080f] p-2">
                  {!trafficPreviewUrl ? (
                    <div className="flex h-80 w-full flex-col items-center justify-center gap-2 text-slate-600">
                      <Car className="h-9 w-9" />
                      <span className="font-mono text-xs">
                        Upload a congested road image to draw ROI & inspect density heatmap
                      </span>
                    </div>
                  ) : !result ? (
                    <div
                      ref={canvasBoxRef}
                      onClick={handleCanvasClickAddVertex}
                      className={`relative inline-block max-h-[430px] select-none overflow-hidden rounded ${
                        roiSource === "polygon" ? "cursor-crosshair" : ""
                      }`}
                    >
                      <img
                        src={trafficPreviewUrl}
                        alt="Traffic preview"
                        className="block max-h-[430px] w-auto object-contain"
                      />
                      {roiSource === "polygon" && polygonPts.length > 0 && (
                        <svg
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <polygon
                            points={polygonPointsSvg}
                            fill="rgba(34, 211, 238, 0.22)"
                            stroke="#22d3ee"
                            strokeWidth="0.7"
                          />
                          {polygonPts.map(([px, py], i) => (
                            <circle
                              key={i}
                              cx={px * 100}
                              cy={py * 100}
                              r="1.3"
                              fill="#fbbf24"
                              stroke="#090e18"
                              strokeWidth="0.35"
                            />
                          ))}
                        </svg>
                      )}
                    </div>
                  ) : visualMode === "compare_slider" ? (
                    <div className="w-full space-y-2.5">
                      <div className="relative mx-auto max-h-[430px] w-fit overflow-hidden rounded">
                        <img
                          src={result.heatmap_overlay_data_url}
                          alt="Heatmap overlay"
                          className="block max-h-[430px] w-auto object-contain"
                        />
                        <div
                          className="absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - wipePercent}% 0 0)` }}
                        >
                          <img
                            src={trafficPreviewUrl}
                            alt="Original frame"
                            className="block max-h-[430px] w-auto object-contain"
                          />
                        </div>
                        <div
                          className="pointer-events-none absolute top-0 h-full w-0.5 bg-amber-400 shadow"
                          style={{ left: `${wipePercent}%` }}
                        />
                      </div>
                      <div className="mx-auto flex max-w-md items-center gap-3 font-mono text-xs text-slate-400">
                        <span>Original</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={wipePercent}
                          onChange={(e) => setWipePercent(Number(e.target.value))}
                          className="flex-1 accent-amber-400"
                        />
                        <span>Density</span>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={
                        visualMode === "pure_heatmap"
                          ? result.pure_heatmap_data_url
                          : visualMode === "roi_only"
                          ? result.roi_preview_data_url
                          : result.heatmap_overlay_data_url
                      }
                      alt="Density output"
                      className="max-h-[430px] w-auto rounded object-contain"
                    />
                  )}
                </div>
              </div>

              {/* 2x2 Spatial Quadrant Breakdown (GAME(1) Grid) */}
              <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <Grid className="h-3.5 w-3.5 text-amber-400" />
                    2x2 Sub-Region Density Distribution (GAME-1 Grid)
                  </span>
                  {result && (
                    <span className="font-mono text-[11px] text-slate-500">
                      Peak pixel density: {result.peak_density_val}
                    </span>
                  )}
                </div>

                {result ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {result.quadrant_breakdown.map((q) => (
                      <div key={q.region} className="rounded-lg border border-slate-800 bg-[#0d1320] p-3">
                        <p className="font-mono text-[11px] text-slate-400">{q.region}</p>
                        <p className="mt-1 font-mono text-lg font-bold text-slate-100">
                          {q.count.toFixed(1)} <span className="text-xs font-normal text-slate-400">veh</span>
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full bg-amber-400"
                            style={{ width: `${Math.min(100, q.share_pct)}%` }}
                          />
                        </div>
                        <p className="mt-1 font-mono text-[10px] text-amber-300">{q.share_pct}% of ROI</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center font-mono text-xs text-slate-500">
                    Run density inference to inspect 2x2 spatial grid vehicle distribution.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: GAME BENCHMARK & ERROR ANALYSIS */}
        {activeTab === "game" && (
          <div className="space-y-6">
            {/* Held-Out Test KPI Cards */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Held-Out GAME(0) / MAE</p>
                <p className="mt-1 font-mono text-xl font-bold text-amber-400">
                  {testModelStats?.GAME0 != null ? Number(testModelStats.GAME0).toFixed(3) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  vs {testBaseStats?.GAME0 != null ? Number(testBaseStats.GAME0).toFixed(2) : "13.25"} baseline
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Held-Out RMSE</p>
                <p className="mt-1 font-mono text-xl font-bold text-sky-400">
                  {testModelStats?.RMSE != null ? Number(testModelStats.RMSE).toFixed(3) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">421 test images</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Test R-Squared (R2)</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-400">
                  {testModelStats?.R2 != null ? Number(testModelStats.R2).toFixed(3) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">rel_error: 0.090</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">ONNX Max Count Diff</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-400">
                  {onnxVal?.max_abs_count_diff != null
                    ? Number(onnxVal.max_abs_count_diff).toExponential(2)
                    : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {onnxVal?.size_mb != null ? `${Number(onnxVal.size_mb).toFixed(1)} MB ONNX` : "ONNX"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Calibrated Scale</p>
                <p className="mt-1 font-mono text-xl font-bold text-cyan-300">
                  {health?.default_scale ?? 1.015}x
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {modelInfo?.available_checkpoints.length ?? 0} checkpoints
                </p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Held-Out GAME(0–3): CSRNet vs Uniform Density Baseline (Lower is Better)
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gameTestChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Bar dataKey="csrnet" name="CSRNet (Champion)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="baseline_uniform"
                        name="Uniform Baseline"
                        fill="#475569"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Validation GAME(0) Curves: CSRNet vs MobileDensity
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={learningCurveData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="csrnet"
                        name="CSRNet (16.26M)"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ r: 2.5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mobile_density"
                        name="MobileDensity (253K)"
                        stroke="#22d3ee"
                        strokeWidth={2}
                        dot={{ r: 2.5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Validation Comparison & Congestion Density Error */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Validation Candidate Benchmark (reports/validation_comparison.csv)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={valCompChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="model" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Bar dataKey="GAME0" name="GAME(0)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="GAME1" name="GAME(1)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="RMSE" name="RMSE" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Test MAE & Count Bias by Congestion Density Bin (reports/test_by_density.csv)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={densityBinData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="bin" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Bar dataKey="MAE" name="MAE (Vehicles)" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="bias" name="Signed Bias" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Verified CSV Report Inspector */}
            <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">
                Verified CSV Report Inspector (reports/*.csv — first 200 rows)
              </h3>
              <div className="mb-4 flex flex-wrap gap-2">
                {Object.keys(analytics?.csv_reports || {}).map((csvName) => (
                  <button
                    key={csvName}
                    type="button"
                    onClick={() => setSelectedCsv(csvName)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      selectedCsv === csvName
                        ? "border-amber-500/60 bg-amber-500/15 text-amber-300"
                        : "border-slate-800 bg-[#090e18] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {csvName}
                  </button>
                ))}
              </div>

              {activeCsvRows.length > 0 ? (
                <div className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#090e18]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="sticky top-0 border-b border-slate-800 bg-[#11192b] text-[11px] uppercase text-slate-400">
                      <tr>
                        {activeCsvCols.map((col) => (
                          <th key={col} className="whitespace-nowrap px-3.5 py-2.5">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {activeCsvRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          {activeCsvCols.map((col) => (
                            <td key={col} className="whitespace-nowrap px-3.5 py-2 text-slate-300">
                              {row[col] === null || row[col] === undefined ? "-" : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-8 text-center font-mono text-xs text-slate-500">No CSV report loaded.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PLOTS & EVIDENCE */}
        {activeTab === "evidence" && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Evaluation Plots (assets/plots/ — {analytics?.plots.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.plots || []).map((plotName) => {
                  const url = `${API_BASE}/static/plots/${encodeURIComponent(plotName)}`;
                  return (
                    <div
                      key={plotName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1320]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {plotName}
                      </div>
                      <div className="bg-white p-2">
                        <img
                          src={url}
                          alt={plotName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: plotName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Ground Truth & Density Heatmap Predictions (assets/examples/ — {analytics?.examples.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.examples || []).map((exName) => {
                  const url = `${API_BASE}/static/examples/${encodeURIComponent(exName)}`;
                  return (
                    <div
                      key={exName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1320]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {exName}
                      </div>
                      <div className="bg-white p-2">
                        <img
                          src={url}
                          alt={exName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: exName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1320]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="font-mono text-xs text-slate-300">{lightboxImg.title}</span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[82vh] overflow-auto bg-[#070b13] p-3">
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                className="mx-auto max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
