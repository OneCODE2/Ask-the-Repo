import Link from "next/link";
import {
  ArrowRight,
  Check,
  FolderGit2,
  MessageSquareCode,
  Sparkles,
} from "lucide-react";

import { AskTheRepoIcon } from "@/components/icons/asktherepo-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { getGithubLoginUrl } from "@/lib/api";

const steps = [
  {
    title: "Connect GitHub",
    body: "OAuth with repo scope for public and private repositories.",
    icon: FolderGit2,
  },
  {
    title: "Index with RAG",
    body: "Chunk and embed your code into Postgres + pgvector.",
    icon: Sparkles,
  },
  {
    title: "Ask anything",
    body: "Get grounded answers with clickable source citations.",
    icon: MessageSquareCode,
  },
];

const highlights = [
  "Streaming answers with citations",
  "Private repo support",
  "Per-repository chat sessions",
];

export default function HomePage() {
  return (
    <MarketingShell>
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 pb-24 pt-8 md:px-6 md:pt-14">
        <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="space-y-8">
            <Badge
              variant="secondary"
              className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
            >
              RAG-powered codebase Q&amp;A
            </Badge>
            <div className="space-y-4">
              <h1 className="font-heading text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                Chat with any{" "}
                <span className="text-gradient-brand">GitHub repo</span> like
                it&apos;s documentation.
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
                AskTheRepo indexes your repositories, retrieves the right code
                chunks, and answers with citations you can verify in seconds.
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getGithubLoginUrl()}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "inline-flex h-11 items-center gap-2 shadow-lg shadow-primary/20"
                )}
              >
                <FolderGit2 className="size-4" />
                Continue with GitHub
                <ArrowRight className="size-4" />
              </a>
              <Link
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11"
                )}
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-primary/10 blur-2xl" />
            <HeroPreview />
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 space-y-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              From clone to conversation in three steps
            </h2>
            <p className="mt-2 text-muted-foreground">
              Built for developers who want answers grounded in real code—not
              generic guesses.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((item, index) => (
              <article
                key={item.title}
                className="group relative overflow-hidden rounded-2xl border bg-card/90 p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="absolute right-4 top-4 font-heading text-4xl font-semibold text-foreground/10">
                  {index + 1}
                </span>
                <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <item.icon className="size-5" />
                </div>
                <h3 className="font-heading text-lg font-medium">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}

function HeroPreview() {
  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card/95 shadow-xl shadow-foreground/5 backdrop-blur-xl">
      <div className="flex items-center gap-3 border-b bg-muted/40 px-5 py-4">
        <AskTheRepoIcon className="size-9 rounded-xl shadow-sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">acme/web-api</p>
          <p className="text-xs text-muted-foreground">Indexed · 1,248 chunks</p>
        </div>
        <Badge variant="secondary" className="ml-auto shrink-0">
          Ready
        </Badge>
      </div>
      <div className="space-y-4 p-5">
        <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-sm text-primary-foreground shadow-sm">
          Where is JWT validation handled?
        </div>
        <div className="max-w-[92%] space-y-3 rounded-2xl rounded-tl-md border bg-muted/50 px-4 py-3 text-sm shadow-xs">
          <p>
            Validation runs in{" "}
            <code className="rounded bg-background px-1.5 py-0.5 text-xs">
              SecurityConfig.java
            </code>{" "}
            via a custom filter on the OAuth resource server chain.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["SecurityConfig.java", "JwtAuthFilter.java"].map((file) => (
              <span
                key={file}
                className="rounded-full border bg-background px-2.5 py-0.5 text-xs text-muted-foreground"
              >
                {file}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}