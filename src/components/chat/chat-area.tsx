"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { Button } from "@/components/ui/button";
import { PanelLeft, Sparkles } from "lucide-react";

export const ChatArea = () => {
  const activeChat = useStore((s) => s.activeChat);
  const isStreaming = useStore((s) => s.isStreaming);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages?.length, isStreaming]);

  useEffect(() => {
    if (isStreaming) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  });

  const messages = activeChat?.messages ?? [];
  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-1 flex-col h-full min-w-0">
      <header className="flex h-12 items-center gap-2 border-b border-border px-3 bg-card/30 backdrop-blur-xl shrink-0">
        {!sidebarOpen && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8"
            aria-label="Open sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        )}
        <div className="flex-1 min-w-0">
          {activeChat && (
            <h1 className="text-sm font-medium truncate text-foreground/80">
              {activeChat.title}
            </h1>
          )}
        </div>
        {activeChat && (
          <span className="text-[11px] text-muted-foreground/60 font-mono shrink-0">
            {activeChat.model.split("/").pop()}
          </span>
        )}
      </header>

      <div className="flex-1 overflow-y-auto">
        {!hasMessages ? (
          <div className="flex h-full items-center justify-center p-8">
            <div className="text-center space-y-4 max-w-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-foreground/90">
                  Throughthink
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Start a conversation. Your messages are processed via
                  OpenRouter with your API key.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl py-4">
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isStreaming={isStreaming}
                isLast={i === messages.length - 1}
              />
            ))}
            <div ref={messagesEndRef} className="h-1" />
          </div>
        )}
      </div>

      <ChatInput />
    </div>
  );
};
