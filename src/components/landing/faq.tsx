"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, ChevronDown, Search, Brain, BarChart3, Upload, Bell, Building2 } from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const faqs = [
  {
    icon: Search,
    question: "How is Job Scout AI different from LinkedIn or Indeed?",
    answer:
      "Job Scout AI is not just a job board — it's an intelligent career platform. While LinkedIn and Indeed show you listings, we analyze your entire profile (skills, experience, education, interests) and calculate a precise match score for every opportunity. We also provide skill gap analysis, learning roadmaps, and company intelligence — things no traditional job board offers.",
  },
  {
    icon: Brain,
    question: "How does the AI matching work?",
    answer:
      "Our AI analyzes your resume, skills, and preferences across 5 dimensions: skill match (30%), experience fit (20%), education alignment (15%), interest compatibility (20%), and location preferences (15%). Each dimension is scored 0-100, and the overall match score is a weighted average. This gives you a transparent, data-driven view of how well you fit each role.",
  },
  {
    icon: Upload,
    question: "Do I need to fill out a profile manually?",
    answer:
      "Not at all! Upload your resume (PDF or DOCX) and our AI will automatically extract your skills, education, experience, and projects. You can review and edit the extracted information anytime. It takes less than 2 minutes to get started.",
  },
  {
    icon: BarChart3,
    question: "What is the skill gap analysis?",
    answer:
      "The skill gap analysis compares your current skills against the requirements of your target roles. It shows you exactly which skills you're missing, prioritized by how important they are for your desired career path. For each missing skill, we provide learning resources — free courses, tutorials, and documentation — with estimated learning time.",
  },
  {
    icon: Bell,
    question: "Will I get notified about new opportunities?",
    answer:
      "Yes! Set your preferences once and we'll send you real-time alerts when new opportunities matching your profile are posted. You can control the frequency and types of notifications (email, in-app, or both).",
  },
  {
    icon: Building2,
    question: "What is Company Intelligence?",
    answer:
      "Company Intelligence gives you detailed profiles for every company on our platform — hiring trends, funding status, company size, industry, culture insights, salary benchmarks, and growth trajectory. This helps you make informed decisions about which companies to apply to and prepare for interviews.",
  },
  {
    icon: Search,
    question: "Can I search for opportunities in natural language?",
    answer:
      "Absolutely! Our AI Search Assistant understands natural language queries. You can type things like 'find remote AI internships paying above ₹15,000' or 'React developer jobs in Bangalore for freshers' and get highly relevant results instantly.",
  },
];

export function Faq() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="faq" ref={ref} className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-500/3 to-background" />
      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-400 mb-4">
            <Sparkles className="h-3 w-3" />
            FAQ
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Got questions? <span className="gradient-text">We&apos;ve got answers</span>
          </h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-12 space-y-3"
        >
          {faqs.map((faq, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl border border-border/50 bg-card/50 p-5 transition-all duration-300 hover:border-indigo-500/20 hover:bg-card/80 [&::-webkit-details-marker]:hidden">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
                    <faq.icon className="h-5 w-5 text-indigo-400" />
                  </div>
                  <span className="flex-1 text-left text-sm font-medium">
                    {faq.question}
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="px-4 py-4 pl-[4.25rem]">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </div>
              </details>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
