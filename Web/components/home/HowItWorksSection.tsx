"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Recycle,
  Truck,
} from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: ClipboardList,
    title: "Submit a Collection Request",
    description:
      "Select waste categories, enter estimated weights, choose your service area, and pick a preferred time slot.",
  },
  {
    step: "02",
    icon: CheckCircle2,
    title: "Admin Approves & Assigns",
    description:
      "Our operations team reviews your request, approves it, and assigns a verified field operator in your area.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Operator Collects the Waste",
    description:
      "The operator confirms your pickup schedule, collects the waste, and records the actual verified weight.",
  },
  {
    step: "04",
    icon: CreditCard,
    title: "Customer Pays Collection Fee",
    description:
      "The final fee is calculated automatically from actual weight and saved rates, then paid securely online.",
  },
  {
    step: "05",
    icon: Recycle,
    title: "Waste Is Sorted & Recycled",
    description:
      "Collected materials are sorted into recyclable and non-recyclable streams and sent to partner recycling centers.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
          How It Works
        </span>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          From Doorstep Request to Verified Recycling
        </h2>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          Five transparent stages keep customers, operators, and recycling
          centers aligned at every step.
        </p>
      </div>

      <div className="relative mt-14">
        <div className="pointer-events-none absolute top-11 right-8 left-8 hidden h-0.5 bg-gradient-to-r from-emerald-500/20 via-emerald-500/60 to-emerald-500/20 lg:block" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                className="relative flex flex-col items-start rounded-2xl border border-border bg-card p-5 shadow-xs lg:items-center lg:text-center"
              >
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-4 font-mono text-xs font-bold text-emerald-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
