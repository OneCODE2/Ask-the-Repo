"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AlertCircle } from "lucide-react";

import { AskTheRepoIcon } from "@/components/icons/asktherepo-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { getGithubLoginUrl } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-auth";

function LoginLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner className="size-8" />
    </div>
  );
}

const LoginContent = () => {
  const params = useSearchParams();
  const router = useRouter();
  const error = params.get("error");
  const next = params.get("next") || "/dashboard";
  const { data: user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(next.startsWith("/") ? next : "/dashboard");
    }
  }, [user, isLoading, next, router]);

  return (
    <MarketingShell className="flex flex-col">
      <header className="flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/">
          <BrandMark />
        </Link>
        <ModeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md border-border/80 bg-card/95 shadow-xl shadow-foreground/5 backdrop-blur-xl">
          <CardHeader className="space-y-5 text-center">
            <AskTheRepoIcon className="mx-auto size-14 rounded-2xl shadow-md shadow-primary/25" />
            <div className="space-y-1.5">
              <CardTitle className="font-heading text-2xl">Welcome back</CardTitle>
              <CardDescription className="text-base">
                Sign in with GitHub to index repos and start chatting with your
                code.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Sign-in failed</AlertTitle>
                <AlertDescription>Please try again.</AlertDescription>
              </Alert>
            )}

            <a
              href={getGithubLoginUrl()}
              className={cn(
                buttonVariants({ size: "lg" }),
                "inline-flex h-11 w-full items-center justify-center gap-2"
              )}
            >
              <GitHubIcon className="size-5" />
              Continue with GitHub
            </a>

            <p className="text-center text-xs text-muted-foreground">
              We request repo access only to index code you choose to chat with.
            </p>
          </CardContent>
        </Card>
      </main>
    </MarketingShell>
  );
};

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}