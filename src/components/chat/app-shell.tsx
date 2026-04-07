"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Sidebar } from "./sidebar";
import { ChatArea } from "./chat-area";
import { SettingsModal } from "./settings-modal";
import { TooltipProvider } from "@/components/ui/tooltip";

export const AppShell = () => {
  const initialize = useStore((s) => s.initialize);
  const initialized = useStore((s) => s.initialized);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!initialized) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-dvh overflow-hidden bg-background">
        <Sidebar />
        <ChatArea />
        <SettingsModal />
      </div>
    </TooltipProvider>
  );
};
