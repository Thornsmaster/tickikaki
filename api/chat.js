const MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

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
          { error: "Kein Google-Gemini-API-Key vorhanden. Füge ihn links in der Seitenleiste ein." },
          401
        );
      }

      if (apiKey.length > 1000) {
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
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content.slice(0, 12000) }]
        }));

      if (!messages.length) {
        return json({ error: "Keine gültige Nachricht angegeben." }, 400);
      }

      // Google AI Studio authorization keys (AQ.*) are sent using
      // x-goog-api-key. Do not send them as OAuth Bearer tokens.
      const upstreamResponse = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "Du bist eine hilfreiche, präzise Web-KI. Antworte auf Deutsch, wenn der Nutzer Deutsch schreibt. Behalte den Gesprächskontext bei und antworte direkt."
              }
            ]
          },
          contents: messages,
          generationConfig: {
            maxOutputTokens: 2048
          }
        }),
        signal: AbortSignal.timeout(80000)
      });

      const rawResponse = await upstreamResponse.text();
      let result;

      try {
        result = rawResponse ? JSON.parse(rawResponse) : {};
      } catch {
        return json(
          { error: `Google Gemini hat eine ungültige Antwort gesendet (HTTP ${upstreamResponse.status}).` },
          502
        );
      }

      if (!upstreamResponse.ok) {
        const googleMessage =
          typeof result?.error?.message === "string"
            ? result.error.message
            : "Google Gemini hat die Anfrage abgelehnt.";

        if (upstreamResponse.status === 401 || upstreamResponse.status === 403) {
          return json(
            {
              error: "Google hat den API-Key oder den Zugriff abgelehnt.",
              detail: googleMessage
            },
            upstreamResponse.status
          );
        }

        if (upstreamResponse.status === 429) {
          return json(
            {
              error: "Das Gemini-Nutzungslimit wurde erreicht.",
              detail: googleMessage
            },
            429
          );
        }

        return json(
          {
            error: `Gemini API Fehler (HTTP ${upstreamResponse.status}).`,
            detail: googleMessage
          },
          502
        );
      }

      const parts = result?.candidates?.[0]?.content?.parts;
      const answer = Array.isArray(parts)
        ? parts
            .map((part) => (typeof part?.text === "string" ? part.text : ""))
            .join("")
            .trim()
        : "";

      if (!answer) {
        const blockReason = result?.promptFeedback?.blockReason;
        return json(
          {
            error: blockReason
              ? `Google hat die Anfrage blockiert (${blockReason}).`
              : "Gemini hat eine leere Antwort zurückgegeben."
          },
          502
        );
      }

      return json({ text: answer });
    } catch (error) {
      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        return json(
          { error: "Google Gemini hat länger als 80 Sekunden gebraucht. Bitte erneut versuchen." },
          504
        );
      }

      // Never log the API key, request body, or request headers.
      console.error("Gemini API request failed.");
      return json(
        { error: "Die Verbindung zu Google Gemini ist fehlgeschlagen. Prüfe das Vercel Function-Log." },
        500
      );
    }
  }
};
