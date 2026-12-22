const STORAGE_KEY = "napoleon-chat-history-v1";
const MAX_SESSIONS = 50;

export function createChatId() {
  return globalThis.crypto?.randomUUID?.() ?? `chat-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function loadChatHistory() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    const sessions = Array.isArray(saved.sessions)
      ? saved.sessions.filter((session) =>
          typeof session.id === "string" &&
          typeof session.title === "string" &&
          Array.isArray(session.messages) &&
          Array.isArray(session.choices) &&
          session.messages.every((message) =>
            message && ["user", "assistant"].includes(message.role) && typeof message.text === "string"
          )
        ).slice(0, MAX_SESSIONS)
      : [];
    const active = sessions.find((session) => session.id === saved.activeId);
    return { sessions, active: active || null };
  } catch {
    return { sessions: [], active: null };
  }
}

export function saveChatHistory(sessions, activeId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions, activeId }));
  } catch {
    // The chat remains usable if browser storage is unavailable or full.
  }
}

export function updateChatHistory(sessions, session) {
  return [session, ...sessions.filter((item) => item.id !== session.id)].slice(0, MAX_SESSIONS);
}

export function titleFromMessage(text) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > 48 ? `${clean.slice(0, 45)}…` : clean || "New conversation";
}

export function titleFromTopic(data) {
  const generic = new Set([
    "greetings", "affirmative", "negative", "uncertain", "follow-up", "follow-up-more",
    "follow-up-yes", "follow-up-no", "follow-up-choice", "clarification", "restart"
  ]);
  if (!data.topicId || generic.has(data.topicId) || !data.topicTitle) return null;
  return data.topicTitle;
}
