"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Recycle,
  Scale,
  Shield,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface AdminSummary {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalRecycledWaste: number;
  totalRevenue: number;
}

interface AdminCharts {
  monthlyRequests: { month: string; requests: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  categoryDistribution: {
    category: string;
    collectedWeight: number;
    estimatedWeight: number;
  }[];
  recycledVsNonRecycled: { name: string; value: number }[];
  statusDistribution: { status: string; count: number }[];
  areaStats: { area: string; requests: number }[];
  recyclingCenters: { center: string; recycledWeight: number }[];
}

const COLORS = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
  "#6366f1",
  "#14b8a6",
  "#f43f5e",
];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [charts, setCharts] = useState<AdminCharts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{
          summary: AdminSummary;
          charts: AdminCharts;
        }>("/analytics/admin");
        setSummary(res.summary);
        setCharts(res.charts);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load admin analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadAnalytics();
  }, []);

  const cards = [
    {
      label: "Total Customers",
      value: summary?.totalCustomers ?? 0,
      icon: Users,
      tone: "bg-emerald-500/10 text-emerald-600",
    },
    {
      label: "Total Operators",
      value: summary?.totalOperators ?? 0,
      icon: Shield,
      tone: "bg-sky-500/10 text-sky-600",
    },
    {
      label: "Total Collection Requests",
      value: summary?.totalRequests ?? 0,
      icon: ClipboardList,
      tone: "bg-indigo-500/10 text-indigo-600",
    },
    {
      label: "Pending Requests",
      value: summary?.pendingRequests ?? 0,
      icon: Clock,
      tone: "bg-amber-500/10 text-amber-600",
    },
    {
      label: "Scheduled Pickups",
      value: summary?.scheduledPickups ?? 0,
      icon: CalendarClock,
      tone: "bg-blue-500/10 text-blue-600",
    },
    {
      label: "Completed Requests",
      value: summary?.completedRequests ?? 0,
      icon: CheckCircle2,
      tone: "bg-teal-500/10 text-teal-600",
    },
    {
      label: "Total Waste Collected",
      value: `${summary?.totalWasteCollected ?? 0} kg`,
      icon: Scale,
      tone: "bg-emerald-500/10 text-emerald-700",
    },
    {
      label: "Total Recycled Waste",
      value: `${summary?.totalRecycledWaste ?? 0} kg`,
      icon: Recycle,
      tone: "bg-green-500/10 text-green-600",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(summary?.totalRevenue ?? 0),
      icon: DollarSign,
      tone: "bg-emerald-500/15 text-emerald-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Admin Analytics &amp; Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time platform KPIs and MongoDB aggregation insights across all
          collections and revenues.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              {loading ? (
                <div className="space-y-3">
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-7 w-1/3 animate-pulse rounded bg-muted" />
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold text-foreground">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl",
                      card.tone
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Monthly Collection Requests
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.monthlyRequests.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No monthly request data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.monthlyRequests}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="requests"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Monthly Revenue ($)
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.monthlyRevenue.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No verified revenue data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0ea5e9"
                    fill="#0ea5e9"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Waste Category Distribution (kg)
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.categoryDistribution.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No category weight records yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="collectedWeight"
                    name="Collected (kg)"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Recycled vs Non-Recycled Waste (kg)
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.recycledVsNonRecycled.some((i) => i.value > 0) ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No recycling split records yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.recycledVsNonRecycled}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#64748b" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-bold text-foreground">
            Collection Request Status Distribution
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.statusDistribution.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No request status records yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {charts.statusDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.status}
                        fill={COLORS[idx % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Area-Wise Collection Statistics
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.areaStats?.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No area-wise collection data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.areaStats}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="area" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="requests"
                    name="Requests"
                    fill="#14b8a6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-bold text-foreground">
            Recycling Center Performance (kg)
          </h2>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : !charts?.recyclingCenters?.length ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No recycling center records yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.recyclingCenters}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="center" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="recycledWeight"
                    name="Recycled (kg)"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
