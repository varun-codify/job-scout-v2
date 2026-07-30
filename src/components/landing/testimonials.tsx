"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, Star, Quote } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Software Engineer at Google",
    avatar: "PS",
    content:
      "Job Scout AI helped me land my dream job at Google. The match score showed me exactly which skills I needed to improve, and the learning roadmap guided my preparation. I went from applying blindly to making targeted, high-quality applications.",
    rating: 5,
  },
  {
    name: "Arun Kumar",
    role: "Product Manager Intern at Microsoft",
    avatar: "AK",
    content:
      "I was applying everywhere with no response. After uploading my resume to Job Scout AI, I got matched with 12 opportunities in the first week. The AI search is incredible — I just said 'PM internships for freshers' and got perfect matches.",
    rating: 5,
  },
  {
    name: "Sarah Chen",
    role: "Data Scientist at Stripe",
    avatar: "SC",
    content:
      "The skill gap analysis alone is worth it. I discovered I was missing SQL proficiency for data science roles, took a course through the recommended resources, and three months later I had an offer. Game changer.",
    rating: 5,
  },
  {
    name: "Rahul Verma",
    role: "Full Stack Developer at Zoho",
    avatar: "RV",
    content:
      "As a fresher, I had no idea where to start. Job Scout AI not only found opportunities I was qualified for but also showed me what employers actually want. The company intelligence feature helped me ace my interviews.",
    rating: 5,
  },
];

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-indigo-500/3 to-background" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-400 mb-4">
            <Sparkles className="h-3 w-3" />
            Success Stories
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Loved by <span className="gradient-text">job seekers</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Join thousands of users who have transformed their job search with AI-powered matching.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {testimonials.map((testimonial) => (
            <motion.div key={testimonial.name} variants={fadeInUp}>
              <Card className="group relative h-full overflow-hidden border-border/50 bg-card/50 p-6 transition-all duration-300 hover:border-indigo-500/20 hover:bg-card/80 hover:shadow-xl hover:shadow-indigo-500/5">
                <Quote className="absolute top-4 right-4 h-8 w-8 text-indigo-500/10" />
                <div className="relative">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-indigo-500/20">
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-xs text-white">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">{testimonial.name}</div>
                      <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
