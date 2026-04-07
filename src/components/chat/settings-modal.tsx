"use client";

import { useStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";

type SettingsFormProps = {
  onClose: () => void;
};

const SettingsForm = ({ onClose }: SettingsFormProps) => {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [systemPrompt, setSystemPrompt] = useState(settings.systemPrompt);
  const [showKey, setShowKey] = useState(false);

  const handleSave = useCallback(async () => {
    await updateSettings({
      apiKey: apiKey.trim(),
      model: model.trim(),
      systemPrompt: systemPrompt.trim(),
    });
    onClose();
  }, [apiKey, model, systemPrompt, updateSettings, onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        handleSave();
      }
    },
    [handleSave]
  );

  return (
    <DialogContent onKeyDown={handleKeyDown}>
      <DialogHeader>
        <DialogTitle>Settings</DialogTitle>
        <DialogDescription>
          Configure your OpenRouter API connection.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 pt-2">
        <div className="space-y-2">
          <label
            htmlFor="api-key"
            className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
          >
            OpenRouter API Key
          </label>
          <div className="relative">
            <Input
              id="api-key"
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-..."
              className="pr-10 font-mono text-xs"
              aria-label="OpenRouter API key"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label={showKey ? "Hide API key" : "Show API key"}
              tabIndex={0}
            >
              {showKey ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="model"
            className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
          >
            Model ID
          </label>
          <Input
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="openai/gpt-4o-mini"
            className="font-mono text-xs"
            aria-label="Model ID"
          />
          <p className="text-[11px] text-muted-foreground/60">
            Any model available on{" "}
            <a
              href="https://openrouter.ai/models"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary/70 hover:text-primary underline underline-offset-2"
            >
              openrouter.ai/models
            </a>
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="system-prompt"
            className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
          >
            System Prompt
          </label>
          <Textarea
            id="system-prompt"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="You are a helpful assistant."
            rows={3}
            className="text-xs"
            aria-label="System prompt"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </DialogContent>
  );
};

export const SettingsModal = () => {
  const settingsOpen = useStore((s) => s.settingsOpen);
  const toggleSettings = useStore((s) => s.toggleSettings);

  return (
    <Dialog open={settingsOpen} onOpenChange={toggleSettings}>
      {settingsOpen && <SettingsForm onClose={toggleSettings} />}
    </Dialog>
  );
};
