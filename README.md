# Bullion Tracker

Bullion Tracker adds a post to your subreddit that does two things:

- **Member goal:** shows how many members the subreddit has and how far it is from its next goal, with a progress bar that fills up. When the goal is reached, the bar turns into a postcard with the date.
- **Gold, silver and platinum rates for India:** one tap away, with price trends, a comparison between any two dates, and a calculator that includes GST and making charges.

It is for Indian communities that talk about gold, jewellery, savings or prices, and for any subreddit that wants to celebrate its growth. The rates are for information only. The app does not sell anything, link to sellers or give financial advice.

## For moderators

1. Install the app. It makes its first post for you.
2. Pin the post if you want it to stay at the top of the subreddit.
3. To change the goal, open the subreddit menu (`...`) and choose **Set member goal**. If you never set one, the app picks the next round number.
4. To make another post, choose **Create a new post** from the same menu.

There is one goal for the whole subreddit, so every post from the app shows the same one. After a goal is reached, the postcard stays up until you set a new goal.

The member count refreshes every minute.

## The Join button

Tapping **Join** makes the person a member of the subreddit, using their own account. It only happens when they tap the button, and Reddit may ask for their permission first. If Reddit does not allow it, the button opens the subreddit so they can join there. Everything else in the app works without joining.

The app does not save who tapped the button.

## Rates

The rates are published by the India Bullion and Jewellers Association (IBJA) twice each working day, without GST and making charges. The server checks for new rates every 10 minutes and saves them, and posts read the saved copy. Each post shows the date of the rate and when it was last refreshed.

IBJA does not run or endorse this app.

## Fetch Domains

The following domain is requested for this app:

- `api.dharun.dev`: India API, a public data API with public documentation at https://api.dharun.dev/docs/bullion and an OpenAPI description at https://api.dharun.dev/openapi.json. The server uses it to read IBJA's gold, silver and platinum rates from `GET /v1/bullion/history`. It only reads data, and sends no Reddit user data.

## Terms and privacy

- [Terms and Conditions](https://github.com/simran2348/bullion-tracker/blob/main/TERMS.md)
- [Privacy Policy](https://github.com/simran2348/bullion-tracker/blob/main/PRIVACY.md)

## For developers

The app uses Devvit Web with React, Tailwind CSS and Hono.

- `npm run dev`: run the app live in the test subreddit
- `npm run build`: build the client and server
- `npm run deploy`: upload a new version
- `npm run launch`: submit the app for review

The rates from 11 November to 14 December 2026 ship with the app in `src/server/data/seed.json`, so there is something to show before the first fetch. Calls to the price API stay off until Reddit approves the domain. To turn them on, set `IS_PRICE_API_APPROVED` to `true` in `src/server/core/rates.ts`.

The API key is optional. To set it, upload the app once and then run:

```sh
npx devvit settings set bullionApiKey
```
