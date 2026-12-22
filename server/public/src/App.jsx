import { useEffect, useRef, useState } from "react";
import napoleonAvatar from "../napoleon-avatar.png";
import {
  createChatId,
  loadChatHistory,
  saveChatHistory,
  titleFromMessage,
  titleFromTopic,
  updateChatHistory
} from "./chatHistory.js";

const START_NODE_ID = "greeting";
const MAX_MESSAGE_LENGTH = 500;

function TypingIndicator() {
  return (
    <article className="message assistant typing-message" role="status" aria-label="Napoleon is typing">
      <span className="message-label">Napoleon</span>
      <div className="bubble typing-bubble" aria-hidden="true">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </article>
  );
}

function App() {
  const [initialHistory] = useState(loadChatHistory);
  const [sessions, setSessions] = useState(initialHistory.sessions);
  const [activeId, setActiveId] = useState(() => initialHistory.active?.id || createChatId());
  const [title, setTitle] = useState(initialHistory.active?.title || "New conversation");
  const [messages, setMessages] = useState(initialHistory.active?.messages || []);
  const [choices, setChoices] = useState(initialHistory.active?.choices || []);
  const [currentNodeId, setCurrentNodeId] = useState(initialHistory.active?.currentNodeId || null);
  const [messageInput, setMessageInput] = useState("");
  const [busy, setBusy] = useState(!initialHistory.active);
  const [typing, setTyping] = useState(!initialHistory.active);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const conversationRef = useRef(null);
  const inputRef = useRef(null);
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);
  const sidebarWasOpen = useRef(false);

  useEffect(() => {
    if (!initialHistory.active) void continueAtNode(START_NODE_ID);
  }, []);

  useEffect(() => {
    if (busy || !messages.some((message) => message.role === "user")) return;
    const session = { id: activeId, title, messages, choices, currentNodeId };
    setSessions((current) => updateChatHistory(current, session));
  }, [activeId, title, messages, choices, currentNodeId, busy]);

  useEffect(() => {
    saveChatHistory(sessions, activeId);
  }, [sessions, activeId]);

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    if (sidebarOpen) {
      sidebarWasOpen.current = true;
      sidebarRef.current?.focus();
    } else if (sidebarWasOpen.current) {
      sidebarWasOpen.current = false;
      menuButtonRef.current?.focus();
    }
  }, [sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setSidebarOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [sidebarOpen]);

  async function requestDialogue(payload) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "The message could not be sent.");
    }
    return data;
  }

  async function continueAtNode(nodeId) {
    setBusy(true);
    setTyping(true);

    try {
      const data = await requestDialogue({ nodeId });
      const topicTitle = titleFromTopic(data);
      if (topicTitle) setTitle(topicTitle);
      setCurrentNodeId(data.nodeId);
      setMessages((current) => [...current, { role: "assistant", text: data.message }]);
      setChoices(data.choices || []);
    } catch (error) {
      setMessages((current) => [...current, { role: "assistant", text: error.message }]);
    } finally {
      setTyping(false);
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  async function sendMessage(text) {
    setMessages((current) => [...current, { role: "user", text }]);
    setTitle((current) => current === "New conversation" ? titleFromMessage(text) : current);
    setChoices([]);
    setBusy(true);
    setTyping(true);

    try {
      const data = await requestDialogue({ message: text, currentNodeId });

      if (data.restart) {
        setActiveId(createChatId());
        setTitle("New conversation");
        setMessages([{ role: "assistant", text: data.message }]);
        setChoices(data.choices || []);
        setCurrentNodeId(data.nodeId || START_NODE_ID);
        return;
      }

      const topicTitle = titleFromTopic(data);
      if (topicTitle) setTitle(topicTitle);
      setCurrentNodeId(data.contextNodeId || data.nodeId || currentNodeId);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.matched ? data.message : data.reply }
      ]);

      if (data.matched) {
        setChoices(data.choices || []);
      } else {
        setChoices([{ text: "Start the Battle of Waterloo", nextNodeId: "waterloo_start" }]);
      }
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", text: `I could not connect to the server. ${error.message}` }
      ]);
    } finally {
      setTyping(false);
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = messageInput.trim();
    if (!text || busy) return;

    setMessageInput("");
    void sendMessage(text);
  }

  function handleChoice(choice) {
    if (busy) return;

    setMessages((current) => [...current, { role: "user", text: choice.text }]);
    setTitle((current) => current === "New conversation" ? titleFromMessage(choice.text) : current);
    setChoices([]);
    void continueAtNode(choice.nextNodeId);
  }

  function handleRestart() {
    if (busy) return;

    setActiveId(createChatId());
    setTitle("New conversation");
    setMessages([]);
    setChoices([]);
    setMessageInput("");
    setCurrentNodeId(null);
    setSidebarOpen(false);
    void continueAtNode(START_NODE_ID);
  }

  function openChat(session) {
    if (busy) return;
    setActiveId(session.id);
    setTitle(session.title);
    setMessages(session.messages);
    setChoices(session.choices);
    setCurrentNodeId(session.currentNodeId || null);
    setMessageInput("");
    setSidebarOpen(false);
  }

  return (
    <>
      <main className="page">
        <section className="chat-card" aria-label="Napoleon chatbot">
          <header className="chat-header">
            <button
              className="menu-button"
              ref={menuButtonRef}
              type="button"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen}
              aria-controls="sidebar"
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <img className="avatar" src={napoleonAvatar} alt="" aria-hidden="true" />
            <div className="heading">
              <h1>Napoleon Bonaparte</h1>
              <p><span className="status-dot" /> Waterloo, 1815</p>
            </div>
            <button className="reset-button" type="button" onClick={handleRestart} disabled={busy}>
              Start over
            </button>
          </header>

          <div
            className="conversation"
            ref={conversationRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message, index) => (
              <article className={`message ${message.role}`} key={`${message.role}-${index}`}>
                <span className="message-label">{message.role === "assistant" ? "Napoleon" : "You"}</span>
                <div className="bubble">{message.text}</div>
              </article>
            ))}
            {typing && <TypingIndicator />}
          </div>

          <div className="quick-replies" aria-label="Suggested replies">
            {choices.map((choice, index) => (
              <button
                className="quick-reply"
                key={`${choice.text}-${index}`}
                type="button"
                disabled={busy}
                onClick={() => handleChoice(choice)}
              >
                {choice.text}
              </button>
            ))}
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="message-input">Write a message</label>
            <input
              id="message-input"
              name="message"
              ref={inputRef}
              type="text"
              value={messageInput}
              onChange={(event) => setMessageInput(event.target.value)}
              placeholder="Say hello, or ask about food, music, or your day…"
              autoComplete="off"
              maxLength={MAX_MESSAGE_LENGTH}
              required
              disabled={busy}
            />
            <button id="send-button" type="submit" aria-label="Send message" disabled={busy}>
              <span>Send</span>
              <span aria-hidden="true">↑</span>
            </button>
          </form>
          <p className="hint">
            Try daily life, feelings, food, music, hobbies, jokes, or Waterloo.
            {messageInput.length > 0 && (
              <span> {messageInput.length}/{MAX_MESSAGE_LENGTH} characters</span>
            )}
          </p>
        </section>
        <p className="page-note">A small historical conversation</p>
      </main>

      <button
        className="sidebar-backdrop"
        type="button"
        aria-label="Close sidebar"
        hidden={!sidebarOpen}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={`sidebar${sidebarOpen ? " is-open" : ""}`}
        id="sidebar"
        ref={sidebarRef}
        aria-label="Chat history"
        aria-hidden={!sidebarOpen}
        tabIndex={-1}
        inert={!sidebarOpen}
      >
        <div className="history-header">
          <h2>Chat history</h2>
          <button type="button" className="history-close" onClick={() => setSidebarOpen(false)} aria-label="Close chat history">×</button>
        </div>
        <button type="button" className="history-new" onClick={handleRestart} disabled={busy}>
          New conversation
        </button>
        {sessions.length === 0 ? (
          <p className="history-empty">Your conversations will appear here after you send a message.</p>
        ) : (
          <ul className="history-list">
            {sessions.map((session) => (
              <li key={session.id}>
                <button
                  type="button"
                  className="history-item"
                  aria-current={session.id === activeId ? "true" : undefined}
                  onClick={() => openChat(session)}
                  disabled={busy}
                >
                  {session.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}

export default App;
