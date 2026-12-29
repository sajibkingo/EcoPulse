"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  Clock,
  Leaf,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const BENEFITS = [
  {
    icon: Clock,
    title: "Fast Doorstep Pickups",
    description:
      "Choose your preferred date and time slot. Assigned field operators arrive right at your doorstep.",
  },
  {
    icon: Scale,
    title: "Transparent Weight Pricing",
    description:
      "Pay only for the actual collected weight verified on-site, calculated automatically using published per-kg rates.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Sorting & Recycling",
    description:
      "Every kilogram is sorted into recyclable and non-recyclable streams with full visibility in your dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Digital Payments",
    description:
      "Complete payments only after collection and final weight verification, backed by server-side gateway checks.",
  },
  {
    icon: Leaf,
    title: "Measurable Eco Impact",
    description:
      "Track your household or business landfill diversion and see how much waste was successfully recycled.",
  },
  {
    icon: Sparkles,
    title: "AI Recycling Guidance",
    description:
      "Get instant guidance from our EcoPulse AI Assistant on sorting materials and preparing items for pickup.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="border-y border-border/60 bg-muted/35 py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Why Choose EcoPulse
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Built for Effortless, Accountable Recycling
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            We combine scheduled logistics, verified operator workflows, and
            transparent sorting so less waste ends up in landfills.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="group rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
