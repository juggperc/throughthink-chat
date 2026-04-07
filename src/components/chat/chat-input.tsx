"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export const ChatInput = () => {
  const [value, setValue] = useState("");
  const sendMessage = useStore((s) => s.sendMessage);
  const stopStreaming = useStore((s) => s.stopStreaming);
  const isStreaming = useStore((s) => s.isStreaming);
  const apiKey = useStore((s) => s.settings.apiKey);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, []);

  const handleSubmit = useCallback(async () => {
    const trimmed = value.trim();
    if (!trimmed || isStreaming) return;
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await sendMessage(trimmed);
  }, [value, isStreaming, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const hasKey = apiKey.length > 0;

  return (
    <div className="border-t border-border bg-card/50 backdrop-blur-xl p-3 md:p-4">
      <div className="mx-auto max-w-3xl">
        <div
          className={cn(
            "flex items-end gap-2 rounded-xl border border-border bg-secondary/30 p-2 transition-all",
            "focus-within:border-primary/30 focus-within:shadow-[0_0_15px_rgba(100,140,255,0.07)]"
          )}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              adjustHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder={hasKey ? "Send a message..." : "Add your API key in Settings to start"}
            disabled={!hasKey}
            rows={1}
            className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
            aria-label="Message input"
          />
          {isStreaming ? (
            <Button
              size="icon"
              variant="ghost"
              onClick={stopStreaming}
              className="h-8 w-8 shrink-0 rounded-lg"
              aria-label="Stop generating"
            >
              <Square className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              size="icon"
              onClick={handleSubmit}
              disabled={!value.trim() || !hasKey}
              className="h-8 w-8 shrink-0 rounded-lg bg-primary/80 hover:bg-primary disabled:opacity-30"
              aria-label="Send message"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
