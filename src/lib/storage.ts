import { get, set, del, keys } from "idb-keyval";
import type { Chat, ChatMeta } from "./types";

const CHATS_PREFIX = "tt_chat_";
const META_KEY = "tt_chat_meta";
const SETTINGS_KEY = "tt_settings";

export const storage = {
  async saveChat(chat: Chat): Promise<void> {
    await set(CHATS_PREFIX + chat.id, chat);
    const metas = await this.getChatMetas();
    const meta: ChatMeta = {
      id: chat.id,
      title: chat.title,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      model: chat.model,
      messageCount: chat.messages.length,
      preview:
        chat.messages.length > 0
          ? chat.messages[chat.messages.length - 1].content.slice(0, 100)
          : "",
    };
    const idx = metas.findIndex((m) => m.id === chat.id);
    if (idx >= 0) {
      metas[idx] = meta;
    } else {
      metas.unshift(meta);
    }
    await set(META_KEY, metas);
  },

  async getChat(id: string): Promise<Chat | undefined> {
    return get(CHATS_PREFIX + id);
  },

  async getChatMetas(): Promise<ChatMeta[]> {
    return (await get(META_KEY)) || [];
  },

  async deleteChat(id: string): Promise<void> {
    await del(CHATS_PREFIX + id);
    const metas = await this.getChatMetas();
    await set(
      META_KEY,
      metas.filter((m) => m.id !== id)
    );
  },

  async renameChat(id: string, title: string): Promise<void> {
    const chat = await this.getChat(id);
    if (!chat) return;
    chat.title = title;
    chat.updatedAt = Date.now();
    await this.saveChat(chat);
  },

  async getSettings() {
    return get(SETTINGS_KEY);
  },

  async saveSettings(settings: unknown) {
    return set(SETTINGS_KEY, settings);
  },

  async getAllChatKeys(): Promise<string[]> {
    const allKeys = await keys();
    return allKeys
      .filter((k) => String(k).startsWith(CHATS_PREFIX))
      .map((k) => String(k).replace(CHATS_PREFIX, ""));
  },
};
