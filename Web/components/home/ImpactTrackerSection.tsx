"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Leaf, Trees, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ImpactTrackerSection() {
  const [monthlyKg, setMonthlyKg] = useState(25);

  const co2SavedKg = (monthlyKg * 2.1).toFixed(1);
  const landfillDivertedKg = (monthlyKg * 12).toFixed(0);
  const energySavedKwh = (monthlyKg * 3.8).toFixed(0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-50 via-card to-teal-50/60 p-6 shadow-sm sm:p-10 dark:from-emerald-950/30 dark:via-card dark:to-teal-950/20"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-600 uppercase">
              <BarChart3 className="h-3.5 w-3.5" />
              Impact Estimator
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              See What Your Monthly Recycling Achieves
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Adjust your estimated monthly recyclable waste below to preview
              the environmental footprint you save over a year with EcoPulse.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <span>Monthly Recyclable Waste</span>
                <span className="rounded-lg bg-emerald-600 px-3 py-1 font-mono text-sm font-bold text-white">
                  {monthlyKg} kg / month
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={monthlyKg}
                onChange={(e) => setMonthlyKg(Number(e.target.value))}
                aria-label="Monthly recyclable waste in kilograms"
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-emerald-200 accent-emerald-600 dark:bg-emerald-900"
              />
              <div className="flex justify-between font-mono text-xs text-muted-foreground">
                <span>5 kg</span>
                <span>100 kg</span>
                <span>200 kg</span>
              </div>
            </div>

            <div className="pt-2">
              <Button
                className="bg-emerald-600 text-white hover:bg-emerald-700"
                render={<Link href="/dashboard/request-pickup" />}
              >
                Start Recycling Today
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <Leaf className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-2xl font-bold text-foreground">
                {co2SavedKg} kg
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                CO₂ Emissions Prevented / mo
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
                <Trees className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-2xl font-bold text-foreground">
                {landfillDivertedKg} kg
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Diverted from Landfill / yr
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                <Zap className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-2xl font-bold text-foreground">
                {energySavedKwh} kWh
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Clean Energy Equivalent / mo
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
