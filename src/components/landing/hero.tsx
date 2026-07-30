"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight, Sparkles, TrendingUp, Briefcase, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeInUp, staggerContainerSlow } from "@/lib/animations";
import { cn } from "@/lib/utils";

const trendingSearches = [
  "Remote React Developer",
  "AI/ML Internship",
  "Entry Level Product Manager",
  "Cybersecurity Freshers",
];

const stats = [
  { icon: Briefcase, value: "50K+", label: "Live Opportunities" },
  { icon: Building2, value: "12K+", label: "Companies" },
  { icon: TrendingUp, value: "95%", label: "Match Accuracy" },
];

export function Hero() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Aurora Background */}
      <div className="absolute inset-0 aurora-bg" />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Particles */}
      <div className="absolute inset-0 particles-bg" />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <motion.div
          variants={staggerContainerSlow}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-4xl text-center"
        >
          {/* Badge */}
          <motion.div variants={fadeInUp} className="mb-6 inline-flex items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-400">
              <Sparkles className="h-3 w-3" />
              AI-Powered Career Platform
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeInUp}
            className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl"
          >
            Stop Searching.{" "}
            <span className="gradient-text">Start Matching.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeInUp}
            className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl max-w-2xl mx-auto"
          >
            Job Scout AI aggregates millions of opportunities from every corner of the internet
            and uses artificial intelligence to find the ones perfectly matched to{" "}
            <span className="text-foreground font-medium">you</span>.
          </motion.p>

          {/* Search Bar */}
          <motion.div variants={fadeInUp} className="mt-10 mx-auto max-w-2xl">
            <div className="glass-card rounded-2xl p-1.5 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 pl-4">
                <Search className="h-5 w-5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  placeholder="Search any job, skill, or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60 py-3"
                />
              </div>
              <Button size="lg" className="rounded-xl px-6 gap-2 group">
                Search
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>

            {/* Trending Searches */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium">Trending:</span>
              {trendingSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setSearchQuery(term)}
                  className="rounded-full border border-border/50 px-3 py-1 transition-colors hover:border-indigo-500/30 hover:text-indigo-400"
                >
                  {term}
                </button>
              ))}
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeInUp}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" className="rounded-xl text-base px-8 h-12 w-full sm:w-auto group" asChild>
              <a href="/sign-up">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-xl text-base px-8 h-12 w-full sm:w-auto"
              asChild
            >
              <a href="#how-it-works">See How It Works</a>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={fadeInUp}
            className="mt-16 grid grid-cols-3 gap-8 mx-auto max-w-lg"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="mx-auto mb-2 h-5 w-5 text-indigo-400" />
                <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
}
