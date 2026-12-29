"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageSquareQuote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    name: "Nadia Rahman",
    role: "Household Customer",
    quote:
      "Scheduling a weekend pickup takes less than two minutes. I love seeing the exact recycled weight breakdown after every collection.",
  },
  {
    name: "Tariq Mahmud",
    role: "Cafe & Bakery Owner",
    quote:
      "EcoPulse handles our cardboard and glass bottles reliably every week. Transparent per-kg billing makes accounting effortless.",
  },
  {
    name: "Farhana Karim",
    role: "Office Operations Lead",
    quote:
      "Their e-waste and paper collection helped our 60-person office cut landfill waste by more than half in three months.",
  },
];

const FAQS = [
  {
    question: "How is the final collection fee calculated?",
    answer:
      "You see an estimated fee when submitting your request based on your estimated weight. After collection, the assigned operator records the actual verified weight, and the backend calculates the final fee using the saved per-kg price.",
  },
  {
    question: "Can I cancel a pickup request after submitting?",
    answer:
      "Yes. You can cancel a request directly from your Customer Dashboard while its status is REQUESTED, APPROVED, or SCHEDULED. Once waste collection starts, cancellation is disabled.",
  },
  {
    question: "When do I pay for the waste collection?",
    answer:
      "Payment is requested only after the operator collects the waste and records the actual weight (status: AWAITING_PAYMENT), ensuring you only pay for the exact collected amount.",
  },
  {
    question: "How do I know my waste was actually recycled?",
    answer:
      "After payment, operators record the exact recyclable and non-recyclable quantities along with the partner recycling center. This summary appears directly in your Request Details page.",
  },
];

export function CommunityFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="border-t border-border/60 bg-muted/30 py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                <MessageSquareQuote className="h-3.5 w-3.5" />
                Community Trust
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                Trusted by Households &amp; Local Businesses
              </h2>
            </div>

            <div className="space-y-4">
              {TESTIMONIALS.map((item, idx) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                >
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-current"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      {item.name}
                    </span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">{item.role}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div>
              <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                Frequently Asked Questions
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                Everything You Need to Know
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openIndex === index;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-accent/50"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                          isOpen && "rotate-180 text-emerald-600"
                        )}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-border/60 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
