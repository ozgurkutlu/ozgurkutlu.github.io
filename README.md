# Game directory

Keep matching game IDs in tr.html and index.html. Add a card and a jump option to each page for new TestFlight titles. Use the folder name for the card ID and data-game attribute. Generate 216 px thumbnails from approved icons.

After confirming the public listing and publisher, add the Apple numeric ID or Google package name to listings in stores.js. Each platform can launch separately. Check both pages on mobile and desktop and follow each link before publishing. Leave unpublished games out of listings so the localized coming-soon message stays visible. The in-game promotion catalog has a separate approval process.

## Store badges

Use the unmodified localized assets from [Apple](https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/tr-tr?size=250x83) and [Google Play](https://play.google.com/intl/en_us/badges/static/images/badges/tr_badge_web_generic.png). Verify both language variants at 320 px and 390 px with one and two published platforms. Keep test IDs out of the deployed listings.

## Genres

Assign one or two genre keys per game ID in genres.js. Both languages use the same assignments. Verify that each filter shows the matching cards and jump options, and that All restores the full list. Without JavaScript the entire collection remains readable.

Version the games.css and genres.js URLs in both entry pages when changing the filter UI. Keep intrinsic SVG dimensions and the inline hidden rule so stale or unavailable styles cannot enlarge icons or expose filtered cards.

## Browser security

Run `python3 .github/security.py --write` after reviewing any changes to HTML, scripts or inline styles. Review the diff and run `python3 .github/security.py` before publishing. The script pins local JS and existing inline code. Keep policy metadata before resource links. Verify both locales on mobile and desktop. A scheduled read-only Actions check tests public availability and policy presence every four hours. Review failed runs and enable workflow notifications in personal GitHub settings. Recover by reverting the affected change and rechecking the deployed pages.

## App Store pages

Use the [URL sheet](.github/store/urls.csv) for localized Marketing, Support and Privacy Policy fields. The shared rows select Turkish for Turkish browser locales and otherwise serve English with a visible language switch. Game owners verify saved store fields. The site never creates a store listing or invitation.

Edit directory blurbs, genres.js, .github/store/play.txt (folder, theme, three Turkish steps, three English steps) and localized support/privacy sources. Run these from the root before publishing:

    python3 .github/store/build.py
    python3 .github/security.py --write
    python3 .github/security.py
    python3 .github/store/check.py

Review generated localized and shared URLs at phone and desktop widths. Reconcile data disclosures with the shipping build before submitting. Update the expected game and URL counts when adding titles.

## Gameplay previews

The directory and generated marketing pages load /catalog/videos-v1.json
without downloading the weekly icon catalog. Map each new site's slug to
its stable project ID in gameplay.js. Use only published, language-matched
pairs verified by .github/check_videos.py. A missing translation leaves the
original card intact. Media loads on demand from this origin only.
After script changes refresh integrity metadata with python3 .github/security.py
--write. Check both locales on the directory and detail pages at 320, 390
and 1366 px. Test opening, keyboard dismissal, missing entries and failed
video requests. Keep shared fallback and store links intact.

### Gameplay video delivery milestones

Schedule media per game. Do not request a bulk recording pass. Keep suspended
games on hold. Gallery implementation and offline fallback remain independent
of the recording schedule.

| Milestone | Game owner's handoff to Oyun Tanıtım Sitesi |
| --- | --- |
| First TestFlight upload | For a game with no previous TestFlight upload, capture and deliver gameplay from that first build during upload preparation. |
| Store preparation | For every release, deliver fresh gameplay from the version going to the App Store or Google Play. Check the selected build again if the candidate changes. |

Games already uploaded to TestFlight wait until store preparation. No catch-up
recording or routine refresh on intermediate TestFlight builds is required.
A previous beta clip does not fulfill the store milestone.

For each handoff, supply the stable game ID, milestone, platform, version,
build number, source revision and file locations privately. Include a silent
H.264 MP4 of real play and a matching JPEG frame in each language (TR and EN).
Exclude ads, personal data and development overlays. Keep media out of app builds.

The website owner checks the build and language matches, then follows the
[publication checklist](.github/check_videos.py) for approved media. Use fresh
paths for replacements and preserve existing links for cached clients. Keep
the current approved clip or normal fallback until the new pair is verified.
Track delivery and live verification separately for each milestone.
