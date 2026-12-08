# TAVRENO Restaurant

An Uzbek-language restaurant site built with React, TypeScript, Vite, React Router, Framer Motion, and Lucide. It includes the home and contact sections, menu, cart, delivery checkout, and reservation form.

## Local development

Use Node.js 24 and npm 11. Run commands from the repository root.

```sh
npm install
npm run dev
```

Before deploying, run the checks and preview the production build.

```sh
npm run lint
npm run test:oddmenu
npm run test:order
npm run test:reservation
npm run test:telegram
npm run build
npm run preview
```

## Restaurant settings

Add confirmed phone, Instagram, Telegram, WhatsApp, address, working hours, and map details in [restaurant.ts](src/config/restaurant.ts). Use full HTTPS URLs for social and map links. For map coordinates, supply a verified latitude and longitude as `{ lat, lng }`. Leave missing details as `null`. The imported restaurant menu may also supply verified restaurant details.

Set delivery and pickup options, fees, and the pickup location in [order.ts](src/config/order.ts). The enabled flags control which drafts a visitor can prepare. Set `deliveryConfirmed` or `pickupConfirmed` only when the restaurant verifies that service. Configure guest limits, the schedule, and available halls in [reservation.ts](src/config/reservation.ts). Checkout still prepares local drafts. Reservation requests are sent using the Telegram setup below, and the restaurant handles confirmation separately.

## Telegram notifications

The Vercel function at `POST /api/telegram` forwards homepage feedback and reservation requests to a single configured Telegram chat. Names, phone numbers and messages entered on those forms are shared with that recipient. The forms report success after Telegram acknowledges delivery of the request.

1. Create the bot in Telegram through **@BotFather**.
2. Have the intended recipient **@mupolvonov** open the bot, press **Start**, and send it a message.
3. In trusted bot tooling, call Telegram Bot API's `getUpdates` and read the recipient's `message.chat.id` from the private exchange. Use that numeric chat ID for direct notifications.
4. In the Vercel project, add **`TELEGRAM_BOT_TOKEN`** and **`TELEGRAM_CHAT_ID`** under **Settings → Environment Variables** for the intended deployment environments. Use the bot token from BotFather and the chat ID from the previous step. Redeploy after adding them.

Treat the bot token as a server-only secret. Store both values in Vercel settings, and keep them out of source control, screenshots, and build logs. The `VITE_` prefix exposes variables to the browser, so use the names above without that prefix.

`npm run test:telegram` mocks Telegram and uses dummy credentials. The standalone Vite dev and preview servers serve the frontend. Use the Vercel runtime to exercise the deployed function.

## Menu import

Run the live OddMenu importer when the source is reachable. The script uses `curl` for the source response and can use Chromium through Playwright to read browser-rendered data. Set `CHROMIUM_PATH` if Chromium is installed outside its usual path.

```sh
npm run import:oddmenu -- https://oddmenu.com/uz/p/sofrarestaurant
```

This official source writes `src/data/sofra-menu.json`. Review the normalized categories, prices, and images after importing. The app reads this file by default and shows an empty menu state while it is missing.

For local testing, generate the labelled CHINOR preview from the [partial snapshot](fixtures/oddmenu/README.md).

```sh
npm run import:oddmenu:snapshot -- chinor
VITE_ODDMENU_TEST_PREVIEW=1 npm run dev
```

Open `/menu` to see the preview. Keep `VITE_ODDMENU_TEST_PREVIEW` unset for production builds.

## Restaurant media

Place the restaurant's clips and optional poster images at the following paths. The site uses its built-in fallback while media is missing.

| Video | Optional poster |
| --- | --- |
| `public/videos/hero-1.mp4` | `public/videos/posters/hero-1.webp` |
| `public/videos/hero-2.mp4` | `public/videos/posters/hero-2.webp` |
| `public/videos/hero-3.mp4` | `public/videos/posters/hero-3.webp` |
| `public/videos/food-1.mp4` | `public/videos/posters/food-1.webp` |
| `public/videos/food-2.mp4` | `public/videos/posters/food-2.webp` |
| `public/videos/food-3.mp4` | `public/videos/posters/food-3.webp` |

Export short H.264 MP4 clips. Use 1920×1080 for a landscape source or 1080×1920 for portrait. Remove the audio track when possible and compress for mobile playback. Keep key details near the center because the hero crops to fit the display. Clips play muted and advance after about five seconds.

Media paths are managed in [media.ts](src/config/media.ts). After adding files, build again so the deployment includes them. Restart the local dev server after adding posters so it detects them.

## Menu motion board

The menu board loops each visible tile independently. Add licensed or restaurant-owned footage and rebuild to pick up new files. Missing clips are skipped. The board uses a matching WebP still from `public/videos/posters/` if playback is unavailable or reduced motion is enabled.

| Scene | Local file |
| --- | --- |
| Wok fire | `public/videos/menu/menu-wok-fire.mp4` |
| Chef plating | `public/videos/menu/menu-plating.mp4` |
| Pasta | `public/videos/menu/menu-pasta.mp4` |
| Chicken and rice | `public/videos/menu/menu-chicken-rice.mp4` |
| Pizza | `public/videos/menu/menu-pizza.mp4` |
| Palov | `public/videos/menu/menu-pilaf.mp4` |

Trim clips to 5–7 seconds and export H.264 MP4 up to 1080p with yuv420p, fast start, and no audio. Check the centered crop in the vertical tiles. Record the original source page and applicable license in [SOURCES.md](public/videos/menu/SOURCES.md).

## Restaurant story photos

Add the following files to `public/images/about/` as WebP or JPG, then rebuild. The main image and the four cards use existing menu photos until their replacements are available. The open kitchen feature appears after its own image is added.

| File basename | Source |
| --- | --- |
| `restaurant-interior` | [Restaurant interior](https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80) |
| `chef-mahorati` | [Shef mahorati](https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80) |
| `oltin-set` | [Oltin Set](https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80) |
| `silk-road-dinner` | [Silk Road Dinner](https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80) |
| `royal-tasting` | [Royal Tasting](https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80) |
| `tavreno-chef-counter` | Supplied `golden_hour_at_the_chef_s_counter.png` |

## Stock demo videos

The default media configuration currently uses six Pexels stock videos for the demo. Pexels marks these pages as free to use; keep the source links for provenance and replace them with the restaurant's own footage when available.

- Hero 1: https://www.pexels.com/video/cozy-restaurant-ambiance-with-modern-lighting-36805137/
- Hero 2: https://www.pexels.com/video/cozy-indoor-restaurant-with-relaxed-ambiance-35545287/
- Hero 3: https://www.pexels.com/video/a-chef-is-preparing-food-on-plates-19905887/
- Food 1: https://www.pexels.com/video/chef-serving-sliced-steak-on-plate-indoors-35517076/
- Food 2: https://www.pexels.com/video/a-chef-is-preparing-a-dish-on-a-white-plate-28368574/
- Food 3: https://www.pexels.com/video/a-chef-is-preparing-food-on-a-wooden-table-15471883/

To switch back to locally hosted restaurant footage, add the six files listed above under `public/videos/` and set:

```sh
VITE_USE_LOCAL_RESTAURANT_VIDEOS=1
```

## Deployment

Deploy the repository to Vercel so it can build `dist/` and include the function from `api/`. The [Vercel config](vercel.json) serves existing files and rewrites direct visits to `/menu`, `/cart`, `/delivery`, and `/reservation` to the app. Unknown extensionless paths use the app’s 404 screen with a 404 response. A static-only host also needs an equivalent `/api/telegram` handler to receive form submissions.

Vite may report `MODULE_LEVEL_DIRECTIVE` for dependency-level `use client` directives. These directives are for React Server Components, and this app renders in the browser.

To add an image to shared links, place a restaurant image at `public/og-image.jpg`. Add the following tags inside the `head` of [index.html](index.html), substituting the public HTTPS domain, and redeploy.

```html
<meta property="og:url" content="https://www.example.com/" />
<meta property="og:image" content="https://www.example.com/og-image.jpg" />
<meta property="og:image:alt" content="TAVRENO restorani" />
```

## Reservation requests and room photography

The reservation form sends a pending request to the restaurant's private Telegram inbox through the existing `POST /api/telegram` function. The inbox message is the persistent record. It contains the room ID, date and time in Asia/Tashkent, guest count, contact details, any notes, and the request reference. There is no database migration or online availability system. Staff confirm requests directly with guests. Use a private Telegram inbox accessible only to staff authorized to see booking contact details.

The web form supplies a UUID `Idempotency-Key` and preserves it when retrying the same draft. Successful duplicates on the same function instance return the same reference for up to 24 hours. A restart, a different server instance, or an ambiguous Telegram timeout can still produce duplicate inbox messages with the same reference. If the bot is unconfigured or does not acknowledge a request, the confirmation screen does not appear. Legacy phone-based requests and feedback remain accepted.

```json
{
  "kind": "reservation",
  "hallId": "VIP_ROOM",
  "date": "2026-12-20",
  "time": "19:15",
  "guests": 2,
  "name": "Example Guest",
  "phone": "",
  "telegram": "@example_guest",
  "note": ""
}
```

A successful keyed request returns `{ "ok": true, "reference": "TV-0123456789ABCDEF", "status": "pending" }`. Supply at least one validated contact. Allowed rooms are `MAIN_HALL`, `VIP_ROOM`, and `BANQUET_HALL`. Invalid input returns `400`, reuse of a key with different data returns `409`, rate limiting returns `429`, and Telegram errors or missing configuration return `502` or `503`. When hours are unverified, the form accepts a requested time. Set confirmed operating hours in [reservation.ts](src/config/reservation.ts) to enable generated time slots.

The gallery and booking selector share [room media configuration](src/config/rooms.ts). Put verified room photos in `public/images/rooms/` and set the corresponding `image` path for each room. Prefer WebP with readable subjects at a 4:3 crop. Until photos are provided, the UI labels its decorative room illustrations as placeholders.

### Browser QA

Run `npm run build` and `npx playwright-core install chromium webkit`, then run the checks below. They exercise the built site and actual reservation handler with a mock Telegram transport.

```sh
TAVRENO_BROWSER=chromium node scripts/mobile-reservation-qa.mjs
TAVRENO_BROWSER=webkit node scripts/mobile-reservation-qa.mjs
```

Add `TAVRENO_SCREENSHOTS=/absolute/output/path` to capture the main layouts and reservation confirmation.
