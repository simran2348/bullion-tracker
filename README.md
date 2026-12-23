# Bullion Tracker

Bullion Tracker adds a post to your subreddit that does two things:

- **Member goal:** shows how many members the subreddit has and how far it is from its next goal, with a progress bar that fills up. When the goal is reached, everyone sees a postcard with the date. Tapping **Yayy!** throws confetti and brings back the bar, now aiming for the next goal. The top left corner shows today's date and the time in India (IST), to the second.
- **Gold, silver and platinum rates for India:** one tap away, with price trends, a comparison between any two dates, and a calculator that includes GST and making charges.

It is for Indian communities that talk about gold, jewellery, savings or prices, and for any subreddit that wants to celebrate its growth. The rates are for information only. The app does not sell anything, link to sellers or give financial advice.

## For moderators

1. Install the app. It makes its first post for you.
2. Pin the post if you want it to stay at the top of the subreddit.
3. To change the goal, open the subreddit menu (`...`) and choose **Set member goal**. If you never set one, the app picks the next round number.
4. In the same form, **Next goal interval** sets how much the goal goes up each time it is reached. A goal of 500 with an interval of 500 goes on to 1,000, then 1,500, and so on. Leave it empty and the app picks the next round number each time.
5. **Set bullion properties**, in the same menu, has two settings:
   - **GST (%)**: the rate the calculator adds. It starts at 3%. Type a number from 0 to 40, such as 3 or 1.5.
   - **Core metal**: gold, silver or platinum. Posts open in its colours, and it comes first on the rates page and in the ticker. It starts as gold. Anyone who has picked other colours keeps them.

   Changes show the next time a post loads.

6. To make another post, choose **Create a new post** from the same menu.

There is one goal for the whole subreddit, so every post from the app shows the same one. When it is reached, the next goal takes over straight away. Each person sees the postcard until they tap **Yayy!**, for up to 7 days after the goal was reached.

The server checks the member count every minute, and open posts show the latest count within about 30 seconds of that.

## Posting the goal card

Moderators see a **Post** button next to **Yayy!**. It asks for a title, then posts the postcard as an image in the subreddit, from the moderator's own account. Once any moderator has posted the card, no moderator gets **Post** for that goal again. Instead, every moderator sees **✓ Posted**, which opens the post. Reddit sometimes creates image posts in the background; until the app has found such a post, usually within a few minutes, **✓ Posted** opens the subreddit's newest posts instead. Everyone keeps **Yayy!** to put the card away. The image uses the colours on the moderator's screen: the metal they picked, and light or dark mode.

## The Join button

Tapping **Join** makes the person a member of the subreddit, using their own account. It only happens when they tap the button. The count goes up by one straight away, because Reddit's own count can take a few minutes to catch up. Only Reddit's count can complete a goal. If Reddit does not allow it, the button opens the subreddit so they can join there. Everything else in the app works without joining.

After joining, the button becomes **See top posts**, which opens the subreddit's top posts of the day. The app's server remembers the person's Reddit user ID for a year, and nothing else about them, so it stays that way after a reload and on every device they use. The post waits up to 3 seconds for that answer when it first loads, so the button does not flash **Join** first. Their device keeps a copy too.

Reddit does not let apps check who is a member. So someone who leaves from the subreddit's page still sees **See top posts** until the app's record of their join is deleted, a year after they joined. Other accounts see **Join**.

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
