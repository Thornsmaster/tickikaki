# Web KI Chat

Eine einfache Chat-Webseite mit Vercel AI Gateway und dem Vercel AI SDK.

## Voraussetzungen

- Node.js 22.18+
- Vercel-Projekt
- AI Gateway API Key

## Lokale Einrichtung

1. Abhängigkeiten installieren:

```bash
npm install
```

2. Im Projektstamm eine Datei `.env.local` anlegen:

```env
AI_GATEWAY_API_KEY=DEIN_KEY
```

Den echten Key niemals in GitHub oder in den Browser-Code schreiben.

3. Lokal mit Vercel starten, damit die `api/chat.js`-Serverfunktion verfügbar ist:

```bash
npx vercel dev
```

Dann die angezeigte lokale URL öffnen.

## Vercel Deployment

Das Repository in Vercel importieren und unter **Settings → Environment Variables** den Namen `AI_GATEWAY_API_KEY` mit deinem Key hinterlegen.

Danach neu deployen.

## Funktionsweise

Browser → POST /api/chat → Vercel Server Function → Vercel AI SDK → Vercel AI Gateway → google/gemini-2.5-flash-lite

Der API-Key wird nur serverseitig verwendet. Er wird nicht an den Browser zurückgegeben.

Die Chat-Historie liegt aktuell nur im Browser-Speicher der laufenden Seite und wird nicht in einer Datenbank gespeichert.

## Späteres Einbauen in ein Programm

Die zentrale Schnittstelle ist:

```
POST /api/chat
Content-Type: application/json

{
  "messages": [
    { "role": "user", "content": "Hallo!" }
  ]
}
```

Antwort:

```json
{
  "text": "Hallo! Wie kann ich dir helfen?"
}
```

Damit kann später auch dein eigenes Programm dieselbe API verwenden.
