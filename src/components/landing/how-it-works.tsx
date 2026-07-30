"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Search, UserCheck, Brain, Briefcase, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const steps = [
  {
    icon: UserCheck,
    title: "Create Your Profile",
    description:
      "Sign up in seconds. Tell us about your skills, experience, and career preferences — or just upload your resume and let AI do the rest.",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    icon: Search,
    title: "AI Scans the Market",
    description:
      "Our engine continuously indexes millions of opportunities from every major source — job boards, ATS platforms, and company career pages.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: Brain,
    title: "Smart Matching",
    description:
      "Our AI calculates a precise match score based on your skills, experience, education, interests, and location preferences.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Briefcase,
    title: "Land Your Dream Role",
    description:
      "Apply with confidence. Track your applications, identify skill gaps, and get personalized learning recommendations.",
    gradient: "from-amber-500 to-orange-500",
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" ref={ref} className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-500/3 to-background" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-400 mb-4">
            <Sparkles className="h-3 w-3" />
            Simple Process
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Four simple steps to your next opportunity. No more hopping between
            tabs, no more manual searching.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16 relative"
        >
          {/* Connection line */}
          <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-indigo-500/50 via-purple-500/50 to-transparent hidden md:block" />

          <div className="space-y-12 md:space-y-0">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                variants={fadeInUp}
                className="relative md:flex md:items-start md:gap-8 md:pb-16"
              >
                {/* Step number + icon */}
                <div className="flex items-center gap-4 md:flex-col md:items-center">
                  <div
                    className={`relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${step.gradient} shadow-xl shadow-black/10 ring-4 ring-background`}
                  >
                    <step.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="md:hidden">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Step {index + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                  </div>
                </div>

                {/* Content */}
                <div className="mt-4 md:mt-0 md:pt-3 flex-1">
                  <div className="hidden md:block">
                    <span className="text-xs font-medium text-muted-foreground">
                      Step {index + 1}
                    </span>
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:max-w-xl">
                    {step.description}
                  </p>
                </div>

                {/* Connection dot for mobile */}
                {index < steps.length - 1 && (
                  <div className="md:hidden absolute -bottom-6 left-8 h-6 w-px bg-gradient-to-b from-border to-transparent" />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 text-center"
        >
          <Button size="lg" className="rounded-xl text-base px-8 h-12 group" asChild>
            <a href="/sign-up">
              Start Your Journey
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
