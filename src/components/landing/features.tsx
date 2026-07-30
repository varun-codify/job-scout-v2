"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Search,
  Brain,
  Target,
  Sparkles,
  BarChart3,
  Globe,
  Zap,
} from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const features = [
  {
    icon: Search,
    title: "Universal Search",
    description:
      "Search millions of opportunities across every major job board, ATS, and company career page — all in one place.",
    gradient: "from-blue-500 to-cyan-500",
    size: "large",
  },
  {
    icon: Brain,
    title: "AI Match Score",
    description:
      "Our AI analyzes your resume, skills, and preferences to calculate a precise match score for every opportunity.",
    gradient: "from-indigo-500 to-purple-500",
    size: "small",
  },
  {
    icon: Target,
    title: "Skill Gap Analysis",
    description:
      "Identify exactly what skills you're missing and get a personalized learning roadmap to bridge the gap.",
    gradient: "from-purple-500 to-pink-500",
    size: "small",
  },
  {
    icon: BarChart3,
    title: "Application Tracking",
    description:
      "Track every application from discovery to offer. Never lose track of where you've applied.",
    gradient: "from-amber-500 to-orange-500",
    size: "small",
  },
  {
    icon: Globe,
    title: "Company Intelligence",
    description:
      "Get detailed company profiles with hiring trends, funding status, culture insights, and more.",
    gradient: "from-green-500 to-emerald-500",
    size: "small",
  },
  {
    icon: Zap,
    title: "Real-time Alerts",
    description:
      "Get instant notifications when new opportunities matching your profile are posted.",
    gradient: "from-red-500 to-rose-500",
    size: "small",
  },
  {
    icon: Sparkles,
    title: "AI Search Assistant",
    description:
      "Ask natural language queries like 'find remote AI internships paying above ₹15,000' and get instant results.",
    gradient: "from-violet-500 to-fuchsia-500",
    size: "large",
  },
];

export function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="features" ref={ref} className="relative py-24 overflow-hidden">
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
            Powerful Features
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Everything you need to{" "}
            <span className="gradient-text">land your dream role</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From intelligent matching to skill gap analysis — we&apos;ve built the
            complete career toolkit.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={fadeInUp}
              className={`
                group relative overflow-hidden rounded-2xl border border-border/50 bg-card/50 p-6
                transition-all duration-300 hover:border-border hover:bg-card/80 hover:shadow-xl hover:shadow-black/5
                ${index === 0 ? "md:col-span-2 md:row-span-1" : ""}
                ${index === 6 ? "md:col-span-2 md:row-span-1" : ""}
              `}
            >
              {/* Gradient glow on hover */}
              <div
                className={`absolute -inset-0.5 bg-gradient-to-r ${feature.gradient} opacity-0 blur-xl transition-all duration-500 group-hover:opacity-10`}
              />
              <div className="relative">
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}
                >
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
