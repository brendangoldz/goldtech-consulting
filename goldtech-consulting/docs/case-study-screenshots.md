# Case study screenshots

A project may have a single website and no image. Set **Project website URL** in Sanity, or keep the URL in its existing screenshot row. The card links to the website without showing an empty gallery. A single image opens in a centered preview; multiple images retain the gallery.

For a missing image, run from `goldtech-consulting/` after `npm ci`:

```sh
npx playwright install chromium
npm run screenshots:case-study -- --id example-project --url https://example.com/
```

Use the case study's existing ID and an approved public landing-page URL. For a public demo on a different URL, pass that demo as `--url` and the case study’s existing website URL as `--source`. The command captures the first viewport, saves it under `public/projects/case-studies/`, and records the source in `src/config/caseStudyScreenshots.json`. It skips existing registered images, avoids overwrites, and never modifies Sanity or deploys. Review the PNG for private information, consent banners, error pages and the right branding before committing both files. An editor-provided screenshot takes precedence over a captured one. To recapture intentionally, remove the old PNG and rerun with the same source.

NightPulse's configured source currently redirects to a sign-in page. Leave it link-only until there's a public demo URL for that case study or an approved image can be supplied in Sanity.
