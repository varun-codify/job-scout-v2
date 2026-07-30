"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, ArrowRight, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Cta() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="relative py-24 overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-fuchsia-500/10" />
      <div className="absolute inset-0 aurora-bg opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 p-8 sm:p-12 lg:p-16 text-center"
        >
          {/* Glow Effects */}
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/20">
              <Rocket className="h-8 w-8 text-white" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Ready to{" "}
              <span className="gradient-text">transform your job search</span>?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Join thousands of users who have already discovered the power of
              AI-driven career matching. Your next opportunity is waiting.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="rounded-xl text-base px-10 h-14 group relative overflow-hidden" asChild>
                <a href="/sign-up">
                  <span className="relative z-10 flex items-center gap-2">
                    Get Started Free
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl text-base px-10 h-14 border-indigo-500/20 hover:bg-indigo-500/10"
                asChild
              >
                <a href="#features">Explore Features</a>
              </Button>
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              No credit card required. Free forever for students and early adopters.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
