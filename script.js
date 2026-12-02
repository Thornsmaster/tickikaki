const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");

const apiKeyInput = document.getElementById("apiKeyInput");
const saveKeyBtn = document.getElementById("saveKeyBtn");
const clearKeyBtn = document.getElementById("clearKeyBtn");
const toggleKeyBtn = document.getElementById("toggleKeyBtn");
const keyStatus = document.getElementById("keyStatus");

const KEY_STORAGE_NAME = "web_ki_ai_gateway_key";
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

saveKeyBtn.addEventListener("click", saveApiKey);
clearKeyBtn.addEventListener("click", clearApiKey);

toggleKeyBtn.addEventListener("click", () => {
  const showing = apiKeyInput.type === "text";
  apiKeyInput.type = showing ? "password" : "text";
  toggleKeyBtn.textContent = showing ? "Anzeigen" : "Verbergen";
  toggleKeyBtn.setAttribute("aria-label", showing ? "Key anzeigen" : "Key verbergen");
});

apiKeyInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    saveApiKey();
  }
});

loadSavedApiKey();

function loadSavedApiKey() {
  try {
    const savedKey = localStorage.getItem(KEY_STORAGE_NAME);
    if (savedKey) {
      apiKeyInput.value = savedKey;
      setKeyStatus("API-Key ist in diesem Browser gespeichert.", "saved");
    } else {
      setKeyStatus("Kein Key gespeichert", "");
    }
  } catch {
    setKeyStatus("Browser-Speicher nicht verfügbar. Key bitte erneut eingeben.", "error");
  }
}

function saveApiKey() {
  const key = apiKeyInput.value.trim();

  if (!key) {
    setKeyStatus("Bitte zuerst einen API-Key eingeben.", "error");
    apiKeyInput.focus();
    return;
  }

  try {
    localStorage.setItem(KEY_STORAGE_NAME, key);
    apiKeyInput.value = key;
    setKeyStatus("API-Key lokal gespeichert. Du kannst chatten.", "saved");
  } catch {
    setKeyStatus("Speichern nicht möglich. Prüfe deine Browser-Einstellungen.", "error");
  }
}

function clearApiKey() {
  try {
    localStorage.removeItem(KEY_STORAGE_NAME);
    apiKeyInput.value = "";
    setKeyStatus("API-Key wurde aus diesem Browser entfernt.", "");
  } catch {
    setKeyStatus("Key konnte nicht aus dem Browser-Speicher entfernt werden.", "error");
  }
}

function setKeyStatus(message, state) {
  keyStatus.textContent = message;
  keyStatus.className = "key-status" + (state ? " " + state : "");
}

function getApiKey() {
  try {
    return localStorage.getItem(KEY_STORAGE_NAME) || "";
  } catch {
    return "";
  }
}

async function sendMessage(event) {
  event.preventDefault();

  const text = input.value.trim();
  if (!text || sendBtn.disabled) return;

  const apiKey = getApiKey();
  if (!apiKey) {
    setKeyStatus("Bitte links zuerst deinen API-Key speichern.", "error");
    apiKeyInput.focus();
    addMessage(
      "assistant",
      "Bevor du chatten kannst, füge links deinen Vercel AI Gateway API-Key ein und klicke auf „Key speichern“.",
      true
    );
    return;
  }

  if (welcome) welcome.remove();

  addMessage("user", text);
  messages.push({ role: "user", content: text });

  input.value = "";
  input.style.height = "auto";
  setLoading(true);

  const assistantBubble = addMessage("assistant", "Denke nach …");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 90000);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ messages, apiKey }),
      signal: controller.signal
    });

    const responseText = await response.text();
    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error(
        `Der Server hat keine gültige Antwort gesendet (HTTP ${response.status}). Prüfe das Vercel-Deployment.`
      );
    }

    if (!response.ok) {
      const detail = data.detail ? " – " + data.detail : "";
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
        "Zeitüberschreitung: Nach 90 Sekunden kam keine Antwort. Prüfe den Vercel Function-Log.";
    } else {
      assistantBubble.textContent =
        "Fehler: " + (error.message || "Die KI konnte nicht erreicht werden.");
    }

    messages.pop();
  } finally {
    clearTimeout(timeoutId);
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
  bubble.className = "bubble" + (temporary ? " error" : "");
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
