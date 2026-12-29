"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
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
  Inbox,
  PackageCheck,
  Scale,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface OperatorStats {
  totalAssignedRequests: number;
  newAssignedRequests: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
  totalCollectedWeight: number;
}

interface CollectionStatItem {
  status: string;
  count: number;
}

interface CategoryDistItem {
  category: string;
  actualWeight: number;
  estimatedWeight: number;
}

const CHART_COLORS = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
  "#6366f1",
  "#14b8a6",
  "#ec4899",
];

export default function OperatorDashboardPage() {
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [collectionStats, setCollectionStats] = useState<CollectionStatItem[]>(
    []
  );
  const [categoryDist, setCategoryDist] = useState<CategoryDistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{
          stats: OperatorStats;
          collectionStatistics: CollectionStatItem[];
          categoryDistribution: CategoryDistItem[];
        }>("/operator/stats");
        setStats(res.stats);
        setCollectionStats(res.collectionStatistics || []);
        setCategoryDist(res.categoryDistribution || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load operator overview."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadStats();
  }, []);

  const cards = [
    {
      label: "Total Assigned Requests",
      value: stats?.totalAssignedRequests ?? 0,
      icon: ClipboardList,
      tone: "bg-emerald-500/10 text-emerald-600",
    },
    {
      label: "New Assigned Requests",
      value: stats?.newAssignedRequests ?? 0,
      icon: Inbox,
      tone: "bg-sky-500/10 text-sky-600",
    },
    {
      label: "Scheduled Pickups",
      value: stats?.scheduledPickups ?? 0,
      icon: CalendarClock,
      tone: "bg-blue-500/10 text-blue-600",
    },
    {
      label: "Collected Requests",
      value: stats?.collectedRequests ?? 0,
      icon: PackageCheck,
      tone: "bg-indigo-500/10 text-indigo-600",
    },
    {
      label: "Completed Requests",
      value: stats?.completedRequests ?? 0,
      icon: CheckCircle2,
      tone: "bg-teal-500/10 text-teal-600",
    },
    {
      label: "Total Collected Weight",
      value: `${stats?.totalCollectedWeight ?? 0} kg`,
      icon: Scale,
      tone: "bg-amber-500/10 text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Operator Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage assigned pickups, record verified waste weights, and log
            recycling splits.
          </p>
        </div>

        <Button
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/operator/requests" />}
        >
          <Truck className="mr-2 h-4 w-4" />
          View Assigned Requests
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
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
          <h2 className="text-lg font-bold text-foreground">
            Collection Statistics by Status
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Distribution of your assigned requests across workflow stages.
          </p>

          <div className="mt-5 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : collectionStats.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No assigned requests yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={collectionStats}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-lg font-bold text-foreground">
            Waste Category Distribution (kg)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Actual collected weight across waste categories.
          </p>

          <div className="mt-5 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-muted" />
            ) : categoryDist.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No collected category data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDist}
                    dataKey="actualWeight"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {categoryDist.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
