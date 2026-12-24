# Scripts

## search/create-search-index.js

Generates the search index for Algolia.

## brokenLinks.ts

Checks the links on every page of the real world testing app. Start the app with `yarn build && yarn start`, then run `yarn check:links`. It reports:

- **Broken links**, which don't load.
- **Links that redirect**, with the address to use instead. Short links listed in [on.cypress.io/llms-links.txt](https://on.cypress.io/llms-links.txt) are left out, because redirecting is their job. That file also shows where each one goes.
- **Anchors with no matching heading**, where the page loads but the `#section` is gone.
- **Links it couldn't check**, such as sites that block automated requests.

The report is for you to act on. It doesn't fail the command. The redirect and anchor checks are in `linkChecks.ts`.

## generateContentFiles.ts

This script was used primarily during the early stages of development of the app to render some markdown files with dummy data for the courses content.

## generateRealWorldExamples.ts

This script was used primarily during the early stages of development of the app to render some markdown files with dummy data for the real world examples content.

## updateAlgoliaIndex.ts

Updates the Algolia search index created by `search/create-search-index.js` with the latest content.

## updateSlugs.ts

This script takes all of the titles from the lesson in `learn.json` and 'slugify's' them to populate the `slug:` property.

## updateRWESlugs.ts

This script takes all of the titles from the lesson in `real-world-examples.json` and 'slugify's' them to populate the `slug:` property.
