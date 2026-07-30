function env(key: string, fallback?: string): string {
  return process.env[key] ?? fallback ?? "";
}

export const config = {
  app: {
    name: "Job Scout AI",
    url: env("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
    environment: env("NODE_ENV", "development"),
  },

  database: {
    url: env(
      "DATABASE_URL",
      "postgresql://jobscout:jobscout@localhost:5432/jobscout"
    ),
  },

  auth: {
    clerkPublishableKey: env("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"),
    clerkSecretKey: env("CLERK_SECRET_KEY"),
    signInUrl: env("NEXT_PUBLIC_CLERK_SIGN_IN_URL", "/sign-in"),
    signUpUrl: env("NEXT_PUBLIC_CLERK_SIGN_UP_URL", "/sign-up"),
    afterSignInUrl: env("NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL", "/dashboard"),
    afterSignUpUrl: env("NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL", "/onboarding"),
  },

  search: {
    meilisearch: {
      host: env("MEILISEARCH_HOST", "http://localhost:7700"),
      apiKey: env("MEILISEARCH_API_KEY", ""),
    },
    qdrant: {
      url: env("QDRANT_URL", "http://localhost:6333"),
      apiKey: env("QDRANT_API_KEY", ""),
    },
  },

  queue: {
    redis: {
      host: env("REDIS_HOST", "localhost"),
      port: parseInt(env("REDIS_PORT", "6379"), 10),
      password: env("REDIS_PASSWORD") || undefined,
    },
  },

  storage: {
    r2: {
      accountId: env("R2_ACCOUNT_ID"),
      accessKeyId: env("R2_ACCESS_KEY_ID"),
      secretAccessKey: env("R2_SECRET_ACCESS_KEY"),
      bucketName: env("R2_BUCKET_NAME", "jobscout-resumes"),
      publicUrl: env("R2_PUBLIC_URL"),
    },
  },

  ai: {
    geminiApiKey: env("GEMINI_API_KEY"),
  },

  rateLimit: {
    max: parseInt(env("RATE_LIMIT_MAX", "100"), 10),
    windowMs: parseInt(env("RATE_LIMIT_WINDOW_MS", "900000"), 10),
  },
} as const;
