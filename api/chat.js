import { generateText } from "ai";

const MODEL = "google/gemini-2.5-flash-lite";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

// Vercel Web Handler: the fetch method receives a standard Request
// and must return a standard Response.
export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      const body = await request.json();
      const inputMessages = Array.isArray(body?.messages) ? body.messages : [];

      const messages = inputMessages
        .filter(
          (message) =>
            (message?.role === "user" || message?.role === "assistant") &&
            typeof message?.content === "string"
        )
        .slice(-30)
        .map((message) => ({
          role: message.role,
          content: message.content.slice(0, 12000)
        }));

      if (!messages.length) {
        return json({ error: "Keine gültige Nachricht angegeben." }, 400);
      }

      const result = await generateText({
        model: MODEL,
        system:
          "Du bist eine hilfreiche, präzise Web-KI. Antworte auf Deutsch, wenn der Nutzer Deutsch schreibt. Behalte den Gesprächskontext bei und antworte direkt.",
        reasoning: "minimal",
        maxOutputTokens: 2048,
        messages
      });

      return json({ text: result.text });
    } catch (error) {
      // Do not log request headers, environment variables, or API keys.
      console.error("AI request failed:", error instanceof Error ? error.message : "Unknown error");

      const detail =
        error instanceof Error
          ? error.message
          : "Unbekannter Serverfehler.";

      return json(
        {
          error: "Die KI-Anfrage ist fehlgeschlagen.",
          detail
        },
        500
      );
    }
  }
};
