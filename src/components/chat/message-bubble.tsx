"use client";

import { memo } from "react";
import type { Message } from "@/lib/types";
import { MarkdownRenderer } from "./markdown-renderer";
import { cn } from "@/lib/utils";
import { User, Sparkles } from "lucide-react";

type MessageBubbleProps = {
  message: Message;
  isStreaming?: boolean;
  isLast?: boolean;
};

export const MessageBubble = memo(
  ({ message, isStreaming, isLast }: MessageBubbleProps) => {
    const isUser = message.role === "user";

    return (
      <div
        className={cn(
          "flex gap-3 px-4 py-3 animate-fade-in",
          isUser ? "justify-end" : "justify-start"
        )}
      >
        {!isUser && (
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary mt-0.5">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
        )}
        <div
          className={cn(
            "max-w-[85%] md:max-w-[75%] rounded-2xl text-sm",
            isUser
              ? "bg-primary/15 border border-primary/20 px-4 py-2.5 text-foreground"
              : "px-1 py-0.5"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          ) : (
            <MarkdownRenderer
              content={message.content}
              isStreaming={isStreaming && isLast}
            />
          )}
        </div>
        {isUser && (
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground mt-0.5">
            <User className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
    );
  }
);

MessageBubble.displayName = "MessageBubble";
