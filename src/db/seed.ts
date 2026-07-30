import { db } from "./index";
import {
  companies,
  opportunities,
  skills,
  opportunitySkills,
  savedJobs,
} from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await db.delete(opportunitySkills);
  await db.delete(savedJobs);
  await db.delete(opportunities);
  await db.delete(skills);
  await db.delete(companies);

  // ─── Companies ───────────────────────────────────────────

  const companyData: (typeof companies.$inferInsert)[] = [
    {
      name: "Stripe",
      slug: "stripe",
      logo: "S",
      domain: "stripe.com",
      description: "Financial infrastructure for the internet",
      longDescription:
        "Stripe is a technology company that builds economic infrastructure for the internet. Businesses of every size—from new startups to public companies—use our software to accept payments and manage their operations online.",
      industry: "Fintech",
      size: "7,000+",
      headquarters: "San Francisco, CA / Remote",
      founded: 2010,
      funding: "Public",
      rating: "4.5",
      hiringTrend: "growing",
      benefits: ["Health insurance", "Equity", "Remote-first", "Learning budget"],
      culture: ["Engineering-driven", "Open source", "Inclusive"],
    },
    {
      name: "Google",
      slug: "google",
      logo: "G",
      domain: "google.com",
      description: "Organizing the world's information",
      longDescription:
        "Google's mission is to organize the world's information and make it universally accessible and useful. Through products like Search, Maps, Gmail, Android, and Chrome, we touch billions of lives every day.",
      industry: "Technology",
      size: "180,000+",
      headquarters: "Mountain View, CA",
      founded: 1998,
      funding: "Public",
      rating: "4.3",
      hiringTrend: "stable",
      benefits: ["Health & wellness", "Free meals", "On-site amenities", "Education reimbursement"],
      culture: ["Innovation", "10x thinking", "Data-driven"],
    },
    {
      name: "Microsoft",
      slug: "microsoft",
      logo: "M",
      domain: "microsoft.com",
      description: "Empowering every person and organization on the planet",
      longDescription:
        "Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge. Our mission is to empower every person and every organization on the planet to achieve more.",
      industry: "Technology",
      size: "220,000+",
      headquarters: "Redmond, WA",
      founded: 1975,
      funding: "Public",
      rating: "4.2",
      hiringTrend: "growing",
      benefits: ["Health coverage", "Stock options", "Remote options", "Parental leave"],
      culture: ["Growth mindset", "Diverse", "Customer-obsessed"],
    },
    {
      name: "Notion",
      slug: "notion",
      logo: "N",
      domain: "notion.so",
      description: "All-in-one workspace for your notes, tasks, and wikis",
      longDescription:
        "Notion is a connected workspace where teams can document projects, manage work, and collaborate. We're on a mission to make software toolmaking ubiquitous and enable anyone to build the tools they need.",
      industry: "Productivity Software",
      size: "500+",
      headquarters: "San Francisco, CA / Remote",
      founded: 2016,
      funding: "Series C ($10B valuation)",
      rating: "4.6",
      hiringTrend: "growing",
      benefits: ["Remote-first", "Equity", "Unlimited PTO", "Home office stipend"],
      culture: ["Design-forward", "Craftsmanship", "Async communication"],
    },
    {
      name: "Vercel",
      slug: "vercel",
      logo: "V",
      domain: "vercel.com",
      description: "Develop. Preview. Ship.",
      longDescription:
        "Vercel is the platform for frontend developers, providing the speed and reliability innovators need to create at the moment of inspiration. We enable teams to build, scale, and secure faster web experiences.",
      industry: "Cloud Infrastructure",
      size: "300+",
      headquarters: "San Francisco, CA / Remote",
      founded: 2015,
      funding: "Series D ($2.5B valuation)",
      rating: "4.7",
      hiringTrend: "rapidly_growing",
      benefits: ["Remote-first", "Equity", "Unlimited PTO", "Conference budget"],
      culture: ["Engineering-first", "Open source", "Developer experience"],
    },
    {
      name: "Linear",
      slug: "linear",
      logo: "L",
      domain: "linear.app",
      description: "Issue tracking and project management for high-performance teams",
      longDescription:
        "Linear is a purpose-built tool for planning and building products. We believe high-quality software comes from fast, focused teams, and we're building the tool that makes that possible.",
      industry: "Developer Tools",
      size: "50+",
      headquarters: "San Francisco, CA / Remote",
      founded: 2019,
      funding: "Series B ($35M)",
      rating: "4.8",
      hiringTrend: "growing",
      benefits: ["Remote-first", "Equity", "Competitive salary", "Team retreats"],
      culture: ["High quality bar", "Fast iteration", "Design-driven"],
    },
  ];

  const insertedCompanies = await db
    .insert(companies)
    .values(companyData)
    .returning();
  console.log(`  ✓ ${insertedCompanies.length} companies inserted`);

  // ─── Skills ──────────────────────────────────────────────

  const skillNames = [
    "React", "TypeScript", "Next.js", "GraphQL", "Node.js",
    "PostgreSQL", "Python", "Java", "Go", "Rust",
    "Swift", "Kotlin", "Figma", "UI Design", "Interaction Design",
    "Prototyping", "Data Structures", "Algorithms", "TensorFlow",
    "PyTorch", "NLP", "Machine Learning", "SQL", "Statistics",
    "C#", "Azure", "Kubernetes", "Docker", "AWS",
    "CSS", "Animation", "Technical Writing", "Documentation",
    "Public Speaking", "Product Strategy", "User Research",
    "Analytics", "A/B Testing", "Distributed Systems",
    "SwiftUI", "UIKit", "Combine", "Git", "CI/CD",
    "Redis", "MongoDB", "Design Systems", "SEO",
  ];

  const insertedSkills = await db
    .insert(skills)
    .values(skillNames.map((name) => ({ name })))
    .returning();
  console.log(`  ✓ ${insertedSkills.length} skills inserted`);

  // ─── Opportunities ───────────────────────────────────────

  const getCompanyId = (slug: string) =>
    insertedCompanies.find((c) => c.slug === slug)!.id;
  const getSkillIds = (names: string[]) =>
    names.map(
      (name) => insertedSkills.find((s) => s.name === name)!.id
    );

  const opportunityData = [
    {
      companyId: getCompanyId("stripe"),
      title: "Senior Frontend Engineer",
      slug: "senior-frontend-engineer-stripe",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2800000,
      salaryMax: 3500000,
      salaryText: "₹30L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 5,
      experienceText: "3-5 years",
      description:
        "Build and maintain Stripe's dashboard and developer tools. Work on products that serve millions of businesses worldwide.",
      industry: "Fintech",
      featured: true,
      postedAt: new Date(Date.now() - 2 * 86400000),
      skills: ["React", "TypeScript", "Next.js", "GraphQL"],
    },
    {
      companyId: getCompanyId("linear"),
      title: "Product Designer",
      slug: "product-designer-linear",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2200000,
      salaryMax: 2800000,
      salaryText: "₹25L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 4,
      experienceText: "2-4 years",
      description:
        "Design the future of issue tracking and project management. Craft beautiful, intuitive interfaces for high-performance teams.",
      industry: "Developer Tools",
      featured: false,
      postedAt: new Date(Date.now() - 7 * 86400000),
      skills: ["Figma", "UI Design", "Interaction Design", "Prototyping"],
    },
    {
      companyId: getCompanyId("google"),
      title: "Software Engineering Intern",
      slug: "software-engineering-intern-google",
      location: "Bangalore",
      locationType: "onsite" as const,
      salaryMin: 120000,
      salaryMax: 180000,
      salaryText: "₹1.5L/month",
      type: "internship" as const,
      experienceMin: 0,
      experienceMax: 1,
      experienceText: "0-1 years",
      description:
        "Join Google's intern program and work on real projects that impact billions of users. Mentorship and full-time opportunities available.",
      industry: "Technology",
      featured: true,
      postedAt: new Date(Date.now() - 3 * 86400000),
      skills: ["Python", "Java", "Data Structures", "Algorithms"],
    },
    {
      companyId: getCompanyId("notion"),
      title: "Full Stack Engineer",
      slug: "full-stack-engineer-notion",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2500000,
      salaryMax: 3200000,
      salaryText: "₹28L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 5,
      experienceText: "2-5 years",
      description:
        "Help build the all-in-one workspace for notes, documents, and collaboration. Work across the stack to ship features users love.",
      industry: "Productivity Software",
      featured: false,
      postedAt: new Date(Date.now() - 5 * 86400000),
      skills: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    },
    {
      companyId: getCompanyId("vercel"),
      title: "DevRel Engineer",
      slug: "devrel-engineer-vercel",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2000000,
      salaryMax: 2500000,
      salaryText: "₹22L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 4,
      experienceText: "2-4 years",
      description:
        "Empower developers building on Vercel. Create content, demos, and speak at events to help the community ship faster.",
      industry: "Cloud Infrastructure",
      featured: false,
      postedAt: new Date(Date.now() - 7 * 86400000),
      skills: ["Next.js", "React", "Documentation", "Public Speaking"],
    },
    {
      companyId: getCompanyId("microsoft"),
      title: "AI/ML Research Intern",
      slug: "ai-ml-research-intern-microsoft",
      location: "Hyderabad",
      locationType: "hybrid" as const,
      salaryMin: 100000,
      salaryMax: 150000,
      salaryText: "₹1.2L/month",
      type: "internship" as const,
      experienceMin: 0,
      experienceMax: 1,
      experienceText: "0-1 years",
      description:
        "Work with Microsoft Research on cutting-edge AI projects. Contribute to publications and real-world applications.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 2 * 86400000),
      skills: ["Python", "TensorFlow", "PyTorch", "NLP"],
    },
    {
      companyId: getCompanyId("stripe"),
      title: "Backend Engineer - Payments",
      slug: "backend-engineer-payments-stripe",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 3000000,
      salaryMax: 3800000,
      salaryText: "₹32L/yr",
      type: "full-time" as const,
      experienceMin: 4,
      experienceMax: 7,
      experienceText: "4-7 years",
      description:
        "Design and build reliable payment infrastructure that processes billions of dollars. Scale systems that handle millions of requests per second.",
      industry: "Fintech",
      featured: true,
      postedAt: new Date(Date.now() - 4 * 86400000),
      skills: ["Go", "Java", "Distributed Systems", "Kubernetes"],
    },
    {
      companyId: getCompanyId("linear"),
      title: "Freelance UI/UX Designer",
      slug: "freelance-ui-ux-designer-linear",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 1200000,
      salaryMax: 1800000,
      salaryText: "₹15L/project",
      type: "freelance" as const,
      experienceMin: 3,
      experienceMax: 6,
      experienceText: "3-6 years",
      description:
        "Help shape the visual direction of Linear. Design new features and improve existing workflows with pixel-perfect precision.",
      industry: "Developer Tools",
      featured: false,
      postedAt: new Date(Date.now() - 14 * 86400000),
      skills: ["Figma", "UI Design", "Design Systems", "User Research"],
    },
    {
      companyId: getCompanyId("notion"),
      title: "Product Manager",
      slug: "product-manager-notion",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 3200000,
      salaryMax: 4000000,
      salaryText: "₹35L/yr",
      type: "full-time" as const,
      experienceMin: 4,
      experienceMax: 6,
      experienceText: "4-6 years",
      description:
        "Define the product roadmap for Notion's collaboration features. Work with design and engineering to ship products that delight users.",
      industry: "Productivity Software",
      featured: false,
      postedAt: new Date(Date.now() - 7 * 86400000),
      skills: ["Product Strategy", "User Research", "Analytics", "A/B Testing"],
    },
    {
      companyId: getCompanyId("vercel"),
      title: "Solutions Engineer",
      slug: "solutions-engineer-vercel",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2400000,
      salaryMax: 3000000,
      salaryText: "₹26L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 4,
      experienceText: "2-4 years",
      description:
        "Help enterprise customers succeed with Vercel. Guide technical evaluations, build prototypes, and ensure customer success.",
      industry: "Cloud Infrastructure",
      featured: false,
      postedAt: new Date(Date.now() - 6 * 86400000),
      skills: ["Next.js", "React", "Node.js", "Technical Writing"],
    },
    {
      companyId: getCompanyId("google"),
      title: "Data Scientist",
      slug: "data-scientist-google",
      location: "Bangalore",
      locationType: "hybrid" as const,
      salaryMin: 2500000,
      salaryMax: 3200000,
      salaryText: "₹28L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 5,
      experienceText: "2-5 years",
      description:
        "Apply machine learning to improve Google Search and Products. Analyze large-scale data to derive insights and build models.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 7 * 86400000),
      skills: ["Python", "SQL", "Machine Learning", "Statistics"],
    },
    {
      companyId: getCompanyId("linear"),
      title: "Frontend Developer (Contract)",
      slug: "frontend-developer-contract-linear",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 1800000,
      salaryMax: 2200000,
      salaryText: "₹20L/yr",
      type: "contract" as const,
      experienceMin: 2,
      experienceMax: 4,
      experienceText: "2-4 years",
      description:
        "Build pixel-perfect UI components and animations for Linear's issue tracking platform. Focus on performance and accessibility.",
      industry: "Developer Tools",
      featured: false,
      postedAt: new Date(Date.now() - 21 * 86400000),
      skills: ["React", "TypeScript", "CSS", "Animation"],
    },
    {
      companyId: getCompanyId("microsoft"),
      title: "Software Engineer - New Grad",
      slug: "software-engineer-new-grad-microsoft",
      location: "Hyderabad",
      locationType: "onsite" as const,
      salaryMin: 1600000,
      salaryMax: 2000000,
      salaryText: "₹18L/yr",
      type: "full-time" as const,
      experienceMin: 0,
      experienceMax: 1,
      experienceText: "0-1 years",
      description:
        "Join Microsoft's new grad program in Hyderabad. Build cloud services that power Microsoft's products and enterprise customers.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 4 * 86400000),
      skills: ["C#", "Azure", "TypeScript", "Git"],
    },
    {
      companyId: getCompanyId("stripe"),
      title: "iOS Engineer",
      slug: "ios-engineer-stripe",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2800000,
      salaryMax: 3500000,
      salaryText: "₹30L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 5,
      experienceText: "3-5 years",
      description:
        "Build the Stripe Dashboard and Terminal iOS apps. Create seamless payment experiences for millions of users.",
      industry: "Fintech",
      featured: false,
      postedAt: new Date(Date.now() - 7 * 86400000),
      skills: ["Swift", "UIKit", "SwiftUI", "Combine"],
    },
    {
      companyId: getCompanyId("vercel"),
      title: "Freelance Content Writer",
      slug: "freelance-content-writer-vercel",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 600000,
      salaryMax: 1000000,
      salaryText: "₹8L/project",
      type: "freelance" as const,
      experienceMin: 1,
      experienceMax: 3,
      experienceText: "1-3 years",
      description:
        "Create technical content for Vercel's blog and documentation. Write tutorials, guides, and case studies for the developer community.",
      industry: "Cloud Infrastructure",
      featured: false,
      postedAt: new Date(Date.now() - 5 * 86400000),
      skills: ["Technical Writing", "Documentation", "Next.js", "SEO"],
    },
    {
      companyId: getCompanyId("google"),
      title: "Site Reliability Engineer",
      slug: "site-reliability-engineer-google",
      location: "Bangalore",
      locationType: "hybrid" as const,
      salaryMin: 3000000,
      salaryMax: 4000000,
      salaryText: "₹35L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 6,
      experienceText: "3-6 years",
      description:
        "Ensure Google's services are reliable, efficient, and scalable. Design and build systems for monitoring, incident response, and capacity planning.",
      industry: "Technology",
      featured: true,
      postedAt: new Date(Date.now() - 1 * 86400000),
      skills: ["Python", "Go", "Kubernetes", "Distributed Systems"],
    },
    {
      companyId: getCompanyId("microsoft"),
      title: "Cloud Solutions Architect",
      slug: "cloud-solutions-architect-microsoft",
      location: "Hyderabad",
      locationType: "hybrid" as const,
      salaryMin: 3500000,
      salaryMax: 4500000,
      salaryText: "₹40L/yr",
      type: "full-time" as const,
      experienceMin: 5,
      experienceMax: 8,
      experienceText: "5-8 years",
      description:
        "Design and implement cloud solutions for enterprise customers using Azure. Lead technical discussions and create architecture blueprints.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 3 * 86400000),
      skills: ["Azure", "Kubernetes", "Docker", "AWS"],
    },
    {
      companyId: getCompanyId("stripe"),
      title: "Machine Learning Engineer",
      slug: "machine-learning-engineer-stripe",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 3200000,
      salaryMax: 4000000,
      salaryText: "₹36L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 6,
      experienceText: "3-6 years",
      description:
        "Apply ML to detect fraud, optimize payment flows, and improve financial access. Work on models that protect billions in transactions.",
      industry: "Fintech",
      featured: true,
      postedAt: new Date(Date.now() - 6 * 86400000),
      skills: ["Python", "Machine Learning", "TensorFlow", "SQL"],
    },
    {
      companyId: getCompanyId("notion"),
      title: "Backend Infrastructure Engineer",
      slug: "backend-infrastructure-engineer-notion",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2800000,
      salaryMax: 3600000,
      salaryText: "₹32L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 6,
      experienceText: "3-6 years",
      description:
        "Build and scale the infrastructure that powers Notion's real-time collaboration features. Work on distributed systems, caching, and data pipelines.",
      industry: "Productivity Software",
      featured: false,
      postedAt: new Date(Date.now() - 10 * 86400000),
      skills: ["Node.js", "PostgreSQL", "Redis", "Kubernetes"],
    },
    {
      companyId: getCompanyId("vercel"),
      title: "Software Engineer - Platform",
      slug: "software-engineer-platform-vercel",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 3000000,
      salaryMax: 3800000,
      salaryText: "₹34L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 5,
      experienceText: "3-5 years",
      description:
        "Build the core platform that powers millions of deployments. Work on the edge network, build system, and developer tooling.",
      industry: "Cloud Infrastructure",
      featured: true,
      postedAt: new Date(Date.now() - 4 * 86400000),
      skills: ["Go", "TypeScript", "Kubernetes", "AWS"],
    },
    {
      companyId: getCompanyId("linear"),
      title: "Engineering Manager",
      slug: "engineering-manager-linear",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 4000000,
      salaryMax: 5000000,
      salaryText: "₹45L/yr",
      type: "full-time" as const,
      experienceMin: 6,
      experienceMax: 10,
      experienceText: "6-10 years",
      description:
        "Lead a team of engineers building Linear's core product. Drive technical strategy, mentor engineers, and maintain our high quality bar.",
      industry: "Developer Tools",
      featured: false,
      postedAt: new Date(Date.now() - 12 * 86400000),
      skills: ["React", "TypeScript", "PostgreSQL", "Design Systems"],
    },
    {
      companyId: getCompanyId("google"),
      title: "Product Design Intern",
      slug: "product-design-intern-google",
      location: "Bangalore",
      locationType: "onsite" as const,
      salaryMin: 80000,
      salaryMax: 120000,
      salaryText: "₹1L/month",
      type: "internship" as const,
      experienceMin: 0,
      experienceMax: 1,
      experienceText: "0-1 years",
      description:
        "Join Google's design team and contribute to products used by billions. Work alongside senior designers on real product challenges.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 8 * 86400000),
      skills: ["Figma", "UI Design", "Prototyping", "User Research"],
    },
    {
      companyId: getCompanyId("microsoft"),
      title: "DevOps Engineer",
      slug: "devops-engineer-microsoft",
      location: "Hyderabad",
      locationType: "hybrid" as const,
      salaryMin: 2200000,
      salaryMax: 2800000,
      salaryText: "₹25L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 5,
      experienceText: "2-5 years",
      description:
        "Build and maintain CI/CD pipelines, manage cloud infrastructure, and automate deployment processes for Azure services.",
      industry: "Technology",
      featured: false,
      postedAt: new Date(Date.now() - 5 * 86400000),
      skills: ["Azure", "Docker", "Kubernetes", "CI/CD"],
    },
    {
      companyId: getCompanyId("stripe"),
      title: "Technical Writer",
      slug: "technical-writer-stripe",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 1800000,
      salaryMax: 2400000,
      salaryText: "₹21L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 4,
      experienceText: "2-4 years",
      description:
        "Create world-class documentation for Stripe's APIs and developer tools. Make complex financial concepts easy to understand.",
      industry: "Fintech",
      featured: false,
      postedAt: new Date(Date.now() - 9 * 86400000),
      skills: ["Technical Writing", "Documentation", "GraphQL", "Git"],
    },
    {
      companyId: getCompanyId("notion"),
      title: "Data Engineer",
      slug: "data-engineer-notion",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2600000,
      salaryMax: 3400000,
      salaryText: "₹30L/yr",
      type: "full-time" as const,
      experienceMin: 2,
      experienceMax: 5,
      experienceText: "2-5 years",
      description:
        "Build data pipelines and infrastructure to power Notion's analytics, ML models, and business intelligence.",
      industry: "Productivity Software",
      featured: false,
      postedAt: new Date(Date.now() - 11 * 86400000),
      skills: ["Python", "SQL", "PostgreSQL", "MongoDB"],
    },
    {
      companyId: getCompanyId("vercel"),
      title: "Design Engineer",
      slug: "design-engineer-vercel",
      location: "Remote",
      locationType: "remote" as const,
      salaryMin: 2800000,
      salaryMax: 3600000,
      salaryText: "₹32L/yr",
      type: "full-time" as const,
      experienceMin: 3,
      experienceMax: 5,
      experienceText: "3-5 years",
      description:
        "Bridge design and engineering at Vercel. Build beautiful, performant UI components and developer experiences.",
      industry: "Cloud Infrastructure",
      featured: true,
      postedAt: new Date(Date.now() - 3 * 86400000),
      skills: ["React", "TypeScript", "CSS", "Figma"],
    },
  ];

  const insertedOpportunities = await db
    .insert(opportunities)
    .values(opportunityData.map(({ skills: _, ...opp }) => opp))
    .returning();
  console.log(`  ✓ ${insertedOpportunities.length} opportunities inserted`);

  // ─── Opportunity-Skills Relations ────────────────────────

  const oppSkillValues: { opportunityId: string; skillId: string }[] = [];
  for (let i = 0; i < opportunityData.length; i++) {
    const oppId = insertedOpportunities[i].id;
    const skillIds = getSkillIds(opportunityData[i].skills);
    for (const skillId of skillIds) {
      oppSkillValues.push({ opportunityId: oppId, skillId });
    }
  }

  await db.insert(opportunitySkills).values(oppSkillValues);
  console.log(`  ✓ ${oppSkillValues.length} opportunity-skill relations inserted`);

  console.log("✅ Database seeded successfully!");
  console.log("");
  console.log("📋 Summary:");
  console.log(`  • ${insertedCompanies.length} companies`);
  console.log(`  • ${insertedSkills.length} skills`);
  console.log(`  • ${insertedOpportunities.length} opportunities`);
  console.log(`  • ${oppSkillValues.length} opportunity-skill relations`);
}

seed()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .then(() => process.exit(0));
