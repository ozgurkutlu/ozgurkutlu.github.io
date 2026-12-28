# Game directory

Keep matching game IDs in tr.html and index.html. Add a card and a jump option to each page for new TestFlight titles. Use the folder name for the card ID and data-game attribute. Generate 216 px thumbnails from approved icons.

After confirming the public listing and publisher, add the Apple numeric ID or Google package name to listings in stores.js. Each platform can launch separately. Check both pages on mobile and desktop and follow each link before publishing. Leave unpublished games out of listings so the localized coming-soon message stays visible. The in-game promotion catalog has a separate approval process.

## Store badges

Use the unmodified localized assets from [Apple](https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/tr-tr?size=250x83) and [Google Play](https://play.google.com/intl/en_us/badges/static/images/badges/tr_badge_web_generic.png). Verify both language variants at 320 px and 390 px with one and two published platforms. Keep test IDs out of the deployed listings.

## Genres

Assign one or two genre keys per game ID in genres.js. Both languages use the same assignments. Verify that each filter shows the matching cards and jump options, and that All restores the full list. Without JavaScript the entire collection remains readable.

Version the games.css and genres.js URLs in both entry pages when changing the filter UI. Keep intrinsic SVG dimensions and the inline hidden rule so stale or unavailable styles cannot enlarge icons or expose filtered cards.
