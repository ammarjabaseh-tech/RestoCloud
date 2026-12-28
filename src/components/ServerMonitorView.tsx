import React, { useState, useEffect, useCallback } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  ShieldCheck,
  ShieldAlert,
  Cpu,
  HardDrive,
  Activity,
  Database,
  Server,
  RefreshCw,
  Ban,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Clock,
  Lock,
  Unlock,
  Plus,
} from "lucide-react";

interface SecurityEvent {
  id: string;
  timestamp: string;
  type: "exploit_blocked" | "failed_login" | "brute_force_ban" | "ip_blocked" | "otp_rate_limit";
  ip: string;
  path: string;
  userAgent: string;
  detail: string;
}

interface MonitorPayload {
  timestamp: string;
  system: {
    hostname: string;
    platform: string;
    uptimeSec: number;
    processUptimeSec: number;
    cpuCores: number;
    cpuModel: string;
    cpuPercent: number;
    loadAvg: number[];
    memory: {
      totalGb: number;
      usedGb: number;
      freeGb: number;
      percent: number;
      nodeHeapMb: number;
      nodeRssMb: number;
    };
    disk: {
      totalGb: number;
      usedGb: number;
      freeGb: number;
      percent: number;
      available: boolean;
    };
  };
  database: {
    status: "online" | "offline";
    latencyMs: number;
    sizeMb: number;
    activeConnections: number;
    tenantsCount: number;
    ordersCount: number;
  };
  services: {
    node: {
      status: string;
      pid: number;
      user: string;
      isRoot: boolean;
      mode: string;
      viteDisabled: boolean;
      nodeVersion: string;
    };
    nginx: { status: string };
    fail2ban: { status: string; bannedTotal: number | null; jails: string[] };
    ufw: { status: string };
  };
  backups: {
    directory: string;
    fresh: boolean;
    list: { name: string; sizeMb: number; createdAt: string }[];
  };
  security: {
    score: number;
    checks: { id: string; label: string; ok: boolean; weight: number }[];
    counters: {
      blockedProbes: number;
      failedLogins: number;
      bruteForceBans: number;
      ipBlockedHits: number;
      otpRateLimits: number;
    };
    blockedIps: string[];
    activeFailIps: { ip: string; attempts: number; locked: boolean; expiresInMin: number }[];
    recentEvents: SecurityEvent[];
  };
}

interface ServerMonitorViewProps {
  onRequireRelogin?: () => void;
}

function formatUptime(totalSec: number): string {
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (days > 0) return `${days} يوم ${hours} س ${mins} د`;
  if (hours > 0) return `${hours} ساعة ${mins} دقيقة`;
  return `${mins} دقيقة`;
}

export const ServerMonitorView: React.FC<ServerMonitorViewProps> = ({ onRequireRelogin }) => {
  const [data, setData] = useState<MonitorPayload | null>(null);
  const [history, setHistory] = useState<{ time: string; cpu: number; ram: number }[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [authExpired, setAuthExpired] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [manualIp, setManualIp] = useState<string>("");
  const [actionBusy, setActionBusy] = useState<boolean>(false);

  const getToken = () => localStorage.getItem("superAdminToken") || "";

  const fetchMonitor = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/server-monitor", {
        headers: { "x-sa-token": getToken() },
      });
      if (res.status === 401) {
        setAuthExpired(true);
        setError("تتطلب لوحة المراقبة الأمنية إعادة تسجيل الدخول كسوبر أدمن لتوليد رمز جلسة آمن.");
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "فشل جلب بيانات السيرفر");
      setAuthExpired(false);
      setError(null);
      setData(json);

      const timeLabel = new Date(json.timestamp).toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setHistory((prev) => [
        ...prev.slice(-23),
        { time: timeLabel, cpu: json.system.cpuPercent, ram: json.system.memory.percent },
      ]);
    } catch (err: any) {
      setError(err.message || "تعذر الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitor(false);
  }, [fetchMonitor]);

  useEffect(() => {
    if (!autoRefresh || authExpired) return;
    const timer = setInterval(() => fetchMonitor(true), 5000);
    return () => clearInterval(timer);
  }, [autoRefresh, authExpired, fetchMonitor]);

  const handleBlockIp = async (ipToBlock: string) => {
    const clean = ipToBlock.trim();
    if (!clean) return;
    setActionBusy(true);
    try {
      const res = await fetch("/api/admin/security/block-ip", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-sa-token": getToken() },
        body: JSON.stringify({ ip: clean }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "فشل حظر العنوان");
      setManualIp("");
      await fetchMonitor(true);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionBusy(false);
    }
  };

  const handleUnblockIp = async (ipToUnblock: string) => {
    setActionBusy(true);
    try {
      const res = await fetch("/api/admin/security/unblock-ip", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-sa-token": getToken() },
        body: JSON.stringify({ ip: ipToUnblock }),
      });
      if (!res.ok) throw new Error("فشل فك الحظر");
      await fetchMonitor(true);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionBusy(false);
    }
  };

  const handleClearEvents = async () => {
    setActionBusy(true);
    try {
      await fetch("/api/admin/security/clear-events", {
        method: "POST",
        headers: { "x-sa-token": getToken() },
      });
      await fetchMonitor(true);
    } finally {
      setActionBusy(false);
    }
  };

  const renderServiceBadge = (status: string) => {
    if (status === "online" || status === "active") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          يعمل بأمان
        </span>
      );
    }
    if (status === "n/a") {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
          بيئة محلية
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
        <XCircle className="w-3 h-3" />
        متوقف / غير مفعّل ({status})
      </span>
    );
  };

  const renderEventBadge = (type: SecurityEvent["type"]) => {
    switch (type) {
      case "exploit_blocked":
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-500/15 text-rose-400 border border-rose-500/30">🛡️ محاولة اختراق محظورة</span>;
      case "brute_force_ban":
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-orange-500/15 text-orange-400 border border-orange-500/30">🚫 حظر تخمين دخول</span>;
      case "ip_blocked":
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-purple-500/15 text-purple-400 border border-purple-500/30">⛔ IP محظور يدوياً</span>;
      case "failed_login":
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500/15 text-amber-400 border border-amber-500/30">🔑 دخول فاشل</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-slate-700 text-slate-300">تنبيه أمني</span>;
    }
  };

  if (authExpired) {
    return (
      <div className="bg-slate-900/60 border border-amber-500/30 rounded-3xl p-10 text-center max-w-xl mx-auto space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-100">تأكيد جلسة المراقبة الأمنية</h3>
        <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
        {onRequireRelogin && (
          <button
            onClick={onRequireRelogin}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            إعادة تسجيل الدخول كسوبر أدمن
          </button>
        )}
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-14 text-center space-y-3">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
        <p className="text-sm font-bold text-slate-300">جاري قراءة مؤشرات السيرفر والأمان المباشرة...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-rose-950/30 border border-rose-500/30 rounded-3xl p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
        <p className="text-sm font-bold text-rose-300">{error}</p>
        <button
          onClick={() => fetchMonitor(false)}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (!data) return null;

  const scoreColor =
    data.security.score >= 85
      ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
      : data.security.score >= 60
      ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
      : "text-rose-400 border-rose-500/30 bg-rose-500/10";

  return (
    <div className="space-y-6 animate-in fade-in duration-200" dir="rtl">
      {/* Top Control Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-black text-slate-100">مركز مراقبة السيرفر والأمان المباشر (SOC)</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? "bg-emerald-400 animate-ping" : "bg-slate-500"}`} />
                {autoRefresh ? "بث مباشر (كل 5 ثوانٍ)" : "متوقف مؤقتاً"}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5" dir="ltr">
              {data.system.hostname} • {data.system.platform} • Node {data.services.node.nodeVersion}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              autoRefresh
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-slate-800 border-slate-700 text-slate-300"
            }`}
          >
            {autoRefresh ? "⏸️ إيقاف التحديث التلقائي" : "▶️ تفعيل البث المباشر"}
          </button>
          <button
            onClick={() => fetchMonitor(false)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            تحديث الآن
          </button>
        </div>
      </div>

      {/* Security Health Score + Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`rounded-2xl p-6 border flex flex-col justify-between ${scoreColor}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold opacity-90">مؤشر أمان السيرفر العام</span>
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="my-4 flex items-baseline gap-2">
            <span className="text-5xl font-black font-mono">{data.security.score}%</span>
            <span className="text-xs font-bold opacity-80">
              {data.security.score >= 85 ? "حماية ممتازة" : data.security.score >= 60 ? "يحتاج تحسين" : "خطر مرتفع"}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-950/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                data.security.score >= 85 ? "bg-emerald-400" : data.security.score >= 60 ? "bg-amber-400" : "bg-rose-400"
              }`}
              style={{ width: `${data.security.score}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-xs font-black text-slate-300 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            فحص طبقات الحماية التلقائي (Enterprise Security Checklist)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {data.security.checks.map((c) => (
              <div
                key={c.id}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs ${
                  c.ok
                    ? "bg-emerald-500/5 border-emerald-500/20 text-slate-200"
                    : "bg-rose-500/10 border-rose-500/30 text-rose-200"
                }`}
              >
                <span className="font-semibold">{c.label}</span>
                {c.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Live Resource KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">المعالج (CPU)</span>
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-slate-100">{data.system.cpuPercent}%</span>
            <span className="text-[11px] text-slate-400">{data.system.cpuCores} أنوية</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                data.system.cpuPercent > 80 ? "bg-rose-500" : data.system.cpuPercent > 50 ? "bg-amber-500" : "bg-indigo-500"
              }`}
              style={{ width: `${Math.max(4, data.system.cpuPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 font-mono" dir="ltr">
            Load Avg: {data.system.loadAvg.join(" / ")}
          </p>
        </div>

        {/* RAM */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">الذاكرة العشوائية (RAM)</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black font-mono text-slate-100">{data.system.memory.percent}%</span>
            <span className="text-[11px] text-slate-400 font-mono" dir="ltr">
              {data.system.memory.usedGb} / {data.system.memory.totalGb} GB
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                data.system.memory.percent > 85 ? "bg-rose-500" : "bg-emerald-500"
              }`}
              style={{ width: `${data.system.memory.percent}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 font-mono" dir="ltr">
            Node RSS: {data.system.memory.nodeRssMb} MB • Heap: {data.system.memory.nodeHeapMb} MB
          </p>
        </div>

        {/* Disk */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">مساحة القرص (Disk /)</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          {data.system.disk.available ? (
            <>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black font-mono text-slate-100">{data.system.disk.percent}%</span>
                <span className="text-[11px] text-slate-400 font-mono" dir="ltr">
                  {data.system.disk.usedGb} / {data.system.disk.totalGb} GB
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    data.system.disk.percent > 85 ? "bg-rose-500" : "bg-amber-500"
                  }`}
                  style={{ width: `${data.system.disk.percent}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500">المساحة الحرة: {data.system.disk.freeGb} GB</p>
            </>
          ) : (
            <p className="text-xs text-slate-500 pt-2">متاحة على سيرفر Ubuntu Linux عند النشر.</p>
          )}
        </div>

        {/* Database & Uptime */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">قاعدة البيانات والتشغيل</span>
            <Database className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black font-mono text-cyan-400">{data.database.sizeMb} MB</span>
            <span className="text-[11px] text-emerald-400 font-mono">{data.database.latencyMs}ms</span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>اتصالات DB: {data.database.activeConnections}</span>
            <span>الطلبات: {data.database.ordersCount}</span>
          </div>
          <p className="text-[10px] text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            مدة تشغيل التطبيق: {formatUptime(data.system.processUptimeSec)}
          </p>
        </div>
      </div>

      {/* Live Performance Chart + Services Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live CPU & RAM Chart */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              مخطط استهلاك المعالج والذاكرة المباشر (%)
            </h3>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-indigo-400 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> CPU
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> RAM
              </span>
            </div>
          </div>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#6366f1" strokeWidth={2} fill="url(#cpuGrad)" />
                <Area type="monotone" dataKey="ram" name="RAM %" stroke="#10b981" strokeWidth={2} fill="url(#ramGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Services Status */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-black text-slate-200 flex items-center gap-2 mb-2">
            <Server className="w-4 h-4 text-indigo-400" />
            حالة خدمات السيرفر الأساسية
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">RestoCloud (Node.js)</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  User: {data.services.node.user} • PID: {data.services.node.pid}
                </p>
              </div>
              {renderServiceBadge(data.services.node.status)}
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">PostgreSQL Database</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {data.database.latencyMs}ms • {data.database.tenantsCount} مطعم
                </p>
              </div>
              {renderServiceBadge(data.database.status)}
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">Nginx Reverse Proxy</p>
                <p className="text-[10px] text-slate-400">بوابة SSL والحماية</p>
              </div>
              {renderServiceBadge(data.services.nginx.status)}
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">Fail2Ban IPS</p>
                <p className="text-[10px] text-slate-400">
                  {data.services.fail2ban.bannedTotal !== null
                    ? `محظور حالياً: ${data.services.fail2ban.bannedTotal} IP`
                    : "حماية تلقائية ضد الاختراق"}
                </p>
              </div>
              {renderServiceBadge(data.services.fail2ban.status)}
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">UFW Firewall</p>
                <p className="text-[10px] text-slate-400">جدار الحماية للشبكة</p>
              </div>
              {renderServiceBadge(data.services.ufw.status)}
            </div>
          </div>
        </div>
      </div>

      {/* Security Attack Counters + IP Blocklist + Backups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Manual IP Blocker & Active Bans */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-black text-slate-200 flex items-center gap-2">
            <Ban className="w-4 h-4 text-rose-400" />
            إدارة حظر عناوين IP المباشر
          </h3>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <p className="text-lg font-black font-mono text-rose-400">{data.security.counters.blockedProbes}</p>
              <p className="text-[10px] text-slate-400">اختراق محظور</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-lg font-black font-mono text-amber-400">{data.security.counters.failedLogins}</p>
              <p className="text-[10px] text-slate-400">دخول فاشل</p>
            </div>
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <p className="text-lg font-black font-mono text-purple-400">{data.security.blockedIps.length}</p>
              <p className="text-[10px] text-slate-400">IP محظور</p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="مثال: 185.220.101.5"
              dir="ltr"
              value={manualIp}
              onChange={(e) => setManualIp(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 font-mono outline-none focus:ring-1 focus:ring-rose-500"
            />
            <button
              disabled={actionBusy || !manualIp.trim()}
              onClick={() => handleBlockIp(manualIp)}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              حظر
            </button>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {data.security.blockedIps.length === 0 && data.security.activeFailIps.length === 0 ? (
              <p className="text-[11px] text-slate-500 text-center py-3">لا توجد عناوين IP محظورة حالياً ✅</p>
            ) : (
              <>
                {data.security.blockedIps.map((ip) => (
                  <div
                    key={ip}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs"
                  >
                    <span className="font-mono text-rose-300 font-bold">{ip}</span>
                    <button
                      onClick={() => handleUnblockIp(ip)}
                      className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Unlock className="w-3 h-3" />
                      فك الحظر
                    </button>
                  </div>
                ))}
                {data.security.activeFailIps.map((rec) => (
                  <div
                    key={rec.ip}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs"
                  >
                    <div>
                      <span className="font-mono text-amber-300 font-bold">{rec.ip}</span>
                      <span className="text-[10px] text-slate-400 mr-2">
                        ({rec.attempts} محاولات • {rec.expiresInMin} د)
                      </span>
                    </div>
                    <button
                      onClick={() => handleUnblockIp(rec.ip)}
                      className="text-[11px] text-slate-300 hover:text-white cursor-pointer"
                    >
                      تصفير
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Automated Database Backups Monitor */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              النسخ الاحتياطي التلقائي لقاعدة البيانات ({data.backups.directory})
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                data.backups.fresh
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              }`}
            >
              {data.backups.fresh ? "✅ محدّث خلال 48 ساعة" : "⚠️ لم يتم العثور على نسخة حديثة"}
            </span>
          </div>

          {data.backups.list.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-950/50 border border-slate-800 text-center space-y-1.5">
              <p className="text-xs font-bold text-slate-300">لا توجد نسخ احتياطية مسجلة في المجلد بعد</p>
              <p className="text-[11px] text-slate-500">
                قم بتشغيل سكريبت التحصين <span className="font-mono text-indigo-400">scripts/harden_server.sh</span> على السيرفر لتفعيل النسخ الاحتياطي اليومي تلقائياً.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800">
                    <th className="py-2 px-3">اسم ملف النسخة</th>
                    <th className="py-2 px-3">الحجم</th>
                    <th className="py-2 px-3">تاريخ الإنشاء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.backups.list.map((b) => (
                    <tr key={b.name} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-mono text-emerald-300">{b.name}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-300">{b.sizeMb} MB</td>
                      <td className="py-2.5 px-3 font-mono text-slate-400" dir="ltr">
                        {new Date(b.createdAt).toLocaleString("en-GB")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Live Blocked Attacks & Security Events Feed */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-200 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            سجل الهجمات ومحاولات الاختراق المحظورة المباشر (آخر 50 حدثاً)
          </h3>
          {data.security.recentEvents.length > 0 && (
            <button
              onClick={handleClearEvents}
              disabled={actionBusy}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              مسح السجل
            </button>
          )}
        </div>

        {data.security.recentEvents.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-950/40 border border-slate-800/70 text-center space-y-1">
            <ShieldCheck className="w-9 h-9 text-emerald-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-200">الوضع آمن تماماً — لم تُسجّل أي محاولات اختراق منذ تشغيل السيرفر</p>
            <p className="text-[11px] text-slate-500">سيظهر هنا فوراً أي محاولة فحص ثغرات Vite أو PHP أو دخول فاشل مع إمكانية حظر الـ IP بنقرة واحدة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 bg-slate-950/40">
                  <th className="py-2.5 px-3">النوع</th>
                  <th className="py-2.5 px-3">عنوان IP</th>
                  <th className="py-2.5 px-3">المسار المستهدف</th>
                  <th className="py-2.5 px-3">التفاصيل</th>
                  <th className="py-2.5 px-3">الوقت</th>
                  <th className="py-2.5 px-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.security.recentEvents.map((ev) => {
                  const alreadyBlocked = data.security.blockedIps.includes(ev.ip);
                  return (
                    <tr key={ev.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 whitespace-nowrap">{renderEventBadge(ev.type)}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-200">{ev.ip}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 max-w-[220px] truncate" dir="ltr" title={ev.path}>
                        {ev.path}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">{ev.detail}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap" dir="ltr">
                        {new Date(ev.timestamp).toLocaleTimeString("en-GB")}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {alreadyBlocked ? (
                          <button
                            onClick={() => handleUnblockIp(ev.ip)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-[10px] font-bold cursor-pointer"
                          >
                            فك الحظر
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBlockIp(ev.ip)}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-600 hover:text-white text-[10px] font-bold cursor-pointer"
                          >
                            حظر IP
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
