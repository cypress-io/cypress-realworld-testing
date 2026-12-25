# Real World Testing with Cypress

Real World Testing with Cypress is a free and open source testing curriculum built with [Next.js](https://nextjs.org) by the team at [Cypress](https://www.cypress.io/). Start learning today at [learn.cypress.io](https://learn.cypress.io/).

<a href="https://learn.cypress.io/">
  <img width="1384" alt="Real World Testing with Cypress" src="https://user-images.githubusercontent.com/1271364/159762994-cf77ccad-307b-4d93-9871-b0452f967df4.png">
</a>

## Prerequisites

- [Node.js](https://nodejs.org/) (see [`.nvmrc`](./.nvmrc) for the version used by this project)
- [Yarn](https://classic.yarnpkg.com/)

## Installation

```bash
# Clone the repository
git clone https://github.com/cypress-io/cypress-realworld-testing.git

cd cypress-realworld-testing

# Install dependencies
yarn install

# Start the Next.js dev server (http://localhost:3000)
yarn dev
```

To create and run a production build locally:

```bash
yarn build
yarn start
```

## Documentation

Internal documentation for this project lives in the [`/docs`](./docs) folder and is powered by [VuePress](https://vuepress.vuejs.org/). To view it, run:

```bash
yarn docs:dev
```

This starts a local server and serves the docs site.

## Linting

Lint the codebase with [ESLint](https://eslint.org/) (via `next lint`):

```bash
yarn lint
```

## Unit Tests

The unit tests cover the project's [XState](https://xstate.js.org/) machines and related utilities. They are powered by [Mocha](https://mochajs.org/) and [Chai](https://www.chaijs.com/), live in the [`/tests`](./tests) folder, and can be run with:

```bash
yarn test:unit
```

## Cypress End-to-End Tests

The end-to-end tests live in [`cypress/e2e`](./cypress/e2e). They run in Chrome by default, so you'll need [Google Chrome](https://www.google.com/chrome/) installed. Open the Cypress app to run them interactively:

```bash
yarn cypress:open
```

Run the same tests headlessly, as they would run in CI:

```bash
yarn cypress:run
```

To run the tests against a mobile viewport, use the mobile variants:

```bash
yarn cypress:open:mobile
yarn cypress:run:mobile
```

> **Note:** The end-to-end tests run against the application, so make sure the dev server (`yarn dev`) is running first.

## Lesson Sample Tests

The specs in [`cypress/lessons`](./cypress/lessons) run the code samples from the course lessons against a tiny fixture app, so we find out when a sample stops working on the Cypress version we have installed. They have their own Cypress config, and the config starts the fixture app for you. This type-checks the samples, then runs them:

```bash
yarn test:lessons
```

The code between `// #region <course>/<slug>` and `// #endregion` is copied from that lesson. The unit tests fail if the two no longer match, so change them together.

## Deploying

[learn.cypress.io](https://learn.cypress.io/) is a static site hosted on [Cloudflare Pages](https://pages.cloudflare.com/). Every push to `main` deploys to production, and every other branch gets a preview deploy. The **Cloudflare Pages** check on a commit or pull request links to its build.

Cloudflare builds the site with these settings:

| Setting                | Value                                                             |
| ---------------------- | ----------------------------------------------------------------- |
| Build command          | `yarn build && yarn export`                                       |
| Build output directory | `out`                                                             |
| Node.js version        | From [`.nvmrc`](./.nvmrc)                                         |
| Yarn version           | Yarn 1, from `packageManager` in [`package.json`](./package.json) |

To build the same static site locally, run:

```bash
yarn build && yarn export
```

The finished site is written to `out/`.

### Environment variables

These are set in the Cloudflare Pages project and read at build time, so a change only takes effect on the next deploy.

| Variable                             | Used for                                                        |
| ------------------------------------ | --------------------------------------------------------------- |
| `NEXT_PUBLIC_ALGOLIA_APP_ID`         | Site search                                                     |
| `NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY` | Site search (the public, search-only key)                       |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS`       | Google Analytics                                                |
| `FULLSTORY_ORG_ID`                   | FullStory (Production only, so preview deploys aren't recorded) |
| `SITE_URL`                           | The sitemap                                                     |

### Redirects and headers

`next export` ignores `redirects()` in [`next.config.js`](./next.config.js), so Cloudflare reads [`public/_redirects`](./public/_redirects) instead. Keep the two lists in sync: [`tests/redirects.spec.ts`](./tests/redirects.spec.ts) fails if they drift apart.

Response headers, such as long-lived caching for `/_next/static/` files and `noindex` for the Markdown copies of each page, live in [`public/_headers`](./public/_headers).
