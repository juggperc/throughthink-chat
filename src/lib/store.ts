"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { nanoid } from "nanoid";
import type { Chat, ChatMeta, Message, Settings } from "./types";
import { storage } from "./storage";

const DEFAULT_SETTINGS: Settings = {
  apiKey: "",
  model: "openai/gpt-4o-mini",
  systemPrompt: "You are a helpful assistant.",
};

type ChatCache = Map<string, Chat>;

type StoreState = {
  chats: ChatMeta[];
  activeChatId: string | null;
  activeChat: Chat | null;
  isStreaming: boolean;
  streamingContent: string;
  settings: Settings;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  initialized: boolean;

  _cache: ChatCache;
  _prefetchQueue: Set<string>;
};

type StoreActions = {
  initialize: () => Promise<void>;
  createChat: () => Promise<string>;
  switchChat: (id: string) => Promise<void>;
  deleteChat: (id: string) => Promise<void>;
  renameChat: (id: string, title: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  stopStreaming: () => void;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  toggleSidebar: () => void;
  toggleSettings: () => void;
  _prefetchChat: (id: string) => Promise<void>;
  _prefetchAdjacentChats: (currentId: string) => void;
  _persistActiveChat: () => Promise<void>;
};

export const useStore = create<StoreState & StoreActions>()(
  immer((set, get) => {
    let abortController: AbortController | null = null;

    return {
      chats: [],
      activeChatId: null,
      activeChat: null,
      isStreaming: false,
      streamingContent: "",
      settings: DEFAULT_SETTINGS,
      sidebarOpen: false,
      settingsOpen: false,
      initialized: false,

      _cache: new Map(),
      _prefetchQueue: new Set(),

      initialize: async () => {
        const [metas, savedSettings] = await Promise.all([
          storage.getChatMetas(),
          storage.getSettings(),
        ]);

        set((s) => {
          s.chats = metas.sort((a, b) => b.updatedAt - a.updatedAt);
          if (savedSettings) {
            s.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
          }
          s.initialized = true;
        });

        const top3 = metas.slice(0, 3);
        await Promise.all(top3.map((m) => get()._prefetchChat(m.id)));
      },

      createChat: async () => {
        const id = nanoid(12);
        const now = Date.now();
        const { settings } = get();

        const chat: Chat = {
          id,
          title: "New chat",
          messages: [],
          createdAt: now,
          updatedAt: now,
          model: settings.model,
        };

        get()._cache.set(id, chat);

        set((s) => {
          s.activeChatId = id;
          s.activeChat = chat;
          s.chats.unshift({
            id,
            title: chat.title,
            createdAt: now,
            updatedAt: now,
            model: settings.model,
            messageCount: 0,
            preview: "",
          });
        });

        await storage.saveChat(chat);
        return id;
      },

      switchChat: async (id: string) => {
        if (get().activeChatId === id) return;

        const cached = get()._cache.get(id);
        if (cached) {
          set((s) => {
            s.activeChatId = id;
            s.activeChat = cached;
          });
          get()._prefetchAdjacentChats(id);
          return;
        }

        const chat = await storage.getChat(id);
        if (!chat) return;

        get()._cache.set(id, chat);

        set((s) => {
          s.activeChatId = id;
          s.activeChat = chat;
        });

        get()._prefetchAdjacentChats(id);
      },

      deleteChat: async (id: string) => {
        get()._cache.delete(id);

        set((s) => {
          s.chats = s.chats.filter((c) => c.id !== id);
          if (s.activeChatId === id) {
            s.activeChatId = null;
            s.activeChat = null;
          }
        });

        await storage.deleteChat(id);
      },

      renameChat: async (id: string, title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        set((s) => {
          const meta = s.chats.find((c) => c.id === id);
          if (meta) meta.title = trimmed;
          if (s.activeChat?.id === id) {
            s.activeChat.title = trimmed;
          }
        });

        const cached = get()._cache.get(id);
        if (cached) {
          cached.title = trimmed;
          cached.updatedAt = Date.now();
        }

        await storage.renameChat(id, trimmed);
      },

      sendMessage: async (content: string) => {
        const state = get();
        if (state.isStreaming || !state.settings.apiKey) return;

        let chatId = state.activeChatId;

        if (!chatId || !state.activeChat) {
          chatId = await get().createChat();
        }

        const userMsg: Message = {
          id: nanoid(8),
          role: "user",
          content,
          createdAt: Date.now(),
        };

        const assistantMsg: Message = {
          id: nanoid(8),
          role: "assistant",
          content: "",
          createdAt: Date.now(),
        };

        set((s) => {
          if (!s.activeChat) return;
          s.activeChat.messages.push(userMsg);
          s.activeChat.messages.push(assistantMsg);
          s.activeChat.updatedAt = Date.now();
          s.isStreaming = true;
          s.streamingContent = "";
        });

        abortController = new AbortController();

        try {
          const chat = get().activeChat;
          if (!chat) return;

          const messages = chat.messages
            .filter((m) => m.role !== "assistant" || m.content !== "")
            .map((m) => ({
              role: m.role,
              content: m.content,
            }));

          if (state.settings.systemPrompt) {
            messages.unshift({
              role: "system",
              content: state.settings.systemPrompt,
            });
          }

          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages,
              model: state.settings.model,
              apiKey: state.settings.apiKey,
            }),
            signal: abortController.signal,
          });

          if (!response.ok) {
            const errBody = await response.text();
            throw new Error(errBody || response.statusText);
          }

          const reader = response.body?.getReader();
          if (!reader) throw new Error("No response body");

          const decoder = new TextDecoder();
          let fullContent = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const data = line.slice(6);
              if (data === "[DONE]") break;

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  fullContent += delta;
                  set((s) => {
                    s.streamingContent = fullContent;
                    const msgs = s.activeChat?.messages;
                    if (msgs) {
                      msgs[msgs.length - 1].content = fullContent;
                    }
                  });
                }
              } catch {
                // skip malformed chunks
              }
            }
          }

          const isFirstUserMessage =
            get().activeChat?.messages.filter((m) => m.role === "user")
              .length === 1;

          if (isFirstUserMessage) {
            const autoTitle =
              content.length > 50 ? content.slice(0, 47) + "..." : content;
            set((s) => {
              if (s.activeChat) s.activeChat.title = autoTitle;
              const meta = s.chats.find((c) => c.id === chatId);
              if (meta) meta.title = autoTitle;
            });
          }

          set((s) => {
            s.isStreaming = false;
            s.streamingContent = "";
            const meta = s.chats.find((c) => c.id === chatId);
            if (meta && s.activeChat) {
              meta.updatedAt = Date.now();
              meta.messageCount = s.activeChat.messages.length;
              meta.preview = fullContent.slice(0, 100);

              const idx = s.chats.findIndex((c) => c.id === chatId);
              if (idx > 0) {
                const [item] = s.chats.splice(idx, 1);
                s.chats.unshift(item);
              }
            }
          });
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === "AbortError") {
            // user cancelled
          } else {
            const errorMsg =
              err instanceof Error ? err.message : "Unknown error";
            set((s) => {
              const msgs = s.activeChat?.messages;
              if (msgs) {
                msgs[msgs.length - 1].content = `Error: ${errorMsg}`;
              }
            });
          }
          set((s) => {
            s.isStreaming = false;
            s.streamingContent = "";
          });
        } finally {
          abortController = null;
          await get()._persistActiveChat();
        }
      },

      stopStreaming: () => {
        abortController?.abort();
        abortController = null;
        set((s) => {
          s.isStreaming = false;
          s.streamingContent = "";
        });
      },

      updateSettings: async (partial: Partial<Settings>) => {
        set((s) => {
          Object.assign(s.settings, partial);
        });
        await storage.saveSettings(get().settings);
      },

      toggleSidebar: () => {
        set((s) => {
          s.sidebarOpen = !s.sidebarOpen;
        });
      },

      toggleSettings: () => {
        set((s) => {
          s.settingsOpen = !s.settingsOpen;
        });
      },

      _prefetchChat: async (id: string) => {
        const state = get();
        if (state._cache.has(id) || state._prefetchQueue.has(id)) return;
        state._prefetchQueue.add(id);

        try {
          const chat = await storage.getChat(id);
          if (chat) {
            get()._cache.set(id, chat);
          }
        } finally {
          get()._prefetchQueue.delete(id);
        }
      },

      _prefetchAdjacentChats: (currentId: string) => {
        const { chats } = get();
        const idx = chats.findIndex((c) => c.id === currentId);
        if (idx < 0) return;

        const toPrefetch = [
          chats[idx - 1]?.id,
          chats[idx + 1]?.id,
          chats[idx + 2]?.id,
        ].filter(Boolean) as string[];

        toPrefetch.forEach((id) => get()._prefetchChat(id));
      },

      _persistActiveChat: async () => {
        const chat = get().activeChat;
        if (chat) {
          get()._cache.set(chat.id, { ...chat });
          await storage.saveChat(chat);
        }
      },
    };
  })
);
