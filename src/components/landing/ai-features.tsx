"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Sparkles,
  FileText,
  Brain,
  Route,
  MessageSquare,
  BarChart3,
  Lightbulb,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const aiFeatures = [
  {
    icon: FileText,
    title: "Resume Intelligence",
    description:
      "Upload your resume and our AI extracts your skills, experience, and education automatically. No more manual data entry.",
    badge: "Smart Parsing",
  },
  {
    icon: Brain,
    title: "Match Engine",
    description:
      "Get a detailed match breakdown across 5 dimensions: skills, experience, education, interests, and location.",
    badge: "AI Powered",
  },
  {
    icon: Route,
    title: "Skill Gap Roadmap",
    description:
      "Our AI identifies exactly what skills you're missing for your target roles and builds a personalized learning plan.",
    badge: "Personalized",
  },
  {
    icon: MessageSquare,
    title: "AI Search Assistant",
    description:
      "Ask in plain English. 'Find remote AI internships paying above ₹15,000' — our AI understands and delivers.",
    badge: "NLP",
  },
  {
    icon: Lightbulb,
    title: "Smart Recommendations",
    description:
      "Get personalized job recommendations ranked by match score. Discover opportunities you didn't know existed.",
    badge: "Curated",
  },
  {
    icon: BarChart3,
    title: "Market Insights",
    description:
      "See salary trends, in-demand skills, and hiring patterns for any role, location, or industry.",
    badge: "Analytics",
  },
];

export function AiFeatures() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="ai-features" ref={ref} className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-purple-500/3 to-background" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/20 bg-purple-500/10 px-3.5 py-1 text-xs font-medium text-purple-400 mb-4">
            <Sparkles className="h-3 w-3" />
            AI-Powered
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Intelligence that gives you the{" "}
            <span className="gradient-text">competitive edge</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Our AI doesn&apos;t just search — it understands, analyzes, and
            recommends. Like having a career coach on autopilot.
          </p>
        </motion.div>

        {/* AI Features Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {aiFeatures.map((feature) => (
            <motion.div key={feature.title} variants={fadeInUp}>
              <Card className="group relative h-full overflow-hidden border-border/50 bg-card/50 p-6 transition-all duration-300 hover:border-purple-500/20 hover:bg-card/80 hover:shadow-xl hover:shadow-purple-500/5">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/0 via-purple-500/0 to-fuchsia-500/0 opacity-0 blur-xl transition-all duration-500 group-hover:from-purple-500/10 group-hover:via-purple-500/5 group-hover:to-fuchsia-500/10 group-hover:opacity-100" />
                <div className="relative">
                  <Badge
                    variant="secondary"
                    className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/20"
                  >
                    {feature.badge}
                  </Badge>
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 shadow-lg">
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="mb-4 text-sm text-muted-foreground">
            Ready to experience the power of AI-driven job matching?
          </p>
          <Button size="lg" className="rounded-xl text-base px-8 h-12 group" asChild>
            <a href="/sign-up">
              Try AI Matching Free
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
