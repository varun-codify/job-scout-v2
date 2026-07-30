# Job Scout AI — Platform Architecture v2

## Complete Redesign: Scraper-Centric → Database-Driven AI Career Platform

---

# 1. COMPLETE ARCHITECTURE

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│   Next.js 14 (App Router) + Tailwind CSS + shadcn/ui      │
│   SSR Pages | React Server Components | Client Components   │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────────┐
│                       API LAYER                              │
│   Next.js API Routes + Server Actions                       │
│   Auth: Clerk   Rate Limiting: Upstash Redis                │
└────┬──────────┬──────────┬──────────┬──────────┬───────────┘
     │          │          │          │          │
┌────▼───┐ ┌───▼────┐ ┌───▼────┐ ┌───▼────┐ ┌──▼──────────┐
│  Auth  │ │  User  │ │  Jobs  │ │  Match │ │   Resume    │
│Service │ │Service │ │Service │ │ Engine │ │  Analyzer   │
│ (Clerk)│ │        │ │        │ │        │ │             │
└────────┘ └───┬────┘ └───┬────┘ └───┬────┘ └──────┬──────┘
               │          │          │              │
┌──────────────▼──────────▼──────────▼──────────────▼───────┐
│                    DATA LAYER                              │
│   PostgreSQL (Neon Serverless)                             │
│   File Storage: Vercel Blob / Cloudflare R2                │
└───────────────────────────────────────────────────────────┘
                           ▲
┌──────────────────────────┴──────────────────────────────────┐
│                   BACKGROUND SERVICES                        │
│   Vercel Cron Jobs / Upstash QStash                         │
│   - Continuous Job Ingestion (scraper workers)              │
│   - Match Score Recalculation                               │
│   - Data Freshness Pipeline                                 │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Framework** | Next.js 14 (App Router) | SSR, Server Components, API Routes, Vercel-native |
| **Language** | TypeScript | Type safety across full stack |
| **Database** | PostgreSQL via Neon | Serverless Postgres, branching, free tier |
| **ORM** | Drizzle ORM | Lightweight, type-safe, SQL-first |
| **Auth** | Clerk | Pre-built UI, Google OAuth, sessions, user management |
| **AI/LLM** | Google Gemini API | Free tier, long context, good for text analysis |
| **Resume Parsing** | pdf-parse + mammoth + Gemini | PDF via pdf-parse, DOCX via mammoth, extraction via Gemini |
| **File Storage** | Vercel Blob | Native integration, simple uploads |
| **Rate Limiting** | Upstash Redis | Serverless Redis, works with Vercel |
| **Queue/Background** | Upstash QStash | Serverless job queue for cron and async tasks |
| **UI Components** | shadcn/ui + Tailwind | Professional, accessible, customizable |
| **Hosting** | Vercel | Free tier, serverless, zero-config deploys |
| **Scraping (BG)** | Existing scraper infra | Runs as background workers, not user-triggered |

---

# 2. DATABASE SCHEMA

## Entity Relationship Diagram

```
users ─────────┬── user_profiles
               ├── user_preferences
               ├── resumes
               │     └── resume_skills
               ├── applications
               ├── saved_jobs
               └── match_results
               
jobs ──────────┬── job_skills
               ├── match_results
               └── companies

internships ─── (same structure as jobs)

freelance_gigs ─ (same structure as jobs)

companies ───── jobs

skills ──────── job_skills
               └── resume_skills
```

## SQL Schema (PostgreSQL)

```sql
-- =============================================
-- CORE TABLES
-- =============================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id        TEXT UNIQUE NOT NULL,           -- Clerk auth ID
    email           TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    education       TEXT,                            -- "B.Tech AI & DS"
    department      TEXT,                            -- "Computer Science"
    graduation_year INTEGER,                         -- 2025
    experience_years DECIMAL(3,1) DEFAULT 0,         -- 0.0
    bio             TEXT,
    github_url      TEXT,
    linkedin_url    TEXT,
    portfolio_url   TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- =============================================
-- PREFERENCES TABLES
-- =============================================

CREATE TABLE user_preferences (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_type    TEXT[] DEFAULT '{}',           -- {'internship','full_time'}
    preferred_location  TEXT[] DEFAULT '{}',           -- {'remote','hybrid','onsite'}
    preferred_locations TEXT[] DEFAULT '{}',           -- {'Tamil Nadu','Bangalore','Remote'}
    min_stipend         INTEGER,                       -- INR per month
    min_salary_lpa      DECIMAL(4,1),                  -- LPA
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

CREATE TABLE interests (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT UNIQUE NOT NULL,                  -- 'AI/ML', 'Full Stack Dev'
    category    TEXT                                   -- 'Technical', 'Domain'
);

-- Seed interests
INSERT INTO interests (name, category) VALUES
    ('AI/ML', 'Technical'),
    ('Data Science', 'Technical'),
    ('Cybersecurity', 'Technical'),
    ('Full Stack Development', 'Technical'),
    ('Cloud Computing', 'Technical'),
    ('DevOps', 'Technical'),
    ('Mobile Development', 'Technical'),
    ('UI/UX', 'Technical'),
    ('Product Management', 'Domain'),
    ('Business Analytics', 'Domain');

CREATE TABLE user_interests (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    interest_id UUID NOT NULL REFERENCES interests(id),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, interest_id)
);

CREATE TABLE user_tech_preferences (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id    UUID NOT NULL REFERENCES skills(id),
    proficiency TEXT DEFAULT 'intermediate',           -- beginner|intermediate|advanced
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, skill_id)
);

-- =============================================
-- SKILLS TABLE
-- =============================================

CREATE TABLE skills (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT UNIQUE NOT NULL,              -- 'React', 'Node.js'
    category        TEXT,                              -- 'Frontend', 'Backend', 'DevOps'
    normalized_name TEXT UNIQUE NOT NULL               -- 'react', 'node.js'
);

-- Seed with common skills
INSERT INTO skills (name, category, normalized_name) VALUES
    ('React', 'Frontend', 'react'),
    ('Next.js', 'Frontend', 'next.js'),
    ('TypeScript', 'Languages', 'typescript'),
    ('JavaScript', 'Languages', 'javascript'),
    ('Node.js', 'Backend', 'node.js'),
    ('Python', 'Languages', 'python'),
    ('Java', 'Languages', 'java'),
    ('MongoDB', 'Database', 'mongodb'),
    ('PostgreSQL', 'Database', 'postgresql'),
    ('AWS', 'Cloud', 'aws'),
    ('Docker', 'DevOps', 'docker'),
    ('Kubernetes', 'DevOps', 'kubernetes'),
    ('TensorFlow', 'AI/ML', 'tensorflow'),
    ('PyTorch', 'AI/ML', 'pytorch'),
    ('Figma', 'Design', 'figma'),
    ('Git', 'Tools', 'git');

-- =============================================
-- JOB TABLES
-- =============================================

CREATE TABLE companies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    domain          TEXT,
    logo_url        TEXT,
    company_type    TEXT DEFAULT 'Startup',            -- MNC|Mid-size|Startup
    location        TEXT,
    description     TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(name, domain)
);

CREATE TABLE jobs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id          UUID REFERENCES companies(id),
    external_id         TEXT,                          -- Original scraper ID
    title               TEXT NOT NULL,
    description         TEXT,
    location            TEXT,
    location_type       TEXT DEFAULT 'onsite',         -- remote|hybrid|onsite
    location_tag        TEXT DEFAULT 'Other',          -- Tamil Nadu|Remote|Nearby|Other
    compensation        TEXT,                          -- "₹15,000/month" or "6 LPA"
    compensation_category TEXT DEFAULT 'Not Disclosed', -- High|Medium|Low
    min_experience      DECIMAL(3,1),                  -- Years
    experience_text     TEXT,                          -- "0-2 years"
    url                 TEXT,
    source              TEXT NOT NULL,                 -- Internshala|LinkedIn|etc.
    source_category     TEXT,                          -- Job Board|Company Website|Social
    category            TEXT NOT NULL DEFAULT 'job',   -- internship|job
    posted_date         DATE,
    scraped_at          TIMESTAMPTZ DEFAULT NOW(),
    is_active           BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE freelance_gigs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name         TEXT NOT NULL,
    title               TEXT NOT NULL,
    description         TEXT,
    budget              TEXT,                          -- "$2000-5000"
    budget_category     TEXT DEFAULT 'Not Disclosed',  -- High|Medium|Low
    project_type        TEXT DEFAULT 'One-time',       -- One-time|Long-term
    experience_level    TEXT DEFAULT 'Entry',          -- Entry|Intermediate|Expert
    location            TEXT DEFAULT 'Remote',
    location_tag        TEXT DEFAULT 'Remote',
    freelance_category  TEXT DEFAULT 'Mixed',          -- Design|Development|Mixed
    url                 TEXT,
    source              TEXT NOT NULL,
    posted_date         DATE,
    scraped_at          TIMESTAMPTZ DEFAULT NOW(),
    is_active           BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_skills (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id      UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id    UUID NOT NULL REFERENCES skills(id),
    is_required BOOLEAN DEFAULT TRUE,
    UNIQUE(job_id, skill_id)
);

CREATE TABLE gig_skills (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id      UUID NOT NULL REFERENCES freelance_gigs(id) ON DELETE CASCADE,
    skill_id    UUID NOT NULL REFERENCES skills(id),
    UNIQUE(gig_id, skill_id)
);

-- =============================================
-- RESUME TABLES
-- =============================================

CREATE TABLE resumes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_url        TEXT NOT NULL,                    -- Vercel Blob URL
    file_name       TEXT NOT NULL,
    file_type       TEXT NOT NULL,                    -- pdf|docx
    parsed_text     TEXT,                             -- Raw extracted text
    education_raw   TEXT,                             -- Raw education text
    experience_raw  TEXT,                             -- Raw experience text
    projects_raw    TEXT,                             -- Raw projects text
    status          TEXT DEFAULT 'processing',        -- processing|ready|error
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE resume_skills (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resume_id   UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    skill_id    UUID NOT NULL REFERENCES skills(id),
    context     TEXT,                                 -- Where found: "skills section", "project", etc.
    confidence  DECIMAL(3,2) DEFAULT 1.0,            -- AI confidence 0-1
    UNIQUE(resume_id, skill_id)
);

-- =============================================
-- MATCHING & TRACKING TABLES
-- =============================================

CREATE TABLE match_results (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id              UUID REFERENCES jobs(id) ON DELETE CASCADE,
    gig_id              UUID REFERENCES freelance_gigs(id) ON DELETE CASCADE,
    overall_score       INTEGER NOT NULL,              -- 0-100
    skill_score         INTEGER,                       -- 0-100
    interest_score      INTEGER,                       -- 0-100
    education_score     INTEGER,                       -- 0-100
    experience_score    INTEGER,                       -- 0-100
    location_score      INTEGER,                       -- 0-100
    missing_skills      TEXT[] DEFAULT '{}',
    reasons             TEXT[] DEFAULT '{}',            -- ["Matches React experience", ...]
    learning_roadmap    JSONB,                         -- Structured learning plan
    calculated_at       TIMESTAMPTZ DEFAULT NOW(),
    CHECK (job_id IS NOT NULL OR gig_id IS NOT NULL)
);

-- Partial unique indexes (avoids NULL ≠ NULL conflict)
CREATE UNIQUE INDEX idx_match_user_job ON match_results(user_id, job_id) WHERE job_id IS NOT NULL;
CREATE UNIQUE INDEX idx_match_user_gig ON match_results(user_id, gig_id) WHERE gig_id IS NOT NULL;

CREATE TABLE applications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id          UUID REFERENCES jobs(id),
    gig_id          UUID REFERENCES freelance_gigs(id),
    status          TEXT DEFAULT 'Not Applied',       -- Not Applied|Applied|Interview|Rejected|Offer
    applied_at      TIMESTAMPTZ,
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE saved_jobs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id      UUID REFERENCES jobs(id),
    gig_id      UUID REFERENCES freelance_gigs(id),
    saved_at    TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, job_id),
    UNIQUE(user_id, gig_id)
);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX idx_jobs_location ON jobs(location_tag);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_active ON jobs(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_jobs_posted ON jobs(posted_date DESC);
CREATE INDEX idx_jobs_company ON jobs(company_id);

CREATE INDEX idx_gigs_active ON freelance_gigs(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_gigs_category ON freelance_gigs(freelance_category);

CREATE INDEX idx_match_user ON match_results(user_id);
CREATE INDEX idx_match_score ON match_results(overall_score DESC);
CREATE INDEX idx_match_job ON match_results(job_id);
CREATE INDEX idx_match_user_score ON match_results(user_id, overall_score DESC);

CREATE INDEX idx_applications_user ON applications(user_id);
CREATE INDEX idx_saved_user ON saved_jobs(user_id);
CREATE INDEX idx_resume_user ON resumes(user_id);
```

---

# 3. MATCHING ENGINE DESIGN

## Architecture

```
User Profile + Resume
        │
        ▼
┌───────────────────────────────────────────┐
│           MATCH SCORE CALCULATOR           │
│                                           │
│  ┌─────────────┐  Weight: 30%            │
│  │ Skill Match  │  (resume skills vs     │
│  │              │   job required skills)  │
│  └─────────────┘                         │
│  ┌─────────────┐  Weight: 20%            │
│  │ Interest    │  (user interests vs     │
│  │ Match       │   job category/domain)  │
│  └─────────────┘                         │
│  ┌─────────────┐  Weight: 20%            │
│  │ Experience  │  (user exp vs           │
│  │ Match       │   required exp)         │
│  └─────────────┘                         │
│  ┌─────────────┐  Weight: 15%            │
│  │ Education   │  (user edu level vs     │
│  │ Match       │   job requirements)     │
│  └─────────────┘                         │
│  ┌─────────────┐  Weight: 15%            │
│  │ Location    │  (user pref vs          │
│  │ Match       │   job location)         │
│  └─────────────┘                         │
│                                           │
│  Overall = Σ (component × weight)         │
└───────────────────────┬───────────────────┘
                        │
                        ▼
              match_results table
```

## Scoring Algorithm

```typescript
// Pseudocode — not implementation
interface MatchScores {
  overall: number;       // 0-100
  skill: number;         // 0-100
  interest: number;      // 0-100
  education: number;     // 0-100
  experience: number;    // 0-100
  location: number;      // 0-100
}

function calculateMatch(user: UserProfile, job: Job): MatchScores {
  // SKILL MATCH (30%)
  // = (matched_skills / total_required_skills) × 100
  // Fuzzy matching via skill aliases and normalized names
  const requiredSkills = getJobSkills(job.id);
  const userSkills = getUserSkills(user.id);
  const matched = requiredSkills.filter(s => userSkills.includes(s));
  const skillScore = requiredSkills.length > 0
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : 50; // neutral if no skills listed

  // INTEREST MATCH (20%)
  // Map job categories to interest domains
  // "Frontend Developer" → "Full Stack Development"
  // "ML Engineer" → "AI/ML"
  const interestScore = calculateInterestAlignment(user.interests, job);

  // EXPERIENCE MATCH (20%)
  // Perfect if user meets requirement
  // 75% if slightly under (1 year gap)
  // 25% if significantly under (2+ year gap)
  // 90% if over-qualified
  const experienceScore = calculateExperienceFit(
    user.experienceYears,
    job.minExperience
  );

  // EDUCATION MATCH (15%)
  // "B.Tech" matches "Bachelor's degree"
  // "M.Tech" matches "Master's degree"
  const educationScore = calculateEducationFit(
    user.education,
    job.educationRequirement
  );

  // LOCATION MATCH (15%)
  // 100% if matches preferred location type
  // 80% if matches specific location preference
  // 50% if neutral
  const locationScore = calculateLocationFit(
    user.preferences.preferredLocation,
    job.locationType,
    job.locationTag
  );

  const overall = Math.round(
    skillScore * 0.30 +
    interestScore * 0.20 +
    experienceScore * 0.20 +
    educationScore * 0.15 +
    locationScore * 0.15
  );

  return {
    overall,
    skill: skillScore,
    interest: interestScore,
    education: educationScore,
    experience: experienceScore,
    location: locationScore,
  };
}
```

## Eligibility Status Logic

```typescript
function getEligibilityStatus(match: MatchScores, user: User, job: Job) {
  const expGap = (job.minExperience || 0) - (user.experienceYears || 0);

  if (expGap > 2) return 'Not Eligible';
  if (expGap > 0 && match.overall >= 60) return 'Potentially Eligible';
  if (match.overall >= 70) return 'Strong Match';
  return 'Moderate Match';
}
```

---

# 4. RESUME ANALYSIS PIPELINE

## Flow

```
User uploads PDF/DOCX
        │
        ▼
┌───────────────────────┐
│  1. FILE EXTRACTION    │
│  PDF → pdf-parse       │
│  DOCX → mammoth        │
│  → Raw text            │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│  2. AI EXTRACTION      │
│  Send text to Gemini   │
│  with structured       │
│  extraction prompt     │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│  3. NORMALIZATION      │
│  Map extracted skills  │
│  to skills table       │
│  via normalized_name   │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│  4. STORAGE            │
│  resumes table         │
│  resume_skills table   │
│  user_profiles table   │
└───────────┬───────────┘
            │
            ▼
┌───────────────────────┐
│  5. RE-MATCH           │
│  Trigger recalculation │
│  of all match_results  │
│  for this user         │
└───────────────────────┘
```

## Gemini Extraction Prompt

```
Analyze the following resume text and extract structured information.
Return a JSON object with:

{
  "skills": ["React", "Node.js", "MongoDB"],
  "education": [
    {
      "degree": "B.Tech",
      "field": "AI & DS",
      "institution": "Anna University",
      "year": 2025
    }
  ],
  "experience_years": 0,
  "experience_entries": [
    {
      "role": "Frontend Intern",
      "company": "Zoho",
      "duration": "3 months",
      "description": "Built React dashboards"
    }
  ],
  "projects": [
    {
      "name": "Hostel Management System",
      "tech": ["React", "Node.js", "MongoDB"],
      "description": "Full-stack web app..."
    }
  ],
  "certifications": ["AWS Cloud Practitioner"],
  "keywords": ["MERN", "REST API", "Agile"]
}

Rules:
- Extract ALL technical skills mentioned anywhere
- If experience is not mentioned, set experience_years to 0
- Normalize skill names (e.g., "ReactJS" → "React", "NodeJS" → "Node.js")
- Be inclusive — extract more skills rather than fewer
```

## Resume Processing Service

```typescript
// Pseudocode
interface ResumeAnalysis {
  rawText: string;
  skills: ExtractedSkill[];
  education: EducationEntry[];
  experienceYears: number;
  projects: ProjectEntry[];
  certifications: string[];
  keywords: string[];
}

async function analyzeResume(file: File): Promise<ResumeAnalysis> {
  // Step 1: Extract raw text
  let rawText: string;
  if (file.type === 'application/pdf') {
    rawText = await extractPdfText(file.buffer);
  } else if (file.type.includes('docx')) {
    rawText = await extractDocxText(file.buffer);
  }

  // Step 2: AI extraction
  const analysis = await gemini.analyze({
    prompt: RESUME_EXTRACTION_PROMPT,
    text: rawText,
  });

  // Step 3: Normalize skills to database
  const normalizedSkills = await normalizeSkills(analysis.skills);

  return {
    rawText,
    skills: normalizedSkills,
    education: analysis.education,
    experienceYears: analysis.experience_years,
    projects: analysis.projects,
    certifications: analysis.certifications,
    keywords: analysis.keywords,
  };
}
```

---

# 5. RECOMMENDATION ENGINE

## Architecture

```
┌─────────────────────────────────────────┐
│         RECOMMENDATION PIPELINE          │
│                                          │
│  For each user:                          │
│  1. Fetch active jobs + gigs             │
│  2. For each job, calculate match_score  │
│  3. Filter: score >= 40                  │
│  4. Sort: score DESC, posted_date DESC   │
│  5. Group by category                    │
│  6. Return top 50 per category           │
│                                          │
│  Trigger:                                │
│  - On resume upload                      │
│  - On preference change                  │
│  - Daily background job                  │
└─────────────────────────────────────────┘
```

## Recommendation Categories

```typescript
interface Recommendations {
  topPicks: MatchResult[];          // Score >= 80, sorted by score
  strongMatches: MatchResult[];     // Score 60-79
  goodFits: MatchResult[];          // Score 40-59
  reachOpportunities: MatchResult[]; // Score 20-39 (stretch goals)
  recentlyAdded: MatchResult[];     // Posted in last 7 days
  fromPreferredCompanies: MatchResult[]; // User saved/bookmarked companies
}
```

## Dashboard Sections

```typescript
interface DashboardData {
  // Stats
  totalMatches: number;
  newMatchesThisWeek: number;
  appliedCount: number;
  profileStrength: number; // 0-100 based on completeness

  // Recommendations
  recommendations: {
    topPicks: MatchResult[];       // Top 5
    strongMatches: MatchResult[];  // Top 10
    recentJobs: Job[];             // Latest 10
  };

  // Skill Gap
  topMissingSkills: SkillGap[];    // Most common missing skills across matches
  learningRoadmap: LearningStep[]; // Prioritized learning plan

  // Application Tracking
  applicationStats: {
    applied: number;
    interview: number;
    rejected: number;
    offer: number;
  };

  // Profile
  profileStrengthBreakdown: {
    hasResume: boolean;
    hasInterests: boolean;
    hasTechnologies: boolean;
    hasPreferences: boolean;
    completionPercent: number;
  };
}
```

---

# 6. EXPERIENCE REQUIREMENT ANALYSIS

## Analysis Logic

```typescript
interface ExperienceAnalysis {
  requiredYears: number;
  userYears: number;
  gap: number;
  eligibility: 'Strong Match' | 'Potentially Eligible' | 'Not Eligible';
  message: string;
}

function analyzeExperience(
  userExperience: number,
  jobMinExperience: number | null
): ExperienceAnalysis {
  if (jobMinExperience === null || jobMinExperience === undefined) {
    return {
      requiredYears: 0,
      userYears: userExperience,
      gap: 0,
      eligibility: 'Potentially Eligible',
      message: 'Experience requirement not specified'
    };
  }

  const gap = jobMinExperience - userExperience;

  if (gap <= 0) {
    return {
      requiredYears: jobMinExperience,
      userYears: userExperience,
      gap: 0,
      eligibility: 'Strong Match',
      message: `You meet the ${jobMinExperience} year experience requirement`
    };
  }

  if (gap <= 1) {
    return {
      requiredYears: jobMinExperience,
      userYears: userExperience,
      gap,
      eligibility: 'Potentially Eligible',
      message: `You're ${gap} year(s) short, but your skills may compensate`
    };
  }

  return {
    requiredYears: jobMinExperience,
    userYears: userExperience,
    gap,
    eligibility: 'Not Eligible',
    message: `Requires ${jobMinExperience} years — you have ${userExperience} year(s)`
  };
}
```

---

# 7. SKILL GAP ROADMAP GENERATION

## For Each Opportunity

```typescript
interface SkillGapAnalysis {
  requiredSkills: string[];
  userHasSkills: string[];
  missingSkills: string[];
  roadmap: LearningStep[];
  estimatedWeeks: number;
}

interface LearningStep {
  skill: string;
  priority: 'high' | 'medium' | 'low';
  estimatedDays: number;
  resources: LearningResource[];
}

interface LearningResource {
  type: 'course' | 'docs' | 'project' | 'tutorial';
  title: string;
  url: string;
  free: boolean;
}
```

## Roadmap Generation Logic

```typescript
function generateRoadmap(
  missingSkills: string[],
  jobContext: string
): LearningStep[] {
  // Group by category
  // Prioritize: core job skills first, then nice-to-haves
  // Estimate learning time based on skill complexity

  const timeEstimates: Record<string, number> = {
    'React': 7,
    'Node.js': 7,
    'TypeScript': 5,
    'Docker': 5,
    'AWS': 10,
    'Kubernetes': 14,
    'MongoDB': 4,
    'PostgreSQL': 4,
    'Python': 10,
    'Figma': 5,
    // Default: 7 days
  };

  const steps = missingSkills.map(skill => ({
    skill,
    priority: determinePriority(skill, jobContext),
    estimatedDays: timeEstimates[skill] || 7,
    resources: getLearningResources(skill),
  }));

  // Sort: high priority first, then by estimated time
  return steps.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}
```

---

# 8. USER ONBOARDING FLOW

## Step-by-Step Flow

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  1. Sign Up  │───▶│ 2. Basic Info │───▶│ 3. Interests │
│  (Clerk)     │    │  Name, Edu   │    │  Select 1-5  │
└──────────────┘    └──────────────┘    └──────┬───────┘
                                               │
┌──────────────┐    ┌──────────────┐    ┌──────▼───────┐
│ 6. Dashboard │◀───│ 5. Resume    │◀───│ 4. Tech +    │
│  (Complete!) │    │  Upload      │    │  Preferences │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Onboarding API

```typescript
// Step 2: Basic Info
POST /api/onboarding/basic-info
{
  education: "B.Tech AI & DS",
  department: "Computer Science",
  graduationYear: 2025,
  experienceYears: 0
}

// Step 3: Interests
POST /api/onboarding/interests
{
  interests: ["AI/ML", "Full Stack Development", "Cloud Computing"]
}

// Step 4: Technologies + Preferences
POST /api/onboarding/preferences
{
  technologies: [
    { skillId: "uuid-react", proficiency: "intermediate" },
    { skillId: "uuid-node", proficiency: "beginner" }
  ],
  opportunityType: ["internship", "full_time"],
  preferredLocation: ["remote", "hybrid"],
  preferredLocations: ["Tamil Nadu", "Remote"],
  minStipend: 5000,
  minSalaryLpa: 3
}

// Step 5: Resume Upload
POST /api/onboarding/resume
Content-Type: multipart/form-data
{
  file: resume.pdf
}
```

---

# 9. API DESIGN

## Authentication Routes (Clerk)

```typescript
// All routes protected by Clerk middleware
// No custom auth needed — Clerk handles everything
```

## Core API Routes

```typescript
// =============================================
// ONBOARDING
// =============================================
POST   /api/onboarding/basic-info     // Save basic profile info
POST   /api/onboarding/interests      // Save interests
POST   /api/onboarding/preferences    // Save tech + job preferences
POST   /api/onboarding/resume         // Upload and parse resume
GET    /api/onboarding/status         // Check onboarding completion

// =============================================
// DASHBOARD
// =============================================
GET    /api/dashboard                 // Full dashboard data
GET    /api/dashboard/stats           // Quick stats only
GET    /api/dashboard/recommendations // Top recommendations
GET    /api/dashboard/skill-gaps      // Top missing skills

// =============================================
// JOBS
// =============================================
GET    /api/jobs                      // List jobs (paginated, filtered)
GET    /api/jobs/:id                  // Job detail with match score
GET    /api/jobs/:id/match            // Detailed match breakdown

// =============================================
// INTERNSHIPS
// =============================================
GET    /api/internships               // List internships
GET    /api/internships/:id           // Internship detail

// =============================================
// FREELANCE
// =============================================
GET    /api/freelance                 // List freelance gigs
GET    /api/freelance/:id             // Gig detail

// =============================================
// MATCHING
// =============================================
GET    /api/matches                   // All user matches (sorted)
GET    /api/matches/recommended       // Top recommended jobs
GET    /api/matches/skill-gaps        // Aggregated skill gaps
POST   /api/matches/recalculate       // Force recalculation

// =============================================
// APPLICATIONS
// =============================================
GET    /api/applications              // User's applications
POST   /api/applications              // Create application
PATCH  /api/applications/:id          // Update status
DELETE /api/applications/:id          // Remove application

// =============================================
// SAVED JOBS
// =============================================
GET    /api/saved                     // Saved jobs list
POST   /api/saved                     // Save a job
DELETE /api/saved/:id                 // Unsave a job

// =============================================
// PROFILE
// =============================================
GET    /api/profile                   // Full profile
PUT    /api/profile                   // Update profile
GET    /api/profile/strength          // Profile strength score
PUT    /api/profile/preferences       // Update preferences

// =============================================
// RESUME
// =============================================
GET    /api/resume                    // Current resume info
POST   /api/resume                    // Upload new resume
DELETE /api/resume                    // Remove resume

// =============================================
// ADMIN / BACKGROUND
// =============================================
POST   /api/admin/scrape              // Trigger background scrape
GET    /api/admin/stats               // System-wide stats
POST   /api/cron/match-recalculate    // Cron: recalculate matches
POST   /api/cron/job-freshness        // Cron: mark stale jobs inactive
```

## Pagination Pattern

```typescript
// All list endpoints follow this pattern:
GET /api/jobs?page=1&limit=20&location=remote&sort=match_score

Response:
{
  data: Job[],
  pagination: {
    page: 1,
    limit: 20,
    total: 342,
    totalPages: 18,
    hasNext: true,
    hasPrev: false
  }
}
```

---

# 10. IMPLEMENTATION ROADMAP

## Priority Order for MVP

### Phase 1 — Foundation (Week 1-2)
| Task | Priority | Effort |
|------|----------|--------|
| Initialize Next.js 14 + TypeScript project | P0 | 2h |
| Set up Neon PostgreSQL + Drizzle ORM | P0 | 4h |
| Run database migrations | P0 | 1h |
| Set up Clerk authentication | P0 | 4h |
| Create basic layout (sidebar, header, pages) | P0 | 8h |
| User onboarding flow (Steps 1-5) | P0 | 12h |

### Phase 2 — Data Layer (Week 2-3)
| Task | Priority | Effort |
|------|----------|--------|
| Adapt existing scrapers to write to PostgreSQL | P0 | 8h |
| Background job ingestion (Vercel Cron + QStash) | P0 | 6h |
| Resume upload + PDF/DOCX text extraction | P0 | 6h |
| Gemini-powered resume analysis | P0 | 4h |
| Skills normalization pipeline | P0 | 4h |

### Phase 3 — Intelligence (Week 3-4)
| Task | Priority | Effort |
|------|----------|--------|
| Match scoring engine (5 components) | P0 | 8h |
| Batch match recalculation | P0 | 4h |
| Skill gap analysis + roadmap generation | P0 | 6h |
| Experience requirement analysis | P0 | 3h |
| Recommendation ranking | P0 | 4h |

### Phase 4 — Frontend (Week 4-5)
| Task | Priority | Effort |
|------|----------|--------|
| Dashboard page with stats + recommendations | P0 | 8h |
| Jobs/Internships listing with filters | P0 | 6h |
| Freelance gigs listing | P1 | 4h |
| Job detail page with match breakdown | P0 | 6h |
| Applications tracker page | P1 | 4h |
| Saved jobs page | P1 | 3h |
| Profile/settings page | P1 | 4h |
| Resume analyzer page | P0 | 4h |

### Phase 5 — Polish (Week 5-6)
| Task | Priority | Effort |
|------|----------|--------|
| Profile strength indicator | P1 | 2h |
| Loading states + error handling | P1 | 4h |
| Responsive design pass | P1 | 4h |
| SEO meta tags | P2 | 1h |
| Deploy to Vercel | P0 | 1h |

### Future Phases (Post-MVP)
- Email notifications for new matches
- Application cover letter generation (existing code)
- Company reviews/ratings
- Skill-based job alerts
- Analytics dashboard
- Mobile app (React Native)

---

# ENVIRONMENT VARIABLES

```env
# Database
DATABASE_URL=postgresql://...

# Auth (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# AI (Gemini)
GEMINI_API_KEY=...

# File Storage
BLOB_READ_WRITE_TOKEN=...

# Background Jobs (Upstash)
QSTASH_TOKEN=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000
```

---

# 11. SCRAPER MIGRATION STRATEGY

## Current State → Target State

| Aspect | Current | Target |
|--------|---------|--------|
| Storage | JSON file (`data/jobs.json`) | PostgreSQL via Drizzle ORM |
| Access | `db.load()` / `db.save()` | `drizzle.select()` / `drizzle.insert()` |
| Structure | Flat arrays with nested skills | Normalized tables with junction tables |
| Scraping | User-triggered via Scan button | Background cron via Vercel Cron + QStash |

## Migration Steps

```
1. Create Drizzle schema matching ARCHITECTURE.md tables
2. Create drizzle seed script to import existing data/jobs.json
3. Replace db.save() calls in scrapers with Drizzle INSERT
4. Map scraper output → normalized tables:
   - scraper result → jobs table + companies table
   - scraper skills[] → job_skills junction table
   - scraper skills[] → skills table (normalize & deduplicate)
5. Deploy scrapers as Vercel Cron Jobs (every 4 hours)
6. Remove old database.js JSON file system
```

## Seed Script Design

```typescript
// scripts/seed-from-json.ts
// Reads data/jobs.json → inserts into PostgreSQL
// Runs once during migration
```

---

# 12. DATA MIGRATION FROM EXISTING JSON

## Strategy: One-Time Seed + Background Sync

```
Phase A: Seed existing data
  1. Read data/jobs.json
  2. For each job:
     a. Upsert company into companies table
     b. Insert job into jobs table
     c. Normalize skills → insert into skills table
     d. Insert into job_skills junction table
  3. For each freelance gig:
     a. Insert into freelance_gigs table
     b. Insert into gig_skills junction table

Phase B: Background sync (ongoing)
  1. Every 4 hours, cron job runs scrapers
  2. Scrapers write directly to PostgreSQL
  3. Deduplicate by (title + company + source)
  4. Mark stale jobs as inactive (not seen in 14 days)
  5. Trigger match recalculation for affected users
```

---

# 13. FULL-TEXT SEARCH

## PostgreSQL Native Search

```sql
-- Add tsvector column to jobs
ALTER TABLE jobs ADD COLUMN search_vector tsvector;

-- Populate from title + description + company name
UPDATE jobs SET search_vector =
  to_tsvector('english',
    coalesce(title, '') || ' ' ||
    coalesce(description, '') || ' ' ||
    coalesce((SELECT name FROM companies WHERE id = jobs.company_id), '')
  );

-- Create GIN index for fast search
CREATE INDEX idx_jobs_search ON jobs USING GIN(search_vector);

-- Trigger to auto-update on insert/update
CREATE OR REPLACE FUNCTION update_jobs_search_vector()
RETURNS trigger AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.title, '') || ' ' ||
    coalesce(NEW.description, '') || ' ' ||
    coalesce((SELECT name FROM companies WHERE id = NEW.company_id), '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jobs_search
  BEFORE INSERT OR UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_jobs_search_vector();
```

## Search Query

```typescript
async function searchJobs(query: string, filters: JobFilters) {
  return db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.isActive, true),
        sql`${jobs.searchVector} @@ plainto_tsquery('english', ${query})`
      )
    )
    .orderBy(
      sql`ts_rank(${jobs.searchVector}, plainto_tsquery('english', ${query})) DESC`
    );
}
```

---

# 14. TESTING STRATEGY

## Unit Tests

| Module | What to Test |
|--------|-------------|
| `lib/matching.ts` | Score calculation, edge cases, weight distribution |
| `lib/experience.ts` | Gap calculation, eligibility logic |
| `lib/roadmap.ts` | Skill gap generation, priority ordering |
| `lib/resume-parser.ts` | PDF/DOCX text extraction, Gemini response parsing |
| `lib/skills.ts` | Skill normalization, alias resolution |

## Integration Tests

| Layer | What to Test |
|-------|-------------|
| API Routes | Request/response validation, auth middleware |
| Database | Schema migrations, seed data, query performance |
| Background Jobs | Scraper output → database writes |

## Test Framework

```
- Vitest (fast, TypeScript-native, works with Next.js)
- @testing-library/react for component tests
- Supertest for API endpoint tests
```

## Test Commands

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

# 15. TRANSITION PERIOD

## Phased Rollout

```
Week 1-2: New system runs alongside old
  - Old: JSON-based server at localhost:3000
  - New: Next.js app on Vercel (staging)
  - Both read from same PostgreSQL database

Week 3: Data migration
  - Run seed script to populate PostgreSQL
  - Verify all existing data is accessible
  - Old system deprecated

Week 4+: New system only
  - Decommission old Express server
  - Remove JSON file storage
  - All scrapers write to PostgreSQL
```

## Migration Checklist

- [ ] PostgreSQL schema created and migrated
- [ ] Seed script tested with existing data
- [ ] All scraper functions updated to write to PostgreSQL
- [ ] Background cron jobs configured
- [ ] Full-text search working
- [ ] Match recalculation working
- [ ] All API routes tested
- [ ] Frontend pages functional
- [ ] Deployed to Vercel
- [ ] Old system decommissioned

---

*This document is the complete architecture blueprint. Implementation should follow the roadmap phases in order.*
