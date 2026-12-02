import { generateText } from "ai";

const MODEL = "google/gemini-2.5-flash-lite";

export default async function handler(request) {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...headers, Allow: "POST" }
    });
  }

  try {
    const body = await request.json();
    const inputMessages = Array.isArray(body?.messages) ? body.messages : [];

    if (!inputMessages.length) {
      return new Response(JSON.stringify({ error: "Keine Nachricht angegeben." }), {
        status: 400,
        headers
      });
    }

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
      return new Response(JSON.stringify({ error: "Keine gültige Nachricht angegeben." }), {
        status: 400,
        headers
      });
    }

    const result = await generateText({
      model: MODEL,
      system:
        "Du bist eine hilfreiche, präzise Web-KI. Antworte auf Deutsch, wenn der Nutzer Deutsch schreibt. Behalte den Gesprächskontext bei und antworte direkt.",
      messages
    });

    return new Response(JSON.stringify({ text: result.text }), {
      status: 200,
      headers
    });
  } catch (error) {
    console.error("AI request failed:", error);

    return new Response(
      JSON.stringify({
        error: "Die KI-Anfrage ist fehlgeschlagen. Prüfe AI_GATEWAY_API_KEY und die Vercel-Umgebungsvariablen."
      }),
      { status: 500, headers }
    );
  }
}
