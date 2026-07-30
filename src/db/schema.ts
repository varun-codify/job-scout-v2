import {
  pgTable,
  text,
  integer,
  decimal,
  boolean,
  timestamp,
  uuid,
  primaryKey,
  jsonb,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ═══════════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════════

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkId: text("clerk_id").unique().notNull(),
  email: text("email").unique().notNull(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  role: text("role").default("user").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Note: savedJobs.userId stores Clerk text IDs, not a FK to users.id
// The relation below enables Drizzle query building but any JOIN through it
// would fail at runtime due to type mismatch (text vs uuid).
// Use savedJobs directly with auth().userId for queries.
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles),
  applications: many(applications),
  savedJobs: many(savedJobs),
  resumes: many(resumes),
  recommendations: many(recommendations),
}));

// ═══════════════════════════════════════════════════════════════
// PROFILES
// ═══════════════════════════════════════════════════════════════

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    headline: text("headline"),
    education: text("education"),
    field: text("field"),
    graduationYear: integer("graduation_year"),
    experienceYears: integer("experience_years").default(0),
    bio: text("bio"),
    githubUrl: text("github_url"),
    linkedinUrl: text("linkedin_url"),
    portfolioUrl: text("portfolio_url"),
    phone: text("phone"),
    location: text("location"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [unique().on(t.userId)]
);

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

// ═══════════════════════════════════════════════════════════════
// COMPANIES
// ═══════════════════════════════════════════════════════════════

export const companies = pgTable("companies", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logo: text("logo"),
  domain: text("domain"),
  description: text("description").notNull(),
  longDescription: text("long_description"),
  industry: text("industry").notNull(),
  size: text("size"),
  headquarters: text("headquarters"),
  founded: integer("founded"),
  funding: text("funding"),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  hiringTrend: text("hiring_trend", {
    enum: ["rapidly_growing", "growing", "stable", "declining"],
  })
    .notNull()
    .default("stable"),
  benefits: text("benefits").array(),
  culture: text("culture").array(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const companiesRelations = relations(companies, ({ many }) => ({
  opportunities: many(opportunities),
}));

// ═══════════════════════════════════════════════════════════════
// SKILLS
// ═══════════════════════════════════════════════════════════════

export const skills = pgTable("skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
});

export const skillsRelations = relations(skills, ({ many }) => ({
  opportunities: many(opportunitySkills),
}));

// ═══════════════════════════════════════════════════════════════
// OPPORTUNITIES
// ═══════════════════════════════════════════════════════════════

export const opportunities = pgTable("opportunities", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  location: text("location").notNull(),
  locationType: text("location_type", {
    enum: ["remote", "hybrid", "onsite"],
  })
    .notNull()
    .default("remote"),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  salaryText: text("salary_text"),
  type: text("type", {
    enum: ["full-time", "internship", "freelance", "contract"],
  })
    .notNull()
    .default("full-time"),
  experienceMin: integer("experience_min"),
  experienceMax: integer("experience_max"),
  experienceText: text("experience_text"),
  description: text("description").notNull(),
  industry: text("industry").notNull(),
  featured: boolean("featured").notNull().default(false),
  status: text("status", { enum: ["active", "closed", "draft"] })
    .notNull()
    .default("active"),
  postedAt: timestamp("posted_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const opportunitiesRelations = relations(
  opportunities,
  ({ one, many }) => ({
    company: one(companies, {
      fields: [opportunities.companyId],
      references: [companies.id],
    }),
    skills: many(opportunitySkills),
    savedBy: many(savedJobs),
    applications: many(applications),
    recommendations: many(recommendations),
  })
);

// ═══════════════════════════════════════════════════════════════
// OPPORTUNITY SKILLS (junction)
// ═══════════════════════════════════════════════════════════════

export const opportunitySkills = pgTable(
  "opportunity_skills",
  {
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => opportunities.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.opportunityId, t.skillId] })]
);

export const opportunitySkillsRelations = relations(
  opportunitySkills,
  ({ one }) => ({
    opportunity: one(opportunities, {
      fields: [opportunitySkills.opportunityId],
      references: [opportunities.id],
    }),
    skill: one(skills, {
      fields: [opportunitySkills.skillId],
      references: [skills.id],
    }),
  })
);

// ═══════════════════════════════════════════════════════════════
// SAVED JOBS
// ═══════════════════════════════════════════════════════════════

export const savedJobs = pgTable("saved_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  opportunityId: uuid("opportunity_id")
    .notNull()
    .references(() => opportunities.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const savedJobsRelations = relations(savedJobs, ({ one }) => ({
  opportunity: one(opportunities, {
    fields: [savedJobs.opportunityId],
    references: [opportunities.id],
  }),
}));

// ═══════════════════════════════════════════════════════════════
// APPLICATIONS
// ═══════════════════════════════════════════════════════════════

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => opportunities.id, { onDelete: "cascade" }),
    status: text("status").default("saved").notNull(),
    appliedAt: timestamp("applied_at", { withTimezone: true }),
    notes: text("notes"),
    salaryOffered: integer("salary_offered"),
    interviewDate: timestamp("interview_date", { withTimezone: true }),
    feedback: text("feedback"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    unique().on(t.userId, t.opportunityId),
    index("idx_applications_user").on(t.userId),
    index("idx_applications_status").on(t.status),
  ]
);

export const applicationsRelations = relations(applications, ({ one }) => ({
  user: one(users, {
    fields: [applications.userId],
    references: [users.id],
  }),
  opportunity: one(opportunities, {
    fields: [applications.opportunityId],
    references: [opportunities.id],
  }),
}));

// ═══════════════════════════════════════════════════════════════
// RESUMES
// ═══════════════════════════════════════════════════════════════

export const resumes = pgTable("resumes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size"),
  parsedText: text("parsed_text"),
  educationRaw: text("education_raw"),
  experienceRaw: text("experience_raw"),
  projectsRaw: text("projects_raw"),
  skillsRaw: text("skills_raw").array(),
  status: text("status").default("processing").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const resumesRelations = relations(resumes, ({ one }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
}));

// ═══════════════════════════════════════════════════════════════
// RECOMMENDATIONS (match results)
// ═══════════════════════════════════════════════════════════════

export const recommendations = pgTable(
  "recommendations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    opportunityId: uuid("opportunity_id")
      .notNull()
      .references(() => opportunities.id, { onDelete: "cascade" }),
    overallScore: integer("overall_score").notNull(),
    skillScore: integer("skill_score"),
    experienceScore: integer("experience_score"),
    educationScore: integer("education_score"),
    locationScore: integer("location_score"),
    interestScore: integer("interest_score"),
    missingSkills: text("missing_skills").array().default([]),
    matchingSkills: text("matching_skills").array().default([]),
    reasons: text("reasons").array().default([]),
    learningRoadmap: jsonb("learning_roadmap"),
    eligibility: text("eligibility"),
    calculatedAt: timestamp("calculated_at", { withTimezone: true }).defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    unique().on(t.userId, t.opportunityId),
    index("idx_rec_user").on(t.userId),
    index("idx_rec_score").on(t.overallScore),
    index("idx_rec_user_score").on(t.userId, t.overallScore),
  ]
);

export const recommendationsRelations = relations(
  recommendations,
  ({ one }) => ({
    user: one(users, {
      fields: [recommendations.userId],
      references: [users.id],
    }),
    opportunity: one(opportunities, {
      fields: [recommendations.opportunityId],
      references: [opportunities.id],
    }),
  })
);
