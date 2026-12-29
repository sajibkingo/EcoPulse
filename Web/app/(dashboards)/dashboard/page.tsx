"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  PlusCircle,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import {
  REQUEST_STATUS_STYLES,
  formatCurrency,
  formatDate,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface CustomerStats {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
  totalAmountPaid: number;
}

interface RecentRequest {
  _id: string;
  requestNumber: string;
  areaName: string;
  preferredDate: string;
  estimatedFee: number;
  finalFee: number;
  status: string;
  createdAt: string;
}

interface StatusItem {
  status: string;
  count: number;
}

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [recentRequests, setRecentRequests] = useState<RecentRequest[]>([]);
  const [statusOverview, setStatusOverview] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{
          stats: CustomerStats;
          recentRequests: RecentRequest[];
          statusOverview: StatusItem[];
        }>("/requests/my-stats");
        setStats(res.stats);
        setRecentRequests(res.recentRequests || []);
        setStatusOverview(res.statusOverview || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard overview."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadStats();
  }, []);

  const statCards = [
    {
      label: "Total Requests",
      value: stats?.totalRequests ?? 0,
      icon: ClipboardList,
      tone: "bg-emerald-500/10 text-emerald-600",
    },
    {
      label: "Pending Requests",
      value: stats?.pendingRequests ?? 0,
      icon: Clock,
      tone: "bg-amber-500/10 text-amber-600",
    },
    {
      label: "Scheduled Pickups",
      value: stats?.scheduledPickups ?? 0,
      icon: CalendarClock,
      tone: "bg-sky-500/10 text-sky-600",
    },
    {
      label: "Completed Collections",
      value: stats?.completedCollections ?? 0,
      icon: CheckCircle2,
      tone: "bg-teal-500/10 text-teal-600",
    },
    {
      label: "Total Waste Collected",
      value: `${stats?.totalWasteCollected ?? 0} kg`,
      icon: Scale,
      tone: "bg-indigo-500/10 text-indigo-600",
    },
    {
      label: "Total Amount Paid",
      value: formatCurrency(stats?.totalAmountPaid ?? 0),
      icon: CreditCard,
      tone: "bg-emerald-500/10 text-emerald-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your waste pickup requests, collected weight, and payment
            summary.
          </p>
        </div>

        <Button
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/dashboard/request-pickup" />}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Request Waste Pickup
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">
              Recent Collection Requests
            </h2>
            <Link
              href="/dashboard/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          ) : recentRequests.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t submitted any collection requests yet.
              </p>
              <Button
                size="sm"
                className="mt-4 bg-emerald-600 text-white hover:bg-emerald-700"
                render={<Link href="/dashboard/request-pickup" />}
              >
                Create Your First Request
              </Button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentRequests.map((req) => {
                const badge = REQUEST_STATUS_STYLES[req.status] || {
                  label: req.status,
                  className: "bg-muted text-foreground border-border",
                };
                return (
                  <Link
                    key={req._id}
                    href={`/dashboard/requests/${req._id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-accent/30"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold text-foreground">
                        {req.requestNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {req.areaName} • {formatDate(req.preferredDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-foreground">
                        {formatCurrency(
                          req.finalFee > 0 ? req.finalFee : req.estimatedFee
                        )}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-4">
          <h2 className="text-lg font-bold text-foreground">
            Request Status Overview
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Breakdown of your collection requests by stage.
          </p>

          {loading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-9 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </div>
          ) : statusOverview.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No status records available yet.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {statusOverview.map((item) => {
                const badge = REQUEST_STATUS_STYLES[item.status] || {
                  label: item.status,
                  className: "bg-muted text-foreground border-border",
                };
                return (
                  <div
                    key={item.status}
                    className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5"
                  >
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        badge.className
                      )}
                    >
                      {badge.label}
                    </span>
                    <span className="font-mono text-sm font-bold text-foreground">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
