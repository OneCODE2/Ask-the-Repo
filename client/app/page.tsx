import Link from "next/link";
import {
  ArrowRight,
  Check,
  Database,
  FolderGit2,
  MessageSquareCode,
  Search,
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
    step: "01",
    title: "Sign in with GitHub",
    body: "Authorize AskTheRepo once. We use OAuth with repo scope so you can index public and private repositories you own.",
    icon: FolderGit2,
  },
  {
    step: "02",
    title: "Pick a repo and index",
    body: "Sync from your GitHub account, choose a repository, and let the pipeline chunk files and store embeddings in Postgres (pgvector).",
    icon: Database,
  },
  {
    step: "03",
    title: "Chat with citations",
    body: "Ask natural-language questions. Answers stream from your indexed code, with links back to the files that were used.",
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
      <header className="mx-auto grid h-16 w-full max-w-5xl grid-cols-[1fr_auto] items-center gap-4 px-4 md:px-6">
        <BrandMark />
        <div className="grid grid-flow-col items-center gap-2">
          <ModeToggle />
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl gap-24 px-4 pb-24 pt-10 md:px-6 md:pt-16">
        <section className="grid justify-items-center gap-10 text-center">
          <Badge
            variant="secondary"
            className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
          >
            RAG-powered codebase Q&amp;A
          </Badge>

          <HeroCopy />

          <ul className="grid w-full max-w-2xl gap-3 sm:grid-cols-3 sm:gap-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="grid grid-cols-[auto_1fr] items-start gap-2 rounded-xl border border-border/60 bg-card/50 px-3 py-2.5 text-left text-sm text-muted-foreground sm:flex sm:flex-col sm:items-center sm:text-center"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary sm:mt-0">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="grid grid-flow-col flex-wrap justify-center gap-3">
            <a
              href={getGithubLoginUrl()}
              className={cn(
                buttonVariants({ size: "lg" }),
                "inline-grid h-11 grid-flow-col items-center gap-2 px-6 shadow-lg shadow-primary/20"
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
                "inline-grid h-11 place-items-center px-6"
              )}
            >
              How it works
            </Link>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 grid gap-10">
          <HowItWorksHeader />

          <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-start">
            {steps.map((item, index) => (
              <div key={item.title} className="contents">
                <article className="grid gap-4 rounded-2xl border border-border/70 bg-card/80 p-6 shadow-sm">
                  <div className="grid grid-cols-[auto_1fr] items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs font-medium tracking-wider text-muted-foreground">
                      {item.step}
                    </span>
                  </div>
                  <div className="grid gap-2">
                    <h3 className="font-heading text-lg font-medium leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </article>
                {index < steps.length - 1 && (
                  <div
                    className="hidden place-items-center px-2 pt-14 lg:grid"
                    aria-hidden
                  >
                    <ArrowRight className="size-5 text-muted-foreground/50" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="grid justify-items-center rounded-2xl border border-dashed border-border/80 bg-muted/20 px-6 py-10 text-center">
            <AskTheRepoIcon className="mb-4 size-12 rounded-2xl shadow-sm" />
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              No fake demos on this page—after you connect GitHub, your own
              repos show up in the dashboard. Index one, then chat in a
              session-scoped UI with real citations from your code.
            </p>
            <a
              href={getGithubLoginUrl()}
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "mt-5 inline-grid grid-flow-col items-center gap-2"
              )}
            >
              <Search className="size-4" />
              Get started
            </a>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}

function HeroCopy() {
  return (
    <div className="grid max-w-3xl gap-4">
      <h1 className="font-heading text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl md:text-[3.1rem]">
        Chat with any{" "}
        <span className="text-gradient-brand">GitHub repo</span> like it&apos;s
        documentation.
      </h1>
      <p className="text-lg leading-relaxed text-muted-foreground">
        AskTheRepo indexes your repositories, retrieves the right code chunks,
        and answers with citations you can verify in seconds.
      </p>
    </div>
  );
}

function HowItWorksHeader() {
  return (
    <div className="grid gap-2 text-center md:max-w-2xl md:justify-self-center">
      <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        How it works
      </h2>
      <p className="text-muted-foreground">
        Three steps from GitHub login to grounded answers—same flow you use
        locally or in production.
      </p>
    </div>
  );
}