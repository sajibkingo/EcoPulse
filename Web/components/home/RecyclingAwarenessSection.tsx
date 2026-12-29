"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Globe2, Lightbulb, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

const AWARENESS_TIPS = [
  {
    icon: Lightbulb,
    title: "Rinse Before Recycling",
    description:
      "A quick rinse on plastic bottles and glass jars prevents food residue from contaminating an entire batch of recyclables.",
  },
  {
    icon: Sprout,
    title: "Keep Paper & Cardboard Dry",
    description:
      "Wet or oil-stained cardboard loses fiber strength. Flatten dry boxes and keep them separate from organic waste.",
  },
  {
    icon: Globe2,
    title: "Isolate E-Waste Safely",
    description:
      "Batteries, cables, and circuit boards contain heavy metals. Always schedule dedicated E-Waste collection instead of landfilling.",
  },
];

export function RecyclingAwarenessSection() {
  return (
    <section className="relative overflow-hidden bg-emerald-950 py-16 text-white lg:py-20">
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="space-y-5 lg:col-span-5"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700 bg-emerald-900/60 px-3 py-1 text-xs font-semibold text-emerald-300">
              Recycling Awareness
            </span>
            <h2 className="text-3xl leading-tight font-bold sm:text-4xl">
              Proper Sorting Doubles Material Recovery
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/80 sm:text-base">
              Up to 60% of urban household waste can be recycled or composted
              when separated cleanly at the source. Small habits at home create
              a measurable drop in landfill methane emissions.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-emerald-800 bg-emerald-900/40 p-4">
                <p className="font-mono text-2xl font-bold text-emerald-400">
                  75%
                </p>
                <p className="mt-1 text-xs text-emerald-100/75">
                  Energy saved recycling aluminum vs. virgin ore
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-800 bg-emerald-900/40 p-4">
                <p className="font-mono text-2xl font-bold text-emerald-400">
                  17 Trees
                </p>
                <p className="mt-1 text-xs text-emerald-100/75">
                  Preserved per ton of recycled paper &amp; cardboard
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Button
                className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
                render={<Link href="/waste-categories" />}
              >
                Explore Sorting Guidelines
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </motion.div>

          <div className="space-y-4 lg:col-span-7">
            {AWARENESS_TIPS.map((tip, index) => {
              const Icon = tip.icon;
              return (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="flex items-start gap-4 rounded-2xl border border-emerald-800/80 bg-emerald-900/40 p-5 backdrop-blur-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {tip.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-emerald-100/75">
                      {tip.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
