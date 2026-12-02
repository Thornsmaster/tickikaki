# Web KI Chat

Eine einfache Chat-Webseite mit Google Gemini API und Vercel Functions.

## Auf Vercel verwenden

1. Das Repository mit Vercel verbinden und deployen.
2. Die Webseite öffnen.
3. Links in der Seitenleiste den Gemini API-Key aus Google AI Studio einfügen (auch neue `AQ.*` Authorization Keys).
4. Auf **Key speichern** klicken und direkt losschreiben.

Es ist keine lokale Installation und keine `.env.local`-Datei erforderlich, wenn du die bereits deployte Webseite verwendest. Vercel installiert die im `package.json` angegebenen Abhängigkeiten beim Build.

## API-Key-Speicherung

- Der Key wird in `localStorage` des aktuellen Browsers gespeichert.
- Er wird nicht in den Chatverlauf geschrieben und nicht in den Projektdateien hinterlegt.
- Für eine Anfrage sendet der Browser den Key über HTTPS an `/api/chat`.
- Die Serverfunktion reicht den Key über den HTTP-Header `x-goog-api-key` direkt an die Gemini API weiter.
- Der Key wird nicht als OAuth-Bearer-Token behandelt, nicht gespeichert und nicht protokolliert.
- Mit **Key entfernen** kannst du ihn aus diesem Browser löschen.

**Sicherheit:** Das ist eine praktische Variante für die private Nutzung. Da der Schlüssel im Browser liegt, können schädliche Browser-Erweiterungen oder schädliches JavaScript darauf zugreifen. Verwende die Webseite damit nicht als öffentliches Angebot. Für eine öffentliche Anwendung ist ein serverseitig gespeicherter Key mit eigener Authentifizierung die bessere Lösung.

## Lokale Entwicklung (optional)

```bash
npm install
npx vercel dev
```

Danach die von Vercel angezeigte lokale URL öffnen und den Key in der Seitenleiste eingeben.

## Funktionsweise

Browser → POST `/api/chat` → Vercel Function → Gemini API (`gemini-3.5-flash-lite`)

Die Chat-Historie liegt derzeit nur im Arbeitsspeicher der geöffneten Seite. Sie wird nicht in einer Datenbank gespeichert.

## API-Format

```json
{
  "apiKey": "DEIN_GOOGLE_AI_STUDIO_KEY",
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
