# Web KI Chat

Eine einfache Chat-Webseite mit Vercel AI Gateway und dem Vercel AI SDK.

## Auf Vercel verwenden

1. Das Repository mit Vercel verbinden und deployen.
2. Die Webseite öffnen.
3. Links in der Seitenleiste den eigenen Vercel AI Gateway API-Key einfügen.
4. Auf **Key speichern** klicken und direkt losschreiben.

Es ist keine lokale Installation und keine `.env.local`-Datei erforderlich, wenn du die bereits deployte Webseite verwendest. Vercel installiert die im `package.json` angegebenen Abhängigkeiten beim Build.

## API-Key-Speicherung

- Der Key wird in `localStorage` des aktuellen Browsers gespeichert.
- Er wird nicht in den Chatverlauf geschrieben und nicht in den Projektdateien hinterlegt.
- Für eine Anfrage sendet der Browser den Key über HTTPS an `/api/chat`.
- Die Serverfunktion verwendet ihn nur für diese Anfrage und schreibt ihn nicht in Dateien oder Logs.
- Mit **Key entfernen** kannst du ihn aus diesem Browser löschen.

**Sicherheit:** Das ist eine praktische Variante für die private Nutzung. Der Key liegt dabei im Browser des Nutzers und kann grundsätzlich von schädlichem JavaScript oder Browser-Erweiterungen ausgelesen werden. Verwende die Webseite damit nicht als öffentliches Angebot, bei dem andere Nutzer deinen persönlichen Key verwenden sollen. Für eine öffentliche Anwendung ist ein serverseitig gespeicherter Key mit eigener Authentifizierung die bessere Lösung.

## Lokale Entwicklung (optional)

Wenn du den Code lokal entwickeln möchtest:

```bash
npm install
npx vercel dev
```

Danach die von Vercel angezeigte lokale URL öffnen und den Key in der Seitenleiste eingeben.

## Funktionsweise

Browser → POST `/api/chat` → Vercel Function → Vercel AI SDK → Vercel AI Gateway → `google/gemini-2.5-flash-lite`

Die Chat-Historie liegt derzeit nur im Arbeitsspeicher der geöffneten Seite. Sie wird nicht in einer Datenbank gespeichert.

## API-Format

```json
{
  "apiKey": "DEIN_KEY",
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
