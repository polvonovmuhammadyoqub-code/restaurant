# OddMenu snapshots

`chinor.json` contains the four CHINOR rows supplied with the Phase 2 request. It represents a partial transcription. The cloud proxy blocked the original page, so no live HTML or API response was captured. Prices and weights are kept in their supplied formats. Missing images, descriptions, and contact details are omitted.

From the repository root:

```sh
npm run import:oddmenu:snapshot -- chinor
VITE_ODDMENU_TEST_PREVIEW=1 npm run dev
```

Open `/menu` for the labelled preview. The snapshot command writes the Git-ignored `src/data/oddmenu-test-menu.json`. The default app reads only the official SOFRA menu.

A new fixture can wrap a saved JSON or HTML response in the same format. Set `sourceUrl` to the page or API URL the response came from and `body` to the unnormalized JSON value or response text. Both import commands use the same parsing and normalization. To import a live menu, run `npm run import:oddmenu -- <URL>`.
