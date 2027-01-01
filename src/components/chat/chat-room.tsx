"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listMessages, sendMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/types";

const REFRESH_MS = 8000;

export function ChatRoom({ groupId, initialMessages }: { groupId: string; initialMessages: ChatMessage[] }) {
  const { user } = useWorkspace();
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const lastId = messages.at(-1)?.id;

  const load = useCallback(async () => setMessages(await listMessages(groupId)), [groupId]);

  // Times depend on the browser's zone, so they are only filled in there.
  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    const refresh = () => {
      // A missed refresh is retried shortly, so it isn't worth an error.
      if (document.visibilityState === "visible") load().catch(() => undefined);
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [lastId]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || isSending) return;
    setIsSending(true);
    try {
      await sendMessage(groupId, message);
      setDraft("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-var(--bottom-nav)-16.5rem)] min-h-52 max-w-3xl flex-col">
      <ol ref={list} aria-live="polite" aria-label="Messages" tabIndex={0} className="flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.length === 0 && <li className="text-muted-foreground">No messages yet. Say what you&apos;re working on.</li>}
        {messages.map((message, index) => {
          const isMine = message.userId === user.uid;
          const isFollowUp = messages[index - 1]?.userId === message.userId;
          return (
            <li key={message.id} className={cn("max-w-[85%]", isMine && "ml-auto", isFollowUp && "!mt-1")}>
              {!isFollowUp && (
                <p className={cn("mb-1 text-sm text-muted-foreground", isMine && "text-right")}>
                  {!isMine && <span className="font-semibold text-foreground">{message.userDisplayName} </span>}
                  {isMounted && formatTime(message.createdAt)}
                </p>
              )}
              <p
                className={cn(
                  "w-fit rounded-lg px-3.5 py-2 break-words whitespace-pre-wrap",
                  isMine ? "ml-auto bg-selected" : "bg-secondary",
                )}
              >
                {message.message}
              </p>
            </li>
          );
        })}
      </ol>
      <form onSubmit={onSubmit} className="flex gap-2 border-t pt-4">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Message"
          placeholder="Write a message"
          maxLength={1000}
          autoComplete="off"
          enterKeyHint="send"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Send"
          disabled={!draft.trim() || isSending}
          // Leaves the field focused, so a phone keeps its keyboard open.
          onMouseDown={(event) => event.preventDefault()}
        >
          <Send aria-hidden />
        </Button>
      </form>
    </div>
  );
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  const isToday = date.toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat("en-GB", {
    ...(!isToday && { day: "numeric", month: "short" }),
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
