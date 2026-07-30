import { SignIn } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 aurora-bg opacity-50" />
      <div className="absolute inset-0 particles-bg" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-semibold tracking-tight">
            Job Scout{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </Link>

        {/* Clerk Sign-In */}
        <SignIn
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "w-full bg-card border border-border/50 shadow-xl rounded-2xl",
              headerTitle: "text-foreground text-xl font-semibold",
              headerSubtitle: "text-muted-foreground",
              socialButtonsBlockButton:
                "border border-border/50 hover:bg-accent text-foreground rounded-xl transition-colors",
              dividerLine: "bg-border",
              dividerText: "text-muted-foreground text-xs",
              formFieldLabel: "text-foreground text-sm font-medium",
              formFieldInput:
                "bg-background border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground/50 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all",
              formButtonPrimary:
                "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all",
              footerActionLink:
                "text-indigo-400 hover:text-indigo-300 transition-colors",
              identityPreviewText: "text-foreground",
              identityPreviewEditButton: "text-indigo-400 hover:text-indigo-300",
            },
          }}
          redirectUrl="/dashboard"
          signUpUrl="/sign-up"
        />
      </div>
    </div>
  );
}
