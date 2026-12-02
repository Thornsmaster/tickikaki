import { createGateway, generateText } from "ai";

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

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      const body = await request.json();
      const apiKey =
        typeof body?.apiKey === "string" ? body.apiKey.trim() : "";

      if (!apiKey) {
        return json(
          { error: "Kein API-Key vorhanden. Füge ihn links in der Seitenleiste ein." },
          401
        );
      }

      if (apiKey.length > 500) {
        return json({ error: "Der API-Key hat ein ungültiges Format." }, 400);
      }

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

      // The key is used only for this request. It is not written to disk,
      // environment variables, logs, or the response.
      const gateway = createGateway({ apiKey });

      const result = await generateText({
        model: gateway(MODEL),
        system:
          "Du bist eine hilfreiche, präzise Web-KI. Antworte auf Deutsch, wenn der Nutzer Deutsch schreibt. Behalte den Gesprächskontext bei und antworte direkt.",
        maxOutputTokens: 2048,
        maxRetries: 0,
        timeout: { totalMs: 85000 },
        messages
      });

      return json({ text: result.text });
    } catch (error) {
      const status = Number.isInteger(error?.statusCode) ? error.statusCode : 500;

      if (status === 401 || status === 403) {
        return json(
          { error: "Der API-Key wurde abgelehnt. Prüfe den Key oder erstelle einen neuen." },
          401
        );
      }

      if (status === 429) {
        return json(
          { error: "Das Nutzungslimit oder Guthaben des AI Gateway ist erreicht." },
          429
        );
      }

      // Never log the key, request body, or request headers.
      console.error("AI Gateway request failed.");
      return json(
        { error: "Die KI-Anfrage ist fehlgeschlagen. Prüfe Modell, Guthaben und Vercel Function-Logs." },
        500
      );
    }
  }
};
