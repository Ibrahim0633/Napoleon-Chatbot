const conversation = document.querySelector("#conversation");
const quickReplies = document.querySelector("#quick-replies");
const chatForm = document.querySelector("#chat-form");
const messageInput = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const resetButton = document.querySelector("#reset-chat");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebar = document.querySelector("#sidebar");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");
const startNodeId = "greeting";
let currentNodeId = null;

function setSidebarOpen(open) {
  sidebar.classList.toggle("is-open", open);
  sidebar.setAttribute("aria-hidden", String(!open));
  sidebar.inert = !open;
  sidebarBackdrop.hidden = !open;
  sidebarToggle.setAttribute("aria-expanded", String(open));
  sidebarToggle.setAttribute("aria-label", open ? "Close sidebar" : "Open sidebar");
  document.body.classList.toggle("sidebar-open", open);

  if (open) {
    sidebar.focus();
  } else {
    sidebarToggle.focus();
  }
}

sidebarToggle.addEventListener("click", () => {
  setSidebarOpen(sidebarToggle.getAttribute("aria-expanded") !== "true");
});

sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && sidebarToggle.getAttribute("aria-expanded") === "true") {
    setSidebarOpen(false);
  }
});

function addMessage(role, text) {
  const message = document.createElement("article");
  message.className = `message ${role}`;

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "assistant" ? "Napoleon" : "You";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  message.append(label, bubble);
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
}

function setBusy(busy) {
  sendButton.disabled = busy;
  messageInput.disabled = busy;
  resetButton.disabled = busy;
  quickReplies.querySelectorAll("button").forEach((button) => {
    button.disabled = busy;
  });
}

function showTypingIndicator() {
  conversation.querySelector(".loading")?.remove();

  const message = document.createElement("article");
  message.className = "message assistant typing-message";
  message.setAttribute("role", "status");
  message.setAttribute("aria-label", "Napoleon is typing");

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = "Napoleon";

  const bubble = document.createElement("div");
  bubble.className = "bubble typing-bubble";
  bubble.setAttribute("aria-hidden", "true");

  for (let index = 0; index < 3; index += 1) {
    const dot = document.createElement("span");
    dot.className = "typing-dot";
    bubble.append(dot);
  }

  message.append(label, bubble);
  conversation.append(message);
  conversation.scrollTop = conversation.scrollHeight;
  return message;
}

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

function showChoices(choices = []) {
  quickReplies.replaceChildren();

  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.className = "quick-reply";
    button.type = "button";
    button.textContent = choice.text;
    button.addEventListener("click", () => {
      addMessage("user", choice.text);
      quickReplies.replaceChildren();
      continueAtNode(choice.nextNodeId);
    });
    quickReplies.append(button);
  });
}

async function continueAtNode(nodeId) {
  setBusy(true);
  const typingIndicator = showTypingIndicator();
  try {
    const data = await requestDialogue({ nodeId });
    currentNodeId = data.nodeId;
    typingIndicator.remove();
    addMessage("assistant", data.message);
    showChoices(data.choices);
  } catch (error) {
    typingIndicator.remove();
    addMessage("assistant", error.message);
  } finally {
    typingIndicator.remove();
    setBusy(false);
    messageInput.focus();
  }
}

async function sendMessage(message) {
  addMessage("user", message);
  quickReplies.replaceChildren();
  setBusy(true);
  const typingIndicator = showTypingIndicator();

  try {
    const data = await requestDialogue({ message, currentNodeId });

    if (data.restart) {
      conversation.replaceChildren();
      quickReplies.replaceChildren();
    }

    currentNodeId = data.contextNodeId || data.nodeId || currentNodeId;
    typingIndicator.remove();
    addMessage("assistant", data.matched ? data.message : data.reply);

    if (data.matched) {
      showChoices(data.choices);
    } else {
      showChoices([
        { text: "Start the Battle of Waterloo", nextNodeId: "waterloo_start" }
      ]);
    }
  } catch (error) {
    typingIndicator.remove();
    addMessage("assistant", `I could not connect to the server. ${error.message}`);
  } finally {
    typingIndicator.remove();
    setBusy(false);
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message) return;

  messageInput.value = "";
  sendMessage(message);
});

resetButton.addEventListener("click", () => {
  conversation.replaceChildren();
  quickReplies.replaceChildren();
  currentNodeId = null;
  continueAtNode(startNodeId);
});

continueAtNode(startNodeId);
