"use client";

import { Bot, UserRound } from "lucide-react";
import { useEffect, useRef } from "react";

import { ChatMarkdown } from "@/components/chat/chat-markdown";
import { CitationChips } from "@/components/chat/citation-chips";
import { AskTheRepoIcon } from "@/components/icons/asktherepo-icon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatMessage, Repository } from "@/lib/api";

const STARTER_PROMPTS = [
  "Where is authentication handled?",
  "Explain the indexing pipeline",
  "What are the main API entry points?",
];

function ChatEmptyState({
  repoName,
  onPromptSelect,
}: {
  repoName: string;
  onPromptSelect?: (prompt: string) => void;
}) {
  return (
    <div className="grid place-items-center px-2 py-10">
      <div className="grid max-w-md gap-4 rounded-2xl border border-border/70 bg-card/80 px-6 py-9 text-center shadow-sm backdrop-blur-sm">
        <AskTheRepoIcon className="mx-auto size-11 rounded-xl opacity-95" />
        <div className="grid gap-1.5">
          <p className="font-heading text-lg font-medium tracking-tight">
            Ask about {repoName}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Answers come from indexed source files, with citations back to the
            repo.
          </p>
        </div>
        <div className="grid gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={!onPromptSelect}
              onClick={() => onPromptSelect?.(prompt)}
              className="rounded-xl border border-border/70 bg-muted/35 px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground disabled:pointer-events-none"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <Avatar className="size-8 shrink-0 ring-1 ring-border/60">
      <AvatarFallback className="bg-primary/10">
        <Bot className="size-4 text-primary" />
      </AvatarFallback>
    </Avatar>
  );
}

function UserAvatar() {
  return (
    <Avatar className="size-8 shrink-0 ring-1 ring-border/60">
      <AvatarFallback className="bg-primary text-primary-foreground">
        <UserRound className="size-4" />
      </AvatarFallback>
    </Avatar>
  );
}

export function ChatMessages({
  repo,
  messages,
  streamText,
  isLoading,
  onPromptSelect,
}: {
  repo: Repository;
  messages: ChatMessage[];
  streamText?: string;
  isLoading?: boolean;
  onPromptSelect?: (prompt: string) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  if (isLoading) {
    return (
      <div className="grid min-h-0 gap-4 overflow-hidden p-6">
        <Skeleton className="h-16 w-2/3 justify-self-start rounded-3xl" />
        <Skeleton className="h-12 w-1/2 justify-self-end rounded-3xl" />
        <Skeleton className="h-24 w-3/4 justify-self-start rounded-3xl" />
      </div>
    );
  }

  return (
    <ScrollArea className="h-full min-h-0">
      <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-6">
        {messages.length === 0 && !streamText && (
          <ChatEmptyState
            repoName={repo.name}
            onPromptSelect={onPromptSelect}
          />
        )}

        <div className="grid gap-5">
          {messages.map((message) => {
            const isUser = message.role === "USER";

            if (isUser) {
              return (
                <div key={message.id} className="grid justify-items-end">
                  <div className="grid max-w-[min(100%,85%)] grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5">
                    <div className="rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-sm">
                      <span className="whitespace-pre-wrap">
                        {message.content}
                      </span>
                    </div>
                    <UserAvatar />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={message.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5"
              >
                <AssistantAvatar />
                <div className="grid min-w-0 max-w-[min(100%,42rem)] justify-self-start gap-2">
                  <div className="rounded-2xl rounded-tl-md border border-border/50 bg-card/80 px-4 py-3.5 text-sm shadow-sm">
                    <ChatMarkdown content={message.content} />
                  </div>
                  {message.citations?.length > 0 && (
                    <CitationChips
                      repo={repo}
                      citations={message.citations}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {streamText && (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
              <AssistantAvatar />
              <div className="min-w-0 max-w-[min(100%,42rem)] justify-self-start rounded-2xl rounded-tl-md border border-border/50 bg-card/80 px-4 py-3.5 text-sm shadow-sm">
                <ChatMarkdown content={streamText} isStreaming />
                <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-foreground/50 align-middle" />
              </div>
            </div>
          )}
        </div>

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
