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

  const assistantBubble = addMessage("assistant", "Verbinde mit der KI …");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 90000);

  try {
    assistantBubble.textContent = "Denke nach …";

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ messages }),
      signal: controller.signal
    });

    const responseText = await response.text();
    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error(
        `Der Server hat keine gültige JSON-Antwort gesendet (HTTP ${response.status}). Prüfe, ob die Vercel Function /api/chat bereitgestellt wurde.`
      );
    }

    if (!response.ok) {
      const detail = data.detail ? ` – ${data.detail}` : "";
      throw new Error((data.error || `HTTP-Fehler ${response.status}`) + detail);
    }

    if (typeof data.text !== "string" || !data.text.trim()) {
      throw new Error("Die API hat eine leere Antwort zurückgegeben.");
    }

    assistantBubble.textContent = data.text;
    messages.push({ role: "assistant", content: data.text });
  } catch (error) {
    assistantBubble.classList.add("error");

    if (error.name === "AbortError") {
      assistantBubble.textContent =
        "Zeitüberschreitung: Nach 90 Sekunden kam keine Antwort. Prüfe den Vercel-Deployment- und Function-Log.";
    } else {
      assistantBubble.textContent =
        "Fehler: " + (error.message || "Die KI konnte nicht erreicht werden.");
    }

    // Remove the failed user message from the conversation history.
    messages.pop();
  } finally {
    clearTimeout(timeoutId);
    setLoading(false);
    input.focus();
  }
}

function addMessage(role, text) {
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
