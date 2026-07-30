"use client";

import { useRef, useEffect } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { Briefcase, Building2, Users, TrendingUp } from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const stats = [
  {
    icon: Briefcase,
    target: 50000,
    suffix: "+",
    label: "Live Opportunities",
    description: "Jobs, internships, and freelance gigs indexed daily",
  },
  {
    icon: Building2,
    target: 12000,
    suffix: "+",
    label: "Companies Tracked",
    description: "From startups to Fortune 500 enterprises",
  },
  {
    icon: Users,
    target: 100000,
    suffix: "+",
    label: "Active Users",
    description: "Growing by 300% month over month",
  },
  {
    icon: TrendingUp,
    target: 95,
    suffix: "%",
    label: "Match Accuracy",
    description: "AI-powered matching you can rely on",
  },
];

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (value) => Math.round(value).toLocaleString());

  useEffect(() => {
    if (inView) {
      const controls = animate(count, target, {
        duration: 2,
        ease: "easeOut",
      });
      return controls.stop;
    }
  }, [inView, count, target]);

  return (
    <span ref={ref}>
      <motion.span className="text-3xl font-bold tracking-tight gradient-text">
        {rounded}
      </motion.span>
      <span className="text-lg gradient-text">{suffix}</span>
    </span>
  );
}

export function StatsCounter() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-500/5 to-background" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeInUp}
              className="group relative rounded-2xl border border-border/50 bg-card/50 p-6 text-center transition-all duration-300 hover:border-indigo-500/20 hover:bg-card/80"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20 group-hover:ring-indigo-500/30 transition-all">
                <stat.icon className="h-6 w-6 text-indigo-400" />
              </div>
              <div className="flex items-baseline justify-center gap-0.5">
                <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              </div>
              <div className="mt-1.5 text-sm font-medium text-foreground">
                {stat.label}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
