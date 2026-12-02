const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");

const messages = [];

form.addEventListener("submit", sendMessage);

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 180) + "px";
});

async function sendMessage(event) {
  event.preventDefault();

  const text = input.value.trim();
  if (!text || sendBtn.disabled) return;

  if (welcome) welcome.remove();

  addMessage("user", text);
  messages.push({ role: "user", content: text });

  input.value = "";
  input.style.height = "auto";
  setLoading(true);

  const assistantBubble = addMessage("assistant", "Denke nach …", true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ messages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Die Anfrage ist fehlgeschlagen.");
    }

    assistantBubble.textContent = data.text || "Keine Antwort erhalten.";
    messages.push({ role: "assistant", content: data.text || "" });
  } catch (error) {
    assistantBubble.classList.add("error");
    assistantBubble.textContent =
      "Fehler: " + (error.message || "Die KI konnte nicht erreicht werden.");
    messages.pop();
  } finally {
    setLoading(false);
    input.focus();
  }
}

function addMessage(role, text, temporary = false) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + role;

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "user" ? "Du" : "KI";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  wrapper.append(label, bubble);
  chat.appendChild(wrapper);
  chat.scrollTop = chat.scrollHeight;

  return bubble;
}

function setLoading(loading) {
  sendBtn.disabled = loading;
  input.disabled = loading;
  sendBtn.textContent = loading ? "…" : "➤";
}
