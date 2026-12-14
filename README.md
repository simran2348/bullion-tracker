## Devvit React Starter

A starter to build web applications on Reddit's developer platform

- [Devvit](https://developers.reddit.com/): A way to build and deploy immersive games on Reddit
- [Vite](https://vite.dev/): For compiling the webView
- [React](https://react.dev/): For UI
- [Hono](https://hono.dev/): For backend logic
- [Tailwind](https://tailwindcss.com/): For styles
- [TypeScript](https://www.typescriptlang.org/): For type safety

## Getting Started

> Make sure you have Node 22 downloaded on your machine before running!

1. Run `npm create devvit@latest --template=react`
2. Go through the installation wizard. You will need to create a Reddit account and connect it to Reddit developers
3. Copy the command on the success page into your terminal

## Rates

The server fetches gold, silver and platinum rates every 10 minutes and saves them in Redis. Posts only read the saved copy. The rates are set by the India Bullion and Jewellers Association (IBJA) twice each working day, so most runs find nothing new.

The app ships with rates from 11 November to 14 December 2026 in `src/server/data/seed.json`, so it has something to show before its first fetch.

To add the API key, upload the app once and then run:

```sh
npx devvit settings set bullionApiKey
```

The key is optional. Without one, the API allows fewer requests per minute.

## Fetch Domains

The following domain is requested for this app:

- `api.dharun.dev`: India API, a public data API with public documentation at https://api.dharun.dev/docs/bullion and an OpenAPI description at https://api.dharun.dev/openapi.json. The server uses it to read IBJA's gold, silver and platinum rates from `GET /v1/bullion/history`. It only reads data, and sends no Reddit user data.

## Commands

- `npm run dev`: Starts a development server where you can develop your application live on Reddit.
- `npm run build`: Builds your client and server projects
- `npm run deploy`: Uploads a new version of your app
- `npm run launch`: Publishes your app for review
- `npm run login`: Logs your CLI into Reddit
- `npm run type-check`: Type checks, lints, and prettifies your app
