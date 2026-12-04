"use client";

import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Plus, RotateCcw } from "lucide-react";

import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useChatSessions,
  useCreateChatSession,
} from "@/hooks/use-chat";
import { useStartIndexing } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

export function ChatSidebar({
  repo,
  sessionId,
  onSelectSession,
}: {
  repo: Repository;
  sessionId: string | null;
  onSelectSession: (id: string) => void;
}) {
  const ready = repo.indexStatus === "READY";
  const sessionsQuery = useChatSessions(repo.id, ready);
  const createSession = useCreateChatSession(repo.id);
  const reindex = useStartIndexing();

  return (
    <aside className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden border-b bg-background/60 md:border-r md:border-b-0">
      <div className="grid gap-3 border-b border-border/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <IndexStatusBadge status={repo.indexStatus} />
          {repo.isPrivate && (
            <span className="text-xs text-muted-foreground">Private</span>
          )}
          {repo.chunkCount > 0 && (
            <span className="text-xs text-muted-foreground">
              {repo.chunkCount.toLocaleString()} chunks
            </span>
          )}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Button
            size="sm"
            disabled={!ready || createSession.isPending}
            onClick={() =>
              createSession.mutate("New chat", {
                onSuccess: (session) => onSelectSession(session.id),
              })
            }
          >
            <Plus data-icon="inline-start" />
            New chat
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={reindex.isPending || repo.indexStatus === "INDEXING"}
            onClick={() => reindex.mutate(repo.id)}
            aria-label="Re-index repository"
          >
            <RotateCcw />
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
        <div className="px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Sessions
        </div>

        <ScrollArea className="h-full min-h-0">
          <div className="grid gap-1 px-2 pb-4">
            {!ready && (
              <p className="px-2 text-xs leading-relaxed text-muted-foreground">
                Sessions unlock after indexing completes.
              </p>
            )}

            {sessionsQuery.isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}

            {sessionsQuery.data?.map((session) => {
              const active = sessionId === session.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => onSelectSession(session.id)}
                  className={cn(
                    "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors",
                    active
                      ? "bg-primary/12 text-foreground ring-1 ring-primary/25"
                      : "hover:bg-muted/70"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-7 place-items-center rounded-lg",
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <MessageSquare className="size-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {session.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(session.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </span>
                </button>
              );
            })}

            {ready &&
              sessionsQuery.isSuccess &&
              sessionsQuery.data.length === 0 && (
                <p className="px-2 text-xs text-muted-foreground">
                  No chats yet. Start one to begin.
                </p>
              )}
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
}
